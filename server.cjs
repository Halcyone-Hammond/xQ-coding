// Optional same-origin bridge for browsers that reject cross-origin file requests.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')
const api = require('./src/opencode')
const {createVault,valid}=require('./vault.cjs')

async function readBody(req,limit) {
  const chunks=[]
  let bytes=0
  for await (const chunk of req) {
    bytes+=chunk.length
    if (bytes>limit) throw new RangeError('Body too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

const bridgeVersion=13
function createBridge(upstream = fetch, envKey = process.env.OPENCODE_API_KEY, vault = null, runtime = null, loader = null) {
  const fallbackSession=api.sessionId()
  const label=runtime?.model
  const modelMeta=typeof label==='string' && /^[\w.-]{1,149}$/.test(label)?'<meta name="mc-model" content="'+label+'">':''
  const preferred=loader?.desktop && /^[\w.-]{1,149}$/.test(loader.preferred||'')?loader.preferred:''
  const desktop=loader?.desktop?'<meta name="mc-desktop" content="1"><meta name="mc-default" content="'+preferred+'">':''
  const page = async () => (await fs.promises.readFile(path.join(__dirname, 'index.html'),'utf8'))
    .replace('<head>', '<head><meta name="mc-bridge" content="' + (envKey ? 'key' : 'local') + '">' + (vault ? '<meta name="mc-vault" content="windows">' : ''))
    .replace('<head>',runtime?'<head><meta name="mc-llama" content="'+(runtime.stop?'ready':'attached')+'">'+modelMeta:'<head>')
    .replace('<head>',loader?'<head>'+desktop+'<meta name="mc-loader" content="gguf">':'<head>')
    .replace(/connect-src [^;]+;/, "connect-src 'self';")
  return http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('X-Content-Type-Options','nosniff')
    const fail = status => { res.writeHead(status); res.end() }
    const local = '127.0.0.1:' + req.socket.localPort
    if (req.headers.host !== local) return fail(403)
    if (req.method === 'GET' && ['/','/index.html'].includes(req.url)) {
      let html
      try { html=await page() } catch { return fail(500) }
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
      return res.end(html)
    }
    if (req.url === '/favicon.ico') return fail(204)
    const route = req.url.slice(4)
    if (runtime && req.url==='/api/runtime' && req.method==='GET' && req.headers['x-max-cooking']==='1') {
      res.writeHead(200,{'Content-Type':'application/json'})
      return res.end(JSON.stringify({model:runtime.model,livePage:true,attached:!runtime.stop,bridgeVersion}))
    }
    if (runtime?.stop && req.url==='/api/runtime/stop') {
      if (req.method!=='POST' || req.headers.origin!=='http://'+local || req.headers['x-max-cooking']!=='1') return fail(403)
      res.writeHead(202)
      return res.end(()=>runtime.stop())
    }
    // Only the native launcher can opt into process control. Never accept a path,
    // flags, executable, credentials or an absolute URL from the web page.
    if(loader && req.url==='/api/gguf'){
      const read=req.method==='GET'
      if(req.headers['x-max-cooking']!=='1' || (!read || req.headers.origin) && req.headers.origin!=='http://'+local)return fail(403)
      if(!read && !['POST','DELETE'].includes(req.method))return fail(405)
      if(!read && req.headers['content-type']!=='application/json')return fail(415)
      const reply=(code,data)=>{
        res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'})
        res.end(JSON.stringify(data))
      }
      try{
        if(!read){
          const obj=JSON.parse(await readBody(req,512))
          if(typeof obj?.alias!=='string'||Object.keys(obj).length!==1||!/^[\w.-]{1,149}$/.test(obj.alias))return fail(400)
          if(req.method==='DELETE')await loader.release(obj.alias)
          else await loader.load(obj.alias)
        }
        return reply(200,loader.listing())
      }catch(e){
        if(e instanceof SyntaxError||e instanceof RangeError||e.message==='unknown')return fail(400)
        if(e.message==='busy'||e.message.startsWith('Port '))return reply(409,{error:'busy'})
        console.error('Local model:',e.message)
        return reply(503,{error:e.message.startsWith('llama-server.exe missing')?'runtime':'load'})
      }
    }
    const keyRoute=vault && /^\/keys\/(models|go)$/.exec(route)
    if (!req.url.startsWith('/api/') || !(keyRoute ? ['GET','POST','DELETE'].includes(req.method) : api.allowed(route,req.method))) return fail(404)
    if (req.headers['x-max-cooking'] !== '1' ||
        (req.headers.origin && req.headers.origin !== 'http://' + local) ||
        (req.method !== 'GET' && req.headers.origin !== 'http://' + local)) return fail(403)
    if (keyRoute) {
      const provider=keyRoute[1]
      try {
        if (req.method==='POST') {
          if (req.headers['content-type']!=='application/json') return fail(415)
          const value=JSON.parse(await readBody(req,12288))?.key
          if (!valid(value)) return fail(400)
          await vault.save(provider,value)
        }
        if (req.method==='DELETE') await vault.remove(provider)
        const saved=await vault.has(provider)
        res.writeHead(200,{'Content-Type':'application/json'})
        return res.end(JSON.stringify({saved}))
      } catch (error) {
        return fail(error instanceof RangeError ? 413 : error instanceof SyntaxError ? 400 : 500)
      }
    }
    const headers = {}
    const localModel=api.isLocal(route)
    if (!localModel) {
      if (req.headers.authorization) headers.Authorization = req.headers.authorization
      else if (req.method==='POST') {
        try {
          const key=await vault?.read(route.startsWith('/inference/go/')?'go':'models') || envKey
          if (key) headers.Authorization='Bearer '+key
        } catch {
          res.writeHead(500,{'Content-Type':'application/json'})
          return res.end(JSON.stringify({error:{code:'key_storage_failed'}}))
        }
      }
      headers['User-Agent']='MAX-Cooking/0.13 prompt-translator'
      if (req.method==='POST') {
        const session = req.headers['x-opencode-session']
        headers['x-opencode-session']=/^[a-z0-9_-]{8,128}$/i.test(session||'') ? session : fallbackSession
      }
    }
    const cancel = new AbortController()
    const timer = setTimeout(() => cancel.abort(),api.bridgeTimeout(route))
    res.on('close',() => cancel.abort())
    try {
      let body
      if (req.method === 'POST') {
        if (!localModel && !headers.Authorization) return fail(401)
        if (req.headers['content-type'] !== 'application/json') return fail(415)
        try { body=await readBody(req,256*1024) } catch { return fail(413) }
        headers['Content-Type'] = 'application/json'
      }
      const reply = await upstream(api.address(route), {
        method:req.method,headers,body,redirect:'error',signal:cancel.signal
      })
      const data = await reply.text()
      if (!reply.ok) {
        res.writeHead(reply.status,{'Content-Type':'application/json; charset=utf-8'})
        return res.end(JSON.stringify({error:{code:api.errorCode(data)}}))
      }
      if (headers.Authorization && data.includes(headers.Authorization.replace(/^Bearer /i,''))) return fail(502)
      if (data.length > 8*1024*1024) return fail(502)
      res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'})
      res.end(data)
    } catch {
      if (!res.destroyed && cancel.signal.aborted) {
        res.writeHead(504,{'Content-Type':'application/json'})
        return res.end(JSON.stringify({error:{code:'relay_timeout'}}))
      }
      if (!res.destroyed) fail(502)
    } finally { clearTimeout(timer) }
  })
}
createBridge.version=bridgeVersion
module.exports = createBridge
if (require.main === module) {
  const {createLoader}=require('./local.cjs')
  const server = createBridge(fetch,process.env.OPENCODE_API_KEY,process.platform==='win32'?createVault():null,null,createLoader())
  server.listen(0,'127.0.0.1',() => {
    const url = 'http://127.0.0.1:' + server.address().port + '/'
    console.log('MAX COOKING / OpenCode\n' + url + '\nKeep this window open. Press Ctrl+C to stop.')
    if (process.argv.includes('--open') && process.platform === 'win32') {
      spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore'}).on('error',()=>console.log('Open the URL above.'))
    }
  })
}
