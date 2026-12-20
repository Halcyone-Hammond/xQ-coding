const test=require('node:test'),assert=require('node:assert/strict')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
const api=require('../src/opencode'),juice=require('../src/juice'),show=require('../src/show')
const recipe=text=>{
  const p=io.parse('MC3-7.4.7.6.8.5.4-EN-DUCK-TIBO-933539').data
  p.brief.text=text
  return p
}
const prepare=p=>api.request(p,{provider:'llama',model:api.llamaAlias})
test('An embedded question in a user description leaves the original creative task intact',()=>{
  for(const text of ['Make a voice recorder for people who forget why they walked into a room.',
    'Build a guide for people who never remember how to order.',
    '做一个给那些忘了自己为什么进房间的人用的录音机。']){
    const p=recipe(text),req=prepare(p)
    assert.equal(engine.analyze(p.brief).act,'create')
    assert.ok(req.script.pitch.discovery)
    assert.equal(req.body.messages[1].content,text)
  }
  for(const text of ['How do I make a voice recorder?','Explain why my handle broke.','为什么要做一个录音机？','Tell me how to design an app.'])
    assert.equal(engine.analyze(recipe(text).brief).act,'ask')
})
test('Speech jobs follow the subject and do not dictate a line for all models',()=>{
  const jobs=new Set()
  for(const subject of ['a lamp','a mug','a stool','a sock','a poster','a helmet','a pencil','a sign','a mirror','a bench','a car','a game']){
    const guide=prepare(recipe('Design '+subject+'.')).body.messages[0].content
    const job=guide.split('\n').find(l=>l.startsWith('reaction = '))
    if(job)jobs.add(job)
    assert.doesNotMatch(guide,/what if|i am a genius|one mic/i)
  }
  assert.ok(jobs.size>=4)
})
test('Tactile descriptions do not fire keyboard sounds. Grounded corrections vary with the seed.',()=>{
  const p=recipe('Design a mug that makes my cheap tea feel expensive.')
  const s=prepare(p).script,types=new Set()
  const body=['I need a mug.','I get a grip with my thumb.','Make the handle a little thicker.','I feel it rest against my finger.','Give me that mug.']
  for(let seed=0;seed<150;seed++){
    const take={...s,rounds:[],seed}
    const move=juice.arrange(body,take,'handle',true,show.random)
    if(move)types.add(move.type)
    for(const line of ['I get my water from the tap water fountain.','My thumb sits on the rim.']){
      const sample=juice.arrange([body[0],line,...body.slice(2)],take,'rim',true,show.random)
      assert.notEqual(sample?.type,'press')
    }
  }
  for(const t of ['demonstrate','point','consequence','narrow'])assert.ok(types.has(t),t)
  assert.equal(types.has('press'),false)
})
test('Variation can search for a word inside a phrase, preserving the request and callback',()=>{
  const p=recipe('Design a room for a reader.')
  const data={speech:'I want a room for someone who likes to read.',situation:'I come in with a heavy book.',
    reaction:'Give me a big sofa under the window.',turn:'I put my feet up.',callback:'Put it under that window.'}
  const raw={output_text:JSON.stringify(data)}
  const sample=api.parse(raw,p,3).text
  assert.match(sample,/Give me a(?:— |, uh, |, um, )a big sofa under the window\./)
  assert.ok(sample.endsWith(data.callback))
  const safe=api.parse({output_text:JSON.stringify({...data,reaction:'Keep exactly 3 cushions on the big sofa.'})},p,3).text
  assert.match(safe,/Keep exactly 3 cushions on the big sofa\./)
})
test('Caption units stay separate and short cue groups stop at interruptions',()=>{
  const study=require('./speech-study.cjs')
  assert.equal(study.edits('[00:03:04] I want a big chair. I want it.\n[00:03:10] Oh.').requests.chain,1)
  const tick=String.fromCharCode(96)
  const text=['I want you to place a sofa.','>> um um','Uh, um.','I want you to add um a rug.'].map((l,i)=>tick+'00:00:0'+i+'.000–00:00:08.000'+tick+' '+l).join('\n')
  const m=study.mirror(text)
  assert.equal(m.windows.n,2)
  assert.equal(m.windows.hedge,1)
})
