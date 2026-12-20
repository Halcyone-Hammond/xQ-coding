const test=require('node:test')
const assert=require('node:assert/strict')
const lex=require('../JUICERS.json')
const engine=require('../src/engine')(lex)
const io=require('../src/project')(lex,engine)
const api=require('../src/opencode')
const local={provider:'llama',model:api.llamaAlias}
const code='MC3-10.1.10.10.10.10.10-EN-DUCK-TIBO-933539'
function project(text='Make GTA 7.',levels={}){
  const p=io.parse(code).data
  p.brief.text=text
  Object.assign(p.levels,levels)
  return p
}
const prepare=p=>api.request(p,local)
const names=spec=>spec.body.response_format.json_schema.schema.required
const guide=p=>prepare(p).body.messages[0].content
const parse=(p,data)=>api.parse({output_text:JSON.stringify(data)},p)

const crew=require('../src/mobilize')
const run=require('../preview/v010-9b-933539-raw.json')
const take=run.raw
const stats=require('../preview/v010-9b-933539-mix.json')
const {createHash}=require('node:crypto')
function checkShare(result){
  const c=result.composition
  assert.ok(c && c.share>=.45,c && JSON.stringify([c.amount,c.total]))
  assert.equal(c.total,crew.units(result.text))
  assert.equal(c.amount,crew.units(c.blocks.join('\n\n')))
  assert.equal(c.share,c.amount/c.total)
  assert.equal(c.blocks.length,new Set(c.blocks).size)
  assert.equal(c.orders.length,new Set(c.orders).size)
  for(const block of c.blocks)assert.ok(result.text.split('\n\n').includes(block))
  for(const step of ['start','split','detail','finish'])assert.ok(c.orders.includes(step))
}
test('Keep the v0.10 recording immutable, and recompose its fields under the new Radio and Swarm rules',()=>{
  const fs=require('node:fs'),path=require('node:path')
  const p=io.parse(run.recipe).data
  p.brief.text=run.brief
  const spec=prepare(p)
  assert.equal(run.requests,1)
  assert.equal(run.finishReason,'stop')
  assert.equal(run.model,local.model)
  assert.notEqual(createHash('sha256').update(JSON.stringify(spec.body)).digest('hex'),run.requestSha256)
  const historical=fs.readFileSync(path.join(__dirname,'../preview/v010-9b-933539.txt'),'utf8')
  assert.equal(crew.units(historical),stats.total)
  assert.equal(crew.units(stats.blocks.join('\n')),stats.amount)
  assert.equal(createHash('sha256').update(historical).digest('hex'),'356e24b6f97e28641d0f113466ca1514226c823dc67d7fff8e28400fcd9db0ff')
  const result=api.parse({model:run.model,choices:[{message:{content:JSON.stringify(take)},finish_reason:run.finishReason}]},p)
  assert.equal(result.notice,'')
  checkShare(result)
  for(const key of ['speech','reaction','turn','payoff','heckler1','replyToHeckler1','backseater1','callback'])assert.ok(result.text.includes(take[key]),key)
  assert.ok(result.text.includes(take.replyToBackseater1))
  for(const key of ['focusA','focusB'])assert.ok(result.text.includes(take[key].toUpperCase()))
  assert.match(result.text,/star[\s\S]*ZERG IT[\s\S]*MAX COOKING/i)
  assert.equal((result.text.match(/GTA 7/g)||[]).length,1)
  assert.equal(result.recognition.review,false)
  assert.doesNotMatch(result.text,/deli|neon sign|done already|ran out of words|write down what you want|whole brief|ONE MIC!.*ONE MIC!|@@|replyTo/i)
})
test('A setting comes from the request only. Propose actions under one stable rule with no prescribed plot or speaker antics',()=>{
  const p=project()
  assert.equal(io.code(p),code)
  const a=prepare(p)
  assert.equal(a.body.seed,933539)
  assert.equal(a.body.messages[1].content,p.brief.text)
  assert.match(guide(p),/Grand Theft Auto[\s\S]*wanted stars[\s\S]*You choose the premise[\s\S]*perspective shifts[\s\S]*84 words/)
  assert.match(guide(p),/FIRST request[\s\S]*big wish[\s\S]*situation = picture me[\s\S]*reaction = a sudden idea[\s\S]*direct request/)
  assert.doesNotMatch(guide(p),/tradeoff|dilemma|pay changes|specific mechanic|hold back|second choice/i)
  for(const input of ['Make GTA7.','Make Grand Theft Auto 7.','做一个侠盗猎车手7。'])assert.match(guide(project(input)),/Grand Theft Auto\./)
  assert.doesNotMatch(guide(p),/cockroach|BMW|short brief|neon sign|drains your pay|xQc|zerg it|swarm it|juicers|OVERDOSE|example for input/i)
  for(const input of ['Build a cozy game.','Create a puzzle game for two friends on a train.','Write a short story.'])
    assert.doesNotMatch(guide(project(input)),/Grand Theft Auto|wanted stars/i)
  assert.deepEqual(names(a),['speech','backseater1','replyToBackseater1','situation','guess','reveal','blurt','heckler1','replyToHeckler1','reaction','viewer1','replyToViewer1','turn','payoff','keyword','focusA','focusB','closeup','callback'])
  assert.deepEqual(names(a),Object.keys(a.body.response_format.json_schema.schema.properties))
  assert.equal(a.body.response_format.json_schema.schema.additionalProperties,false)
  p.draft={kind:'model',text:'Private previous idea'}
  assert.deepEqual(prepare(p).body,a.body)
  const remote=api.request(p,{model:'gpt-5',protocol:'responses'})
  const input=JSON.parse(remote.body.input)
  assert.equal(input.example,undefined)
  assert.equal(input.brief,p.brief.text)
  assert.equal(remote.body.instructions,guide(p))
})
test('I, C and E control the proposal. J7 through J10 and S8 through S10 share a model request and differ in delivery',()=>{
  for(const key of ['I','C','E']){
    const drafts=Array.from({length:10},(_,i)=>prepare(project(undefined,{[key]:i+1})).body)
    assert.equal(new Set(drafts.map(b=>b.messages[0].content)).size,10,key)
  }
  for(const [key,values] of [['J',[7,8,9,10]],['S',[8,9,10]]]){
    const projects=values.map(n=>project(undefined,{[key]:n}))
    for(const p of projects)assert.deepEqual(prepare(p).body,prepare(project()).body)
    assert.equal(new Set(projects.map(p=>parse(p,take).text)).size,values.length)
  }
  assert.doesNotMatch(guide(project(undefined,{I:2})),/invent one audacious|wanted stars/i)
  assert.doesNotMatch(guide(project(undefined,{C:1})),/perspective shifts/)
  assert.deepEqual(names(prepare(project(undefined,{E:4,R:1,S:1}))),['speech','callback'])
  assert.match(guide(project('Design a poster.')),/single still image/)
  assert.match(guide(project('Write a short story.')),/character or a reader/)
  for(const language of ['ZH','MIX']){
    const p={...project('做一个太空游戏。'),language}
    assert.match(guide(p),/中文/)
    assert.match(guide(p),/Playable design/)
    assert.doesNotMatch(guide(p),/GTA|Grand Theft Auto/)
  }
})
test('Independent host and Radio blocks keep their order, one final chant, ban unrequested fields across 300 seeds',()=>{
  const launches=new Set()
  for(let seed=0;seed<300;seed++){
    const p={...project('Make a puzzle game.',{R:seed%10+1,E:4+seed%7}),seed}
    const spec=prepare(p)
    const spoken=names(spec).filter(key=>!['guess','reveal','blurt','keyword','focusA','focusB','closeup'].includes(key))
    const data=Object.fromEntries(spoken.map((name,i)=>[name,'Cue_'+i+'_!']))
    Object.assign(data,{keyword:'mirror',focusA:'edge',focusB:'reflection',closeup:'ink',stray:'DO NOT SHOW'})
    const result=parse(p,data)
    checkShare(result)
    const text=result.text
    assert.deepEqual(Array.from(text.matchAll(/Cue_(\d+)_/g),m=>Number(m[1])),spoken.map((_,i)=>i),'order for '+seed)
    assert.equal((text.match(/\bzerg it\b/gi)||[]).length,1)
    assert.equal((text.match(/MAX COOKING/g)||[]).length,1)
    assert.ok(text.endsWith(data.callback))
    assert.doesNotMatch(text,/DO NOT SHOW|ran out of words|Write down what you want|@@|replyTo/)
    launches.add(result.composition.blocks.slice(0,2).join(' '))
  }
  assert.ok(launches.size>=8)
})
test('Swarm counts the actual visible words or Han characters with dialogue and events included in the denominator',()=>{
  assert.equal(crew.units("We’re re-doing 第2次。"),5)
  for(const language of ['EN','ZH','MIX'])for(let seed=1800;seed<1850;seed++){
    const p={...project('Make a new game.'),seed,language}
    const data=Object.fromEntries(names(prepare(p)).map((name,i)=>[name,'Beat '+i+'.']))
    const en=language==='EN'
    Object.assign(data,{situation:en?'I need the ticket.':'我需要车票。',reaction:(en?'The traffic turns left and I wait for the next light ':'我在路灯下面等着下一班车开过来').repeat(seed===1812?40:7)+'。',
      keyword:en?'ticket':'车票',focusA:en?'the bus':'公交车',focusB:en?'the waiting line':'队伍',closeup:en?'the ticket':'车票'})
    const result=parse(p,data)
    checkShare(result)
    if(seed===1812){
      assert.match(result.text,/Twitch/)
      assert.ok(result.composition.orders.some(key=>key.startsWith('rehearsal/')))
    }
    for(const key of ['focusA','focusB','closeup'])assert.ok(result.composition.blocks.join(' ').includes(data[key].toUpperCase()))
  }
})
test('Questions, corrections, exact tasks, low imagination and locked paragraphs retain the original boundaries',()=>{
  for(const text of ['Fix the save button that disappears on hover.','How can I make a game?','Create an API. Do not add features.','Make a game in one sentence.','Write a Python function.','先别动手，帮我想一款游戏。','做一个花园。不要自由发挥。']){
    assert.equal(prepare(project(text)).script.pitch,undefined,text)
  }
  const p=project()
  p.locks={1:'Do not touch this.'}
  assert.equal(prepare(p).script.pitch,undefined)
  assert.throws(()=>parse(p,{speech:'Changed.'}),/锁定/)
  p.locks={}
  p.brief.fixed='No new mechanics.'
  assert.equal(prepare(p).script.pitch,undefined)
  assert.match(prepare(p).body.messages[1].content,/No new mechanics/)
  assert.equal(prepare(project(undefined,{I:1})).script.pitch,undefined)
  assert.throws(()=>prepare(project(undefined,{S:0})),/S0/)
  const single=project('Create a game. No chat. No swarm.')
  const spec=prepare(single)
  assert.deepEqual(names(spec),['speech','situation','guess','reveal','blurt','reaction','turn','payoff','keyword','callback'])
  assert.equal(spec.script.rally,null)
  assert.deepEqual(spec.script.rounds,[])
  assert.doesNotMatch(parse(single,{speech:'Create a game.',viewer1:'LEAK',teams:'LEAK',more:'LEAK',callback:'Play it.'}).text,/LEAK|Swarm|Zerg|MAX COOKING/i)
})
test('Neither the missing title in the historical take nor a missing number is ever inserted in post',()=>{
  const p=project()
  const old=require('../preview/v091-9b-933539-raw.json')
  const result=parse(p,old.raw)
  assert.match(result.notice,/编号/)
  assert.doesNotMatch(result.text,/GTA|Grand Theft Auto/i)
  assert.ok(result.recognition.review)
  checkShare(result)
  const bare={...take,speech:'I want a city.'}
  const without=parse(p,bare)
  assert.doesNotMatch(without.text,/GTA|Grand Theft Auto/i)
  assert.deepEqual(without.recognition.evidence,['wanted','city','stakes'])
  const fake=parse(p,{speech:'Make GTA 7. The police are in traffic and a job pays cash.',reaction:'The stars twinkle.',turn:'I feel fine here.',payoff:'I fly.',callback:'GTA 7.',heckler1:'Cops?',replyToHeckler1:'Traffic!',focusA:'the wanted level',focusB:'the cash',closeup:'a car'})
  assert.ok(fake.recognition.review)
  assert.deepEqual(fake.recognition.evidence,[])
  assert.doesNotMatch(fake.text,/Grand Theft Auto/)
})
test('Remove only copied field directions. Keep the actual idea, ordinary quotations and times',()=>{
  const p=project('Create Moonlight 42.',{R:1,J:5,S:1})
  const data={speech:'A song that changes with every step.',
    reaction:'Phrase as a design request. I hear a sign whisper “Time: 6:30”.',
    turn:'A second choice I could make under the SAME rule: I walk backwards.',
    payoff:'The whole city sings.',callback:'Let me conduct with my feet.'}
  const result=parse(p,data)
  assert.match(result.notice,/编号/)
  assert.ok(result.text.startsWith(data.speech))
  assert.match(result.text,/“Time: 6:30”/)
  assert.match(result.text,/I walk backwards\./)
  assert.ok(result.text.endsWith(data.callback))
  assert.doesNotMatch(result.text,/Moonlight 42|a design request|the SAME rule/i)
  data.speech='Make me Moonlight 42. A song that changes with every step.'
  assert.equal(parse(p,data).text.match(/Moonlight 42/g).length,1)
  assert.doesNotMatch(parse({...p,language:'ZH'},{speech:'请做一首跟着脚步变调的歌。',callback:'听见脚步了吗？'}).text,/Moonlight/)
})
test('Only quoted instructions echoed in the appropriate field may be removed, and source wording is protected',()=>{
  const p=project('Design a scene called Suddenly Get Quiet.',{J:5,R:1,S:1})
  const data={speech:p.brief.text,reaction:'Suddenly get quiet. Hold the note.',callback:'Suddenly get quiet. Someone is listening.'}
  const result=parse(p,data)
  assert.match(result.text,/Suddenly get quiet\. Hold the note\./)
  assert.ok(result.text.endsWith(data.callback))
})
test('Discard invalid focus and unrequested crew lines. Missing exchange halves never supply a synthetic reply',()=>{
  const p=project()
  const result=parse(p,{...take,focusA:'Swarm it!',focusB:'@@S',closeup:'MAX COOKING',keyword:'Chat: leaked',
    teams:'One team of impostors',more:'Get another team of impostors',replyToHeckler1:''})
  assert.doesNotMatch(result.text,/impostor|@@|leaked|a lot of stress/i)
  assert.equal(result.text.match(/zerg it/gi).length,1)
  assert.equal(result.text.match(/max cooking/gi).length,1)
  checkShare(result)
})
test('Movie prompts stay in the correct medium and a discovery has to follow the observation',()=>{
  for(const brief of ['I wanna make a movie of my China trip, Macau only.','Make a film of my trip to Porto.','剪一部旅行电影。']){
    const p=project(brief)
    const spec=prepare(p)
    assert.equal(engine.analyze(p.brief).domain,'film')
    assert.equal(spec.script.pitch.domain,'film')
    const system=guide(p)
    assert.match(system,/personal travel movie[\s\S]*geographic restriction/)
    assert.doesNotMatch(system,/player|gameplay|dilemma|tradeoff|wanted stars|Grand Theft Auto|Senado|egg tart/i)
    assert.equal(spec.body.messages[1].content,brief)
  }
  const p=project('Make a film of my trip to Porto.',{R:1})
  const input={speech:'I want a movie of my trip to Porto.',situation:'Say I caught a tram on the hill.',reaction:'What if the tram rang between each cut?',turn:'When it stops, the streets get quiet.',payoff:'I hear the bell from home.',keyword:'bell',focusA:'a tram',focusB:'the streets',closeup:'the bell',callback:'Give me a reason to listen.'}
  const out=parse(p,input)
  assert.match(out.text,/a tram on the hill[\s\S]+What if the tram/)
  assert.doesNotMatch(out.text,/genius|one mic/i)
  assert.match(out.text,/ZERG[\s\S]*TEN[\s\S]+(?:IN PARALLEL|AT ONCE)[\s\S]+ONE CUT/)
  assert.ok(out.text.endsWith(input.callback))
  checkShare(out)
  assert.doesNotMatch(parse(project('Make a film of my trip to Porto.',{J:6,R:1,S:1}),input).text,/genius|swarm|zerg/i)
})
test('Explain the finale on eligible short and long takes across seeds without granting tools',()=>{
  for(let seed=0;seed<80;seed++){
    const p={...project('Make a puzzle game.',{J:seed%2?10:8,R:1}),seed}
    for(const body of [parse(p,take).text,engine.compile(p).text]){
      assert.equal((body.match(/\bzerg\b[^\n]{0,55}(?:times ten|ten times)/gi)||[]).length,1)
      assert.equal((body.match(/ZERG IT\b/gi)||[]).length,1)
    }
  }
})
test('Go only requests a reduced effort when supported by the selected Chat Completions catalog entry',()=>{
  const p=project()
  for(const [efforts,expected] of [[['none','high'],'none'],[['low','max'],'low'],[['high','max'],undefined]]){
    const [entry]=api.models({data:[{id:'test-only',api:{'chat-completions':{}},capabilities:{reasoning:{effort:efforts}}}]})
    const config={model:entry.id,protocol:entry.protocol,effort:entry.effort}
    assert.equal(api.request(p,{...config,provider:'go'}).body.reasoning_effort,expected)
    assert.equal(api.request(p,{...config,provider:'models'}).body.reasoning_effort,undefined)
    assert.equal(api.request(p,{...config,provider:'go',protocol:'responses'}).body.reasoning_effort,undefined)
  }
})
