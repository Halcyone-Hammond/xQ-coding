// Shared input adapter for the single-file page, CLI and Codex skill.
// No generator or storage. Recompute scores even if a JSON file has old ones.
const MarkGrade=(()=>{
  const scorer=typeof XqcMark==='undefined'?require('./mark'):XqcMark
  const keys='JUICERS'.split('')
  function recipe(raw){
    if(!raw)return null
    if(typeof raw==='object'&& !Array.isArray(raw)){
      if(keys.every(k=>Number.isInteger(raw[k])&&raw[k]>=(k==='S'?0:1)&&raw[k]<=10))
        return Object.fromEntries(keys.map(k=>[k,raw[k]]))
    }else if(typeof raw==='string'){
      const code=raw.trim().replace(/\r?\nMODEL · [^\r\n]+$/,'')
      if(!code)return null
      const m=/^(?:MC3-((?:\d{1,2}\.){6}\d{1,2})-(?:EN|ZH|MIX)-(?:DUCK|CLEAN)-(?:TIBO|CIV)-\d{1,9}|((?:\d{1,2}\.){6}\d{1,2}))$/i.exec(code)
      if(m){
        const values=(m[1]||m[2]).split('.').map(Number)
        return recipe(Object.fromEntries(keys.map((k,i)=>[k,values[i]])))
      }
    }
    throw Error('请使用 MC3 短码或按 JUICERS 顺序填 7 个数字，范围 1–10，S 可为 0。')
  }
  function read(obj){
    if(typeof obj==='string')obj={text:obj}
    if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('需要一份正文或一个项目。')
    const text=obj.draft?.text??obj.text
    const projectBrief=typeof obj.brief==='object'?obj.brief:null
    const brief=projectBrief?.text??obj.brief??''
    const fixed=projectBrief?.fixed??obj.fixed??''
    if(typeof text!=='string'||!text.trim())throw Error('请先提供要打分的 Prompt 正文。')
    if(typeof brief!=='string'||typeof fixed!=='string')throw Error('原始需求与不可改项必须是文本。')
    if(text.length>160000||brief.length+fixed.length>160000)throw Error('正文及原始需求分别最多 160000 字符。')
    const code=obj.draft?.cookedCode||obj.recipe||''
    const levels=recipe(code||obj.levels)
    return {text,brief,fixed,levels,recipe:typeof code==='string'&&code.trim()?code.trim().split(/\r?\n/)[0]:levels?keys.map(k=>levels[k]).join('.'):''}
  }
  function evaluate(obj){
    const request=read(obj)
    const {text}=request
    return {mark:scorer.score(text,request),daily:scorer.daily(text),entertainment:scorer.entertainment(text)}
  }
  function summary({mark,daily,entertainment:f}){
    const pts=s=>s==null?'跳过':s+'/100'
    return ['xQc-Mark '+mark.version+'　'+pts(mark.score)+'　·　有效权重 '+mark.weight+'/100'+(mark.ceiling<100?'　·　封顶 '+mark.ceiling:''),
      'Entertainment '+f.version+'　'+pts(f.score)+'　·　日常开麦 '+pts(daily.score)+'　（均独立）',
      ...mark.rows.map(r=>r.label+' '+(r.score??'—')),
      ...f.detail.map(r=>r.label+' '+r.points+'/'+r.max),f.note,
      ...mark.flags.map(x=>'第 '+x.paragraph+' 段 · '+x.label),
      '本地规则估分，跳过项不占权重。'].join('\n')
  }
  return {read,evaluate,recipe,summary}
})()
if(typeof module!=='undefined')module.exports=MarkGrade
