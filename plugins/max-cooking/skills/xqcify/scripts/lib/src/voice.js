// Each scene owns its misunderstanding, response and callback. No cross-topic phrase shuffle.
function stageVoice({p,brief,info,language,pick,localize,script,show}) {
  const {J,U,I,C,E} = p.levels
  if(script.sketch)script={...script,key:'open',tiny:false,burst:'',sceneBurst:false,pivot:'',close:''}
  const en = language==='EN'
  const t = (a,b) => en ? a : b
  const said = t
  const source=info.effective
  const join = (...items)=>items.filter(Boolean).join(en?' ':'')
  const paragraphs=[]
  const line = (...items)=>{ const s=join(...items); if (s) paragraphs.push(s) }
  const one=script.one, short=one || E<=2, long=E>=7, seen=C>=5 && I>1
  const energy=J>=7, hot=J>=8 && long
  const q='\uE020' // private emphasis slot, never inferred from arbitrary user text
  const notices=[]
  const choose=(key,...pairs)=>t(...pick(info.scene+key,...pairs))
  const hurry=(a,b)=>energy && !short && said(a,b)
  const rally=script.rally?.mass?'':show.call(script)
  const assignments={}
  const actual = info.evidence.filter(r=>!r.dismissed && !r.cue)
  const fits = rule=>actual.every(r=>rule.test(r.text))
  const safe = s=>String(s).replaceAll(q,'').trim()
  const literal = s=>{
    const v=safe(s).replace(/(?:(?:SIM\s+)?CHAT\s*\d*|弹幕\s*\d*)\s*[:：›>]\s*([^\n。!?！？]+)/gi,
      (_,idea)=>t('I heard somebody suggest “'+idea.trim()+'”. I haven’t approved that','我听到有人提议“'+idea.trim()+'”，我还没采纳'))
    const tr=localize(v,language)
    if(tr.partial && !notices.length)notices.push('词库未收录部分表达，已保留原句。')
    return tr.text
  }
  const allowed = !info.literal.length && !info.reported.length && !info.hold &&
    !['ask','compare','review','progress','quote','explore','reassign'].includes(info.act)
  let used=true

  function generator() {
    if (short || I===1) {
      line(t('Build me an xQc word generator that turns my rough input into one prompt I can send.', '给我做个 xQc 词汇生成器，把我随口说的想法变成一条可以直接发出去的提示词。'),rally)
      return
    }
    const mode=p.seed%3
    script.story=['rain','landing','elevator'][mode]
    // Independent readings of a scene. An interruption and the test it provokes stay together.
    const reading=Math.floor(p.seed/3)
    const detailed=Boolean(reading & 8), returnEarly=Boolean(reading & 16)
    const opener=(...choices)=>J===7 ? said(...choices[reading % choices.length]) : script.mic
    if (mode===2) {
      line(opener(['Look. One sentence.','看，就一句。'],['Yo, yo, listen.','听我说，听我说。'],['Okay, one mic.','行，先听我说。'],['I’ve got a test for you.','给你出道题。']),
        t('I need an xQc word generator. I give it, uhhh… “Make the elevator faster.”','我要个 xQc 词汇生成器。我给它一句，呃……“电梯快点。”'),
        long && t('That’s a terrible prompt.','这提示词烂透了。'),
        long && said('Wait. Keep it.','等一下，别删。'))
      line(J===10 && t('Door, floor, button, light, I’m up, I’m down, I’m— WAIT! I haven’t even pressed it!','门，楼层，按钮，灯，我上去了，下来了，我——等下！我都还没按呢！'),
        t('Let me try that louder. MAKE THE ELEVATOR FASTER.','我再喊一遍。电！梯！快！点！'),
        t('Cool. I’m louder. Where am I?','行，我嗓门大了。那我人在哪儿？'),
        hot && said('Brother.','哥们。'),t('I’m still in the lobby.','我还在大堂。'))
      if (E>=4) line(hurry('Look, look.','看好了。'),
        t('I push the button.','我按一下按钮。'),
        seen && (detailed ? t('Nothing. I push it again. Ding. Did that ding belong to the first press or the second one?','没反应。我又按一下。叮。这一声叮算第一次的，还是第二次的？') :
          t('No light. My finger’s already coming back for another press when the button lights up.','灯没亮。我手指都要戳第二回了，灯才亮。')),
          t('How fast is the ride? I couldn’t tell you. I haven’t gotten IN.','它上去有多快我哪知道？我还没进去呢！'))
      if (E>=5) line(hot && said('No, no, hold on.','不不不，等下。'),
        t('When I said faster, I meant I wanna know you heard the FIRST press.','我刚说快点，其实是想知道第一次按下去你听见了。'),
        U>=7 && t('Input feedback. I’m talking about input feedback.','输入反馈。我说的是输入反馈。'),
        long && t('See how far I had to go to find that word?','我绕了这么远才找到那个词，懂吗？'))
      line(hurry('Lock it in.','就这个。'),rally,
        t('Build me the thing that takes “make the elevator faster” and gives me that whole argument back as ONE prompt I can paste into another AI.','做个生成器，我输入“电梯快点”，它把刚才那通争论写成一条能直接贴给另一个 AI 的提示词。'))
      if (long) line(returnEarly ? t('If you ask me for the whole story first, I’m pressing that '+q+'button twice again.','你要先找我要整段故事，我又得戳两下那个 '+q+'按钮了。') :
        t('If I have to type the lobby, the button AND the second press, I’m the '+q+'word generator.','大堂、按钮、第二下都得我自己写，那我才是那个 '+q+'词汇生成器。'))
    } else if (mode===0) {
      line(opener(['Wait, I’ve got one.','等等，我想到了。'],['Listen to this.','听听这句。'],['Okay, try this on me.','来，拿我试。'],['One mic.','先听我讲。']), t('Build me an xQc word generator. Here, I’ll give you the entire prompt.','给我做个 xQc 词汇生成器。来，全部提示词就这么多。'),
        t('“Turn down the rain.”','“雨小一点。”'))
      line(J===10 && t('Rain in my eyes, rain in my ears, I want the rain, I want the— WHICH RAIN?','眼睛里是雨，耳朵里是雨，我说雨，我说——哪个雨啊？！'),
        t('Turn it down, right? I mute it.','小一点是吧？我把声音关了。'),
        seen && detailed ? t('My speakers go dead. There’s still an entire ocean between my cursor and the button.','音箱哑了。我的鼠标和按钮之间还隔着一片海。') :
        seen ? t('Dead quiet. I can hear my mouse click. Still can’t see where I’m clicking.','死寂。鼠标响一下都听得见。可我还是看不清我点哪儿了。') :
          t('I can’t hear a drop. I can’t SEE anything either.','一滴雨都听不见。我也什么都看不见。'))
      if (E>=4) line(hurry('Wait, wait.','等等，等下。'),
        t('Put the sound back. I liked the sound.','把声音给我开回来。我喜欢那个声音。'),
          t('I want less rain in my eyes and just as much in my ears.','眼前的雨少一点，耳朵里的雨一滴也别少。'))
      if (long) line(said('Look, look.','看啊。'),
        t('I said four words. We’re already arguing about two different kinds of rain.','我说了四个字，已经在为两种雨吵架了。'),
        U>6 && t('Same word, two separate controls.','一个词，两套控制。'),
        hot && said('You understand?','听懂了吗？'))
      line(rally,t('Give me a generator where I type “turn down the rain” and get ONE pasteable xQc prompt that catches that mix-up.','让我打进“雨小一点”，吐出一条能把这层误会讲明白的 xQc 提示词，直接能用。'),
        long && (returnEarly ? t('All I typed was rain. It better give me my '+q+'sound back.','我输的只有雨。它得给我把 '+q+'雨声找回来。') :
          t('The argument is the '+q+'output.','吵起来的那一整段才是 '+q+'输出。')))
    } else {
      line(opener(['I can show you.','我演给你看。'],['One mic, one mic.','都等一下。'],['Okay, hear me out.','听我讲完。'],['Yo, I know the exact test.','哎，我知道该怎么试了。']),t('I want an xQc word generator. Say I type “make the jump heavier.”','我要个 xQc 词汇生成器。比如我输入“跳起来重一点”。'))
      line(J===10 && t('Weight, wait, WEIGHT! His shoes, his knees, I got the word, I got the—','重，重，重！鞋，膝盖，想到了，那个词就是——'),
        t('I could put a backpack on the guy.','我试着给这人背个包。'),
        t('I jump. Same jump. Now I’m going to school.','我一跳，跟刚才一模一样。现在我倒是能去上学了。'))
      if (E>=4) line(hurry('Wait a minute.','等会儿。'),t('Take it off. I go up, I come down.','包摘了。我跳起来，落下去。'),
        seen && detailed ? t('My shoes hit first. My knees have to catch the rest of me.','鞋底先拍在地面上，然后膝盖往下一沉才把我接住。') :
        seen && t('My feet hit the ground and the rest of me gets there a beat later.','脚已经着地了，身子晚半拍才压下来。'),
        t('THERE. I meant the landing.','对！我说的是落地那一下。'))
      if (long) line(t('I could’ve typed “landing.”','我本可以直接写“落地”。'),
        t('Brother, when I started that sentence I didn’t KNOW I meant landing.','哥们，我开口的时候根本不知道自己想说的是落地。'))
      line(rally,t('Build the generator. Give it my clumsy little sentence and let it talk its way to a single prompt I can paste.','给我把生成器做出来。喂给它一句笨话，让它自己一路说到能直接粘贴的一条提示词。'),
        long && (returnEarly ? t('“Jump” goes in. “Landing” comes out. That’s the whole '+q+'point.','进去是“跳”，出来是“落地”，这才是 '+q+'重点。') : t('Make it find the '+q+'landing.','让它自己找到那个 '+q+'落点。')))
    }
  }

  function hallway() {
    const veto=/怪物|monster/i.test(source)
    const ban=veto && t('No monster.','别出现怪物。')
    if (short) return line(t('Give me three hallway shadows. When I stop, two stop and the third takes one more step.','走廊里给我三道影子，我停下时，两道停下，第三道多走一步。'),ban,rally)
    const heel=p.seed%2===0
    line(hurry(heel?'Okay, watch my feet.':'Yo, count with me.',heel?'来，看我的脚。':'跟我数。'),
      t('I want three shadows in the hallway.','走廊里我要三道影子。'),
      seen && t('I’m walking. Left, right, left.','我往前走，左，右，左。'),
      t('I stop. Two stop with me. The third takes one more '+q+'step.','我停了。两道跟我一起停。第三道多走了 '+q+'一步。'))
    if (E>=4) line(heel ? t('Wait. I’m watching the wrong feet. Mine have already stopped.','等等，我盯错脚了。我自己的脚早停了。') :
      t('One. Two. Thr— why am I still counting if I’m standing still?','一、二、三……我人都站住了，怎么还在数？'))
    if (long && I>1) line(t('If they all land late, I’ll think I’m lagging.','要是全晚了，我会以为自己卡了。'),
      t('The first two prove I stopped.','前两道就是我已经停下的证据。'))
    line(ban,rally, t('Let the last one finish that step while I’m standing still.','就让我站在原地，看最后一道把那一步走完。'))
  }
  function light() {
    const first=/第一张|first|picture (?:1|one)/i.test(source)
    const chair=/椅子|chair/i.test(source)
    const framing=/构图|composition/i.test(source)
    const change=t('In the second image, change only the lighting.','第二张只调灯光。')
    const fixed=join(chair && t('Leave the chair exactly where it is.','椅子原地不动。'),framing && t('Keep the composition intact.','构图别动。'))
    line(first && t('Keep the first image.','第一张留着。'),change,short && fixed,short && rally)
    if (short) return
    if (chair) line(t('I’m going back and forth between the two versions of picture two. If the chair jumps, I’ll see it.','我把第二张的前后两版来回切。椅子挪没挪，我一眼就看出来了。'))
    else line(t('I flip back to the original. I should be able to do that without the frame jumping.','我切回原图，画面别跟着跳一下。'))
    if (long && chair && C>=5) line(t('I’m looking right at the edge of that seat. The light can cross it. The edge stays put.','我盯着椅沿。光可以从上面扫过去，椅沿得待在原地。'))
    line(rally,fixed || t('Just the light in picture two.','只动第二张的光。'))
  }

  function mesh() {
    const real=info.reported[0]
    const intro=real ? real.speaker==='chat'?t('Chat suggested Meshy.','弹幕提了 Meshy。'):t('Someone told me to try Meshy.','有人跟我说用 Meshy。') :
      t('About Meshy.','说到 Meshy。')
    const ban=info.hold && t('Don’t install any plugins yet.','先别装插件。')
    const question=U<=3 ? t('How do I get that mesh into my game?','这个网格怎么弄进我的游戏里？') :
      t('Where does the mesh actually enter the game engine?','这个网格到底在哪一步进入游戏引擎？')
    line(hurry('Okay, listen.','听我说。'),intro,question,short && ban)
    if (short) return
    if (U<=3) {
      line(t('I’m trying to picture the drag-and-drop part.','我在想拖进去这一步。'),
        said('Uhhh…','呃……'),p.seed%2 ? t('Do I drag the little guy into the game, or am I supposed to put the whole game into Meshy?','我是把小人拖进游戏，还是把整个游戏拖进 Meshy？') :
        t('What am I holding with my mouse? The little guy? A file? Where do I let go?','我鼠标抓着什么呢？那个小人？一个文件？我在哪儿松手？'))
      if (long) line(t('Walk me through the bit between seeing him over there and seeing him in my game.','从我在那边看见他，到他出现在游戏里，中间到底怎么走，带我过一遍。'))
    } else if (U>=8) {
      line(t('Let me separate two things here.','我想把两件事分开问。'),
        t('How does a file export and import compare with plugin sync, if that’s even supported?','文件导出再导入，和插件同步各有什么限制？前提是它支持同步。'))
      if (E>=5) line(p.seed%2 ? t('If I edit that mesh, which route lets me update the same asset?','改了网格以后，哪条路能更新同一份资源？') :
        t('On reimport, what happens to the existing material assignments?','重新导入时，原来的材质关联会怎样？'),
        info.unknown.includes('引擎') && t('If that depends on the engine, ask me which one.','如果取决于引擎，先问我用的哪一个。'))
    } else line(
      t('Okay, which side am I on when I click? Am I exporting a file from Meshy or importing one in the engine?','那点的时候我在哪边？是在 Meshy 里导出文件，还是在引擎里导入？'))
    line(ban)
  }

  function player() {
    const stamp=source.match(/\d+:\d+(?::\d+)?|\d+(?:\.\d+)?\s*(?:秒|seconds?|s\b)/i)?.[0]
    const time=stamp && (en?stamp.replace(/\s*秒/,' seconds'):stamp)
    const fix=info.act==='edit' || /从头|重头|beginning|restarts/i.test(source)
    const task=fix?t('Fix resume in my player.','修一下播放器的续播。'):t('Build me a web player that resumes right where I pause it.','给我做个能从暂停位置接着看的网页播放器。')
    const point=time || t('that exact spot','刚才那个位置')
    if (short) return line(task,fix && t('Resume from '+point+' instead of starting over.','从'+point+'继续，别从头播。'),rally)
    const sound=I>1 && p.seed%2
    line(!fix && task,hurry('Watch this.','看我操作。'),
      time?t('I pause at '+time+'.','我在'+time+'按暂停。') :
        sound ? t('I pause right in the middle of a word.','我挑他说到一半的一个词按暂停。') :
          t('I hit pause. My finger’s right on that spot on the progress bar.','我点暂停，手指就按在进度条那个位置。'),
      t('I hit play.','再点播放。'),
      fix && t('Why am I back at the '+q+'beginning?','怎么又回到 '+q+'开头了？'))
    if (sound && !time && E>=4) line(t('I want the other half of the word.','我要听见那个词的后半截。'))
    if (long && U>=7) line(t('The playhead and the first frame I actually see have to agree.','进度条停的位置和重新播出的第一帧得对上。'))
    line(fix && task,rally, t('Pick me up at '+point+'.','从'+point+'接着播。'))
  }

  function bakery() {
    const flake=p.seed%2
    const task=t('Make me a bakery homepage where the croissant in the hero photo feels close enough to touch.','给我做个面包店主页，主图里的可颂要近到伸手就能碰到。')
    if (short || I===1) return line(task,rally)
    line(t('I need a homepage for my bakery. Bring that croissant in the hero photo right up to me.','给我的面包店做个主页。主图里的可颂给我挪近点。'),
      seen && t('Closer. I can count the layers.','再近点。我都能数清它有几层了。'))
    if (flake) {
      line(t('I zoom in. Now I’ve lost the croissant.','我放大一下。完了，看不出是可颂了。'),
        t('Wait. Back up till I can just get a fingernail under that first layer.','等等，退到我刚好能用指甲挑起第一层的位置。'))
      line(rally,t('That’s the photo. Make me want to peel the corner off.','就用这个距离拍。让我忍不住想掀掉那个角。'))
    } else {
      line(t('I go to scroll.','我抬手准备往下滑。'),
        t('Hold on. I’ve got my thumb under the tip of the croissant. I’m trying to pick it up.','等下，我拇指垫在可颂尖儿底下。我是想把它拿起来。'))
      line(rally,t('I reached for breakfast before I reached for the page. Give me THAT close-up.','我想先拿早餐，才想起来要滑网页。主图就要这么近。'))
    }
  }

  function chest() {
    const noText=/不要字幕|无字幕|别加字幕|不要文字|no (?:text|subtitles|captions)|without (?:captions|text)/i.test(source)
    const veto=noText && t('No captions.','不要字幕。')
    const task=t('Design the opening shot for a rare chest. Other players should recognize it from far away.','设计一个稀有宝箱的开箱镜头。其他玩家离得很远也得认出来。')
    if (short || I===1) return line(task,veto,rally)
    const far=p.seed%2===0
    line(hurry('Yo, listen, listen.','听好了。'),task,
      far?t('I’m the guy way over there.','我是站在老远那边的玩家。'):t('Hand me the camera. Now walk it backwards. Keep going.','镜头给我。往后退，接着退。'))
    line(t('From here I can barely make out the lid.','到这儿我连盖子都快看不清了。'))
    if (C>=5) line(far ?
      t('Say the lid cracks open and for half a beat the entire horizon has that same split down the middle.','比如盖子掀开一条缝，远处整条地平线也跟着裂开半拍。') :
      t('What if the lid rises and its outline hangs in the air a beat after it stops?','比如箱盖抬起来，停住了，轮廓还在空中多留半拍。'),
      long && t('I’ve already turned around. I still don’t know what was inside it.','我人已经转过去了，可我还不知道里面是什么。'))
    line(veto,rally,t('I want a player that far out to know it’s rare before they take one step closer.','我要那么远的人一步都不用挪，就知道开出稀有了。'))
  }
  function login() {
    const api=/existing api|原有接口|保留接口/i.test(source)
    const test=/one regression test|一个回归测试/i.test(source)
    line(t('Fix the login bug.','修复登录错误。'),api && t('Keep the existing API.','保留现有接口。'))
    if (!short && test) line(t('I can log in once. That tells me it worked once.','我登上去一次，只能说明这一次登上去了。'),
      t('I want one regression test that catches this exact failure before the fix and passes after it.','我要一个回归测试，修之前抓住这次失败，修完再跑就过。'))
    else if (test) line(t('Add one regression test.','加一个回归测试。'))
    line(rally)
  }

  // On a new brief these are illustrations, never replacements for its requirements.
  function tryInput() {
    const {action,subject}=info.observation
    const verb=action.replace(/^按(?:下|住)?/,'press ').replace(/^(?:点击|点一下|轻触|点)/,'tap ').replace(/^松开/,'release ')
    const when=en?verb:action
    if (/twice|double[- ]?(?:clicks|fires|triggers)|两次|双击|重复/i.test(source)) {
      line(hurry('Watch my hand.','看我的手。'),t('I '+when+' once. Then I take my hand clean off.','我'+when+'一次。然后我的手就完全拿开了。'),
          t('Count the inputs. One. Now count what happens. Two.','数一下输入。一次。再数反应。两次。'))
      line(U>=7 ? t('Where does that one input become two events?','这一次输入是在哪儿变成两次事件的？'):
        t('I want one response to that one press of '+subject+'.','我只按了一次 '+subject+'，就该只响应一次。'))
      return
    }
    line(hurry('Look, look.','看这一下。'),
      t('I '+when+'.','我'+when+'。'),
        t('My hand’s already going back to '+subject+'. Wait. Why am I doing it twice?','我的手又回到 '+subject+' 上了。等等，我为什么要来两次？'))
    line(U>=7 ? t('Can you walk that first input all the way to the first visible change?','从第一次输入到第一个看得见的变化，能给我过一遍吗？'):
      t('Let me tell what happened the FIRST time.','让我第一次就看懂发生了什么。'))
  }
  function tryDash() {
    const brake=/停止|刹车|结尾|收尾|end of|stopping|brak/i.test(source)
    const timing=p.seed%2===0
    if (brake) {
      line(t('I dash to the edge and let go.','我冲到边上，松手。'),
        t('It’s the bit where I tell it to STOP that I’m trying to feel.','我要感受到的是我让它停下的那一刻。'))
      return
    }
    if(script.burst) line(script.burst)
    else line(hurry('Look, look.','看好。'),t('I hit dash.','我按下冲刺。'),
        t('Say I double the speed.','比如我把速度翻倍。'),
      timing ? t('I get across the room twice as fast. Why am I still waiting for my foot to leave the floor?','我穿过房间快了一倍，怎么还在等脚离开地面？'):
        t('Nice. I hit the wall sooner. I still left late.','很好，我更早撞墙了。起步还是慢。'))
    line(hurry('Wait, hold on.','等等。'),
      U>=7 ? t('Is the delay in the input, the startup frames or the movement itself?','这个延迟在输入、起手帧，还是实际位移？'):
        t('Did I mean faster, or did I mean sooner?','我刚才说的快，是跑得快，还是动得早？'),
      seen && t('My thumb comes down. Which frame tells me I’m gone?','我拇指压下去，哪一帧能让我知道已经冲出去了？'))
    if (long) line(t('That first inch is where I’d look for the '+q+'difference.','换我就盯着冲出去那 '+q+'第一寸。'))
  }

  // Narrow coverage on purpose. Unrecognized qualifiers are more important than a polished skit.
  const eligible = allowed && !/\d|第[四五六七八九十]|另外|还要|同时|除了|以及|而且|并且|但是|必须|except|also|instead|without changing/i.test(source)
  const generatorRequest=/^(?:(?:(?:please )?(?:I need|I want|build(?: me)?|make(?: me)?|create)(?: an?)?\s+)?xqc(?:[- ]style)? (?:word|prompt) generator|(?:请|帮我|给我|我想要|我想|我要|做|制作|创建|开发|一个|个|\s)*xqc\s*(?:风味|风格|式)?的?\s*(?:词汇|提示词|文字)生成器)\s*[.。!！]?$/i
  if (eligible && info.scene==='generator' && generatorRequest.test(source)) generator()
  else if (eligible && info.scene==='hall' && /走廊|hallway/i.test(source) && /三道|三个|three/i.test(source) &&
    fits(/^(?:走廊里?(?:只有|有|只要|仅有)?三(?:道|个)(?:影子|人影)|玩家(?:一停|停下时?)|(?:玩家一停)?第三(?:道|个)(?:影子)?(?:再走|多走)一步|不要(?:出现)?怪物|别出现怪物|没有怪物|no monster[s]?|three shadows in (?:the|a) hallway|when the player stops|the third (?:one |shadow )?takes one more step)$/i)) hallway()
  else if (eligible && info.scene==='light' && fits(/^(?:第一张(?:留着|保留|不动)|保留第一张|第二张只(?:换|调|改|调整)(?:灯光?|光线)|只(?:换|调|改|调整)灯光?|(?:椅子|构图)(?:别动|不动|保持不变)|(?:不要动|别动|保留)(?:椅子|构图)|keep the first (?:picture|image)|(?:in )?the second image|(?:only (?:change|adjust)|(?:change|adjust) only) the light(?:ing)?(?: in the second image)?|leave the chair (?:alone|where it is))$/i)) light()
  else if (info.scene==='mesh' && !info.literal.length && !info.adoptedTools.length &&
    fits(/^(?:(?:有人跟我说|有人说|chat\s*说|弹幕说|有人建议|朋友建议)\s*(?:用|试试)\s*meshy|(?:那|那么)?(?:这个)?网格怎么进(?:入)?游戏[？?]?|先别装插件|someone (?:suggested|told me to use) meshy|how (?:do i get the mesh into|does the mesh get into) (?:my|the) game\?|don['’]t install (?:the plugin|plugins) yet)$/i)) mesh()
  else if (info.scene==='plugin' && /^(?:能不能|请)?解释插件怎么接[？?。，, ]+先别装[。！!]?$/i.test(source)) {
    line(t('Can you explain how to connect the plugin?','能不能解释一下插件怎么接？'),
      !short && (U>=7 ? t('Which side provides the interface and what does the other side need to expose?','哪一边提供接口，另一边需要暴露什么？') : t('What plugs into what, exactly?','到底是哪一头接哪一头？')),
      t('Don’t install it yet.','先别装。'))
  } else if (info.scene==='resume' && allowed && /^(?:(?:请|帮我)?修复播放器(?:在?\s*(?:\d+:\d+|\d+\s*秒)\s*)?暂停后继续(?:播放)?会从头播放的问题|我想做个玩家点暂停后还能继续看的网页播放器|fix (?:the )?(?:media |video )?player (?:that )?restarting (?:from the beginning )?on resume)[。.!！]?$/i.test(source)) player()
  else if (eligible && info.scene==='bakery' && fits(/^(?:做一个面包店主页|主图要让人觉得可颂触手可及|make (?:me )?a bakery homepage|the croissant should feel close enough to touch)$/i)) bakery()
  else if (eligible && info.scene==='chest' && /很远|远处|far away/i.test(source) && fits(/^(?:设计一个稀有宝箱开箱镜头|不要字幕|其他玩家离很远也能认出来|design (?:the|an) opening shot for a rare chest|no captions|other players should recognize it from far away)$/i)) chest()
  else if (eligible && info.scene==='login' && fits(/^(?:fix the login bug|keep the existing api|add one regression test|修复登录错误|保留接口|加一个回归测试)$/i)) login()
  else if (/^想想看[，,]先不动手[，,]就让\s*chat\s*随便提[。!！]?$/i.test(source)) line(t('Let Chat throw ideas around. I just want to hear them. Hold off on building anything.','先听 Chat 随便提。我想听听有哪些可能，先别动手。'))
  else used=false

  if (!used) {
    const original=literal(source)
    const single=one
    const adviceOnly=info.reported.length && !actual.some(r=>r.source==='adopted')
    const intro=short || J<4 || source.length>650 ? '' : info.act==='ask' ?
      choose('ask',['Wait, walk me through this.','等等，带我走一遍。'],['Okay, I’m stuck here.','好，我卡在这儿。']) :
      info.act==='quote' ? t('Give me a quote for this.','我想请你报个价。') :
      info.act==='progress' ? t('Show me where this stands.','让我看看现在到哪了。') :
      script.mic
    if (adviceOnly && !info.hold && !info.acts.length && !single) {
      line(original, t('That’s a suggestion I heard. I haven’t approved any changes.','这是我听到的提议，我还没同意动任何东西。'))
    } else {
      line(!single && info.scene!=='dash' && intro,original)
      if (!single && !short && !info.limitsOnly && !adviceOnly && source.length<650 && !info.hold && !info.literal.length &&
          (script.context || !/^(?:open|quote|ask|compare|review|progress|explore|reassign)$/.test(info.act))) {
        const canTry=I>=3 && E>=4 && !/不许|禁止|不要加|不要改|别动|do not change|don't change|no new|no extra/i.test(brief.fixed || '')
        if (canTry && info.scene==='dash') tryDash()
        else if (canTry && script.context && script.macau){
          const {setup,turn,callback,work,chat}=script.macau
          line(t(...setup))
          line(t(...turn))
          if(rally)line(rally)
          line(t(...callback))
          const [focusA,focusB,closeup]=en?work:work.slice(3)
          Object.assign(assignments,{focusA,focusB,closeup})
          for(const round of script.rounds)for(const hit of round.hits){
            if(hit.occurrence)continue
            const row=chat[hit.index]
            assignments[hit.id]=en?row.slice(0,2):row.slice(2)
          }
        }else if (canTry && script.context && (!info.observation || !['control','layout'].includes(script.key))) {
          const {quantity,focus}=script.context
          const beats=script.everyday?.beats || script.context.beats
          const anchor=quantity || (en && /\p{Script=Han}/u.test(focus)?'':focus)
          const imagine=script.everyday || J<=4?'':choose('imagine',['So, say I’m using it, right?','就当是我在用，对吧？'],['And I’m like, I’m like, okay.','然后我就在想，我就想，行。'],['So now I’m trying it for myself.','好，我自己来试一下。'])
          line(script.burst || (J>=8 && script.pivot?script.pivot:imagine),!script.sceneBurst && beats[0])
          if(E>=5) {
            const point=script.everyday || J<=4?'':script.burst && long?choose('recover',
              ['So now you know why I was trying to find the word for this.','所以现在你知道我刚才为什么一直在找那个词了吧。'],
              ['And look, this is what, dude, this is what I was trying to say before I cut myself off.','好，我要说的，哥们，我刚才抢自己话之前想说的就是这个。'],
              ['Okay, so let me, like, let me actually finish the thought.','行，先让我，让我把刚才那句话说完。'],
              ['Wait, I know how to explain what I want.','等下，我知道怎么解释我要的感觉了。']):anchor && long && !original.includes('“'+anchor+'”') && choose('focus',
              ['And when I’m talking about “'+anchor+'” that’s literally what I’m talking about.','我嘴里一直在说“'+anchor+'”，说的就是刚才那一下。'],
              ['Now, when I say “'+anchor+'”, I mean, like, look at it from my end.','我刚才说的“'+anchor+'”，你从我这边看。'],
              ['Okay, back to “'+anchor+'”.','好，说回“'+anchor+'”。'],
              ['I said “'+anchor+'”. Okay. Here’s what I actually mean by that.','我刚说“'+anchor+'”。等一下，我说清楚点。'],
              ['You know what I’m saying?','明白我在说哪儿吗？'],
              ['Look, I’m trying to tell you what it feels like on my end.','你看，我一直在想怎么说我这边的感觉。'])
            line(point,beats[1])
          }
        }
        else if (canTry && info.observation && !/不要|别|don['’]?t|no |never|without/i.test(source)) tryInput()
        else if (canTry && /(?:\bbutton\b|按钮)/i.test(original) && !/不要|别|don['’]?t|no /i.test(original)) {
          line(t('I put my finger on that button.','我手指按下那个按钮。'),
            t('When I let go, can I tell it heard me?','松开的那一下，我能看出来它收到没有？'))
        }
        if (script.frames && canTry) {
          line(t(...script.frames[0]))
          line(rally,t(...script.frames[1]))
        } else if (script.sketch && canTry) {
          const [thought,finish]=show.sketch(script)
          line(thought)
          line(rally,finish)
        } else if (script.tiny && script.key==='play' && canTry) {
          if(script.rally?.mass)Object.assign(assignments,{
            focusA:t('the shortcut','近路'),focusB:t('the other route','绕远那条路'),
            closeup:t(long?'the moment the long way opens up':'the extra pay',long?'绕远那条路打开的瞬间':'多出来的那笔钱')
          })
            const request=p.replayVersion==='0.20'?paragraphs.at(-1):paragraphs.at(-1).replace(/([\p{L}\p{N}])$/u,'$1'+t('.','。'))
            paragraphs[paragraphs.length-1]=join(request,t('I want a game where messing up can be the best part of the run.','我想要那种搞砸了反而可能更好玩的游戏。'))
            line(t('Say I’ve got two ways to get there. Let the shortcut pay more if I pull it off.','比如去同一个地方有两条路，我想让成功抄近路的人多拿一笔钱。'))
            if(long)line(script.burst,t('If I miss it, let the long way open up. Give me a glimpse of what I would’ve missed if I’d taken the money.','如果没赶上，就让绕远的路打开。我要能瞥见刚才光顾着拿钱会错过什么。'))
            else if(script.burst)line(script.burst)
          line(rally,t('Give me a reason to take the long way on purpose next time.','让我下次心甘情愿绕一次远路。'))
        } else if (script.tiny && I>1 && E>=4) {
          if(script.burst) {
            line(script.burst)
            if(long)line(choose('recovery',
              ['And now I’m sitting here out of breath, dude. How am I out of breath? That was the SHORT version!','现在我坐这儿都喘不上气了。怎么就喘不上气了？我讲的还是精简版啊！'],
              ['Okay, so I’m gonna slow it down and say it again, because somehow I got to the end before I heard the beginning.','行，我现在得慢点再说一次。刚才开头还没听见，结尾已经过去了。'],
              ['So now I’m looking at it and I’m like, dude, I could’ve just said the thing again by now.','我现在回头一看，哥们，费这工夫我都能再说一遍了。']))
          } else if(J===9){
            line(choose('shortCircuit',
              ['I’m gonna read you the rest, I’m gonna— dude. I’m at the END already.','我接着往下念，我接着——哥们，已经到底了！'],
              ['I hit Enter and I’m still talk— wait, wait. That’s the WHOLE thing?','我敲了回车还在往下说——等等，这就全说完了？！']))
            if(long)line(t('I’m still trying to finish the sentence and you’ve already got the entire prompt.','我这句还没说利索，整条提示词已经到你那儿了。'))
          } else if(J>=7){
            line(J===7?t('I go to read the rest and I’m already at the period. Dude, I just started!','我准备接着往下念，已经到句号了。哥们，我才刚开始啊！'):
              t('I hit Enter, I look back, I’m like, where’d it go? I’m looking for a second line. There IS no second line!','我一回车，回头看，哪儿去了？我还在找第二行，根本就没有第二行！'))
            if(long)line(t('And now it’s taking me longer to explain how short it is than it took me to type it.','结果我解释这句话有多短，花的时间比打出来还长。'))
          } else {
            line(choose('brief',
            ['I hit Enter and my finger is still on the key. How did I already finish asking you for the entire thing?','我敲了回车，手指还压在上面，怎么整个活儿已经交代完了？'],
            ['I’m trying to read you the rest and I’m already at the period. Where’s the rest of it?','我正想把后面念给你听，已经到句号了。后面呢？'],
            ['I copied the whole thing and I thought I missed half of it. I went back to select all. Same line.','我全选复制，觉得自己少选了一半，回去重新全选。还是这一行。']))
          if(long) line(t('It took me longer to say “that’s the whole thing” than it took me to ask you to make it.','我说“这就是全部需求”花的时间，比说需求本身还长。'))
          }
          line(rally,t((J>=9?'':'That’s the whole brief. ')+original,(J>=9?'':'全部需求就这么多。')+original))
        } else if (rally && !script.macau) line(rally)
        if (script.context && ['ask','compare','quote','review'].includes(info.act) && canTry)
          line(info.act==='quote'?t('Okay, so what would that cost?','好，所以这个要多少钱？'):t('Okay, with that in mind, can you walk me through it?','好，带着刚才这点，你能给我讲讲吗？'))
      }
    }
    if (!notices.length && paragraphs.length===1 && language!=='ZH') notices.push('离线简译，未覆盖的细节沿用原话。')
  }
  if (info.scene==='generator' && used && /prompt generator|提示词生成器/i.test(source)) {
    for (let i=0; i<paragraphs.length; i++) paragraphs[i]=paragraphs[i].replace(/xQc word generator/g,'xQc prompt generator').replace(/xQc 词汇生成器/g,'xQc 提示词生成器')
  }
  if(script.burst && !script.story && !script.context && !script.tiny && info.scene==='open' && paragraphs.length<=2)
    paragraphs.splice(1,0,script.burst)
  if(!script.macau && script.burst && !script.story && !paragraphs.some(x=>x.includes(script.burst)) && paragraphs.length){
    const emphasis=script.sceneBurst && info.scene!=='dash'?script.burst:script.mic
    if(emphasis && !paragraphs[0].includes(emphasis))paragraphs[0]=join(emphasis,paragraphs[0])
  }
  if (script.pivot && !script.burst && !(script.tiny && J===9) && !script.context && !(J===10 && script.story) && paragraphs.length>1 && paragraphs[1]!==rally && !one && !/^(?:Wait|Look|No,|Hold on|等等|等下|不对|看)/i.test(paragraphs[1]))
    paragraphs[1]=join(script.pivot,paragraphs[1])
  if (!script.macau && script.close && !(script.tiny && J===10) && !(en && /^Okay/.test(script.close) && /^Okay/.test(paragraphs.at(-1))) && paragraphs.length>2 && !paragraphs.some(s=>s.includes(script.close) || /You understand\?|听懂了吗/.test(s)))
    paragraphs[paragraphs.length-1]=join(script.close,paragraphs.at(-1))
  if(script.rally?.mass && !assignments.focusA && script.key!=='open' && !script.tiny)
    assignments.teams=script.rally.extra
  show.weave(paragraphs,script,assignments)
  if (brief.fixed?.trim()) line(safe(brief.fixed))
  if (language==='ZH' && !/\p{Script=Han}/u.test(paragraphs.join(''))) notices.push('离线词库暂未覆盖这条中译，已保留原文。')
  let body=paragraphs.join(one?(en?' ':''):'\n\n')
  if (one && used && !info.literal.length && !brief.fixed) body=body.replace(/\. ([A-Z])|。(?=.)/g,(_,ch)=>ch?', '+(ch==='I'?'I':ch.toLowerCase()):'，')
  return {body,notice:notices.join(' ')}
}
if (typeof module!=='undefined') module.exports=stageVoice
