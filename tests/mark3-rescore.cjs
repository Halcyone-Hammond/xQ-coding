// Re-score exactly the two v0.14 visible outputs. No renderer, generator or provider.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const mark=require('./legacy-mark4/mark'),legacy=require('./mark2.cjs')
const root=path.join(__dirname,'../preview')
const digest={
  6:'9cb1bfd0a68fda2fa94428991848adfd3f0ce00f81c3108ca93cae780d743b94',
  7:'d56612bb5b9c7c7c8e1e9b111806751722afc7906b3616afbca653f474bba168'
}
function rescore(j){
  const base='v014-macau-9b-933539-live-j'+j
  const read=ext=>fs.readFileSync(path.join(root,base+ext))
  const input=read('.txt'),sha256=createHash('sha256').update(input).digest('hex')
  assert.equal(sha256,digest[j],'Archive changed. Recheck the visible text before comparing.')
  const text=input.toString('utf8')
  const {version,model,brief,levels,seed,recipe}=JSON.parse(read('.json'))
  const archive=JSON.parse(read('-mark.json'))
  assert.equal(archive.cooked.text,text)
  assert.equal(archive.recipe,recipe)
  assert.equal(seed,933539)
  assert.deepEqual(levels,{J:j,U:4,I:7,C:6,E:8,R:5,S:4})
  const options={brief,levels,fixed:''}
  // The archived numbers are the source of truth. The legacy run must agree.
  assert.deepEqual(legacy.score(text,options),archive.scored)
  assert.deepEqual(legacy.daily(text),archive.daily)
  return {file:base+'.txt',sha256,version,recipe,model,seed,brief,levels,text,
    previous:{scored:archive.scored,daily:archive.daily},
    current:{scored:mark.score(text,options),daily:mark.daily(text)}}
}
function compare(){
  const list=[6,7].map(rescore)
  for(const key of ['version','model','brief','seed'])assert.equal(list[0][key],list[1][key])
  return list
}
if(require.main===module){
  const results=compare()
  const {render}=require('./mark3-report.cjs')
  const html=render(results)
  const base=path.join(root,'mark3-macau-933539')
  const files={'.json':JSON.stringify(results,null,2)+'\n','.html':html}
  for(const [ext,value] of Object.entries(files)){
    if(process.argv.includes('--write'))fs.writeFileSync(base+ext,value)
    else assert.equal(fs.readFileSync(base+ext,'utf8').replace(/\r\n/g,'\n'),value,base+ext+' out of date')
  }
  for(const {levels:{J},previous,current} of results){
    console.log('J'+J,previous.scored.score,'→',current.scored.score,'daily',previous.daily.score,'→',current.daily.score)
    console.table(current.scored.rows.map(({id,score})=>({id,old:previous.scored.rows.find(row=>row.id===id).score,score})))
  }
}
module.exports={compare,rescore}
