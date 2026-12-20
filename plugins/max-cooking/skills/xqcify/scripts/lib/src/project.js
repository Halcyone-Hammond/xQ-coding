function projectStore(lexicon, engine) {
  const { order, levelRange: [lo, hi] } = lexicon
  const blank = () => ({ ...engine.makeRecipe(), brief: engine.emptyBrief(), format:"single-0.7", locks: {}, draft:null })
  const languageCode = value => value==='MIX'?'ZH':value
  const code = p => ['MC3', order.map(k => p.levels[k]).join('.'), languageCode(p.language),
    p.primalRage ? 'DUCK' : 'CLEAN', p.mode === 'civilian' ? 'CIV' : 'TIBO', p.seed].join('-')
  // The second line is informational only. Never auto-enable a provider
  // or copy credentials, notes or the original prompt from a project.
  const settings=d=>d?.cookedCode?d.cookedCode+'\nMODEL · '+(d.model||'离线词库').replace(/[\r\n\u2028\u2029]/g,' ').slice(0,180):''
  function check(condition) {
    if (!condition) throw new Error('配方或项目格式不正确，请检查版本、数值和字段。')
  }
  function validate(data) {
    const clean = blank()
    const { levels, language, mode, primalRage, seed, brief, locks } = data
    check(data.schemaVersion === 3 && (!data.lexiconVersion || data.lexiconVersion === lexicon.schemaVersion))
    check(['EN', 'ZH', 'MIX'].includes(language) && Object.hasOwn(lexicon.modes, mode))
    check(typeof primalRage === 'boolean' && Number.isInteger(seed) && seed >= 0 && seed <= 999999999)
    for (const k of order) {
      check(Number.isInteger(levels?.[k]) && levels[k] >= (lexicon.attributes[k].min ?? lo) && levels[k] <= hi)
      clean.levels[k] = levels[k]
    }
    if (brief) {
      check(typeof brief.text==='string' && brief.text.length<=50000)
      clean.brief.text=brief.text
      clean.brief.fixed=[brief.fixed,...(data.format ? [] : [brief.deliverable,...(Array.isArray(brief.accepted)?brief.accepted:[])])].filter(Boolean).join('\n')
      check(clean.brief.fixed.length<=50000)
      if (data.format && data.draft) {
        const {text,kind,edited,model='',source,tuning,notice=''}=data.draft
        check(typeof text==='string' && text.length<=160000 && typeof edited==='boolean')
        check(['local','model','legacy'].includes(kind))
        check([model,source,tuning,notice].every(x=>typeof x==='string' && x.length<=250000))
        clean.draft={text,kind,edited,model,source,tuning,notice}
        if(data.draft.cookedCode!==undefined){
          check(typeof data.draft.cookedCode==='string' && /^MC3-[A-Z0-9.\-]{1,100}$/.test(data.draft.cookedCode))
          clean.draft.cookedCode=code(parse(data.draft.cookedCode).data)
        }
        const paragraphs=text.split(/\n{2,}/)
        for (const [n,value] of Object.entries(locks||{})) {
          check(/^[1-9]\d{0,4}$/.test(n) && typeof value==='string' && value===paragraphs[n-1])
          clean.locks[n]=value
        }
      } else if (!data.format) {
        const legacy=locks?.performance?.text ?? data.performance?.text ?? data.performance ?? data.outputs?.performance
        if (typeof legacy==='string' && legacy.trim()) {
          check(legacy.length<=160000)
          clean.draft={text:legacy.replace(/\r\n?/g,'\n'),kind:'legacy',model:'',edited:true,source:'',tuning:'',notice:'旧版主稿，请复核或重新生成。'}
        }
      }
    }
    return Object.assign(clean, { language:languageCode(language), mode, primalRage, seed })
  }
  function migrate(old) {
    const p = blank()
    const fields = old.levels ?? old.special ?? old.SPECIAL ?? old
    const get = (k, name) => fields[k] ?? fields[name] ?? fields[name.toLowerCase()]
    const entries = [['P', 'Power', 'J'], ['I', 'Imagination', 'I'], ['C', 'Cinema', 'C'], ['E', 'Elaboration', 'E'], ['A', 'Audience', 'R']]
    for (const [k, name, next] of entries) {
      const n = get(k, name)
      check(Number.isInteger(n) && n >= 0 && n <= hi)
      p.levels[next] = Math.max(lo, n)
    }
    const n = get('S','Swarm') ?? lexicon.defaults.levels.S
    check(Number.isInteger(n) && n >= 0 && n <= hi)
    p.levels.S = n
    p.levels.U=4
    const wording = old.wording ?? old.profanity ?? old.previewWording
    const flag = old.primalRage ?? old.ducking ?? (typeof old.clean === 'boolean' ? !old.clean : undefined)
    if (typeof flag === 'boolean') p.primalRage = flag
    else if (/^(clean|ducking)$/i.test(wording)) p.primalRage = /^ducking$/i.test(wording)
    else if (old.preview) p.primalRage = /\bducking\b/i.test(old.preview)
    if (Number.isInteger(old.seed)) p.seed = old.seed
    if (['EN', 'ZH', 'MIX'].includes(old.language)) p.language = old.language
    const source = old.brief?.text ?? old.text ?? old.prompt ?? old.brief
    if (typeof source === 'string') p.brief.text = source
    return { data: validate(p), legacy: true, full: Boolean(p.brief.text) }
  }
  function parse(raw) {
    const s = raw.trim().replace(/^(MC3-[A-Z0-9.\-]+)\r?\nMODEL · [^\r\n]{1,180}$/,'$1')
    const match = /^MC3-((?:\d{1,2}\.){6}\d{1,2})-(EN|ZH|MIX)-(DUCK|CLEAN)-(TIBO|CIV)-(\d{1,9})$/.exec(s)
    if (match) {
      const numbers = match[1].split('.').map(Number)
      return { full: false, data: validate({
        schemaVersion: 3, levels: Object.fromEntries(order.map((k, i) => [k, numbers[i]])),
        language: match[2], primalRage: match[3] === 'DUCK',
        mode: match[4] === 'TIBO' ? 'tibo-reset' : 'civilian', seed: Number(match[5])
      }) }
    }
    let value
    try { value = JSON.parse(s) } catch { throw new Error('请粘贴 MC3 短码或有效的 JSON 项目。') }
    check(value && typeof value === 'object')
    if ([undefined, 1, 2].includes(value.schemaVersion)) return migrate(value)
    check(!value.format || ['single-0.6','single-0.7'].includes(value.format))
    return { full: Boolean(value.brief), previous: Boolean(value.brief && !value.format), data: validate(value) }
  }
  const source=p=>JSON.stringify([p.brief.text,p.brief.fixed,p.language])
  const tuning=p=>JSON.stringify([order.map(k=>p.levels[k]),p.seed])
  return { blank, code, parse, source, tuning, settings }
}

if (typeof module !== 'undefined') module.exports = projectStore
