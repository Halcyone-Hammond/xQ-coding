// A shared pass for Mark and daily delivery. Read the text that was actually
// said. Neither the recipe's dice nor the model's JSON keys are evidence.
const HostReading=(()=>{
  const crew=typeof Mobilize==='undefined'?require('./mobilize'):Mobilize
  const {analyzeCrew}=typeof DispatchReading==='undefined'?require('./dispatch'):DispatchReading
  const crowd=/(?:\b(?:chat|heckler|backseater|same guy|(?:this guy|bro|somebody|someone|one guy) goes)\b|弹幕|抬杠|指挥哥|有人说|有人问|又是你)/i
  const quoted=/(?:\b(?:and )?(?:wait, )?(?:chat(?:['’]s going| (?:says|goes|asks|is going|said|reads?))?|i see this in chat|same guy|(?:somebody(?: in chat| else)?|someone(?: in chat)?|one guy|this guy|bro|a viewer|(?:(?:that )?same |some |a |the )?(?:guy|viewer|backseater|heckler)) (?:says|said|asks|asked|goes|writes|wrote))\b|(?:等等，)?(?:弹幕里有人说|弹幕说|弹幕|有人说|有人问|这人说|有人来了一句|这哥们说|我看到一条|有个人说|(?:刚才那个|有个)指挥哥(?:又)?说|有个抬杠的说|紧跟着又有人说|又是你))[\s,.，。:：—-]*(?:“[^”\n]*”|"[^"\n]*"|「[^」\n]*」)/gi
  const glance=/(?:^|[\s,—])chat\s*[?!]|弹幕[？！]/i
  const response=/^(?:no|yeah|yes|right|wait|dude|bro|because|it is|i (?:do|did|am)|what do you mean|that['’]s|exactly|seriously|hold on)\b|^(?:对|没错|不是|不对|等等|什么意思|哥们|我说)/i
  const clean=s=>s.replace(/[ \t]+/g,' ').trim()
  function untagged(line,next){
    const q=/^(?:“([^”\n]{2,90})”|"([^"\n]{2,90})"|「([^」\n]{2,90})」)/u.exec(line)
    if(!q)return null
    const reply=(line.slice(q[0].length).trim()||next).slice(0,90)
    if(!response.test(reply) && !/[?！!？—]/.test(reply))return null
    const tokens=s=>s.toLowerCase().match(/[a-z]{3,}|[\u3400-\u9fff]{2,}/g)||[]
    const echoed=new Set(tokens(reply))
    return tokens(q[1]||q[2]||q[3]).some(t=>!/^(the|and|you|your|was|with|that|this|for|are|what)$/.test(t)&&echoed.has(t))?q:null
  }
  function analyze(parts){
    const dispatch=analyzeCrew(parts,crowd,crew)
    const lines=[],pitch=[],turns=[],calls=[]
    for(const [i,{text,index}] of dispatch.content.entries()){
      const next=dispatch.content[i+1]?.text||''
      const matches=[...text.matchAll(quoted)]
      const implicit=!matches.length && untagged(text,next)
      if(implicit)matches.push(implicit)
      let prefix=matches.length?text.slice(0,matches[0].index):text
      if(glance.test(prefix))calls.push(index)
      const main=[prefix],ideas=[prefix]
      for(const [n,match] of matches.entries()){
        const tail=text.slice(match.index+match[0].length,matches[n+1]?.index??text.length).trim()
        const reply=tail || (n===matches.length-1 && (response.test(next)||implicit) && !next.match(quoted)?next:'')
        turns.push({paragraph:index+1,quote:match[0],reply,implicit:!!implicit})
        if(tail)main.push(tail)
        // A comeback can introduce a real decision. Do not borrow reactions
        // such as "wait!" or a heckler's own example as scene evidence.
        if(/\b(?:i (?:want|need|wanna)|let['’]s|let me|what if|can we|give me)\b|(?:^|[.!?]\s*)(?:keep|cut|leave|take|build|show|put|change|hold|try|start|make|end|add|play|turn|use) |我要|我想|给我|那就|不如|能不能|要不|如果|把.{1,18}(?:剪|换|留)/i.test(tail))ideas.push(tail)
      }
      const spoken=clean(main.join(' '))
      if(spoken)lines.push({index,text:spoken})
      const idea=clean(ideas.join(' '))
      if(idea)pitch.push({index,text:idea})
    }
    return {...dispatch,lines,pitch,turns,calls,text:lines.map(x=>x.text).join('\n')}
  }
  function host(source){
    return analyze(String(source||'').replace(/\r\n?/g,'\n').split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean)).text
  }
  const withoutViewers=text=>text.replace(quoted,' ')
  return {analyze,host,withoutViewers}
})()
if(typeof module!=='undefined')module.exports=HostReading
