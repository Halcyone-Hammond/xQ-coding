// Verify and publish captured takes. Reading the archive never calls a model.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
// Reproduce the archived report with its original evaluator. Current scores live in mark5-rescore.
const legacy=require('./legacy-mark4/mark')
const root=path.resolve(__dirname,'..'),dir=path.join(root,'preview','v020-showtime-933539')
const {parse,engine}=require('../src/take'),api=require('../src/opencode'),io=require('../src/project')(require('../JUICERS.json'),engine)
const ids=['codex-j7','9b-j7','codex-j10','9b-j10']
const names=['Codex J7','9B J7','Codex J10','9B J10']
const hash=data=>createHash('sha256').update(data).digest('hex')
const load=file=>fs.readFileSync(path.join(dir,file),'utf8')
const save=(file,body)=>{
  if(process.argv.includes('--write'))fs.writeFileSync(path.join(dir,file),body)
  else assert.equal(hash(load(file)),hash(body),file)
}
const brief='I wanna make a movie of my China trip, Macau only.'
const rows=ids.map((id,n)=>{
  const d=JSON.parse(load(id+'.json'))
  const J=n<2?7:10
  const p=io.parse(d.recipe).data;p.brief.text=brief
  assert.equal(d.brief,brief)
  assert.equal(d.recipe,'MC3-'+J+'.4.7.6.8.5.4-EN-DUCK-TIBO-933539')
  assert.deepEqual(d.levels,{...require('../src/everyday').levels,J})
  assert.equal(d.text,load(id+'.txt'))
  assert.equal(parse({output_text:d.content},p).text,d.text)
  assert.ok(!d.offlineIdentical && engine.compile(p).text!==d.text)
  const model=n%2?'9B':'Codex'
  if(model==='9B'){
    assert.equal(d.status,200);assert.equal(d.calls,1);assert.equal(d.finish,'stop')
    assert.equal(d.model,api.llamaAlias);assert.equal(d.badge,d.model)
    assert.equal(d.indexSha256,'8e6cc0834dde71c968e30ad494cfb48e1de148f8fa4240885c25ae09ef00b438')
    assert.equal(hash(JSON.stringify(api.request(p,{model:d.model,provider:'llama'}).body)),d.requestSha256)
    assert.deepEqual(d.uiScores.map(Number),[d.mark.score,d.daily.score,d.entertainment.score])
  }else{
    assert.equal(d.proposalCount,1)
    assert.deepEqual(Object.keys(JSON.parse(d.content)),d.fields)
    assert.equal(hash(fs.readFileSync(path.join(root,'plugins/max-cooking/skills/xqcify/scripts/cook.cjs'))),d.mixerSha256)
  }
  const rated={...legacy.score(d.text,d),daily:legacy.daily(d.text),entertainment:legacy.entertainment(d.text)}
  assert.deepEqual(rated,{...d.mark,daily:d.daily,entertainment:d.entertainment})
  p.draft={kind:'model',edited:false,text:d.text,source:io.source(p),tuning:io.tuning(p),model:model==='Codex'?'Codex · max-cooking:xqcify':d.model,notice:d.notice||'',cookedCode:d.recipe}
  const project=JSON.stringify(p,null,2)+'\n'
  const imported=io.parse(project)
  assert.equal(imported.full,true);assert.equal(imported.data.draft.text,d.text)
  assert.equal(io.code(imported.data),d.recipe)
  save(id+'.project.json',project)
  return {...d,id,modelLabel:model}
})
const group=(label,arr,get)=>arr.map((x,i)=>[label,x.label,...rows.map(d=>get(d,i))])
const data=[
  ['总览','xQc-Mark 4',...rows.map(d=>d.mark.score)],
  ['总览','Entertainment',...rows.map(d=>d.entertainment.score)],
  ['总览','日常主讲拟合',...rows.map(d=>d.daily.score)],
  ['总览','正文词数',...rows.map(d=>d.mark.total)],
  ['总览','主讲词数',...rows.map(d=>d.daily.words)],
  ...group('xQc-Mark 4',rows[0].mark.rows,(d,i)=>d.mark.rows[i].score),
  ...group('Entertainment /25',rows[0].entertainment.detail,(d,i)=>d.entertainment.detail[i].points),
  ...group('直播语流',rows[0].mark.detail,(d,i)=>d.mark.detail[i].similarity),
  ...group('日常主讲拟合',rows[0].daily.detail,(d,i)=>d.daily.detail[i].similarity),
  ...rows[0].mark.rows.flatMap((r,j)=>!r.checks?[]:group(r.label,r.checks.map(c=>({label:c.label+' /'+c.max})),(d,i)=>d.mark.rows[j].checks[i].points))
]
save('scores.csv','\ufeff'+[['组别','项目',...names],...data].map(row=>row.join(',')).join('\r\n')+'\r\n')
console.log(data.map(row=>row.join(' | ')).join('\n'))
const template=path.join(__dirname,'v020-showtime.html')
if(fs.existsSync(template)){
  const raw=fs.readFileSync(template,'utf8')
  save('index.html',raw.replace('/*DATA*/',()=>JSON.stringify({brief,rows,data,names}).replaceAll('<','\\u003c')))
}
