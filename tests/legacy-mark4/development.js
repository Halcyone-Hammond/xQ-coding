// Mark 3. Trace proposals in sentence order after attribution. Scores describe
// observable evidence, not a claim to understand originality or humour.
const Development=(()=>{
  const ignored=new Set(('this that these those where when what then here there with some would could should just your its our their they into once from every after before only again until through same like have need want wanna gonna make making give movie film trip take show cut first start stop tell ready another something everything really wait right look know listen guys chat dude okay hold think whole thing feel little more still about bring keep camera video image shot sound audio lights light scene frame music should player user time finally actually change next another game really people work gonna like').split(' '))
  function stems(text){
    const out=new Set()
    for(const token of text.match(/[a-z]{4,}|[\u3400-\u9fff]{2,}/gu)||[]){
      if(/^[a-z]/.test(token)){
        const stem=token.replace(/(.)\1(?:ing|ed)$/,'$1').replace(/(?:ing|ed|s)$/,'')
        if(stem.length>=3 && !ignored.has(token) && !ignored.has(stem))out.add(stem)
      }else{
        for(let i=0;i<token.length-1;i++){
          const pair=token.slice(i,i+2)
          if(!/^(?:我想|这个|那个|镜头|画面|声音|然后|电影|怎么|如果|最后|我们|看到|听到|一个|就是|还是|不要|游戏|时候|可以|这样|给我|弹幕|一下)$/.test(pair))out.add(pair)
        }
      }
    }
    return out
  }
  const shared=(a,b)=>{if(a&&b)for(const k of a.tags)if(b.tags.has(k))return k;return ''}
  const image=/\b(?:shots?|lens|glints?|glow\w*|shadows?|neon|flashes|flashing|reflections?|blurs?|shaky|colou?rs?|flicker\w*|close[- ]up|light[s]?|dark|bright|black|screen|see|watch|visible|zoom\w*|frames?|camera|pov|red|green|blue)\b|镜头|画面|影子|闪|灯|倒影|看到|看见|颜色|特写|模糊|亮|黑/
  const audio=/\b(?:hear|silence|silent|sound\w*|audio|whir\w*|hiss\w*|rattle\w*|clicks?|music|quiet|noise|footsteps?|bells?|ding|voice|hum(?:s|med|ming)?|echo\w*|rhythm|beats?|tick(?:s|ed|ing)?|scream\w*|loud\w*|mute\w*|crackl\w*)\b|声|听|静|响|节拍|回音|回响|音乐|吵|咔|哒/
  const motion=/\b(?:shak\w*|spins?|spinning|roll\w*|slides?|swing\w*|driv\w*|turn\w*|sprint\w*|pull\w*|push\w*|drop\w*|hit(?:s|ting)?|bumps?|rotat\w*|touch\w*|jumps?|walk\w*|run(?:s|ning)?|tap\w*|chase\w*|fall\w*|crash\w*|mov(?:e[sd]?|ing)|press\w*|throw\w*|releas\w*|slows?|speed\w*|bounc\w*|closes?|trembl\w*)\b|撞|滚|旋转|转动|摔|落下|走|跑|跳|追|滑|冲|抬|甩|推|拉|按|松手|关门|晃|抖/
  const change=/\b(?:to silence|go(?:es)? (?:out|quiet|silent|dark|black|up|down)|lights? up|reveal\w*|turns? (?:green|red|black|into)|fades?|cut (?:to|back|off|away)|to (?:silence|black)|goes quiet|pull (?:out|back)|freeze\w*|mut(?:e|ed)|stop(?:s|ped|ping)?|slow\w*|lowers?|break\w*|appear\w*|disappear\w*|changes?|drops?|costs?|pays?|los(?:e|es|t)|lost|gains?|earns?|reward\w*|busted|unlocks?|vanish\w*|instead|opens?|closes?|switch\w*|doubles?|halves|comes? back|run[s]? out|stay[s]? (?:on|off|still))\b|静音|静下来|没声|突然停|变[得成黑暗亮]|熄灭|消失|出现|露出|切[到回]|响起|停下|拉远|定格|下降|掉[了价]|扣[钱分]|涨|解锁|翻倍|关上|打开|改成|换成|从.{1,20}变/
  const time=/\b(?:when|whenever|while|before|after|until|at the (?:moment|end|start)|every time|the second|as soon as|right (?:as|on)|just as|on (?:each|every|the (?:last|first|second|next)))\b|一旦|每[次当]|当我|之后|之前|一边|瞬间|那一下|的同时|的时候|刚.{1,12}就|一.{1,8}就|直到/
  const space=/\b(?:behind|in front of|under|through|beside|against|next to|across|off[- ]screen|side by side|out of frame|overhead|in the background|close[- ]up|slow motion|far away|from above|inside|in the distance)\b|身后|头顶|背后|旁边|底下|对面|远处|画外|俯拍|特写|慢动作|拉近|拉远|远景|近景/
  const participant=/\b(?:i|we|you|my|viewer|audience|passenger|player|driver|they|she|he)\b|[我你他她]|观众|乘客|玩家|司机/
  const experience=/\b(?:i|you|we|they|viewer|audience|driver|player|passenger|he|she) (?:can |should |still |finally |only |actually |would |will |can['’]t |don['’]t |get to )?(?:see|hear|feel|notic\w*|reali[sz]\w*|recogniz\w*|wonder\w*|expect\w*|thought|mistake|find out|miss\w*|laugh\w*|flinch\w*|think|wait\w*|look\w*|decide\w*)\b|(?:我|你|他|她|司机|观众|乘客|玩家).{0,9}(?:以为|意识到|发现|听|看|愣|笑|感到|才懂|吓|反应)/
  const proposal=/\b(?:what if|how about|can (?:i|we|you)|could (?:we|i|you)|why don['’]t|let (?:me|us|the|it)|let['’]s|use .{1,32} (?:as|for)|turn .{1,32} into|what about|instead of|i (?:want|wanna|need)|give me|every time|imagine|suppose|if i|whenever|that means)\b|要不|如果|不如|我想|我要|能不能|可不可以|假如|每[当次]|让[我你]|用.{1,14}当/
  const direct=/^(?:(?:and|so|then|now|okay|wait|no|but|just|please|actually|dude|look)[, ]+)*(?:start|end|cut|spin|put|leave|keep|zoom|hold|drop|turn|hide|play|give|make|show|stop|take|bring|let|have|mute|fade|switch|use|match|freeze|follow|pull|move|add|set|open|save|try|change|build|fix|remove|send|close|replay|repeat|replace|return|reveal|force|write|allow|time|layer|split|delay|sync|swap|pause|raise|lower|run)\b|^(?:那就|最后|然后|再|直接|现在|就|请|好[，,]?|先|一定要)*(?:把|给|让|换|用|剪|留|别|切|开|加|停|在|改|保留|拉|放|显示|配|静音|关|删|拿|回到)/
  const effect=/\b(?:so (?:that|we|i|it|the|you|they)|in order to|because|to (?:hide|reveal|make|show|force|keep|avoid|stop|save|let|trick|prevent|earn|get)|which makes?|that means|otherwise|instead|every time|whenever|as soon as|if .{3,90},|(?:sounds?|looks?|feels?) (?:exactly )?like|turns? into|now i|ends? up|the more .{1,60}the more)\b|所以|结果|这样|就能|变成|才会|这下|为了|听起来像|否则|要不然|反而|每次|越.{1,12}越/
  const turn=/\b(?:but|except|instead|only to|turns? out|actually|until i|then i|now i|this time|the other|the next|wrong|realize|unless|otherwise|backfires?|on purpose|lose|lost|busted|rather|reveal|only then|mistook|thought|trick\w*)\b|原来|反而|却|结果|以为|才发现|这次|不然|偏偏|揭晓|故意|才知道/
  const distinct=(a,b)=>a.text!==b.text && (a.tags.size!==b.tags.size || [...a.tags].some(x=>!b.tags.has(x)))
  const goal=/\b(?:give me a reason to|let me decide|make me (?:want|choose)|so (?:i|you|the player|we) (?:can|have to|choose)|i (?:have to|can either|decide)|at the cost of)\b|让我(?:想|决定|选择)|我就得|不得不|给我一个.{1,14}理由/
  const transform=/\b(?:becomes?|turns? into|symboli[sz]\w*|represents?|embod\w*)\b|成为|化作|象征|代表/
  const filler=/^(?:(?:yo|so|right|dude|guys|listen|look|okay|wait|hold on|no|yes|literally|what do you mean|i mean|like|bro|well|chat|eh|uh+|um+|come on|brr+|vroom+|tk|ha|huh|br+a+|drr+|哒|咔|here['’]s what i want|哥们|等等|好|你看|哎)[\s,，…—]*)+$/
  const subject=/\b(?:picture|here is|here['’]s|say |imagine|we see|i['’]m|there['’]s|someone|the player|a player|in the|on the|next to|at a)\b|比如|假设|想象|我在|要是/
  function sentences(lines,request){
    const all=[]
    for(const {index,text} of lines){
      for(const piece of text.split(/[.!?。？！\n]+/u)){
        const original=piece.trim(),s=original.toLowerCase()
        if(s && !filler.test(s))all.push({text:s,original,index})
      }
    }
    // A late "I wish" may be a payoff. Do not throw away its entire setup.
    const at=all.slice(0,3).findIndex(x=>x.index===all[0].index && request.test(x.text))
    return {opening:all[at],start:all[at]?.text||'',later:all.slice(at+1)}
  }
  function describe(row,base){
    const s=row.text
    const tags=stems(s),visual=image.test(s),sound=audio.test(s),physical=motion.test(s)
    const novel=[...tags].some(x=>!base.has(x))
    const tick=time.test(s),spaceCue=space.test(s),actor=participant.test(s),seen=experience.test(s)
    const ask=direct.test(s)||proposal.test(s),shift=change.test(s),purpose=effect.test(s)
    const contact=physical||visual||sound
    // A timing word must bind a specific intervention. A figure of speech
    // can refer back to a detail without saying what should happen to it.
    const observable=novel && contact && (physical||spaceCue||shift||seen||/\b(?:glint\w*|rattl\w*|whir\w*|flashes|hums?|rings?|glow\w*|tick(?:s|ed|ing)?)\b|发亮|闪过|响起|滴答|哒哒/.test(s))
    const placed=observable && (spaceCue||tick||actor||visual&&sound)
    const outcome=novel && (shift||seen||goal.test(s)||purpose && contact)
    const timed=observable && tick && (ask||shift) && (!transform.test(s)||shift)
    const choice=goal.test(s)&&novel
    const concrete=novel && (contact||shift||purpose||choice||tags.size>=2)
    return {...row,tags,novel,ask:ask&&concrete,shift,purpose,contact,observable,placed,outcome,timed,choice,
      setup:observable||novel&&(subject.test(s)||physical||shift),seen,actor,tick,spaceCue,physical,visual,sound,
      concrete,twist:turn.test(s)&&outcome,metaphor:transform.test(s)&&!shift}
  }
  function assess(later,{brief,broad,opening,leak,onTopic}){
    const base=stems(brief.toLowerCase())
    const beats=[]
    const unique=new Set()
    for(const row of later){
      const key=row.text.replace(/[\s\p{P}]/gu,'')
      if(unique.has(key))continue
      unique.add(key)
      const beat=describe(row,base)
      const prev=beats.at(-1)
      beat.anchor=shared(beat,prev)||shared(beat,beats.at(-2))
      beat.attached=!!beat.anchor||!!(prev && prev.concrete && beat.concrete &&
        (beat.choice||/^(?:that['’]s why|so (?:now|i|we)|because of (?:it|that)|from there|the same|that (?:sound|motion|moment)|所以|这一下|那一声|接着|刚才那)/.test(beat.text)))
      beats.push(beat)
    }
    const first=beats.find(b=>b.setup)
    const candidate=beats.find(b=>b.ask && (b.attached||b.outcome||b.purpose)) || beats.find(b=>b.ask)
    const pivot=beats.indexOf(candidate)
    const after=pivot<0?[]:beats.slice(pivot+1)
    // A sensory comparison alone describes an object, not the consequence
    // of the proposed intervention. Require a change or an actual decision.
    const built=after.find(b=>b.attached && (b.shift||b.timed||b.choice||b.seen&&b.purpose) &&
      (shared(b,candidate)||b.choice||b.ask&&b.timed) && !b.metaphor && distinct(b,candidate))
    const unbroken=candidate && (candidate.attached || candidate===first && candidate.outcome && (candidate.tick||candidate.purpose))
    const further=built && after.slice(after.indexOf(built)+1).find(b=>b.attached &&
      (shared(b,built)||shared(b,candidate)||b.choice) && (b.twist||b.choice) && distinct(b,built))
    const detail=beats.find(b=>b.placed)||beats.find(b=>b.observable)||beats.find(b=>b.contact&&b.novel)
    const composed=beats.find(b=>b.observable && (b.spaceCue||b.timed||b.physical&&b.sound||b.visual&&b.sound))
    const transition=beats.find(b=>b.timed && b.shift) || beats.find(b=>b.timed||b.observable&&b.shift&&b.attached)
    const viewpoint=beats.find(b=>b.seen && b.observable && (b.tick||b.purpose||b.shift||b.twist))||
      beats.find(b=>b.seen && b.observable || b.actor && b.physical && b.observable)
    const last=beats.at(-1)
    const callback=last && beats.slice(0,-1).find(b=>shared(last,b)&&distinct(last,b))
    const finalDecision=last?.ask && last.concrete && !last.metaphor && (last.timed || last.choice || last.outcome && (last.tick||last.purpose||last.shift))
    const connects=last && (callback||last.attached) && (beats.length>1)
    const sceneAt=beats.indexOf(first)
    const directive=sceneAt<0?null:beats.slice(sceneAt).find(b=>b.ask && (b!==first || b.outcome))
    const ordered=!!directive
    const progress=beats.filter(b=>b.concrete)
    const links=progress.slice(1).filter(b=>b.attached).length
    const continuity=progress.length>1?links/(progress.length-1):0
    function item(label,max,points,beat,need){
      const line=beat?.original||''
      return {label,points,max,paragraph:beat?beat.index+1:null,
        quote:line.length>140?line.slice(0,139)+'…':line,tip:points<max?need:''}
    }
    // Grade each axis on its own. The text, never a requested I/C/E value,
    // supplies the evidence. A mismatched medium cannot earn application credit.
    const idea=[
      item('新细节',20,first?20:0,first,'给原始请求补一个可经历的细节'),
      item('细节引出用法',30,unbroken?30:candidate?15:0,candidate,'让前面那个具体东西触发决定'),
      item('用法带来后果',30,onTopic?(built?30:candidate?.outcome?15:0):0,built||candidate,'再试一次，让后果落到具体动作上'),
      item('后果引发新选择或反转',20,onTopic&&further?20:0,further,'让刚才的结果改变下一步或抖出包袱')
    ]
    const frame=[
      item('可感知的细节',25,detail?.observable?25:detail?10:0,detail,'描述物体的声音、动作或外观'),
      item('位置或感官配合',25,composed?25:detail?.placed?10:0,composed||detail,'交代声音与动作或观察位置的关系'),
      item('变化的时点与结果',25,transition?.timed&&transition.shift?25:transition?15:0,transition,'说清在哪一刻发生了什么变化'),
      item('人实际感受到的变化',25,viewpoint?.seen && (viewpoint.tick||viewpoint.purpose||viewpoint.shift||viewpoint.twist)?25:viewpoint?10:0,viewpoint,'让人听到、误会或发现某件事')
    ]
    const flow=[
      item('先说整体要求',20,broad?20:0,opening,'先提出完整的大意'),
      item('细节推进到决定',30,!onTopic?0:ordered?(built||finalDecision&&last!==directive?30:20):first?10:0,directive||first,'让具体观察带出下一步要求'),
      item('前后句衔接',20,Math.round(20*continuity),progress.find(b=>b.attached),'让相邻的实质内容共享对象或有明确因果'),
      item('结尾回扣并可执行',30,finalDecision&&connects?30:last?.ask&&connects?10:finalDecision?15:0,last,'收尾给出能照做的动作、条件或结果')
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
