// Offline. Reassemble only the provider's visible fields without sending requests.
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
const api=require('../src/opencode'),mark=require('./mark2.cjs')
const sample=require('../preview/v012-macau-comparison-933539.json')
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
test('Frozen v0.12 recordings keep all eight request hashes, bodies, outcomes and original compositions',()=>{
  assert.equal(hash(JSON.stringify(sample.runs)),'5d44af7e79e06af9db61533442cd95f89301257e7097110c9525771ec91d9671')
  const p=io.parse(sample.recipe).data
  p.brief.text=sample.options.brief
  assert.deepEqual(p.levels,sample.options.levels)
  assert.equal(p.seed,933539)
  assert.equal(Object.keys(sample.runs).length,8)
  for(const [key,r] of Object.entries(sample.runs)){
    assert.equal(r.requests,1)
    const local=key==='9B'
    const spec=api.request(p,{provider:local?'llama':'go',go:!local,model:r.id,protocol:r.protocol,effort:r.effort})
    assert.notEqual(hash(JSON.stringify(spec.body)),r.requestSha256)
    if(!r.content){
      assert.equal(sample.marks[key],undefined)
      assert.ok(r.finishReason==='length'||r.outcome.includes('504'))
      continue
    }
    assert.deepEqual(r.composition.blocks,sample.marks[key].crew.passages.map(item=>item.text))
    assert.equal(r.composition.amount,sample.marks[key].crew.amount)
    assert.equal(r.composition.total,sample.marks[key].total)
  }
})
test('All eleven archived texts reproduce their published Mark 2. No edits to the original four',()=>{
  const old=require('../preview/v011-comparison-933539.json')
  const updated=require('../preview/v012-rescore-933539.json')
  assert.deepEqual(old.texts,updated.texts)
  assert.deepEqual(old.marks,updated.previous)
  for(const {texts,marks,options,sha256} of [updated,sample]){
    for(const [key,body] of Object.entries(texts)){
      assert.equal(hash(body),sha256[key])
      assert.deepEqual(mark.score(body,options),marks[key])
    }
  }
})
test('No credit for recasting a film as an itinerary based on the voice-to-text phrase',()=>{
  for(const name of ['Live','Rage128'])assert.ok(sample.marks[name].flags.some(f=>f.label.includes('电影线索')))
  assert.equal(sample.marks['9B'].crew.explained,true)
  assert.equal(sample.marks.Rage128.crew.explained,false)
  assert.equal(sample.marks['9B'].crew.amount,148)
  assert.equal(sample.marks.Codex.crew.amount,112)
})
