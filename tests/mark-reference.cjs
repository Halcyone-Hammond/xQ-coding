// Optional rebuild using the local transcript cache used by tests/cadence.cjs.
// This reads no network resources and saves no individual lines.
const fs=require('node:fs'),path=require('node:path')
const cadence=require('./cadence.cjs')
const source=require('../preview/v010-corpus.json')
const {chosen,sources}=cadence.corpus(),raw=cadence.recording()
const reference={
  stream:raw.profile,windows:raw.windows.length,course:cadence.profile(chosen.map(x=>x.text)),
  files:sources,hash:raw.sha256,
  rally:source.recordings.reduce((sum,row)=>{
    for(const k of Object.keys(sum))sum[k]+=row.stats[k].occurrences
    return sum
  },{swarm:0,zerg:0,cook:0})
}
const target=path.resolve(__dirname,'../src/mark-reference.json')
const body=JSON.stringify(reference,null,2)+'\n'
if(process.argv.includes('--write'))fs.writeFileSync(target,body)
else require('node:assert/strict').deepEqual(reference,JSON.parse(fs.readFileSync(target,'utf8')))
console.log('Source check:',reference.windows,'stream windows and',reference.course.samples,'selected lessons')
