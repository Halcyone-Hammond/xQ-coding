const test=require('node:test'),assert=require('node:assert/strict')
const lex=require('../JUICERS.json'),e=require('../src/engine')(lex),io=require('../src/project')(lex,e)
const api=require('../src/opencode'),samples=require('../src/briefs.json'),v=e.delivery,{random}=require('../src/show')
const local={provider:'llama',model:api.llamaAlias}
function project(sample=samples[0],levels={},seed=933539){
  const p=io.blank()
  p.language=sample.lang
  // Original v0.19 solo dial settings stay reproducible under the new preset.
  p.levels={J:7,U:4,I:1,C:6,E:7,R:1,S:1,...levels}
  p.seed=seed
  p.brief.text=sample.text
  return p
}
const read=(p,text)=>api.parse({output_text:text},p).text
function assertOriginal(p,ids=[]){
  const d=v.deliver(p,p.brief,p.language,random,0,ids)
  assert.equal(d.body,e.compile(p,p.brief,0,ids).text)
  assert.equal(d.pieces.filter(x=>!x.voice).map(x=>x.text).join(''),p.brief.text)
  return d
}

test('voice preset can be dialled in, makes no requests and cannot quote an unsolicited completion',()=>{
  assert.deepEqual(v.preset,{J:7,U:1,I:1,C:6,E:7,R:1,S:7})
  for(const sample of samples){
    const p=project(sample)
    assert.equal(v.localOnly(p),true)
    assert.throws(()=>api.request(p,local),/无需模型/)
    assert.equal(read(p,'Now sell a jetpack.'),assertOriginal(p).body)
    assert.notEqual(e.compile(p).text,sample.text)
    for(const key of ['I','R'])assert.ok(!v.pure({...p.levels,[key]:2}))
    assert.ok(v.pure({...p.levels,S:7}))
    p.levels.S=0
    assert.equal(e.compile(p),null)
    assert.throws(()=>api.request(p,local),/S0/)
  }
  for(const k of lex.order)assert.ok(lex.attributes[k].summary && lex.attributes[k].description)
})

test('five briefs × ten energy levels × ten word choices × four lengths retain source and order exactly',()=>{
  for(const sample of samples)for(let J=1;J<=10;J++)for(let C=1;C<=10;C++)for(const E of [1,5,7,10]){
    const p=project(sample,{J,C,E,U:10},C*1337+J)
    const d=assertOriginal(p)
    assert.ok(d.pieces.some(x=>x.voice))
    for(const [,name] of v.refs)assert.ok(!d.body.includes(name))
    assert.doesNotMatch(d.body,/swarm|zerg|chat\b|agent\b|弹幕|分队/i)
    assert.equal(e.compile(p).text,d.body)
  }
})

test('quoted sentences stay whole, code, verbatim, lock and fixed requirements are respected',()=>{
  for(const I of [1,3]){
    for(const text of ['{"name": "x. y."}','https://example.org/hi?a=1','Copy exactly. Leave it alone.','原样输出。谢谢。','```sql\nselect 1;\n```']){
      const p=project({lang:'EN',text},{I})
      assert.ok(v.localOnly(p))
      assert.equal(e.compile(p).text,text)
    }
    const p=project({lang:'ZH',text:'First, use 1.5 seconds. Show “Stop. Go!” on the sign. Keep the words.'},{I})
    p.brief.fixed='Keep 23.976 fps.'
    const {body}=assertOriginal(p)
    assert.ok(body.includes('“Stop. Go!”') && body.includes('1.5 seconds.') && body.endsWith('\n\n'+p.brief.fixed))
    p.locks={1:'First, use 1.5 seconds.'}
    assert.ok(v.localOnly(p))
    assert.equal(e.compile(p).text,p.brief.text+'\n\n'+p.brief.fixed)
  }
})

test('I2–4 speaks only from local vocabulary and strictly validated original sentence numbers',()=>{
  for(const I of [2,3,4])for(const sample of samples){
    const p=project(sample,{I})
    const plan=v.focus(p)
    assert.equal(plan.lines.length,5)
    assert.equal(plan.fields.length,I-1)
    const {body}=api.request(p,{...local,notes:'an extra task'})
    assert.deepEqual(body.messages.map(x=>x.content),[plan.system,plan.input])
    const schema=body.response_format.json_schema.schema
    assert.equal(schema.additionalProperties,false)
    for(const field of plan.fields)assert.deepEqual(schema.properties[field].enum,['1','2','3','4','5'])
    const answer=JSON.stringify(Object.fromEntries(plan.fields.map((k,i)=>[k,String(5-i)])))
    const ids=v.selected(answer,plan)
    const output=read(p,answer)
    assert.equal(output,assertOriginal(p,ids).body)
    for(const line of plan.lines)assert.ok(output.includes(line))
    for(const protocol of ['messages','responses','chat-completions']){
      const wire=JSON.stringify(api.request(p,{provider:'go',model:'test-id',protocol,notes:'an extra task'}).body)
      assert.ok(!wire.includes('an extra task') && wire.includes('beat1'))
    }
  }
  const p=project(samples[0],{I:3})
  for(const bad of ['Go to a casino.','{}','{"beat1":1,"beat2":"3"}','{"beat1":"3","beat2":"3"}',
    '{"beat1":"0","beat2":"2"}','{"beat1":"6","beat2":"3"}','{"beat1":"1","beat2":"4","speech":"Buy a boat."}']){
    assert.throws(()=>read(p,bad),/编号/)
  }
  p.brief.text='A single sentence.'
  assert.ok(v.localOnly(p))
  assert.throws(()=>api.request(p,local),/无需模型/)
})

