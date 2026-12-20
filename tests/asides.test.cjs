const test=require('node:test'),assert=require('node:assert/strict')
const a=require('../src/asides'),api=require('../src/opencode')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
test('Speech clauses have grounded evidence and leave protected words, limits and endings alone',()=>{
 const initial=['Make it thicker.','Only turn the wheel.','Keep exactly 2 switches.','I lift the cup.','I press the button.']
 assert.deepEqual(a.collect(initial,true),[{key:'action',i:3,word:'lift the cup'}])
 assert.deepEqual(a.collect(['甲','我拿起杯子。','乙'],false),[{key:'action',i:1,word:'拿起杯子'}])
 assert.equal(a.collect(['a','My thumb rests on the rim.','b'],true).length,0)
 const stories=['Make the rim thinner.','There is a little echo.','I do it twice.','The moment it starts.','It looks like a car.','I lift the cup.','The wheel turns.','I like the wheel.','A little bit louder.']
 const jobs=a.collect(['',...stories,''],true)
 assert.deepEqual(new Set(jobs.map(j=>j.key)),new Set(Object.keys(a.moves)))
 for(const group of Object.values(a.moves)){
    assert.equal(group.length,6)
    for(const [en,zh] of group){
      assert.ok(!/\p{Script=Han}/u.test(en)&&/\p{Script=Han}/u.test(zh))
      assert.equal(engine.unsafe(en+zh),false)
    }
 }
})
test('Same captured fields, input, seed and sign-off, alternate deliveries, no additional model requests',()=>{
 for(const name of ['mug','recorder']){
  const rec=require('../preview/v016-9b-'+name+'.json'),p=io.parse(rec.recipe).data
  p.brief.text=rec.brief
  const raw=JSON.parse(rec.content)
  const texts=new Set()
  for(let variation=0;variation<36;variation++){
    const parse=()=>api.parse({output_text:rec.content},p,variation).text
    const text=parse()
    assert.equal(parse(),text)
    assert.ok(text.endsWith(raw.callback))
    assert.ok(text.includes(raw.speech))
    assert.ok(text.includes(raw.heckler1))
    assert.doesNotMatch(text,/~|@@|undefined|NaN/)
    texts.add(text)
  }
  assert.ok(texts.size>=12,name+' '+texts.size)
 }
})
