const test=require('node:test'),assert=require('node:assert/strict')
const lex=require('../JUICERS.json'),e=require('../src/engine')(lex),io=require('../src/project')(lex,e)
const api=require('../src/opencode'),live=require('../src/live-take')
const brief='Make me an epic gambling cartoon.'
const recipe=(text=brief,changes={},seed=933539)=>{
  const p=io.parse('MC3-7.4.7.7.8.5.4-EN-DUCK-TIBO-'+seed).data
  p.brief.text=text
  Object.assign(p.levels,changes)
  return p
}
const spec=p=>api.request(p,{provider:'llama',model:api.llamaAlias})
const read=(p,output_text,n=0)=>api.parse({output_text},p,n).text

test('A single breath keeps the request, tone and addressee when the model echoes, quotes or reverses the roles',()=>{
  const p=recipe(brief,{J:10,I:1,E:1,S:10,R:10})
  assert.ok(e.plan(p).quick)
  assert.equal(e.plan(p).juice,false)
  assert.deepEqual(e.plan(p).rounds,[])
  assert.equal(e.plan(p).rally,null)
  assert.match(spec(p).body.messages[0].content,/one short English sentence/i)
  const expected=e.compile(p).text
  for(const line of [brief,'"'+brief+'"','“'+brief+'”','I need to make me an epic gambling cartoon!','I need to make you an epic gambling cartoon!','Bruh!']){
    assert.equal(read(p,line),expected)
  }
  const takes=new Set()
  for(let seed=0;seed<100;seed++){
    p.seed=seed
    const body=read(p,brief)
    assert.equal(body,e.compile(p).text)
    assert.notEqual(body,brief)
    assert.match(body,/make me an epic gambling cartoon/i)
    assert.doesNotMatch(body,/["“”\n]|chat|team|swarm|zerg|bruh/i)
    assert.ok(body.length<brief.length+25)
    assert.equal(body.match(/[.!?]/g).length,1)
    takes.add(body)
  }
  assert.ok(takes.size>=6)
  assert.notEqual(read(p,brief,1),read(p,brief))
  for(const text of ['An epic gambling cartoon.','GTA 7.','How does this work?']){
    const q=recipe(text,{J:10,E:1})
    const out=e.compile(q).text
    assert.notEqual(out,text)
    assert.ok(out.includes(text.slice(0,-1)))
    if(text.endsWith('?'))assert.ok(out.endsWith('?'))
  }
  const pickup='Oh make me an epic gambling cartoon!'
  assert.match(read(p,pickup),/^OH, .*make me an epic gambling cartoon!$/)
  assert.equal(read({...p,levels:{...p.levels,J:7}},pickup),pickup)
  const acted='Dude, make me an EPIC gambling cartoon!'
  assert.equal(read(p,'“'+acted+'”'),acted)
  p.levels.S=0
  assert.equal(e.compile(p),null)
})
test('Short voice works in Chinese and respects quiet, quoted, literal, paused, and locked material',()=>{
  const p=recipe('给我做一部卡通短片。',{J:10,E:1})
  p.language='ZH'
  for(const t of [read(p,p.brief.text),e.compile(p).text]){
    assert.match(t,/给我做一部卡通短片/)
    assert.ok(t.endsWith('！'))
    assert.doesNotMatch(t,/[a-z\n]/i)
  }
  for(const text of ['Make a clock exactly as written.','Make a logo that says “XYZ”.','Make a JSON schema.','Make an icon. No filler.','Make me a clock, but hold off for now.']){
    const x=recipe(text,{J:10,E:1})
    assert.equal(e.plan(x).quick,false,text)
  }
  const x=recipe('Make GTA 7.',{J:2,E:1})
  assert.match(e.compile(x).text,/^Mhm… Make GTA 7\.$/)
  x.levels.J=10
  x.locks={1:x.brief.text}
  assert.equal(read(x,x.brief.text),x.brief.text)
  x.locks={}
  x.brief.fixed='No new facts.'
  assert.equal(e.plan(x).quick,false)
})
test('J7 adds one light aside to an available gap while preserving every host field and the final request',()=>{
  const raw={speech:brief,situation:'A single die rolls across the felt.',reaction:'Pull way back on that roll.',
    turn:'Every table tips sideways.',callback:'Cut back the instant it stops.'}
  let count=0
  const variants=new Set()
  for(let seed=0;seed<96;seed++){
    const p=recipe(brief,{J:7,R:1,S:1},seed)
    const text=read(p,JSON.stringify(raw))
    const middle=text.slice(text.indexOf(brief)+brief.length)
    const hits=live.mutters.map(row=>row[0]).filter(v=>middle.includes(v))
    assert.ok(hits.length<=1)
    if(!hits.length)continue
    count++
    variants.add(hits[0])
    assert.ok(text.indexOf(hits[0])>text.indexOf(brief))
    assert.ok(text.endsWith(raw.callback))
    assert.equal(text,read(p,JSON.stringify(raw)))
  }
  assert.ok(count>18 && count<96)
  assert.ok(variants.size>=8)
})
test('Four cinematic directions shape the host fields before optional asides without changing Radio',()=>{
  const views=new Set(),local=new Set(),rounds=new Set()
  for(const [c,feature] of [[7,/wide view/],[8,/line up those TWO shapes/],[9,/ENORMOUS/],[10,/BACK in time/]]){
    const p=recipe(brief,{C:c})
    const {script,body}=spec(p)
    assert.equal(script.pitch.domain,'film')
    assert.ok(script.pitch.storyboard && script.pitch.story)
    const system=body.messages[0].content
    assert.match(system,feature)
    assert.doesNotMatch(system,/own footage|impatient amateur|Christopher Nolan|Picasso/i)
    assert.deepEqual(body.response_format.json_schema.schema.required.slice(0,5),['speech','situation','reaction','turn','callback'])
    rounds.add(JSON.stringify(script.rounds))
    views.add(system)
    local.add(e.compile(p).text)
  }
  assert.equal(views.size,4)
  assert.equal(local.size,4)
  assert.equal(rounds.size,1)
  const trip=spec(recipe('Make an animated short film of my trip to Macau.',{C:10}))
  assert.ok(trip.script.pitch.travel && !trip.script.pitch.story)
  assert.match(trip.body.messages[0].content,/personal travel movie/)
  assert.equal(e.analyze(recipe('Draw a cartoon poster.').brief).domain,'image')
  assert.equal(e.analyze(recipe('给我做一部动画短片。').brief).domain,'film')
  assert.equal(spec(recipe(brief,{E:1})).script.pitch,undefined)
})
