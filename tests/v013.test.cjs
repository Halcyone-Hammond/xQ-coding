const test=require('node:test')
const assert=require('node:assert/strict')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),store=require('../src/project')(lex,engine)
const api=require('../src/opencode'),mark=require('../src/mark')
const archive=require('../preview/v012-macau-comparison-933539.json')
function movie(U=1,text=archive.options.brief){
  const p=store.parse(archive.recipe).data
  p.brief.text=text
  p.levels.U=U
  return p
}
const cook=(p,content)=>api.parse({choices:[{message:{content},finish_reason:'stop'}]},p)
const prepare=p=>api.request(p,{provider:'llama',model:api.llamaAlias})
test('933539 preserves the Radio plan but four recorded takes get distinct openings, rebuttals and scene-specific assignments',()=>{
  const voices=new Set(),crews=new Set(),replies=new Set(),orders=new Set()
  const p={...movie(),replayVersion:'0.20'}
  const plan=prepare(p).script
  assert.equal(plan.key,'travelFilm')
  assert.equal(plan.pitch.domain,'film')
  assert.deepEqual(plan.rounds.flatMap(r=>r.hits.map(h=>[h.id,h.mode])),[['B1','read'],['C1','heated']])
  for(const [id,r] of Object.entries(archive.runs)){
    if(!r.content)continue
    const raw=JSON.parse(r.content)
    assert.doesNotMatch(r.content,/one mic|genius|\bswarm\b|\bzerg\b/i)
    assert.match(archive.texts[id],/ONE MIC![\s\S]*genius/i)
    const out=cook(p,r.content)
    const {text,composition:c}=out
    assert.deepEqual(cook(p,JSON.stringify(raw)),out)
    assert.doesNotMatch(text,/one mic|genius|Senado Square|Ruins of St\. Paul/i)
    assert.ok(text.includes(raw.speech))
    assert.ok(text.indexOf(raw.backseater1)>text.indexOf(raw.speech))
    assert.ok(text.indexOf(raw.heckler1)>text.indexOf(raw.backseater1))
    assert.ok(text.indexOf(raw.replyToHeckler1)>text.indexOf(raw.heckler1))
    assert.ok(text.endsWith(raw.callback))
    assert.ok(c.share>=.45)
    assert.equal(c.blocks.length,new Set(c.blocks).size)
    const m=mark.score(text,archive.options)
    assert.equal(m.crew.explained,true)
    assert.equal(m.crew.amount,c.amount)
    assert.equal(m.total,c.total)
    assert.deepEqual(m.crew.passages.map(x=>x.text),c.blocks)
    voices.add(text.slice(0,text.indexOf(raw.speech)))
    crews.add(c.blocks.join('\n').replace(/(?:[!.?]+\s*)?ZERG IT\..*$/is,''))
    replies.add(text.slice(text.indexOf(raw.heckler1)+raw.heckler1.length,text.indexOf(raw.replyToHeckler1)).trim())
    orders.add(c.orders.join())
  }
  assert.equal(voices.size,4)
  assert.equal(voices.has(''),true)
  assert.equal(replies.size,4)
  assert.equal(crews.size,4)
  assert.ok(orders.size>=3)
  assert.deepEqual(plan.rounds,prepare(p).script.rounds)
})
test('Understanding changes supplied directions without teaching any specific catchphrase or example landmark',()=>{
  const rules=new Set()
  for(let U=1;U<=10;U++){
    const {body,script}=prepare(movie(U))
    assert.equal(script.pitch.travel,true)
    const rule=body.messages[0].content
    assert.doesNotMatch(rule,/Senado|say I have a clip|if I caught|locally recognizable|I.m a genius|one mic|retard|somebody|goblin/i)
    assert.match(rule,/user-specified names/)
    rules.add(rule)
  }
  assert.equal(rules.size,10)
  assert.deepEqual(Object.values(lex.attributes.U.levels).slice(0,4),['Goblin','Level Zero','Retard','Somebody'])
  const itinerary=engine.analyze({text:'Plan a trip to Porto.',fixed:''})
  assert.equal(itinerary.situation.id,'journey')
  assert.notEqual(itinerary.domain,'film')
})
test('Low U can point out an unfamiliar place. Explicit names, quotes, the brief and higher U survive',()=>{
  const content=archive.runs['glm-5.4'].content
  assert.match(content,/Senado Square/)
  for(const [U,phrase] of [[1,'off that square'],[2,'off the square'],[3,'off the square'],[4,'off Senado Square'],[9,'off Senado Square']]){
    const r=cook(movie(U),content)
    assert.ok(r.text.includes(phrase),U)
    assert.equal(r.namesAdapted||0,U<=3?1:0)
    assert.ok(r.text.includes('Macau only'))
  }
  assert.match(cook(movie(1,'Make a movie of my trip to Senado Square.'),content).text,/Senado Square/)
  const generic=JSON.parse(content)
  Object.assign(generic,{situation:'I might pass Harbor Plaza.',focusA:'Harbor Plaza',backseater1:'Show Harbor Plaza.',turn:'Keep “Riverside Bridge” on the sign.'})
  const renamed=cook(movie(),JSON.stringify(generic))
  assert.doesNotMatch(renamed.text,/Harbor Plaza/i)
  assert.match(renamed.text,/that plaza/i)
  assert.match(renamed.text,/Riverside Bridge/)
  assert.match(cook(movie(1,'Make a movie of my trip to Harbor Plaza.'),JSON.stringify(generic)).text,/Harbor Plaza/)
  assert.match(cook(movie(1,'Make a game set on an island.'),JSON.stringify(generic)).text,/Harbor Plaza/)
  const zh=movie(1,'请剪一部我的旅行电影。')
  zh.language='ZH'
  const local=JSON.stringify({speech:'给我剪个旅行电影。',situation:'比如我走过海港广场。',reaction:'脚步声能不能当节拍？',turn:'突然停下。',payoff:'还有回声。',callback:'留着那个回声。'})
  assert.match(cook(zh,local).text,/那个广场/)
  zh.brief.text='请剪一部海港广场的旅行电影。'
  assert.match(cook(zh,local).text,/海港广场/)
})
test('Go budgets are explicit, Chat, Responses and Messages report only safe counts; timeout belongs to the right layer',async()=>{
  const p=movie()
  for(const protocol of ['chat-completions','messages','responses']){
    const make=(budget,provider='go')=>api.request(p,{provider,model:'unit-test',protocol,budget}).body
    const field=protocol==='responses'?'max_output_tokens':'max_tokens'
    for(const b of [0,4800,8500,Number.MAX_SAFE_INTEGER])assert.equal(make(b)[field],4800)
    for(const b of [8192,12288])assert.equal(make(b)[field],b)
    assert.equal(make(8192,'models')[field],4800)
  }
  assert.equal(prepare(p).body.max_tokens,1536)
  const limited={choices:[{message:{reasoning:'sensitive-test',content:null},finish_reason:'length'}],usage:{prompt_tokens:818,completion_tokens:4800,completion_tokens_details:{reasoning_tokens:4800}}}
  assert.deepEqual(api.diagnostic(limited),{reason:'length',input:818,output:4800,reasoning:4800,chars:0})
  assert.throws(()=>api.parse(limited,p),/上限.*正文为空/)
  const privateOnly={stop_reason:'sensitive-test',content:[{type:'thinking',thinking:'sensitive-test'},{type:'text',text:'ok'}],usage:{input_tokens:3,output_tokens:8}}
  assert.deepEqual(api.diagnostic(privateOnly),{reason:'—',input:3,output:8,reasoning:null,chars:2})
  const resp={status:'incomplete',incomplete_details:{reason:'max_output_tokens'},usage:{output_tokens_details:{reasoning_tokens:333}}}
  assert.equal(api.diagnostic(resp).reasoning,333)
  assert.throws(()=>api.parse(resp,p),/上限/)
  const path=api.route(true,'chat-completions')
  assert.equal(api.bridgeTimeout(path),230000)
  assert.equal(api.bridgeTimeout(api.route(false,'chat-completions')),85000)
  assert.equal(api.bridgeTimeout(api.localRoute('llama')),235000)
  const timeout=api.client(async()=>Response.json({error:{code:'relay_timeout'}},{status:504}))
  await assert.rejects(timeout.send({path,body:{}},'',true),/504.*本地中转/)
  const upstream=api.client(async()=>Response.json({}, {status:504}))
  await assert.rejects(upstream.send({path,body:{}},'',true),/504.*上游/)
})
