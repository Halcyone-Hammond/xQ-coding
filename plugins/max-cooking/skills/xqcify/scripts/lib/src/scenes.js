// A scene supplies a first-person observation and a way back to the request.
// The input remains the authority. These reactions never replace a user's clause.
const LocalScenes=(()=>{
  // Mask with spaces, preserving UTF-16 offsets for edits and protected literals.
  const literal=/\x60{3}[\s\S]*?\x60{3}|\x60[^\x60\n]*\x60|“[^”]*”|‘[^’]*’|「[^」]*」|『[^』]*』|《[^》]*》|"(?:\\.|[^"\\])*"|(?<!\w)'[^'\n]+'(?!\w)|https?:\/\/[^\s，。！？；]+|(?:[a-z]:\\|(?:\.{0,2}\/|\\\\))[\w.\\/-]+|\b\d+(?:[.:]\d+)+\b/gi
  const mask=s=>s.replace(literal,x=>/^(?:https?:|[a-z]:\\|\.{0,2}\/)/i.test(x) && /[.,;!]$/.test(x)?' '.repeat(x.length-1)+x.at(-1):' '.repeat(x.length))
  const limit=/^(?:and |also |but |please |另外|以及|也|并且|然后|但是|但|同时|请|先|绝对)*(?:保留|别动|别改|不改|不动|不要|不许|勿|禁止|不需要|不用|保持|只读|不准|无须|不能|先别|无需|不得|do not\b|don['’]?t\b|without\b|keep\b|leave\b|never\b|no\b|avoid\b|preserve\b)|(?:不动|别动|保持不变|不变|不用改|unchanged|as is)[.! ]*$/i
  const number=/\d+(?:[.:]\d+)*\s*(?:(?:ms|seconds?|minutes?|fps|GB|MB|px|hours?|days?)\b|毫秒|秒|分钟|小时|帧|天|次|个|%)/i
  const constrained=s=>limit.test(mask(s).trim()) && !/\b(?:and|then|but) (?:fix|build|add|write|make|change|adjust|edit|create)\b|(?:只|然后|再|但是|但)(?:改|做|加|写|换|修)/i.test(mask(s))
  const failures=new Set(['vanish','failure','connection','frames','save','load'])
  const ink=/(?:改成|换成|改为|调成|设为|用)(?:深|浅)?[红黄蓝绿黑白橙粉紫灰]色?|\b(?:to|it|button|background|text|icon|make it) (?:dark |light )?(?:blue|red|orange|purple|green|black|white|gray|grey|pink|yellow)\b/i
  // Highest specificity first. A symptom wins over a generic object or domain.
  const rules=[
    ['vanish',/按钮|控件|浮窗|面板|图标|button|control|icon|tooltip|menu/i,/消失|飘|跳走|跑掉|不见|点不到|错位|躲开|disappear|vanish|moves? away|jumps? (?:away|on)|unreachable/i,
      'I move the mouse over it and it moves out from under the mouse. How am I supposed to click that?','我鼠标挪到那儿，它从鼠标底下溜了。我点哪儿啊？',
      'My hand already knows where it is, so when I press down it has to be right there.','我的手都记住位置了，按下去的时候它得还在那儿。'],
    ['save',/存档|丢档|备份|恢复文件|保存(?:失败|后|的)|没保存|丢失|save file|save game|saving|autosave|backup|lost progress|unsaved|saved (?:data|changes)/i,null,
      'I hit save and close it. Now I open it again. Where did the last thing I did go?','我按保存，关掉，再打开。刚才最后改的那一下呢？',
      'I want to come back and pick up exactly where I was when I closed it.','我再回来，就得接上我关掉那一刻的进度。'],
    ['connection',/掉线|断线|断开|断连|重连|连不上|网络超时|连接超时|websocket|disconnect|reconnect|connection (?:drops|timeout)|offline mode/i,null,
      'I’m still here, it says I’m still here, and the other end can’t hear a thing. When did we lose each other?','我还在，这边也说我还在，对面已经收不到了。咱俩是从哪一秒走散的？',
      'Go from the last thing that got through to the first thing that didn’t. That gap is what I mean.','上一条还收得到，下一条就没了。我说的是这中间。'],
    ['frames',/掉帧|帧率|卡顿|低帧|一卡一卡|内存泄漏|性能|frame (?:drop|rate|time)|stutter|drops? frames|fps\b|memory leak|performance (?:dip|issue)/i,null,
      'I stand still and it looks fine. And then the second I start moving, I can count the frames.','我站着不动还挺好，一动我都能数得过来有几帧。',
      'I want to see what happens right when it’s busy, because that’s when I feel it.','我就看最忙的那一下，那时候卡我才感觉得到。'],
    ['load',/首屏|启动(?:慢|速度|.{0,8}等|耗时)|转圈|加载|打开.{0,10}慢|响应时间|延迟|太慢|提速|加快|\bload(?:ing)?\b|latency|slow|speed up|takes? forever|startup|faster|unresponsive/i,null,
      'I click and I’m already going to the next thing, but I’m still waiting on the first one. Did it even get my click?','我一点，手已经奔下一步去了，第一下还在等。它到底收到了没有？',
      'That time between me asking for it and actually being able to use it, that’s the part I feel.','从我点下去，到我真能动手用，中间这截我感觉得出来。'],
    ['motion',/缓动|转场|过渡|动效|动画|丝滑|过场|transition|easing|animation|smooth(?:er)?\b/i,null,
      'It starts moving, it’s going, it’s going and then the last bit just snaps. Did you see the end of that?','它开始动，走，走，最后那一下突然贴过去了。看到收尾了吗？',
      'I want that last little bit of motion to feel like it belongs to the same move.','快停下来的那一点，也得像是同一个动作。'],
    ['auth',/验证码|登录|注册|表单|结账|checkout|verification code|log[ -]?in|sign[ -]?(?:up|in)|\bform\b/i,null,
      'I fill it out and hit the last button. Am I in, or am I about to type that whole thing out again?','我填完，按最后一下。我这是进去了，还是得再填一遍？',
      'I care about what the person who just filled that out sees after that click.','就看刚填完那个人按下去之后看到了什么。'],
    ['failure',/闪退|白屏|黑屏|报错|异常|崩溃|卡死|bug\b|crash|exception|error\b|freeze|blank screen/i,null,
      'I do it once and it breaks. I show it to somebody and now it works. How does it know I brought somebody over?','我一弄就坏，叫个人来看它又好了。它怎么知道我喊了人来？',
      'Same steps, same order, and I want to know which one is the first one that goes wrong.','步骤一样，顺序也一样，先看哪一步开始不对。'],
    ['search',/搜索|排序|筛选|过滤|检索|查找|search|filter|sort(?:ing)?\b|lookup/i,null,
      'I know it’s in there because I just saw it, so why am I reading every single result to find it again?','我刚看到过，知道它就在里面，怎么搜完还得从头一条条读？',
      'I type what I remember and I want to recognize the thing I was looking for.','我就打我记得的那几个字，出来我就得认得出我要找的东西。'],
    ['voice',/套话|模板化|机器味|人机味|说话风格|口头禅|提示词|口语化|canned|robotic|boilerplate|speech style|prompt rewrite/i,null,
      'I change the entire subject and I get the same opening again. Where’s the thing I actually said?','我把主题整个换了，开场白居然还一样。我刚说的那件事呢？',
      'Read it back and see if you can tell what I asked for before you get to the last line.','再念一遍，还没读到最后一句，就该听得出我在要什么。'],
    ['audio',/音效|语音|提示音|音乐|声音|音量|耳机|audio|sound|volume|music|notification tone|voiceover/i,null,
      'I hear it once and it’s fine, right? Now put it back with everything else I’m listening to.','单听这一下还行，对吧？现在放回去，跟其他声音一起听。',
      'I’m listening for what comes through when they’re all playing together.','我说的是几个声音一起响的时候，我耳朵先听到了哪个。'],
    ['travelFilm',/\b(?:movies?|films?|travelogue|vlog)\b|短片|电影|電影|游记视频/i,/\b(?:trip|travel|travels|travelogue|holiday|journey|vacation)\b|旅程|旅行|旅游|出游|游记|之行|之旅|旅拍|旅途/i,
      'Say I hit record a second too early and you hear me go, wait, which way? Keep that bit.','比如我提前一秒按了录像，还能听见我在那儿问，哎，往哪儿走？这一下别剪掉。',
      'What if you hear me pick a direction and the next shot immediately proves me wrong?','要不每次我一说往哪边走，下个镜头就让我立刻打脸？'],
    ['camera',/运镜|镜头|视角|相机|camera|viewpoint|point of view/i,null,
      'I’m following that one thing with my eyes and the camera decides I’m suddenly interested in the wall.','我眼睛正跟着那东西走，镜头突然觉得我对旁边那堵墙很感兴趣。',
      'Where am I looking when I turn? That’s what I want the shot to follow.','转过去那会儿我眼睛在追什么，镜头就得跟住什么。'],
    ['weight',/赛车|物理|悬挂|轮胎|漂移|碰撞|重力|驾驶|刹车|手感|physics|\btires?\b|brak(?:e|ing)|grip\b|drift|gravity|collision|suspension/i,null,
      'I let go and everything stops at the same time. Where did all that weight go?','我一松，所有东西同一瞬间都停了。刚才那股分量跑哪去了？',
      'I’m looking at how much of the movement is still there after my hand comes off.','我想看手松开以后，那个劲儿还剩下多少。'],
    ['numbers',/表格|数据|统计|图表|销量|预算|excel|spreadsheet|graph|chart|reporting|metrics|budget|revenue|statistics/i,null,
      'My eyes go all the way across to the number and then all the way back. Which one was I even looking at?','眼睛一路扫到数字那头，再一路扫回来。刚才我看的是哪一项？',
      'I want to see the difference and still know exactly what I’m comparing.','第一眼能看出差多少，还得知道是哪两项在比。'],
    ['palette',/配色|颜色|色调|深色|夜间模式|对比度|color|colour|palette|dark (?:mode|theme)|contrast/i,null,
      'I put the colors next to each other and now the thing I have to read is the first thing that disappears.','颜色一放到一起，最先看不清的偏偏是我要读的那块。',
      'I’m looking at what my eyes pick up first when those colors are actually together.','我要看的是这些颜色放在一起，我先看到哪儿。'],
    ['control',/按钮|鼠标|拖拽|快捷键|热键|悬浮|交互|button|mouse|drag|hotkey|shortcut|hover|click|keypress/i,null,
      'I press it and my finger’s already coming back down. Did I just do that once or twice?','我按了一下，手指都准备再按了。我到底按成了一次还是两次？',
      'One movement of my hand and I should know what that movement did.','我手动一下，就该知道这一下干了什么。'],
    ['layout',/首页|主页|网站|界面|弹窗|页面|菜单|排版|布局|工具栏|面板|侧边栏|仪表盘|website|menu|dashboard|home ?page|layout|landing page|popup|interface|\bUI\b|toolbar/i,null,
      'I open it and my eyes go up there, but my hand goes down here. Why am I looking in two places?','我打开，眼睛先往上看，手却往下走。怎么分两头了？',
      'I want the thing I came here for to be the first thing I see.','我进来是干什么的，第一眼就得看得见。'],
    ['journey',/行程|旅行|旅游|[几一二两三四五六七八九十0-9]+日游|攻略|自由行|路线规划|itinerary|road trip|trip to|vacation|travel plan/i,null,
      'Those two places look close on a map. Okay, now I’m standing outside the first one. How long till I’m actually at the next one?','图上这俩地方挨得很近。行，现在我从第一家出来，真走到下一家得多久？',
      'I’m thinking about the time I get to spend there after all that moving around.','我是想知道这么走一通，最后还有多少时间真能玩。'],
    ['writing',/翻译|邮件|文案|小说|剧本|润色|台词|文章|简历|email|copywriting|translate|novel|rewrite|dialogue|article|resume\b/i,null,
      'I read it out loud and halfway through I stop. Would the person who started that sentence actually finish it like that?','我念到一半就停了。开头那个人说话，真会这么收尾吗？',
      'I want to hear the person behind the words all the way to the last line.','从第一句念到最后一句，都得听得出来是谁在说。'],
    ['code',/接口|函数|模块|架构|插件|脚本|重构|代码|程序|refactor|function|module|\bscripts?\b|\bcode\b|cache\b|plugin|\bapi\b/i,null,
      'I follow the value in, then I follow it back out and it’s different. Where did it change?','我跟着这个值进去，再跟着它出来，已经变了。在哪儿变的？',
      'I want to be able to point at the exact place where that happens.','我得能指给你看，事情是在具体哪一步发生的。'],
    ['art',/海报|插画|照片|图标|封面|图片|壁纸|设计图|logo|poster|icon|photo|illustration|thumbnail|wallpaper/i,null,
      'I’m scrolling and my finger goes back up before I’ve even read anything. What made me go back?','我刷过去了，字还没读，手指已经往回划。刚才什么东西把我拽回去了？',
      'That first glance, before I even get close enough to see the details, is what I’m talking about.','我说的就是第一眼，还没凑近到能看清细节那一下。'],
    ['play',/游戏|玩家|关卡|地图|地形|玩法|\bgame\b|gameplay|level design|terrain|map editor|player movement/i,null,
      'I’m in. Now what do I actually want to do first? I’m already moving before I’ve figured out the words for it.','好，我进去了。我第一下想干什么？嘴里还没说清，手先动了。',
      'I want to see what makes me say one more time when I was just about to leave.','我想知道我正准备退的时候，什么东西能让我又说一遍，再来一次。'],
    ['choice',/对比|比较|怎么选|优缺点|哪个好|compare|\bvs\b|trade.?offs|which is better/i,null,
      'I hear the good part of each one and now I’m more confused than when I started.','我把两边的好处都听了一遍，怎么更选不出来了？',
      'Put me in the same situation with each one. What do I give up either way?','放在同一件事上，换个选择我得舍掉什么？']
  ]
  function detect(rows) {
    const hits=[],limits=[]
    let previous='',prior=''
    for(const row of rows) {
      if(row.dismissed || row.cue || !['self','adopted'].includes(row.source))continue
      const raw=mask(row.text).trim()
      if(!raw)continue
      if(constrained(row.text) || prior && /^(?:or |也别|也不)/i.test(raw)){
        limits.push(row.text)
        prior='limit'
        previous=''
        continue
      }
      prior=''
      const s=raw.replace(/(?:\s+(?:without|except|but (?:do not|don’t|don't|keep))\b|(?:不要|禁止|不改|别动|保留)).*$/i,'')
      const linked=previous && /^(?:it |then |and |就|会|结果|然后|一|它|光标|鼠标|突然|马上)/i.test(s)?previous+' '+s:s
      previous=s
      const color=ink.exec(linked)
      const weight=(id,rank)=>id==='vanish'?-5:id==='failure' && !/\blogin bug\b|登录错误/i.test(linked)?-4:failures.has(id)?-3:
        id==='palette' && (color || /配色|颜色|\bcolou?r\b/i.test(linked))?-2:rank
      const choices=[]
      for(const [rank,[id,re,condition]] of rules.entries()) {
        const match=id==='palette' && color?color:re.exec(linked)
        if(!match || condition && !condition.test(linked)) continue
        choices.push({id,rank,match})
      }
      const best=choices.sort((a,b)=>weight(a.id,a.rank)-weight(b.id,b.rank))[0]
      if(best) {
        const {id,rank,match}=best
        const focus=linked.replace(/^(?:(?:帮我|给我|把|将|能不能|请|修改|开发|添加|做个|做一个|写一个|写一份|只分析|为什么|创建|我想|修复|优化|改进|调整|这个|一下)|(?:(?:please|fix|build|make|create|change|show|improve|optimi[sz]e|the|a|an|add|design|write|plan|compare|give me|refactor) ))+/i,'').trim()
        const label=focus.split(/(?: 鼠标| 光标| 它|的时候|后就|突然|老是|怎么|改成|改为|换成|时就| when | after | that | which | to | on | (?:load faster|smoother|easier|faster|more readable|is|are|keeps?|doesn['’]t|won['’]t)(?= |$))/i)[0].trim()
        const visible=row.text.replace(literal,x=>/^\d/.test(x)?x:' '.repeat(x.length))
        const quantity=visible.match(number)?.[0]||''
        hits.push({id,rank,focus:label && label.length<=42 && !/\s{2,}/.test(label) && (id==='palette' && color || label.toLowerCase().includes(match[0].toLowerCase()) || /\b(?:dashboard|menu|button|page|screen|panel|app)\b/i.test(label))?label:match[0],quantity,clause:row.text})
      }
    }
    // Preserve input order within a tier. A concrete malfunction beats a broad setting.
    hits.sort((a,b)=>Number(failures.has(b.id))-Number(failures.has(a.id)))
    const main=hits[0]
    return main?{...main,secondary:hits.find(x=>x.id!==main.id)?.id||'',limits}:null
  }
  function words(situation,english){
    const rule=rules[situation.rank]
    return english?[rule[3],rule[5]]:[rule[4],rule[6]]
  }
  return {mask,detect,words,constrained,ids:rules.map(row=>row[0])}
})()
if(typeof module!=='undefined')module.exports=LocalScenes
