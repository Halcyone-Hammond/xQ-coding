// Offline command-line adapter. With no filename, read UTF-8 from stdin.
const fs=require('node:fs')
const mark=require('./src/mark')
function main(args){
  let file,recipe,json=false,daily=false,entertainment=false
  const opts={}
  for(let i=0;i<args.length;i++){
    const key=args[i]
    if(key==='--help')return console.log('node xqc-mark.cjs [file.txt] [--brief "Make GTA 7."] [--recipe MC3-...] [--fixed "..."] [--daily] [--entertainment] [--json]')
    if(key==='--entertainment'){entertainment=true;continue}
    if(key==='--daily'){daily=true;continue}
    if(key==='--json'){json=true;continue}
    if(['--brief','--fixed','--recipe'].includes(key)){
      if(typeof args[i+1]!=='string')throw Error('缺少参数 '+key)
      if(key==='--recipe')recipe=args[++i]
      else opts[key.slice(2)]=args[++i]
    }else if(!file&&!key.startsWith('-'))file=key
    else throw Error('无法识别参数 '+key+'，使用 --help 查看。')
  }
  if(recipe){
    const lex=require('./JUICERS.json')
    opts.levels=require('./src/project')(lex,require('./src/engine')(lex)).parse(recipe).data.levels
  }
  const text=fs.readFileSync(file||0,'utf8')
  const result=mark.score(text,opts)
  if(daily)result.daily=mark.daily(text)
  if(entertainment)result.entertainment=mark.entertainment(text)
  if(json)return console.log(JSON.stringify(result,null,2))
  console.log('xQc-Mark '+result.version+' · '+result.score+'/100 · 有效权重 '+result.weight+'/100 · '+result.total+' 单位')
  if(daily)console.log('日常主讲拟合 · '+(result.daily.score??'英文不足')+' · 主讲 '+result.daily.words+' 词 · 不计入总分')
  if(entertainment){
    const fun=result.entertainment
    console.log('Entertainment · 节目效果 '+(fun.score??'—')+' / 100 · 不计入总分　'+fun.note)
    for(const item of fun.detail)console.log('  '+item.points+'/25  '+item.label+' · '+item.reason)
  }
  if(result.short)console.log('短稿证据有限。')
  if(result.ceiling<result.base)console.log('触发上限 '+result.ceiling+' 分')
  for(const r of result.rows)console.log((r.score??'—')+'  '+r.label+'  '+r.evidence+(r.tip?' '+r.tip:''))
  for(const r of result.flags)console.log('第 '+r.paragraph+' 段 · '+r.label+' · '+r.quote+'\n'+r.tip)
}
try{main(process.argv.slice(2))}catch(err){console.error(err.message);process.exitCode=1}
