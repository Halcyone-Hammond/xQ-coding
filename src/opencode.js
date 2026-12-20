// Shared by the portable build, import validator and loopback relay. Never trust a catalog URL.
const OpenCode = (() => {
  const prefix = '/inference/'
  const paths = {
    'chat-completions':'openai/v1/chat/completions',
    responses:'openai/v1/responses',
    messages:'anthropic/v1/messages'
  }
  const host = 'https://opencode.ai'
  const route = (go, protocol) => prefix + (go ? 'go/' : '') + (protocol === 'catalog' ? 'v1/models' : paths[protocol])
  const llama = typeof LOCAL_MODEL==='undefined'?require('../local-model.json'):LOCAL_MODEL
  const localBases = {llama:'http://127.0.0.1:'+llama.port,ollama:'http://127.0.0.1:11434',studio:'http://127.0.0.1:1234'}
  const localRoute = (provider,catalog=false) => '/local/'+provider+(catalog?'/v1/models':'/v1/chat/completions')
  const address = path => {
    for (const [name,base] of Object.entries(localBases)) {
      if (path===localRoute(name) || path===localRoute(name,true)) return base+path.slice(('/local/'+name).length)
    }
    return host + path
  }
  const isLocal = path=>path.startsWith('/local/')
  const official = (path, method) => [true,false].some(go =>
    method === 'GET' ? path === route(go,'catalog') :
      method === 'POST' && Object.keys(paths).some(protocol => path === route(go,protocol)))
  const allowed = (path,method) => official(path,method) ||
    (['POST','GET'].includes(method) && Object.keys(localBases).some(name=>path===localRoute(name,method==='GET')))
  const modelId = raw => raw.trim().replace(/^opencode(?:-go)?\//,'')
  const validId = id => typeof id === 'string' && /^[\w.-][\w./:+-]{0,149}$/.test(id) && !/-free$/i.test(id)
  const validLocalId = id=>typeof id==='string' && /^[\w.-][\w./:+-]{0,149}$/.test(id)
  function models(reply,local=false) {
    if (!Array.isArray(reply?.data)) throw new Error('模型目录格式不正确，可手填模型 ID。')
    return reply.data.flatMap(m => {
      if (!(local?validLocalId:validId)(m?.id) || (m.type && m.type !== 'chat')) return []
      const protocol = Object.keys(paths).find(k => m.api?.[k])
      if (m.api && !protocol) return []
      const supported=m.capabilities?.reasoning?.effort
      const effort=protocol==='chat-completions' && Array.isArray(supported)
        ? ['none','low'].find(x=>supported.includes(x)) : undefined
      return [{id:m.id,protocol,...(effort?{effort}:{})}]
    }).sort((a,b) => a.id.localeCompare(b.id))
  }
  const {visible,diagnostic,parse,modelPlan,engine,guide,show}=typeof TakeReader==='undefined'?require('./take'):TakeReader
  // Prefer a loaded catalog. Some identically named models expose different endpoints on Go.
  function inferProtocol(id,go) {
    if (/^(?:gpt-|grok-|muse-|o[134](?:-|$))/i.test(id)) return 'responses'
    if (!go && /^qwen3\.8-(?:max|omni-flash)$/i.test(id)) return 'chat-completions'
    if (/^(?:claude|qwen)/i.test(id) || (go && id==='minimax-m3')) return 'messages'
    return 'chat-completions'
  }
  function localMessages(p,info,{system},notes) {
    const {text,fixed}=p.brief
    const superseded=info.evidence.filter(row=>row.dismissed).map(row=>row.text)
    const context=[
      text,
      superseded.length && 'Withdrawn by a later correction (omit): '+JSON.stringify(superseded),
      fixed && 'Immutable conditions: '+fixed,
      Object.keys(p.locks||{}).length && 'Locked paragraphs (copy at these one-based positions): '+JSON.stringify(p.locks),
      notes && 'Optional voice reference only: '+JSON.stringify(notes)
    ].filter(Boolean)
    return [{role:'system',content:system},{role:'user',content:context.join('\n\n')}]
  }
  function request(p, {model,go,provider,protocol='auto',notes='',effort,budget}) {
    if (!p.levels.S) throw new Error('S0 已关闭 COOK。请把 Swarm 调到 1 或以上。')
    if(engine.delivery.localOnly(p))throw new Error('纯 xQcify 只用本地语料，无需模型。')
    const local = Object.hasOwn(localBases,provider)
    const id = local ? model.trim() : modelId(model)
    if (!(local ? validLocalId : validId)(id)) throw new Error('请填写可通过接口调用的模型 ID。')
    const family = local ? 'chat-completions' : protocol === 'auto' ? inferProtocol(id,go || provider==='go') : protocol
    if (!Object.hasOwn(paths, family)) throw new Error('不支持的模型协议。')
    const {text,fixed} = p.brief
    const info = engine.analyze(p.brief)
    const script=modelPlan(p,info)
    const focus=engine.delivery.focus(p)
    const {system,references,style}=focus?{system:focus.system,references:['只选原文重音']}:guide.guide(p,info,script,provider==='llama')
    if (provider==='llama') {
      const required=focus?.fields || show.fields(script)
      const properties=Object.fromEntries(required.map(name=>[name,{type:'string'}]))
      if(focus)for(const k of required)properties[k].enum=focus.lines.map((_,i)=>String(i+1))
      if(!focus && script.openingRequest)properties.speech.enum=[script.openingRequest]
      const response_format=focus || required.length>1 || script.language==='ZH'?{type:'json_schema',json_schema:{name:'performance',strict:true,
        schema:{type:'object',properties,required,additionalProperties:false}}}:undefined
      return {path:localRoute(provider),references,script,body:{model:id,max_tokens:focus?96:1536,seed:p.seed,temperature:0.78,
        top_p:0.92,top_k:40,repeat_penalty:1.04,chat_template_kwargs:{enable_thinking:false},
        ...(response_format?{response_format}:{}),
        messages:focus?[{role:'system',content:system},{role:'user',content:focus.input}]:localMessages(p,info,{system},notes)}}
    }
    const {act,acts,domain,reported,locked,unknown,adoptedTools,rally,hold} = info
    const reading = {act,acts,domain,target:info.target,observation:info.observation,reported,locked,unknown,adoptedTools,rally,hold,
      verdicts:info.evidence.filter(r=>r.object && !r.dismissed).map(({object,part,text})=>({object,part,text})),
      superseded:info.evidence.filter(r=>r.dismissed).map(r=>r.text),
      sources:info.evidence.filter(r=>['example','hypothesis','quoted'].includes(r.source)).map(({text,source})=>({text,source}))}
    const input = focus?focus.input:JSON.stringify({brief:text,immutable:fixed,lockedParagraphs:p.locks||{},reading,...style,styleNotes:notes})
    const messages = [{role:'user',content:input}]
    const body = family === 'responses' ? {model:id,instructions:system,input,max_output_tokens:4800}
      : family === 'messages' ? {model:id,system,messages,max_tokens:4800}
      : {model:id,messages:[{role:'system',content:system},...messages],max_tokens:4800}
    if(!local && (go||provider==='go') && [8192,12288].includes(budget))
      body[family==='responses'?'max_output_tokens':'max_tokens']=budget
    // Short spoken fields must fit alongside hidden tokens. Only use the
    // advertised settings for Go chat models read from the live catalog.
    if(!local && (go||provider==='go') && family==='chat-completions' && ['none','low'].includes(effort))
      body.reasoning_effort=effort
    return {path:local ? localRoute(provider) : route(go || provider==='go',family),references,script,body}
  }
  const basis = p=>JSON.stringify([p.brief,p.language,p.levels,p.primalRage,p.seed,p.locks,p.mode,p.draft?.text])
  const issues = {
    relay_timeout:'本地中转等待超时。服务端仍可能记录成功，请先查看日志。',
    exceed_context_size_error:'简报超出本机模型上下文，请缩短简报或风格参考。',
    key_storage_failed:'Windows 无法读取已存密钥，请重新输入并保存。',
    missing_session_id:'缺少 x-opencode-session。请关闭旧中转，再用新版 OpenCode.cmd 启动并刷新页面。',
    invalid_session_id:'会话头无效。请重新打开页面。', model_not_found:'模型不存在，请读取当前服务的模型目录。',
    invalid_request_error:'请求字段不符合模型要求，请检查所选服务与模型。',
    context_length_exceeded:'内容过长，请缩短简报或风格参考。', unsupported_parameter:'当前模型不支持某个请求参数。',
    invalid_api_key:'密钥无效，请核对所选服务。', insufficient_quota:'额度不足。', rate_limit_exceeded:'请求过于频繁。'
  }
  // Never echo arbitrary upstream text (it may contain the API key or private input).
  function errorCode(raw) {
    let data
    try { data=JSON.parse(raw) } catch {}
    const e=data?.error
    const fields=[e?.code,data?.code,e?.type,data?.type,typeof e==='string'?e:'',e?.message,data?.message,raw]
    for (const s of fields) {
      if (typeof s!=='string') continue
      if (/\bmissing_session_id\b|missing [‘’"']?x-opencode-session/i.test(s)) return 'missing_session_id'
    }
    for (const s of fields) if (typeof s==='string' && Object.hasOwn(issues,s)) return s
    return ''
  }
  function failure(status,code,local) {
    const hint=issues[code] || ({400:'请求被拒绝，请核对请求预览与模型要求。',401:'请检查 API Key。',402:'余额不足。',403:'请检查权限或订阅。',404:'请检查模型或端点。',413:'请求过大。',429:'已达到调用限制。',502:local?'请检查本机模型服务是否启动。':'中转未能连接 OpenCode。',504:'上游请求超时。'})[status]
    return new Error((local?'本机模型 ':'OpenCode ')+status+(code?' · '+code:'')+' · '+(hint || '服务暂时不可用。'))
  }
  function sessionId() {
    return 'mc-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
  }
  const goPost=path=>path.startsWith(prefix+'go/') && path!==route(true,'catalog')
  const bridgeTimeout=path=>path===localRoute('llama')?235000:goPost(path)?230000:85000
  function client(fetcher, timeout) {
    let pending
    const sessions=new Map()
    function cancel() { pending?.abort(); pending = null }
    function reset() { cancel(); sessions.clear() }
    async function send(spec,key='',relay=false,limit,onStatus) {
      cancel()
      const method = spec.body ? 'POST' : 'GET'
      if (!allowed(spec.path,method)) throw new Error('未知接口。')
      const local = isLocal(spec.path)
      const token = local ? '' : key.trim()
      if (token && !/^[!-~]{1,4096}$/.test(token)) throw new Error('请检查 API Key 中的空格。')
      if (!token && spec.body && !relay && !local) throw new Error('请先填写 OpenCode API Key。')
      const controller = new AbortController()
      pending = controller
      let expired = false
      const timer = setTimeout(() => { expired = true; controller.abort() }, limit ?? timeout ?? (bridgeTimeout(spec.path)+5000))
      try {
        const headers = {}
        if (token) headers.Authorization = 'Bearer ' + token
        if (relay) headers['X-Max-Cooking'] = '1'
        if (spec.body) {
          headers['Content-Type'] = 'application/json'
          if (!local) {
            const scope=spec.path.startsWith(prefix+'go/')?'go':'models'
            if (!sessions.has(scope)) sessions.set(scope,sessionId())
            headers['x-opencode-session']=sessions.get(scope)
          }
        }
        const res = await fetcher(relay ? '/api'+spec.path : address(spec.path), {
          method,headers,body:JSON.stringify(spec.body),signal:controller.signal,
          credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'
        })
        if (pending===controller && !controller.signal.aborted) onStatus?.(res.status)
        if (!res.ok) throw failure(res.status,errorCode(await res.text()),local)
        const result=await res.json()
        if (controller.signal.aborted || pending!==controller) throw new Error('已取消。')
        return result
      } catch (error) {
        if (expired) throw new Error('请求超时，保留原稿。')
        if (controller.signal.aborted) throw new Error('已取消。')
        if (error instanceof TypeError && local) throw new Error('未连上本机模型，请检查服务窗口或浏览器的本地网络权限。')
        if (error instanceof TypeError) throw new Error(relay?'请检查本地中转和网络。':'连接失败或跨域受限。请用 OpenCode.cmd 启动本地中转。')
        if (error instanceof SyntaxError) throw new Error('接口未返回有效 JSON。')
        throw error
      } finally {
        clearTimeout(timer)
        if (controller===pending) pending=null
      }
    }
    return {send,cancel,reset}
  }
  return {host,route,allowed,visible,llamaPage:'http://127.0.0.1:'+llama.webPort+'/',llamaAlias:llama.alias,localBases,localRoute,address,isLocal,models,modelId,request,parse,basis,client,sessionId,errorCode,bridgeTimeout,diagnostic}
})()
if (typeof module!=='undefined') module.exports=OpenCode
