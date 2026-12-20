const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const path=require('node:path')
const os=require('node:os')
const {createVault}=require('../vault.cjs')
const createBridge=require('../server.cjs')

test('Windows DPAPI persists per provider across restarts and serves status only',{skip:process.platform!=='win32'},async t=>{
  const directory=await fs.mkdtemp(path.join(os.tmpdir(),'mc-vault-'))
  const vault=createVault(directory)
  t.after(async()=>{await vault.remove('models');await vault.remove('go');await fs.rmdir(directory)})
  const calls=[]
  const server=createBridge(async (url,{headers})=>{
    calls.push({url,headers})
    return Response.json({ok:true})
  },'',vault)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const base='http://127.0.0.1:'+server.address().port
  const call=(route,method='GET',key,Origin=base)=>fetch(base+'/api/'+route,{
    method,headers:{Origin,'X-Max-Cooking':'1','Content-Type':'application/json'},
    body:method==='POST'?JSON.stringify({key}):undefined
  })
  const sample='fake-no-network-test-'+Date.now()
  assert.equal((await call('keys/go','POST',sample,'https://example.org')).status,403)
  assert.equal((await call('keys/ollama','POST',sample)).status,404)
  assert.equal((await call('keys/go','POST','bad key')).status,400)
  assert.deepEqual(await (await call('keys/go','POST',sample)).json(),{saved:true})
  assert.deepEqual(await (await call('keys/go')).json(),{saved:true})
  assert.equal(await createVault(directory).read('go'),sample)
  assert.equal((await fs.readFile(path.join(directory,'go.dpapi'),'utf8')).includes(sample),false)
  assert.equal(await vault.read('models'),'')
  assert.equal((await call('inference/go/openai/v1/chat/completions','POST')).status,200)
  assert.equal(calls.at(-1).headers.Authorization,'Bearer '+sample)
  assert.equal((await call('inference/openai/v1/chat/completions','POST')).status,401)
  await call('local/ollama/v1/chat/completions','POST')
  assert.equal(calls.at(-1).headers.Authorization,undefined)
  await vault.save('go',sample+'-v2')
  assert.equal(await vault.read('go'),sample+'-v2')
  assert.deepEqual(await (await call('keys/go','DELETE')).json(),{saved:false})
  assert.equal(await vault.read('go'),'')
})
