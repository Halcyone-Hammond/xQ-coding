// Score a connected sequence, not a bag of keywords. Only the original
// spoken text is available here. Evidence is keyed to source paragraphs.
const Development=(()=>{
  const obs=typeof SpeechEvidence==='undefined'?require('./evidence'):SpeechEvidence
  const {tags:stems,shared}=obs
  const image=/\b(?:shots?|lens|glints?|glow\w*|shadows?|neon|flashes|flashing|reflections?|blurs?|shaky|colou?rs?|flicker\w*|close[- ]up|light[s]?|dark|bright|black|screen|see|watch|visible|zoom\w*|frames?|camera|pov|red|green|blue)\b|镜头|画面|影子|闪|灯|倒影|看到|看见|颜色|特写|模糊|亮|黑/
  const audio=/\b(?:hear|silence|silent|sound\w*|audio|whir\w*|hiss\w*|rattle\w*|clicks?|music|quiet|noise|footsteps?|bells?|ding|voice|hum(?:s|med|ming)?|echo\w*|rhythm|beats?|tick(?:s|ed|ing)?|scream\w*|loud\w*|mute\w*|crackl\w*)\b|声|听|静|响|节拍|回音|回响|音乐|吵|咔|哒/
  const motion=/\b(?:shak\w*|spins?|spinning|roll\w*|slides?|swing\w*|driv\w*|turn\w*|sprint\w*|pull\w*|push\w*|drop\w*|hit(?:s|ting)?|bumps?|rotat\w*|touch\w*|jumps?|walk\w*|run(?:s|ning)?|tap\w*|chase\w*|fall\w*|crash\w*|mov(?:e[sd]?|ing)|press\w*|throw\w*|releas\w*|slows?|speed\w*|bounc\w*|closes?|trembl\w*)\b|撞|滚|旋转|转动|摔|落下|走|跑|跳|追|滑|冲|抬|甩|推|拉|按|松手|关门|晃|抖/
  const change=/\b(?:to silence|go(?:es)? (?:out|quiet|silent|dark|black|up|down)|lights? up|reveal\w*|turns? (?:green|red|black|into)|fades?|cut (?:to|back|off|away)|to (?:silence|black)|goes quiet|pull (?:out|back)|freeze\w*|mut(?:e|ed)|stop(?:s|ped|ping)?|slow\w*|lowers?|break\w*|appear\w*|disappear\w*|changes?|drops?|costs?|pays?|los(?:e|es|t)|lost|gains?|earns?|reward\w*|busted|unlocks?|vanish\w*|instead|opens?|closes?|switch\w*|doubles?|halves|comes? back|run[s]? out|stay[s]? (?:on|off|still))\b|静音|静下来|没声|突然停|变[得成黑暗亮]|熄灭|消失|出现|露出|切[到回]|响起|停下|拉远|定格|下降|掉[了价]|扣[钱分]|涨|解锁|翻倍|关上|打开|改成|换成|从.{1,20}变/
  const time=/\b(?:when|whenever|while|before|after|until|at the (?:moment|end|start)|every time|the second|as soon as|right (?:as|on)|just as|on (?:each|every|the (?:last|first|second|next)))\b|一旦|每[次当]|当我|之后|之前|一边|瞬间|那一下|的同时|的时候|刚.{1,12}就|一.{1,8}就|直到/
  const space=/\b(?:behind|in front of|under|through|beside|against|next to|across|off[- ]screen|side by side|out of frame|overhead|in the background|close[- ]up|slow motion|far away|from above|inside|in the distance)\b|身后|头顶|背后|旁边|底下|对面|远处|画外|俯拍|特写|慢动作|拉近|拉远|远景|近景/
  const participant=/\b(?:i|we|you|my|viewer|audience|passenger|player|driver|they|she|he)\b|[我你他她]|观众|乘客|玩家|司机/
  const experience=/\b(?:i|you|we|they|viewer|audience|driver|player|passenger|he|she) (?:can |should |still |finally |only |actually |would |will |can['’]t |don['’]t |get to )?(?:see|hear|feel|notic\w*|reali[sz]\w*|recogniz\w*|wonder\w*|expect\w*|thought|mistake|find out|laugh\w*|flinch\w*|mistook|mistaken)\b|(?:我|你|他|她|司机|观众|乘客|玩家).{0,9}(?:以为|意识到|发现|听|看|愣|笑|感到|才懂|吓|反应)/
  const proposal=/\b(?:what if|how about|can (?:i|we|you)|could (?:we|i|you)|why don['’]t|let (?:me|us|the|it)|let['’]s|use .{1,32} (?:as|for)|turn .{1,32} into|what about|instead of|i (?:want|wanna|need)|give me|every time|imagine|suppose|whenever|that means)\b|要不|如果|不如|我想|我要|能不能|可不可以|假如|每[当次]|让[我你]|用.{1,14}当/
  const direct=/^(?:(?:and|so|then|now|okay|wait|no|but|just|please|actually|dude|look)[, ]+)*(?:lock|unlock|release|disable|enable|label|sort|filter|merge|print|retry|cache|wait for|save|compare|count|play|start|end|cut|spin|put|leave|keep|zoom|hold|drop|turn|hide|play|give|make|show|stop|take|bring|let|have|mute|fade|switch|use|match|freeze|follow|pull|move|add|set|open|save|try|change|build|fix|remove|send|close|replay|repeat|replace|return|reveal|force|write|allow|time|layer|split|delay|sync|swap|pause|raise|lower|run)\b|^(?:那就|最后|然后|再|直接|现在|就|请|好[，,]?|先|一定要)*(?:把|给|让|换|用|剪|留|别|切|开|加|停|在|改|保留|拉|放|显示|配|静音|关|删|拿|回到)/
  const effect=/\b(?:so (?:that|we|i|it|the|you|they)|in order to|because|to (?:hide|reveal|make|show|force|keep|avoid|stop|save|let|trick|prevent|earn|get)|which makes?|that means|otherwise|instead|every time|whenever|as soon as|if .{3,90},|(?:sounds?|looks?|feels?) (?:exactly )?like|turns? into|now i|ends? up|the more .{1,60}the more)\b|所以|结果|这样|就能|变成|才会|这下|为了|听起来像|否则|要不然|反而|每次|越.{1,12}越/
  const turn=/\b(?:but|except|instead|only to|turns? out|actually|until i|then i|now i|this time|the other|the next|wrong|realize|unless|otherwise|backfires?|on purpose|lose|lost|busted|rather|reveal|only then|mistook|thought|trick\w*)\b|原来|反而|却|结果|以为|才发现|这次|不然|偏偏|揭晓|故意|才知道/
  const distinct=(a,b)=>a.text!==b.text && (a.tags.size!==b.tags.size || [...a.tags].some(x=>!b.tags.has(x)))
  const goal=/\b(?:give me a reason to|let me decide|make me (?:want|choose)|so (?:i|you|the player|we) (?:can|have to|choose)|i (?:have to|can either|decide)|at the cost of)\b|让我(?:想|决定|选择)|我就得|不得不|给我一个.{1,14}理由/
  const transform=/\b(?:becomes?|turns? into|symboli[sz]\w*|represents?|embod\w*)\b|成为|化作|象征|代表/
  const filler=/^(?:(?:yo|so|right|dude|guys|listen|look|okay|wait|hold on|no|yes|literally|what do you mean|i mean|like|bro|well|chat|eh|uh+|um+|come on|brr+|vroom+|tk|ha|huh|br+a+|drr+|哒|咔|here['’]s what i want|哥们|等等|好|你看|哎)[\s,，…—]*)+$/
  const subject=/\b(?:picture|here is|here['’]s|say |imagine|we see|i['’]m|there['’]s|someone|the player|a player|in the|on the|next to|at a)\b|比如|假设|想象|我在|要是/
  const tag=/^(?:(?:yeah|alright|fine|man|all right|okay|ok|yes|please|now|dude|bro|come on|go ahead|that['’]s (?:all|it)|you got (?:that|it)|go|just|do (?:it|that|this)|get it done|make it happen|let['’]s go|go for it|understood|got it|sounds good|明白了吗|就这样(?:吧|了)?|就这么办|好|行|开始吧|开干|动手吧|给我做|照做|做吧|懂了没|懂吗|可以了|去做吧)[,，\s—…]*)+$/
  const questionLead=/^(?:.*\b(?:know|guess|hear) (?:what|how) |(?:okay|wait|so|look)[, ]+)?(?:what )?i (?:want|wanna|need)(?: to)?(?: do| make| build| say)?$|(?:知道|猜猜)我想(?:要|干啥|做什么|干什么)$/
  const interlude=/^(?:i (?:think i )?got it|you know what|(?:oh|okay|well|here|right|yes|no|wow|now|but|and|so|yo|guys|dude|bro|look|two seconds|give me (?:a|one|two) seconds?|you know|i mean|i go|let me talk|like|let me finish|wait|hold on|listen|what do you mean|what|exactly|this part|there|literally|uh+|um+|啊|哦|哎|兄弟|那个|这儿|你看|就是|对对|等会|等等|别急|我跟你说|让我说完|我懂了|我知道了)[\s,，…—-]*)+$/
  function sentences(lines,request){
    const all=[]
    for(const {index,text} of lines){
      for(const piece of text.split(/[.!?。？！\n]+/u)){
        const original=piece.trim(),s=original.toLowerCase()
        if(s && !filler.test(s) && !interlude.test(s) && !questionLead.test(s))
          all.push({text:s,original,index})
      }
    }
    // A host often asks a rhetorical question immediately before the brief.
    const lead=all.slice(0,4).filter(x=>x.index===all[0].index && request.test(x.text))
    const at=all.indexOf(lead.find(x=>!/\b(?:what|how|why) (?:i |we )?(?:really |exactly )?(?:want|need|wanna)(?: to)?$/.test(x.text))||lead[0])
    return {opening:all[at],start:all[at]?.text||'',later:all.slice(at+1)}
  }
  const changeAt=/\b(?:as (?:the|a|my|your|it)|once|on (?:that|each|every|the (?:next|last|first|final|second|third)) \w+|at (?:that|each|every) \w+|straight after|the instant|on cue|in time with)\b|一.{1,6}就|刚.{1,7}就|等到|随[着即]|跟着|踩着|那一刻|一响|时[，,]|这一拍/
  const placement=/\b(?:on|off|over|inside|outside|between|around|behind|along|towards?|below|above|into|against|across|beneath|from|over|past) (?:a|an|the|my|their|your|our|his|her|its) [a-z]{3,}|(?:left|right) (?:side|edge|corner)|(?:pale|dim|bright|deep|faint|harsh|thin|low|high|soft|sharp|loud) (?:\w+ )?(?:light|hum|ring|noise|beat|voice|tone|shade|buzz|rattle|glow)\b|从.{1,9}(?:里|边|上|下|方)|在.{1,9}(?:里|边|上|下|方)|贴着|微弱|刺耳|低沉|清脆/
  const replace=/\b(?:swap|replace|rewrite|call it|name it|change|say|write|label|describe)\b.{0,80}\b(?:instead of|with|to|rather than|as|instead)\b|(?:把|改用|换成|从).{1,25}(?:换成|改成|变成|改叫)|别写.{1,30}写/
  const use=/\b(?:cut|trim|delete|remove|replay|freeze|jump|pan|zoom|switch|turn|let|make|mute|show|play|add|match|leave|bring|restart|replace|keep|put|use|give|save|move|send|open|close|stop|start|set|lower|raise|push|drop|fade|flash|change|lock|charge|trigger|delay|hide|reduce|double|allow|swap|count|return|print|hold|swing|reveal|follow|copy|shift|mix|slide|force|hide|sync|cutting|skip|end|reward)\b/
  const realVerb=/\b(?:what if|how about|let['’]s|can (?:we|you)|could (?:we|you)|i (?:want|need|wanna|wish)|i['’]d like|it should|should (?:be|have)|make me|give me|use .{1,50} (?:as|for)|turn .{1,50} into)\b|要不|能不能|要让|希望|我想|我需要|改成|换成|剪成|把.{1,30}(?:当|变成)|用.{1,20}(?:当|做|来)/
  const pointer=/\b(?:that (?:same|very|little|one|moment|bit|part|move|thing|noise|sound|word|color)|it (?:back|again|there|off|on|out|into|to|for|as)|this time|there it|instead|which|them back|then i|so i|that['’]s why|right there|now i|because of (?:this|that)|that way)\b|^(?:it |that |so |now |this |then |它|这个|这次|这样|这一|那[就一下]|再|然后|改成|接着|结果)|把它|拿它|用它|那一|才发现|于是/
  const shiftAction=/\b(?:pick|take|grab|brush|catch|lift|pull|reach|turn|hide|wrap|eat|put|go|come|get|move|push|pass|pull|step|swap|turn|drag|follow|open|cover|hit|lock|reverse|jump|run|stop|drop|carry|roll|miss|find|fall|cut|charge|lose|pay|return|show|hold|try|forget|fail|touch|release|leave|throw|trip|use|buy|break|call|keep|switch)\b|换|伸手|捡|收回|挑|拿|把它|抓|开关|掉|我又|我就|改成|才会|只好/
  const returnTo=/\b(?:end (?:on|with|at)|finish (?:on|with)|cut back|back to|bring .{1,28} back|second|last|again|the same|that same|switch back|returns?|start over|another|this time)\b|最后|结尾|回到|切回|第二|再次|再来|又一次|照旧/
  const neg=/\b(?:not|never|no|won['’]t|don['’]t|without|stop|remove|off|out|hide|block|miss|fail|hate|cannot|can['’]t|avoid)\b|不要|不能|丢|去掉|关掉|讨厌|剪掉|别|藏|不想/
  const affirm=/\b(?:back|need|want|keep|bring|include|use|allow|let|love|show|on purpose|on again|again|save|instead)\b|换成|偏要|还给|放回|想要|打开|需要|当成|爱上|喜欢|留/
  function directive(s){
    if(tag.test(s) || /^(?:give me (?:a )?(?:\w+ )?(?:second|minute|break)|let me (?:finish|talk)|just wait|i want to know|i (?:need|want) (?:a |my )?(?:refund|points?|money)(?: |$))/.test(s))return false
    // Search subordinate imperatives, too. The condition usually comes first.
    return direct.test(s) || realVerb.test(s) || (proposal.test(s) && !/^(?:if|whenever|如果)/.test(s)) ||
      s.split(/[,，;；—:：…]+/).slice(1).some(clause=>direct.test(clause.trim())) ||
      /\b(?:when|whenever|once|as soon as)\b.{1,72}\b(?:then|please|just) \w+/.test(s)&&use.test(s) ||
      /(?:时|那一下|一刻|就|之后|后|时候)(?:再|立刻|直接)?(?:把|让|切|停|给|关|亮|换|剪|放|加|开|跳|播|删)/.test(s)
  }
  function describe(row,base){
    const s=row.text,tags=stems(s)
    const novel=[...tags].some(x=>!base.has(x))
    const visual=image.test(s),sound=audio.test(s)||obs.sonic.test(s),physical=motion.test(s)||obs.active.test(s)
    const actor=participant.test(s),seen=experience.test(s)||/\b(?:i|we|you|they) (?:can['’]t|cannot|couldn['’]t|suddenly|finally) (?:see|hear|feel|read|tell|ignore|forget|look|un\w+)\b|(?:我|你|观众).{0,7}(?:看不|听不|分不清|忘不了|忽然|才看)/.test(s)
    const spaceCue=space.test(s)||placement.test(s)
    const tick=time.test(s)||changeAt.test(s)||sound&&/\bon (?:the|a|that)\b/.test(s)||
      /\b(?:on|at) (?:the|that) (?:\w+ ){0,2}(?:fade|pause|blur|flash|impact|turn|bounce|drop|stop|jump|start|end)\b/.test(s)
    const shift=change.test(s.replace(/\binstead\b/g,''))||obs.outcome.test(s)||
      /\b(?:glows?|blink(?:s|ing)?|bursts?|locks?|unlocks?|slides?|resets?|clears?|flickers?|explodes?|flashes|turns [a-z]+|falls?|fills?|triples?|rolls?|spins?|drops?|appears?)\b|锁住|变色|亮了|发光/.test(s)
    const aim=effect.test(s)&&!/^if .{1,70}, (?:look|watch)\b/.test(s)
    const choice=goal.test(s),wording=replace.test(s)
    const contact=physical||visual||sound||wording
    const action=directive(s),meaningful=tags.size>0||choice||action&&tick&&contact
    const concrete=meaningful&&(novel||contact||shift||choice||aim||wording)
    const ask=action && concrete
    const result=shift||choice||aim&&contact||/^(?:so |then |this time |结果|然后|才|于是)/.test(s)&&physical
    const contrast=obs.revises(s)||choice||turn.test(s)&&(shift||seen||choice||aim&&contact)
    const metaphor=transform.test(s)&&!shift&&!wording
    const observable=concrete && contact && !metaphor && (actor&&physical || spaceCue || shift || tick&&action || seen || wording ||
      obs.sonic.test(s)&&/\b(?:on|after|before|when|then|hear|makes?|high|low|sharp|soft|slow|deep|loud)\b|听见|响起|一声|发出/.test(s) ||
      /\b(?:rattles|glints|whirs|flashes|hums|rings|glows|ticks|spins|swings|crackles)\b|闪过|滴答|发出|传来/.test(s))
    const timed=concrete && tick && !metaphor && (ask||shift) && (contact||use.test(s))
    const placed=observable&&(spaceCue||tick||actor||visual&&sound)
    const useful=ask&&!/^(?:(?:so|then|well),? )?i (?:want|need) (?:a )?[\w-]+$/.test(s)
    return {...row,tags,novel,visual,sound,physical,actor,seen,tick,spaceCue,shift,purpose:aim,choice,contact,
      concrete,observable,placed,timed,ask:useful,twist:contrast,outcome:result,metaphor,wording,
      setup:concrete&&(observable||novel&&(subject.test(s)&&tags.size>=2&&contact||physical||shift||purposeful(s))),
      substantial:concrete&&(observable||ask||shift||choice||physical&&actor||aim&&seen||obs.revises(s))}
  }
  function purposeful(s){return /\b(?:if|whenever|unless|suppose|imagine)\b|要是|假设|当|如果|一旦/.test(s)}
  // Look back only within the current thread. Shared action words on their
  // own are weak evidence. A pronoun can bridge one concrete step, not a page.
  function relates(a,b){
    if(!a||!b||!distinct(a,b))return false
    return !!shared(a,b) || b.pos===a.pos+1 && (b.choice||pointer.test(b.text)||/\b(?:with it|of it|it back|it off|it again)\b|把它|就能|它就/.test(b.text))
  }
  const cap=(v,n)=>Math.min(v,n)
  const changed=(a,b)=>!!a&&!!b&&(
    obs.revises(b.text) ||
    (neg.test(a.text)&&affirm.test(b.text)||affirm.test(a.text)&&neg.test(b.text))&&
       (obs.pivot.test(b.text)||returnTo.test(b.text))||
    b.choice||b.twist&&/\b(?:realiz\w*|discover\w*|was wrong|mistook|mistake|thought|on purpose|instead i|i decide|now i (?:need|want|have to|choose))\b|以为|才发现|我偏要|我改|我决定/.test(b.text))
  function trace(beats,onTopic){
    // Candidate paths must stay in order. A bare conditional, a competing
    // subject, or simply repeating the proposal cannot complete a path.
    const first=beats.find(b=>b.setup)
    let best={sum:0,setup:first,use:null,result:null,turn:null,values:[first?20:0,0,0,0]}
    for(const [n,step] of beats.entries()){
      if(!step.ask||step.metaphor)continue
      const before=beats.slice(Math.max(n-7,0),n)
      const anchored=before.findLast(b=>b.setup && distinct(b,step)&&shared(b,step))||
        before.findLast(b=>b.setup && relates(b,step))
      const joint=(!before.length||!!anchored)&&step.setup&&(step.timed||step.choice||step.purpose||step.shift)&&
        (step.tags.size>=2||step.choice) && (step.physical||step.contact||step.purpose)
      const setup=anchored||before.find(b=>b.setup)||joint&&step||first&&first.pos<step.pos&&first
      const connected=!!(anchored||joint||setup&&step.choice)
      const linked=!!(setup && connected && onTopic) // A bare verb cannot anchor a second topic.
      const u=connected&&setup?30:setup?15:0
      const usePoints=onTopic?u:cap(u,10)
      const localResult=step.outcome&& !step.metaphor && (step.purpose||step.timed||step.choice||step.shift&&step.attached)
      let result=localResult?step:null,turn=null
      if(linked){
        for(const b of beats.slice(n+1,n+7)){
          if(!distinct(step,b) || b.metaphor || !(relates(step,b)||relates(setup,b)))continue
          const enact=shiftAction.test(b.text)&&b.actor&&b.physical&&b.attached&&!/\b(?:try|want|need|attempt) to\b|尝试|试图/.test(b.text)&&
            /\b(?:i|we|you|they|he|she|it|the player) (?:just |can |now |then |finally )?\w+\b|(?:我|我们|玩家|你|然后|这下).{0,8}(?:转|捡|开|放|拿|抬|扔|抓|收|丢|停)/.test(b.text)
          const tiedToAction=!!shared(step,b)||b.pos===step.pos+1&&pointer.test(b.text)||b.choice
          // A second command supplies a consequence only if it expresses
          // the effect independently of that command.
          if(tiedToAction && (!b.ask||b.choice||b.seen&&(b.purpose||b.timed)||b.ask&&b.shift&&/\bso (?:the|it|you|i|we)\b|就能|于是|使得|这样/.test(b.text)) &&
            (b.outcome||b.timed||b.choice||b.seen&&b.purpose||enact)){result=b;break}
        }
        if(result){
          for(const b of beats.slice(result.pos+1,result.pos+6)){
            if(!distinct(result,b)||b.metaphor)continue
            const reframe=b.pos===result.pos+1 && obs.revises(b.text)&&
              /^(?:see[, ]|turns out|so i |now i |this time |i (?:was wrong|lied|actually)|原来|才发现|结果|这下)/.test(b.text)
            const link=relates(result,b)||relates(step,b)||relates(setup,b)||reframe
            const newDecision=b.choice || b.ask&&b.timed&&returnTo.test(b.text)&&b.twist&&obs.pivot.test(b.text)
            if(link && (changed(result,b)||changed(step,b)||newDecision)){turn=b;break}
          }
        }
      }
      const outcome=!onTopic?0:result && result!==step?30:result&&connected?15:0
      const twist=turn ? (result!==step?20:10) : 0
      const values=[setup?20:0,usePoints,outcome,twist]
      const sum=values.reduce((a,b)=>a+b,0)
      if(sum>best.sum)best={sum,setup,use:step,result,turn,values}
    }
    return best
  }
  function assess(later,{brief,broad,opening,leak,onTopic}){
    const base=stems(brief.toLowerCase())
    const beats=[],unique=new Set()
    for(const row of later){
      const key=row.text.replace(/[\s\p{P}]/gu,'')
      if(tag.test(row.text)||unique.has(key))continue
      unique.add(key)
      const b=describe(row,base)
      if(!b.substantial && !b.setup && !b.twist && !b.ask)continue
      b.pos=beats.length
      b.attached=beats.slice(-3).some(a=>relates(a,b))
      beats.push(b)
    }
    const chain=trace(beats,onTopic)
    const [detailPoints,usePoints,resultPoints,turnPoints]=chain.values
    // A scene can cover adjacent sentences. Find the strongest connected
    // example, without stitching together unrelated lists of sensory words.
    let scene={sum:-1,values:[0,0,0,0]}
    for(const [i,d] of beats.entries()){
      if(!(d.observable || d.novel&&d.contact))continue
      const group=beats.slice(Math.max(0,i-4),i+5).filter(b=>b===d || !!shared(d,b) ||
        (Math.abs(d.pos-b.pos)===1 && (d.pos<b.pos?relates(d,b):relates(b,d))))
      // Spatial staging and time are different things. "On the next
      // beat" is timing; to earn composition, add location or connect
      // two senses. Mere possession ("my bike") is not a reaction.
      const spatial=b=>space.test(b.text)||/\b(?:at the edge|on (?:my|our|their|his|her) (?!way|own|first|last)|between|towards?|from .{1,38} to |past the|outside|bottom|to the (?:left|right)|near the)|落在|前面|底下|旁边|边缘|之间|屋里|镜头外|脚下|身上/.test(b.text)
      const combined=b=>b.sound&&(b.visual||b.physical||b.ask&&b.tick)
      const composed=group.find(b=>b.observable&&combined(b))||group.find(b=>b.observable&&spatial(b))||
        group.find(b=>b.observable&&b.wording&&b.tick)||
        group.find(b=>b!==d&&b.observable&&d.observable&&shared(d,b)&&((d.physical||d.visual)&&b.sound||d.sound&&(b.visual||b.physical)))
      const transition=group.find(b=>b.timed&&(b.shift||b.ask&&(b.sound||b.physical&&b.spaceCue||b.wording)))||
        group.find(b=>b.timed||b.observable&&b.shift&&b.attached||b.wording)
      const perceives=b=>b.seen&&!/^(?:see[, ]|look[, ]|i think i (?:got|can))/.test(b.text)
      const responds=b=>/\b(?:i|we|you|they|she|he|player|viewer|audience)\b|我|你|观众|司机|玩家/.test(b.text)
      const directExperience=b=>perceives(b)&&(b.tick||b.purpose||b.shift||b.twist||b.attached&&b.seen) &&
        (b.observable||b.attached&&b.tags.size&&/\b(?:can['’]t|cannot|surprised|realiz\w+|notice\w*|mistook|thought)\b|没想到|才发现|以为|听不|看不/.test(b.text))
      const viewpoint=group.find(directExperience)||
        group.find(b=>b.observable&&responds(b)&&b.physical&&b.shift&&!b.ask&&b.attached)||
        group.find(b=>b.observable&&(perceives(b)||responds(b)&&b.physical&&!b.ask))
      const sense=detail=>{
        if(!detail.observable)return 10
        if(detail.wording||detail.sound||detail.physical||detail.shift||detail.spaceCue)return 25
        return 15
      }
      const timedChange=transition?.timed&&(transition.shift||transition.ask&&
        (transition.sound||transition.physical&&transition.spaceCue||transition.wording))
      const values=[sense(d),composed?25:d.placed?(d.spaceCue||d.timed?15:10):0,
        timedChange?25:transition?.timed?18:transition?12:0,
        viewpoint?(directExperience(viewpoint)?25:viewpoint.shift&&responds(viewpoint)&&viewpoint.attached?15:8):0]
      const sum=values.reduce((a,b)=>a+b,0)
      if(sum>scene.sum)scene={sum,values,detail:d,composed,transition,viewpoint}
    }
    const {detail,composed,transition,viewpoint}=scene
    const progress=beats.filter(b=>b.substantial||b.setup)
    const first=beats.find(b=>b.setup)
    const links=progress.slice(1).filter(b=>b.attached)
    const continuity=progress.length>1?links.length/(progress.length-1):0
    // Skip short, non-substantive verbal tails only. A later real request
    // or cancellation must supersede an earlier closing instruction.
    const terminal=later.filter(b=>!(tag.test(b.text)||interlude.test(b.text))).at(-1)
    const last=beats.findLast(b=>b.original===terminal?.original && b.index===terminal.index)
    const callback=last && beats.slice(0,last.pos).find(b=>shared(last,b)&&distinct(last,b))
    const mainLink=last && [chain.setup,chain.use,chain.result].some(b=>b&&b.pos<last.pos&&shared(last,b))
    const constraint=last&&(last.timed||last.choice||last.outcome&&(last.tick||last.purpose||last.shift)||
      /\b(?:by|until|using|on|without|after|before|with|to the|into|at|from)\b|在|时候|之前|以后|一响|最后|用.{1,8}来/.test(last.text))
    const concreteClose=last?.ask && last.concrete && !last.metaphor && constraint
    const connects=last&&(callback||last.attached)&&progress.length>1
    const tied=mainLink||!chain.use||chain.use===last||last?.choice
    const close=concreteClose?  (connects?(tied?30:20):15):last?.ask&&connects?10:0
    const directive=chain.use
    const ordered=first&&directive&&first.pos<=directive.pos
    const advance=!onTopic?0:ordered&&usePoints===30?(resultPoints===30||concreteClose&&last!==directive?30:20):ordered?15:first?10:0
    function item(label,max,points,beat,need){
      const line=beat?.original||''
      return {label,points,max,paragraph:beat?beat.index+1:null,quote:line.length>140?line.slice(0,139)+'…':line,tip:points<max?need:''}
    }
    const idea=[
      item('新细节',20,detailPoints,chain.setup,'给原始请求补一个可经历的细节'),
      item('细节引出用法',30,usePoints,chain.use,'用这个具体事物触发下一步操作'),
      item('用法带来后果',30,resultPoints,chain.result,'让人看到执行之后的变化'),
      item('后果引发新选择或反转',20,turnPoints,chain.turn,'让刚才的结果改变下一步或抖出包袱')
    ]
    const frame=[
      item('可感知的细节',25,scene.values[0],detail,'用具体的动作或用词表现外观、声音或手感'),
      item('位置或感官配合',25,scene.values[1],composed||detail,'交代空间关系或声音与动作的配合'),
      item('变化的时点与结果',25,scene.values[2],transition,'说明触发时点和发生的变化'),
      item('人实际感受到的变化',25,scene.values[3],viewpoint,'让人听到、误会或发现某件事')
    ]
    const flow=[
      item('先说整体要求',20,broad?20:0,opening,'先提出完整的大意'),
      item('细节推进到决定',30,advance,directive||first,'让具体观察带出下一步要求'),
      item('前后句衔接',20,Math.round(20*continuity),links[0],'保留主线，明确新话题和前文的联系'),
      item('结尾回扣并可执行',30,close,last||terminal,'收尾给出和前文相关的动作、条件或结果')
    ]
    function summary(items,limit=100){
      const points=items.reduce((s,x)=>s+x.points,0)
      return {ratio:Math.min(limit,points)/100,checks:items,
        evidence:items.map(x=>x.label+' '+x.points+'/'+x.max+(x.paragraph?'（第 '+x.paragraph+' 段）':'')).join(' · ')+(points>limit?' · 复述写作指令，封顶 '+limit:''),
        tip:items.filter(x=>x.tip).sort((a,b)=>(b.max-b.points)-(a.max-a.points))[0]?.tip||''}
    }
    return {idea:summary(idea),frame:summary(frame),flow:summary(flow,leak?45:100)}
  }
  return {sentences,assess,stems}
})()
if(typeof module!=='undefined')module.exports=Development
