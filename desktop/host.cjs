// The WinForms host owns stdin for the whole session. No persistent service.
'use strict'
const path=require('node:path')
const packs=require('./model-packs.cjs')
const {createLoader}=require('./local.cjs')
const {createVault}=require('./vault.cjs')
const bridge=require('./server.cjs')
const dir=path.join(process.env.MC_HOME,'models')
const loader=createLoader(undefined,()=>packs.installed(dir))
loader.desktop=true
try {
  const list=loader.listing().files
  loader.preferred=list.find(m=>m.alias===packs.packs['9b'].alias)?.alias ||
    (list.length===1 ? list[0].alias : '')
} catch { loader.preferred='' }
const app=bridge(fetch,'',createVault(),null,loader)
function close(){
  app.close()
  // startModel's exit handler kills only its own child, including during warm-up.
  process.exit(0)
}
process.stdin.once('end',close).once('error',close).once('data',close).resume()
app.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+app.address().port+'/'))
