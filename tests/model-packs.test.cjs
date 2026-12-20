const test=require('node:test'),assert=require('node:assert/strict')
const path=require('node:path'),os=require('node:os'),fs=require('node:fs')
const {createHash}=require('node:crypto'),{packs,select,list,verify,checkHeader}=require('../model-packs.cjs')
const createBridge=require('../server.cjs'),api=require('../src/opencode')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex)
function fixture(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'max-cooking-test-'))
  const files=[]
  t.after(()=>{for(const name of files)fs.unlinkSync(name);fs.rmdirSync(dir)})
  const put=(name,bytes)=>{
    const target=path.join(dir,name)
    const header=Buffer.alloc(24)
    header.write('GGUF');header.writeUInt32LE(3,4);header.writeBigUInt64LE(1n,8)
    fs.writeFileSync(target,bytes||header);files.push(target)
    return target
  }
  return {dir,put}
}
test('Named packs keep 9B as the original default. A single alternative can be used without changing project files',t=>{
  const {dir,put}=fixture(t)
  assert.equal(select([],null,dir).alias,api.llamaAlias)
  for(const id of ['4b','9b','27b']){
    const pack=select(['--model',id],null,dir)
    assert.match(pack.sha256,/^[a-f0-9]{64}$/)
    assert.equal(pack.alias,packs[id].alias)
    assert.equal(pack.port,packs['9b'].port)
  }
  put('mmproj-F16.gguf');put('split-00001-of-00003.gguf')
  put(packs['4b'].file)
  assert.equal(select([],null,dir).alias,packs['4b'].alias)
  put(packs['27b'].file)
  assert.throws(()=>select([],null,dir),/choose/)
  put(packs['9b'].file)
  assert.equal(select([],null,dir).alias,packs['9b'].alias)
  assert.match(list(dir),/27b .+present/)
  assert.throws(()=>select(['--model','8b']),/Select/)
  assert.throws(()=>select(['--gguf']),/Missing/)
  assert.throws(()=>select(['--model','4b'],'foo.gguf'),/Choose/)
})
test('Dropped and custom paths remain local. Verify known bytes, headers and publisher checksums without loading a model',async t=>{
  const {dir,put}=fixture(t)
  const file=put('白咖啡 & Tea.gguf')
  const model=select([],file,dir)
  assert.deepEqual(model,select(['--gguf',file],null,dir))
  assert.equal(model.source,file)
  assert.match(model.alias,/^custom-[\w.-]+$/)
  assert.equal(model.alias.includes(dir),false)
  checkHeader(file,model)
  await assert.rejects(verify(model),/publisher/)
  const sha256=createHash('sha256').update(fs.readFileSync(file)).digest('hex')
  await verify({...model,sha256})
  await assert.rejects(verify({...model,sha256:'0'.repeat(64)}),/SHA-256/)
  assert.throws(()=>checkHeader(file,{bytes:55}),/Incomplete/)
  assert.throws(()=>checkHeader(put('bad.gguf','abc'),{}),/header/)
  for(const name of ['test.exe','mmproj.gguf','sample-00001-of-00002.gguf'])assert.throws(()=>select([],name),/single/)
})
test('The served HTML names the selected model. The generation request uses its alias, schema and seed, never a filesystem path',async t=>{
  const model=packs['4b'].alias
  const server=createBridge(async()=>{throw Error('Unexpected network')},'',null,{model})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const html=await (await fetch('http://127.0.0.1:'+server.address().port+'/')).text()
  assert.ok(html.includes('<meta name="mc-model" content="'+model+'">'))
  const p={...engine.makeRecipe(),levels:require('../src/everyday').levels,brief:{text:'Make a movie of my trip to Macau.',fixed:''},locks:{}}
  const {body}=api.request(p,{provider:'llama',model})
  assert.equal(body.model,model)
  assert.ok(body.response_format.json_schema.strict)
  assert.equal(body.seed,p.seed)
  assert.ok(!JSON.stringify(body).includes('.gguf'))
})
