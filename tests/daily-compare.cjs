// Single-process, no endpoint, paid request, downloads or random draws. Use only the stored 9B JSON fields.
const fs=require('node:fs'),path=require('node:path')
const lex=require('../JUICERS.json'),engine=require('../src/engine')(lex),io=require('../src/project')(lex,engine)
const mark=require('./mark2.cjs'),{host}=require('./legacy-mark2/host'),metric=require('../src/metrics'),api=require('../src/opencode')
const ref=require('../src/daily-reference.json'),cadence=require('./cadence.cjs')
const sample=require('../preview/v012-macau-comparison-933539.json')
const levels=([J,U,I,C,E,R,S])=>({J,U,I,C,E,R,S})
const presets={
  quiet:[6,4,7,6,8,3,1], solo:[6,4,7,6,8,5,1], small:[6,4,7,6,8,5,3],
  team:[6,4,7,6,8,5,4], coffee:[6,4,5,6,6,5,4], story:[6,4,7,6,9,4,3],
  radio:[6,4,7,6,8,7,4], maximum:[10,1,10,10,10,10,10]
}
const base={...io.parse(sample.recipe).data,replayVersion:'0.20'}
base.brief={text:sample.options.brief,fixed:''}
const fixed=sample.runs['9B'].content
const round=n=>Math.round(n*10)/10
function measure(list,reference){
  const profile=metric.profile(list)
  const {score,parts}=metric.similarity(reference,profile)
  return {fit:round(score),allClips:round(metric.similarity(ref.all,profile).score),words:profile.words,parts:Object.fromEntries(Object.entries(parts).map(([k,x])=>[k,round(x)])),metrics:profile.metrics}
}
function compare(recipe,cases,reference){
  const all=[],byTopic=[]
  let total=0,blind=0,reads=0,crew=0,wc=0
  const l=levels(recipe)
  for(const {text,i} of cases){
    const topic=[]
    for(let k=0;k<12;k++){
      const p={...engine.makeRecipe(),levels:l,brief:{text,fixed:''},seed:1000+100*i+k,locks:{}}
      const t=engine.compile(p).text
      const m=mark.score(t,{brief:text,levels:l})
      total+=m.score
      blind+=mark.score(t,{brief:text}).score
      crew+=m.crew.amount
      wc+=m.total
      reads+=engine.plan(p).rounds.some(r=>r.hits.length)?1:0
      const clean=host(t)
      if(clean){topic.push(clean);all.push(clean)}
    }
    byTopic.push(measure(topic,reference).fit)
  }
  const n=cases.length*12
  return {n,recipe:recipe.join('/'),...measure(all,reference),mark:round(total/n),blind:round(blind/n),audience:round(100*reads/n),orders:round(100*crew/wc),byTopic}
}
function inspect(text,l){
  const m=mark.score(text,{brief:sample.options.brief,levels:l})
  return {text,total:m.total,crew:m.crew.amount,mark:m.score,blind:mark.score(text,{brief:sample.options.brief}).score,
    cadence:m.rows[0].score,daily:mark.daily(text),rows:Object.fromEntries(m.rows.map(x=>[x.id,x.score]))}
}
function replay(selected){
  const fields=JSON.parse(fixed)
  const main=['speech','situation','reaction','turn','payoff','callback'].map(k=>fields[k]).join('\n\n')
  const old=fs.readFileSync(path.resolve(__dirname,'../preview/v013-macau-9b-replay-933539.txt'),'utf8')
  const run=recipe=>{
    const p={...base,levels:levels(recipe)}
    return inspect(api.parse({output_text:fixed},p).text,p.levels)
  }
  const p={...base,levels:levels(selected)}
  return {raw:inspect(main,null),v012:inspect(sample.texts['9B'],base.levels),v013:inspect(old,base.levels),
    j6only:run([6,...presets.maximum.slice(1)]),everyday:run(selected),offline:inspect(engine.compile(p).text,p.levels)}
}
// Real saved utterances with fixed model content. This is a replay, not generation at a different J.
// Three takes share a brief. Also publish the two newest, one per topic.
function recorded(selected){
  const captures=['v091','v010','v011'].map(id=>{
    const {raw,brief,recipe}=require('../preview/'+id+'-9b-933539-raw.json')
    return {id,brief,recipe,raw}
  })
  captures.push({id:'v012',brief:base.brief.text,recipe:sample.recipe,raw:JSON.parse(fixed)})
  const rows={}
  for(const J of [5,6,7,8,9,10]){
    const l=levels([J,...selected.slice(1)])
    const items=captures.map(({id,brief,recipe,raw})=>{
      const p={...io.parse(recipe).data,replayVersion:'0.20',levels:l,brief:{text:brief,fixed:''}}
      const {text}=api.parse({output_text:JSON.stringify(raw)},p)
      return {id,text,mark:mark.score(text,{brief,levels:l}).score,fit:mark.daily(text).score}
    })
    const values=items.map(x=>host(x.text))
    rows['J'+J]={fit:measure(values,ref.all).fit,two:measure(values.slice(-2),ref.all).fit,
      singles:items.map(x=>x.fit),marks:items.map(x=>x.mark),macau:items.at(-1).text}
  }
  return {captures:captures.map(({id,brief,recipe})=>({id,brief,recipe})),rows}
}
function compareAll(selected,verify){
  const recipes={...presets,...Object.fromEntries([5,6,7,8,9,10].map(J=>['J'+J,[J,...selected.slice(1)]]))}
  const cases=verify?require('../preview/cadence-v011.json').recipe.extra:cadence.testCases(true)
  const group=verify?ref.check:ref.calibration
  return {cases,ref:group.ids,rows:Object.fromEntries(Object.entries(recipes).map(([key,recipe])=>[key,compare(recipe,cases,group)]))}
}
if(require.main===module){
  const selected=presets[process.argv[2]||'team']
  if(!selected)throw Error('Unknown profile')
  const calibration=compareAll(selected,false)
  const show=entries=>console.table(Object.fromEntries(Object.entries(entries).map(([id,{recipe,fit,mark,blind,orders,audience}])=>[id,{recipe,fit,mark,blind,orders,audience}])))
  show(calibration.rows)
  if(process.argv.includes('--check')){
    const check=compareAll(selected,true)
    show(check.rows)
    const report={selected,calibration,check,replay:replay(selected),recorded:recorded(selected)}
    if(process.argv.includes('--write'))fs.writeFileSync(path.resolve(__dirname,'../preview/v015-daily-mark2-check.json'),JSON.stringify(report,null,2)+'\n')
  }
}
module.exports={presets,compareAll,replay,inspect,recorded}
