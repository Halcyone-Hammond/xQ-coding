'use strict'
// One UTF-8 JSON object in, one JSON object out. No credentials or transport.
// A recipe fixes the local choices between the planning and assembly steps.
const {randomInt}=require('node:crypto')
const {engine,modelPlan,parse,show,guide}=require('./lib/src/take')
const lex=require('./lib/JUICERS.json')
const io=require('./lib/src/project')(lex,engine)
const presets={xqcify:engine.delivery.preset,daily:require('./lib/src/everyday').levels}
const object=x=>x!==null && typeof x==='object' && !Array.isArray(x)
function check(ok,msg){if(!ok)throw Error(msg)}
function cook(input){
  check(object(input),'Expected a JSON object.')
  const {text,recipe,preset='xqcify',levels={},seed,language,proposal}=input
  check(Object.keys(input).every(k=>['text','recipe','preset','levels','seed','language','proposal'].includes(k)),'Unknown option.')
  check(typeof text==='string' && text.trim() && text.length<=50000,'Provide a brief of 1–50000 characters.')
  let p
  if(recipe!==undefined){
    check(typeof recipe==='string' && recipe.startsWith('MC3-') && !['preset','levels','language','seed'].some(k=>Object.hasOwn(input,k)),'Use the recipe alone for settings.')
    p=io.parse(recipe).data
  }else{
    check(proposal===undefined,'Return the exact MC3 recipe from the first step.')
    check(typeof preset==='string' && Object.hasOwn(presets,preset),'Unknown preset.')
    check(object(levels) && Object.entries(levels).every(([key,n])=>lex.order.includes(key) && Number.isInteger(n)),'Expected JUICERS integers.')
    check(language===undefined || ['ZH','EN'].includes(language),'Expected ZH or EN.')
    check(seed===undefined || Number.isInteger(seed) && seed>=0 && seed<=999999999,'Invalid seed.')
    p=io.blank()
    p.levels={...presets[preset],...levels}
    p.language=language===undefined?(/\p{Script=Han}/u.test(text)?'ZH':'EN'):language
    p.seed=seed===undefined?randomInt(1_000_000_000):seed
    p=io.parse(io.code(p)).data
  }
  p.brief.text=text
  const config={recipe:io.code(p)}
  if(!p.levels.S)return {...config,stage:'off'}
  const finish=({text,notice})=>({...config,stage:'done',prompt:text,...(notice?{notice}:{})})
  if(engine.delivery.localOnly(p)){
    check(proposal===undefined,'Voice-only takes accept no proposals.')
    return finish(engine.compile(p))
  }
  const focus=engine.delivery.focus(p)
  const info=engine.analyze(p.brief)
  const script=modelPlan(p,info)
  const fields=focus?.fields || show.fields(script)
  const exact=!focus && script.openingRequest?{speech:script.openingRequest}:{}
  if(proposal===undefined){
    if(focus)return {...config,stage:'select',fields,instructions:focus.system,lines:focus.lines}
    const withdrawn=info.evidence.filter(x=>x.dismissed).map(x=>x.text)
    return {...config,stage:'compose',language:p.language,fields,exact,
      instructions:guide.guide(p,info,script,true).system,...(withdrawn.length?{withdrawn}:{})}
  }
  check(object(proposal) && Object.keys(proposal).length===fields.length &&
    fields.every(k=>Object.hasOwn(proposal,k) && typeof proposal[k]==='string' && proposal[k].trim()),'Expected exactly the requested string fields.')
  for(const [field,value] of Object.entries(exact))check(proposal[field]===value,'Preserve the requested opening.')
  return finish(parse({output_text:JSON.stringify(proposal)},p))
}
module.exports=cook
if(require.main===module){
  ;(async()=>{
    let body=''
    process.stdin.setEncoding('utf8')
    for await (const chunk of process.stdin){
      body+=chunk
      check(body.length<=750000,'Input too long.')
    }
    const result=cook(JSON.parse(body.replace(/^\uFEFF/,'')))
    process.stdout.write(JSON.stringify(result)+'\n')
  })().catch(err=>{
    process.exitCode=1
    process.stderr.write(JSON.stringify({error:err instanceof SyntaxError?'Malformed JSON.':err.message})+'\n')
  })
}
