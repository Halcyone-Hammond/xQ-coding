// Starts a private loopback inference process and the translator in one window.
const path=require('node:path')
const fs=require('node:fs')
const net=require('node:net')
const modules=require('./model-packs.cjs')
const {spawn}=require('node:child_process')
const {setTimeout:delay}=require('node:timers/promises')
const bridge=require('./server.cjs')
const {createVault}=require('./vault.cjs')
const defaults=require('./local-model.json')
let config={...defaults,source:path.join(__dirname,'models',defaults.file)}
const host='127.0.0.1'
const url='http://'+host+':'+config.webPort+'/'
const endpoint='http://'+host+':'+config.port

function findRuntime() {
  const roots=new Set([process.env.LOCALAPPDATA,path.join(require('node:os').homedir(),'AppData','Local')])
  const vulkan=[...roots].filter(Boolean).flatMap(root=>{
    const dir=path.join(root,'hermes','tools')
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter(x=>/^llamacpp-vulkan-\d+-win32-x64$/i.test(x))
      .sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).map(x=>path.join(dir,x,'llama-server.exe')) : []
  })
  const options=[process.env.LLAMA_SERVER,path.join(__dirname,'runtime','llama-server.exe'),...vulkan,
    ...process.env.PATH.split(path.delimiter).filter(Boolean).map(dir=>path.join(dir,'llama-server.exe')),
    'D:\\Program Files\\Triple L\\app\\runtimes\\b12549\\llama-server.exe']
  const exe=options.find(candidate=>candidate && path.isAbsolute(candidate) && fs.existsSync(candidate))
  if (!exe) throw new Error('llama-server.exe missing. Set LLAMA_SERVER to its full path.')
  return exe
}
async function verify(source=config.source,pack=config) {
  await modules.verify(pack,source)
  console.log('SHA-256 OK: '+pack.sha256)
}
function occupied(port) {
  return new Promise(resolve=>{
    const client=net.createConnection({host,port})
    client.once('connect',()=>{client.destroy();resolve(true)})
    client.once('error',()=>resolve(false))
  })
}
async function json(addr) {
  const result=await fetch(addr,{redirect:'error',signal:AbortSignal.timeout(2000),headers:{'X-Max-Cooking':'1'}})
  if (result.ok) return result.json()
}
function open(address=url) {
  console.log('MAX COOKING · '+config.alias+'\n'+address)
  if (process.argv.includes('--open') && process.platform==='win32') {
    spawn('explorer.exe',[address],{windowsHide:true,stdio:'ignore'}).on('error',()=>console.log('Open the URL above.'))
  }
}

// Older launchers pinned index.html in memory. Reuse their model without
// interrupting a running session. Only the original launcher owns shutdown.
async function serveUpdatedPage() {
  let port=0
  for(let n=config.webPort+1;n<=config.webPort+4;n++){
    if(!await occupied(n)){if(!port)port=n;continue}
    const address='http://'+host+':'+n+'/'
    const state=await json(address+'api/runtime').catch(()=>null)
    if(state?.model===config.alias && state.bridgeVersion===bridge.version && state.attached)return open(address)
  }
  const vault=process.platform==='win32'?createVault():null
  const app=bridge(fetch,process.env.OPENCODE_API_KEY,vault,{model:config.alias})
  await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(port,host,resolve)})
  open('http://'+host+':'+app.address().port+'/')
  console.log('Reusing the running model. Closing this window stops only the updated page.')
  const clock=setInterval(async()=>{
    const state=await json(url+'api/runtime').catch(()=>null)
    if (state?.model===config.alias && state.bridgeVersion!==bridge.version) return
    clearInterval(clock)
    app.close()
  },10000)
}

async function launch() {
  if(process.argv.includes('--list'))return console.log(modules.list())
  config=modules.select(process.argv.slice(2),process.env.MAX_COOKING_GGUF)
  const file=config.source
  if (process.argv.includes('--verify')) return verify()
  if (process.argv.includes('--finish')) {
    if (fs.existsSync(file)) return verify()
    const partial=file+'.part'
    await verify(partial)
    fs.renameSync(partial,file)
    return
  }
  if (await occupied(config.webPort)) {
    const state=await json(url+'api/runtime').catch(()=>null)
    if (state?.model===config.alias) return state.bridgeVersion===bridge.version?open():serveUpdatedPage()
    if(state?.model)throw new Error('Already serving '+state.model+'. Stop that model before loading '+config.alias+'.')
    throw new Error('Port '+config.webPort+' already in use. Other programs were left running.')
  }
  if (process.argv.includes('--attach')) throw new Error('No active local service to attach to.')
  const runtime=await startModel(config)
  if (!runtime) return
  try {
    const vault=process.platform==='win32'?createVault():null
    const app=bridge(fetch,process.env.OPENCODE_API_KEY,vault,runtime)
    runtime.closed.then(()=>{app.close();app.closeAllConnections()})
    await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(config.webPort,host,resolve)})
    open()
    console.log('Keep this window open. Ctrl+C stops both servers.')
  } catch (error) { runtime.stop(); throw error }
}

