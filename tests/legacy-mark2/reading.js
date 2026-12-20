// Frozen v0.14 fixture for xQc-Mark 2.
// Normalization is for comparison only. Never substitute into generated speech.
const BriefReading=(()=>{
  const roman=['','I','II','III','IV','V','VI','VII','VIII','IX']
  const titles=/\b(?:gta|final fantasy|resident evil|civilization|diablo|street fighter|star wars episode)[\s-]*(\d+|[xiv]{1,7})\b/gi
  const series=/\b(?:gta|final fantasy|resident evil|civilization|diablo|street fighter|star wars episode) \d+\b/g
  function normalize(text){
    return text.normalize('NFKC').toLowerCase()
      .replace(/\bg[.\s]*t[.\s]*a(?=\b|\d)(?:\.(?=\s*(?:\d+|[xiv]+\b)))?|\bgrand[\s-]+theft[\s-]+auto(?=\b|\d)|侠盗猎车(?:手)?|俠盜獵車(?:手)?|俠盜飛車/g,' gta')
      .replace(titles,(full,number)=>{
        const stem=full.slice(0,-number.length).replace(/[\s-]+$/,'')
        if(/^\d+$/.test(number))return stem+' '+number
        const tens=number.match(/^x{0,3}/)[0].length
        const digit=roman.indexOf(number.slice(tens).toUpperCase())
        return digit<0?full:stem+' '+(10*tens+digit)
      })
      .replace(/\bmacao\b|澳[门門]/g,' macau ').replace(/中[国國]/g,' china ')
      .replace(/\b(?:films?|movies?|motion picture)\b|电影|電影|影片/g,' movie ')
      .replace(/\b(?:journey|travels?|vacation|holiday|trips?)\b|旅[行程游遊]/g,' trip ')
      .replace(/\s+/g,' ').trim()
  }
  const onlyMacau=/(?:\b(?:just|only|exclusively|strictly|solely|nothing (?:outside|but)|entirely (?:in|within)|stay (?:in|within)|keep (?:it|everything) in|all (?:in|from)|limited to)\s+(?:(?:the|my|our|this) )?macau\b|\bmacau(?:[- ,]+(?:only|alone|exclusively)| and nowhere else)\b|仅限? *macau|只(?:在|拍|要|限)? *macau|macau *[限定]内)/
  const expanded=/(?:\b(?:then (?:go |head |cut )?to|also (?:show|visit|include)|macau (?:and|then|to|plus)|next stop|cut to|outside (?:of )?)\s*(?:hong kong|beijing|shanghai|guangzhou|shenzhen|zhuhai|mainland|macau)|\b(?:not (?:only|just) macau|not macau only)\b|(?:再去|然后去|还有|还要|加上|和)(?:香港|北京|上海|广州|深圳|珠海))/
  function compare(source,text){
    const reference=normalize(source),actual=normalize(text)
    // A stray 7 in "GTA VI for 7 days" cannot supply the sequel number.
    const values=s=>[...(s.match(series)||[]),...(s.replace(series,'').match(/\d+(?:[.:]\d+)*/g)||[])]
    const have=new Set(values(actual))
    const missing=[...new Set(values(reference))].filter(x=>!have.has(x))
    const scope=onlyMacau.test(reference)
    const positive=actual.replace(/\b(?:no|nothing|never|don't|do not|without|nowhere|stay away from)\b[^.!?\n]{0,60}/g,'')
    if(scope&&(!onlyMacau.test(actual)||expanded.test(positive)))missing.push('Macau only')
    return {reference,actual,missing,scope}
  }
  return {normalize,compare}
})()
if(typeof module!=='undefined')module.exports=BriefReading
