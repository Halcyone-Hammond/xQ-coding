// A performance is chosen from host speech before Radio or crew text is inserted.
// The evidence is an actual action, an echoed noun or a safe hesitation. Nothing
// from this bank is presented to the writer as an example to copy.
const Juice=(()=>{
  const asides=typeof SpokenAsides==='undefined'?require('./asides'):SpokenAsides
  const bank=typeof JuiceLines==='undefined'?require('./juice-lines'):JuiceLines
  const scenes=typeof LocalScenes==='undefined'?require('./scenes'):LocalScenes
  const limits=/\b(?:verbatim|exactly|literal(?:ly)?|translate|formal|documentary|serious|solemn|strictly|concise|just the|no (?:extra|new|jokes?|humou?r|filler|banter|sound effects?|asides?)|(?:do not|don['’]t|never|without|avoid) .{0,24}(?:add|jok|humou?r|expand|invent|interrupt|ad[- ]lib|sound effect|improv|filler|banter))\b|不要|不许|禁止|不准|别加|请勿|严肃|正式|原样|逐字|照抄|翻译|不加|只要|不可改|不改|纪录片|简洁/i
  const commands=/\b(?:must|never|don't|don’t|do not|only|exactly|strictly|without|no (?:extra|new)|avoid|keep unchanged|preserve|cannot|should not|shouldn['’]t)\b|不许|禁止|别动|不要|必须|保留|仅限|原样|不准|不做|不得|只要|不能/i
  const role=/\b(?:chat|backseater|heckler|swarm|zerg|crew|teams?|agents?|everybody|all hands|my guys|viewer)\b|弹幕|指挥哥|抬杠|火开到|动员|全员|[一二三]队|各组/i
  const noise=/\b(?:tktk\w*|brrr+\w*|drrr+\w*|[wv]rrr+\w*|skrr+|nyoo+\w*|taka-taka|who+sh|boom[ -]boom)\b|哒哒|嗒嗒|咔咔|咚咚|嗡嗡|嘟嘟/i
  const self=/\b(?:why am i|how am i|i just realized|i['’]m sitting here|i can['’]t even|i['’]m (?:doing|betting) .{0,20} on)\b|我怎么|我居然|我竟然|我连.{1,12}都|我刚反应/i
  const blocked=/[<>{}\x60@#]|https?:|[a-z]:\\|(?:^|\s)(?:\w+\/){2}|___|\b(?:TODO|JSON|SQL|API|URL)\b/
  const heft=(s,en)=>en?(s.match(/[\w’'-]+/g)||[]).length:s.replace(/[\s\p{P}]/gu,'').length*.65
  const inScope=info=>['create','edit'].includes(info.act) ||
    info.act==='open' && !!info.situation && /^(?:请|帮我|把|给我)|调.{0,4}一点/.test(info.effective)
  function flexible(p,info,short=false){
    const production=/^(?:no (?:chat|audience|interruptions|swarm)|(?:不要|禁止|不加)(?:弹幕|插话|动员|加人|swarm))$/i
    const boundary=/^(?:[\p{L} -]{2,30} only|only in [\p{L} -]{2,30}|只(?:限|在|要)[\u3400-\u9fff]{2,6})[.!。]?$/iu
    const direct=info.effective.replace(/(?:^|[。，.,!?！？]\s*)(?:no (?:chat|audience|interruptions|swarm)|(?:不要|禁止|不加)(?:弹幕|插话|动员|加人|swarm))(?=[。，.,!?！？]|$)/gi,'')
    return !p.brief.fixed?.trim() &&
      !Object.keys(p.locks||{}).length && !info.locked.some(t=>!boundary.test(t.trim()) && !production.test(t.trim())) && !info.evidence.some(x=>x.dismissed) &&
      (inScope(info) || short && ['open','ask'].includes(info.act)) && !limits.test(direct) && !blocked.test(info.effective) &&
      info.effective.length<650
  }
  function eligible(p,info,guarded,one){
    const {J,I,E}=p.levels
    return J>=7 && I>=2 && E>=4 && !one && !guarded && flexible(p,info)
  }
  // One breath has a delivery budget even at I1. No extra idea, audience
  // or assignment. Explicitly fixed words still take precedence.
  function shortVoice(p,info){
    return p.levels.J>=5 && !info.hold && !info.limitsOnly && !info.reported.length &&
      !info.literal.length && !info.locked.length && !/\n|\b(?:only|unchanged|word for word|just say)\b|照念|原封不动|仅限/i.test(info.effective) &&
      flexible(p,info,true)
  }
  function breath(raw,s,random){
    const clean=raw.trim().replace(/^(?:"([^"\n]+)"|“([^“”\n]+)”|「([^「」\n]+)」)$/u,(_,a,b,c)=>a||b||c)
    if(!clean || clean.length>270 || blocked.test(clean) || /[\n“”"「」]/.test(clean))return clean
    const hot=s.level>=9
    const zh=/\p{Script=Han}/u.test(clean) && (s.language!=='EN' || !/[A-Za-z]/.test(clean))
    let bare=clean.replace(/[.!！。]+$/u,'').trimEnd()
    const source=s.original.replace(/[.!！。]+$/u,'').trimEnd()
    // If the model merely prepended a self-assignment to a direct
    // imperative, restore the addressee. Never infer missing task words.
    const imperative=/^(make(?: me)?|give me|build(?: me)?|draw(?: me)?|let me|i (?:wanna|want|need)|write(?: me)?|fix|cut|design|create)\b/i
    const assigned=bare.match(/^I(?: (?:need to|want to|wanna|have to|will|can)|['’]ll) ((?:make|give|build|create|draw|write|design|fix|cut)\b.+)$/i)?.[1]
    if(assigned && [assigned,assigned.replace(/^(\w+) you\b/i,'$1 me')].some(x=>x.toLowerCase()===source.toLowerCase()))bare=source
    // A lone reaction isn't a request. When a lead-in sits on an
    // otherwise verbatim ask, accent that pickup without adding a clause.
    const pickup=/^((?:oh|yo|hey|okay|wait|dude|bro|bruh|look|listen|man|wow)\b|哎|欸|诶|等等|等下|我说)[,，!！\s—-]*(.*)$/iu
    const cue=bare.match(pickup)
    if(cue && !cue[2])bare=source
    if(cue && cue[2].toLowerCase()===source.toLowerCase()){
      if(s.variation)bare=source
      else if(s.level===10 && !/[?？]$/.test(bare)){
        if((cue[2].match(/\b[A-Z]{3,}\b/g)||[]).some(word=>!source.includes(word)))return clean
        const lead=cue[1].toUpperCase()
        const action=cue[2].match(imperative)?.[0]
        if(zh)return lead+'，'+lead+'——'+cue[2]+'！'
        if(action && random(s.seed,'pickup/'+bare)<.6)return lead+', '+action+'— '+cue[2]+'!'
        return lead+', '+lead+'—'+cue[2]+'!'
      }
    }
    // Let the actor's own delivery stand. Quoting or changing only the
    // punctuation on the input does not count as a performance.
    const voiced=/^(?:yo|dude|wait|bro|okay|listen|look|hold on|oh|man|like|nah|please,)\b|\b(?:dude|bro|you know|right)[.!?]*$|^(?:哎|等下|等等|欸|喂|听我|不是，)|[啊呀嘛吧啦哇诶][！。]*$|—|\b(\w+),\s+\1\b/i
    if(bare.toLowerCase()!==source.toLowerCase() && voiced.test(clean) && !s.variation)return clean
    const choose=rows=>rows[(Math.floor(random(s.seed,'breath/'+s.level+'/'+bare)*rows.length)+(s.variation||0))%rows.length]
    const ending=/[?？…]$/.test(clean)?'':hot || /[!！]$/.test(clean)?(zh?'！':'!'):(zh?'。':'.')
    if(s.act==='ask' || /[?？]$/.test(bare)){
      const lead=zh?(hot?['等等等等，','等下，我就问，','欸欸欸，']:['哎，','那个，','等一下，']):(hot?['WAIT, wait—','Dude, dude, ','Yo, hold on—']:['Wait, ','Okay, so, ','Hey, '])
      return choose(lead)+bare.replace(/[?？]+$/u,'')+(zh?'？':'?')
    }
    if(zh){
      const head=bare.match(/^(给我|我要|我想|帮我|做个|做一个|画个|把这个|我需要)/)?.[0]
      const lines=hot?['诶诶诶，'+bare,'等等，听我说，'+bare,'快快快，'+bare,'就这个，'+bare+'啊','我跟你讲，'+bare+'啊']:
        s.level>=7?['哎，'+bare,'我跟你说，'+bare,'欸，'+bare+'呗',bare+'嘛','等下，'+bare]:['嗯，'+bare,'好，'+bare,bare+'吧']
      if(head && s.level>=7)lines.push(head+'——'+bare)
      return choose(lines)+ending
    }
    const first=bare.match(imperative)?.[0]
    const rest=first && !/^I /.test(first)?bare[0].toLowerCase()+bare.slice(1):bare
    const lines=hot?['Yo, yo, '+rest,'WAIT—'+rest,'Dude, dude, '+rest,'Listen, listen—'+rest,'Bro, '+rest+', PLEASE',bare+', dude, PLEASE']:
      s.level>=7?['Yo, '+rest,'Wait, '+rest,'Okay, so, '+rest,'Dude, '+rest,bare+', man',bare+', please']:['Hey, '+rest,'Okay, '+rest,bare+', please']
    if(first && s.level>=7)lines.push(first+'— '+rest,(hot?'DUDE, ':'Wait, ')+rest.slice(0,first.length)+'— '+rest)
    return choose(lines)+ending
  }
  // Only bring an already-heard noun back to the microphone. A model keyword
  // is a suggestion, and must survive the same lexical checks as a local one.
  const bad=new Set(('about above after before behind below between other doing going from into where when what which that these your some then they them over under right here there last next this thing time only each just again once more never little same every first second whole like really would should could still until '+
    'make want give need tell take keep wait look start stop know show play move turn edit close leave hold finish change works with better does hear watch actually film movie video game trip main story idea').split(' '))
  function anchor(line,others,keyword,en){
    const clean=scenes.mask(line).toLowerCase()
    if(!en){
      const candidate=keyword?.trim()||''
      if(/^[\u3400-\u9fff]{2,5}$/.test(candidate)&&clean.includes(candidate)&&
        !/我|你|不|没|别|要|让|删|只|请|的|是|在|把|开关|取消|重新|[一二三四五六七八九十]/.test(candidate))return candidate
      return clean.match(/转盘|手指|脚步声?|按钮|画面|键盘|光标|鼓点|轮子|滑块|影子|车轮|门把手|铃声|进度条|光线|字幕|拇指|电梯|颜色|镜头|鼠标|倒影|声音|倒计时|手感|近路|节拍|节奏|心跳|硬币|回音|计时器|指针|耳机|行李箱|缩略图/)?.[0]||''
    }
    const tokens=s=>s.match(/\b[a-z]{4,16}\b/g)||[]
    const nouns=tokens(clean).filter(w=>!bad.has(w)&&!role.test(w)&&!commands.test(w)&&!/(?:ing|ed|ly|ful|ous|able)$/.test(w))
    const hint=keyword?.trim().toLowerCase()
    if(nouns.includes(hint))return hint
    const echoes=new Set(tokens(others.toLowerCase()))
    const named=[...clean.matchAll(/\b(?:the|my|that|this|a|an|your) ([a-z]{4,16})(?=[.,?!]| (?:is|goes|gets|was|has|in|of|at|from|on|with|and|to|as|that|when|just|starts|looks|for|moves|stops|makes|turns|does)\b|$)/g)].map(m=>m[1])
    return nouns.find(w=>named.includes(w)&&echoes.has(w))||nouns.find(w=>named.includes(w))||''
  }
  // With only a bare subject available, speak about what would make
  // the idea work. The length of the user's sentence is not the subject.
  function sketch(s,random){
    const en=s.english
    const patterns=[
      ['I close my eyes. What’s the part I can still picture?','我闭上眼睛。刚才看见的东西，我还能想起来哪一块？','Whatever that is, let me notice it first.','我想第一眼就注意到那个地方。'],
      ['I’m doing the whole thing in my head, right? I keep going back to the first second.','我在脑子里过一遍，懂吧？老是倒回第一秒。','Make that first second count.','第一秒就给我来点感觉。'],
      ['Say I’m showing it to somebody. I start explaining, and halfway through they go, oh.','就当我在给人比划。我才刚说到一半，人家就，哦。','I want that little oh before I finish explaining.','我想要的是我还没讲完他就懂了的那声哦。'],
      ['I walk away, I’m halfway out the door and I turn around.','我走开，都快出门了又回头。','Give me a reason to look again.','给我一个回头再看一眼的理由。']
    ]
    const row=patterns[Math.floor(random(s.seed,'sketch/'+s.original)*patterns.length)]
    return [row[en?0:1],row[en?2:3]]
  }
  function arrange(parts,s,keyword,model,random){
    if(!s.juice || !parts.length)return null
    const J=s.level,en=s.english
    const lang=en?0:1
    const main=parts.join(s.space)
    if(heft(main,en)>470 || blocked.test(main) || model && (parts.length<2 || !s.pitch && !s.context))return null
    if(s.pitch && parts.length!==s.pitch.sections.length)return null
    // Keep the ending intact and protect topic-specific closing jokes.
    const end=parts.length-1
    const lines=parts.map((line,i)=>{
      if((i===0 && (model||end>1)) || i===end && i>0 || role.test(line) ||
        s.rally?.line && line.includes(s.rally.line))return ''
      if(s.paired && s.pitch.sections[i]==='situation')return ''
      if(s.pitch && !['situation','reaction','turn','payoff'].includes(s.pitch.sections[i]))return ''
      return scenes.mask(line).trim()
    })
    if(!model && !lines.some(Boolean) && !s.tiny && end<=1 && !role.test(parts[0]))
      lines[0]=scenes.mask(s.original)
    if(!model && s.sketch && !role.test(s.original))lines[1]=s.original+' '+lines[1]
    // The structured take already has a text-derived seed. Offline
    // scenes also use the user's subject so different prompts can diverge.
    const base=((model?'':s.original+'|')+lines.join('|')).normalize('NFKC').toLowerCase()
    const seed=Math.floor(random(s.seed,'juice/'+J+'/'+base)*4294967296)
    const roll=k=>random(seed,k)
    // Rotate actual deliveries, never the action, topic, Radio roll or crew.
    const variant=Number.isSafeInteger(s.variation)&&s.variation>0?s.variation%10000:0
    const pick=(id,list)=>list[(Math.floor(roll(id)*list.length)+variant)%list.length]
    const say=(id,list)=>pick(id,list)[lang]
    const join=(...words)=>words.filter(Boolean).join(en?' ':'')
    const spicy=(main.match(/(?:\b[A-Z]{3,}\b[^.!\n]{0,16}[?!]|[?!！]{2,}|[？！].{0,8}！)/g)||[]).length
    // An effect requested for the finished product is not a sound the host
    // has performed. The protected sign-off isn't a place to act it out.
    const voiceText=model && s.pitch?lines.join(s.space):main
    const loud=spicy>=2 || noise.test(voiceText) || self.test(main)
    const busy=s.rounds.some(r=>r.event || r.hits.some(h=>h.volley))
    if(spicy>=4 || loud && busy || /(?:\b\w+\b[ ,!—]+)\b(?:[A-Z]{3,}[! ]+){4}/.test(main))return null
    const targets=[]
    for(const [i,line] of lines.entries()){
      if(!line || line.length>400 || commands.test(line) || blocked.test(line) ||
          /^(?:if i could|what i want is|i['’]m going to (?:build|create)|here['’]s your|作为|我已经为你)/i.test(line))continue
      const silent=/\b(?:silence|quiet|mute[d]?|sound stops|no sound)\b|静音|安静|没声|消音/i.test(line)
      const others=lines.filter((_,k)=>k!==i).join(' ')
      const clauses=line.split(/(?<=[.!?。？！])\s*|,? (?:and|but|while) |, |，|然后|同时/i)
      const word=anchor(line,others,keyword,en)
      for(const g of bank.gestures){
        if(silent && g.id!=='pause' || !g.match.test(line))continue
        // A finger holding a cup does not imply the sound of a switch.
        if(model && g.id==='press' && !/\b(?:click(?:s|ed|ing)?|taps?(?! water\b)|tapping|press(?:es|ed|ing)?|buttons?|mouse|switch)\b|点击|点一下|点两|再点|按钮|按下|按键|一按|鼠标|开关/i.test(line))continue
        // Shoes can just be a prop in a still shot.
        if(model && g.id==='steps' && !/\b(?:footsteps?|steps?|walk\w*|stairs?|stomp\w*|tiptoe\w*|running|stride|march\w*)\b|脚步|脚印|楼梯|走路|走[到过了出]|跑步|一[小大]?步|两步/i.test(line))continue
        // Use only the noun in the relevant clause. A prop across an
        // "and" can be the subject of a completely different gesture.
        const clause=clauses.find(x=>g.match.test(x))||line
        const localWord=clause===line?word:anchor(clause,others,keyword,en)
        // Prefer something just demonstrated over unrelated setting nouns.
        const motion=/\b(?:i|my|we|it|i['’]m|when|as|while|suddenly|then)\b|我|当|突然|然后/i.test(line)
        const score=roll(g.id+'/'+i)+(i===1?.35:0)+(motion?.12:0)+(localWord && g.match.test(localWord)?.25:0)
        targets.push({g,i,word:localWord,score})
      }
      if(word && i>0)targets.push({i,word,score:-1+roll('word/'+i)/2})
    }
    const target=targets.sort((a,b)=>b.score-a.score)[0]
    const chance=J===7?.85:J===8?.92:1
    if(!variant && !s.sketch && roll('live')>=chance)return null
    // On a first take, favour concrete follow-through over a lone word.
    // On retakes alternate the larger repertoire with the existing gestures.
    if((model && s.pitch?.discovery || !model && (variant || s.macau || s.context)) && !busy && !loud && !s.protected &&
        (variant?variant%3!==0:target?.g?.id==='search' || roll('follow')<(target?.g?.id?.length?.42:.78))){
      const safe=lines.map((line,i)=>line && line===parts[i].trim() && !commands.test(line) &&
        !role.test(line) && !blocked.test(line) && !s.original.includes(line)?line:'')
      const move=asides.choose(safe,en,variant?variant-Math.floor(variant/3):0,k=>roll('follow/'+k))
      if(move && !main.includes(move.after))return move
    }
    if(!target){
      // Let the writer's idea come first. No action means no sound effect.
      const i=lines.findIndex((line,k)=>k>0 && !!line && !commands.test(line) && !role.test(line))
      if(i<1 || loud || busy || !s.pitch && (s.burst || s.pivot) || roll('rest')>.64)return null
      return {type:'restart',i,before:say('breath',J>=9?bank.ramp:bank.catches)}
    }
    const {g,i,word}=target
    const short=loud || busy || !!s.story || s.macau && !model || s.sceneBurst && !model
    if(short && (noise.test(voiceText)||roll('room')<.26))return null
    const echo=word && say('echo',bank.echoes).replaceAll('~',word)
    const take=variant?(roll('bit')+variant*.381966)%1:roll('bit')
    // A daily speaker often points back, reopens a request or tests the
    // consequence. Keep a word echo as one option, not the only fallback.
    if(model && s.pitch?.discovery && !g && J<=8 && !loud && !busy && take<.87){
      const jobs=[]
      for(const [k,key] of s.pitch.sections.entries()){
        const l=lines[k]
        if(!l || k===0 || commands.test(l) || blocked.test(l) || /[0-9“”"]|—|^(?:right|wait|okay|let me|so|uh|now|and|actually|look|oh|hey|yeah|you know)\b|^(?:对吧|好|等一下|那|所以|就是|你看|哎)/i.test(l))continue
        const first=en?/^I(?:['’]m| [a-z])/i.test(l):/^我/.test(l)
        if(key==='situation'){
          if(first)jobs.push(['demonstrate',k])
          if(/[.。]$/.test(l) && !/\bright\b|\byou know\b|对吧/i.test(l))jobs.push(['point',k])
        }
        if(key==='reaction' && (en?/^(?:make|let|put|give|have|add|turn|change|move|show|cut|hold|play|bring|start|get|leave)\b/i:/^(?:把|请|让|给|加|改|做|换)/).test(l))jobs.push(['narrow',k])
        if(key==='turn' && first)jobs.push(['consequence',k])
      }
      if(jobs.length){
        const [job,at]=pick('job',jobs)
        const phrase=say('speech/'+job,bank.pickups[job])
        if(!main.toLowerCase().includes(phrase.toLowerCase()))
          return {i:at,type:job,[job==='point'?'after':'before']:phrase}
      }
    }
    if(!g || echo && (take<.12 || short && take<.4))
      return !echo||i===0?null:{i,type:'echo',after:echo}
    // The four additions per action are authored in pairs for low and high
    // energy. Split the original set too. A shout alone is not a new joke.
    const reactions=J===7 || J===10?g.bits.filter((_,n)=>{
      const fast=n<g.bits.length-4?n%2===1:n>=g.bits.length-2
      return (J===10)===fast
    }):g.bits
    const [intro,cnIntro,tag,cnTag]=pick('reaction',reactions)
    const sound=say('sound',g.sounds)
    const live=J>=9
    const hot=J===10 && !short
    // Sound, physical reaction and punchline have independent switches.
    // The tag is never used without its matching setup.
    const act=!short && (s.sketch || live || take<(J===7?.65:.8))
    const voice=!act || (roll('soundOn')+variant*.57)%1<({7:.3,8:.52,9:.79,10:.91})[J]
    const start=voice && (roll('link')<(live?.55:.27)) && !/^(?:And|Shh|…|然后)/.test(sound)?say('lead',bank.links):''
    const mouth=voice?join(start,sound):''
    const catchUp=act&&!mouth&&roll('stall')<.5?say('pause',bank.catches):''
    const joke=act?(en?intro:cnIntro):''
    const endLine=act?(en?tag:cnTag):''
    const finish=hot && en && roll('shout')<.82?endLine.toUpperCase():hot&&!en?endLine.replace(/。$/,'！'):endLine
    const lift=live&&!hot&&!short&&roll('rush')<.45?say('run',bank.ramp):''
    // A pickup borrows the scene's own noun. Unlike the standalone echo,
    // it can run straight into an impression or a physical reaction.
    const pickup=word && !short && !hot && !start && !catchUp && roll('object')<(live?.55:.23)
    const accent=pickup?(en?pick('name',[
      'The— the '+word+'.','Wait, “'+word+'.”','And when I say “'+word+'”—'
    ]):pick('name',['那个，那个'+word+'。','等一下，“'+word+'”。','我一说到“'+word+'”——'])):''
    const core=join(accent,mouth,catchUp,joke)
    // A delayed tag can only cross one related host sentence. Do not
    // strand it behind a viewer, a job, a second joke or the final request.
    const later=i+1
    const delayed=act && later<end && lines[later] && !commands.test(lines[later]) &&
      g.match.test(lines[later]) &&
      !s.rounds.some(r=>r.hits.length) && roll('delay')<.44
    let after=join(core,!delayed&&finish,!delayed&&lift)
    const max=[0,0,0,0,0,0,0,22,31,41,53][J]
    if(heft(after,en)>max)after=join(joke,!delayed&&finish)
    if(!after || main.toLowerCase().includes(after.toLowerCase()))return null
    return {i,type:g.id,after,...(delayed?{next:join(finish,lift)}:{})}
  }
  function place(parts,s,move){
    if(!move || !parts[move.i])return
    const {i,before,after,next}=move
    const join=(...items)=>items.filter(Boolean).join(s.space)
    const raw=parts[i]
    const stop=after&&!/[.!?。！？…—“”"」]$/.test(raw)?(s.english?'.':'。'):''
    parts[i]=join(before,raw+stop,after)
    if(next && parts[i+1])parts[i+1]=join(parts[i+1],next)
  }
  return {eligible,shortVoice,breath,arrange,place,sketch,inScope}
})()
if(typeof module!=='undefined')module.exports=Juice