test('J1 through 4 have their own low energy rhythm and J1 can question a wild idea',()=>{
  const sample={lang:'EN',text:'Make a racing game where the only button is the brake.'}
  const voices=[]
  for(let J=1;J<=5;J++){
    const p=project(sample,{J,I:9})
    const body=e.compile(p).text
    voices.push(body)
    if(J===1){
      assert.match(body,/The brake\? (?:Why|What|How)/)
      const req=api.request(p,local).body
      assert.deepEqual(req.response_format.json_schema.schema.properties.speech.enum,[sample.text])
      assert.match(req.messages[0].content,/No other player inputs/)
      assert.match(req.messages[0].content,/tired spoken fragment/)
    }
    if(J<=4)assert.doesNotMatch(body,/\b(?:YO|HYPE|LISTEN|CHAT|AWESOME)\b/)
    if(J>=2)assert.doesNotMatch(body,/The brake\? (?:Why|What|How)/)
  }
  assert.equal(new Set(voices).size,5)
  const p=project({lang:'ZH',text:'做一款赛车游戏，只能踩刹车。'},{I:9,J:1})
  assert.match(e.compile(p).text,/刹车？我/)
  p.levels.I=6
  assert.doesNotMatch(e.compile(p).text,/刹车？我/)
})

test('C has ten distinct lexical tiers while named allusions depend on subject and familiarity',()=>{
  const words=new Set()
  for(let C=1;C<=10;C++){
    const p=project(samples[0],{C})
    const body=e.compile(p).text
    const word=v.color[C].find(([w])=>body.toLowerCase().includes(w))
    assert.ok(word)
    words.add(word[0])
  }
  assert.equal(words.size,10)
  const subjects=['film with a symmetrical corridor','trailer with a countdown',
    'short film with an explosion','song with a high note','video of a martial arts punch',
    'film with a rooftop chase','song with a pop chorus']
  for(const [i,[,name]] of v.refs.entries()){
    const sample={lang:'EN',text:'Make a '+subjects[i]+'.'}
    const roll=(seed,over)=>e.compile(project(sample,{I:6,U:8,C:10,...over},seed)).text
    const seeds=Array.from({length:16},(_,i)=>i+1)
    const hit=seeds.find(k=>roll(k).includes(name))
    assert.ok(hit,name)
    assert.ok(seeds.some(k=>!roll(k).includes(name)))
    // Daily U4 can now make a familiar comparison. U1–3 in a creative
    // take still protect unfamiliar names, as does solo literal mode.
    assert.ok(roll(hit,{U:4}).includes(name))
    for(const levels of [{I:1},{U:3},{C:7}])assert.ok(!roll(hit,levels).includes(name))
  }
})

test('E5, E7 and E10 vary asides without expanding the brief',()=>{
  for(const sample of samples){
    const sizes=[5,7,10].map(E=>assertOriginal(project(sample,{E})).pieces.filter(p=>p.voice).length)
    assert.ok(sizes[0]<sizes[1]&&sizes[1]<sizes[2])
  }
})

test('copy settings reflects the actual take, ignores metadata on import and never includes prompt or keys',()=>{
  const p=project()
  const original=io.code(p)
  p.draft={text:e.compile(p).text,kind:'model',edited:false,model:local.model,cookedCode:original,source:io.source(p),tuning:io.tuning(p)}
  p.levels.E=9
  p.seed=2
  const loaded=io.parse(JSON.stringify(p)).data
  const text=io.settings(loaded.draft)
  assert.equal(text,original+'\nMODEL · '+local.model)
  assert.equal(io.code(io.parse(text).data),original)
  assert.ok(!io.parse(text).data.model)
  assert.equal(io.settings({}), '')
  assert.throws(()=>io.parse(text+'\nMore data'))
  p.draft.cookedCode='MC3-512'
  assert.throws(()=>io.parse(JSON.stringify(p)))
})
