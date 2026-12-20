// Frozen scoring rules for the already published v0.12–v0.14 measurements. Never loaded by the app.
// xQc-Mark reads visible text. No HTTP, generation, provider data or DOM.
const XqcMark=(()=>{
  const metric=typeof XqcMetrics==='undefined'?require('../src/metrics'):XqcMetrics
  const ref=typeof MARK_REFERENCE==='undefined'?require('../src/mark-reference.json'):MARK_REFERENCE
  const crew=typeof Mobilize==='undefined'?require('../src/mobilize'):Mobilize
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
  const senses=/\b(?:hear|sound|feel|see|watch|glimpse|notice|listen|lights?|screen|click|delay|quiet|noise|voices?|shadow|rain|camera|frame|glow|red|beat|silence|second|minute|color|visible)\b|听到|看见|看到|瞥见|眼前|声音|亮|颜色|镜头|脚步|灯|秒|安静|屏幕|触感|按下/i
  const action=/\b(?:try|go|choose|pick|take|stop|run|drive|turn|walk|sprint|press|open|move|start|tap|hit|drag|jump|play|change|miss|reach|find|read|land|type|hold|enter|touch|close|wait|click|leave|lose|work|arrive|arriving|driving|pulling|chase|cut|shoot|pan|film|record|point|zoom|watch|keep|fade|follow|bring|catch|place|step|walking|moving|recording|shooting)\b|试|走|跑|停|按|点|选|拿|做|错过|打开|关掉|进入|发现|靠近|赶|松开|跳|听|换|看|拍|剪|留/i
  const crowd=/(?:\bchat\b|some(?:body|one) (?:in chat|else goes)|(?:a |some |same )(?:heckler|backseater)|弹幕|抬杠|指挥哥|有人说|有人问|又是你)/i
  const read=typeof BriefReading==='undefined'?require('./legacy-mark2/reading'):BriefReading
  const {analyzeCrew,stripViewer,delegate,explain}=typeof DispatchReading==='undefined'?require('./legacy-mark2/dispatch'):DispatchReading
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
    const {mass,content,jobs,passages,targets}=analyzeCrew(parts,crowd,crew)
    const share=mass/total
    const host=content.map(p=>p.text).join('\n')
    const core=stripViewer(host).toLowerCase(),main=core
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
    add('voice','J · 开麦与改口',9,juice*(strain>.3 ? .45 : 1),'除去动员，口头词 '+calls+' 次，复读 '+echoes+' 单位，停顿或改口 '+breaks+' 次。','在一个具体动作上卡住或改口，减少整句复述。')
    const opening=content[0]?.text||'',ending=content.at(-1)?.text||''
    const first=request.test(stripViewer(opening).slice(0,260))
    const reviewNeeded=/\b(?:try|review|test|fix|existing|already|bug|last build|you built|you made)\b|已经|现有|试了|测了|评审|修复|改一下|上次|刚做|做完/i.test(brief)
    const feedback=parts.map((line,i)=>fresh.test(line)&&!/\b(?:i want|i need) .{0,75}reacting to what\b/i.test(line)?i:-1).filter(i=>i>=0)
    const assistant=parts.findIndex(line=>bot.test(line))
    if(!reviewNeeded)for(const i of feedback.slice(0,5))issue('疑似在验收成品',i,'改成“如果……我希望……”，去掉虚构的交付过程。')
    if(assistant>=0)issue('说话人可能换了',assistant,'保留提需求的人与 Chat 的声音。')
    const post=feedback.length>0&&!reviewNeeded
    const firstPerson=/\b(?:I|me|my|we|us)\b|我|咱/i.test(core)
    add('first','首轮提需求',11,assistant>=0?0:post ? .15 : (first ? .65 : 0)+(firstPerson ? .35 : 0),[first?'开场有请求':'开场缺少请求',firstPerson?'第一人称':'缺少第一人称',post?'疑似交付后反馈':''].filter(Boolean).join(' · '),'先告诉接收者要做什么，后文用设想展开。')
    const reading=read.compare(brief+' '+fixed,stripViewer(host))
    const skip=/^(?:make|give|please|me|a|an|the|it|you|your|this|that|and|i|need|wanna|want|my|of|for|to|in|on|with|is|as|build|create|write|design|fix|do|帮|请|我|做|的|一|个|给|要|来|把|让|是|你|想|\d+)$/
    const terms=uniq(words(read.normalize(brief)).filter(w=>!skip.test(w)&&!(reading.scope&&w==='only')))
    const visible=new Set(words(reading.actual))
    const kept=terms.filter(x=>visible.has(x))
    const missing=[...reading.missing,...(brief.match(/“[^”]+”|"[^"]+"/g)||[]).filter(x=>!host.includes(x.slice(1,-1)))]
    const fidelity=terms.length?kept.length/terms.length:1
    const compare=!!(terms.length || missing.length || /\d/.test(brief) || fixed.trim())
    const fixedMiss=fixed.trim()&&!text.includes(fixed.trim())
    if(missing.length || fixedMiss)issue('核对原文限制',0,'待核对 '+[...missing,fixedMiss&&fixed.trim()].filter(Boolean).join('、').slice(0,90))
    add('intent','原意与限制',10,compare?fidelity*((missing.length||fixedMiss) ? .5 : 1):null,
      brief?'归一化后保留 '+kept.length+'/'+terms.length+' 个主题词'+(terms.length>kept.length?'，缺 '+terms.filter(x=>!visible.has(x)).join('、').slice(0,60):'')+'，待核对限制 '+(missing.length+Number(!!fixedMiss))+' 项。':'填入原始简报后可对照。','核对对象、片名编号、地点范围、原文引语与不可改项。词面匹配可能遗漏同义改写。')
    const wantDetail=!levels || (levels.E>=4 && levels.I>=3)
    const condition=act.test(core.replace(/\bi wish (?:\w+ ){0,5}could\b/g,'')),cause=consequence.test(core),move=action.test(core)
    const technical=uniq(main.match(/\b(?:api|cpu|gpu|fps|latency|pipeline|shader|rendering|render|reproducible|regression|benchmark|threshold|sync|parameter|websocket|buffer|millisecond|frame|payload|cache|server|endpoint|database|architecture)s?\b|帧率|延迟|渲染|缓存|阈值|回归测试|接口|复现|参数|同步|数据库|架构/g)||[])
    const proof=/\b(?:measure|test|compare|show me|make sure|prove|verify|check|confirm|tradeoff|difference)\b|验证|测量|比较|对照|确认|区别|取舍|测试/.test(main)
    const userLevel=levels?.U
    const u=!userLevel?null:userLevel<4?clamp(1-Math.max(0,technical.length-1)*.3):userLevel<8?
      .4+.3* +move+.3* +(condition||cause):.35* +cause+.35* +proof+.3* +(technical.length>0||condition)
    add('expertise','U · 表达深度',6,u,(userLevel?'U'+userLevel+' · ':'未选配方 · ')+technical.length+' 类术语，'+(proof?'有比较或检验词。':'未见比较或检验词。'),userLevel<4?'把术语换成具体感受。':'交代取舍和能验证差异的细节。')
    const shift=/\b(?:what if|wait a second|i (?:just )?got it|genius|actually|rather|instead|turns? into|becomes?|except|but|only|again|same|changes?|realize|reveal|until|suddenly|different|goes out|drops?|lost|back to|other way|end on|this time)\b|突然|等等|有了|换成|变成|原来|反而|却|再来|这次|居然|同一/.test(core)
    const gta=/\bgta\b/.test(read.normalize(brief))
    const movie=/\bmovie\b/.test(read.normalize(brief))
    const cues=[]
    // Remove the initial request, even inside a single unbroken paragraph.
    const later=core.split(/[.!?。？！\n]+/).map(x=>x.trim()).filter(Boolean)
    const at=later.findIndex(x=>request.test(x))
    const blind=later.slice(Math.max(1,at+1)).join(' ')
    if(gta){
      if(/\b(?:wanted|cops?|police|busted|chase|star meter|(?:two|one|three|four|five|\d) stars?)\b|警察|通缉|警星/.test(blind))cues.push('通缉')
      if(/\b(?:cars?|cabs?|streets?|radio|traffic|driv\w*|red light|passengers?|taxi)\b|车|街|电台|红灯/.test(blind))cues.push('城市')
      if(/\b(?:costs?|pays?|fares?|bonus|money|mission|job|cash|bucks?|heist)\b|\$|报酬|任务|钱|奖金/.test(blind))cues.push('经济或任务')
    }else if(movie){
      if(/\b(?:shots?|lens|frames?|cut|camera|footage|clips?|montage|editing|screen|close-up|pan|zoom|opening|fade|focus)\b|画面|镜头|剪|片段/.test(blind))cues.push('镜头')
      if(/\b(?:sounds?|voice(?![- ]to[- ]text)|hear|audio|noise|quiet|silence|music|bells?|horns?|whistles?|chimes?|ticks?|rattles?|rhythm|whispers?|speaks?|rings?|beat|echo|laugh\w*|footsteps?)\b|音|听|静|响|笑/.test(blind))cues.push('声音')
      if(/\b(?:close[ -]?up|fade|pull back|overhead|angle|viewpoint|point of view|reflection|pov|perspective|in the background|off[ -]?screen|tilts?|panning)\b|主观视角|远景|倒影|特写|拉近|转场/.test(blind))cues.push('视角')
      if(wantDetail&&later.length>2&&!cues.length)issue('开场后缺少电影线索',content[1]?.index||0,'检查后面是在讲拍法、剪法和观众体验，还是转成了旅行安排。')
    }
    const setup=condition||/\b(?:picture this|picturing|let['’]s say|stuck|at a|in the|say we|say the|maybe|suppose|imagine|there['’]s|i['’]m|start with|open on)\b|就说|设想|开场|比如|我在/.test(core)
    const result=cause||/\b(?:drops?|goes out|busted|lost|turns?|ends? up|becomes?|reveals?|means?|goes from|cuts? to|still hear|suddenly|happens?|again)\b|变成|结果|剩下|没了|才发现/.test(core)
    let idea=(+setup+ +result+ +move+ +shift)/4
    if(gta||movie)idea*=.4+.6*Math.min(1,cues.length/2)
    add('idea','I · 联想与展开',10,wantDetail?idea:null,[setup?'有情境':'缺情境',move?'有动作':'缺动作',result?'有变化':'缺变化',shift?'有转念或呼应':'缺转念',gta||movie?'首个请求后 '+(cues.join('、')||'题材线索弱'):''].filter(Boolean).join(' · '),'从眼前的事想出一个新点子，沿着它讲下去。')
    const sensory=movie?cues.length>0&&(cues.includes('声音')||/\b(?:colou?rs?|waves?|sounds?|noises?|light|reflections?|footsteps?|texture|shadows?|silence|audio)\b/.test(blind)||senses.test(blind)):senses.test(core)
    const pov=/\b(?:they|he|she|player|people|someone|somebody|driver|crowd|passenger|before|after|suddenly|until|when|then)\b|旁人|别人|对方|其他|玩家|乘客|突然|才|然后|之后/.test(core)
    add('frame','C · 场面与感受',7,wantDetail?(+sensory*.6+ +pov*.4):null,[sensory?'有感官线索':'缺感官线索',pov?'有视角或时序词':'缺时序词'].join(' · '),'用一个能被看见、听见或感觉到的变化说明意图。')
    const specific=action.test(blind)||act.test(blind)||senses.test(blind)
    const close=/^(?:keep|let|cut|end|show|start|finish|leave|hold|bring|turn|use|have|tell|put|play|try|save|stay) (?:\w+\s+){1,}|\b(?:make|give|show|tell) (?:me|us|my)\b|^把|^让|^保留|^给|^来|^最后/i.test(ending.trim().split(/[.!?。！？]\s*/).filter(Boolean).at(-1)||'')||request.test(ending.split(/[.!?。！？]\s*/).filter(Boolean).slice(-2).join(' '))||/[?？]$/.test(ending)
    const start=later[at]||''
    const rushed=/\b(?:trade[ -]?off|mechanic|the rule|dilemma|cost.benefit|penalty|if and only if)\b|机制|取舍|代价|两难/.test(start)&&!/\b(?:trade[ -]?off|mechanic|dilemma|penalty)\b|机制|取舍|两难/i.test(brief)||crew.units(start)>(english?32:55)
    const leak=content.find(x=>/\b(?:hold back the specific|the exact twist|phrase as a design request|give the broad premise|as requested above|introduce the obstacle|a second choice i could make|the specific mechanic|describe where the user)\b/i.test(x.text))
    const earlyDevice=movie&&/\b(?:using only|entirely through|every time|sync(?:ed)? to|cut on|whenever)\b|全程只用|每当/.test(start)&&!/\b(?:using only|cut on|every time)\b|全程只用|每当/i.test(brief)
    const broad=first&&!rushed&&!earlyDevice
    const develops=!!blind&&specific&&later.length>=3&&(!movie||cues.length>0)
    const insight=develops&&(condition&&cause&&(!gta&&!movie||cues.length>0)||shift&&/\b(?:what if|imagine|picture|wait|genius|realize|how about|i got it|hold on|i just|there it is|that['’]s (?:it|the|my)|again|now|turns? out|back to)\b|等等|想到|我懂了|有了|不对|再来|原来|突然|如果/.test(blind))
    if(rushed||earlyDevice)issue('开头太快进入细则',content[0]?.index||0,'先说想要什么体验，再让关键细节带出玩法或拍法。')
    if(leak)issue('疑似复述写作指令',leak.index,'检查这句是否是给模型的写作提示。')
    const flow=.25* +broad+.25* +develops+.2* +insight+.3* +close
    add('flow','E · 构想到收束',9,wantDetail?(leak?Math.min(flow,.45):flow):null,[broad?'先提构想':'开场不够概括',develops?'有展开':'缺少展开',insight?'有转念':'转念弱',close?'有收束':'结尾缺诉求'].join(' · '),'先说构想，进入情境，把发现新点子的过程说出来，收尾点题。')
    // An unlabeled quoted challenge counts only with an audible
    // response that repeats the challenge. A quote in a scene stays a quote.
    const indirect=content.filter(({text},i)=>{
      if(crowd.test(text))return false
      const q=/^[“"「]([^”"」\n]{2,90})[”"」](.*)$/u.exec(text)
      if(!q)return false
      const reply=(q[2].trim()||content[i+1]?.text||'').slice(0,64)
      if(!/[?！!？—]|\b(?:bro|dude|seriously|no|wait)\b|哥们|等下/i.test(reply))return false
      const echo=new Set(words(reply))
      return words(q[1]).some(w=>w.length>=3&&!skip.test(w)&&echo.has(w))
    })
    const chatLines=content.filter(x=>crowd.test(x.text)||indirect.includes(x))
    const quoted=chatLines.filter(x=>/["“「]/.test(x.text)).length
    const remarks=indirect.length+(host.match(/(?:chat|heckler|backseater|somebody else|somebody in chat|same guy)[^“"\n]{0,18}[“"]|(?:弹幕|指挥哥|抬杠|有人说|有人问|又是你)[^“「\n]{0,12}[“「]/gi)||[]).length
    const reacted=chatLines.filter(x=>indirect.includes(x)||/[“「"][^”」"]+[”」"].*[\p{L}?!？！]/u.test(x.text)).length
    const noChat=levels?.R===1 || /no (?:chat|audience|interruptions)|不要弹幕|不加弹幕|禁止插话/i.test(brief)
    const overload=levels?.R<=8 && reacted>2 || levels?.R===9 && reacted>3
    const radio=!chatLines.length?null:noChat?0:overload ? .4 : .5+.25* +(quoted>0)+.25* +(reacted>0)
    add('radio','R · 弹幕与接话',6,radio,chatLines.length?'含弹幕线索 '+chatLines.length+' 段，约 '+remarks+' 处引语，'+reacted+' 段有接话。'+(indirect.length?'含 '+indirect.length+' 处无标签推断。':''):'未检出插话，随机独白不扣分。','让弹幕质疑刚说的细节，控制回话长度和打断次数。')
    const max=levels?.S===10&&levels?.J===10&&levels?.E>=3&&!fixed&&!/no swarm|不要动员|只要一句|one sentence/i.test(brief)
    const orders=passages.map(x=>x.text).join('\n')
    const chants=(orders.match(chantsRE)||[]).length
    const assignments=delegate.test(orders)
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
    return {version:2,score,base:round(base),ceiling,weight,total,english,short:total<60,rows,detail,flags,
      crew:{share,amount:mass,estimated:true,passages,detached,zerg,explained},references:{streamWords:ref.stream.words,windows:ref.windows,clips:ref.course.samples,courseWords:ref.course.words,rally:ref.rally}}
  }
  // Independent of JUICERS and of the ten-row task rubric, even for pasted text.
  const {host}=typeof HostReading==='undefined'?require('./legacy-mark2/host'):HostReading
  const dailyRef=typeof DAILY_REFERENCE==='undefined'?require('../src/daily-reference.json').all:DAILY_REFERENCE
  function daily(source){
    const text=String(source||'')
    if(text.length>160000)throw Error('单次最多分析 160000 个字符。')
    const speech=host(text)
    const words=metric.words(speech).length
    const han=(speech.match(/\p{Script=Han}/gu)||[]).length
    if(words<30 || han/(words+han)>=.15)return {score:null,words,detail:[]}
    const actual=metric.profile([speech]),match=metric.similarity(dailyRef,actual)
    const detail=Object.entries(labels).map(([key,label])=>({key,label,value:actual.metrics[key],
      reference:dailyRef.metrics[key],similarity:round(match.parts[key])}))
    return {score:round(match.score),words,samples:dailyRef.samples,referenceWords:dailyRef.words,detail}
  }
  return {score,daily}
})()
if(typeof module!=='undefined')module.exports=XqcMark
