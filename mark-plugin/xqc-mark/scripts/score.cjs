// Standalone copy uses only the local ./lib folder and Node built-ins.
'use strict'
const fs=require('node:fs')
const grade=require('./lib/grade')
try{
  let file,asJson=false,inputJson=false
  const params={}
  for(let i=2;i<process.argv.length;i++){
    const arg=process.argv[i]
    if(arg==='--help'){
      console.log('node score.cjs [input.txt|project.json] [--input-json] [--brief "..."] [--fixed "..."] [--recipe MC3-...] [--json]\nNo file = UTF-8 stdin. --input-json also accepts {text,brief?,fixed?,recipe?}.')
      process.exit(0)
    }else if(arg==='--json')asJson=true
    else if(arg==='--input-json')inputJson=true
    else if(['--recipe','--brief','--fixed'].includes(arg)){
      if(typeof process.argv[i+1]!=='string')throw Error('缺少参数 '+arg)
      params[arg.slice(2)]=process.argv[++i]
    }else if(!file&&!arg.startsWith('-'))file=arg
    else throw Error('无法识别的参数。运行 --help 查看用法。')
  }
  const raw=fs.readFileSync(file||0,'utf8').replace(/^\uFEFF/,'')
  const parsed=inputJson||/\.json$/i.test(file||'')?JSON.parse(raw):{text:raw}
  const data={...grade.read(parsed),...params}
  const report=grade.evaluate(data)
  if(asJson)console.log(JSON.stringify(report,null,2))
  else {
    console.log(grade.summary(report))
    if(!data.recipe)console.log('未填配方，J 按 7 评估，U 跳过。')
    if(!data.brief&&!data.fixed)console.log('未提供原始需求，无法核对原意。')
  }
}catch(err){console.error(err instanceof SyntaxError?'无法解析 JSON。请使用 UTF-8 编码的有效 JSON。':err.message);process.exitCode=1}
