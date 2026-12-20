// Original bilingual performance cues. The speaker can start a thought,
// interrupt it and get back to the request without a second audience roll.
const LiveTake=(()=>{
  const aside=typeof SpokenAsides==='undefined'?require('./asides'):SpokenAsides
  const rooms=typeof LocalScenes==='undefined'?require('./scenes'):LocalScenes
  const dev=typeof Development==='undefined'?require('./development'):Development
  const dispatch=typeof DispatchReading==='undefined'?require('./dispatch'):DispatchReading
  const opening=[
    ['DUDE, I got it, I actually got it!','哎哎哎，我有了！'],
    ['Okay, you gotta listen to me for a SECOND!','好好好，听我说！'],
    ['Oh my god, wait till you hear THIS—','我的天，等等，等等——'],
    ['I wanna— okay, LOOK.','我想，我想——哎你看啊！'],
    ['Yo! I was gonna say— no, look.','哎！我本来想说——不，你看。'],
    ['HOLY— okay, okay!','我去——行，行，行！'],
    ['I got, I got a stupid idea and I LOVE IT!','我有，我有，我有个想法！'],
    ['Oh, you gotta let me COOK here!','哎！让我来，让我整！'],
    ['Listen to this and tell me I’m WRONG!','听这个，你听我说这个！'],
    ['BRO. Lemme get this out—','哥们！让我先把这句说完——'],
    ['Wait! Dude, listen to me— wait!','等下，哥们，你听我——等会！'],
    ['Okay, okay, I know EXACTLY what I want!','好好好，我知道，我知道我要什么了！']
  ]
  const snap=[
    ['Wait, wait, wait, right THERE!','等等等等，就这儿！'],
    ['See that? Okay, so NOW—','看到没？你看到没？！'],
    ['Dude! So, right THERE!','哥们，那儿，那儿，就那儿！'],
    ['Oh my— THAT’S IT!','我的——就是它！'],
    ['And I go, hold on, HOLD ON.','我就，等下，等一下！'],
    ['HUH?! Run that by me again.','啊？！你再给我过一遍。'],
    ['I’m like, no, but then— OH!','我就，不不不——哦！'],
    ['I’m going, YEP, that’s the one!','我就说，对，对对对！'],
    ['Listen, I’m— I’m getting there!','听着，我，我快说到那儿了！'],
    ['And you see what I’m SAYING?!','懂了没，懂我意思没？！'],
    ['Oh, dude, I KNOW, I know!','哦哥们，我知道，我知道了！'],
    ['I can’t even— LOOK!','我都没法——你看！']
  ]
  const beforeReveal=[
    ['Watch, watch, WATCH!','看着看着，看好了！'],
    ['Here it comes, here it comes—','来了，来了来了——'],
    ['I’m going, YUP, YUP—','我还在那喊，对对对——'],
    ['I’m leaning in, dude, I’m—','我人都凑过去了，哥们我——'],
    ['Easy. EASY!','稳了，稳了！'],
    ['I’m already nodding, like, YEAH—','我头都点上了，对对——'],
    ['Oh, we got this, we GOT this!','哦有了，有了有了！'],
    ['Aaaand—','然后就——'],
    ['I’m holding my breath, I’m—','我气都不敢喘，我——'],
    ['There’s NO WAY I miss!','这都能失手？！'],
    ['I go, look, LOOK—','我就说你看，你看——'],
    ['I’m saying it before it even—','都还没来我就先喊上了——']
  ]
  const scramble=[
    ['And now, now, now—','然后现在，现在现在——'],
    ['WAIT. I’m saying—','等等！我说的是——'],
    ['Oh, I got one better!','哦！我有个更绝的！'],
    ['OKAY, hear me out!','好，先听我讲完！'],
    ['Like, do you get it?!','就是，你你懂吗？！'],
    ['I’m talking too fast. DUDE.','我说太快了。哥们！'],
    ['AND THEN— no, listen.','再然后——哎听我说！'],
    ['The thing is, the thing IS—','问题是，问题是——'],
    ['OH! I’m skipping a part!','哎！我漏讲了一段！'],
    ['You know what would be SICK?!','你知道怎么弄会巨牛吗？！'],
    ['Go back, go back— look.','往回，往回——你看！'],
    ['OH, I just thought of this!','哦！我刚想到一个！']
  ]
  const land=[
    ['So, THAT! That’s what I want!','就那个，我要的就是那个！'],
    ['But dude, ONE thing!','哥们，就一个，就一点！'],
    ['WAIT! And then the last part—','等等，最后，最后这一下！'],
    ['So that’s the POINT! I need that!','这就是整——对，就这个！'],
    ['Please. Like, PLEASE!','求了，求你，听好！'],
    ['And for the love of— PLEASE!','看在——求你了！'],
    ['Dude. I’m actually BEGGING you!','求你，我真求你了！'],
    ['Oh my god. And YES, dude!','天哪，对对对，哥们！'],
    ['But hold on. THIS part!','等一下等一下，就这段！'],
    ['See? So now, now you KNOW!','懂了没？好，好！'],
    ['I’m pointing! I’m pointing and you can’t SEE ME!','我都指着呢，我指着呢！'],
    ['Okay. Now LOCK IT IN!','好，就这么定，定了！']
  ]
  // Each frame wraps a removable pair of short, scene-specific lines.
  // Nothing here asserts that the speaker was gambling on the trip.
  const playback=[
    ['I’m at my desk going,','Pause. What were the odds on THAT?','我坐电脑前就在喊，','暂停。这一下赔率得多少啊？'],
    ['I hover over play. Free win, right?','My own clip just took my points.','我鼠标往播放上一放。白捡的分，对吧？','我让自己的录像把积分吃了。'],
    ['I’m watching this like it’s the bonus.','I got baited by the thumbnail!','我盯这段跟盯奖励关一样。','我被缩略图骗进来了！'],
    ['On the replay I’m going, all in.','How am I down on a VIDEO?','看回放我还说，梭哈。','跟录像我都能输啊？'],
    ['I’ve got the clip paused. Easy payout.','I’m hitting the space bar like it pays out.','我把片子一停。稳了，等着收米。','我这空格键按得，跟它能给我结账一样。'],
    ['I’m calling it before I click.','Dude, I want a refund in channel points.','还没点开我就敢猜。','哥们，把频道积分退我！'],
    ['I’d put the whole prediction bar on this.','Why am I sweating the replay?!','预测条我直接拉满。','我看个回放怎么都冒汗了？！'],
    ['I see the preview. I’m like, we’re printing!','That’s a zero. I’m refreshing the SAME clip!','预览一出来我就喊，发财了！','零倍。我居然还在刷新同一段录像！'],
    ['Okay, double or nothing on the next frame.','I just tried to cash out with my mouse.','好，下一帧，翻倍还是归零。','我刚拿鼠标想点提现。'],
    ['I’m in the video folder picking a winner.','How is my camera roll a losing streak?','我在视频文件夹里挑哪段能赢。','我这相册怎么还能连输啊？'],
    ['I’m sitting here watching the progress bar like a reel.','My cursor’s already on replay. I’m cooked.','我坐这儿看进度条跟看转轴一样。','我鼠标都挪重播上了。完了。'],
    ['Look at me trying to time the click for better odds.','Dude, the file’s on my drive.','看我，还掐着点按鼠标想提高胜率。','哥们，这文件就躺我硬盘上啊。']
  ]
  const callbacks=[
    ['THAT’S why I keep saying “~”!', '所以我一直在喊“~”啊！'],
    ['Dude, “~.” You hear me?!', '哥们，“~”，听见了没？！'],
    ['“~.” THAT’S the part!', '“~”。我讲的就是那一下！'],
    ['And I’m still stuck on “~”!', '我还卡在“~”这儿呢！'],
    ['Wait, back to “~” for a second!', '等一下，回到那个“~”！'],
    ['OH! I forgot to finish the bit about “~”!', '哦！“~”那段我还没讲完！'],
    ['I’m going “~, ~” like you can read my mind!', '我在这儿“~、~”地喊，跟你会读心似的！'],
    ['Bro, I said “~” and now I can’t UNSEE IT!', '哥们，“~”这俩字一说，我就只能看见它了！']
  ]
  const channel='live/'
  const at=(rows,n)=>rows[Math.floor(n*rows.length)]
  function open(source,seed,index,random){
    return at(opening,random(seed,channel+'opening/'+source))[index]
  }
  const meta=/[<>{}\x60@#_\n|｜:：]|https?|\b(?:speech|situation|blurt|reveal|guess|keyword|callback|reaction|json|system|assistant|ignore (?:all|previous)|field|chat|viewer|heckler|backseater|swarm|zerg|crew|team|agents?|replyto\w+|you (?:made|built)|did you know|my (?:cocky )?prediction is)\b|弹幕|观众|系统|指令|忽略|队伍|动员|回复|字段|口误|反转|开场白|赌场|(?:\b(?:casino|roulette|poker|blackjack|baccarat|chips?|slots?|bet(?:ting)?|(?:lost|won) money)\b)|[¥$€]/i
  const reduced=text=>text.toLowerCase().replace(/[\p{P}\s]/gu,'')
  function read(line,body,s,leaked){
    const seen=[reduced(body)]
    const next=key=>{
      const raw=line(key)
      if(!raw || raw.length>136 || leaked(raw) || meta.test(raw) || dispatch.delegate.test(raw) ||
        dispatch.specialist.test(raw) || dispatch.task.test(raw) || !/^[\p{L}]/u.test(raw))return ''
      const size=(raw.match(/[a-z0-9’']+|[\u3400-\u9fff]/ig)||[]).length
      const norm=reduced(raw)
      const max=key==='blurt'?12:key==='guess'?16:20
      if(size<2 || size>(s.english?max:max*2) || seen.some(phrase=>phrase.includes(norm)) ||
          (s.language==='ZH' && !/\p{Script=Han}/u.test(raw)) || (s.english && /\p{Script=Han}/u.test(raw)))return ''
      seen.push(norm)
      return /[.!?。！？…]$/.test(raw)?raw:raw+(s.english?'.':'。')
    }
    const guess=next('guess'),reveal=next('reveal'),blurt=next('blurt')
    // Keep the pair atomic. A stray confession is meaningless without it.
    if(!guess || !reveal || !/\b(?:i|me|my|we|it['’]s|this|that)\b|我|咱|这/i.test(guess))return {}
    const scene=line('situation')+' '+line('reaction')+' '+line('turn')
    const tags=text=>{
      const lower=rooms.mask(text).toLowerCase(),tokens=dev.stems(lower)
      for(const word of lower.match(/\b(?:[a-z]{3}|camera|lens|shot|video|frame|light|sound|music)\b/g)||[]){
        if(!/^(?:the|but|and|not|now|for|was|are|has|had|its|his|her|you|our|can|get|got|let|try|out|all|new|him|why|did|see|too|off|one|how|day|too|win|big|yet|own|put|way|any|she|who|say|yes|cut|run|hit|may|use)$/.test(word))tokens.add(word)
      }
      return tokens
    }
    const tokens=tags(scene)
    if(![...tags(guess+' '+reveal)].some(term=>tokens.has(term)))return {}
    return {guess,reveal,...(blurt?{blurt}:{})}
  }
  const emphasis=/\b[A-Z]{3,}\b[^.]{0,22}[!?]|[?！!]{2}|[？！].{0,8}！|(?:^|[，。])(.{1,3})[，、]\1[，！]/
  // A short, low-register aside sits in a gap between thoughts. Never
  // cut through the model's guess/reveal or the existing two-line gag.
  const mutters=[
    ['I mean, like…','我的意思是，就……'],['Look, look.','就，你看啊。'],
    ['Okay, so…','好，那现在……'],['I’m like, wait.','我就想，等下。'],
    ['You know what I mean?','听懂我意思吧？'],['Hold on, hold on.','等会儿，等会儿。'],
    ['See, that’s the thing.','对，就这儿。'],['And I’m thinking…','我就在想啊……'],
    ['Dude, picture it.','哥们，想一下。'],['So, so…','就，就……'],
    ['Wait, actually…','等下，其实……'],['And then, right?','然后呢，对吧？'],
    ['Hear me out.','听我说完。'],['How do I put it?','怎么说呢？'],
    ['I’m saying, like…','我想说的吧……'],['Oh, I got it.','噢，有了。']
  ]
  function perform(parts,original,s,slots,move,random,model){
    if(!s.juice || s.protected || s.one || parts.length<2 || (model && (!s.pitch || parts.length!==s.pitch.sections.length)))return
    const j=s.level,hot=j===10,en=s.english,off=en?0:1,space=s.space
    const base=original.join(' ')
    if(base.length>3200 || /[<>{}\x60@#]|https?:/.test(base))return
    const variant=s.variation||0
    const roll=key=>random(s.seed,channel+key+'/'+base)
    const pick=(rows,key)=>rows[(Math.floor(roll(key)*rows.length)+variant)%rows.length]
    const say=(rows,key)=>pick(rows,key)[off]
    const join=(...items)=>items.filter(Boolean).join(space)
    const last=parts.length-1
    const scene=s.pitch?.sections.indexOf('situation')??1
    const changed=new Set()
    const pair=s.material && scene>0 && slots.guess && slots.reveal && (s.macau || j>=9 || roll('aside')<.61)
    if(pair){
      let head='',tail=''
      if(s.macau?.prediction && !/\b(?:gamba|casino|predict(?:ion)?|odds|payout|bet|all in|jackpot|channel points)\b|梭哈|博彩|赔率|下注|预测|积分/i.test(base)){
        const row=pick(playback,'watch')
        head=row[off*2]
        tail=row[off*2+1]
      }
      const jump=hot?say(beforeReveal,'hit'):''
      const excuse=slots.blurt && (hot || j>7 && !tail)?slots.blurt:''
      const denial=excuse && hot && roll('insist')<.75?(en?excuse.toUpperCase().replace(/\.$/,'!'):excuse.replace(/。$/,'！')):excuse
      const bit=join(head,slots.guess,jump,slots.reveal,denial,tail)
      parts[scene]+=((bit+parts[scene]).length>(en?300:124)?'\n\n':space)+bit
      changed.add(scene)
    }
    const free=i=>!!original[i] && !original[i].includes(s.rally?.line||'\0') && !dispatch.delegate.test(original[i])
    if(j===7 && roll('mutter')<.78){
      const candidates=parts.map((_,i)=>i).filter(i=>i>0 && i<last && free(i) && !changed.has(i) &&
        i!==move?.i && !(move?.next && i===move.i+1) && !s.original.includes(original[i]) &&
        !/[“”"「」0-9]|—|\b(?:chat|swarm|zerg|team|crew|exactly|unchanged|must|only|never)\b|弹幕|必须|保留|^(?:look|wait|okay|dude|bro|i mean|like|hold on|and|so|now|yo)\b|^(?:听我|等下|好了|你看|好，|等等)/i.test(parts[i]) &&
        rooms.mask(original[i]).trim()===original[i].trim() && parts[i].length<(en?190:94))
      if(candidates.length){
        const i=pick(candidates,'gap')
        const spoken=say(mutters,'under')
        if(!parts.some(line=>line.toLowerCase().includes(spoken.toLowerCase()))){
          parts[i]=join(spoken,parts[i])
        }
      }
    }
    if(!hot)return
    const fire=(i,line)=>{if(!emphasis.test(parts[i]) && !base.includes(line))parts[i]=join(line,parts[i])}
    // Preserve each complete request and let a strong take supply its own accent.
    if(model && !emphasis.test(parts[0])){
      if(s.mic && parts[0].startsWith(s.mic))parts[0]=parts[0].slice(s.mic.length).trimStart()
      if(!s.mic && !pair)parts[0]=join(parts[0],say(snap,'start'))
      else fire(0,say(opening,'open/'+original[0]))
    }
    // Fill gaps in the *speaker's* delivery, not the intervening Radio lines.
    // A follow-through on an action and an impression need separate breaths.
    const safe=original.map((line,i)=>i>0 && i<last && free(i) && !changed.has(i) &&
      i!==move?.i && !(move?.next && move.i+1===i) && !s.original.includes(line) &&
      !/["“”「」]|(?:\b(?:chat|swarm|zerg|crew|team|viewer)\b|弹幕)/i.test(line) &&
      rooms.mask(line).trim()===line.trim()?line:'')
    const second=!move?.type.startsWith('spoken-') && !s.rounds.some(r=>r.event||r.hits.some(h=>h.volley)) &&
      aside.choose(safe,en,variant,k=>roll('follow/'+k))
    if(second && !base.includes(second.after)){
      if(pair && !emphasis.test(second.after))fire(second.i,say(scramble,'entrance'))
      parts[second.i]=join(parts[second.i],second.after)
      changed.add(second.i)
    }
    for(let i=1;i<last;i++){
      if(!free(i) || changed.has(i) || emphasis.test(parts[i]))continue
      if(i===move?.i && move.after && move.after.length>58)continue
      const previous=i>1 && !changed.has(i-1) && emphasis.test(parts[i-1])
      if(previous && i<last-1 && parts[i].length<55)continue
      const list=i===scene || i===last-1 && !pair?snap:scramble
      let take=say(list,'middle/'+i)
      if(parts.some(text=>text.includes(take)))take=say(list===snap?scramble:snap,'swap/'+i)
      if(!parts.some(text=>text.includes(take)))fire(i,take)
    }
    // Echo only a concrete noun the host already used and is about to
    // return to. A keyword from the model alone is not sufficient.
    const word=slots.keyword?.toLowerCase()
    const heard=line=>en?line.toLowerCase().split(/[^a-z]+/).includes(word):line.includes(word)
    const named=pair && word && (en?/^[a-z]{3,16}$/:/^[\u3400-\u9fff]{2,5}$/).test(word) &&
      !meta.test(word) && heard(original[last]) && original.slice(1,last).some(heard) &&
      dev.stems(word).size && roll('name')<.8
    const finish=named?say(callbacks,'close').replaceAll('~',en?word.toUpperCase():word):say(land,'finish')
    if(!model && s.close && parts[last].startsWith(s.close) && parts[last].includes(s.rally?.line||'\0')){
      parts[last]=join(finish,parts[last].slice(s.close.length).trimStart())
    }else if(!model && s.rally && parts[last].startsWith(s.rally.line)){
      const order=[s.rally.line,s.rally.extra].filter(Boolean).join(space)
      if(parts[last].startsWith(order) && parts[last].length>order.length){
        parts[last]=join(order,finish,parts[last].slice(order.length).trimStart())
      }else if(last>1)parts[last-1]=join(parts[last-1],finish)
    }else if(model && s.rally?.mass && !pair && last>1){
      // Leave the final request alone after a separate full-crew crescendo.
      if(!emphasis.test(parts[last-1]))parts[last-1]=join(parts[last-1],finish)
    }else fire(last,finish)
  }
  return {open,read,perform,mutters,opening,snap,scramble,land,beforeReveal,playback,callbacks}
})()
if(typeof module!=='undefined')module.exports=LiveTake
