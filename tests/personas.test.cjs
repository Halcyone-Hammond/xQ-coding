const test=require('node:test')
const assert=require('node:assert/strict')
const lex=require('../JUICERS.json')
const engine=require('../src/engine')(lex)
const io=require('../src/project')(lex,engine)
const {all,groups,pick}=require('../src/personas')

test('32 distinct portraits, voices and valid recipes in sheet order',()=>{
  assert.equal(groups.length,4)
  assert.equal(all.length,32)
  for(const k of ['id','name','title','icon','description','line'])
    assert.equal(new Set(all.map(p=>p[k])).size,32,k)
  for(const [i,p] of all.entries()){
    assert.match(p.id,/^[a-z][a-z-]*$/)
    assert.equal(p.group,groups[Math.floor(i/8)])
    assert.deepEqual(Object.keys(p.levels),lex.order)
    assert.ok(p.levels.S>=1)
    assert.equal(engine.unsafe(p.line),false)
    const code=io.code({...io.blank(),levels:p.levels})
    const imported=io.parse(code).data.levels
    assert.deepEqual(imported,p.levels)
    assert.equal(pick(imported),p,p.id)
  }
  for(const key of lex.order){
    const levels=new Set(all.map(p=>p.levels[key]))
    assert.deepEqual([...levels].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10],key)
  }
})

test('Single faders visibly change the default and preserve the original recipe',()=>{
  const base=Object.freeze({...lex.defaults.levels})
  assert.equal(pick(base).id,'juicer')
  assert.deepEqual(pick().levels,base)
  assert.deepEqual(Array.from({length:10},(_,i)=>pick({...base,J:i+1}).id),
    ['sleep','copy','solo','silent','night','coffee','juicer','spark','boil','bars'])
  for(const [key,id] of Object.entries({U:'judge',I:'wrench',C:'camera',E:'judge',R:'monitor',S:'captain'}))
    assert.equal(pick({...base,[key]:10}).id,id)
  assert.equal(pick({U:1}).id,'curious')
  assert.equal(pick({J:10,R:10,S:1}).id,'duel')
  assert.equal(pick({J:10,R:1,S:10}).id,'zerg')
  assert.equal(pick(Object.fromEntries(lex.order.map(k=>[k,10]))).id,'juice')
  assert.equal(pick(io.parse('MC3-10.1.10.10.10.10.10-EN-DUCK-TIBO-933539').data.levels).title,'THE JUICE')
  assert.equal(pick(io.parse('MC3-9.4.7.6.8.9.8-EN-DUCK-TIBO-881801').data.levels).id,'clones')
})

test('Preview remains deterministic at every corner. S0 never cooks.',()=>{
  for(let J=1;J<=10;J++)for(let mask=0;mask<64;mask++){
    const levels=Object.freeze({J,...Object.fromEntries(lex.order.slice(1)
      .map((key,i)=>[key,mask&(1<<i)?10:key==='S'?0:1]))})
    const current=pick(levels)
    assert.ok(all.includes(current))
    assert.equal(pick({...levels}),current)
    if(J>=8)assert.equal(current.levels.J,J)
    if(!levels.S)assert.equal(engine.compile({...io.blank(),levels}),null)
  }
})
