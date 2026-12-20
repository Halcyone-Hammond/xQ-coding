// Short credited English pickups are indexed by recording/time in BLOCKS.md.
// Other lines are new. Each order has a job; sample without replacement.
const Mobilize=(()=>{
  const units=text=>(text.replace(/(\p{Script=Han})/gu,' $1 ').match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[]).length
  // Capitalize recruiting lines, never a whole draft, a quoted literal
  // or a case-sensitive identifier.
  function shout(line,level){
    if(level<7)return line
    return line.split(/(“[^”]*”|"[^"]*"|\x60[^\x60]*\x60|https?:\/\/\S+|\b\w*[a-z]\w*[A-Z]\w*\b)/g)
      .map((s,i)=>i%2?s:s.replace(/[a-z]+/g,x=>x.toUpperCase())).join('')
  }
  const pick=(seed,random,key,choices)=>choices[Math.floor(random(seed,'crew/'+key)*choices.length)]
  // Explain the local shorthand to whoever receives the finished prompt.
  // It is a push for parallel effort, not a literal headcount or tool grant.
  function definition(script){
    const film=script.pitch?.domain==='film' || script.key==='travelFilm'
    const out=film?'one cut':'one version'
    const zh=film?'一部片子':'同一版'
    const meanings=[
      ['Zerg means Swarm times ten. Everybody, work in parallel, then bring it all back into '+out+'.','Zerg 就是把刚才的动员力度拉到十倍。各队同时开工，最后合成'+zh+'。'],
      ['By Zerg I mean ten times the effort. Swarm it in parallel. I want '+out+' out of all of you.','说 Zerg 就是再加十倍的劲！分头同时干，合起来我要'+zh+'。'],
      ['Zerg? That means the whole swarm times ten, all cooking at once. Bring me '+out+'.','Zerg？就是把整队的劲拉到十倍，所有人一起开火，交给我'+zh+'！'],
      ['Zerg is the swarm at ten times the effort. Everybody go at once, everybody meet back in '+out+'!','Zerg 就是全队十倍发力，一起上，最后给我汇成'+zh+'！']
    ]
    return meanings[script.pitch?(script.seed>>>9)%meanings.length:0][script.english?0:1]
  }
  const filmOrders={
    start:[
      ['Editors, swarm it. Grab everybody who can work a timeline!','剪辑组，全上！把会拉时间轴的人全叫过来！'],
      ['Swarm the footage. I want people scrubbing through it RIGHT NOW.','全员翻素材。我要你们现在就开始一帧帧找！'],
      ['Yo, get the whole swarm on this cut. Go, go!','哎，整个剪辑组一起上，快快！'],
      ['Wait, we can cook with that. SWARM IT!','等下，这个有戏。全上！'],
      ['Everybody off whatever you’re doing. Swarm this part.','手头的都放放。全都来做这一段。']
    ],
    split:[
      ['I need two crews working side by side. One hunting for {a}, one marking every frame with {b}.','两组并排干。一组去找{a}，另一组把有{b}的帧全标出来。'],
      ['You guys, grab {a}. You two, pull up {b}. No, take your whole team with you.','你们去找{a}。你俩调出{b}。等会儿，把你们一整队都带去。'],
      ['One team, find the shot with {a}. Second team, work on {b}. Same cut, both of you. Go!','一队去找有{a}的镜头，二队去盯{b}。两队剪的是同一条，上！'],
      ['Split the swarm. Editors, get me {a}. You guys over there, I need {b}.','分头上。剪辑组，给我找{a}。那边那队，我要{b}。']
    ],
    handoff:[
      ['Have the crew on {b} call out where they want to come in. Other team, try cutting them off halfway.','让做{b}那组喊进场点，另一组试试半道给它切断。'],
      ['Editors, swap clips. I want you finishing the cut somebody else started.','剪辑组，互换素材。别人剪到一半的，你来接。'],
      ['Get those two teams together. I want to hear what carries over when the picture changes.','两队到一块儿来。画面切过去了，什么声音还留在那儿？'],
      ['First crew, give me the tail of that clip. Second crew, I want the first second of yours. Put them together.','一队，给我你们那条的尾巴。二队，我要你们开头那一秒。把它们接起来。']
    ],
    detail:[
      ['Yo, {c}. Give me an entire squad just to figure out how late we can show it.','哎，{c}。单独拉一整队，看看最晚能拖到什么时候才让人看到。'],
      ['Wait, hold up. Put another team on {c}. Have them walk it forward one frame at a time.','停一下，另派一队盯{c}。一帧一帧地往前挪。'],
      ['Who’s on {c}? One guy? Dude. Put a whole extra crew on that!','谁在管{c}？就一个人？哥们。给我再调一整队过去！'],
      ['Get a whole team on {c}. I want the exact second you notice it.','一队人专门盯{c}。我就要你注意到它的那一秒。']
    ],
    pressure:[
      ['Somebody get the sound crew over here. Let the picture run ahead of the noise for a second.','谁去叫声音组过来。先让画面跑到声音前面一点点。'],
      ['Get me one more editor. Cut the second before {b} five different ways. Just that second.','给我再来个剪辑师。把{b}前一秒剪五遍，就那一秒。'],
      ['More hands. Get somebody to watch it muted. Another crew, eyes closed. Where do you both feel it?','加人。派人关声音看，另一队闭眼听。你们在哪儿同时有感觉？'],
      ['Sound team, give me the real noise under {a}. You guys on music, let it breathe.','声音组，给我留着{a}底下的原声。配乐组，给它留点空。']
    ],
    contrast:[
      ['Two editors, same footage. One of you cut early, one of you hold. I wanna feel the difference.','两个剪辑师，同一段素材。一个早切，一个再等一下。我要感受到差别。']
    ],
    merge:[
      ['Bring the crews together. If we need a caption to explain the cut, have both teams take another swing.','两队合起来。要是靠字幕才能看懂这一下，两队一起重剪。']
    ]
  }
  const orders=[
    // Opening and split, followed by the hard push and a final command.
    [0,'start',[
      ['Swarm it. Bang. All of you. Go!','全体上。砰，所有人，上！','09/00:36:49'],
      ['Swarm it. Swarm it now.','全上。现在就全上。','10/04:49:40'],
      ['Look, look. Swarm it.','看，看。全体上。'],
      ['We’re going cook mode. Swarm it.','开火了，全体上。','11/06:47:20']
    ]],
    [1,'split',[
      ['I want one team on {a}, another team on {b}. Go, go, both of you, right now.','一队盯{a}，另一队盯{b}。上上上，两边同时开工。'],
      ['Split the swarm. You guys take {a}. You over there, I need you on {b}.','分开上。你们这队负责{a}，那边那队，我要你们负责{b}。'],
      ['Two crews. First crew gets {a}. Second crew, lock in on {b}. Same moment, two angles.','两队。第一队来做{a}，第二队给我盯死{b}。同一刻，两边一起看。']
    ]],
    [2,'detail',[
      ['No, no, not enough. I want an ENTIRE extra team on {c}. Just that. That’s their job.','不不不，人不够。给我单独拉一整队做{c}。就这一个活。'],
      ['One guy for {c}? No way. Give me a whole swarm just for that part.','{c}就派一个人？不够。单独给这一处拉一整队。'],
      ['Wait. Who’s on {c}? Nobody? Pull another squad in. I want a squad just for THAT.','等下，谁在管{c}？没人？再调一队来，我要一队人专门干这个！']
    ]],
    [3,'finish',[
      ['Zerg it. MAX COOKING.','全力冲！火开到最大！','PG05/节选'],
      ['Okay. ZERG IT. I want MAX COOKING!','好了，全力冲！我要火力全开！'],
      ['Now get everybody back on it. Zerg it. MAX COOKING.','现在所有人归队。全力冲，火开到最大！']
    ]],
    [1,'handoff',[
      ['The second you have {a}, hand it to the guys on {b}. Don’t make them wait for the pretty version.','{a}一出来立刻交给做{b}的那队。别让人家坐着等你精修。'],
      ['Put those two teams in the same room from day one. They need to agree on what changes and why.','两队从一开始就坐到一起，把哪儿会变、为什么会变先商量好。'],
      ['First crew, talk to the second crew before you start. I want both of you working off the same idea.','一队开工前先找二队碰一下，两边给我从同一个点子出发。']
    ]],
    [2,'pressure',[
      ['Cook with the mega swarm. Whatever team you thought was enough for this, I need MORE.','开大动员。你觉得现在这点人就够做这块了？再给我加！','13/09:24:11'],
      ['That’s your whole swarm? Dude, that’s a group chat. Get the rest of the crew in here!','这就是你说的大动员？哥们，这叫小群聊天。把剩下的人都拉进来！'],
      ['You’ve got people standing behind the people cooking? Put THEM on it. Mega swarm this thing.','干活的人后面还有人看着？让他们也来干。给我来个超级大动员。']
    ]],
    [1,'contrast',[
      ['Half the swarm, try it the obvious way. Other half, do the exact opposite. Come back and show me where it changes.','一半人按常规来，另一半给我反着试。回来让我看从哪一步开始不一样。'],
      ['I need a fresh pair of eyes. Grab somebody off another team. Don’t tell them what to look for. See what they notice.','我需要个没见过这东西的人。去别队借一个，先别告诉他看哪儿，看看他自己先发现什么。']
    ]],
    [2,'recall',[
      ['Get one of the guys on {a} working with the squad on {c} from the start.','从负责{a}的那队调一个人出来，一开始就跟管{c}的小组合作。'],
      ['Hold up, keep two people free. I want them looking for anything that could mess with {b}.','等下，先留两个人出来。我要他们专门找什么东西可能会影响{b}。']
    ]],
    [3,'merge',[
      ['Do all that and swarm it. I want each team to put their bit in, right here, at the same time.','刚说的全都开工，大家一起上。每队把做的那块放进来，就这儿，同时放。','11/02:33:36'],
      ['Bring the swarm back together. One version. I want to see it all happen in one go, with everybody’s work in there.','把所有队伍都拉回来，合成一版。我要从头看一遍，每队的东西都得在里面。'],
      ['Get one person from each crew together. Put the whole thing in front of me. Let me see where the pieces meet.','每队出一个人碰一下。把完整的放我面前，我要看看每块是怎么接起来的。']
    ]],
    [1,'timing',[
      ['Give me a crew that does NOTHING but timing. A little earlier, a little later. Bring me both.','单独拉一组只盯时机。早一点，晚一点，两版都拿过来。'],
      ['Have the second squad run that back, slow it down and point to the exact second it clicks.','二队把刚才那段倒回去，放慢，指给我看它到底哪一秒对上了。']
    ]],
    [3,'scope',[
      ['Hold on. I said more people on this ONE thing. I didn’t say make me twenty different things. Focus the swarm.','等会儿，我说的是这一个东西多派点人。谁让你做二十个东西了？人往一处使。'],
      ['More people, same project. Keep the mega swarm on the one I asked for. Don’t split the actual idea in half.','加人，做的还是这一个项目。全员盯住我刚说的那个。别连点子也给我拆成两半。']
    ]],
    [1,'cook',[
      ['Increase effort and also swarm it. I want the other guys cooking while you show me the first pass.','再加把劲，全队一起上。你拿头一版给我看的时候，其他人也给我接着干。','10/05:10:14'],
      ['Cook the rough pass first. Let everybody else see it while you’re still working. That’s how the other crews get moving.','先把粗版做出来。还在干的时候就让别人看，这样别的组也能开工。'],
      ['Get somebody cooking the smallest version that works. I’m not making the entire squad wait to see if it’s any good.','派个人先做最小的能用版。别让整队人一直等，赶快看看它到底好不好。']
    ]],
    [2,'swap',[
      ['Swap the two teams for a second. Ask the guys planning {b} how they’d handle {a}.','两队换个位置。问问打算做{b}的人会怎么处理{a}。'],
      ['Trade places. Let the first team try to break the second team’s idea before I get my hands on it.','对调一下。趁我还没上手，先让一队去找二队想法里的毛病。']
    ]],
    [3,'review',[
      ['Now I want one of you to argue with the swarm. Find the one thing we might miss while everybody’s hyping up the idea.','现在派一个人跟大伙唱反调。大家都在叫好，你去找我们可能忽略的那一点。'],
      ['Pull one person out of that swarm and give them permission to call it terrible. I want to hear why.','从这一堆人里拉出一个，允许他说难听的。我要听他为什么觉得不行。']
    ]],
    [2,'retry',[
      ['Like, do whatever you got to do and swarm it. Pull a couple more people in to plan {a}.','反正该干什么干什么，全队一起上。再调两个人来规划{a}。','13/04:01:13'],
      ['Get that last crew on {b}. Wait, no. Give them just the part where it connects to {a}.','最后那组去做{b}。等下，给他们分配跟{a}接起来的那一下就够了。'],
      ['I want a second team thinking about {b} on their own. Let them come up with another way to do it.','再来一队单独想想{b}，看看他们能不能想出另一种办法。']
    ]]
  ]
  // A provider can return a much longer take than requested. Only then
  // dip into rehearsals. Rotate the assignment, the subject and the team.
  const rehearsals=[
    ['Take {x} out for one pass. Show me what stops working without it.','先把{x}拿掉一遍，看看少了它哪儿就不对了。'],
    ['Do just {x} on its own. If you need to explain it, call somebody over and fix it together.','单做{x}。还得讲解才能看懂就找个人过来一起改。'],
    ['Ask somebody who hasn’t seen {x} to tell you what they think happens next. I want their first guess.','找个没见过{x}的人，问他接下来会发生什么。我要听第一反应。'],
    ['Take the first version of {x} and the latest one. Put them side by side. Which one did we lose something on?','把{x}的头一版和最新版放一起，看看有没有改着改着把什么弄丢了。'],
    ['Do the cheapest possible take on {x}. Show it to the other crews before they spend their whole day on it.','用最省事的办法做一遍{x}，给其他队先看看，省得搭上一整天。'],
    ['Tell me where {x} starts to feel wrong. Right there, stop. Get the person who made that part in here.','告诉我{x}从哪儿开始不对劲。就那儿，停一下，把做这块的人叫过来。'],
    ['Put the person who did {x} next to somebody from another team. Make them switch seats and do it again.','把做{x}的人跟另一队的人放一块儿，让他俩换位置再来一遍。'],
    ['Go back to {x}. Push it way too far just once. Find the point where you should stop.','回到{x}。就一次，给我做过头。给我找准该停在哪儿。'],
    ['Figure out which other team gets stuck when you change {x}. Go to them first, get them unstuck.','去查一下改了{x}会卡住哪个队，先去他们那儿一起把问题解决。'],
    ['Get two people who disagree about {x}. I want both versions in front of me, no speeches.','找两个对{x}意见不同的人，两版都拿来给我看，别光顾着讲。'],
    ['Show me what happens immediately before {x}. Grab the people responsible for that beat and run through it together.','把{x}前面那一下给我看，把管那一下的人叫来一起过一遍。'],
    ['Watch the first person who sees {x}. I want to know where they look the second it’s over.','盯着第一个看见{x}的人。我要知道一结束他马上看向哪儿。']
  ]
  const leads=[
    ['Do me a favor, first team.','一队，帮我个忙。'],
    ['Second crew, you’re up.','二队，轮到你们了。'],
    ['Hold on, I need two more of you.','等一下，我再要两个人。'],
    ['Yo, send somebody from the swarm.','喂，从大部队里派个人来。'],
    ['Who’s still waiting? You, over here.','谁还在等？你，过来。'],
    ['Okay, grab a couple of people.','行，再叫几个人。']
  ]
  // Pick jobs from details the speaker actually proposed. Don't insert
  // extra landmarks, transport or events into somebody else's footage.
  const filmJobs=[
    [/\b(?:bell|tick|horn|ring|beep|ding)\w*\b|铃|喇叭/i,[
      ['Sound crew, cut the picture right before that noise. Other crew, cut right after. I wanna know who flinches.','声音组，响之前切！另一组，响完才切。看谁先吓一跳。'],
      ['Get a team on the tail of that sound. How far into the next shot can you still hear it?','分一队盯尾音。下个镜头都过去多久了你还能听到？']]],
    [/\b(?:missing|gap|hole)\b|缺|缝|裂/i,[
      ['Put two editors on the gap. One cuts before I find it. One waits till I point at it.','两个人盯那个缺口。一个在我发现前就切，一个等到我伸手去指。'],
      ['Get a fresh crew in. Don’t tell them what’s missing. Pause the second somebody spots it!','换一组人，别说缺了什么。谁先发现，就停在那一帧！']]],
    [/\b(?:wave|stripe|pattern|line|shape|crossing)s?\b|条纹|形状|波浪/i,[
      ['One crew, trace that shape right to the edge. Get another crew to pick it up in the next shot!','一组沿着那个形状追到画面外，再来一组用下个镜头把它接上！'],
      ['Grab two editors. Match the shape across the cut. Now move it a little and see if your eyes jump.','叫俩剪辑师过来。切的时候形状对上，再错开一点，看眼睛会不会跟着跑。']]],
    [/\b(?:rolling|wheel|footstep|bump|bounce|step|hit)s?\b|脚步|车轮|颠/i,[
      ['Swarm the timing. One crew, line up every hit. You guys, skip one. Just one.','全上，盯着拍子。一队每一下都对准。你们那队，漏一下。就一下。'],
      ['Put the sound guys on the rhythm. Editors, hold the shot one beat too long, see if I twitch.','声音组去抓节奏。剪辑组，故意把这儿多留一拍，让我急一下。']]]
  ]
  function compose(parts,script,slots,random,stats){
    const {english:en,space,seed}=script
    const pickRow=(key,list)=>pick(seed,random,key,list)
    const focus={
      a:slots.focusA || (en?'the first move':'最初那一下'),
      b:slots.focusB || (en?'what happens next':'紧接着的变化'),
      c:slots.closeup || (slots.focusA && slots.focusB?(en?'the link between those two':'这两处衔接的那一下'):(en?'that last little detail':'最后那个小细节'))
    }
    const film=script.pitch?.domain==='film' || script.key==='travelFilm'
    const scene=parts.join(' ')
    const job=film && (filmJobs.find(([pattern])=>pattern.test(focus.c)) ||
      filmJobs.find(([pattern])=>pattern.test(focus.a)) ||
      filmJobs.find(([pattern])=>pattern.test(focus.b)) ||
      filmJobs.find(([pattern])=>pattern.test(scene)))
    const jobs=job?job[1]:[]
    // An opening order may only refer to a detail that's already on air.
    const heardEarly=script.pitch?.sections.includes('situation') && slots.focusA &&
      parts.slice(0,2).join(' ').toLowerCase().includes(focus.a.toLowerCase().replace(/^(?:the|a|an) /i,''))
    const starts=film && heardEarly?[
      ['Swarm the shot with {a}. Get the whole editing room on it.','全上，给我盯住{a}那一镜。整个剪辑室都来！'],
      ['You guys, isolate {a}. Everybody else, swarm the rest of the clip.','你们把{a}单拎出来。其他人全上，找剩下那段。'],
      ['Wait, {a}! Send the swarm after that part, right there.','等等，{a}！全队都给我冲着那一下去，就那儿。'],
      ...filmOrders.start
    ]:null
    const candidates=orders.map(([phase,key,list])=>{
      const choices=key==='start' && starts?starts:key==='pressure' && jobs.length?jobs:film&&filmOrders[key] || list
      const row=pickRow(script.pitch?key+'/'+focus.a:key,choices)
      // Earlier schemas and concrete editing tasks supply a complete order.
      const custom=key==='split'?slots.teams:key==='detail'?slots.S:''
      if(custom)return {phase,key,text:custom,size:units(custom)}
      const text=row[en?0:1].replace(/\{([abc])\}/g,(_,k)=>focus[k])
      return {phase,key,text,credit:row[2]||'',size:units(text)}
    })
    const normal=units(parts.join('\n\n'))
    const need=Math.ceil(46*normal/54)
    // Always open, assign, escalate and resolve. Insert distinct, complete
    // additional orders until the finished mix meets the requested floor.
    const required=script.pitch?4:normal>=100?6:4
    const meaning=definition(script)
    const use=[...candidates.slice(0,required),{key:'raise',phase:3,text:meaning,size:units(meaning)}]
    let mass=use.reduce((s,x)=>s+x.size,0)
    const remaining=candidates.slice(required)
    if(script.pitch){
      // Prefer a scene-specific job. Vary the supporting jobs and their
      // timing without moving a Chat turn or the final request.
      remaining.sort((a,b)=>priority(a)-priority(b))
      function priority(row){
        if(jobs.length && row.key==='pressure')return -1
        const bonus=film && filmOrders[row.key]?.length?-.35:0
        return random(seed,'job/'+row.key)+bonus
      }
      if(jobs.length && mass<need){
        // The first extra job works on a detail of this particular scene.
        const row=remaining.shift()
        use.push(row)
        mass+=row.size
      }
    }
    while(mass<need && remaining.length){
      const options=remaining.slice(0,3)
      const near=options.filter(x=>x.size>=need-mass).sort((a,b)=>a.size-b.size)
      const row=near[0]||pickRow('choose/'+use.length,options)
      remaining.splice(remaining.indexOf(row),1)
      mass+=row.size
      use.push(row)
    }
    if(mass<need){
      const lang=en?0:1
      const tasks=[...new Set(Object.values(focus))]
      for(let i=0;i<rehearsals.length*tasks.length && mass<need;i++){
        const pass=Math.floor(i/rehearsals.length)
        const target=tasks[(i+pass)%tasks.length]
        const job=rehearsals[i%rehearsals.length][lang].replace('{x}',()=>target)
        const text=leads[(seed+i+pass)%leads.length][lang]+space+job
        const size=units(text)
        use.push({key:'rehearsal/'+i,phase:target===focus.c?2:1,text,size})
        mass+=size
      }
    }
    const last=Math.max(0,parts.length-2)
    const first=script.pitch?.sections.includes('situation')?Math.min(1,last):0
    const chunks=new Map()
    const blocks=[]
    let previous=0
    for(const phase of [0,1,2,3]){
      const batch=use.filter(x=>x.phase===phase && x.key!=='finish' && x.key!=='raise')
      if(phase===3)batch.push(use.find(x=>x.key==='raise'),use.find(x=>x.key==='finish'))
      if(!batch.length)continue
      let at=first+Math.ceil((last-first)*phase/3)
      if(script.pitch && phase<3){
        // Keep the idea audible before a big assignment. Where possible,
        // wait until the named object has actually entered the pitch.
        const from=parts.slice(0,-1).map(x=>x.toLowerCase())
        const heard=word=>from.findIndex(t=>t.includes(word.toLowerCase().replace(/^(?:a|an|the) /i,'')))
        const min=phase===0?first:phase===1?Math.max(first,heard(focus.a),heard(focus.b)):Math.max(first,heard(focus.c))
        const start=first+(random(seed,'crew/delay')<.45?1:0)
        at=Math.min(last,Math.max(start,min,phase?at:0,previous))
        previous=at
      }
      for(let i=0;i<batch.length;i+=2){
        const text=batch.slice(i,i+2).map(x=>shout(x.text,script.rally.level)).join(space)
        if(!chunks.has(at))chunks.set(at,[])
        chunks.get(at).push(text)
        blocks.push(text)
      }
    }
    for(const [i,texts] of [...chunks].reverse())parts.splice(i+1,0,...texts)
    const total=units(parts.join('\n\n'))
    const amount=units(blocks.join('\n\n'))
    Object.assign(stats,{amount,total,share:amount/total,blocks,orders:use.map(x=>x.key),credits:use.map(x=>x.credit).filter(Boolean)})
    return parts
  }
  return {compose,units,shout,definition}
})()
if(typeof module!=='undefined')module.exports=Mobilize
