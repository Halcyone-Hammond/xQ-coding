// Optional weights. Never download, execute or copy a dropped file.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto')
const base=require('./local-model.json')
function qwen(size,sha256){
  const name='Qwen3.5-'+size+'B'
  return {alias:name.toLowerCase()+'-q4_k_m',repo:'unsloth/'+name+'-GGUF',file:name+'-Q4_K_M.gguf',sha256}
}
const packs={
  '4b':qwen(4,'00fe7986ff5f6b463e62455821146049db6f9313603938a70800d1fb69ef11a4'),
  '9b':base,
  '27b':qwen(27,'84b5f7f112156d63836a01a69dc3f11a6ba63b10a23b8ca7a7efaf52d5a2d806')
}
const suitable=name=>/\.gguf$/i.test(name) && !/(?:^|[_.-])mmproj|-\d{5}-of-\d{5}\.gguf$/i.test(name)
const names=dir=>!fs.existsSync(dir)?[]:fs.readdirSync(dir,{withFileTypes:true})
  .filter(t=>t.isFile() && suitable(t.name)).map(t=>t.name).sort()
function list(dir=path.join(__dirname,'models')){
  const present=names(dir)
  return [...Object.entries(packs).map(([id,p])=>[id,p.file,present.some(n=>n.toLowerCase()===p.file.toLowerCase())?'present':'optional'].join('  ')),
    ...present.filter(n=>!packFor(n)).map(n=>'custom  '+n)].join('\n')
}
function packFor(name){
  return Object.values(packs).find(p=>p.file.toLowerCase()===name.toLowerCase())
}
function select(args=[],drop='',dir=path.join(__dirname,'models')){
  const explicit=args.filter(x=>x==='--model'||x==='--gguf')
  if(explicit.length>1 || (explicit.length && drop))throw Error('Choose one model or one GGUF file.')
  const flag=explicit[0]
  const value=flag?args[args.indexOf(flag)+1]:drop
  if(flag && (!value||value.startsWith('--')))throw Error('Missing value for '+flag)
  let source
  if(flag==='--model'){
    const id=value.toLowerCase()
    if(!Object.hasOwn(packs,id))throw Error('Select 4b, 9b or 27b, or use --gguf with a file path.')
    source=path.join(dir,packs[id].file)
  }else if(value)source=path.resolve(value)
  else{
    const files=names(dir)
    const current=files.find(n=>n.toLowerCase()===base.file.toLowerCase())
    if(!current && files.length>1)throw Error('Drop one GGUF on LocalModel.cmd to choose.\n'+list(dir))
    source=path.join(dir,current||files[0]||base.file)
  }
  const name=path.basename(source)
  if(!suitable(name))throw Error('Select a single text-model .gguf, not a projector or split file.')
  const pack=packFor(name)
  const config={port:base.port,webPort:base.webPort,context:base.context}
  if(pack)return {...config,...pack,file:name,source}
  const info=fs.statSync(source,{throwIfNoEntry:false})
  if(!info?.isFile())throw Error('Missing GGUF: '+source)
  const stem=name.slice(0,-5).replace(/[^\w.-]+/g,'-').slice(0,64)
  const suffix=createHash('sha256').update(JSON.stringify([source,info.size,info.mtimeMs])).digest('hex').slice(0,10)
  return {...config,alias:'custom-'+stem+'-'+suffix,source,file:name,bytes:info.size}
}
function checkHeader(source,config){
  const stat=fs.statSync(source,{throwIfNoEntry:false})
  if(!stat?.isFile() || (config.bytes && stat.size!==config.bytes))throw Error('Incomplete or missing GGUF: '+source+'\nDrop a single GGUF on LocalModel.cmd or put it in models/.')
  const fd=fs.openSync(source,'r'),buf=Buffer.alloc(24)
  try{
    if(fs.readSync(fd,buf,0,24,0)!==24 || buf.toString('ascii',0,4)!=='GGUF' ||
       ![2,3].includes(buf.readUInt32LE(4)) || buf.readBigUInt64LE(8)===0n)throw Error('Invalid or unsupported GGUF header: '+source)
  }finally{fs.closeSync(fd)}
}
async function verify(config,source=config.source){
  checkHeader(source,config)
  if(!config.sha256)throw Error('No published checksum for a custom file. Verify it with its publisher.')
  const hash=createHash('sha256')
  for await(const chunk of fs.createReadStream(source,{highWaterMark:4*1024*1024}))hash.update(chunk)
  if(hash.digest('hex')!==config.sha256)throw Error('GGUF does not match Hugging Face SHA-256.')
}
// A browser can select an alias from this list, never supply a disk path.
function installed(dir=path.join(__dirname,'models')){
  return names(dir).map(file=>select([],path.join(dir,file),dir))
    .sort((a,b)=>Number(b.alias===base.alias)-Number(a.alias===base.alias))
}
module.exports={packs,select,list,installed,checkHeader,verify}
