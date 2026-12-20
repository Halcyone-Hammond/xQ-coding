// Display-only recipe presets in portrait order, eight per sheet.
// All lines are original examples, not transcripts or model instructions.
const JuicePersonas=(()=>{
  const groups=Object.freeze(['轻声试麦','日常开麦','超频现场','核爆现场'])
  const rows=[
    // J U I C E R S
    ['sleep','省电模式','Power Save',[1,1,2,1,1,1,1],
      '抱着枕头打瞌睡','半睁着眼，挑最想要的那件事，一句话交代完就睡。',
      'Can it, like… save while I sleep?'],
    ['copy','贴原文','Copy Paste',[2,4,1,1,2,2,1],
      '叼着纸夹举起两张纸','逐字对原稿，连句末那个小点都想留在原位。',
      'Same words. Yeah, keep the weird comma too.'],
    ['solo','单排王','Solo Queue',[3,5,4,3,3,1,1],
      '戴着墨镜竖起一根手指','关掉弹幕，一个人从头试到尾，只讲自己想做的动作。',
      'Gimme the keys. I wanna park it myself.'],
    ['frame','帧探长','Frame Check',[4,10,3,4,10,2,2],
      '隔着放大镜眯起一只眼','把一个动作拆到逐帧看，抓住手已经停了、画面还在动的瞬间。',
      'Right there. My thumb’s up. Why am I still moving?'],
    ['silent','静音导演','Silent Set',[4,5,6,9,7,1,3],
      '在场记板和摄影机旁竖指示意安静','让画面先说话，连观众哪一秒听见雨声都想排好。',
      'Let me hear the rain. Then show me I’m indoors.'],
    ['timer','计时员','On The Clock',[5,9,3,2,5,3,3],
      '紧盯手里的秒表','追问从哪一刻开始算，亲手划定什么才叫快。',
      'Start at the click. Stop when I can actually play.'],
    ['chess','冷面军师','Endgame',[5,8,9,4,8,2,6],
      '下巴抵着黑色棋马','先想对面会走哪步，再让每个看似吃亏的选择藏一手。',
      'Okay, give me a reason to lose that pawn on purpose.'],
    ['night','深夜电台','Night Shift',[5,3,5,7,7,9,1],
      '弯月下对着老式话筒','深夜还在慢慢讲，瞥见弹幕里的妙句，念一遍就接着往下想。',
      '“Leave the hiss in.” Huh. Kinda sounds like the sea.'],

    ['coffee','常温开麦','House Blend',[6,4,5,6,6,5,4],
      '捧着白咖啡杯','日常语速，先聊个大概，喝口咖啡才想起最在意的细节。',
      'Okay, so, like… can I still see my seat from the door?'],
    ['curious','好奇宝宝','Wait Why',[6,1,6,5,6,6,3],
      '歪头望着发光问号','听不懂术语就拿身边的小事打比方，越问越有画面。',
      'Wait, if I mute the guy, do I still hear his shoes?'],
    ['wrench','脑洞扳手','Tinkerer',[6,7,9,5,6,4,4],
      '举着一把大扳手','拆开两套熟悉的规则，挑一处接起来，马上想试效果。',
      'What if the brake pedal winds the clock back too?'],
    ['camera','跟拍狂','On Location',[6,4,6,10,7,4,4],
      '手持摄影机探身跟拍','爱跟着一个人走，让镜头多留两秒，等意外自己入画。',
      'Stay on him. Stay on him. The bus is gonna pass us.'],
    ['judge','细节法官','Final Call',[6,7,5,6,10,6,4],
      '板着脸举起木槌','抓住争议里的一个词，要求两种情况并排摆出来再下结论。',
      'You said “instant.” Okay. Show me both clocks.'],
    ['monitor','耳返怪','Sound Check',[7,6,5,8,6,9,3],
      '掀起一侧耳机侧耳听','会被一声怪响勾住，逮着同样听到的人追问声音从哪来。',
      'Chat, chat, which ear did you hear the door in?'],
    ['captain','开麦队长','Team Captain',[7,6,4,4,7,5,8],
      '手握扩音器指向前方','刚说清目标就开始点人，把两边最容易错开的那一下对齐。',
      'You do the bell. You do the door. Same beat, okay?'],
    ['juicer','果汁本尊','The Juicer',[7,4,5,6,6,5,4],
      '叼着吸管喝橙汁','点子冒出来就想跟人分享，讲到一半又改口，拉你一起看。',
      'Look, look, I want the splash— wait, from inside the cup.'],

    ['spark','灵光一闪','Light Bulb',[8,3,10,5,6,4,3],
      '指着身旁发亮的灯泡','嘴还在讲第一件事，脑子已经把两件事连上了，急着宣布发现。',
      'Wait, why am I leaving the queue? The queue IS the ride!'],
    ['take','一镜到底','One Take',[8,5,7,10,9,2,5],
      '两手比出取景框','一口气从大场面追到小动作，生怕眨眼错过揭晓的瞬间。',
      'Go through the window, keep going, KEEP GOING— there!'],
    ['swerve','极限拉扯','Back And Forth',[8,5,8,5,10,7,2],
      '两支箭头指向相反的方向','替两种选择各演一遍，刚站好一边又发现另一边的好处。',
      'Go left. No, right. Wait, left gets me the bike back!'],
    ['pirate','弹幕海盗','Chat Pirate',[8,3,9,6,7,10,4],
      '戴黑眼罩抢走对话气泡','听见弹幕里半句歪点子，顺手抢过来，把剩下半句讲完。',
      '“Steal the bus.” Dude, dude, steal the whole ROUTE!'],
    ['coach','满级教练','Top Coach',[8,10,5,4,8,8,6],
      '吹着哨子指挥队员','讲得飞快，仍要拉人把同一个动作换个条件再演一次。',
      'Run it back. Same jump, same speed, one frame later.'],
    ['splice','上头剪刀手','Jump Cut',[8,7,6,10,5,5,6],
      '拿着胶片对光细看','眼睛盯画面，耳朵数拍子，总想把转场再往前偷一点。',
      'Cut on the click— no, no, a hair BEFORE the click!'],
    ['hive','蜂群之王','Hive King',[8,5,6,5,8,6,9],
      '头戴蜂王冠，蜜蜂绕着飞','一边分队一边找漏掉的小活，连两队交接都想再派一队。',
      'SWARM IT. Who’s got the gap between those two teams?'],
    ['turbo','超频玩家','Overclock',[8,8,4,3,4,3,1],
      '手指悬在绿光键盘上','操作比话还快，连敲几下，挑手感最不对的那一下说。',
      'Tap, tap, hold— dude, I need that third input to stick.'],

    ['boil','临界沸腾','Boiling Point',[9,2,8,5,6,4,3],
      '水壶在头顶冒蒸汽','想法快溢出来了，一句话没说全，已经抢着纠正自己。',
      'I was gonna say— wait, wait, I KNOW what the steam does!'],
    ['gloves','抢麦冠军','Mic Fight',[9,4,4,3,8,10,2],
      '举起两只拳击手套','一听抬杠就把对方的原话重读一遍，非得抢回来讲清楚。',
      '“Too fast?” TOO FAST? Let me finish the sentence, man!'],
    ['clones','分身大队','Clone Army',[9,4,7,6,8,9,9],
      '三个一模一样的金发脑袋','边跟弹幕争边派人，每次觉得人够了又想多要一队。',
      'Two crews? That’s— dude, get a crew for EACH crew!'],
    ['orbit','宇宙大导','Deep Space',[9,7,10,10,10,3,7],
      '穿着宇航服，背后悬着行星','脑内已经拍到宇宙尽头，说到高潮突然拉回开头那个小东西。',
      'Pull out, out, OUT— oh my god, it’s his pupil.'],
    ['zerg','十倍总指挥','Zerg Rush',[10,7,5,4,8,4,10],
      '挥舞两根荧光指挥棒','把动员力度推到十倍，喊各队同时开工，最后全员合成一版。',
      'ZERG MEANS TEN TIMES THE EFFORT! ALL AT ONCE! ONE CUT!'],
    ['bars','连珠炮','Rap Battle',[10,5,6,6,6,2,1],
      '手握麦克风，音浪炸开','独占一支麦，前半句连抢三拍，后半句突然压低声音落到需求。',
      'Tap it, snap it, RUN IT BACK— okay. Leave the breath in.'],
    ['duel','弹幕决斗王','Chat War',[10,3,6,4,9,10,2],
      '两边愤怒气泡同时夹击','有人接着顶嘴就可能吵上好几轮，得从弹幕手里抢空当讲正题。',
      'YOU AGAIN?! Chat, chat, I need ONE second to pitch this!'],
    ['juice','神谕降临','THE JUICE',[10,1,10,10,10,10,10],
      '金发闪着电弧，双眼射出激光','嘴跟脑子抢跑，吵到一半突然想通了，立刻把所有人派去做那一下。',
      'YO, I GOT IT— SWARM THE SPARK! Wait. Make it whisper.']
  ]
  const all=Object.freeze(rows.map(([id,name,title,[J,U,I,C,E,R,S],icon,description,line],index)=>
    Object.freeze({id,name,title,group:groups[Math.floor(index/8)],icon,description,line,
      levels:Object.freeze({J,U,I,C,E,R,S})})))

  // Start with the delivery range. Keep J8, J9 and J10 distinct. A change
  // in J should be audible even within the broader quiet and everyday sets.
  // Squared distance lets a single maxed fader beat a balanced default.
  const band=J=>J<=5?5:J<=7?7:J
  const base=all.find(p=>p.id==='juicer').levels
  function pick(levels){
    const {J,U,I,C,E,R,S}={...base,...levels}
    const range=band(J)
    let nearest,best=Infinity
    for(const persona of all){
      const p=persona.levels
      if(band(p.J)!==range)continue
      const delivery=(p.J-J)*(range===5?6:2)
      const distance=delivery**2+(p.U-U)**2+(p.I-I)**2+(p.C-C)**2+
        (p.E-E)**2+(p.R-R)**2+(p.S-S)**2
      if(distance<best){nearest=persona;best=distance}
    }
    return nearest
  }
  return {all,groups,pick}
})()
if(typeof module!=='undefined')module.exports=JuicePersonas
