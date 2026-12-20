const test=require('node:test')
const assert=require('node:assert/strict')
const createBridge=require('../server.cjs')
const api=require('../src/opencode')
const config=require('../local-model.json')
const lexicon=require('../JUICERS.json')
const engine=require('../src/engine')(lexicon)
const store=require('../src/project')(lexicon,engine)

test('llama.cpp generation uses the pinned model, passes the seed and never sends an OpenCode credential',async()=>{
  const p=store.blank()
  p.seed=881801
  p.brief.text='I need a xQc word generator.'
  const spec=api.request(p,{provider:'llama',model:api.llamaAlias})
  assert.equal(spec.path,'/local/llama/v1/chat/completions')
  assert.equal(spec.body.model,config.alias)
  assert.equal(spec.body.seed,p.seed)
  assert.equal(spec.body.chat_template_kwargs.enable_thinking,false)
  assert.equal(api.allowed('/local/llama/v1/models','GET'),true)
  assert.equal(api.allowed('/local/llama/v1/models','POST'),false)
  assert.equal(api.allowed('/local/llama/v1/completions','POST'),false)
  let count=0
  const client=api.client(async(url,opts)=>{
    count++
    assert.equal(url,'http://127.0.0.1:'+config.port+'/v1/chat/completions')
    assert.equal(opts.headers.Authorization,undefined)
    assert.equal(opts.headers['x-opencode-session'],undefined)
    return Response.json({choices:[{message:{content:'Build me an xQc word generator.'}}]})
  })
  await client.send(spec,'example-must-not-forward')
  assert.equal(count,1)
})
function direct(p,notes) {
  return api.request(p,{model:api.llamaAlias,provider:'llama',notes}).body
}
function rush() {
  const p=store.parse('MC3-9.4.7.6.8.9.8-EN-DUCK-TIBO-881801').data
  p.brief.text='I need a xQc word generator.'
  return p
}
test('Local generation starts from the raw brief, JUICERS and clip observations, never previous takes',()=>{
  const p=rush()
  const baseline=direct(p)
  assert.deepEqual(baseline.messages.map(m=>m.role),['system','user'])
  const [guide,source]=baseline.messages.map(m=>m.content)
  assert.equal(source,p.brief.text)
  const {references}=api.request(p,{provider:'llama',model:api.llamaAlias})
  assert.match(references.join(' '),/PG14.*23.*05/)
  assert.doesNotMatch(guide,/PG14|J9|U4|I7|C6|E8|R9|S8/)
  assert.match(guide,/Get someone to try/)
  const example=guide.split('\n').at(-1)
  assert.doesNotMatch(guide.slice(0,-example.length),/@@|最多展开\d+轮|replyToViewer|JSON/i)
  assert.doesNotMatch(JSON.parse(example).speech,/@@|replyToViewer|JSON/i)
  assert.deepEqual(Object.keys(JSON.parse(example)),baseline.response_format.json_schema.schema.required)
  assert.match(guide,/Thoughts race ahead/)
  assert.doesNotMatch(guide,/Swarm it|Zerg it|语速9|脑洞7|动员8/i)
  const silent=direct({...p,levels:{...p.levels,R:1,S:1}})
  assert.equal(silent.response_format,undefined)
  assert.doesNotMatch(silent.messages[0].content,/@@/)
  assert.deepEqual(direct({...p,primalRage:false}),baseline)
  assert.doesNotMatch(guide+source,/rough take|sandwich|elevator|third shadow|881801|SIM CHAT/i)
  for (const kind of ['model','local','legacy']) {
    p.draft={kind,text:'Never transmit this prior paragraph.\n\n'+engine.compile(p).text}
    assert.deepEqual(direct(p),baseline)
  }
  for (const seed of [0,881802,881803,881804,999999999]) {
    const take=direct({...p,seed})
    assert.equal(take.seed,seed)
    assert.deepEqual(take,direct({...p,seed}))
    assert.equal(take.messages[1].content,p.brief.text)
    const names=engine.plan({...p,seed}).rounds.flatMap(r=>r.hits.flatMap(h=>{
      const who=h.role+(h.occurrence+1)
      return [who[0].toLowerCase()+who.slice(1),...(h.reply?['replyTo'+who]:[])]
    }))
    assert.deepEqual(take.response_format.json_schema.schema.required,['speech',...names,'more'])
  }
})
test('The direct voice follows language, source, questions, locks, corrections and the low / high settings',()=>{
  const p=rush()
  p.levels.S=10
  assert.match(engine.plan(p).rally.line,/Zerg it/i)
  assert.ok(direct(p).response_format.json_schema.schema.required.includes('more'))
  p.levels.R=1
  p.levels.I=1
  p.levels.E=1
  p.primalRage=false
  p.language='ZH'
  p.brief={text:'有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。',fixed:'保持 4:3'}
  p.locks={'2':'锁定的一段。'}
  const [guide,source]=direct(p,'只在句末停顿。').messages.map(m=>m.content)
  assert.match(guide,/中文/)
  assert.match(guide,/不编造观众/)
  assert.match(guide,/禁止动员/)
  assert.match(api.request(p,{provider:'llama',model:api.llamaAlias}).references.join(' '),/28/)
  assert.match(guide,/暂停/)
  assert.doesNotMatch(guide,/DUCKING/)
  assert.match(guide,/一句话/)
  assert.match(guide,/不虚构情境/)
  assert.doesNotMatch(guide+source,/Swarm it|Zerg it|generator|PG14|sandwich|elevator/i)
  for (const field of [p.brief.text,p.brief.fixed,p.locks[2],'只在句末停顿。']) {
    assert.ok(source.includes(field))
    assert.ok(!guide.includes(field))
  }
  p.brief={text:'第一张留着，第二张重做……等等，第二张只换灯，椅子别动。',fixed:''}
  const [review,full]=direct(p).messages.map(m=>m.content)
  assert.match(api.request(p,{provider:'llama',model:api.llamaAlias}).references.join(' '),/10\/11/)
  assert.match(review,/最后一次改口/)
  assert.ok(full.includes(p.brief.text))
  assert.match(full,/Withdrawn.*第二张重做/)
  assert.throws(()=>api.parse({output_text:'原来的一段。\n\n改动了的一段。'},p),/锁定/)
})
test('Review flags role reversals and false contrasts without rewriting or discarding the model take',()=>{
  const p=rush()
  p.levels.S=p.levels.R=1
  const check=text=>api.parse({choices:[{message:{content:text}}]},p)
  const offer="You want a new tool? I’ll build it for you right away."
  assert.equal(check(offer).text,offer)
  assert.match(check(offer).notice,/接单方/)
  assert.match(check('我现在帮你做这个生成器。').notice,/接单方/)
  assert.match(check('Did I say "cold" or "cold"?').notice,/引语相同/)
  assert.match(check('「暂停」还是「暂停」？').notice,/引语相同/)
  assert.equal(check('Build it for me. Did I say "cold" or "hold"?').notice,'')
})
test('The bundled service exposes only runtime status and a protected shutdown for the current instance',async t=>{
  let stops=0
  const server=createBridge(async()=>{ throw new Error('No upstream expected') },'',null,{model:config.alias,stop:()=>{stops++}})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const base='http://127.0.0.1:'+server.address().port
  const headers={'X-Max-Cooking':'1',Origin:base}
  const html=await (await fetch(base)).text()
  assert.match(html,/name="mc-llama" content="ready"/)
  assert.match(html,/connect-src 'self';/)
  assert.deepEqual(await (await fetch(base+'/api/runtime',{headers})).json(),{model:config.alias,livePage:true,attached:false,bridgeVersion:13})
  const stop=opts=>fetch(base+'/api/runtime/stop',opts)
  assert.equal((await stop({headers})).status,403)
  assert.equal((await stop({method:'POST',headers:{...headers,Origin:'https://example.invalid'}})).status,403)
  assert.equal((await stop({method:'POST',headers:{Origin:base}})).status,403)
  assert.equal(stops,0)
  assert.equal((await stop({method:'POST',headers})).status,202)
  assert.equal(stops,1)
})
test('An updated page attached to an older launcher cannot stop the existing model',async t=>{
  const server=createBridge(async()=>{throw new Error('No upstream expected')},'',null,{model:config.alias})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const base='http://127.0.0.1:'+server.address().port
  const headers={'X-Max-Cooking':'1',Origin:base}
  assert.match(await (await fetch(base)).text(),/name="mc-llama" content="attached"/)
  assert.equal((await fetch(base+'/api/runtime/stop',{method:'POST',headers})).status,404)
})
