const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const preview=file=>fs.readFileSync(path.join(__dirname,'../preview',file),'utf8')
const mark=require('../src/mark')
const ref=require('../src/mark-reference.json')
const show=require('../src/show'),chat=require('../src/chat')
const engine=require('../src/engine')(require('../JUICERS.json'))
const p={...engine.makeRecipe(),brief:{text:'Make GTA 7.',fixed:''},seed:933539,language:'EN',locks:{},levels:{J:10,U:1,I:10,C:10,E:10,R:10,S:10}}
const opts={brief:p.brief.text,levels:p.levels}
const row=(m,id)=>m.rows.find(r=>r.id===id)
const original=preview('v010-9b-933539.txt')
test('xQc-Mark uses the seven real windows and the 40 selected course clips, identifies strengths and localizes detours',()=>{
  const base=require('../preview/cadence-v011.json')
  assert.deepEqual(ref.stream,base.raw.profile)
  assert.equal(ref.hash,base.raw.sha256)
  assert.equal(ref.course.samples,40)
  assert.deepEqual(ref.files,base.courses.sources)
  const report=mark.score(original,opts)
  assert.deepEqual(report,mark.score(original,opts))
  assert.equal(report.weight,100)
  assert.equal(report.detail.length,7)
  assert.equal(report.total,297)
  assert.equal(report.crew.amount,140)
  assert.equal(report.crew.share,140/297)
  assert.equal(row(report,'cadence').score,79.5)
  assert.ok(row(report,'first').score<30)
  assert.ok(report.flags.some(f=>f.paragraph===9 && f.quote.includes('done already')))
  assert.ok(report.flags.some(f=>f.paragraph===8 && f.tip.includes('neon sign')))
  assert.ok(row(report,'swarm').score<100)
  for(const r of report.detail)assert.ok(Number.isFinite(r.similarity))
})
test('Scoring supports partial evidence, Chinese, brief constraints and genuine requests for review',()=>{
  const short=mark.score('我想做一个能在下雨时弹出提示的时钟。')
  assert.ok(short.short && !short.english && !short.detail.length)
  for(const id of ['cadence','intent','radio','swarm','expertise'])assert.equal(row(short,id).score,null)
  assert.ok(short.weight<100)
  const genuine=mark.score('I just tested your game. Please fix the sound.',{brief:'Fix your existing game.'})
  assert.ok(!genuine.flags.some(f=>f.label.includes('验收')))
  const missing=mark.score('Make my clock show 17 moons.',{brief:'Make my clock show 7 moons.'})
  assert.ok(missing.flags.some(f=>f.tip.includes('7')))
  assert.throws(()=>mark.score(' '),/粘贴/)
  assert.throws(()=>mark.score('A'.repeat(160001)),/160000/)
})
test('No reward for repeated chants, assistant role or made-up completion; no penalty for a silent draw',()=>{
  const spam=mark.score('SWARM IT! ZERG IT! MAX COOKING! '.repeat(24),opts)
  assert.ok(spam.score<40)
  assert.ok(mark.score('As an AI, I will make that game for you.',opts).score<=45)
  const clean=mark.score('I want you to make a city game.\n\nIf I take a taxi, let me see the fare drop when I wait.\n\nGive me a reason to walk.',{levels:{J:6,U:2,I:10,E:10,R:8,S:1}})
  assert.equal(row(clean,'radio').score,null)
  assert.equal(row(clean,'swarm').score,null)
  assert.ok(row(clean,'first').score>90)
  assert.ok(row(clean,'flow').score>90)
  assert.ok(clean.score>spam.score)
})
test('J changes reactions without changing audience winners, event rolls or turn timing',()=>{
  const modes=new Set()
  let cold=0,hot=0
  for(let seed=0;seed<1200;seed++){
    const rolls=J=>show.roll(seed,10,3,undefined,false,J)
    const shape=rounds=>rounds.map(r=>[r.turn,r.bids,r.hits.map(h=>h.role),r.event?.[0],r.interrupt])
    const a=rolls(3),b=rolls(10)
    assert.deepEqual(shape(a),shape(b))
    cold+=a.flatMap(r=>r.hits).filter(h=>h.mode==='heated').length
    hot+=b.flatMap(r=>r.hits).filter(h=>h.mode==='heated').length
    for(const h of b.flatMap(r=>r.hits))modes.add(h.mode)
  }
  assert.equal(modes.size,4)
  assert.ok(hot>cold*3)
})
test('Every active Radio tier reduces entries versus v0.9. Caps apply to replies, including follow-ups',()=>{
  const then=require('../preview/cadence-v09.json').radio
  const now=require('../preview/cadence-v011.json').radio
  for(let i=1;i<10;i++){
    assert.ok(now[i].interruptions<then[i].interruptions)
    assert.ok(now[i].silent>then[i].silent)
  }
  const maxima=[]
  for(let R=1;R<=10;R++){
    let maximum=0
    for(let seed=0;seed<4000;seed++){
      const rounds=show.roll(seed,R,3,undefined,false,10)
      const replies=rounds.flatMap(r=>r.hits).reduce((n,h)=>n+Number(h.reply)+(h.volley||0),0)
      maximum=Math.max(maximum,replies)
      if(R<=8)assert.ok(replies<=2)
      if(R===9)assert.ok(replies<=3)
    }
    maxima.push(maximum)
  }
  assert.deepEqual(maxima.slice(-3),[2,3,5])
})
test('A glance has no model field, read-only has no retort, a short answer is bounded and heated speech has its own voice',()=>{
  const s=engine.plan(p)
  const sample={role:'Viewer',index:0,id:'A1',occurrence:0}
  for(const mode of ['call','read','short','heated']){
    const hit={...sample,mode,reply:['short','heated'].includes(mode)}
    const round={hits:[hit],R:8,turn:0}
    const fields=show.fields({...s,rounds:[round]})
    const speech=chat.say(s,hit,['Again?','Try the bridge. Then take the bus.'],false,round)
    assert.equal(fields.includes('viewer1'),mode!=='call')
    assert.equal(fields.includes('replyToViewer1'),hit.reply)
    if(mode==='call')assert.equal(speech,'CHAT?!')
    if(mode==='read')assert.doesNotMatch(speech,/bridge/)
    if(mode==='short')assert.ok(speech.endsWith('Try the bridge.'))
    if(mode==='heated')assert.match(speech,/! Try the bridge\. Then take the bus\./)
  }
})
test('Opening stays intact, the same person argues at R10 and future Swarm orders stay uppercase',()=>{
  const api=require('../src/opencode'),project={...p,seed:5}
  const spec=api.request(project,{provider:'llama',model:api.llamaAlias})
  const order=spec.body.response_format.json_schema.schema.required
  assert.ok(order.indexOf('pushback')>order.indexOf('replyToHeckler1'))
  const raw=Object.fromEntries(order.map((key,i)=>[key,'Cue '+i+'.']))
  Object.assign(raw,{speech:'Make GTA 7. I want a city where the cheapest ride can cost the most.',situation:'Imagine a taxi at a red light.',reaction:'If my fare goes up, I want a choice.',turn:'I could walk.',payoff:'A full cab should drive by.',callback:'Give me a reason to walk.',focusA:'the fare',focusB:'the taxi',closeup:'the red light',keyword:'fare',pushback:'Still cheaper.',retort:'You forgot the meter!'})
  const result=api.parse({output_text:JSON.stringify(raw)},project)
  assert.match(result.text,/Make GTA 7\.[\s\S]*Imagine a taxi[\s\S]*SAME GUY.*Still cheaper.*forgot the meter.*TRYING TO FINISH/)
  assert.ok(result.text.endsWith(raw.callback))
  assert.ok(result.composition.blocks.every(x=>x.toUpperCase()===x))
  assert.ok(result.composition.share>=.45)
  assert.doesNotMatch(result.text,/done already|just showed me|who finished|fired|you built|you made/i)
  const s1=engine.compile({...project,levels:{...project.levels,S:1}}).text
  assert.match(s1,/SAME GUY/)
  assert.doesNotMatch(s1,/Zerg|swarm/i)
  assert.doesNotMatch(engine.compile({...project,levels:{...project.levels,R:9}}).text,/SAME GUY/)
})
