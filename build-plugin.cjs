// Run with Node from anywhere. Bundle only the pure engine dependency tree.
// A new external dependency, host integration or network module needs review.
const fs=require('node:fs'),path=require('node:path')
const target=path.join(__dirname,'plugins/max-cooking/skills/xqcify/scripts/lib')
const assets=new Set()
function include(file){
  if(assets.has(file))return
  const id=path.relative(__dirname,file).split(path.sep).join('/')
  if(!/^(JUICERS\.json|src\/[a-z-]+\.js)$/.test(id) ||
    /^(?:src\/(?:opencode|key-store|ai-ui|app|cooking|personas?|mark-ui)\.js)$/.test(id))
    throw Error('Unexpected plugin dependency '+id)
  const source=fs.readFileSync(file)
  if(/\b(?:fetch|XMLHttpRequest|WebSocket|process\.env|child_process|node:net|node:fs|node:http)\b/.test(source.toString()))
    throw Error('Unexpected I/O in '+id)
  assets.add(file)
  const dest=path.join(target,id)
  if(process.argv.includes('--check')){
    if(!source.equals(fs.readFileSync(dest)))throw Error('Stale plugin file '+id)
  }else{
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.writeFileSync(dest,source)
  }
  for(const child of require.cache[file].children)include(child.filename)
}
for(const id of ['./src/take','./src/project','./src/everyday','./JUICERS.json']){
  require(id)
  include(require.resolve(id))
}
for(const id of fs.readdirSync(target,{recursive:true})){
  const copy=path.join(target,id)
  if(fs.statSync(copy).isFile() && !assets.has(path.join(__dirname,id)))throw Error('Stale plugin asset '+id)
}
if(process.argv.includes('--files')){
  const lib=path.relative(__dirname,target)
  const files=[...assets].map(file=>path.join(lib,path.relative(__dirname,file)).split(path.sep).join('/'))
  process.stdout.write(JSON.stringify(files))
}else console.log('MAX COOKING plugin · '+assets.size+' engine files verified')
