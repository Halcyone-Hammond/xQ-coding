const test=require('node:test'),assert=require('node:assert/strict')
const {createLoader}=require('../local.cjs')
const bridge=require('../server.cjs')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
const api=require('../src/opencode'),mark=require('../src/mark'),bank=require('../src/juice-lines')
const fs=require('node:fs'),path=require('node:path')

test('Only a local launcher and a same-origin request can start or stop an installed alias',async t=>{
  let starts=0,stops=0
  const installed=[{alias:'tiny',file:'foo.gguf',source:'a-private-path'},{alias:'large',file:'bar.gguf'}]
  const loader=createLoader(async pack=>{
    starts++
    assert.equal(pack,installed[0])
    let finish
    const closed=new Promise(r=>{finish=r})
    return {model:pack.alias,closed,stop:()=>{stops++;finish()}}
  },()=>installed)
  async function listen(loader){
    const server=bridge(()=>assert.fail('No upstream'),'',null,null,loader)
    await new Promise(done=>server.listen(0,'127.0.0.1',done))
    t.after(()=>{server.closeAllConnections();server.close()})
    return 'http://127.0.0.1:'+server.address().port
  }
  const origin=await listen(loader),url=origin+'/api/gguf'
  const headers={'X-Max-Cooking':'1','Content-Type':'application/json',origin}
  const call=(obj,method='POST',changes={})=>fetch(url,{method,headers:{...headers,...changes},body:JSON.stringify(obj)})
  assert.equal((await fetch(await listen()+'/api/gguf',{headers})).status,404)
  assert.equal((await fetch(url)).status,403)
  assert.equal((await call({alias:'tiny'},'POST',{origin:'null'})).status,403)
  assert.equal((await call({alias:'tiny'},'POST',{origin:'http://localhost'})).status,403)
  assert.equal((await call({alias:'tiny'},'POST',{'X-Max-Cooking':'0'})).status,403)
  assert.equal((await call({alias:'tiny'},'POST',{'Content-Type':'text/plain'})).status,415)
  assert.equal((await call({alias:'tiny',args:['--bad']})).status,400)
  assert.equal((await call({alias:'../file.gguf'})).status,400)
  assert.equal((await call({alias:'unlisted'})).status,400)
  assert.equal((await call({alias:'tiny'},'PUT')).status,405)
  assert.equal(starts,0)
  const info=await (await call({alias:'tiny'})).json()
  assert.equal(info.active,'tiny')
  assert.ok(!JSON.stringify(info).includes('private'))
  assert.equal((await call({alias:'tiny'})).status,200)
  assert.equal((await call({alias:'large'})).status,409)
  assert.equal((await call({alias:'large'},'DELETE')).status,409)
  assert.equal(stops,0)
  assert.equal((await call({alias:'tiny'},'DELETE')).status,200)
  assert.equal(starts,1)
  assert.equal(stops,1)
  assert.equal(loader.listing().active,'')
})

test('Simultaneous loads cannot start another process, failures release the lock',async()=>{
  let reject
  const loader=createLoader(()=>new Promise((_,r)=>{reject=r}),()=>[{alias:'a'}])
  const pending=loader.load('a')
  assert.equal(loader.listing().loading,true)
  await assert.rejects(loader.load('a'),/busy/)
  reject(new Error('test failed load'))
  await assert.rejects(pending,/test failed load/)
  assert.equal(loader.listing().loading,false)
})

test('Archived Cook outputs stay unchanged, the same fields can be performed again without inference',()=>{
  const calls=[]
  assert.equal(bank.gestures.length,19)
  assert.equal(bank.gestures.reduce((n,g)=>n+g.bits.length,0),135)
  assert.equal(bank.gestures.reduce((n,g)=>n+g.sounds.length,0),102)
  for(const j of [7,10]){
    const file=path.join(__dirname,'../preview/v015-macau-9b-933539-live-j'+j)
    const rec=JSON.parse(fs.readFileSync(file+'.json','utf8'))
    assert.equal(rec.text,fs.readFileSync(file+'.txt','utf8'))
    assert.equal(rec.calls,1)
    assert.equal(rec.status,200)
    assert.equal(rec.model,api.llamaAlias)
    assert.equal(rec.offlineIdentical,false)
    assert.deepEqual(rec.uiScores,[rec.mark.score,rec.daily.score,rec.entertainment.score].map(String))
    const p=io.parse(rec.recipe).data
    p.brief.text=rec.brief
    const fields=JSON.parse(rec.content),reply={output_text:rec.content}
    const expected=api.request(p,{provider:'llama',model:rec.model})
    assert.doesNotMatch(expected.body.messages[0].content,/double meaning of spin|slot-machine anticipation|suitcase|steering with my neck/i)
    const outputs=new Set(),lines=new Set()
    for(let i=0;i<12;i++){
      const {text}=api.parse(reply,p,i)
      assert.equal(text,api.parse(reply,p,i).text)
      for(const key of ['speech','situation','reaction','turn','backseater1','heckler1','replyToHeckler1','callback'])
        assert.ok(text.includes(fields[key]),key)
      assert.ok(text.endsWith(fields.callback))
      if(j===7)assert.ok(text.includes(fields.more))
      for(const [setup] of bank.gestures.find(g=>g.id==='spin').bits)if(text.includes(setup))lines.add(setup)
      outputs.add(text)
    }
    assert.ok(outputs.size>=9)
    assert.ok(lines.size>=3)
    calls.push(lines)
    assert.deepEqual(api.request(p,{provider:'llama',model:rec.model}).body,expected.body)
    assert.notEqual(engine.compile(p).text,rec.text)
    const recorded=require('./legacy-mark4/mark')
    const check=recorded.score(rec.text,{brief:rec.brief,levels:p.levels})
    assert.equal(mark.score(rec.text,{brief:rec.brief,levels:p.levels}).version,5)
    assert.equal(check.flags.length,0)
    assert.equal(check.version,4)
    assert.equal(check.score,j===7?81.1:78.5)
    assert.equal(rec.entertainment.score,j===7?85:100)
    assert.equal(recorded.entertainment(rec.text).score,j===7?69:71)
  }
  assert.ok([...calls[0]].every(s=>!calls[1].has(s)))
  const reading=require('../src/reading')
  assert.ok(reading.compare('Macau only','Macau and Hong Kong').missing.includes('Macau only'))
  assert.ok(reading.compare('Macau only','Not entirely on Macau').missing.includes('Macau only'))
})
