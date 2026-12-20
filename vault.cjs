// Only used by the local Windows bridge. Pass secrets via stdin, never argv or logs.
const fs=require('node:fs/promises')
const path=require('node:path')
const {randomUUID}=require('node:crypto')
const {execFile}=require('node:child_process')
const valid=value=>typeof value==='string' && /^[!-~]{1,4096}$/.test(value)
function dpapi(value,protect) {
  const powershell=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
  const command=[
    "$ErrorActionPreference='Stop'",
    'Add-Type -AssemblyName System.Security',
    '$scope=[System.Security.Cryptography.DataProtectionScope]::CurrentUser',
    '$value=[Console]::In.ReadToEnd()',
    protect
      ? '[Console]::Out.Write([Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($value),$null,$scope)))'
      : '[Console]::Out.Write([Text.Encoding]::UTF8.GetString([Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String($value),$null,$scope)))'
  ].join(';')
  return new Promise((resolve,reject)=>{
    const error=new Error('Windows key storage unavailable')
    const ps=execFile(powershell,['-NoLogo','-NonInteractive','-NoProfile','-Command',command],
      {windowsHide:true,timeout:15000,maxBuffer:32768},(err,out)=>err || !out ? reject(error) : resolve(out))
    ps.stdin.on('error',()=>reject(error))
    ps.stdin.end(value)
  })
}
function createVault(directory=path.join(process.env.LOCALAPPDATA,'MAX-COOKING','credentials')) {
  function file(provider) {
    if (!['models','go'].includes(provider)) throw new Error('Unsupported key scope')
    return path.join(directory,provider+'.dpapi')
  }
  async function has(provider) {
    try { await fs.access(file(provider)); return true }
    catch (error) { if (error.code==='ENOENT') return false; throw error }
  }
  async function read(provider) {
    if (!await has(provider)) return ''
    const data=await fs.readFile(file(provider),'utf8')
    const value=await dpapi(data,false)
    if (!valid(value)) throw new Error('Invalid saved key')
    return value
  }
  async function save(provider,value) {
    const target=file(provider)
    if (!valid(value)) throw new Error('Invalid key')
    const encrypted=await dpapi(value,true)
    await fs.mkdir(directory,{recursive:true})
    const temp=target+'.'+randomUUID()+'.tmp'
    try {
      await fs.writeFile(temp,encrypted,{flag:'wx',mode:0o600})
      await fs.rename(temp,target)
    } finally { await fs.rm(temp,{force:true}) }
  }
  return {read,has,save,remove:provider=>fs.rm(file(provider),{force:true})}
}
module.exports={createVault,valid}
