const test=require('node:test'),assert=require('node:assert/strict')
const {engine,parse}=require('../src/take')
const io=require('../src/project')(require('../JUICERS.json'),engine)
const quiet=require('../src/quiet-lines'), mark=require('../src/mark')
const sample=require('../preview/v020-showtime-933539/codex-j10.json')
const proposal={...JSON.parse(sample.content),replyToBackseater1:'Lower? Then I lose the wipe.',
  viewer1:'What if the cut shows?',replyToViewer1:'Cut on the darkest frame. Watch it again.'}
function project(j,r){
  const p=io.parse('MC3-'+j+'.4.7.6.8.'+r+'.4-EN-DUCK-TIBO-933539').data
  p.brief.text=sample.brief
  return p
}
const render=p=>parse({output_text:JSON.stringify(proposal)},p).text
test('J1–5 have original bilingual mid-sentence material, preserve a literal slot and replay exactly',()=>{
  const all=[]
  for(let j=1;j<=5;j++){
    const bank=quiet.levels[j]
    for(const slot of ['open','pause','turn','close']){
      assert.equal(bank[slot].length,5)
      for(const [en,cn] of bank[slot]){
        assert.match(cn,/\p{Script=Han}/u)
        assert.match(en,/[a-z]/i)
        for(const text of [en,cn]){
          const hasSlot=slot==='pause'||slot==='turn'
          assert.equal(text.split('{line}').length,hasSlot?2:1)
          if(hasSlot)assert.ok(quiet.fill(text,'$&/$1/$$').includes('$&/$1/$$'))
        }
        all.push([en,cn])
      }
    }
    const p=project(j,5),one=render(p)
    assert.equal(one,render(p))
    assert.ok(bank.turn.some(([en])=>one.includes(quiet.fill(en,proposal.reaction))))
    assert.doesNotMatch(one,/What do you mean\?!|WAIT, WAIT, WAIT!/)
  }
  assert.equal(new Set(all.map(pair=>JSON.stringify(pair))).size,100)
})
test('933539 keeps the R1 monologue, R7 single reply and R9–10 three distinct replies',()=>{
  for(const [r,replies] of [[1,0],[7,1],[9,3],[10,3]]){
    const p=project(10,r),t=render(p)
    const scores=mark.score(t,{brief:p.brief.text,levels:p.levels,fixed:''})
    const report=scores.rows.find(row=>row.id==='radio').evidence
    assert.ok(replies?report.includes(replies+' 次接话'):report.includes('未检出插话'),report)
    if(r>=9){
      const pos=['replyToViewer1','replyToBackseater1','replyToHeckler1'].map(k=>t.split('\n\n').findIndex(line=>line.includes(proposal[k])))
      assert.equal(new Set(pos).size,3);assert.ok(pos.every(i=>i>=0))
    }
  }
  assert.notEqual(render(project(10,9)),render(project(10,10)))
})
test('Offline long drafts get three exchanges across seeds. Respect fixed text, short drafts, locks and explicit silence',()=>{
  const p=project(10,10)
  p.brief.text='I want to make GTA 7'
  Object.assign(p.levels,{U:1,I:10,C:10,E:10,S:10})
  const t=engine.compile(p).text
  assert.match(t,/I want to make GTA 7\. I/)
  for(const seed of [7,88,1812,98765,933539])for(const R of [9,10]){
    const a={...p,seed,levels:{...p.levels,R}}
    const plan=engine.plan(a)
    assert.equal(plan.rounds.length,3)
    assert.equal(new Set(plan.rounds.map(r=>r.hits[0].role)).size,3)
    for(const r of plan.rounds)assert.ok(r.exchange && r.hits[0].reply)
    const draft=engine.compile(a).text
    assert.ok(draft.split('\n\n').filter(x=>x.includes('“')).length>=3)
  }
  for(const patch of [{brief:{text:'Make a game. No chat.',fixed:''}},{brief:{text:'Make a game.',fixed:'Use blue only.'}},{locks:{0:'Hold this.'}},{levels:{...p.levels,E:4}}])
    assert.ok(!engine.plan({...p,...patch}).rounds.some(r=>r.exchange))
})
