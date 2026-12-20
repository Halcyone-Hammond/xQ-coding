const test = require('node:test')
const assert = require('node:assert/strict')
const api = require('../src/opencode')
const createBridge = require('../server.cjs')
const data = require('../JUICERS.json')
const engine = require('../src/engine')(data)
const io = require('../src/project')(data,engine)
const p = io.blank()
p.brief.text = 'I need a xQc word generator.'
const result='Make me an xQc word generator.\n\nI type the sentence. It finds the word I didn’t know.'
const model = 'kimi-k3'
const pack = {model,protocol:'auto',notes:'do not include in project'}
const spec = api.request(p,pack)
const json = result
const chat = {choices:[{message:{content:json}}]}
test('Official models and Go use the correct API family and one request body', () => {
  const get = id=>api.request(p,{...pack,go:true,model:id})
  assert.equal(spec.path,'/inference/openai/v1/chat/completions')
  assert.equal(get('opencode/kimi-k3').body.model,'kimi-k3')
  assert.equal(get('gpt-5').path,'/inference/go/openai/v1/responses')
  assert.equal(get('claude-sonnet-5-5').path,'/inference/go/anthropic/v1/messages')
  assert.ok(get('claude-sonnet-5-5').body.max_tokens)
  assert.ok(spec.body.messages[1].content.includes(p.brief.text))
  assert.deepEqual(api.models({data:[{id:model,api:{'chat-completions':{base_url:'https://example.invalid'}}},{id:'a-free'},{id:'b',type:'video'}]}),[{id:model,protocol:'chat-completions'}])
  assert.throws(()=>get('a-free'))
  assert.match(get('qwen3.8-max').path,/anthropic/)
  assert.match(api.request(p,{model:'qwen3.8-max'}).path,/chat\/completions/)
  assert.match(get('minimax-m3').path,/anthropic/)
  assert.match(get('grok-4.7').path,/responses/)
  assert.match(api.request(p,{model:'grok-4.7',protocol:'chat-completions'}).path,/chat\/completions/)
})
test('Style and evidence adapt to the request, one prose completion in every protocol',()=>{
  const delivery=JSON.parse(spec.body.messages[1].content)
  assert.equal(delivery.example.section,'01')
  assert.equal(delivery.language,'English')
  assert.equal(delivery.levels,undefined)
  assert.equal(delivery.direction,undefined)
  assert.match(spec.body.messages[0].content,/more 写一句动员/)
  assert.doesNotMatch(spec.body.messages[0].content,/@@/)
  assert.equal(spec.script.rally.level,p.levels.S)
  const brief={text:'有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。',fixed:'保持 4:3'}
  const configuration={...p,brief,levels:{...p.levels,S:10,R:1}}
  const mesh=api.request(configuration,{...pack,model:'gpt-5'})
  const guide=JSON.parse(mesh.body.input)
  assert.equal(guide.example.section,'08')
  assert.match(guide.example.text,/Meshy/)
  assert.equal(mesh.script.rally,null)
  assert.doesNotMatch(mesh.body.instructions,/@@/)
  assert.match(mesh.body.instructions,/禁止动员/)
  assert.equal(guide.immutable,'保持 4:3')
  assert.equal(guide.reading.reported[0].text,'有人跟我说用 Meshy')
  assert.deepEqual(guide.reading.adoptedTools,[])
  assert.equal(guide.reading.hold,true)
  assert.match(mesh.references.join(' '),/28/)
  assert.doesNotMatch(JSON.stringify(guide),/sandwich|elevator/i)
  const mixed=api.parse(chat,p).text
  assert.match(mixed,/Make me an xQc word generator\./)
  assert.ok(mixed.includes(spec.script.rally.line))
  assert.equal(api.parse({content:[{type:'text',text:result}]},p).text,mixed)
  assert.equal(api.parse({output:[{type:'message',content:[{type:'output_text',text:result}]}]},p).text,mixed)
  assert.match(api.parse(chat,configuration).notice,/数字|不可改项/)
  assert.throws(()=>api.parse({output_text:'Zerg it.'},configuration),/未经授权/)
  assert.throws(()=>api.parse({output_text:'Install the plugin.'},configuration),/执行指令/)
  assert.throws(()=>api.parse(chat,{...p,locks:{1:'My text'}}),/锁定/)
  assert.doesNotMatch(JSON.stringify(p),/do not include in project/)
})
test('Reject malformed, repetitive, multi-draft, labelled or truncated model output',()=>{
  const sentence='Some absurdly long statement about the color of the missing button.'
  for (const text of ['', '     ','{}','SIM CHAT 1 hello','Chat: fix it','Option A\n\nOption B',
    'Execution\n\nFix it.','1. Do it','fuck it',sentence+'\n'+sentence]) {
    assert.throws(()=>api.parse({output_text:text},p),undefined,text)
  }
  assert.throws(()=>api.parse({choices:[...chat.choices,...chat.choices]},p))
  assert.throws(()=>api.parse({choices:[{...chat.choices[0],finish_reason:'length'}]},p))
  assert.throws(()=>api.parse({choices:[{message:{content:''},finish_reason:'length'}]},p),/上限.*正文为空.*未自动重试/)
})
test('Direct OpenCode and Go requests carry opaque per-conversation sessions',async()=>{
  const sent=[]
  const request=api.client(async(url,opts)=>{sent.push({url,...opts});return Response.json(chat)})
  for (const go of [true,true,false]) await request.send(api.request(p,{...pack,go}),'unit-key')
  request.reset()
  await request.send(api.request(p,{...pack,go:true}),'unit-key')
  const ids=sent.map(x=>x.headers['x-opencode-session'])
  assert.match(ids[0],/^mc-[a-f0-9]{32}$/)
  assert.equal(ids[0],ids[1])
  assert.notEqual(ids[0],ids[2])
  assert.notEqual(ids[0],ids[3])
  assert.doesNotMatch(ids.join(''),/unit-key|word generator/)
  assert.equal(sent.length,4)
  const fail=api.client(async()=>Response.json({error:{message:'Request is missing x-opencode-session unit-key'}},{status:400}))
  await assert.rejects(fail.send(spec,'unit-key'),e=>/400.*missing_session_id/.test(e.message) && !e.message.includes('unit-key'))
})
test('Abort, timeout, stale response and invalid endpoints never cause retries',async()=>{
  let calls = 0
  const stalled = (_,opts)=>new Promise((resolve,reject)=>{
    calls++
    opts.signal.addEventListener('abort',()=>reject(new Error('Abort')))
  })
  const client=api.client(stalled,25)
  const first = client.send(spec,'unit-key',false)
  client.cancel()
  await assert.rejects(first,/取消/)
  await assert.rejects(client.send(spec,'unit-key',false),/超时/)
  await assert.rejects(client.send({...spec,path:'/bad'},'unit-key',false),/未知接口/)
  assert.equal(calls,2)
  let finish
  const late=api.client(()=>new Promise(resolve=>{finish=resolve}))
  const old = late.send(spec,'unit-key',false)
  late.cancel()
  finish(Response.json(chat))
  await assert.rejects(old,/取消/)
  const denied = api.client(async()=>new Response(null,{status:403}))
  await assert.rejects(denied.send(spec,'unit-key',false),/403/)
})
test('Loopback relay isolates secrets, requires local origin and forwards one fixed upstream request',async t=>{
  const sent = []
  const server = createBridge(async(url,opts)=>{sent.push({url,opts});return Response.json(chat)},'test-only-secret')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const root = 'http://127.0.0.1:'+server.address().port
  const html = await (await fetch(root)).text()
  assert.match(html,/name="mc-bridge" content="key"/)
  assert.doesNotMatch(html,/test-only-secret/)
  const headers = {'Content-Type':'application/json','X-Max-Cooking':'1',Origin:root}
  const post = (path,overrides={})=>fetch(root+'/api'+path,{method:'POST',body:JSON.stringify(spec.body),headers:{...headers,...overrides}})
  assert.equal((await post(spec.path,{Origin:'https://example.org'})).status,403)
  assert.equal((await post(spec.path,{'X-Max-Cooking':'no'})).status,403)
  assert.equal((await post('/inference/example')).status,404)
  assert.equal((await post(spec.path)).status,200)
  assert.equal(sent.length,1)
  assert.equal(sent[0].url,api.host+spec.path)
  assert.equal(sent[0].opts.headers.Authorization,'Bearer test-only-secret')
  assert.equal(sent[0].opts.redirect,'error')
  assert.deepEqual(JSON.parse(sent[0].opts.body.toString()),spec.body)
})
test('Local relay forwards the original session, sanitizes 400 and never forwards Go keys to local models',async t=>{
  const sent=[]
  const server=createBridge(async(url,opts)=>{
    sent.push({url,opts})
    return Response.json({error:{code:'missing_session_id',message:'private API test-only-key'}},{status:400})
  },'test-only-key')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const root='http://127.0.0.1:'+server.address().port
  const post=route=>fetch(root+'/api'+route,{method:'POST',body:'{}',headers:{
    'Content-Type':'application/json','X-Max-Cooking':'1',Origin:root,'x-opencode-session':'mc-test-11111'}})
  const res=await post(api.route(true,'chat-completions'))
  assert.equal(res.status,400)
  assert.deepEqual(await res.json(),{error:{code:'missing_session_id'}})
  assert.equal(sent.length,1)
  assert.equal(sent[0].opts.headers['x-opencode-session'],'mc-test-11111')
  assert.match(sent[0].opts.headers['User-Agent'],/MAX-Cooking/)
  for (const provider of ['ollama','studio']) {
    const opt=api.request(p,{provider,model:'llama:8b'})
    await post(opt.path)
    assert.equal(sent.at(-1).opts.headers.Authorization,undefined)
    assert.equal(sent.at(-1).opts.headers['x-opencode-session'],undefined)
    assert.match(sent.at(-1).url,/^http:\/\/127\.0\.0\.1:(11434|1234)\/v1\/chat\/completions$/)
  }
  assert.equal((await post('/local/ollama/v1/anything')).status,404)
  assert.equal(sent.length,3)
})

