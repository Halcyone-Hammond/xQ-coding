const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
const api=require('../src/opencode'),mark=require('../src/mark'),daily=require('../src/everyday')
const {host}=require('../src/host'),reference=require('../src/daily-reference.json')
const archive=require('../preview/v012-macau-comparison-933539.json')
const {presets,replay,recorded}=require('./daily-compare.cjs')
function movie(text=archive.options.brief,levels={},seed=933539){
  const p=io.parse(archive.recipe).data
  return {...p,levels:{...daily.levels,...levels},seed,language:/\p{Script=Han}/u.test(text)?'ZH':'EN',brief:{text,fixed:''}}
}
const plan=p=>api.request(p,{provider:'llama',model:api.llamaAlias})
test('Daily reference is reproducible without shipping clip text. Calibration and check segments do not overlap',()=>{
  assert.equal(reference.all.words,1245)
  assert.equal(new Set([...reference.calibration.ids,...reference.check.ids]).size,12)
  assert.equal(reference.all.samples,12)
  assert.ok(!JSON.stringify(reference).includes('"text"'))
  if(fs.existsSync(path.resolve(__dirname,'../.local/curriculum.js.txt')) && fs.existsSync(path.resolve(__dirname,'../.local/curriculum-2.js.txt')))
    assert.deepEqual(require('./daily-reference.cjs').create(),reference)
})
test('Daily is recipe blind, removes crowd quotes and orders, keeps the speaker and ordinary quotes',()=>{
  const main='Dude, I wanna make a movie. I am looking at my shoes right now. Do you see the little mark on the side of my shoe? Hold on, what if every time I step on a line it cuts to another street?'
  const extra='This guy goes, “Do it again?”\n\nGET THE WHOLE SWARM ON THIS CUT. GO, GO!\n\n'
  assert.equal(host(extra+main),main)
  assert.deepEqual(mark.daily(main),mark.daily(extra+main))
  assert.equal(host('I go, “Wait for me.” Chat, “Why?” Let me finish.'),'I go, “Wait for me.” Let me finish.')
  assert.equal(host('That same backseater goes, “Cut it.” No.'),'No.')
  assert.equal(mark.daily('短稿。').score,null)
  assert.equal(mark.daily('One line.').score,null)
  assert.equal(mark.daily(main).detail.length,7)
  assert.throws(()=>mark.daily('x'.repeat(160001)),/160000/)
})
test('Daily J7 keeps the six other levels and uses the 41-point Tibo recipe',()=>{
  assert.deepEqual(Object.values(daily.levels),[7,...presets.team.slice(1)])
  assert.equal(engine.total(daily.levels),41)
  assert.equal(engine.over({...movie(),mode:'civilian'}),1)
  assert.equal(engine.over({...movie(),mode:'tibo-reset'}),0)
  assert.equal(require('../src/personas').pick(daily.levels).id,'juicer')
  assert.equal(engine.makeRecipe().levels.J,7)
  assert.ok(engine.plan(movie()).everyday)
  assert.ok(engine.plan(movie(undefined,{J:6})).everyday)
  for(const extra of [{J:5},{J:8},{S:8},{R:8},{E:1},{I:1}])assert.ok(!engine.plan(movie(undefined,extra)).everyday)
  assert.equal(engine.plan(movie(undefined,{S:0})),null)
  assert.throws(()=>plan(movie(undefined,{S:0})),/S0/)
})
test('Macau keeps six offline scenes separate from the model reaction and edit. No repair pasted into an old reply',()=>{
  const seen=new Set(),lessons=new Set(),offline=new Set()
  for(let seed=0;seed<90;seed++){
    const p=movie(undefined,{R:1},seed)
    const {script,body}=plan(p)
    const m=script.macau
    seen.add(m.id)
    lessons.add(script.everyday.clip)
    const text=engine.compile(p).text
    assert.equal(text,engine.compile(p).text)
    assert.ok(body.messages[0].content.includes(m.hint))
    const local=engine.plan(p).macau
    offline.add(local.id)
    assert.ok(!JSON.stringify(body).includes(local.turn[0]))
    assert.doesNotMatch(m.hint,/\b(?:wheel|credits|BOOK|lift|phone|spin|coin|jackpot|roulette|pocket)\b/i)
    assert.ok(!m.setup && !m.turn)
    assert.equal(body.messages[1].content,p.brief.text)
    assert.doesNotMatch(text,/Chat|heckler|backseater/i)
  }
  assert.equal(offline.size,6)
  assert.ok(seen.size>=20)
  assert.equal(lessons.size,6)
  const p=movie()
  assert.equal(engine.plan(p).macau.id,'wheel')
  assert.match(engine.compile(p).text,/one more spin[\s\S]*suitcase[\s\S]*other wheel/i)
  assert.match(engine.compile(movie('帮我把澳门旅行剪成一部电影。')).text,/再转一把[\s\S]*行李箱/)
  assert.match(engine.compile(movie(undefined,{R:1},5)).text,/BOOK, BOOK, BOOK/)
  assert.ok(engine.plan(movie('Make a film of my trip to Macao.')).macau)
  assert.doesNotMatch(api.parse({output_text:archive.runs['9B'].content},p).text,/one more spin|gamba|photos app/i)
})
test('Macau alone, negative constraints, editing restrictions and locked drafts never trigger a skit',()=>{
  for(const text of ['Make a movie of my trip to Porto.','Plan my trip to Macau.','Make a Macau movie.',
    'Make a documentary film of my Macau trip.','Make a film of my Macau trip, no gambling jokes.',
    'Make a film of my Macau trip. Food only.','把澳门旅行剪成一部电影，不要博彩梗。','帮我把澳门旅行剪成一部亲子电影。']){
    const p=movie(text)
    assert.ok(!engine.plan(p).macau,text)
    assert.doesNotMatch(JSON.stringify(plan(p).body),/self-deprecating gamba/)
  }
  for(const p of [movie(undefined,{I:4}),movie(undefined,{E:6}),{...movie(),locks:{1:'Keep the light.'}},
      {...movie(),brief:{text:archive.options.brief,fixed:'Do not add anything.'}}])assert.ok(!engine.plan(p).macau)
})
test('The comparison reproduces archived 9B fields, full history scores and the offline example',()=>{
  const published=require('../preview/v014-daily.json')
  const {digest}=require('./juice-bench.cjs')
  const {offline,...takes}=replay(presets.team)
  const {offline:oldOffline,...saved}=published.replay
  const {j6only,...same}=takes,{j6only:past,...recordings}=saved
  assert.deepEqual(same,recordings)
  // This historical control uses C10 E10 even at J6. It now gets both
  // a color word and an overlong beat, while retaining the prior sentences.
  for(const fragment of past.text.split('\n\n'))assert.ok(j6only.text.includes(fragment),fragment)
  assert.notEqual(offline.text,oldOffline.text)
  assert.equal(digest(JSON.stringify({...takes,offline})),require('../preview/v020-juice-bench.json').replayDigest)
  const updated=recorded(presets.team)
  assert.equal(digest(fs.readFileSync(path.resolve(__dirname,'../preview/v014-daily.json'))),'b74978214f3fbd5417aba96b06a071be1d38ca9f02b05e62d3eb3918d3141ef5')
  assert.deepEqual(updated.captures,published.recorded.captures)
  // Two C6 asides changed in v0.20. Preserve all untouched component
  // scores and the entire Macau sample, and pin the new control scores.
  for(const [k,i,fit,score] of [['J5',2,35.2,75.9],['J6',0,64.1,65]]){
    const row=updated.rows[k],old=published.recorded.rows[k]
    assert.equal(row.macau,old.macau)
    assert.deepEqual(row.singles,old.singles.with(i,fit))
    assert.deepEqual(row.marks,old.marks.with(i,score))
  }
  assert.equal(digest(JSON.stringify(updated)),require('../preview/v020-juice-bench.json').comparisonDigest)
  assert.equal(published.replay.v013.mark,79.9)
  assert.equal(published.replay.v013.crew,145)
  assert.equal(published.replay.v013.total,300)
  assert.equal(published.replay.raw.total,105)
  assert.equal(published.calibration.rows.J6.n,120)
  assert.equal(published.check.rows.J6.n,144)
})
