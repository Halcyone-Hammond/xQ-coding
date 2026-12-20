// Repeatable local snapshots. Keep every old listening sample and score intact.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
const c=require('./cadence.cjs'),daily=require('./daily-compare.cjs'),old=require('../preview/cadence-v011.json')
const preview=path.join(__dirname,'../preview')
const digest=s=>crypto.createHash('sha256').update(s).digest('hex')
const read=file=>fs.readFileSync(path.join(preview,file),'utf8')
function listening(save=false){
  const folder=path.join(preview,'v020-samples')
  if(save)fs.mkdirSync(folder,{recursive:true})
  const samples=[...read('PROMPTS.md').matchAll(/## \[.+?\]\(([\w-]+\.txt)\)\r?\n\r?\n(.+?)\r?\n\r?\n\x60(MC3-.*?)\x60/g)]
  const archive=crypto.createHash('sha256'),current={}
  for(const [,file,text,code] of samples){
    const p={...io.parse(code).data,replayVersion:'0.20'}
    p.brief.text=text
    archive.update(read(file))
    const generated=engine.compile(p).text
    if(save)fs.writeFileSync(path.join(folder,file),generated)
    current[file]=digest(generated)
  }
  return {original:archive.digest('hex'),current}
}
function snapshot(save=false){
  const cadence={}
  for(const [key,group] of [['check',true],['extra','extra'],['all','all']]){
    cadence[key]={}
    for(const J of [3,6,7,8,9,10]){
      const texts=c.generate(group,J,undefined,'0.20')
      const profile=c.profile(texts)
      const score=c.similarity(old.raw.profile,profile).score
      cadence[key][J]={n:texts.length,score,repetition:profile.metrics.repetition}
    }
  }
  // v0.14 comparison used the earlier Mark. Hash that replay specifically
  // so its numbers cannot be confused with the current independent meter.
  return {version:'0.20',listening:listening(save),cadence,
    replayDigest:digest(JSON.stringify(daily.replay(daily.presets.team))),
    comparisonDigest:digest(JSON.stringify(daily.recorded(daily.presets.team)))}
}
if(require.main===module){
  const report=snapshot(process.argv.includes('--write'))
  if(process.argv.includes('--write'))fs.writeFileSync(path.join(preview,'v020-juice-bench.json'),JSON.stringify(report,null,2)+'\n')
  else require('node:assert/strict').deepEqual(report,require('../preview/v020-juice-bench.json'))
  console.log('Archived recordings',report.listening.original)
  for(const [key,group] of Object.entries(report.cadence))console.log(key,Object.values(group).map(g=>[g.score.toFixed(2),g.repetition.toFixed(2)].join('/')).join('  '))
}
module.exports={listening,snapshot,digest}
