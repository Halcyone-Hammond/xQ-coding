function setupOpenCode({$,project,nextTake,io,accept,fallback,showDraft,engine,cooking,render,toast,cook}) {
  const dialog=$('#aiDialog')
  const debug=$('#debugDialog')
  const relay=$('meta[name=mc-bridge]')?.content
  const bundled=$('meta[name=mc-llama]')?.content
  const desktop=Boolean($('meta[name=mc-desktop]'))
  const preferred=$('meta[name=mc-default]')?.content
  const llamaModel=preferred || $('meta[name=mc-model]')?.content || OpenCode.llamaAlias
  if (bundled || preferred) {
    $('#provider').value='llama'
    $('#modelId').value=llamaModel
  }
  const loader=Boolean(relay && $('meta[name=mc-loader]'))
  const gguf=$('#gguf')
  if (preferred) gguf.replaceChildren(new Option(preferred,preferred))
  $('#localPage').href=OpenCode.llamaPage
  let owned='',verified=bundled?llamaModel:'',failed=false
  async function files(method='GET',alias) {
    let res
    try{
      res=await fetch('/api/gguf',{method,credentials:'omit',cache:'no-store',redirect:'error',
        headers:{'X-Max-Cooking':'1','Content-Type':'application/json'},
        body:alias?JSON.stringify({alias}):undefined,signal:AbortSignal.timeout(method==='POST'?360000:8000)})
    }catch{throw Error(desktop?'本机服务未响应，请重新打开 MAX COOKING。':'本机启动器未响应，请检查 OpenCode.cmd 窗口。')}
    const data=await res.json().catch(()=>({}))
    if(!res.ok)throw Error(({busy:'端口已占用或模型正在启动。切换前请先停止当前模型。',runtime:'未找到 llama-server.exe，请检查 runtime 目录。',load:'GGUF 加载失败，请检查模型文件和可用内存。'})[data.error]||'文件不可用，请重新打开生成设置。')
    return data
  }
  async function listFiles(id) {
    checking=true
    try{
      const {active,files:choices}=await files()
      if(id!==keyVersion)return
      owned=active
      gguf.replaceChildren(new Option('连接已运行的服务',''),...choices.map(m=>new Option(m.file,m.alias)))
      const selected=choices.find(m=>m.alias===modelName())||choices[0]
      const alias=active||selected?.alias
      if(alias && (!enabled || modelName()===alias)){
        gguf.value=alias
        $('#modelId').value=alias
      }else gguf.value=''
    }catch(err){if(id===keyVersion)status(err.message,true)}
    finally{if(id===keyVersion){checking=false;refresh()}}
  }
  async function confirmLlama(alias,id) {
    if(loader && gguf.value && gguf.value===alias && owned!==alias){
      // An already running instance may belong to LocalModel.cmd. Reuse
      // that exact model, but never claim ownership or stop it here.
      const running=await api.send({path:OpenCode.localRoute('llama',true)},'',true,2500).catch(()=>null)
      if(version!==id)return
      if(!running){
        status('正在启动 llama.cpp 并加载 GGUF，首次启动可能需要几分钟。')
        const state=await files('POST',alias)
        owned=state.active
        if(version!==id)return
      }
    }
    const result=await api.send({path:OpenCode.localRoute('llama',true)},'',Boolean(relay),6000)
    if(version!==id)return
    const choices=catalogEntries(result)
    if(!choices.some(m=>m.id===alias))throw Error('服务没有加载所选模型。'+(choices.length?'当前有 '+choices.map(m=>m.id).join('、')+'。':'请检查本机启动窗口。'))
    verified=alias
    failed=false
  }
  const api=OpenCode.client(window.fetch.bind(window))
  const catalog=new Map()
  const vault=keyStore()
  let saved=false, checking=false, writing=false, keyVersion=0, storageError=false
  function keyControls() {
    const storage=vault.windows?' Windows 当前账户':'浏览器本地存储'
    $('#saveKey').disabled=checking || writing || !key()
    $('#saveKey').textContent=writing?'处理中…':saved?'更新密钥':'保存密钥'
    $('#forgetKey').disabled=checking || writing || !(saved || key())
    $('#forgetKey').textContent=key()?'清空输入':'删除已存'
    $('#apiKey').placeholder=saved?'已保存，留空自动使用':relay==='key'?'留空使用环境密钥':'输入密钥'
    $('#keyInfo').textContent=checking?'正在读取保存状态…':storageError?'密钥存储不可用，可临时输入或重试。':
      saved?'已保存到'+storage+'。'+(key()?'新输入仅临时使用，更新后覆盖。':'留空自动使用。'):
      '密钥加密保存在'+storage+'中，OpenCode 和 Go 分开保存。'
    $('#keyInfo').classList.toggle('saved',saved)
  }
  async function checkSaved() {
    const id=++keyVersion
    saved=storageError=false
    checking=!local()
    keyControls()
    if (provider()==='llama' && loader) return listFiles(id)
    if (!checking) return
    try {
      const exists=await vault.has(provider())
      if (id===keyVersion) saved=exists
    } catch { if (id===keyVersion) storageError=true }
    finally { if (id===keyVersion) { checking=false; refresh() } }
  }
  async function writeKey(remove) {
    if (busy || checking || writing || local()) return
    const value=key(), scope=provider(), id=++keyVersion
    if (!remove && !/^[!-~]{1,4096}$/.test(value)) return status('密钥格式无效，请检查空格。',true)
    writing=true
    refresh()
    try {
      if (remove) await vault.remove(scope)
      else await vault.save(scope,value)
      api.reset()
      if (id!==keyVersion) return
      saved=!remove
      storageError=false
      $('#apiKey').value=''
      status(remove?'已删除当前服务的密钥。':'已加密保存，下次打开自动使用。')
    } catch { status('无法修改已存密钥，请检查本机存储。原有设置未被主动清除。',true) }
    finally { writing=false; refresh() }
  }
  const key=()=>$('#apiKey').value.trim()
  const provider=()=>$('#provider').value
  const local=()=>Object.hasOwn(OpenCode.localBases,provider())
  let version=0, busy=false, enabled=Boolean(bundled || preferred), snapshot=''
  const names={models:'kimi-k3',go:'kimi-k3',ollama:'',studio:'',llama:llamaModel}
  const providers={models:'OpenCode',go:'OpenCode Go',ollama:'Ollama',studio:'LM Studio',llama:'llama.cpp'}
  const modelName=()=>local()?$('#modelId').value.trim():OpenCode.modelId($('#modelId').value)
  function label() {
    if (!project().levels.S) return 'S0 · COOK OFF'
    if (VoiceMix.localOnly(project()))return '纯 xQcify · 本地词库'
    if (!project().brief.text.trim()) return '离线示例'
    return enabled?providers[provider()]+' · '+modelName()+(local()?'':' · 云端可能收费'):'离线词库'
  }
  let previous=provider()
  function status(text='',error=false) {
    $('#aiStatus').textContent=text
    $('#aiStatus').classList.toggle('alert',error)
  }
  function request(p) {
    const model=$('#modelId').value
    const entry=catalog.get(OpenCode.modelId(model))
    return OpenCode.request(p,{model,provider:provider(),notes:$('#styleNotes').value.trim(),
      protocol:entry?.protocol || 'auto',effort:entry?.effort,budget:Number($('#goBudget').value)})
  }
  function preview(p) {
    if(VoiceMix.localOnly(p)){
      $('#toModel').textContent='纯 xQcify · 本地词库'
      $('#wire').textContent='本次不发送模型请求。'
      $('#aiBrief').textContent=io.code(p)+'\n本地双语词库 · 保留原意'+(p.levels.S>1?' · 动员 S'+p.levels.S:' · 单人')
      return
    }
    const spec=request(p)
    $('#toModel').textContent=spec.body.model+'  ·  '+OpenCode.address(spec.path)
    $('#wire').textContent=JSON.stringify(spec.body,null,2)
    $('#aiBrief').textContent=[p.brief.text || '请先输入简报。',p.brief.fixed && '不可改 · '+p.brief.fixed,
      ...Object.entries(p.locks).map(([n,v])=>'锁定第 '+n+' 段 · '+v),
      '输出 · '+engine.languageOf(p)+'   '+io.code(p),
      $('#seedMode').getAttribute('aria-pressed')==='true'?'种子已固定':'预览使用当前种子。COOK 会重新抽取。需要复现时，先在主面板固定种子。',
      VoiceMix.focus(p) && '模型仅返回重读的句子编号，自由生成的文字不进入正文。',
      spec.references.length && '直播参考 · '+spec.references.join('  /  '),
      spec.script.pitch && '模型提案 · '+spec.script.pitch.sections.length+' 段内容 · 按场景接话'+(spec.script.pitch.echo?' · 关键词':'')+(spec.script.pitch.split?' · 三个分工对象':''),
      spec.script.context && '本地场景 · '+spec.script.context.id+' · '+spec.script.context.focus+(spec.script.context.quantity?' · '+spec.script.context.quantity:''),
      '弹幕 · 抬杠者优先，每处最多两人，J 与 R 决定接话方式',
      LiveShow.summary(spec.script),
      provider()==='go' && !catalog.has(spec.body.model) && '生成前会先读取公开目录，按模型支持选用较低的推理强度。',
      spec.script.pitch && spec.script.rally && !spec.script.rally.mass?'动员语句将在拿到正文后选取。':spec.script.rally?.mass?'本地编排 · 分队、加码与 Zerg，动员占正文至少 45%':spec.script.rally && '本地插入 · '+spec.script.rally.line+' 〔'+(spec.script.rally.clip||'原创')+(spec.script.language==='ZH'?' 译写':'')+'〕'+
        (spec.script.pitch?.split && spec.script.rally.level===10?' · Swarm / MAX COOKING':'')
    ].filter(Boolean).join('\n')
  }
  $('#openDebug').onclick=()=>{
    const p=project()
    try { preview(p) } catch (err) { $('#toModel').textContent=err.message }
    debug.showModal()
    debug.querySelector('.body').scrollTop=0
  }
  debug.onclose=()=>{
    $('#wire').textContent=$('#aiBrief').textContent=$('#toModel').textContent=''
    debug.querySelector('details').open=false
  }
  function refresh() {
    const pure=VoiceMix.localOnly(project())
    const focus=!pure && enabled && VoiceMix.focus(project())
    $('#openAI').classList.toggle('active',enabled && !pure)
    $('#routeName').textContent=enabled?providers[provider()]:'OFFLINE'
    $('#routeModel').textContent=enabled?modelName():'离线词库'
    $('#routeCost').textContent=!project().levels.S?'S0 · COOK OFF':!project().brief.text.trim()?'空白简报仅演示离线样稿':enabled && !local()?'点击 COOK 即发送 · 云端可能收费':enabled?(provider()==='llama' && failed?'本机未出稿 · COOK 重试':preferred && !verified && provider()==='llama'?'首次 COOK 自动加载本机模型':'本机推理'):'本机生成 · 无需联网'
    if(pure){
      $('#routeName').textContent='xQcify'
      $('#routeModel').textContent='纯口播 · 模型 0%'
      $('#routeCost').textContent=(project().levels.S>1?'词库动员 S'+project().levels.S:'单人口播')+' · 不发请求'
    }else if(focus)$('#routeCost').textContent='模型只选 '+focus.fields.length+' 处重音'+(local()?'':' · 云端可能收费')
    $('#openAI').setAttribute('aria-label','切换模型 · '+$('#routeName').textContent+' · '+$('#routeModel').textContent+' · '+$('#routeCost').textContent)
    if (!dialog.open) return
    $('#cancelAI').hidden=!busy
    $('#openDebug').disabled=busy || writing
    $('#stopModel').disabled=busy || writing
    $('#analyze').hidden=$('#offline').hidden=$('#applyModel').hidden=busy
    $('#aiForm').inert=busy || writing
    keyControls()
    if (busy) return
    $('#credentials').hidden=local()
    $('#goBudgetRow').hidden=provider()!=='go'
    const llama=provider()==='llama'
    const choose=llama && loader && gguf.options.length>1
    const launch=choose && gguf.value && !owned
    $('#ggufRow').hidden=!choose
    $('#modelId').readOnly=Boolean(choose && gguf.value)
    $('#stopModel').hidden=!llama || !(bundled==='ready' || owned)
    $('#llamaHelp').hidden=desktop || !llama || bundled && !failed || choose
    $('#applyModel').textContent=launch?'启动并使用':llama?'连接并使用':'使用此模型'
    $('#analyze').textContent=pure?'纯口播 COOK':launch?'启动并 COOK':'COOK'
    $('#connection').textContent=llama?
      (verified && verified===modelName()?'已核验 llama.cpp · '+verified:
       owned?'已加载 '+owned+'。换文件前请先停止当前模型。':
       choose?'选择 models 里的 GGUF。首次启动需要加载到本机内存。':
       loader?'请将单文件 GGUF 放入 models，再打开生成设置。':
       '此页只能连接已启动的 llama.cpp。填写模型 ID 无法打开磁盘上的 GGUF。') :
      local()?'使用本机已启动的兼容服务，不转发云端密钥。':
      relay?'本地中转已连接。'+(relay==='key'?'未保存时可用环境密钥。':'密钥不会写入项目文件。'):
      '浏览器直连。若跨域受限，请用 OpenCode.cmd 启动本地中转。'
    $('#cost').textContent=(provider()==='go'?'Go 面向编程代理，通用写作请选择常规服务或本机模型。':'')+
      '点击 COOK 直接生成。'+(local()?'':'云端调用可能收费。')
    const p=project()
    const mismatch=Object.keys(p.locks).length && io.source(p)!==p.draft?.source
    $('#offline').disabled=writing
    $('#applyModel').disabled=checking || writing || !modelName()
    $('#analyze').disabled=Boolean(!p.levels.S || engine.over(p) || mismatch)
    if (mismatch) status('简报与锁段来源不同，请先回到正文核对并解锁。',true)
    else if (engine.over(p)) status('超出模式上限，请先降低推子。',true)
    $('#listModels').disabled=checking
    if (!p.brief.text.trim() || checking || writing) $('#analyze').disabled=true
    if (writing) $('#offline').disabled=true
    if (!modelName() && !pure) $('#analyze').disabled=true
    if(pure){
      $('#analyze').textContent='COOK · 纯口播'
      $('#cost').textContent='本次 COOK 不使用模型。调整 I、R 或 S 后恢复原来的模型选择。'
    }else if(focus)$('#cost').textContent='模型只选句子编号，原文由本地词库加语气。'+(local()?'':'云端调用可能收费。')
  }
  function cancel() {
    version++
    api.cancel()
    if (busy) cooking.close()
    busy=false
    refresh()
  }
  function open() {
    status()
    if (!dialog.open) dialog.showModal()
    checkSaved()
    refresh()
    dialog.querySelector('.body').scrollTop=0
  }
  function log(message) {
    $('#debugStatus').textContent='最近一次模型生成 · '+message
    if(message.includes('已取消') || message.includes('已丢弃过期'))debugStats()
  }
  function catalogEntries(reply) {
    const entries=OpenCode.models(reply,local())
    catalog.clear()
    $('#catalog').replaceChildren()
    for (const m of entries) {
      catalog.set(m.id,m)
      $('#catalog').append(new Option(m.protocol || m.id,m.id))
    }
    return entries
  }
  function debugStats(values=[]) {
    $('#replyStats').textContent=values.filter(Boolean).join(' · ')
    $('#replyStats').hidden=!values.length
  }
  function stale() {
    cancel()
    log('参数或正文已变化，已丢弃过期请求。')
    toast('输入已变化，已取消生成。')
  }
  async function run(listOnly,connectOnly=false) {
    if (busy || cooking.busy() || writing || checking) return
    const current=project()
    const p=listOnly || connectOnly?current:nextTake()
    if (!listOnly && !connectOnly && (!p.levels.S || !p.brief.text.trim() || engine.over(p) ||
        Object.keys(p.locks).length && io.source(p)!==p.draft?.source)) return
    const id=++version
    snapshot=OpenCode.basis(current)
    let finish
    try {
      let spec=listOnly || connectOnly?{path:local()?OpenCode.localRoute(provider(),true):OpenCode.route(provider()==='go','catalog')}:request(p)
      if (!listOnly && !local() && !key() && !saved && relay!=='key') throw new Error('请输入 OpenCode API Key。')
      if (!listOnly && !connectOnly) enabled=true
      busy=true
      refresh()
      if (!listOnly && !connectOnly) finish=cooking.start(label(),()=>{
        cancel()
        log('已取消。')
        if (dialog.open) status('已取消，保留原稿。')
        else toast('已取消，保留原稿。')
      })
      status(listOnly?'正在读取模型目录…':'正在生成一条完整提示词…')
      if (listOnly || connectOnly) $('#aiStatus').scrollIntoView({block:'nearest'})
      if(!listOnly && provider()==='llama'){
        const alias=modelName()
        status('正在核验本机模型…')
        await confirmLlama(alias,id)
        if(version!==id)return
        if(snapshot!==OpenCode.basis(project()) || alias!==modelName() || provider()!=='llama')return stale()
        if(connectOnly){
          enabled=true
          busy=false
          dialog.close()
          render()
          return
        }
      }
      let credential=local() || listOnly ? '' : key()
      if (!local() && !listOnly && !credential && saved && !vault.windows) {
        try { credential=await vault.read(provider()) } catch { throw new Error('无法读取已存密钥，请重新保存。') }
      }
      if (id!==version) return
      // This GET carries no prompt or key. One click still means one POST.
      const stats=[]
      if(!listOnly){
        debugStats()
        if(provider()==='go' && !catalog.has(spec.body.model)){
          try{
            const meta=await api.send({path:OpenCode.route(true,'catalog')},'',Boolean(relay),4500)
            if(version!==id)return
            catalogEntries(meta)
          }catch{
            if(version!==id)return
            stats.push('目录不可用，沿用所选模型')
          }
          if(snapshot!==OpenCode.basis(project()) || modelName()!==spec.body.model || provider()!=='go')return stale()
          spec=request(p)
        }
        if(provider()==='go')stats.push('上限 '+(spec.body.max_tokens??spec.body.max_output_tokens),'推理设置 '+(spec.body.reasoning_effort||'默认'))
      }
      const reply=await api.send(spec,credential,Boolean(relay),undefined,code=>{
        if(!listOnly && version===id){
          stats.push('HTTP '+code)
          debugStats(stats)
        }
      })
      if (version!==id) return
      if (snapshot!==OpenCode.basis(project())) return stale()
      if (listOnly) {
        const entries=catalogEntries(reply)
        if (!$('#modelId').value && entries.length) $('#modelId').value=entries[0].id
        status('已读取 '+entries.length+' 个候选模型，可输入关键词筛选。')
        $('#aiForm').inert=false
        $('#modelId').focus()
        $('#modelId').select()
      } else {
        const d=OpenCode.diagnostic(reply)
        stats.push('结束 '+d.reason,'输入 '+(d.input??'—'),'输出 '+(d.output??'—'),'其中推理 '+(d.reasoning??'—'),'可见正文 '+d.chars+' 字符')
        debugStats(stats)
        if(provider()==='llama' && reply.model!==spec.body.model)throw Error('回包的模型 ID 与所选模型不符，已丢弃。')
        const data=OpenCode.parse(reply,p)
        if(data.namesAdapted)debugStats([...stats,'低 U 口语化地标 '+data.namesAdapted+' 处'])
        if (credential && data.text.includes(credential)) throw new Error('回包包含敏感内容，已丢弃。')
        log(spec.body.model+' · 种子 '+p.seed+' · 已生成。'+(data.composition?' 动员 '+data.composition.amount+'/'+data.composition.total+'（'+(100*data.composition.share).toFixed(1)+'%）':'')+
          (data.composition?.share<.45?' 长稿已用完可选动员句，动员占比低于 45%。':'')+
          (data.recognition?.review?' 去掉开场后题材线索较弱。':''))
        const raw=OpenCode.visible(reply)
        const replay=p.levels.J>=7 && (!credential || !raw.includes(credential))?{output_text:raw}:null
        await deliver(data,spec.body.model,replay)
      }
    } catch (err) {
      if (version!==id) return
      if (!listOnly && local()) {
        if(provider()==='llama'){failed=true;verified=''}
        if(finish)cooking.close()
        busy=false
        log(modelName()+' · '+err.message)
        if(!dialog.open)dialog.showModal()
        refresh()
        status(err.message+' 未生成离线备用稿。'+(p.draft?'原稿已保留。':''),true)
        $('#aiStatus').scrollIntoView({block:'nearest'})
        return
      }
      if (listOnly || !finish) {
        if (!dialog.open) return toast(err.message)
        status(err.message,true)
        $('#aiStatus').scrollIntoView({block:'nearest'})
        return
      }
      if (snapshot!==OpenCode.basis(project())) return stale()
      log(modelName()+' · '+err.message.replace(/[，。]已保留原稿。?$/,'。'))
      const backup=fallback(p)
      if (backup) return await deliver(backup)
      cooking.close()
      busy=false
      if (dialog.open) dialog.close()
      showDraft()
      toast('模型未能出稿，已保留原稿。')
    } finally {
      if (version===id) { busy=false; refresh() }
    }
    async function deliver(data,model,replay) {
      if (!await finish() || id!==version || snapshot!==OpenCode.basis(project())) return
      finish=null
      busy=false
      if (dialog.open) dialog.close()
      accept(data,model,replay,p.seed)
    }
  }
  $('#stopModel').onclick=async()=>{
    if (busy)return
    if(owned && loader){
      if(!confirm('要卸载 '+owned+' 并释放内存吗？'))return
      writing=true
      refresh()
      try{
        await files('DELETE',owned)
        verified=owned=''
        enabled=false
        status('已释放模型。可选择其他 GGUF。')
      }catch(err){status(err.message,true)}
      finally{writing=false;refresh()}
      return
    }
    if (bundled!=='ready' || !confirm('要关闭本机模型和当前中转吗？页面将保留，可继续离线编辑。')) return
    try {
      const res=await fetch('/api/runtime/stop',{method:'POST',headers:{'X-Max-Cooking':'1'},redirect:'error'})
      if (!res.ok) throw new Error()
      enabled=false
      verified=''
      failed=true
      dialog.close()
      alert('已发出停止请求。重新使用模型请双击 LocalModel.cmd。')
    } catch { status('无法联系本机服务，请检查运行窗口。',true) }
  }
  $('#openAI').onclick=open
  $('#aiForm').oninput=e=>{
    if (e.target===$('#apiKey')) api.reset()
    if (e.target===$('#modelId') || e.target===$('#provider') || e.target===gguf) {enabled=false;failed=false}
    if(e.target===gguf)$('#modelId').value=gguf.value||owned||llamaModel
    status()
    refresh()
  }
  $('#provider').onchange=()=>{
    names[previous]=$('#modelId').value
    previous=provider()
    $('#apiKey').value=''
    checkSaved()
    catalog.clear()
    $('#catalog').replaceChildren()
    $('#modelId').value=names[previous]
    refresh()
  }
  $('#saveKey').onclick=()=>writeKey(false)
  $('#forgetKey').onclick=()=>{
    if (!key()) return writeKey(true)
    api.reset()
    $('#apiKey').value=''
    status('临时输入已清空。')
    refresh()
  }
  $('#listModels').onclick=()=>run(true)
  $('#analyze').onclick=()=>{
    if(!VoiceMix.localOnly(project()))return run(false)
    dialog.close()
    cook()
  }
  $('#cancelAI').onclick=()=>{cancel();status('已取消，保留原稿。')}
  $('#applyModel').onclick=()=>{
    if (!local() && !key() && !saved && relay!=='key') return status('请输入 OpenCode API Key。',true)
    if (project().levels.S && !VoiceMix.localOnly(project())) {
      try { request(project()) } catch (err) { return status(err.message,true) }
    }
    if(provider()==='llama')return run(false,true)
    enabled=true
    dialog.close()
    render()
  }
  $('#offline').onclick=()=>{enabled=false;dialog.close();render()}
  dialog.onclose=()=>{
    if (!cooking.busy()) cancel()
    render()
  }
  return {open,label,generate:()=>run(false),enabled:()=>enabled,reset:()=>{api.reset();enabled=false},sync(){
    if (busy && snapshot!==OpenCode.basis(project())) {
      stale()
    }
    refresh()
  }}
}
