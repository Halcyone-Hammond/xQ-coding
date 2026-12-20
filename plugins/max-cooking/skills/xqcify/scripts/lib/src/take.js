// One plan and one parser shared by the desktop client and the host skill.
// Keep this module independent of transport, API credentials and server paths.
const TakeReader=(()=>{
  const read = typeof BriefReading==='undefined'?require('./reading'):BriefReading
  const guide = typeof VoiceGuide==='undefined' ? require('./style') : VoiceGuide
  const show = typeof LiveShow==='undefined' ? require('./show') : LiveShow
  const engine = typeof JUICERS==='undefined' ? require('./engine')(require('../JUICERS.json')) : createTranslator(JUICERS)
  const modelPlan=(p,info)=>show.forModel(engine.plan(p,p.brief,info),p,info)
  function visible(reply) {
    const parts = reply?.output?.flatMap?.(o => o?.type === 'message' ? o.content : []) ?? reply?.content
    const raw = reply?.choices?.[0]?.message?.content ?? reply?.output_text ??
      (Array.isArray(parts) && parts.filter(x=>['output_text','text'].includes(x?.type)).map(x=>x.text).join(''))
    const rawText = typeof raw==='string' ? raw.replace(/\r\n?/g,'\n').trim() : ''
    return rawText
  }
  // Never retain prompt, completion, reasoning content or an open-ended
  // upstream error in local diagnostics.
  function diagnostic(reply) {
    const u=reply?.usage
    const reason=reply?.choices?.[0]?.finish_reason ?? reply?.stop_reason ?? reply?.incomplete_details?.reason ?? reply?.status
    const count=n=>Number.isSafeInteger(n)&&n>=0?n:null
    return {
      reason:['stop','end_turn','length','max_tokens','max_output_tokens','completed','incomplete','content_filter','tool_calls','tool_use'].includes(reason)?reason:'—',
      input:count(u?.prompt_tokens??u?.input_tokens),output:count(u?.completion_tokens??u?.output_tokens),
      reasoning:count(u?.completion_tokens_details?.reasoning_tokens??u?.output_tokens_details?.reasoning_tokens),
      chars:visible(reply).length
    }
  }
  function parse(reply,p,variation=0) {
    if (!p.levels.S) throw new Error('S0 已关闭 COOK。')
    const voice=selected=>{
      const {text,notice}=engine.compile(p,p.brief,variation,selected)
      return {text,notice}
    }
    if(engine.delivery.localOnly(p))return voice([])
    const rawText=visible(reply)
    const {reason}=diagnostic(reply)
    if(['length','max_tokens','max_output_tokens'].includes(reason))
      throw new Error('模型达到输出上限，'+(rawText?'未返回完整正文':'正文为空')+'。已保留原稿，未自动重试。')
    if (!rawText || rawText.length>50000 || reply?.status==='incomplete')
      throw new Error('模型没有返回完整正文，已保留原稿。')
    const focus=engine.delivery.focus(p)
    if(focus){
      const ids=engine.delivery.selected(rawText,focus)
      if(!ids)throw new Error('模型没有返回有效的原句编号，已丢弃回包。')
      return voice(ids)
    }
    const info=engine.analyze(p.brief)
    const script=modelPlan(p,info)
    const naming=guide.vocabulary.forTake(p,script,guide.reader(p,script))
    const {body,slots}=show.unpack(rawText,script,p,naming.read)
    const text=naming.plain(body)
    const format=/^(?:\s*(?:\{|\[|```|\x23{1,6}\s|[-*]\s|\d+[.)、]\s|SIM CHAT|swarm briefs?|execution\b|<think>))/im
    const labels=/^\s*(?:\*{0,2})(?:(?:option|variant|version|prompt|take|alternative|版本|方案|提示词|备选)\s*[一二三A-C\d]|(?:assistant|chat|xqc|host|user|prompt|analysis|output|system|主播|观众|弹幕|旁白|分析|提示词)\s*[:：])/im
    if (reply?.choices?.length>1 || format.test(text) || labels.test(text))
      throw new Error('模型返回了标签、清单或多个版本，已保留原稿。')
    if (engine.unsafe(rawText)) throw new Error('模型稿含禁用粗口，已保留原稿。')
    const seen=new Set()
    for (const s of text.split(/[.!?。！？\n]+/)) {
      const value=s.toLowerCase().replace(/\s/g,'')
      if (value.length<24) continue
      if (seen.has(value)) throw new Error('模型重复了长句，已保留原稿。')
      seen.add(value)
    }
    const notices = []
    const source=info.effective+'\n'+p.brief.fixed
    const refusal=/\bi(?:['’]m| am) not (?:building|making|creating|writing|coding)\b|\bi (?:can['’]t|cannot|won['’]t) (?:build|make|create|code)\b|我(?:不能|没法|无法)(?:帮你|为你)/i
    if (['create','edit'].includes(info.act) && refusal.test(text.slice(0,300)) && !refusal.test(source))
      throw new Error('模型把提需求的人写成了拒绝接单的人，已保留原稿。')
    const recognition=script.pitch?guide.inspect(info,text):null
    const checks=read.compare(source,text)
    if(checks.missing.some(x=>x!=='Macau only')||info.literal.some(x=>!text.includes(x.slice(1,-1)))) notices.push('请复核编号、数字或引语。')
    if(checks.missing.includes('Macau only'))notices.push('请核对澳门范围。')
    if (p.brief.fixed && !text.includes(p.brief.fixed)) notices.push('不可改项未逐字出现，请核对译意。')
    if (info.locked.length && !/(?:不|别|只|保持|保留|勿|禁止|留着|仅|\b(?:keep|only|leave|no|without|never|unchanged|don['’]t)\b)/i.test(text))
      notices.push('请复核原文的保留项和限制。')
    if (info.act==='ask' && !/[?？]|explain|walk me through|tell me|怎么|解释|如何/i.test(text))
      notices.push('原文在求教，请核对疑问是否保留。')
    const offer=/\bi(?:'ll|’ll| will| can)\s+(?:build|make|write|create|implement|code|fix)\b[^.!?\n]{0,80}\bfor you\b|我(?:现在|可以|来|马上)?(?:给你|帮你|为你)(?:做|写|建|修|实现|生成)/i
    if (['create','edit'].includes(info.act) && offer.test(text.slice(0,300)) && !offer.test(source))
      notices.push('开头可能把说话人写成了接单方，请核对是谁在提需求。')
    if (/["“「]([^"”」\n]{1,48})["”」]\s*(?:or|还是|或者)\s*["“「]\1["”」]/i.test(text))
      notices.push('改口前后的引语相同，请核对两种意思是否说清。')
    if (info.hold && /^(?:please |now |go ahead and )?(?:install|delete|switch (?:the )?model|start (?:working|building)|安装|删除|换模型|开始动手)/im.test(text))
      throw new Error('稿件可能把暂停或转述改成执行指令，已保留原稿。')
    if (info.scene==='light' && info.evidence.some(r=>r.dismissed) && /(?:redo|remake|重做)/i.test(text))
      notices.push('请核对第二张的最终修改范围。')
    // Audience turns are selected locally and woven from their own fields.
    // Replaying a second turn inside speech would bypass the read/reply gates.
    const invented=/\b(?:chat(?:['’]s)? (?:says|said|asks|tells|goes|going)|(?:someone|somebody|some guy) in (?:the )?chat (?:goes|asks|says|said)|(?:some|a|the) (?:viewer|backseater|heckler) (?:goes|asks|says|said))\b|有条弹幕|弹幕(?:里有人)?说|有个(?:指挥哥|观众|抬杠的)说/i
    const given=[source,...Object.values(p.locks||{})].join('\n')
    if (!info.reported.length && !invented.test(given) && invented.test(text))
      throw new Error('模型在正文里额外编了弹幕，已保留原稿。')
    for (const [n,locked] of Object.entries(p.locks||{})) {
      if (text.split(/\n{2,}/)[Number(n)-1]!==locked) throw new Error('模型改动了锁定段落，已保留原稿。')
    }
    const paragraphs=text.split(/\n{2,}/).map((piece,i)=>Object.hasOwn(p.locks||{},i+1)?piece:engine.emphasis(piece,p.primalRage,p.brief))
    const composition={}
    const mixed=show.weave(paragraphs,{...script,variation},slots,p.locks,true,composition).join('\n\n')
    if (engine.unsafe(mixed)) throw new Error('稿件含禁用粗口，已保留原稿。')
    return {text:mixed,notice:notices.join(' '),...(naming.changes.size?{namesAdapted:naming.changes.size}:{}),...(recognition?{recognition}:{}),...(composition.share?{composition}:{})}
  }

  return {visible,diagnostic,parse,modelPlan,engine,guide,show}
})()
if(typeof module!=='undefined')module.exports=TakeReader
