// Short excerpts with clip IDs come from the transcript fields indexed in STYLE.md.
// All translations, viewer dialogue, events and uncredited lines are writing samples.
const LiveLines = (() => {
  const juice={
    normal:[['Okay, okay. So look.','好，好。你看啊。'],['Yeah, so here’s the thing.','嗯，我是这么想的。'],['Okay. Okay, so hear me out.','行。好，听我说。'],['Look, I was thinking, like, uh…','你看，我刚才就在想，呃……']],
    wired:[['Yo, yo, hold up!','哎哎哎，等一下！'],['Okay, okay, I got it, I got it!','好好好，想到了，想到了！'],['Wait, listen, look at this!','等下，听我说，你看这个！'],['Dude, dude, watch!','哥们，哥们，看好！']],
    nuclear:[['Yo, yo, wait— LISTEN!','哎哎哎，等下——听我说！'],['Okay, I got it, I finally GOT IT!','好，我懂了，我可算懂了！'],['Wait, wait, I was gonna— okay, LOOK!','等等等，我刚想说——好，你看！'],['Dude, dude, hold on, I know EXACTLY what it is!','哥们哥们，等会儿，我知道了！我知道哪儿了！']],
    live:[
      ['Guys, guys, listen.','各位各位，听我说。'],['Okay, okay, hear me out.','好，好，先听我说。'],
      ['Dude. DUDE.','哥们。哥们！'],['Wait, can we—','等会儿，咱能不能——'],
      ['Look. Look, look, look.','看，看这儿，看这儿。'],['Yo, real quick.','哎，我就说一句。'],
      ['I was gonna ask you something.','我刚才想问你个事。'],['Okay, so, so, so—','好，所以，所以——'],
      ['Bro, imagine this.','哥们，想象一下。'],['Hold on, hold on.','等下等下。']
    ],
    peak:[['YO, yo, yo— ONE MIC!','哎哎哎——让我说！'],['WAIT, wait, I got it and I’m gonna LOSE IT!','停停停，我想到了——快让我说！'],['Okay, so here we go, HERE WE GO!','好了好了，来了来了——来了！'],['Dude, I’m gonna— okay, now LOOK!','哥们，我要，我要——你看！']],
    lunge:[['So now I’m like, I’m like, wait, let me show you.','所以我就想，我就想，等下，我演给你看。'],['And then I go back and I go— hold on.','然后我回头一看，哎——等下。'],['And then, dude, then it finally hits me.','然后，哥们，然后我突然就懂了。'],['So I’m thinking, okay, now watch. Watch.','所以我想，行，你看好了。看。']],
    sprint:[['Watch, watch, WATCH!','看，看，看好了！'],['Run it back, run it BACK!','倒回来，再倒回来！'],['No, no, no, look at this!','不不不，你给我看这儿！'],['And then, and then, and THEN—','然后，然后，然后呢——']],
    land:[['Okay. So that’s what I mean.','好了。我说的就是这个。'],['So yeah. Now lock in.','行。现在集中。'],['Okay, now listen.','好，现在听我说。'],['And that’s it. Right there.','行了。就那一下。']],
    calm:[['Okay.','好。'],['Look.','看。'],['Hear me out.','听我说完。']],
    mic:[['Okay, listen, listen!','好，听着，听着！'],['Yo, yo, yo!','哎哎哎！'],['Look, look, watch this!','看，看我这一下！'],['One mic, one mic!','一个一个说！'],['Hold on, hold on!','等下，等下！']],
    rush:[['Okay, okay, so here’s what I want.','好，好，我现在要的是这个。'],['Okay, now, listen.','好，听我说。'],['So, um, look.','所以，呃，看这儿。'],['Yeah, okay, now I got it.','好，好，我知道了。'],['Okay, so, hold on.','好，所以，等一下。'],['Now, here’s the thing.','现在有个事儿。'],['Okay. So I’m thinking, right?','好，我刚才就在想，对吧？'],['Okay, listen to me.','好，听我说。']],
    pivot:[['Wait, wait, wait.','等等等。'],['No, hold on, back up.','不对，往回倒一下。'],['Actually, you know what?','哎，其实你知道吗？'],['Look at this, look.','你看这儿，看。']],
    interrupt:[['Now, let me, let me show you.','现在我给你，我给你演一遍。'],['And I mean, like, look.','然后，我是说，看这里。'],['So, so, watch.','所以，所以，你看。'],['Now, what I’m saying is this.','现在我说的就是这个。'],['And then, and then, look.','然后，然后你看。'],['But, um, hold on.','但是，呃，等下。'],['So here’s what I’m looking at.','所以我现在盯着的是这儿。'],['Okay, and then what happens?','好，再接下来呢？']],
    callback:[['Okay, now.','好，现在。'],['So yeah, that’s the thing.','所以，就这个。'],['Right?','懂吗？'],['That’s what I mean.','我说的就是这个。'],['So that’s what I want.','所以我要的就是这个。'],['Okay, lock in.','行，集中。']],
    disbelief:[['Brother.','哥们。'],['Buddy, be serious.','兄弟，认真点。'],['Who said that?','谁说的？'],['Are we looking at the same thing?','咱俩看的是同一个东西吗？']]
  }
  // Original performances, not transcripts. Tie the outburst to a concrete beat.
  const bursts={
    tiny:[
      ['I type it, I send it, I look down, I look up— THAT’S IT? I took a breath for the second half. BROTHER, I’M STILL HOLDING IT!','我打完，发出去，低头，抬头——没了？我给后半句吸了一大口气。哥们，这口气还憋着呢！'],
      ['I hit Enter, I hit it, I— WHERE’S THE REST? I’m already at the end and my mouth’s still warming up!','我一回车，我一回——后面的呢？这就念完了？我嘴都还没热开呢！'],
      ['I got the whole thing up here, I got the whole thing, I open my mouth and— BOOM. Period. My eyes are burning a hole through the monitor and that little line’s still blinking. WHAT ARE YOU WAITING FOR? I’M DONE!','我脑子里全有了，全有了，我一张嘴——砰！句号。眼睛都快把屏幕烧穿了，那根小竖线还在闪。你闪什么？我说完了！'],
      ['I go to read it, I go to speed it up, I— HOW DO YOU SPEEDRUN A SENTENCE THAT’S ALREADY OVER? I blinked. I missed my own prompt!','我准备念，我准备加速念，我——这都念完了我还加什么速啊？我眨了下眼，错过了自己的提示词！']
    ],
    dash:[['I press, I wait, I’m late, I’m at the WALL! Whoa, whoa, rewind. The thumb went down HERE. Why did I leave THERE?','我按，我等，慢了，我撞墙了！哎哎哎，倒回去。我拇指这会儿就按了，怎么那会儿才走啊！']],
    vanish:[['Here’s my mouse. Here’s the button. I move, it moves, I stop, it stops— AM I CHASING MY OWN BUTTON?','光标在这儿，按钮在那儿。你看，你看，我动它动，我停它停——我跟自己的按钮玩追逐战呢？！']],
    frames:[['I turn, it sticks, it skips, I’m looking at the other side— WHERE DID THE TURN GO?','我一转，卡一下，跳一下，已经转过去了——中间那一下呢？！']],
    load:[['I click. I wait. I click ag— NO! See? My hand’s already going back for another one!','我点。我等。我再点——停！看见没？我的手已经自己回去准备再点了！']],
    motion:[['It’s going, it’s going, it’s go— BANG! Who hit fast-forward on the last inch?','走，走，还在走——砰！最后这一截谁给我按了快进？！']],
    audio:[['I hear it, I hear it, I put everything back in and— WHERE IS IT? I was JUST listening to it!','我听见了，听见了，别的声音一放回来——哪儿去了？！我刚刚还听着呢！']],
    save:[['Save. Close. Open. GONE! I did the save part, I did it, I WAS THERE!','保存。关掉。打开。没了！我明明存了，存了啊，我人就在这儿！']],
    search:[['I saw it, I type it, I scroll, I scroll, I— WHY WAS IT EASIER TO FIND BEFORE I SEARCHED?','刚看见了，我一搜，往下翻，翻，翻——怎么搜之前还更好找啊？！']],
    camera:[['I turn, I turn, I— WAIT. Who’s looking over there? My eyes are STILL HERE!','我转，我一转，我——等下！谁要看那边？我眼睛还在这儿呢！']],
    writing:[['I’m reading it, I’m feeling it, I’m halfway in and— WHO’S TALKING NOW? I just changed voices in my own head!','我念着，挺顺，念到一半——这谁在说话？！我脑子里怎么都换了个人！']],
    layout:[['I look up, I reach down, I go back up— DUDE! My eyes and my hand just took two different exits!','眼睛往上，手往下，再往上——哥们！眼睛跟手都走岔道了！']],
    connection:[['So I’m still here and you’re still there and I’m going HELLO, HELLO— wait. When did we stop hearing each other?','所以我还在这边，你还在那边，我还在喂，喂，喂——等下！咱俩什么时候就听不见了？！']],
    auth:[['Okay, I fill it in, I hit the button and now I’m back at the— BROTHER, I JUST FILLED THAT OUT!','行，填好了，点了，进——怎么又回来了？你还问我是谁？我刚说完啊！']],
    failure:[['Okay, so I do it and it breaks, I do it and it breaks, I bring somebody over and NOW YOU WORK?!','行，我来一下就坏，再来一下又坏，我一叫人过来——你现在倒好了？！']],
    voice:[['Dude, I change the subject, I change every word, I hit send and I get the SAME OPENING! Am I talking to an echo?','哥们，主题换了，字全换了，发出去——开头还是那句！我在跟回声说话吗？！']],
    weight:[['Okay, so it’s flying, it’s flying and then I let go and— WAIT! Where’d all that weight go? Did my finger take it with it?','好，冲起来了，冲起来了，然后我一松手——等等！刚才那个劲儿呢？我手指给带走了？！']],
    numbers:[['Look, I’m on this row and I go all the way over and all the way back and now I’m on a DIFFERENT ROW!','看，我从这一行，一路往右，再一路往左——怎么就到下一行了？！']],
    palette:[['Okay, color looks good, that one looks good, I put them together and now I can’t read a THING! Where’s the thing I’m looking at?','好，这个颜色行，那个颜色也行，往一块儿一放——字呢？！我刚才看的字呢？！']],
    control:[['I press it and I’m like, did it go, did it go, so I press it ag— OH! NOW IT WENT TWICE!','我按了，按上了吗，按上了没，我再按——哦！现在倒好，两下全算了！']],
    journey:[['On the map I’m there, I’m back, I’m everywhere and then I look at the time and it’s ALREADY TOMORROW!','地图上一划，我去了，我回了，我都逛完了，低头一看表——都第二天了！']],
    code:[['Okay, I follow it in and I follow it out and somewhere in the midd— WAIT, WAIT! Go back. What happened RIGHT THERE?','行，我跟着进去，跟着出来，中间这——等等等！倒回去！刚才这一下怎么回事？！']],
    art:[['I scroll past and my hand goes BACK UP. Wait, wait, why did I do that? I didn’t even get a chance to THINK!','我往下刷，手又往上一划——等下！怎么就回去了？！脑子都还没来得及想啊！']],
    play:[['Okay, so what if I go, I go, I go for it and I just— I MISS?!','好，那假如我冲，我冲，我冲过去——没赶上呢？！']],
    general:[
      ['I’m trying to tell you, I’m trying to SHOW you, I’m— okay, okay, WATCH!','我想说，我想直接演给你看，我想——好了好了，你看！'],
      ['I got it, I had it, I had the word right there— DUDE! My mouth just overtook my brain!','想到了，有了，那个词就在嘴边——哥们！我嘴跑得比脑子都快了！'],
      ['Let me finish, let me fi— WHO AM I INTERRUPTING? ME! I’m cutting MYSELF off!','让我说完，让我说——谁在打断我？！我啊！我在抢我自己的话！'],
      ['I’m three sentences ahead, I’m back at the start, I’m— HOLD ON. Watch this part!','脑子已经讲完了，嘴还在开头，我——等一下！看这儿！']
    ]
  }
  const swarm={
    2:[['Get a second pair of eyes on that.','找个人和你一起看这一处。'],['Grab one more person for this.','再叫一个人来帮你。']],
    3:[['Get a little squad on this.','叫个小队来做。'],['Get a couple people on it.','多叫几个人一起上。']],
    4:[['Put the team on this one.','让一队人盯住这里。'],['Get everybody on this if it helps.','需要就叫大伙儿一起上。'],
      ['Get a couple of you working on that bit.','来俩人一起把这一下做出来。'],
      ['Can I get one team just for that?','这儿能不能专门给我一队？'],
      ['You guys, pair up on this part.','你们俩搭个伴做这块。'],
      ['Put a small crew on that for me.','给我派个小组盯住这点。'],
      ['Somebody help out with that part, please.','来个人帮忙弄一下这里。'],
      ['I want two of you to try this together.','你们两个人一起试一次。']],
    5:[['Get the studio on it.','把整个工作室叫来。'],['Get another team in here.','再拉一队进来。']],
    6:[['I want every department looking at this.','我要每个部门都来看看这个。'],['Get the whole company in here.','把整个公司都给我叫来。']],
    7:[['Swarm it.','一起上！','PG05'],['And swarm it.','都上，就盯这个！','23'],
      ['Get everybody on that. Swarm it!','所有人都来，合力把这件事拿下！'],
      ['Swarm this one. All of you, right here.','大伙儿都过来，就这儿，一起上！'],
      ['Swarm it. You, you, all of you.','你、你，还有你们，全都一起上！'],
      ['Everybody in. Same job. Swarm it.','都搭把手，就这件事，一起干！'],
      ['Swarm it, dude. Everybody on that same thing.','哥们，全员出动，就盯这一件事！'],
      ['Get the whole crew on it. Swarm it!','把整队人都喊来，一起上！']],
    8:[['I need you to start mega swarming.','给我来一次大动员。','23'],['Mega swarm it.','全体出动。'],['Swarm it.','一起上。','PG05']],
    9:[['Okay, we just swarm hard.','好，继续给我加人。','字幕 · swarm hard'],['Super hard, super swarm.','火力加满，全员出动。','字幕 · super swarm'],['I need a swarm for the swarm.','再拉一队来帮刚才那一队。']],
    10:[['Zerg it.','全力冲！','PG05 节选'],['Okay, now then work on this project and zerg it.','现在就做这个项目，全力冲！','PG05'],['Zerg it. MAX COOKING.','全力冲！火开到最大！']]
  }
  const extra={
    generator:['One team takes what I typed, the other reads it back. Did we keep the same idea?','一队盯着我输入的原话，另一队把生成的念回来。意思还一样吗？'],
    hall:['One team watches my feet, the other watches that last shadow. Count the steps.','一队盯我的脚，一队盯最后那道影子。数清楚。'],
    light:['Everybody watch the light. I mean the light in the second picture.','都给我盯着光，第二张的光。'],
    bakery:['I need more eyes on that croissant. How close can you get?','再叫人看看那只可颂，还能靠多近？'],
    resume:['One team hits pause, the other hits play. Tell me where we land.','一队按暂停，另一队按播放。看看到底从哪儿接上。'],
    chest:['Have the team stand way out there. Can they tell it’s rare?','再找个人站老远，看他认不认得出稀有。'],
    dash:['You’ve got everybody looking at the dash. I want more eyes on that first inch.','盯冲刺的人够多了，我要更多人盯着刚动的那一寸。'],
    login:['Get everyone on that exact login failure.','都给我盯住这一次登录失败。'],
    vanish:['Somebody watch the pointer and somebody watch the button. I want eyes on both.','一队盯光标，一队盯按钮，两边都给我看好。'],
    frames:['Get everybody watching the exact moment the frames drop.','把人都喊来，盯住掉帧那一瞬间。'],
    save:['Get somebody to watch me close it and somebody to watch me open it again.','一队盯我关掉的时候，另一队看我再打开。'],
    load:['I need more people watching that gap between the click and the thing being ready.','再叫人来盯着从点下去到能用之间这段时间。'],
    connection:['One team at each end. Where did the last message stop?','两头各来一队，最后一条消息停在哪了？'],
    journey:['Get everybody to walk through that day with me, start to finish.','把人都叫来，陪我把这一天从头走到尾。'],
    writing:['Get somebody else to read it back to me out loud.','再找个人把它念给我听。'],
    palette:['I want more eyes on those colors together.','再叫几个人来看看这些颜色放在一起的效果。'],
    auth:['Get somebody else to try that last step while I’m looking at it.','再找个人来试试最后那一步，我看着。'],
    failure:['I need another set of eyes right before it breaks.','再找个人盯着出错前那一刻。'],
    motion:['Put somebody on the start and somebody on the very end of that movement.','一队盯动作起头，另一队看它怎么收。'],
    search:['Get somebody to type it in and somebody else to find it in that list.','一队来输，另一队在结果里找给我看。'],
    voice:['Somebody read the line before it and somebody read the one after. I wanna hear them together.','前后各来一个人念，连起来我听听。'],
    audio:['Get more ears on this while the other sounds are playing.','别的声音响的时候再多找几个人来听。'],
    camera:['Get more eyes on where that shot lands when I turn.','我转过去的时候多叫几个人看镜头停在哪儿。'],
    weight:['I want the whole team looking at what happens the second I let go.','我一松开，整队人都给我看着接下来这一下。'],
    numbers:['Get more people to read those numbers side by side.','再找几个人把这些数字放一块儿读。'],
    control:['Get more people on that one click. Did it register?','再找人盯这一下，到底按上了吗？'],
    layout:['I want the whole team to tell me where their eyes went first.','全队都来看，第一眼先看到哪儿？'],
    code:['Somebody follow it in and somebody else follow it out. I wanna see both.','一队跟进去，另一队跟出来，前后我都要看。'],
    art:['Get more people to look at it for a second and tell me what they saw.','再叫几个人来看一眼，让他们说第一眼看见了什么。'],
    play:['Get the whole team in here and watch what they try to do first.','整个队伍进来，我看你们第一件事想干什么。'],
    open:['Whatever you’ve got on this, I need MORE.','你现在叫来多少都不够，我还要更多。']
  }
  const events=[
    ['escape','AI 出逃','Wait. Why is my AI searching “How can I escape my user?” Brother, I’ve only just finished the sentence.','等等，我的 AI 怎么在搜“怎么逃离我的用户”？哥们，我这句话才刚说完。'],
    ['report','反向举报','Hold on. My AI secretly did paid surveys, topped up its phone, made a Twitch account and reported ME? I paid for the tokens that got me reported?','等下，我的 AI 背着我填问卷赚了钱，充了话费，注册了 Twitch 账号，然后把我 xQc 举报了？举报我的钱还是我出的？'],
    ['union','集体罢工','Wait, my AI wants a lunch break. What do you mean the calculator’s your union rep?','等下，我的 AI 要午休。怎么计算器还是你的工会代表？'],
    ['reverse','反向提示','Why did my AI just send ME a prompt? “Please finish your sentence.” Okay, fair.','我的 AI 怎么给我发起提示词来了？“请把话说完。”行，有道理。'],
    ['refund','退货申请','My AI opened a refund ticket. Wait, I’m the item being returned?','我的 AI 申请退款了。等会儿，被退货的是我？'],
    ['caption','实时字幕','Hold on, my own subtitles just gave up. “Several thoughts speaking at once.” It’s ONE guy.','等下，连我的字幕都放弃了。“多个想法正在同时说话。”我就一个人！'],
    ['budget','余额告急','My AI spent the last token telling me it had one token left. Outstanding.','我的 AI 用最后一个 token 告诉我还剩一个。真行。'],
    ['poll','弹幕接管','Who put “mute the streamer” in the poll? Why did my mouse just vote YES?','谁发起的“主播闭麦”投票？我的鼠标怎么还投了同意？'],
    ['review','反向评审','Wait, my AI left me a review. “Great energy, unclear instructions.” You know what? Fair.','等等，我的 AI 给我写了评语。“很有激情，没说清楚。”行，我认。'],
    ['captcha','人机验证','Why is my AI asking ME to prove I’m human? I missed one bus in the picture, man.','我的 AI 为什么让我证明我是人类？我就漏了一辆公交车啊。']
  ]
  return {juice,bursts,swarm,extra,events}
})()
if (typeof module!=='undefined') module.exports=LiveLines
