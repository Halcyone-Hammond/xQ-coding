// Original bilingual performance fragments. Rows are voices, not model instructions.
// Each gesture has a set of mouth sounds and short two-part reactions. A tag
// answers its own setup. Only that pair can be separated by another thought.
const JuiceLines=(()=>{
  // These are alternatives for the writer. No bank dialogue, model answer
  // or named prop is sent along with a cue.
  const instincts=[
    'Notice a small thing my body does without me thinking. Let it give me an idea.',
    'Let me catch myself wanting the very thing I was trying to avoid, if it fits.',
    'Have me get briefly too invested in a minor detail and discover why I care.',
    'Let me notice a gap between what I thought would happen and what I would actually do.',
    'Find a detail that could mean something else on a second look. Let me make that connection.',
    'Let my reaction to one tiny action become the reason for a specific decision.',
    'If there is a contradiction in what I just said, let me catch it and laugh at myself.',
    'Find the part I would instinctively try twice. Let the second attempt surprise me.'
  ]
  const openers=[
    ['Okay, listen, listen!','好，听着，听着！'],['Dude, I wanna do this.','哥们，我想弄个东西。'],
    ['So, like— okay.','就是，呃，行。'],['Look, look, look.','看啊，看，看。'],
    ['Wait. I think I got it.','等会，我好像想明白了。'],['Okay, okay.','好，好。'],
    ['I was thinking, right?','我刚才在想啊，懂吧？'],['You know what I wanna do?','你知道我想干嘛吗？'],
    ['Hold on, hold on.','等一下，等会。'],['Yeah, actually.','哎，其实啊。'],
    ['Listen. This is gonna sound weird.','听我说，可能听着有点怪。'],['So I’m like, dude.','我就想，哥们。'],
    ['Wait, I can explain it.','等下，这个我能讲清楚。'],['Okay, hear me out.','好，你先听我说完。']
  ]
  // First-request speech, selected *after* the relevant action is known.
  // These are original pickup lines. The model never receives an example.
  const pickups={
    point:[
      ['You see that part?','看见刚才那一下没？'],['Right there. Right there.','就那里，就那里。'],
      ['That little bit, right?','就这么一点，懂吧？'],['See what I mean?','知道我说哪儿了吧？'],
      ['Okay, that. That’s the part.','对，就这儿。我说的就是这儿。'],['You know what I’m saying?','你懂我说的意思吧？']
    ],
    demonstrate:[
      ['So let’s say I’m doing this, right?','比如我现在来这么一下，对吧？'],
      ['Okay, so watch what I do.','好，你看我是怎么弄的。'],['Here, I’ll show you what I mean.','来，我给你比划一下。'],
      ['Say it’s me, right?','就假设是我，对吧？'],['Okay, in my head it goes like this.','好，我脑子里是这样过的。'],
      ['I’m sitting here, I’m like—','我就坐这儿，我就——']
    ],
    narrow:[
      ['What I want you to do is— okay.','我想让你弄的是——好。'],
      ['Okay, now I want you to— here.','好，现在我要你——看这儿。'],
      ['Here’s the part I actually care about.','我在意的其实是这一小块。'],
      ['Wait, let me be a little more specific.','等一下，我说具体点。'],
      ['Okay, so what I mean by that is—','行，所以我刚刚说那个，意思是——'],
      ['And I want, uh— I want this.','然后我想，呃——我就想要这个。']
    ],
    consequence:[
      ['And then what happens?','那接下来呢？'],['So now what am I doing?','那现在我在干嘛？'],
      ['Right? So now,','对吧？那现在，'],['See, now here’s the thing.','你看，这下就有意思了。'],
      ['So then I’m like, okay,','然后我就想，好，'],['Here’s how I’d know.','我怎么知道？这么看。']
    ]
  }
  const links=[
    ['And I’m like—','我当时就——'],['Okay, so it’s like,','就，就这么一下，'],
    ['Dude.','哥们。'],['It goes, like,','它就是那种，'],
    ['Right? Like,','对吧？就，'],['And then it’s—','接着就——'],
    ['I’m sitting here going','我坐这儿就在那儿学，'],['You know that little—','你懂那一下吧——']
  ]
  const catches=[
    ['Dude, wait.','哥们，等会。'],['Oh. Oh, okay.','哦，哦！行。'],
    ['No, I mean—','不，我是说——'],['Wait, wait, wait.','等下，等等。'],
    ['Actually, hold on.','哎，还真是。等下。'],['Okay, so, like—','好，所以就是——'],
    ['And now I’m thinking,','然后我就在想，'],['You know what’s stupid?','你知道最蠢的是什么吗？'],
    ['Wait, that’s the part.','哎，就是这里。'],['Oh my god, dude.','我天，哥们。'],
    ['I just realized.','我刚反应过来。'],['My brain just went—','我脑子里突然就——']
  ]
  const ramp=[
    ['I’m tryna— I’m trying to explain it.','我想给你——我想给你讲明白。'],
    ['Wait, I got it, I got it, I GOT IT.','等下，有了有了有了！'],
    ['And it’s like, it’s like, it’s LITERALLY happening as I say it.','它就是，就是，我一边说它一边就发生了。'],
    ['Oh, this is— this is so dumb. I love it.','哦这也——这也太蠢了。我喜欢。'],
    ['No, no, listen to me for a second.','不不不，听我说一秒。'],
    ['Bro, my mouth’s still on the first part.','哥们，我嘴里还在说第一件事呢。'],
    ['Look, I’m already three thoughts ahead.','你看，我脑子都跑到三句话后头了。'],
    ['I’m talking over MYSELF. How?!','我把我自己的话抢了。怎么抢的？！']
  ]
  // A short echo quotes an object already heard. It never introduces a noun.
  const echoes=[
    ['“~.” Yeah, that.','“~”。嗯，就是它。'],['Wait. “~.”','等等。“~”。'],
    ['“~,” dude. “~.”','“~”啊哥们，“~”。'],['I keep coming back to “~.”','我又绕回“~”了。'],
    ['Why am I so stuck on “~”?','我怎么就跟“~”杠上了？'],
    ['“~.” That’s what I was trying to say.','“~”。我刚才想说的就是这个。'],
    ['“~,” right? Right?','“~”，对不对？对吧？'],['All I can think about now is “~.”','我现在满脑子都是“~”。']
  ]
  const gesture=(id,match,sounds,bits)=>({id,match,sounds,bits})
  const gestures=[
    gesture('time',/\b(?:timer|clock|stopwatch|second hand|ticking|counting down)\b|计时器|时钟|钟表|秒表|秒针|计时|滴答/i,[
      ['Tick… tick… tick.','滴答……滴答……'],['Bip, bip, bip!','哔，哔，哔！'],['Tck. Tck.','嗒。嗒。'],
      ['Tic-a tic-a… tok.','滴嗒滴嗒……嗒。'],['Bip. Two. Bip.','哔。二。哔。']
    ],[
      ['I’m counting along.','我还跟着数呢。','Why am I doing its job?','我怎么把它的活儿给干了？'],
      ['I’m trying to guess when it’ll tick.','我还在猜下一个。','Dude, it’s a second.','哥们，不就一秒吗。'],
      ['That was a long second.','这一秒可真长啊。','I checked the time to see how long it took.','我还看了眼时间看看它走了多久。'],
      ['I start on three.','我从三开始数。','Why do I count down to start counting?','我怎么数个数还得先倒数？'],
      ['I’m waiting for the next one.','我在等下一声。','My eyelid just did it for me.','我眼皮先替它跳了。'],
      ['I’m on seven. Wait.','我都七了。等会。','How’s that thing still on FOUR?','它怎么还在四啊？'],
      ['One, two, th—','一，二，三——','I just got lapped by a clock.','我被表套圈了。']
    ]),
    gesture('spin',/\b(?:spins?|spinning|spun|rolls?|rolling|wheels?|reels?|rotat(?:e|es|ing)|whirr?(?:s|ing)?)\b|转动|转圈|旋转|打转|滚动|轮子|滚轮|转一把|转盘|越转/i,[
      ['Tktktktk… tk… tk.','哒哒哒哒……哒……哒。'],['Brrrrrrup!','哔噜噜噜噜！'],['Wrrrr—chk.','嗡嗡嗡——咔。'],['Drrrrr… rr…','嘟噜噜噜……噜……'],
      ['Fr-r-r-r—wup.','呼噜噜——呜。'],['Trtrtr… tr… t.','哒啦啦……哒……嗒。']
    ],[
      ['I’m leaning with it.','我人都跟着歪了。','What am I steering with my neck?','我拿脖子掌舵呢？'],
      ['I’m going, come on, come on.','我都开始喊了，来嘛，再来嘛。','I’m cheering for something to go in a circle.','人家在那儿转个圈，我还给它加油。'],
      ['There. Right there. Oh, it’s still going.','就这儿。就这儿。哎，怎么还在转。','I called the end twice already.','我都宣布结束两回了。'],
      ['I’m doing the little circle with my finger.','我手指头也在这儿画圈。','Like I’m helping.','整得跟我能帮上忙似的。'],
      ['I lose track halfway around.','我看到一半就跟丢了。','I pick a spot and wait for it to come back.','我就盯着一个点等它回来。'],
      ['I’m going left. No, right.','我觉得往左。不对，右。','How do I get both wrong?','我怎么两边都能猜错？'],
      ['I’m calling it. Now. NOW.','我报个点。现在。就现在！','I’m changing my answer mid-spin.','它还没转完我就改口了。'],
      ['It’s going round and I’m like, one more.','它还在转我就喊再来一圈。','One more WHAT? It hasn’t stopped!','再来什么啊？它都没停！']
    ]),
    gesture('press',/\b(?:click(?:s|ed|ing)?|taps?(?! water\b)|tapping|press(?:es|ed|ing)?|buttons?|thumb|finger|mouse)\b|点击|点一下|点两|再点|按钮|按下|按键|一按|拇指|鼠标/i,[
      ['Tik. Tik-tik.','嗒。嗒嗒。'],['Click—clck!','咔——咔哒！'],['Bip. Bip.','哔。哔。'],['Tchk!','啪嗒！'],
      ['K-tik, k-tik.','咔嗒，咔嗒。'],['Puk. Pa-puk!','扑。啪扑！']
    ],[
      ['I already did it again.','我手已经又按了一次。','My finger voted twice.','我的手指投了两票。'],
      ['I’m still hovering over it.','我的手还悬在上面呢。','What am I waiting for, for it to click me back?','我在等什么，等它点我一下吗？'],
      ['Now I’m pressing harder.','这回我开始使劲按了。','Like it can tell how serious I am.','好像它能感觉到我有多认真。'],
      ['My hand’s doing it before I finish talking.','我话还没讲完手就动了。','Dude, at least let me finish.','哥们，起码让我把话说完吧。'],
      ['I keep my finger there.','我手指还搁在那儿。','I wanna feel it come back up.','我就想感觉它弹回来。'],
      ['You know the little half press?','你懂那种按到一半吗？','I do that when I’m thinking.','我想事情就会那样按。'],
      ['Dude, I’m on click four.','哥们，我都按第四下了。','I was checking if the FIRST one went through.','我是想确认第一下到底按上没！'],
      ['I’m using both hands now.','我两只手都上了。','How much pressure does this need?!','这得要多大劲啊？！']
    ]),
    gesture('keys',/\b(?:typ(?:e|es|ed|ing)|backspace|keyboard|spelling|letters?|keystrokes?|text field)\b|打字|输[入完]|键盘|退格|敲字|敲键|拼写/i,[
      ['Taka-taka-tak.','哒啦哒啦哒。'],['Tak tak tak—pshh.','哒哒哒——噗。'],['Clack. Clack clack.','咔。咔咔。'],
      ['Trrtak-tak—chk.','哒啦哒哒——咔。'],['Klak-klak… tap.','咔咔……嗒。']
    ],[
      ['I’m typing in the air.','我开始在空气里打字了。','I misspelled it in the AIR.','我在空气里都打错了！'],
      ['I’m already reaching for backspace.','我手已经摸到退格上了。','I haven’t even decided what I’m typing.','我还没想好要打什么呢。'],
      ['It’s like my hands know the word.','这词我的手知道。','Can somebody tell my head?','能顺便通知一下我脑子吗？'],
      ['I do the last letter real slow.','我最后一个字打得特慢。','Like it’s the one that matters.','好像就它最重要。'],
      ['I’m saying every letter as I go.','我还边敲边念。','I can’t type quietly, apparently.','看来我打字闭不上嘴。'],
      ['I’m fixing a typo.','我在改错字。','I’M SAYING IT OUT LOUD. What typo?!','我在用嘴说。哪来的错字？！'],
      ['I type it, delete it, type it.','敲完删，删完敲。','That’s the same thing three times!','这不原来那几个字吗！']
    ]),
    gesture('impact',/\b(?:hits?|hitting|slam\w*|smash\w*|bounc\w*|bump\w*|thuds?|lands?|landing|collid\w*|impact|dropped|falls?|falling)\b|撞|砸|落地|摔|掉下|弹起|弹回|磕到/i,[
      ['Pff—THUNK.','噗——咚。'],['Ba-dum!','嘭咚！'],['Kchow!','哐啷！'],['Bap. Bap-bap.','啪。啪啪。'],
      ['Kuh—BAM!','咔——砰！'],['Dum, ba-dunk.','咚，哐咚。']
    ],[
      ['I flinched.','我人都缩了一下。','I knew exactly when it was coming.','明明是我自己算好的时间。'],
      ['I’m bracing for it.','我都准备好挨这一下了。','Why? I’m the one making the noise.','为什么啊？这声音还是我自己配的。'],
      ['I did the little shoulder thing.','我肩膀刚才抖了一下。','Since when do my shoulders have sound effects?','我的肩膀什么时候带音效了？'],
      ['I tuck my chin in a little.','我下巴往里收了一点。','I do that every time.','每回我都这样。'],
      ['I feel it a second early.','我早一秒就有感觉了。','Like when you miss a stair.','像踩空一级楼梯。'],
      ['My whole desk just shook.','我整张桌子都抖了。','THAT WAS MY KNEE.','是我膝盖撞的！'],
      ['I went OW.','我还喊了声哎哟。','I took emotional damage from a noise.','一个动静给我整出精神伤害了。']
    ]),
    gesture('speed',/\b(?:races?|racing|speeds? up|speeding|sprint\w*|rush\w*|drive|driv(?:es|ing)|accelerat\w*|dash(?:es|ing)?|tires?|brakes?|drift\w*|overtak\w*|go(?:es)? fast(?:er)?)\b|加速|急刹|刹车|转弯|飙车|开车|轮胎|冲刺|飞快|跑得快|提速/i,[
      ['Vrrrrm—SKRR!','呜呜呜——吱！'],['Nyoooom.','咻呜呜。'],['Fwoosh!','呼嗖！'],['Rrrr—pah!','轰——啪！'],
      ['Vwooom—pshh!','嗡——噗嗤！'],['Nyeeeer!','咻咿——！']
    ],[
      ['I’m leaning all the way forward.','我都快趴到前面去了。','I’m trying to get there before my face does.','我想赶在我脸前头到。'],
      ['I’m already out of breath.','我已经喘上了。','I’ve moved, like, zero inches.','我人挪了有，呃，零厘米。'],
      ['My foot’s doing the thing under the desk.','我脚在桌子底下使劲呢。','What am I accelerating, the floor?','我在给谁加速，地板吗？'],
      ['I’m cutting the corner with my elbow.','我胳膊肘都在抄近道。','Look where my chair ended up.','你看我椅子都挪哪了。'],
      ['I’m talking faster already.','我这就说快了。','I was gonna ease into it.','我本来想慢慢讲的。'],
      ['Dude, I’m braking.','哥们，我在刹车。','There’s no pedal under my desk!','我桌底下哪来的踏板！'],
      ['I’m trying to keep up with my mouth.','我想跟上我这张嘴。','I JUST PASSED IT.','我超过去了！']
    ]),
    gesture('steps',/\b(?:footsteps?|steps?|walk(?:s|ed|ing)?|shoes?|stairs?|stomp\w*|tiptoe\w*|running|stride)\b|脚步|脚印|楼梯|鞋底|走路|走[到过了出]|跑步|一[小大]?步|两步/i,[
      ['Tup. Tup. Tup.','踏。踏。踏。'],['Pa-tap, pa-tap.','嗒踏，嗒踏。'],['Pum-pum-pum.','咚咚咚。'],
      ['Tok, tok… shff.','笃，笃……嚓。'],['Pata-pata-pat.','啪嗒啪嗒啪。']
    ],[
      ['I’m counting my steps now.','我现在开始数步子了。','I’m sitting down.','我还坐着呢。'],
      ['Why am I whispering?','我干嘛这么小声？','Like somebody could hear me coming.','好像谁能听见我走过来似的。'],
      ['I’m walking it with two fingers.','我拿俩指头在那儿走。','My hand’s getting more exercise than me.','我这手运动量都比我大。'],
      ['I do a little step here.','我在这儿迈了一小步。','You can tell which foot, right?','你能听出是哪只脚吧？'],
      ['I can hear how far away that is.','我光听就知道离多远。','That’s kinda sick actually.','这个其实有点帅。'],
      ['I’m on the wrong foot.','我左右脚反了。','HOW DO I MESS UP WALKING?','我怎么连走路都能走错？'],
      ['Left, right, left, left.','左，右，左，左。','Who gave me a second left leg?','谁给我又接了条左腿？！']
    ]),
    gesture('sweep',/\b(?:zooms?|zooming|slides?|sliding|swip\w*|pull back|pulling back|scroll\w*|drags?|dragging|swing\w*|pan(?:s|ning)?|turn the camera|mov(?:es|ing) (?:it|away|over))\b|拉远|推近|滑[动走出过]|划过|滚屏|拖[着动]|摇镜|转[个过]?[头身]|转镜头|横移|平移/i,[
      ['Shwoop.','唰。'],['Ffff—yup!','呼——嗖！'],['Zzzip.','滋溜。'],['Whoooosh.','咻——。'],
      ['Shhhhwoop!','唰呜！'],['Ffff—zip.','呼——嗖。']
    ],[
      ['I’m following it with my head.','我头都跟着过去了。','I can move my eyes. I forgot.','眼睛也能动。我忘了。'],
      ['My hand’s all the way over here.','我的手已经划到这边来了。','You can’t see where here is, can you?','我说这边，你也看不到是哪边对吧？'],
      ['There goes my entire arm.','我胳膊整个甩出去了。','I could’ve done that with my thumb.','这事儿本来一个大拇指就够了。'],
      ['My eyes got there first.','我眼睛先到了。','I wait for the rest to catch up.','我还得等剩下的跟上。'],
      ['I’m doing that with my wrist.','我手腕在那儿比划。','It’s less than an inch.','就动了这么一点。'],
      ['I’m halfway out of my chair.','我半个人都滑出椅子了。','I went with it!','我也跟着过去了！'],
      ['I lost it. It’s over there.','跟丢了。在那边。','I’m pointing off my own monitor.','我都指到屏幕外头了！']
    ]),
    gesture('ring',/\b(?:bell|ring(?:s|ing)?|ding|chime\w*|beeps?|buzz\w*|notif(?:y|ication)s?|horns?|alarms?|ping(?:s|ing)?|ringtones?)\b|响铃|铃[声响]|通知音|闹钟|鸣笛|喇叭|提示音|叮的一声/i,[
      ['Ding!','叮！'],['Duh-ding!','噔噔！'],['Bing, bing.','叮，叮。'],['Bweep.','嘟哔。'],
      ['Dee-doop!','嘀嘟！'],['Brriing—ip.','叮铃——嘀。']
    ],[
      ['I just checked my phone.','我刚看了眼手机。','I made that noise with my mouth.','明明是我自己嘴里发出来的声音。'],
      ['I can hear it again.','我又听见了。','It’s living in my head for free.','这声音白住我脑子里了。'],
      ['I’m already reaching over.','我手都伸出去了。','Like I owe a sound an answer.','一个声音我还欠它一句回复。'],
      ['I stop talking for half a second.','我嘴停了半秒。','I wanna hear the tail of it.','我想听它最后那点尾音。'],
      ['I know that sound from somewhere.','我在哪儿听过这声。','Now I’m trying to place it.','我现在满脑子都在想是哪儿。'],
      ['I said hello.','我还喂了一声。','Who am I answering?!','我在接谁的电话？！'],
      ['Dude, it went off twice.','哥们，响了两回。','The second one was me!','第二下是我自己学的！']
    ]),
    gesture('beat',/\b(?:beat(?:s|box)?|rhythm\w*|ticking|tocks?|drum\w*|bass|tunes?|loop(?:s|ing)?|clap\w*|melod\w*|hum(?:s|med|ming)?|music|song|plays? it|listen to|hear it)\b|节[拍奏]|低音|鼓点|音乐|旋律|滴答|哒哒|嗡嗡|循环|哼歌|放一次|听到它|听这一下|一起[听响]|听见了/i,[
      ['Buh, tss, buh-buh, tss.','嘣，嚓，嘣嘣，嚓。'],['Dum… da-dum.','咚……哒咚。'],['Tik-a-tik, tik.','嗒哒嗒，嗒。'],['Mm-mm, mm-mm.','嗯哼，嗯哼。'],
      ['Mm-ts, mm-mm-ts.','嗯嚓，嗯嗯嚓。'],['Ba-da-bum, tch!','吧嗒咚，嚓！']
    ],[
      ['I’m nodding to it.','我已经跟着点头了。','I’m off beat on my own beat.','我自己打的拍子，我都能跟丢。'],
      ['My foot just picked it up.','我脚已经跟上了。','My mouth’s on a different song.','我嘴还在唱另一首。'],
      ['I’m gonna be doing this all day.','我今天得念叨一天了。','I’ve been doing it the entire time.','我从刚才到现在就没停过。'],
      ['I tap the space in between.','我敲的是中间那个空。','That’s the part I like.','我就喜欢那儿。'],
      ['My sentence is on the beat.','我说话还踩着拍。','I didn’t mean to do that.','我都没想过要卡点。'],
      ['I miss ONE beat.','我漏了一拍。','Now my whole body’s out of sync!','我整个人都不同步了！'],
      ['I’m doing the bass AND the drums.','我又配低音又敲鼓。','Who’s gonna do the talking?!','那谁来讲话啊？！']
    ]),
    gesture('pause',/\b(?:silence|silent|quiet|goes? (?:mute|dead)|muted?|sound (?:cuts|drops|stops)|no sound|goes? black|cuts? to black)\b|静音|安静|黑屏|没声|消音|鸦雀无声|突然静|切黑|不出声/i,[
      ['And then—','然后就——'],['Shh.','嘘。'],['… There.','……就这儿。'],
      ['… Okay.','……行。'],['Shh…','嘘……']
    ],[
      ['I’m holding my breath.','我怎么把气都憋住了。','Bro, I can breathe quietly.','哥们，我小声喘气也行啊。'],
      ['I’m trying to do the sound of nothing.','我在给安静配音。','I’m doing a terrible job.','我配得挺失败的。'],
      ['Listen to that.','你听。','Why am I saying listen?','我还叫你听什么呢？'],
      ['I leave my mouth open.','我嘴还张着呢。','I dunno why. I could close it.','我也不知道为啥。明明可以闭上。'],
      ['There’s a little gap there.','这儿有个小空当。','I almost talked over it.','我差点把它说没了。'],
      ['I go quiet for ONE second.','我就安静了一秒。','I can hear my computer breathing.','我都能听见电脑在喘气了。'],
      ['Why am I filling the gap?','我干嘛要填这个空啊？','I’m the guy asking for the gap!','就是我让它空着的啊！']
    ]),
    gesture('delay',/\b(?:wait(?:s|ed|ing)? (?:for|until|on|to|a second|there)|lag(?:s|ging)?|loads?|loading|progress bar|slow(?:s|er|ly|ing)?|countdown|freeze\w*|stuck|delay(?:ed|s)?)\b|在等|等了|还得等|慢[慢了下]|载入|加载|进度条|卡住|倒计时|卡顿|延迟/i,[
      ['Mm… mm…','嗯……嗯……'],['Tic… toc…','滴……答……'],['Doo, doo-doo, doo…','嘟，嘟嘟，嘟……'],
      ['Hmmmmmm…','嗯嗯嗯……'],['Doo doo doo…','嘟嘟嘟……']
    ],[
      ['I’m going, anytime now.','我在那儿想，快了吧。','I just got impatient imagining it.','光是想象我就等不及了。'],
      ['Okay, I’ll wait.','行，我等。','I lied.','我骗人了。'],
      ['I’ve got time to explain this twice.','我都来得及解释两遍了。','I think I just did.','我好像已经解释两遍了。'],
      ['I make a whole plan while I wait.','我等着等着都计划好了。','I forget it the second I’m done waiting.','等完我就全忘了。'],
      ['I’m looking away for a second.','我先看一眼别处。','Sometimes that makes it go faster.','有时候这样快一点。'],
      ['I’ve aged.','我都老了。','I was a different guy when I started that sentence!','我讲这句话的时候还年轻啊！'],
      ['I’m on my second thought already.','我都想到第二件事了。','The first one’s still loading!','头一件还在加载！']
    ]),
    gesture('gone',/\b(?:disappear\w*|gone|vanish\w*|blink(?:s|ed|ing)?|flicker\w*|pops? (?:up|out)|flash(?:es|ed|ing)?|fade\w*|lost (?:it|the))\b|不见|消失|一闪|闪烁|闪[了过]|弹出|淡出|没了|找不到/i,[
      ['Pfft.','噗。'],['Bloop—gone.','啵——没了。'],['Fwp!','唰！'],
      ['Fip!','咻！'],['Fwip—pff.','唰——噗。']
    ],[
      ['I blinked.','我眨了下眼。','Do I have to schedule my blinks?','我眨眼还得提前约时间吗？'],
      ['I swear I was looking right at it.','我发誓我一直看着它。','Apparently that wasn’t enough.','看来光看还不够。'],
      ['I’m pointing at it.','我还指着呢。','I’m pointing at air.','好，我现在指着空气。'],
      ['My eyes stay right there.','我眼睛还盯在原地。','Like it left a little mark.','好像那儿还留了个印子。'],
      ['I can still see where it was.','我还看得见刚才那个位置。','That’s weirdly satisfying.','这就莫名其妙很爽。'],
      ['It was RIGHT THERE.','刚才就在那儿啊。','I’m arguing with an empty space!','我跟一块空地吵起来了！'],
      ['There it— where’d it go?!','就在这——哪儿去了？！','I almost had a complete sentence!','我差一点就能讲完一句话了！']
    ]),
    gesture('words',/\b(?:read(?:s|ing)? (?:it|this|the|out)|out loud|say(?:ing)? (?:it|that|this|the)|sentence|paragraph|syllables?|pronounce|spell(?:ing)?|wording|narrat\w*|caption\w*)\b|读出|念出|念了|说出口|台词|读到|念到|这句话|字幕|念一遍|念一半/i,[
      ['Blah blah bla—','吧啦吧啦吧——'],['Da-da-da, da…','哒哒哒，哒……'],['Uh, uh—','呃，呃——'],
      ['Ba, ba—blah.','吧，吧——吧啦。'],['Da-da, dah.','哒哒，嗒。']
    ],[
      ['I’m reading this in my head.','我在脑子里默念呢。','Why am I moving my lips?','我嘴怎么还在动？'],
      ['My eyes are already at the end.','我眼睛都看完了。','My mouth’s still trying to get in.','我嘴还没挤进去。'],
      ['I’m doing both voices.','我一人说了两个人的话。','I don’t even agree with me.','我自己都不同意我自己。'],
      ['I get to the last word.','我念到最后一个字。','Now I want a breath before it.','我就想在它前头喘口气。'],
      ['I keep saying it a bit different.','我每回念都差一点点。','I like the way I did it the first time.','还是头一遍顺耳。'],
      ['Dude, I’m reading ahead.','哥们，我看得太快了。','My mouth’s still two lines up!','我嘴还在上面两行！'],
      ['I said it enough times.','我念太多遍了。','That’s not even a word anymore!','这几个字我都不认识了！']
    ]),
    gesture('size',/\b(?:tin(?:y|ier)|smaller|bigger|larger|close up|far away|from across|squint\w*|thumbnail\w*|resize\w*|enlarge\w*|from a distance)\b|缩小|放大|小图|远处|那么远|看不清|瞇眼|眯[着眼]/i,[
      ['Eeeep.','咿——。'],['Pshoo.','咻。'],['Teeny, tiny.','一丢丢。'],
      ['Pweeep.','咻咿。'],['Fwump.','呼嘭。']
    ],[
      ['I’m moving my face closer.','我把脸都凑上来了。','My face is the zoom button.','我的脸就是放大键。'],
      ['I’m holding my fingers this far apart.','我手指就比了这么点。','Great visual aid for a text prompt.','给文字提示词配个手势，我真行。'],
      ['I leaned back to check.','我还往后仰着看。','I almost left my chair.','差点连椅子都没坐住。'],
      ['I’m checking it from back here.','我退到这里看一眼。','This is where I’d actually sit.','我平时就坐这么远。'],
      ['I’m looking at the edges now.','我现在盯着边上。','That’s how I can tell.','我靠这个才看得出来。'],
      ['Dude, where’s my chair?','哥们，我椅子呢？','I’m standing up to look at it!','我都站起来看了！'],
      ['I got my nose up against it.','我鼻子都快贴上去了。','I can see individual pixels!','我都看见像素点了！']
    ]),
    gesture('again',/\b(?:twice|same (?:thing|one|frame|shot|word)|again|repeat(?:s|ing)?|replay\w*|rewind\w*|retry|once more|one more time|over and over|come back|reopen\w*)\b|重来|再[来试按点看转]一|第二次|两次|一遍又一遍|又来|回放|倒回|重新打开|再打开|回来我/i,[
      ['Ba-bap. Ba-bap.','啪嗒。啪嗒。'],['Mm-hm. Mm-hm.','嗯哼。嗯哼。'],['Wip—wip!','唰——唰！'],
      ['Wip-wip—wip.','唰唰——唰。'],['Da capo. Bap!','从头。啪！']
    ],[
      ['This time I’m ready.','这次我准备好了。','I said that last time.','上回我也是这么说的。'],
      ['I’m surprised. Again.','我又吓了一跳。又一次。','How am I getting caught by my own timing?','我自己定的节奏也能把自己骗了？'],
      ['It gets funnier every time.','这事儿越想越好笑。','I’m trying to explain it and I keep doing it.','我越解释越停不下来。'],
      ['I’m watching a different bit now.','我这次看的是另一个地方。','It’s the exact same thing.','明明一点都没变。'],
      ['I always think I’ll catch it this time.','我每次都觉得这回能看清。','I end up looking at the same spot.','结果又盯着同一个地方。'],
      ['One more and I’m done.','最后一次我就收手。','Why do I know that’s a lie?!','我怎么知道我在骗人啊？！'],
      ['I can tell you what happens next.','我都能背出下一步了。','WHY AM I STILL SURPRISED?','我怎么还会吓一跳？！']
    ]),
    gesture('choice',/\b(?:shortcut|long way|two ways|choose|choice|decid\w*|risk\w*|either|instead|route|almost|miss(?:ed)? it)\b|抄近路|绕[远路]|选[择项]|两条路|到底选|差一点|差点|要不要|错过/i,[
      ['Uh—uh—oh!','呃——啊——哦！'],['Mm… nah.','嗯……不对。'],['Ah, ah, ah!','哎哎哎！'],
      ['Ehh—ah!','呃——啊！'],['Mm. Mm-mm.','嗯。嗯嗯。']
    ],[
      ['I’m pointing both ways.','我两边都指了。','That’s a very confident way of not knowing.','我这人没主意的时候还挺有气势。'],
      ['I’m already going, bad idea, bad idea.','我脑子里已经在喊，别吧，别吧。','Why do I wanna do it MORE?','我怎么反而更想试了？'],
      ['I know exactly what I’d do.','我可太清楚我会怎么选了。','I changed my mind saying that.','这话还没说完我就改主意了。'],
      ['I pick one in my head.','我心里先选好一个。','I wait to see if I regret it.','我想看看自己会不会后悔。'],
      ['I wanna know what I missed.','我想知道我错过了啥。','That’s how I know I care.','这就说明我挺在乎的。'],
      ['I’m like, easy. Easy.','我就想，简单，太简单了。','I’m on my FOURTH answer.','我都改到第四个答案了。'],
      ['I changed my mind halfway.','我中途就反悔了。','I hadn’t even made it up yet!','我都还没决定呢！']
    ]),
    gesture('search',/\b(?:search(?:es|ing)?|looking for|scan(?:s|ning)?|pick (?:it|out)|find (?:it|the)|can['’]?t (?:see|find)|remember|recogniz\w*)\b|搜索|找[到出着不]|看不清|翻[出到找]|记得|想不起|认出来/i,[
      ['Uh… there?','呃……这儿？'],['Mm, mm—oh!','嗯，嗯——哦！'],['Ehh…','呃……'],
      ['Hmm—huh?','嗯——啊？'],['Tktk… ah!','嗒嗒……啊！']
    ],[
      ['I’m squinting.','我眼睛都眯起来了。','Like that’s gonna improve my memory.','好像眯着眼就能提高记忆力。'],
      ['I went right past it.','我都看过去了。','I was so busy looking for it.','我刚才光顾着找它了。'],
      ['You know what I’m looking for?','你知道我在找什么吗？','Good. One of us does.','好。咱俩好歹有一个知道。'],
      ['I start in the middle for some reason.','我也不知道为啥先看中间。','Then I go back to the top.','然后再从头找。'],
      ['My finger’s following my eyes.','我手指跟着眼睛走。','I do that when I’m lost.','我找不着的时候就这样。'],
      ['I’m looking everywhere BUT there.','我哪儿都看了就那儿没看。','Guess where I’m looking last!','你猜我最后才看哪儿！'],
      ['I’m asking myself where it is.','我还在问自己它在哪儿。','Dude, I’m the one who lost it!','哥们，弄丢它的不就是我吗！']
    ]),
    gesture('cut',/\b(?:hard cut|jump cut|cuts? (?:back|right|to|away|on|before|as|when)|editing|edit|footage|close[- ]up|shot of|frame by frame|camera (?:pans?|turns?|moves?)|switch shots?)\b|剪辑|剪到|剪掉|切[到回走]|特写|镜头|逐帧|剪一刀|取景|素材/i,[
      ['Chk. Chk.','咔。咔。'],['Ka-chk!','咔嚓！'],['Fft—pop.','唰——啪。'],
      ['Chik—pah!','咔——啪！'],['Whip. Tch.','唰。嚓。']
    ],[
      ['I’m making a rectangle with my hands.','我在拿手比一个框。','I’m looking at a rectangle through another rectangle.','我在拿一个框看另一个框。'],
      ['I blink exactly there.','我刚好在这儿眨眼。','My eyelids just did the edit.','我的眼皮刚把片子剪完了。'],
      ['I’m going frame by frame in my head.','我脑子里一帧一帧过呢。','Why is my head buffering?','我脑子怎么还缓冲上了？'],
      ['I do a little nod here.','我到这儿就点一下头。','That’s where it changes for me.','对我来说这儿就是切点。'],
      ['I’m looking at what’s left out.','我盯着被剪掉的那一截。','That might be my favorite bit.','我可能最喜欢的就是那一截。'],
      ['I blink and I miss it.','我眼一眨就没跟上。','I’m the one who picked the frame!','这帧还是我自己挑的啊！'],
      ['I’m yelling cut.','我在这儿喊停。','Dude, let me finish the SHOT first!','哥们，先让我把镜头拍完啊！']
    ])
  ]
  return {instincts,openers,pickups,links,catches,ramp,echoes,gestures}
})()
if(typeof module!=='undefined')module.exports=JuiceLines
