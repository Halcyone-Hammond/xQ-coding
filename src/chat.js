// One row per speaker, in Viewer / Backseater / Heckler order.
// Pair the suggestion with the host's immediate response even without a model.
const RadioChat = (() => {
  const scenes={
    elevator:[
      ['Is the elevator moving?','I can’t tell. I’m still outside.','电梯动了吗？','我哪知道，我还在外面。'],
      ['Speed up the ride.','What ride? I’m waiting for the button.','让它升快点。','升什么？我还在等按钮亮。'],
      ['Take the stairs.','Great. Now the stairs are getting my feedback faster than the button.','走楼梯啊。','行，楼梯都比按钮先收到我的反馈了。']
    ],
    rain:[
      ['Was the rain too loud?','I’m looking at the screen, not the volume slider.','雨声太大了？','我盯着的是屏幕，音量条没动。'],
      ['Turn down the volume.','I can still see every drop. That’s the problem.','把音量调低。','每一滴我还是看得一清二楚。问题就在这儿。'],
      ['Try an umbrella.','For my monitor?','撑伞啊。','给显示器撑吗？']
    ],
    landing:[
      ['Which part feels light?','The instant the shoes touch down.','哪儿太轻了？','鞋碰到地面那一下。'],
      ['Then type “landing.”','I didn’t have that word when I hit Enter.','那你输入“落地”嘛。','我按回车那会儿还没想到这个词啊。'],
      ['Bro forgot gravity.','Gravity got me down. I’m asking what happens when I get there.','主播忘了有重力。','重力把我拉下来了。我说的是下来之后那一下。']
    ],
    hall:[
      ['Which one moves?','Watch the third one after my feet stop.','哪一道在动？','我脚停下以后看第三道。'],
      ['Use Meshy.','Which mesh is missing? The thing I need is the stop frame.','上 Meshy。','少了哪个网格？我要的是停下的那一帧。'],
      ['That’s just lag.','Then why did the first two stop on time?','这就是卡了。','那前两道怎么准时停了？']
    ],
    generator:[
      ['What did you put in?','Only the little sentence I started with.','你到底输的什么？','就开头那几个字。'],
      ['Just type the whole explanation.','If I do that, I’m doing the generator’s job.','直接把解释打进去。','那生成器的活都让我干了。'],
      ['So, a CAPS LOCK key?','I own a keyboard. Find the word I missed.','这不就是个大写锁定键吗？','我有键盘。我要它找出我没说准的那个词。']
    ],
    light:[
      ['Both pictures?','Look at the second one. That’s where I’m changing the light.','两张都改？','看第二张，我说的是那张的光。'],
      ['Shift the camera.','Why am I moving the camera to change a light?','挪一下镜头。','我调个光为什么得挪镜头？'],
      ['Just turn up your monitor.','Cool, now BOTH pictures changed.','把显示器调亮。','好了，这下两张都变了。']
    ],
    dash:[
      ['How fast?','Watch the instant I press it. That’s what I’m trying to describe.','要多快？','先看我按下去的那一下，我想说的是那个感觉。'],
      ['Double the speed.','Okay, does that change when I start moving?','速度翻倍。','行，那我起步的时机会变吗？'],
      ['Skill issue.','My thumb is already down, brother.','菜就多练。','哥们，我拇指早按下去了。']
    ],
    bakery:[
      ['Can I see the layers?','Yes. I want to feel like I could peel one off.','能看见分层吗？','对，我得觉得能揭一层下来。'],
      ['Zoom all the way in.','And now it’s a beige square. Back up a little.','直接放到最大。','现在只剩米黄色方块了，退一点。'],
      ['Just eat it.','I just tried to pick it up off a screen. That’s the point.','吃了不就完了。','我刚才差点伸手去屏幕上拿。就是这个意思。']
    ],
    resume:[
      ['Where was I?','Exactly. Why do I have to remember that?','刚才播到哪了？','对啊，怎么还得我自己记着？'],
      ['Drag the playhead back.','If I have to do that, what did pause save?','把进度条拉回去。','那暂停替我记住什么了？'],
      ['Great intro though.','I know. I’ve seen it enough.','片头倒是挺好看。','我知道，已经看够了。']
    ],
    chest:[
      ['Can you tell from there?','That’s the test. I shouldn’t need to walk up.','那么远看得清吗？','就要试这个，不该走近了才认出来。'],
      ['Move closer.','Then we’re testing the wrong distance.','靠近点。','靠近了还怎么试远处的效果？'],
      ['Squint harder.','I want to recognize it before I even think to squint.','再眯眯眼。','我得在眯眼之前就已经认出来了。']
    ],
    login:[
      ['Can you get in now?','I need to know whether that same failure comes back.','现在能进吗？','我要知道同一个错误还会不会再来。'],
      ['Try another account.','What does that tell me about the account that failed?','换个号试试。','这能说明刚才那个号怎么了吗？'],
      ['Works for me.','Amazing. Whose login are we fixing?','我这儿能登。','厉害。咱们在修谁的登录？']
    ],
    mesh:[
      ['Where do you drop it?','Exactly, which window am I looking at?','往哪儿拖？','对啊，我这时该看哪个窗口？'],
      ['Just drag it in.','What am I dragging, a file or something inside Meshy?','直接拖进去。','我拖的是文件，还是 Meshy 里的东西？'],
      ['It’s one click.','Great. Show me where the click happens.','点一下就行。','行，告诉我点在哪。']
    ],
    vanish:[
      ['Where did it go?','See the pointer? It was under that.','按钮呢？','看到光标了吗？刚刚就在下面。'],
      ['Click before it moves.','How do I get there before my own mouse?','趁它没跑先点。','我怎么跑到自己鼠标前面去？'],
      ['It dodged you.','Yeah. I shouldn’t need a running start to hit a button.','它闪避了。','对，我点个按钮还得先助跑。']
    ],
    load:[
      ['When do you start counting?','From the click. My hand’s already done its job.','从哪儿算起？','从点下去算，我手的活儿已经干完了。'],
      ['Open it earlier.','So now I’m the loading screen.','提前打开啊。','好，现在我本人就是加载界面。'],
      ['Go get coffee.','You think I want to time a click in cups of coffee?','去泡杯咖啡。','现在点一下的时间得按杯算了是吧？']
    ],
    save:[
      ['Was it there before you closed it?','Yeah, that’s why I closed it.','关掉之前还在吗？','在啊，要不我怎么敢关。'],
      ['Save it twice.','And how do I know which one worked?','多存一次。','那我怎么知道是哪次存上了？'],
      ['Never close it.','Incredible. My computer is the save file now.','别关了呗。','有道理，整台电脑就是存档。']
    ],
    frames:[
      ['Does it happen standing still?','Watch when I start moving.','站着不动也卡吗？','你看我动起来那一下。'],
      ['Turn slower.','Then I’m smoothing it out with my hand.','慢点转。','那是我在用手补帧。'],
      ['Nice slideshow.','Yeah, I can name every frame.','幻灯片挺好。','对，每一帧我都能叫出名字。']
    ],
    connection:[
      ['Which end went quiet?','Exactly, where did the last message get to?','哪边先没声的？','对，最后一条究竟到哪儿了？'],
      ['Just reconnect.','First tell me at what point I wasn’t connected.','重连就行。','先告诉我什么时候断的。'],
      ['You still there?','I’ve been here the entire time.','人还在吗？','我一直就在这儿。']
    ],
    writing:[
      ['How does it sound out loud?','That’s what I’m doing. I keep stopping here.','读出来什么感觉？','我就在读啊，每回都停在这儿。'],
      ['Read it faster.','I want to believe the words at normal speed.','念快点。','我得正常速度读也觉得像人话。'],
      ['Bro learned to read.','Yeah, and now I’ve got questions.','主播识字了。','对，识完我有意见了。']
    ],
    journey:[
      ['How far is the next stop?','Exactly. How much of the day am I spending getting there?','下一站多远？','对啊，我一天有多少时间花在路上？'],
      ['Just follow the map.','The map doesn’t get tired. I do.','照着地图走。','地图又不会累，我会啊。'],
      ['Stay home.','Fantastic trip. I’ve already arrived.','别出门了。','旅途愉快。我已经到了。']
    ],
    palette:[
      ['Next to which color?','Put it back where it’s going to be used.','挨着什么颜色？','把它放回真正要用的地方看。'],
      ['Turn the brightness up.','Now everything else is brighter too.','加点亮度。','现在旁边的也全亮了。'],
      ['Buy new eyes.','Those are the eyes I’m designing it for.','换双眼睛吧。','就得给这双眼睛用啊。']
    ],
    replay:[
      ['Do you get another try?','I want to want another try while the first one’s still going.','能再来一遍吗？','我要第一把还没完就已经想再开一把了。'],
      ['Just give me a retry.','Then I’d never find the other route.','直接让我重来啊。','那我永远也发现不了另一条路了。'],
      ['So losing is the plan?','Losing the shortcut. I still want a choice.','所以你打算输？','我说错过近路。我还想有得选。']
    ],
    travelFilm:[
      ['Do you leave the wrong turn in?', 'That’s the part where you actually meet me.', '走错路那段也留着？','你到那儿才算认识我。'],
      ['Cut straight to the view.', 'Dude, getting there is half the movie.', '直接切风景吧。','哥们，光怎么过去就够剪半部了。'],
      ['Did you even hit record?', 'Check for footage of my shoes. That’s how you know.', '你真按录像了吗？','去找我鞋的镜头，有就是按了。']
    ],
    tiny:[
      ['Is that the whole brief?','I’m scrolling. The bar isn’t moving. Yeah, that’s it.','需求就这么多？','我在往下滑。滚动条根本没动。对，就这么多。'],
      ['Write down what you want.','I did. Read the first line out loud.','把你要的写下来啊。','我写了，把第一行念出来。'],
      ['Bro ran out of words.','I had enough words to tell you exactly what I want.','主播没词了。','说清楚我要什么，这几个词够了。']
    ],
    tinyPeak:[
      ['That’s the whole brief?','Dude, I hit Select All. That’s ALL.','需求就这么多？','哥们，我点了全选。这就是全！部！'],
      ['Write down what you want.','I DID! You want me to write down that I wrote it down?','把你要的写下来啊。','写了啊！我还得写一句我已经写了？！'],
      ['Bro ran out of words.','I ran out of WORDS? Dude, you wrote a longer prompt telling me my prompt was short!','主播没词了。','我没词了？哥们，你吐槽我写得短，写得比我都长！']
    ]
  }
  function pair(script,hit,detail) {
    const {key,topic,english,expertise}=script
    const general=[
      ['What did you mean by that?', 'Go back to “%”. That’s the part I want you to hear.', '刚刚是什么意思？','再听一次“%”，就这几个字。'],
      ['Take that part out.', 'If I cut “%”, what’s left?', '那句删了吧。','“%”都删了，还剩下什么？'],
      ['Just say it louder.', '“%”! There. Did that explain it any better?', '说大声点。','“%”！现在清楚了吗？']
    ]
    const row=(scenes[detail] || (script.tiny && key==='play' && scenes.replay) || (script.burst && key==='tiny' && scenes.tinyPeak) || scenes[key] || general)[hit.index]
    const [ask,answer]=english?row:row.slice(2)
    const response=key==='hall' && hit.index===1 && !hit.occurrence && expertise<=3 ?
      (english?'What do I upload? My shoe? How do I drag a shadow in there?':'我上传什么？鞋吗？一道影子我怎么往里拖？'):answer
    return [ask,response.replace('%',()=>topic)]
  }
  // A false start only echoes the host's lead-in. Never quote a user
  // command, add a reply to a read-only remark or repeat a constraint.
  function breakOff(script,next,n){
    const en=script.english
    const spoken=en && script.pitch && next.match(/^(?:I (?:want you to|take|watch|go|press)|What if|When I|And then I|As soon as I)(?= [a-z])/i)
    const lead=spoken || next.match(en?/^(?:I (?:mean|want|know|thought|need|think|hit|tried)|I['’]m (?:trying|looking|telling)|That['’]s (?:what|the)|So (?:now|I|here))(?= [a-z])/i:/^(?:我说的|我刚才|我的意思|我想要|我想|你看|所以我|好，现在)(?=[\u3400-\u9fff])/u)
    if(lead && !script.original.includes(next))return lead[0]+(en?'—':'——')
    const starts=en?['I’m trying to—','And then I—','Hold on, I was gonna—','The whole point is—','I just wanna—']:
      ['我想说的就——','然后我刚要——','等下，我正说——','重点是——','我就想——']
    return starts[(script.seed+n)%starts.length]
  }
  // Reaction is decided before requesting any dialogue. A glance at chat
  // needs no model field. A continuing argument stays with the same person.
  function say(script,hit,custom,detail,round,second=false) {
    const en=script.english,hot=script.level>=9
    const join=(...items)=>items.filter(Boolean).join(script.space)
    const quote=text=>'“'+text+(!en && !/[？！。!?…~]$/.test(text)?'。':'')+'”'
    const choose=(a,b)=>en?a:b
    const roll=(script.seed+hit.index+(script.pitch && round?.turn||0))%3
    if(hit.mode==='call')return choose(hot?'CHAT?!':'Chat?',hot?'弹幕？！':'弹幕？')
    const [ask,response,pushback,retort]=custom || pair(script,hit,detail).map(text=>adapt(script,text))
    const intro=en?
      [/[?？]/.test(ask)?'Somebody in chat asks':'Somebody in chat says',hit.returning?'That same backseater goes':'A backseater goes','Some heckler goes']:
      ['有人问',hit.returning?'刚才那个指挥哥又说':'有个指挥哥说','有个抬杠的说']
    const voice=hit.returning?intro[1]:second?choose('And somebody else goes','紧跟着又有人说'):
      !hit.reply?choose('Chat’s going','弹幕里有人说'):round?.interrupt?choose('Chat','弹幕说'):intro[hit.index]
    // Keep returning speakers identifiable and two reads distinct.
    const tags=hit.reply?['Chat','This guy goes','Somebody in chat goes','Bro goes','Wait, chat']:
      ['Chat’s going','Somebody goes','I see this in chat','Chat','One guy goes']
    const zhTags=hit.reply?['弹幕说','这人说','有人来了一句','这哥们说','等等，弹幕说']:
      ['弹幕里有人说','有人说','我看到一条','弹幕说','有个人说']
    const introPick=script.pitch && !hit.returning && !second?
      (en?tags:zhTags)[(Math.floor(script.seed/(hit.index+2))+hit.index)%tags.length]:voice
    const reading=introPick+(en?', ':'')+quote(ask)
    if(!hit.reply)return reading
    // A quiet host keeps the actual response without a shouted interjection.
    if((script.level<=5 && !script.mix?.archived) || (hit.mode==='short' && hit.exchange))return join(reading,response)
    if(hit.mode==='short'){
      // Use a whole clause. Never cut an identifier or half a word.
      const short=response.match(/^[^.!?。！？]+[.!?。！？]+/u)?.[0]||response
      const fits=en?short.trim().split(/\s+/).length<=9:short.length<=17
      return join(reading,fits?short:choose(['Hold on.','Let me finish.','You’re missing the point.'][hit.index],['等一下。','听我说完。','你没听懂。'][hit.index]))
    }
    const peak=hot && (round?.R!==10 || round.turn>0 || second)
    const pickup=choose(peak?['CHAT, LET ME TALK!','WAIT, WAIT, WAIT!','ARE YOU SERIOUS?!'][roll]:
      ['Dude, hold on!','Wait, wait!','What do you mean?!'][roll],
      peak?['弹幕，让我说完！','等等等！','你认真的？！'][roll]:['哥们，等下！','等等！','什么意思？！'][roll])
    // Keep the content of the rebuttal, including casing and named items.
    const sharp=/^(?:wait|no|bro|dude|what|yeah|oh|hold on)\b|^(?:哎|等|不|哥们|什么|对啊)/i.test(response)
    // A pointed question can bounce back in the chatter's own words.
    // Keep names, identifiers, numbers and a direct rebuttal untouched.
    const tone=((script.seed>>>7)+ask.length+response.length)%5
    const tail=en && ask.match(/\b((?:(?:a|an|the|your|my) )?[a-z]{3,16})\?$/)?.[1]
    const bounce=tail && !/^(?:what|where|why|when|right|seriously|there|that|this|really|who|you|it|how|for|just|even|now|again|doing|think|though)$/.test(tail) &&
      !/[\d@/\\_]|https?:/i.test(ask) && (tail.includes(' ') || response.toLowerCase().includes(tail))
    const outburst=peak && script.pitch && bounce && tone%2===0?
      tail.replace(/^(your|my) /,(_,word)=>word==='your'?'my ':'your ').toUpperCase()+'?!':
      peak && script.pitch?choose(
      ['CHAT, LET ME TALK!','WAIT, WAIT, WAIT!','ARE YOU SERIOUS?!','BRO, GIVE ME TWO SECONDS!','LET ME GET TO IT!'][tone],
      ['弹幕，让我说完！','等等等！','你认真的？！','哥们，给我两秒！','我马上就讲到这儿了！'][tone]):pickup
    let line=join(reading,script.pitch && sharp?null:outburst,response)
    if(!hit.volley)return line
    const again=pushback || choose(['So which one is it?','My way’s faster.','You’re making it worse.'][hit.index],
      ['所以到底选哪个？','我的办法更快。','你越说越糟。'][hit.index])
    const comeback=retort || choose(['That’s EXACTLY what I’m trying to explain!','FASTER? I’m asking for a choice!','Worse? You haven’t let me get to the good part!'][hit.index],
      ['我现在就在讲这个啊！','快？我要的是能自己选！','更糟？精彩的地方还没让我说呢！'][hit.index])
    line=join(line,choose('So what I wa— SAME GUY.','所以我想——又是你。'),quote(again),comeback)
    if(hit.volley>1)line=join(line,choose('Now can I— “Just finish.” I’M TRYING TO FINISH! ONE SECOND, CHAT!','那我能不能——“快说完啊。”我在说啊！弹幕，给我一秒钟！'))
    return line
  }
  function adapt(script,text) {
    if(script.key!=='vanish')return text
    const objects=[[/菜单|\bmenu\b/i,'menu','菜单'],[/图标|\bicon\b/i,'icon','图标'],
      [/面板|\bpanel\b/i,'panel','面板'],[/浮窗|tooltip/i,'tooltip','浮窗'],[/控件|\bcontrol\b/i,'control','控件']]
    const found=objects.find(([re])=>re.test(script.object))
    return found?text.replace(/\bbutton\b/gi,x=>x==='BUTTON'?found[1].toUpperCase():found[1]).replaceAll('按钮',found[2]):text
  }
  return {say,breakOff,adapt}
})()
if (typeof module!=='undefined') module.exports=RadioChat
