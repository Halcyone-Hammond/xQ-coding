// Curate by speech act. Do not select on score, capital letters or repeated words.
// Both groups include corrections and demonstrations. No Swarm lessons, panels or read-aloud answers.
const {corpus}=require('./cadence.cjs')
const {host}=require('../src/host')
const {profile,dailyProfile,similarity}=require('../src/metrics')
const fs=require('node:fs'),path=require('node:path')
const groups={
  calibration:['02-human-root','04-lock-it-in','14-astra-rarities','14-astra-one-of-one','17-git-thing','pg-23-new-era','pg-25-25-animations','pg-33-elevenlabs'],
  check:['03-cutscene-brief','08-notifications','11-zone-by-zone','pg-06-foot-pedal']
}
function create(){
  const {chosen,sources}=corpus()
  const build=(ids,measure=profile)=>{
    const texts=ids.map(id=>host(chosen.find(c=>c.id===id).text))
    return {ids,...measure(texts)}
  }
  const calibration=build(groups.calibration),check=build(groups.check)
  return {sources,calibration,check,between:similarity(calibration,check),all:build([...groups.calibration,...groups.check]),
    spoken:build([...groups.calibration,...groups.check],dailyProfile)}
}
if(require.main===module){
  const result=create()
  console.log(result.all,result.between)
  if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'../src/daily-reference.json'),JSON.stringify(result,null,2)+'\n')
}
module.exports={create}
