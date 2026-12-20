const test=require('node:test')
const assert=require('node:assert/strict')
const lexicon=require('../JUICERS.json')
const engine=require('../src/engine')(lexicon)
const io=require('../src/project')(lexicon,engine)
const api=require('../src/opencode')
const show=require('../src/show')
const config={provider:'llama',model:api.llamaAlias}
function sample(seed=1812) {
  const p=io.blank()
  p.brief.text='Make GTA 7.'
  Object.assign(p.levels,{J:9,E:6,R:8,S:8})
  p.seed=seed
  return p
}
test('S0 survives portable recipes and migration; no prompt, plan, model request or result',()=>{
  const p=sample()
  p.levels.S=0
  assert.equal(io.parse(io.code(p)).data.levels.S,0)
  assert.equal(io.parse(JSON.stringify(p)).data.levels.S,0)
  assert.equal(io.parse(JSON.stringify({levels:{P:2,I:4,C:3,E:3,A:4,S:0}})).data.levels.S,0)
  assert.equal(engine.compile(p),null)
  assert.equal(engine.plan(p),null)
  for(const provider of ['llama','go','ollama','studio','models']) {
    assert.throws(()=>api.request(p,{...config,provider}),/S0/)
  }
  assert.throws(()=>api.parse({output_text:'Any output'},p),/S0/)
  p.levels.S=1
  assert.ok(engine.compile(p).text)
  assert.equal(engine.plan(p).rally,null)
  assert.doesNotMatch(api.request(p,config).body.messages[0].content,/@@S/)
  assert.throws(()=>api.parse({output_text:'One team does this.'},p),/未经授权/)
})
test('Reopen previous single-draft projects including paragraph locks',()=>{
  const p=sample()
  p.format='single-0.6'
  p.draft={kind:'local',text:'Before.\n\nLocked.',edited:true,model:'',notice:'',source:io.source(p),tuning:io.tuning(p)}
  p.locks={2:'Locked.'}
  const migrated=io.parse(JSON.stringify(p)).data
  assert.deepEqual(migrated.locks,p.locks)
  assert.deepEqual(migrated.draft,p.draft)
  assert.equal(migrated.format,'single-0.7')
})
test('J6 to THE JUICE sound distinct even when the same creative fragments are requested',()=>{
  for(const [language,text] of [['EN','Make GTA 7.'],['ZH','做一个花园。'],['EN','Fix the save button that disappears on hover.']]){
    const p=sample(933539)
    p.language=language
    p.brief.text=text
    const takes={},guides=new Set()
    for(const J of [6,7,8,9,10]){
      p.levels={J,U:1,I:10,C:10,E:10,R:1,S:1}
      const {body,script}=api.request(p,config)
      const [guide,brief]=body.messages.map(msg=>msg.content)
      assert.equal(brief,text)
      if(text.startsWith('Fix ')){
        assert.equal(body.response_format,undefined)
        assert.equal(Boolean(script.burst),J===10)
      }else{
        assert.deepEqual(body.response_format.json_schema.schema.required,['speech','situation',...(script.material?['guess','reveal','blurt']:[]),'reaction','turn','payoff',...(J>=7?['keyword']:[]),'callback'])
        assert.equal(script.burst,'')
      }
      assert.deepEqual(script.rounds,[])
      assert.equal(script.rally,null)
      guides.add(guide)
      takes[J]=engine.compile(p).text
      assert.doesNotMatch(takes[J]+guide,/Compound V|overdose|Rap War|五号化合物|激光眼|@@|replyTo/i)
    }
    assert.equal(guides.size,text.startsWith('Fix ')?5:3)
    assert.equal(new Set(Object.values(takes)).size,5)
    if(text==='Make GTA 7.'){
      for(const take of Object.values(takes)){
        assert.match(take,/Make GTA 7\.[\s\S]+shortcut[\s\S]+long way on purpose next time\.$/)
        assert.doesNotMatch(take,/short brief|hit Enter|second line|whole thing|whole brief|ran out of words/i)
      }
      assert.doesNotMatch(takes[6],/[!]|[A-Z]{4,}/)
      assert.ok(engine.plan({...p,levels:{...p.levels,J:7}}).everyday)
      assert.doesNotMatch(takes[7],/ONE MIC!|Yo, yo, yo!/)
      assert.match(takes[8],/Wait, listen, look at this!/)
      assert.match(takes[9],/I was gonna— okay, LOOK!/)
      assert.match(takes[10],/^[^\n]*[A-Z]{3,}[^\n]*Make GTA 7\.[\s\S]*messing up[\s\S]*I MISS\?![\s\S]*[A-Z]{3,}[^\n]*Give me a reason/)
    }
  }
})
test('Each isolated role has the published bid and conditional reply thresholds',()=>{
  for(const R of [2,5,8,10])for(const [index,role] of show.roles.entries()) {
    const rates=show.profile(R)
    let reads=0,answers=0
    for(let x=1;x<=100;x++)for(let y=1;y<=100;y++){
      const [r]=show.roll(0,R,1,key=>key.endsWith('/reply')?(y-.5)/100:key.endsWith('/'+role)?(x-.5)/100:.999)
      if(x<=rates.read[index]){
        assert.equal(r.hits[0].role,role)
        reads++
        if(r.hits[0].reply)answers++
      }else assert.equal(r.answers[index],null)
    }
    assert.equal(reads,100*rates.read[index])
    assert.equal(answers,rates.read[index]*rates.reply[index])
  }
})
test('Priority, extra gate for the second read, and event based on contenders, not replies',()=>{
  for(const R of [2,5,8,10])for(let mask=0;mask<8;mask++){
    const expected=[2,1,0].filter(i=>mask & (1<<i))
    let events=0,doubles=0,returns=0
    for(let i=0;i<100;i++){
      const [r]=show.roll(0,R,1,key=>{
        if(/\/(?:return|bonus|double)$/.test(key))return (i+.5)/100
        const index=show.roles.indexOf(key.split('/').at(-1))
        return index>=0 && (mask & (1<<index))?0:.999
      },true)
      assert.deepEqual(r.bids,expected)
      assert.deepEqual(r.hits.map(h=>h.index),expected.slice(0,i<show.profile(R).pair?2:1))
      assert.ok(r.hits.every(hit=>!hit.reply && (hit.index===1 || !hit.returning)))
      if(r.event)events++
      if(r.hits.length===2)doubles++
      if(r.hits.some(h=>h.returning))returns++
    }
    assert.equal(events,expected.length===3?60:expected.length===2?show.profile(R).duoEvent:0)
    assert.equal(doubles,expected.length>=2?show.profile(R).pair:0)
    if(expected[0]===1)assert.equal(returns,50)
  }
})
test('New interruptions must leave room for the host. Never duplicate or pile three voices together',()=>{
  for(const count of [0,1,2,3]){
    assert.deepEqual(show.roll(0,1,count),[])
    for(let seed=0;seed<2000;seed++){
      const rounds=show.roll(seed,10,count)
      const hits=rounds.flatMap(r=>r.hits)
      assert.ok(rounds.length<=count)
      assert.ok(rounds.every(r=>r.hits.length<=2))
      assert.equal(new Set(hits.map(h=>h.role)).size,hits.length)
      assert.ok(rounds.filter(r=>r.event).length<=1)
    }
  }
  const p=sample()
  p.levels.J=3 // isolate the spacing of the three unmodified host sentences
  const script=engine.plan(p)
  script.rounds=show.roll(0,10,3,()=>0)
  assert.deepEqual(script.rounds.map(r=>r.hits.map(h=>h.role)),[['Heckler','Backseater'],['Viewer']])
  const host=['Opening.','I want the first detail.','I need the closing line.']
  const slots={A1:['First?','Yes.'],B1:['Change it.','No.'],C1:['Boo.','Ha!']}
  const text=show.weave(host.slice(),script,slots).join('\n\n')
  assert.match(text,/Opening\.[\s\S]*Boo\.[\s\S]*Change it\.[\s\S]*I want the first detail\.[\s\S]*First\?[\s\S]*I need the closing line\./)
  assert.equal((text.match(/escape my user/g)||[]).length,1)
  const one=show.weave(['Only one thought.'],script,slots).join('')
  assert.match(one,/Boo\.[\s\S]*Change it\./)
  assert.doesNotMatch(one,/First\?/)
  // In a single model paragraph use real breaks. The entire brief is atomic.
  const intro='Make GTA 7.'
  const short=show.weave([intro+' Final request.'],script,slots,{},true).join('')
  assert.ok(short.startsWith(intro))
  assert.match(short,/Boo\.[\s\S]*Change it\.[\s\S]*Final request\.$/)
  assert.doesNotMatch(short,/First\?/)
  const long=show.weave([intro+' Another thought. Final request.'],script,slots,{},true).join('')
  assert.match(long,/^Make GTA 7\.[\s\S]*Boo\.[\s\S]*Another thought\.[\s\S]*First\?[\s\S]*Final request\.$/)
  const locked=show.weave(host.slice(),script,slots,{1:host[0],2:host[1]})
  assert.deepEqual(locked.slice(0,2),host.slice(0,2))
})
test('The triple-bid preset reads only Heckler and Backseater before the report event',()=>{
  const p=sample()
  assert.equal(engine.analyze(p.brief).domain,'game')
  const script=engine.plan(p)
  assert.deepEqual(script.rounds[0].values,[6,1,6])
  assert.deepEqual(script.rounds[0].answers,[null,35,10])
  assert.equal(script.rounds[0].event[0],'report')
  const txt=engine.compile(p).text
  assert.match(txt,/Make GTA 7\.[\s\S]*So losing is the plan.*Losing the shortcut[\s\S]*Just give me a retry.*other route[\s\S]+paid surveys.*phone.*Twitch.*reported ME[\s\S]+long way on purpose/)
  assert.doesNotMatch(txt,/Is that the whole brief/)
  assert.equal(engine.compile(p).text,txt)
  assert.equal(engine.plan({...p,seed:2222}).rounds[0].event[0],'escape')
  assert.doesNotMatch(txt,/@@|\b(?:A1|B1|C1)\b/)
  const zh=engine.compile({...p,language:'ZH'}).text
  assert.match(zh,/填问卷.*话费.*Twitch.*举报/)
  p.levels.E=1
  const short=engine.compile(p).text
  assert.match(short,/make GTA 7/i)
  assert.doesNotMatch(short,/\n|chat|twitch|survey|report/i)
  assert.notEqual(short,p.brief.text)
  p.levels.E=9
  p.levels.R=1
  assert.deepEqual(engine.plan(p).rounds,[])
})
test('A backseater already mentioned in this brief can return, but prior drafts never count',()=>{
  const p=sample(19)
  p.brief.text='A backseater said change the color. Fix my inventory search.'
  assert.match(engine.compile(p).text,/That same backseater goes/)
  p.draft={text:engine.compile(p).text,kind:'model'}
  p.brief.text='Fix my inventory search.'
  assert.equal(engine.plan(p).rounds[0].hits[0].returning,false)
  assert.doesNotMatch(engine.compile(p).text,/That same backseater/)
})
test('Model text, two selected improvised pairs, a local event and Swarm are woven once',()=>{
  const p=sample()
  const spec=api.request(p,config)
  const system=spec.body.messages[0].content
  assert.deepEqual(spec.body.response_format.json_schema.schema.required,['speech','reaction','heckler1','replyToHeckler1','backseater1','replyToBackseater1','keyword','focusA','focusB','closeup','callback'])
  assert.doesNotMatch(system,/@@|最多展开|三轮/)
  assert.ok(!system.includes(spec.script.rally.line))
  assert.doesNotMatch(system,/Twitch|paid surveys|DUCKING|J9/)
  const body='Make me GTA 7.\n\nThat’s the whole brief. Make it.'
  const tags='\n@@A1 What game? | GTA 7, I just said it.\n@@B1 Add a plan. | The plan is the line above.\n@@C1 You typed nothing. | I typed enough.\n@@S I need more people on this one game.'
  const {text}=api.parse({output_text:body+tags},p)
  assert.doesNotMatch(text,/What game/)
  assert.match(text,/typed nothing.*typed enough[\s\S]*Add a plan.*line above[\s\S]*Twitch[\s\S]*I NEED MORE PEOPLE[\s\S]*whole brief/)
  const eligible=require('../src/lines').swarm[spec.script.rally.level].map(row=>row[0].toUpperCase())
  assert.equal(eligible.filter(line=>text.includes(line) && !eligible.some(other=>other!==line && other.includes(line) && text.includes(other))).length,1)
  assert.doesNotMatch(text,/@@|[|]/)
  assert.match(api.parse({output_text:body+' @@B1 idea | response'},p).text,/idea.*response/)
  assert.throws(()=>api.parse({output_text:tags},p),/未收到/)
  const fallback=api.parse({output_text:body+'\n@@A1 What game? | GTA 7.\n@@C1 Incomplete'},p)
  assert.ok(fallback.text.startsWith('Make me GTA 7.'))
  assert.doesNotMatch(fallback.text,/@@|Incomplete|Bro ran out of words|Write down what you want|What game/)
  p.locks={1:'Make me GTA 7.'}
  assert.equal(api.parse({output_text:body+tags},p).text.split('\n\n')[0],p.locks[1])
  p.locks={2:'That’s the whole brief. Make it.'}
  assert.equal(api.parse({output_text:body+tags},p).text.split('\n\n')[1],p.locks[2])
})
test('933539 reads a suggestion then responds to a separate heckle without exposing the instructions',()=>{
  const p=io.parse('MC3-10.1.10.10.10.8.10-EN-DUCK-TIBO-933539').data
  p.brief.text='Make GTA 7.'
  const spec=api.request(p,config)
  assert.deepEqual(spec.script.rounds.map(r=>r.hits.map(h=>h.id)),[['B1'],['C1']])
  assert.doesNotMatch(JSON.stringify(spec.body.messages),/@@|[ABC]\d|最多展开|rounds only/)
  const body={speech:'Make GTA 7. The bridge is moving.',reaction:'Look at that gap.',
    backseater1:'Take the ferry.',replyToBackseater1:'Unwanted answer',turn:'I look down.',
    heckler1:'Nice shortcut.',replyToHeckler1:'I beat the traffic!',payoff:'That was the ferry!',
    keyword:'ferry',focusA:'the bridge',focusB:'the ferry',closeup:'the gap',
    callback:'Let me land on that ferry.',viewer1:'private stage direction'}
  const {text}=api.parse({output_text:JSON.stringify(body)},p)
  assert.ok(text.split('\n')[0].includes(body.speech))
  assert.doesNotMatch(text,/ONE MIC|genius/i)
  assert.match(text,/Look at that gap\.[\s\S]*“Take the ferry.”[\s\S]*I look down\.[\s\S]*Nice shortcut.*I beat the traffic![\s\S]*That was the ferry!/)
  assert.doesNotMatch(text,/Unwanted answer|first line|Somebody in chat asks|ran out of words/)
  assert.match(text,/THE BRIDGE[\s\S]*THE FERRY[\s\S]+THE GAP[\s\S]*ZERG IT[\s\S]*MAX COOKING/)
  assert.match(text,/That was the ferry!/)
  assert.ok(text.endsWith('\n\n'+body.callback))
  assert.doesNotMatch(text,/@@|speech|stage direction|[{}]/)
  assert.throws(()=>api.parse({output_text:"Make GTA 7. I'll push harder on @@C2. And hey, @@S wants more chaos."},p),/标记/)
})
test('Keep only complete structured exchanges about a concrete brief and use the local lines for missing replies',()=>{
  const p=sample(69)
  p.brief.text='Fix the login bug. Keep the existing API.'
  const payload={speech:'Fix my login.\n\nKeep the API.',viewer1:'Do I need an account?',replyToViewer1:'Try mine.',
    heckler1:'Unanswered heckle',backseater2:'Not rolled',replyToBackseater2:'Extra pair',more:'Get me more help with this login!'}
  const data=api.parse({output_text:'\x60\x60\x60json\n'+JSON.stringify(payload)+'\n\x60\x60\x60'},p)
  assert.match(data.text,/Works for me.*[\s\S]*Do I need an account.*Try mine.*[\s\S]*GET ME MORE HELP/)
  assert.doesNotMatch(data.text,/Unanswered|Not rolled|Extra pair|replyTo|@@/)
  for (const speech of ['Okay, get a JSON object with a speech field.', 'Viewer1 goes first.','Give the text to replyToViewer1.', 'Now perform short interruptions about the detail.'])
    assert.throws(()=>api.parse({output_text:JSON.stringify({...payload,speech})},p),/格式说明/)
  assert.match(api.parse({output_text:'Keep the JSON file.'},{...p,brief:{text:'Keep the JSON file.',fixed:''}}).text,/JSON file/)
  assert.throws(()=>api.parse({output_text:JSON.stringify({...payload,speech:'I cannot build that.'})},p),/拒绝接单/)
})
test('Reject the earlier role inversion, protect source limits, ignore unrolled slots',()=>{
  const p=sample()
  assert.throws(()=>api.parse({output_text:"Make GTA7? Bro, I'm not building a game engine right now."},p),/拒绝接单/)
  p.levels.R=1
  for(const text of ['How do I fix this?','Make a game. No swarm.','给我报个价。','先别动手。','帮我做个游戏，不要分工。']) {
    p.brief.text=text
    assert.equal(engine.plan(p).rally,null)
    assert.doesNotMatch(api.request(p,config).body.messages[0].content,/@@/)
    assert.doesNotMatch(api.parse({output_text:text+'\n@@A1 hello | bye\n@@S Extra line.'},p).text,/hello|Extra line|@@/)
  }
})
