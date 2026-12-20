// The offline sketch and the model brief use independent choices. No shared props.
// No speaker, footage, casino visit, stake or win is asserted as a historical fact.
const MacauReel=(()=>{
  const takes=[
    ['credits',
      ['Say there’s a shot of me at the door saying I’m done. Start rolling credits.','比方说我站门口喊拍完了，片尾开始滚。'],
      ['That’s the last shot. I’m out.','就这一条，收工。'],
      ['Then I hear myself say, wait, one more. Same door. It’s dark out.','然后听见我自己说，等一下，再拍一条。还是那扇门。天都黑了。'],
      ['Every time I say last shot, start the credits over.','我每说一次最后一条，片尾就从头滚一遍。'],
      ['the door','the credits','the light changing','门口','片尾','天色变暗那一下']],
    ['books',
      ['Say I’m flipping through the footage. Same shot twice. Put those two little thumbnails next to each other.','假设我在翻素材。两个一模一样的镜头。把这俩小缩略图并排搁那儿。'],
      ['BOOK, BOOK, BOOK. The third one has to match.','BOOK，BOOK，BOOK。第三张肯定也一样。'],
      ['What’s the third one? The inside of my pocket.','第三张是啥？我裤兜里面。'],
      ['Leave the screen black for a second. I want to hear the keys in there.','黑一下别急着切。我要听见兜里钥匙碰的声音。'],
      ['the two thumbnails','the pocket','the rattle of the keys','两张缩略图','裤兜','钥匙响的那一下']],
    ['lift',
      ['If there’s a shot in a lift, freeze it when the number hits seven.','要是有一段拍电梯，就停在跳到七那一帧。'],
      ['Seven. Come on, another seven.','七。来，再来个七。'],
      ['Eight. Oh my god, it’s a lift.','八。哎哟，这是电梯啊。'],
      ['Keep the ding and cut to me still standing there. I missed my floor.','叮那一下留着，切到我还站在里头。坐过了。'],
      ['the number display','the open door','the ding','楼层数字','打开的门','叮的那一声']],
    ['wheel',
      ['Say there’s this little ticking noise on the clip. It slows down, right?','假设素材里有个哒哒哒的声音，越来越慢，对吧？'],
      ['Come on, one more spin.','来，再转一把。'],
      ['Wait. Pull the camera back. It’s the wheel on a guy’s suitcase.','等下。镜头拉远。是人家行李箱底下那个小轮子。'],
      ['As soon as I say one more, cut to the other wheel.','我一说再来一把，就切到另外一个轮子。'],
      ['the ticking','the suitcase','the second wheel','哒哒声','行李箱','第二个轮子']],
    ['bonus',
      ['If I forget to stop recording, keep the little red timer going after the movie ends.','我要是忘了关录像，正片结束那个小红计时器还在走。'],
      ['Wait, there’s a whole extra scene here.','等会儿，后面还有一整段呢。'],
      ['What did I get? Forty seconds of me trying to get the cap back on.','奖我什么？四十秒的我在那儿拧镜头盖。'],
      ['The second it clicks, end the whole thing.','咔嗒一扣上，整部片子就结束。'],
      ['the timer','the lens cap','the last click','计时器','镜头盖','最后那一声']],
    ['miss',
      ['Say I’m running for the lift and the doors close right here. Back it up a little.','比如我跑着去赶电梯，就差这么一点儿门关了。往回倒一下。'],
      ['This time I make it. I’m due.','这把总该赶上了吧。'],
      ['Same door. Still shut. I’m a frame late every time.','还是那扇门。又关上了。我每回都晚一帧。'],
      ['Let me almost get in three times. On the fourth one just hold on my face.','差一点赶上，放三遍。第四遍就停在我脸上。'],
      ['the lift doors','my face','the last step','电梯门','我的表情','最后那一步']]
  ]
  const chat=[
    ['Do we get to see the view?','You will. Give me a second.','能看到风景吗？','能。给我一秒。'],
    ['Just cut to the good part.','This is the good part.','直接剪到最好看的那段吧。','这段就是最好看的。'],
    ['Cash out.','Dude, I’m in the photos app.','见好就收吧。','哥们，我这还在相册里呢。']
  ]
  function pick(p,info,key,random){
    const {I,E}=p.levels
    const text=info.effective
    if(key!=='travelFilm' || info.domain!=='film' || info.act!=='create' || I<5 || E<7 ||
      !/\bmaca[ou]\b|澳[门門]/i.test(text) || p.brief.fixed?.trim() || Object.keys(p.locks||{}).length ||
      info.observation || info.locked.some(t=>!/(?:\bmaca[ou] only\b|\bonly (?:in )?maca[ou]\b|只(?:限|在|要)?澳[门門])/i.test(t)) || info.evidence.some(x=>x.dismissed))return null
    if(/\b(?:no|never|without|avoid|except|exclude|only (?:show|film|food|foodies|nature)|just (?:the )?food|not|don['’]?t|do not|family[ -]friendly|serious|solemn|kids?|children|verbatim|literal|translate|documentary|strictly)\b|\b(?!maca[ou]\b)[\w-]+[ -]only\b|不要|禁止|不许|不想|不能|不加|不拍|别|避免|不含|不涉及|排除|除外|原样|只(?:拍|讲|看|能拍|剪|要美食)|严肃|亲子|儿童|纪录片/i.test(text))return null
    const draw=random(p.seed,'macau/film'),watch=random(p.seed,'macau/watch/'+text.trim())
    const angle=direction(p,random)
    const [id,scene,call,result,callback,work]=takes[Math.floor(draw*takes.length)]
    // Rotate the desk reaction independently of the shot and its callback.
    if(!angle.prediction){
      const setup=scene.map((line,i)=>line+(i?'':' ')+
        (id==='books'?['The third one has to match.','第三张肯定也一样。'][i]:call[i]))
      const remark=['Why would you keep that?', 'I want my face in it.', '这个为什么留着？','我要留着我的表情。']
      return {id,setup,turn:result,callback,work,chat:[...chat.slice(0,2),remark],angle}
    }
    const stage=typeof LiveTake==='undefined'?require('./live-take'):LiveTake
    const pair=stage.playback[Math.floor(watch*stage.playback.length)]
    const setup=scene.map((s,i)=>[s,pair[i*2],call[i]].join(i?'':' '))
    const turn=result.map((s,i)=>s+(i?'':' ')+pair[i*2+1])
    return {id,setup,turn,callback,work,chat,angle}
  }
  // Let the model choose the subject and the physical action. The humour is
  // in how the speaker reads an everyday moment, not a prescribed object.
  const reactions=[
    ['odds','I start estimating the odds of something far too small to matter.'],
    ['streak','I mistake a coincidence for a winning streak.'],
    ['bargain','I catch myself bargaining with something that cannot hear me.'],
    ['tell','Something about the way I act gives away how badly I want a trivial win.'],
    ['luck','I take personal credit for a bit of pure luck.'],
    ['rules','My definition of winning quietly changes halfway through.']
  ]
  const edits=[
    'Let the audience catch on before I do.',
    'Make a small sound change how we read that moment.',
    'Leave in a beat I would normally cut out.',
    'Let the next shot contradict my confidence.'
  ]
  function direction(p,random){
    const key=p.brief.text.trim().toLowerCase()
    const [id,angle]=reactions[Math.floor(random(p.seed,'reaction/'+key)*reactions.length)]
    const beat=Math.floor(random(p.seed,'edit/'+key)*edits.length)
    // Bargaining with an object or catching my own tell can stand alone.
    // Other angles can use an online prediction if the model supplies a pair.
    const prediction=['odds','streak','luck','rules'].includes(id)
    return {id:id+'-'+beat,prediction,hint:'Invent an ordinary non-gaming detail from the trip. '+angle+' '+edits[beat]}
  }
  return {pick,direction}
})()
if(typeof module!=='undefined')module.exports=MacauReel
