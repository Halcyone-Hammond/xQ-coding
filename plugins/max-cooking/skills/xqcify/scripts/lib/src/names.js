// Understanding governs vocabulary. Supplied names, quotes and identifiers
// take precedence over voice. No gazetteer, network lookup or model retry.
const SpokenNames=(()=>{
  const register=[
    '',
    'Use only the proper names the user gave you. Identify unfamiliar things by what I see or hear. Let my idea come from that observation.',
    'No new names or jargon. Describe what something does in basic words.',
    'Stick to supplied names. Talk around an unfamiliar term by describing the part I recognise.',
    'Use everyday names. When I do not know the exact label, describe it in plain language.',
    'Familiar names are fine. Explain any unfamiliar term by what it does.',
    'Use a precise name when it helps me point out a difference. Avoid trivia.',
    'Use the correct technical name when it makes an action clearer.',
    'Name the relevant technique or place precisely if known. Connect it to what I want.',
    'Use field-specific names naturally. Be precise about a consequential distinction.',
    'Use expert terminology economically. Make the reasoning precise and leave uncertain proper names out.'
  ]
  function instruction(U){
    return 'Keep user-specified names, titles, identifiers and spelling intact. Apply this to all fields including chat and crew details. '+register[U]
  }
  // For travel footage only, downgrade a clear, unsolicited landmark name
  // to its category if it slipped through. Preserve quotes, input, and
  // uncertain entities rather than guessing at geography or renaming a title.
  const venue=/\b(?:(?:[Tt]he|[Aa]n?) )?((?!(?:This|That|The|My|Our|Your|His|Her|Their|One|What|At|In|On|From|Near|Just|By|Across|A|An|I|It|To|Through|Past|Off|Inside|Outside|Behind|When|If|Under|Over|Every|First|Next|Last|Big|Little|Some|And|Then|Roll|Cut|Show|Make|Take|Say|Keep|Go|See)\b)(?:\p{Lu}[\p{L}’'.-]+ ){1,4}(Square|Plaza|Street|Avenue|Bridge|Road|Tower|Market|Museum|Palace|Park|Cathedral|Station|Temple|Casino|Gardens|Hotel|Beach|Fortress|Pier|Fountain|Ferry Terminal))\b/gu
  const ofPlace=/\b(?:[Tt]he )?((Ruins|Church|Cathedral|Basilica|Temple|Palace|Tower|Museum) of (?:[Ss]t\.? |[Ss]aint |[Tt]he )?\p{Lu}[\p{L}’'.-]*(?: \p{Lu}[\p{L}’'.-]*){0,2})\b/gu
  const chinese=/(在|经过|路过|走过|来到|到了|拍到|穿过|跑到|站在|从|去|到)([\u3400-\u9fff]{2,6}?)(广场|大桥|大教堂|博物馆|车站|码头|大街|公园|神社|寺庙|宫殿|酒店|前地)(?=[的里旁外上前后边，。！？；、\s]|$)/gu
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
  function forTake(p,script,read){
    const U=p.levels.U
    const source=normalize([p.brief.text,p.brief.fixed,...Object.values(p.locks||{})].join('\n'))
    const active=U<=3 && script.pitch?.domain==='film' && script.pitch.travel && !script.protected && !Object.keys(p.locks||{}).length
    const changes=new Map()
    function plain(all,name,kind,offset,line){
      if(source.includes(normalize(name)) || /[“"「《][^”"」》]*$/.test(line.slice(0,offset)))return all
      const plural=/^(?:gardens|ruins)$/i.test(kind)
      const label=(U===1?(plural?'those ':'that '):'the ')+kind.toLowerCase()
      changes.set(name,label)
      return !offset && /^[A-Z]/.test(all)?label[0].toUpperCase()+label.slice(1):label
    }
    function simplify(value){
      return value.replace(ofPlace,plain).replace(venue,plain).replace(chinese,(all,prep,stem,kind,offset,line)=>{
        if(source.includes(stem+kind) || /[“"「《][^”"」》]*$/.test(line.slice(0,offset)) ||
          /(?:那个|这个|一家|一个|那座|这座|我们|之前|一下|一片|附近|路边|刚刚|还有|没有|经过|镜头|拍到|看到|的)/.test(stem))return all
        const label=(U===1?'那个':'那边的')+(kind==='前地'?'广场':kind)
        changes.set(stem+kind,label)
        return prep+label
      })
    }
    return {changes,plain:text=>active?simplify(text):text,read(name,text){
      const line=read?read(name,text):text
      return active?simplify(line):line
    }}
  }
  return {instruction,forTake}
})()
if(typeof module!=='undefined')module.exports=SpokenNames