// Shared by LocalModel.cmd and the on-demand loader in OpenCode.cmd.
async function startModel(config) {
  const file=config.source
  if (await occupied(config.port)) throw new Error('Port '+config.port+' already in use. Other programs were left running.')
  // Keep the original fast 9B launch. Verify optional named packs before first use in this process.
  if(config.sha256 && !config.bytes)await verify(file,config)
  else modules.checkHeader(file,config)
  if(!config.sha256)console.log('Custom GGUF: publisher checksum not checked. Using '+config.alias)
  const exe=findRuntime()
  const cpu=process.argv.includes('--cpu') || !fs.existsSync(path.join(path.dirname(exe),'ggml-vulkan.dll'))
  const args=['--model',file,'--alias',config.alias,'--host',host,'--port',String(config.port),
    '--ctx-size',String(config.context),'--parallel','1','--threads','8','--batch-size','512',
    '--ubatch-size','256','--gpu-layers',cpu?'0':'all','--flash-attn',cpu?'auto':'on',
    '--jinja','--reasoning','off','--chat-template-kwargs','{"enable_thinking":false}',
    '--offline','--no-webui','--no-mmproj','--no-context-shift']
  // Neither OpenCode credentials nor other applications' LLAMA_ARG_* options belong in this process.
  const env=Object.fromEntries(Object.entries(process.env).filter(([name])=>
    /^(?:path|SystemRoot|WINDIR|USERPROFILE|LOCALAPPDATA|APPDATA|PROGRAMDATA|TEMP|TMP|ProgramFiles(?:\(x86\))?|SystemDrive|VULKAN_SDK)$/i.test(name)))
  console.log('Runtime: '+exe+'\nLoading '+config.file+' ('+(cpu?'CPU':'Vulkan')+')')
  const child=spawn(exe,args,{windowsHide:true,env,cwd:path.dirname(exe),stdio:['ignore','ignore','pipe']})
  let stopping=false, ready=false, tail='', crashed=false
  child.stderr.on('data',data=>{
    if (!ready) {
      tail=(tail+data.toString()).slice(-3500)
      for (const line of data.toString().split('\n')) if (/using device|offloaded .*layers|listening on|Vulkan0: Intel/i.test(line)) console.log(line.trim())
    }
  })
  function stop() {
    if (stopping) return
    stopping=true
    if (child.exitCode===null && !child.killed) child.kill()
  }
  process.once('exit',stop)
  process.once('SIGINT',stop)
  process.once('SIGTERM',stop)
  child.on('error',()=>{crashed=true})
  const closed=new Promise(resolve=>child.once('close',()=>{
    for(const name of ['exit','SIGINT','SIGTERM'])process.off(name,stop)
    if (ready && !stopping) console.error('llama-server terminated.')
    resolve()
  }))
  try {
    const end=Date.now()+180000
    while (Date.now()<end && !stopping) {
      if (crashed || child.exitCode!==null || child.signalCode) throw new Error('llama-server could not start.\n'+tail)
      const models=await json(endpoint+'/v1/models').catch(()=>null)
      if (models?.data?.some(row=>row.id===config.alias)) { ready=true; break }
      await delay(700)
    }
    if (stopping) return
    if (!ready) throw new Error('Timed out loading GGUF.\n'+tail)
    return {model:config.alias,stop,closed}
  } catch (error) { stop(); throw error }
}

function createLoader(start=startModel,installed=modules.installed) {
  let active=null, loading=false
  const listing=()=>({files:installed().map(({alias,file})=>({alias,file})),active:active?.model||'',loading})
  async function load(alias) {
    if(loading) throw Error('busy')
    const pack=installed().find(x=>x.alias===alias)
    if(!pack) throw Error('unknown')
    if(active){
      if(active.model!==alias)throw Error('busy')
      return
    }
    loading=true
    try {
      const runtime=await start(pack)
      if(!runtime)throw Error('cancelled')
      active=runtime
      runtime.closed.then(()=>{if(active===runtime)active=null})
    } finally {loading=false}
  }
  async function release(alias) {
    if(!active || active.model!==alias || loading)throw Error('busy')
    const runtime=active
    runtime.stop()
    await runtime.closed
  }
  return {listing,load,release}
}
if (require.main===module) launch().catch(error=>{console.error(error.message);process.exitCode=1})
module.exports={findRuntime,verify,createLoader}
