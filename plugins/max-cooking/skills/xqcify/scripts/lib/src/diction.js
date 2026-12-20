// Adjectives are little spoken reactions, never replacements for a
// requirement. Chinese entries are written for the whole utterance.
const StageWords=(()=>{
  const color=[[],
    'fine|行;all right|还行;okay|可以;passable|过得去;decent|像那么回事;fair enough|也成;reasonable|说得通;serviceable|能用',
    'nice|不错;pretty nice|挺好;neat|挺利索;solid|挺扎实;pleasant|挺舒服;clean|挺干净;sharp|够利落;smooth|挺顺',
    'good|好;really good|真好;sweet|带劲;spot-on|很准;crisp|脆生生的;super clean|真干净;pretty slick|有两下子;so satisfying|真解压',
    'great|太棒了;so good|真过瘾;excellent|够漂亮;brilliant|妙啊;gorgeous|真好看;wicked|够狠;punchy|够劲儿;ridiculously clean|干净得离谱',
    'awesome|帅炸了;amazing|太妙了;fantastic|太绝了;incredible|真没想到;electric|来电了;stunning|看得我一愣;wild|太野了;crazy good|好得有点过分',
    'spectacular|太精彩了;phenomenal|绝了啊;insane|也太疯了;outrageous|离大谱了;unbelievable|我都不敢信;showstopping|一下就镇住全场了;mind-blowing|给我看傻了;absolutely filthy|这一下帅得犯规',
    'epic|史诗级的;ridiculous|离谱到家了;monumental|阵仗真大;glorious|太痛快了;explosive|一下就炸开了;legendary|够封神了;colossal|气势拉满了;earthshaking|这动静能掀翻屋顶',
    'unreal|简直不真实;otherworldly|跟外星来的似的;mesmerizing|看一眼就挪不开了;hypnotic|太上头了;sublime|妙到说不出话;impossibly slick|顺得不像真的;spellbinding|魂都给勾走了;transcendent|直接升天了',
    'cosmic|宇宙级的;astronomical|天文级的;galactic|得拿银河当尺子;superhuman|超出人类极限了;cataclysmic|能把地壳掀翻;stratospheric|直冲云霄;reality-bending|这都能把现实掰弯了;mind-melting|脑子都快化了',
    'interstellar|星际级的;out of this world|炸出银河系了;dimension-shattering|次元壁都碎了;universe-ending|宇宙都扛不住;cosmically unhinged|疯到宇宙尽头了;apocalyptic|天都要塌下来了;time-warping|时间都被它拧弯了;supernova-level|超新星爆发也就这样了'
  ].map(row=>typeof row==='string'?row.split(';').map(s=>s.split('|')):row)
  // Each row maps to a LocalScenes ID or a specific performance in engine.
  // Two independent inventions, their mnemonic, and a natural Chinese counterpart.
  const entries={
    vanish:'clickdodge|躲指症|it ducks my click|我一点，它就躲;hoverghost|悬停隐身术|I get close and it ghosts me|鼠标一靠近，东西就没了',
    save:'savenesia|存档失忆症|it saves and then forgets|明明存了，转头就忘;forgettosave|假装记住|the save forgets itself|存档把自己给忘了',
    connection:'laglimbo|掉线悬空态|I’m halfway online|掉了，又没全掉;ghostline|空壳在线|the light is on and nobody’s home|灯还亮着，线早断了',
    frames:'framehiccups|画面打嗝|it moves in little gulps|动一下，噎一下;stuttervision|卡帧连环画|I can count the pictures|每张图我都能数出来',
    load:'waitscreenery|等景|half the view is waiting|等着等着，转圈都成风景了;clicklagoon|点击沼泽|my click just sinks in|点一下，跟掉进泥潭似的',
    motion:'glidesnap|滑停脆|it glides and then snaps into place|前面滑得顺，收住那下又脆;butterbrake|奶油刹|even the stop feels smooth|连停住那一下都是顺的',
    auth:'clicksuspense|一键悬疑|I hit it and wonder if I’m in|按完还得猜进没进去;submitxiety|提交心慌症|my finger wants to press again|手指头忍不住还想点一回',
    failure:'crashouflage|故障隐身术|it hides the second I show someone|一喊人来看，毛病就没了;bugroulette|报错盲盒|same move, different disaster|同一步，回回坏得不重样',
    search:'findability-ish|半搜半猜|I almost find the thing I know is there|明知它在，差一点就搜着了;scrollquest|翻页寻宝|I’m still searching after the search|搜完还得自己找',
    voice:'yaptempo|碎嘴拍|the rambling has a beat|碎嘴也能踩拍子;stumbleflow|磕绊顺口劲|I trip on a word and land on the next|上一句磕巴，下一句刚好接上',
    audio:'earglue|黏耳劲|it sticks in my ear after it stops|声音停了，耳朵还粘着呢;beatmagnet|吸拍力|my head starts nodding on its own|脑袋自己就跟着点起来了',
    travelFilm:'tripsplice|旅剪感|one cut and I’m back on that trip|一剪，整个人就回到那趟旅程里了;memorycam|回忆镜|it feels like I’m there again|一看就跟又去了一趟似的',
    camera:'eyelockery|咬眼感|my eyes lock onto that shot|那个镜头一出来，眼睛就被咬住了;lookpull|拽眼力|the shot pulls my eyes with it|镜头往哪儿带，眼睛就往哪儿走',
    weight:'aftergrip|松手余劲|I let go and still feel the weight|手都松了，那股劲儿还在;driftweight|滑坠感|I can feel the weight slide across|能感觉到那股分量滑向另一边',
    numbers:'glancemath|瞄算|one look and the numbers click|瞄一眼，数字就对上了;chartgravity|图表引力|one number pulls my eyes in|有个数一下把眼睛拽过去了',
    palette:'colorpunch|撞色拳|the colors hit me all at once|颜色一下就撞过来了;eyefizz|眼汽水|the colors pop like bubbles|颜色跟汽水泡似的往外蹦',
    control:'clickcrisp|点脆感|the click feels sharp under my finger|一点下去，指尖都觉得脆;thumbsync|指同步|my thumb and the screen move as one|手指一动，屏幕就跟上了',
    layout:'eyeflow|顺眼路|my eyes know exactly where to go|眼睛自己就知道往哪儿走;glancepath|一眼通|I see the whole route in one look|一眼就能顺着看下去',
    journey:'mapshort|图近脚远|it’s only close on the map|图上挨着，走起来可远了;walkmath|脚程账|I’m counting the walking too|走路花的时间也得算进去',
    writing:'mouthfeelings|嘴感|I can hear the words as I read them|一看这行字，耳边就有人说话;sentencebounce|句弹力|one line bounces me into the next|上一句刚落地，下一句就弹出来了',
    code:'logictrail|逻辑脚印|I can follow the value all the way through|这个值一路怎么变的，我能跟得上;bugtrailers|虫脚印|I can see where it starts going wrong|能看见从哪一步开始跑偏',
    art:'scrollbrake|停划力|my finger stops before my brain does|脑子还没反应，手指先停了;eyehook|钩眼劲|I look away and it pulls me back|都划过去了，眼睛又被勾回来了',
    play:'againability|再来劲|I’m done and I still want another go|都说不玩了，手还想再来一把;handbrain|手比脑快感|my hands get it before I do|我还没懂，手先会了',
    choice:'pickfreeze|选择冻住症|both sound good and now I’m stuck|听着都好，我反倒选不动了;tradefog|取舍迷雾|the more I compare the less I know|越比越拿不准了',
    generator:'promptstretch|一句拉面|one little line stretches into a whole rant|就一句话，扯着扯着变成一大段;yapcompiler|碎嘴编译器|the ramble comes out ready to paste|嘀咕完就能直接贴出去',
    hall:'shadowlag|影迟症|I stop and the shadow takes one more step|人停了，影子还多走一步;afterstep|余步|it’s that step after I stop|停下之后，偏偏又多了那一步',
    light:'lightflip|换光感|same picture, different light|画没动，光一换，味儿全变了;shadebend|光影拐弯|the light changes how I read it|换束光，看着就不一样了',
    mesh:'meshport|网格过门|the mesh crosses into the game|网格跨进游戏那道门;shapehop|模型跳门|it goes from one tool into the game|模型从工具里跳进游戏',
    resume:'playnesia|续播失忆症|I hit play and it forgets my spot|一点继续，它就忘了刚才播到哪儿了;pausewarp|暂停穿越|I pause here and come back somewhere else|明明停在这儿，回来却跑别处去了',
    bakery:'screencrunch|隔屏酥|I can hear the crust through the picture|隔着屏幕都听得见酥皮在响;buttervision|黄油视力|I can almost taste what I’m looking at|眼睛先尝到黄油味了',
    chest:'lootglow|宝气外溢|I can tell it’s rare from way over here|离这么远都看得出来是个稀罕货;raredar|稀有雷达|I see it and instantly know it’s rare|扫一眼就知道它稀有',
    dash:'dashsnap|蹿脆感|my finger moves and I’m gone|手指才一动，人就蹿出去了;tapzap|点蹿|one tap and I’m already over there|一点，人已经到那头了',
    login:'loginlimbo|卡门缝|I’m stuck between signing in and getting in|登是登了，人还卡在门缝里;loopgin|登录回旋门|I keep ending up back at sign-in|绕了一圈，又回到登录那页了',
    plugin:'plugguess|插哪儿学|I’m still figuring out where it goes|我还在琢磨这东西往哪儿插;plugmaze|插件迷宫|I’m lost between the tools|几个工具绕得我头都大了',
    timer:'tickgravity|秒针引力|I keep looking at the countdown|眼睛净往倒计时上跑;clockpull|时间钩子|every tick pulls me back in|每跳一下都把我拽回来',
    cut:'beatsnip|拍缝剪|the cut lands right in the beat|画面正好切进鼓点那条缝里;snarecut|鼓刃感|that drum hit almost cuts the picture for me|鼓点一响，像它自己把画面剪开了',
    checkout:'doubletapocalypse|双击大祸|two taps and I’m worried I paid twice|连点两下，就怕钱也扣两遍;orderclone|订单分身术|one order tries to turn into two|下一单，差点蹦出来两单',
    cinema:'framefever|画格上头|I keep picturing that shot|那个镜头在我脑子里来回放;screenpull|入幕劲|the whole scene pulls me in|整个画面把人拽进去了'
  }
  const words=Object.fromEntries(Object.entries(entries).map(([id,value])=>[id,value.split(';').map(s=>s.split('|'))]))
  const scenes=typeof LocalScenes==='undefined'?require('./scenes'):LocalScenes
  function sceneOf(source,known){
    if(known && words[known] && ['generator','hall','light','mesh','resume','bakery','chest','dash','plugin','login'].includes(known))return known
    const clauses=scenes.mask(source).split(/[.!?。！？\n]+/).filter(s=>s.trim()&&!scenes.constrained(s))
    const s=clauses.join(' ')
    if(/(?:结算|订单|下单|checkout|orders?)\b|下单|订单|结算/i.test(s)&&/duplicate|double|twice|重复|两次|两笔/i.test(s))return 'checkout'
    if(/(?:cut|match|sync|剪辑|剪|切在|切到|切画面|卡拍|卡点|对齐)/i.test(s)&&/snare|drum|鼓点|鼓声/i.test(s))return 'cut'
    if(/(?:timer|countdown|计时器|倒计时)/i.test(s))return 'timer'
    if(/副歌|吉他|歌声|钢琴|编曲|转音|海豚音|chorus|ballad|vocals?|piano|harmonies|\bsong\b/i.test(s))return 'audio'
    if(known && words[known])return known
    const hit=scenes.detect(clauses.map(text=>({source:'self',text})))
    if(hit)return hit.id
    if(/\b(?:film|movie|trailer|cartoon|footage)\b|电影|短片|预告片|动画片/i.test(s))return 'cinema'
  }
  function coin(id,v,cn){
    if(!words[id])return ''
    const [en,zh,meaning,gloss]=v.pick('newword/'+id,words[id])
    return v.pick('finding',cn?[
      '这叫什么来着……「'+zh+'」！'+gloss+'。对，就这个词。',
      '等下，我现编一个词，叫「'+zh+'」。'+gloss+'，懂吧？',
      '就，'+gloss+'……「'+zh+'」！有这个词吗？现在有了。'
    ]:[
      'What do you call that? '+en.toUpperCase()+'. Like, '+meaning+'. That’s the word.',
      'Wait, I’m making up a word. It’s “'+en+'.” You know, '+meaning+'.',
      'Like, '+meaning+'… '+en.toUpperCase()+'! Is that a word? It is now.'
    ])
  }
  return {color,words,sceneOf,coin}
})()
if(typeof module!=='undefined')module.exports=StageWords
