// Regression fixtures are aggregates only; CI needs neither transcripts nor a model.
const test=require('node:test')
const assert=require('node:assert/strict')
const c=require('./cadence.cjs')
const published=require('../preview/cadence-v011.json')
const current=require('../preview/v020-juice-bench.json').cadence
const raw=published.raw.profile
test('A hesitation can separate short phrase echoes. Independent takes do not share words',()=>{
  assert.deepEqual(c.echoes(c.words('I want, like, I want it.')),{repeated:2,singles:0,phrases:1})
  assert.equal(c.adjacent(c.words('I want, like, I want it.')),0)
  assert.equal(c.adjacent(c.words('I want, I want, I want it.')),4)
  assert.equal(c.profile(['I want','I want']).metrics.repetition,0)
  assert.equal(c.similarity(raw,raw).score,100)
  assert.equal(raw.words,4672)
  assert.equal(published.raw.windows.length,7)
  assert.equal(published.courses.retained,40)
})
test('Pooled high-Juice cadence clears the text target on two separate prompt sets',()=>{
  assert.equal(c.testCases(true).length,10)
  const seen=new Set(c.testCases().map(row=>row.text))
  for(const row of [...c.testCases(true),...published.recipe.extra]){
    assert.ok(!seen.has(row.text))
    seen.add(row.text)
  }
  for(const [key,split,n] of [['check',true,120],['extra','extra',144],['all','all',360]]){
    const repeats={}
    for(const J of [3,6,7,8,9,10]){
      const texts=c.generate(split,J,undefined,'0.20')
      assert.equal(texts.length,n)
      const g=c.profile(texts)
      const score=c.similarity(raw,g).score
      if(J>=9)assert.ok(score>=90,key+' J'+J+' scored '+score)
      repeats[J]=g.metrics.repetition
      if(J===3)assert.ok(score<published[key][6].score,'Low Juice should stay farther from the excited recording')
      assert.deepEqual({score,n,repetition:repeats[J]},current[key][J],'Compare the new benchmark to the published release before updating it')
    }
    // J7 sounds eager and J8 switches thoughts faster. Either can repeat more.
    for(const [low,high] of [[3,6],[6,7],[6,8],[7,9],[8,9],[9,10]])
      assert.ok(repeats[low]<repeats[high],key+' J'+low+' / J'+high+' repetition')
  }
})
test('Every additional radio level increases interruptions, double reads and events over 100000 seeds',()=>{
  let prev=null
  for(const r of published.radio){
    assert.deepEqual(c.dice(100000,r.R),r)
    if(prev){
      assert.ok(r.silent<prev.silent)
      for(const field of ['interruptions','double','special']) assert.ok(r[field]>prev[field])
      if(r.R>2) assert.ok(r.withCut>prev.withCut)
    }
    assert.ok(r.double<r.interruptions*.2 || !r.interruptions)
    // Hitting the two-reply budget can turn a third response into a read.
    if(r.R>=5)for(const role of r.role){
      assert.ok(Math.abs(100*role.reply/role.read-role.conditionalReply)<2)
    }
    prev=r
  }
  assert.ok(prev.withCut>90000)
  assert.ok(prev.interruptions>3*published.radio[4].interruptions)
  assert.ok(prev.special>10*published.radio[4].special)
})
