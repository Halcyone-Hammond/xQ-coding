// Never return the Windows vault key to the page. File mode has a separate browser store.
function keyStore() {
  const windows=Boolean(document.querySelector('meta[name=mc-vault]'))
  async function bridge(provider,method='GET',value) {
    const reply=await fetch('/api/keys/'+provider,{
      method,credentials:'omit',redirect:'error',cache:'no-store',
      headers:{'X-Max-Cooking':'1','Content-Type':'application/json'},
      body:method==='POST'?JSON.stringify({key:value}):undefined
    })
    if (!reply.ok) throw new Error('Windows key storage unavailable')
    return (await reply.json()).saved
  }
  async function dbOp(provider,method='get',value) {
    const db=await new Promise((resolve,reject)=>{
      const request=indexedDB.open('max-cooking-keys-v1',1)
      request.onupgradeneeded=()=>request.result.createObjectStore('credentials')
      request.onerror=()=>reject(request.error)
      request.onsuccess=()=>resolve(request.result)
    })
    try {
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('credentials',method==='get'?'readonly':'readwrite')
        const store=tx.objectStore('credentials')
        const name=location.pathname+'#'+provider
        const req=method==='put'?store.put(value,name):store[method](name)
        tx.oncomplete=()=>resolve(req.result)
        tx.onabort=()=>reject(tx.error)
      })
    } finally { db.close() }
  }
  async function save(provider,value) {
    if (!/^[!-~]{1,4096}$/.test(value)) throw new Error('Invalid key')
    if (windows) return bridge(provider,'POST',value)
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(value))
    await dbOp(provider,'put',{key,iv,data})
    return true
  }
  async function read(provider) {
    if (windows) return ''
    const record=await dbOp(provider)
    if (!record) return ''
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv},record.key,record.data)
    return new TextDecoder().decode(plain)
  }
  return {windows,save,read,
    has:async provider=>windows?bridge(provider):Boolean(await dbOp(provider)),
    remove:provider=>windows?bridge(provider,'DELETE'):dbOp(provider,'delete')}
}
