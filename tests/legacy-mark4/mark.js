// xQc-Mark reads visible text. No HTTP, generation, provider data or DOM.
const XqcMark=(()=>{
  const metric=typeof XqcMetrics==='undefined'?require('../../src/metrics'):XqcMetrics
  const ref=typeof MARK_REFERENCE==='undefined'?require('../../src/mark-reference.json'):MARK_REFERENCE
  const crew=typeof Mobilize==='undefined'?require('../../src/mobilize'):Mobilize
  const clamp=n=>Math.max(0,Math.min(1,n))
  const round=n=>Math.round(n*10)/10
  const percent=n=>round(100*n)+'%'
  const uniq=a=>[...new Set(a)]
  const words=s=>s.toLowerCase().match(/[a-z0-9]+(?:['’][a-z]+)*|\p{Script=Han}/gu)||[]
  const request=/\b(?:make|build|design|create|fix|write|give (?:me|my|us)|let me|i (?:want|need|wish|would like)|i['’]d like|can you|could you|please|should|help me|walk me through|i wanna)\b|我想|我要|我需要|给我|请|做个|做一个|帮我|希望|能不能|让我|修一下|应该/i
  const fresh=/\b(?:you (?:just |already )?(?:built|shipped|delivered|finished)|you['’](?:ve|re) (?:already )?(?:finished|done)|i (?:just |already )?(?:tried|tested|played|installed|ran) (?:your|the|this) (?:game|build|app|demo|version|prototype|output)|(?:the|this|your) (?:latest |new )?(?:build|demo|version|prototype) (?:looks|is|works)|thanks for (?:building|making|fixing)|(?:you|they) just showed me|what (?:you|they|the first one) actually made|the guys who finished)\b|(?:你|你们)(?:刚|已经|都|刚刚)?(?:做好了|做完了|交付了|做出来的|发来的|刚给的)|我(?:刚|已经)?(?:试了|测了|玩了)(?:你|这|刚)|这个版本(?:不错|好|已经)|看过成品|已经干完了/i
  const bot=/\b(?:as an ai|here(?: is|['’]s) (?:your|the) (?:requested |completed |updated )?(?:code|app|game|prompt)|i (?:have |just )?(?:implemented|created|built) .{0,50} for you|i['’]ll (?:build|implement|write) .{0,50} for you)\b|作为(?:一个)?人工智能|我已经为你|下面是(?:你要的|实现)|我来帮你(?:实现|制作)/i
  const act=/\b(?:if|when|suppose|say i|imagine|what if|every time|whenever|once|unless|as soon as|instead|could|would)\b|如果|假如|比如|要是|一旦|当我|假设|每次|换成|想象|万一/
  const consequence=/\b(?:because|so|then|otherwise|instead|but|cost|costs|lose|earn|gain|drop|pay|reward|forces?|risk|until|more|less|before|after|that means|turns? into|makes?)\b|所以|然后|因为|代价|换来|就|才|更|于是|但是|反而|错过|要不然|导致|否则/
  const action=/\b(?:try|go|choose|pick|take|stop|run|drive|turn|walk|sprint|press|open|move|start|tap|hit|drag|jump|play|change|miss|reach|find|read|land|type|hold|enter|touch|close|wait|click|leave|lose|work|arrive|arriving|driving|pulling|chase|cut|shoot|pan|film|record|point|zoom|watch|keep|fade|follow|bring|catch|place|step|walking|moving|recording|shooting)\b|试|走|跑|停|按|点|选|拿|做|错过|打开|关掉|进入|发现|靠近|赶|松开|跳|听|换|看|拍|剪|留/i
  const read=typeof BriefReading==='undefined'?require('../../src/reading'):BriefReading
  const roles=typeof HostReading==='undefined'?require('../../src/host'):HostReading
  const develop=typeof Development==='undefined'?require('./development'):Development
  const {task,delegate,specialist,explain}=typeof DispatchReading==='undefined'?require('../../src/dispatch'):DispatchReading
  const chantsRE=/\b(?:swarm it|zerg it|max cooking|mega swarm)\b|全力冲|火开到最大/ig
  const labels={beat:'停顿长度',sentence:'句长分布',fillers:'口头禅',repetition:'短距复读',adjacent:'紧邻复读',links:'连词',questions:'问句'}
  function score(source,{brief='',fixed='',levels=null}={}){
    const text=String(source||'').replace(/\r\n?/g,'\n').trim()
    const total=crew.units(text)
    if(!total)throw Error('粘贴一段 Prompt，或载入当前成稿。')
    if(text.length>160000)throw Error('单次最多分析 160000 个字符。')
    const parts=text.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)
    const rows=[],flags=[]
    const issue=(label,index,tip)=>flags.push({label,paragraph:index+1,quote:(parts[index]||'').slice(0,145),tip})
    function add(id,label,weight,ratio,evidence,tip){
      rows.push({id,label,weight,score:ratio===null?null:round(100*clamp(ratio)),evidence,tip:ratio!==null&&ratio<.85?tip:''})
    }
    const han=(text.match(/\p{Script=Han}/gu)||[]).length
    const wc=metric.words(text).length
    const english=wc>=30 && han/(wc+han)<.15
    const {mass,lines:content,pitch,jobs,passages,targets,text:host,turns,calls:glances}=roles.analyze(parts)
    const share=mass/total
    const core=host.toLowerCase(),main=core
    const size=crew.units(host)
    const detail=[]
    if(english){
      const actual=metric.profile([text])
      const a=metric.similarity(ref.stream,actual),b=metric.similarity(ref.course,actual)
      for(const [key,label] of Object.entries(labels)){
        const value=actual.metrics[key],stream=ref.stream.metrics[key],course=ref.course.metrics[key]
        detail.push({key,label,value,stream,course,similarity:round((a.parts[key]+b.parts[key])/2)})
      }
      add('cadence','直播语流',25,(a.score+b.score)/200,'直播 '+round(a.score)+'，课程 '+round(b.score)+'。两组等权。','优先看相似度最低的两项，保留自然断句。')
    }else add('cadence','直播语流',25,null,han?'中文或混合稿，跳过英文基线。':'英文不足 30 词，跳过语流统计。')
    const calls=(host.match(/\b(?:yo|listen|wait|okay|look|like|bro|dude|man|hold on|chat|i mean|you know|right|literally|what do you mean)\b|哥们|等下|等等|你看|那个|就是|我说|哎|弹幕|好好/ig)||[]).length
    const echoes=metric.echoes(words(host)).repeated
    const breaks=(host.match(/[—…]+|\b(?:no wait|i mean|hold on|actually|let me|what if)\b|不对|等会|等下|我是说|等等/gi)||[]).length
    const energy=(host.match(/[?!？！]+|\b[A-Z]{3,}\b/g)||[]).length
    const J=levels?.J||7
    const channel=J>=9?3:J>=7?2:1
    const strain=echoes/Math.max(1,size)
    const target=J>=9?ref.stream.metrics:ref.course.metrics
    const rateFit=english?clamp(100*strain/target.repetition):clamp(echoes/channel)
    const juice=(clamp(calls/(1+size/45))+clamp(breaks/channel)+rateFit+clamp(energy/channel))/4
    // J10 asks for sustained delivery. Use the position of audible restarts
    // and speech acts, never an Entertainment score or the source recipe seed.
    const bands=new Set()
    const sustained=J===10 && size>=45
    if(sustained){
      const clean=host.replace(/\b(?:GTA|FPS|LED|API|GPU|CPU|URL|USB|HUD|JSON)\b/g,'...')
      const sounds=/(?:[—…]|\b(?:no wait|i mean|hold on|oh my|are you|wait|dude|bro|yo|okay|listen|huh|what do you mean)\b|\b([a-z']{2,})[, —]+\1\b|等下|等等|我天|我去|听好|天哪|不是吧|哥们|懂了没|不对|好好|哎)/i
      for(const m of clean.matchAll(/[^.!?。？！\n]+[.!?。？！]*/g)){
        if(!sounds.test(m[0])&&!/\b[A-Z]{3,}\b.*[!?]|[?!！]{2}|[？！].{0,5}！/.test(m[0]))continue
        bands.add(Math.min(2,Math.floor(3*(m.index+m[0].length/2)/clean.length)))
      }
    }
    const intensity=sustained ? .55+.15*bands.size : 1
    add('voice','J · 开麦与改口',9,juice*(strain>.3 ? .45 : 1)*intensity,'除去动员和观众引语，口头词 '+calls+' 次，复读 '+echoes+' 单位，停顿或改口 '+breaks+' 次。'+(sustained?'J10 强语气覆盖 '+bands.size+'/3 段。':''),'在不同动作上自然抢话或改口，减少整句复述。')
    const opening=content[0]?.text||''
    const first=request.test(opening.slice(0,260))
    const reviewNeeded=/\b(?:try|review|test|fix|existing|already|bug|last build|you built|you made)\b|已经|现有|试了|测了|评审|修复|改一下|上次|刚做|做完/i.test(brief)
    const spoken=parts.map(roles.withoutViewers)
    const feedback=spoken.map((line,i)=>fresh.test(line)&&!/\b(?:i want|i need) .{0,75}reacting to what\b/i.test(line)?i:-1).filter(i=>i>=0)
    const assistant=spoken.findIndex(botLine=>bot.test(botLine))
    if(!reviewNeeded)for(const i of feedback.slice(0,5))issue('疑似在验收成品',i,'改成“如果……我希望……”，去掉虚构的交付过程。')
    if(assistant>=0)issue('说话人可能换了',assistant,'保留提需求的人与 Chat 的声音。')
    const post=feedback.length>0&&!reviewNeeded
    const firstPerson=/\b(?:I|me|my|we|us)\b|我|咱/i.test(core)
    add('first','首轮提需求',11,assistant>=0?0:post ? .15 : (first ? .65 : 0)+(firstPerson ? .35 : 0),[first?'开场有请求':'开场缺少请求',firstPerson?'第一人称':'缺少第一人称',post?'疑似交付后反馈':''].filter(Boolean).join(' · '),'先告诉接收者要做什么，后文用设想展开。')
    const reading=read.compare(brief+' '+fixed,host)
    const skip=/^(?:make|give|please|me|a|an|the|it|you|your|this|that|and|i|need|wanna|want|my|of|for|to|in|on|with|is|as|build|create|write|design|fix|do|帮|请|我|做|的|一|个|给|要|来|把|让|是|你|想|\d+)$/
    const scopeMet=reading.scope&&!reading.missing.includes('Macau only')
    // A parent place in a trip label is context once its narrower scope is
    // satisfied. Literal titles, other China requirements and fixed text stay binding.
    const normalizedBrief=read.normalize(brief)
    const parent=scopeMet && /\bchina trip\b/.test(normalizedBrief) &&
      (normalizedBrief.match(/\bchina\b/g)||[]).length===1 && !/["“「]|title|caption|字幕|片名/i.test(brief)
    const terms=uniq(words(normalizedBrief).filter(w=>!skip.test(w)&&!(reading.scope&&w==='only')&&!(parent&&w==='china')))
    const visible=new Set(words(reading.actual))
    const kept=terms.filter(x=>visible.has(x))
    const missing=[...reading.missing,...(brief.match(/“[^”]+”|"[^"]+"/g)||[]).filter(x=>!host.includes(x.slice(1,-1)))]
    const fidelity=terms.length?kept.length/terms.length:1
    const compare=!!(terms.length || missing.length || /\d/.test(brief) || fixed.trim())
    const fixedMiss=fixed.trim()&&!text.includes(fixed.trim())
    if(missing.length || fixedMiss)issue('核对原文限制',0,'待核对 '+[...missing,fixedMiss&&fixed.trim()].filter(Boolean).join('、').slice(0,90))
    add('intent','原意与限制',10,compare?fidelity*((missing.length||fixedMiss) ? .5 : 1):null,
      brief?'归一化后保留 '+kept.length+'/'+terms.length+' 个主题词'+(terms.length>kept.length?'，缺 '+terms.filter(x=>!visible.has(x)).join('、').slice(0,60):'')+(scopeMet?'，仅澳门已保留':'')+(parent?'，China 为行程背景':'')+'，待核对限制 '+(missing.length+Number(!!fixedMiss))+' 项。':'填入原始简报后可对照。','核对对象、片名编号、地点范围、原文引语与不可改项。词面匹配可能遗漏同义改写。')
    const wantDetail=!levels || (levels.E>=4 && levels.I>=3)
    const condition=act.test(core.replace(/\bi wish (?:\w+ ){0,5}could\b/g,'')),cause=consequence.test(core),move=action.test(core)
    const technical=uniq(main.match(/\b(?:api|cpu|gpu|fps|latency|pipeline|shader|rendering|render|reproducible|regression|benchmark|threshold|sync|parameter|websocket|buffer|millisecond|frame|payload|cache|server|endpoint|database|architecture)s?\b|帧率|延迟|渲染|缓存|阈值|回归测试|接口|复现|参数|同步|数据库|架构/g)||[])
    const proof=/\b(?:measure|test|compare|show me|make sure|prove|verify|check|confirm|tradeoff|difference)\b|验证|测量|比较|对照|确认|区别|取舍|测试/.test(main)
    const userLevel=levels?.U
    const jargon=uniq(main.match(/\b(?:color grad(?:e|ing)|lens flare|rack focus|depth of field|cinematograph\w*|soundscape|diegetic|bokeh|mise.en.sc.ne|dolly zoom|chiaroscuro|exposure compensation|tracking shot|handheld shot|sharp close.up|match cut)\b|色彩分级|拉焦|光圈值|景深|运镜|叙事视角|手持长镜头|声画对位/g)||[])
    const abstract=uniq(main.match(/\b(?:dream state|metaphor\w*|juxtapos\w*|symboliz\w*|symbolism|sudden realization|(?:convey|evoke|capture|embody|reflect|represent|mirror)s? (?:a |the )?(?:sense|essence|feeling|spirit|soul|mood)|(?:showing|conveying|capturing|illustrating) how (?:the |a )?\w+ feels|the feeling i wanted|visual poetry|a sense of|poignant|transcenden\w*)\b|梦境感|隐喻|象征着|营造出|传达出|诗意的|灵魂深处|展现出/g)||[])
    const director=uniq([...jargon,...abstract]).filter(w=>!(brief+' '+fixed).toLowerCase().includes(w))
    const styled=/\b(?:poem|poetic|poetry|cinematic|artsy|arthouse|lyrical|metaphor|symbolic|dreamlike|atmospheric|professional|technical)\b|文艺|诗意|诗歌|写诗|电影感|氛围感|专业|隐喻|意境|抒情/i.test(brief+' '+fixed)
    const jargonTax=userLevel<=5 && !styled?Math.min(.55,.14*Math.max(0,director.length-1)):0
    const baseU=!userLevel?null:userLevel<4?clamp(1-Math.max(0,technical.length-1)*.3):userLevel<8?
      .4+.3* +move+.3* +(condition||cause):.35* +cause+.35* +proof+.3* +(technical.length>0||condition)
    const u=baseU===null?null:baseU-jargonTax
    add('expertise','U · 表达深度',6,u,(userLevel?'U'+userLevel+' · ':'未选配方 · ')+technical.length+' 类术语，'+(proof?'有比较或检验词。':'未见比较或检验词。')+(director.length?' 镜头术语或抽象解释 '+director.slice(0,4).join('、')+(jargonTax?'，与当前口吻有偏差。':'。'):''),userLevel<4||jargonTax?'把术语换成具体感受。':'交代取舍和能验证差异的细节。')
    const gta=/\bgta\b/.test(read.normalize(brief))
    const movie=/\bmovie\b/.test(read.normalize(brief))
    const cues=[]
    // Remove the initial request, even inside a single unbroken paragraph.
    const {opening:openingRequest,start,later}=develop.sentences(pitch,request)
    const blind=later.map(x=>x.text).join(' ')
    if(gta){
      if(/\b(?:wanted|cops?|police|busted|chase|star meter|(?:two|one|three|four|five|\d) stars?)\b|警察|通缉|警星/.test(blind))cues.push('通缉')
      if(/\b(?:cars?|cabs?|streets?|radio|traffic|driv\w*|red light|passengers?|taxi)\b|车|街|电台|红灯/.test(blind))cues.push('城市')
      if(/\b(?:costs?|pays?|fares?|bonus|money|mission|job|cash|bucks?|heist)\b|\$|报酬|任务|钱|奖金/.test(blind))cues.push('经济或任务')
    }else if(movie){
      if(/\b(?:shots?|lens|frames?|cut|cutting (?:away|back|to|from|between|on)|camera|footage|clips?|montage|editing|screen|close-up|pan|zoom|opening|fade|focus)\b|画面|镜头|剪|片段/.test(blind))cues.push('镜头')
      if(/\b(?:sounds?|voice(?![- ]to[- ]text)|hear|audio|noise|quiet|silence|music|bells?|horns?|whistles?|chimes?|ticks?|rattles?|rhythm|whispers?|speaks?|rings?|beat|echo|laugh\w*|footsteps?)\b|音|听|静|响|笑/.test(blind))cues.push('声音')
      if(/\b(?:close[ -]?up|fade|pull back|overhead|angle|viewpoint|point of view|reflection|pov|perspective|in the background|off[ -]?screen|tilts?|panning)\b|主观视角|远景|倒影|特写|拉近|转场/.test(blind))cues.push('视角')
      if(wantDetail&&later.length>2&&!cues.length)issue('开场后缺少电影线索',content[1]?.index||0,'检查后面是在讲拍法、剪法和观众体验，还是转成了旅行安排。')
    }
    const rushed=/\b(?:trade[ -]?off|mechanic|the rule|dilemma|cost.benefit|penalty|if and only if)\b|机制|取舍|代价|两难/.test(start)&&!/\b(?:trade[ -]?off|mechanic|dilemma|penalty)\b|机制|取舍|两难/i.test(brief)||crew.units(start)>(english?32:55)
    const leak=content.find(x=>/\b(?:hold back the specific|the exact twist|phrase as a design request|give the broad premise|as requested above|introduce the obstacle|a second choice i could make|the specific mechanic|describe where the user|struggling to name the part|try it once on another bit|pin down .*the feeling i wanted)\b/i.test(x.text))
    const scopePhrase=scopeMet && read.compare(brief,start).missing.length===0
    const earlyDevice=movie&&/\b(?:using only|entirely through|every time|sync(?:ed)? to|cut on|whenever)\b|全程只用|每当/.test(scopePhrase?start.replace(/using only (?:(?:the|my|our|own|trip|travel|personal) ){0,3}(?:footage|shots?|clips?|videos?) (?:from|in) maca[ou]/g,''):start)&&!/\b(?:using only|cut on|every time)\b|全程只用|每当/i.test(brief)
    const broad=first&&!!openingRequest&&!rushed&&!earlyDevice
    if(rushed||earlyDevice)issue('开头太快进入细则',content[0]?.index||0,'先说想要什么体验，再让关键细节带出玩法或拍法。')
    if(leak)issue('疑似复述写作指令',leak.index,'检查这句是否是给模型的写作提示。')
    const traced=develop.assess(later,{brief,broad,opening:openingRequest,leak,onTopic:!gta&&!movie||cues.length>0})
    for(const [id,label,weight] of [['idea','I · 联想与展开',10],['frame','C · 场面与感受',7],['flow','E · 构想到收束',9]]){
      const {ratio,evidence,tip,checks}=traced[id]
      add(id,label,weight,wantDetail?ratio:null,wantDetail?evidence:'当前配方不要求展开。',tip)
      if(wantDetail)rows.at(-1).checks=checks
    }
    const chatLines=new Set([...glances.map(i=>i+1),...turns.map(t=>t.paragraph)])
    const reacted=turns.filter(t=>t.reply).length
    const noChat=levels?.R===1 || /no (?:chat|audience|interruptions)|不要弹幕|不加弹幕|禁止插话/i.test(brief+' '+fixed)
    const overload=levels?.R<=8 && reacted>2 || levels?.R===9 && reacted>3
    const radio=!chatLines.size?null:noChat?0:overload ? .4 : .5+.25* +(turns.length>0)+.25* +(reacted>0)
    add('radio','R · 弹幕与接话',6,radio,chatLines.size?'含弹幕线索 '+chatLines.size+' 段，'+turns.length+' 处引语，'+reacted+' 次接话。'+turns.map(t=>'第 '+t.paragraph+' 段'+(t.implicit?'（推断）':'')+(t.reply?'有回应':'只读')).join('、'):'未检出插话，随机独白不扣分。','让弹幕质疑刚说的细节，控制回话长度和打断次数。')
    const max=levels?.S===10&&levels?.J===10&&levels?.E>=3&&!fixed&&!/no swarm|不要动员|只要一句|one sentence/i.test(brief)
    const orders=passages.map(x=>x.text).join('\n')
    const chants=(orders.match(chantsRE)||[]).length
    const assignments=delegate.test(orders)||passages.some(p=>task.test(p.text)||specialist.test(p.text))
    const escalates=/\b(?:more|another|extra|ten|double|mega|whole|zerg|entire|everybody|everyone|reinforcements|all hands)\b|不够|加派|再来|加人|全力冲|十倍|全员/i.test(orders)
    const zerg=/\bzerg\b|全力冲/i.test(orders)
    const explained=zerg&&explain.test(orders)
    if(zerg&&!explained)issue('Zerg 缺少解释',passages.find(x=>/\bzerg\b|全力冲/i.test(x.text)).paragraph-1,'用一句话说清加码多少、如何并行、如何汇合。')
    // Compare duties with the pitch, excluding the quoted viewer's own words.
    // A novel phrase is a reason to look again, never a claim of contradiction.
    const topicWords=new Set(words(host))
    const detached=[]
    for(const [target,index] of targets){
      if(/^(?:the )?timing$|that last little detail|the link between|the first move|what happens next|这两处衔接|最后那个小细节|最初那一下|紧接着的变化/.test(target))continue
      const nouns=words(target).filter(w=>!skip.test(w)&&!/^(?:at|on|the|that|those|between|its|from|and|just|with|where|when|his|her|their|your|this|那|这|了|在|上|下|一|着|两)$/.test(w))
      if(nouns.length&&!nouns.some(w=>topicWords.has(w))){
        detached.push(target)
        if(detached.length<=3)issue('派工对象未在主讲中找到',index,'检查“'+target+'”是否确实服务这条需求，也可能是同义改写。')
      }
    }
    // Uncertain target matching is diagnostic only. Never award extra
    // points for having used a known line or for matching a phrase list.
    const distributed=jobs.length>1||orders.split(/[.!?。？！]/).filter(s=>delegate.test(s)).length>=2
    const delivery=post&&jobs.some(i=>feedback.includes(i))
    const ratio=mass?levels?.S<=1?0:(.1+.45* +assignments+.15* +escalates+.15* +(distributed||!max)+.15* +(!zerg||explained))*(delivery ? .85 : 1)*(max?clamp(share/.45):1):max?0:null
    add('swarm','S · 动员与加码',7,ratio,mass?'估计 '+mass+'/'+total+'（'+percent(share)+'） · '+(assignments?'有分工':'未见分工')+' · '+(escalates?'有加码':'未见加码')+(zerg?(explained?' · Zerg 有释义':' · Zerg 未说明'):''):'未发现动员。'+(max?'核对满档要求。':'跳过此项。'),'分配具体工作，用完整句说明如何加码和汇合。')
    const normalized=parts.map(x=>x.toLowerCase().replace(/[\s\p{P}]+/gu,''))
    const seen=new Set()
    let duplicates=0
    normalized.forEach((line,i)=>{if(line.length>5 && seen.has(line)){if(!duplicates)issue('重复整段',i,'把复读留给词或短语。');duplicates++}seen.add(line)})
    const spam=duplicates/parts.length>.25 || strain>.38 || chants>=3&&(!assignments||size<15) || (total>20 && share>.8)
    if(spam)issue('重复或动员压过正文',jobs[0]||0,'保留明确的需求、选择与后果，再分配动员篇幅。')
    const rowsUsed=rows.filter(x=>x.score!==null)
    const weight=rowsUsed.reduce((s,r)=>s+r.weight,0)
    const base=rowsUsed.reduce((s,r)=>s+r.weight*r.score,0)/weight
    const ceiling=Math.min(spam?39:100,assistant>=0?45:100,post?75:100,compare&&terms.length&&!kept.length&&!han?65:100)
    const score=round(Math.min(ceiling,base))
    return {version:4,score,base:round(base),ceiling,weight,total,english,short:total<60,rows,detail,flags,
      crew:{share,amount:mass,estimated:true,passages,detached,zerg,explained},references:{streamWords:ref.stream.words,windows:ref.windows,clips:ref.course.samples,courseWords:ref.course.words,rally:ref.rally}}
  }
  // Independent of JUICERS and of the ten-row task rubric, even for pasted text.
  const dailyRef=typeof DAILY_REFERENCE==='undefined'?require('../../src/daily-reference.json').spoken:DAILY_REFERENCE
  function daily(source){
    const text=String(source||'')
    if(text.length>160000)throw Error('单次最多分析 160000 个字符。')
    const speech=roles.host(text)
    const words=metric.words(speech).length
    const han=(speech.match(/\p{Script=Han}/gu)||[]).length
    if(words<30 || han/(words+han)>=.15)return {score:null,words,detail:[]}
    const actual=metric.dailyProfile([speech]),match=metric.similarity(dailyRef,actual)
    const detail=Object.entries(labels).map(([key,label])=>({key,label,value:actual.metrics[key],
      reference:dailyRef.metrics[key],similarity:round(match.parts[key])}))
    return {score:round(match.score),words,samples:dailyRef.samples,referenceWords:dailyRef.words,detail}
  }
  const fun=typeof Entertainment==='undefined'?require('./entertainment'):Entertainment
  return {score,daily,entertainment:fun.inspect}
})()
if(typeof module!=='undefined')module.exports=XqcMark
