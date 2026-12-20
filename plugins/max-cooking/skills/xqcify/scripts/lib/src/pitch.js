// One initial pitch. The idea emerges from something the speaker notices.
// Delivery, audience intensity and recruiting stay local.
const PitchGuide=(()=>{
  const show=typeof LiveShow==='undefined'?require('./show'):LiveShow
  const vocabulary=typeof SpokenNames==='undefined'?require('./names'):SpokenNames
  const languages={EN:'English',ZH:'自然口语中文（除用户指定的原话、名称、数字和技术标识外，所有台词和插话都用简体中文。只写人物说出口的话，不解释格式或重复字段名）'}
  const imagination=[
    '', 'Stay literal.',
    'Keep the original scope. Describe the requested thing as I would perceive it, without adding features.',
    'Try the simplest plausible use of the requested thing. Stay practical and close to the input.',
    'Find a concrete unstated desire behind the request. Illustrate it as my own hypothetical.',
    'Give me one fresh idea for this specific subject and show how it feels.',
    'Invent one distinctive interaction or motif, then try it from the inside.',
    'Connect two familiar features in an unexpected way that fits this subject.',
    'Give an ordinary action a surprising second use. The established rules still apply.',
    'Find a surprising link between two ordinary details. Follow one through to an unexpected ending.',
    'Discover one bold idea hiding in a tiny detail of this particular subject. Each new thought must follow from the last. Make it surprising while staying true to this world.'
  ]
  const framing=[
    '', 'Tell it plainly.',
    'Focus on what I do.',
    'Point out one telling detail.',
    'Let me notice something changing.',
    'Use one clear sensory contrast.',
    'Anchor my point of view in a precise sound, movement or texture.',
    'Change the scale or point of view once to reveal a detail.',
    'Compose the moment around one vivid visual or sound. Let a second perspective change its meaning.',
    'Move between my perspective and someone else’s. Build anticipation by delaying a sensory clue.',
    'Direct the reveal as I talk: control exactly what is in frame, what I hear before I see it and when the perspective shifts. Make one tiny detail change the meaning of the whole scene.'
  ]
  // Upper film levels are distinct staging decisions. Keep the prompts
  // independent of particular actors, directors, titles and locations.
  const cinema={
    7:'Start on one tiny action, then pull wide once to show a much larger reaction it triggers. Name what reacts.',
    8:'Build one composition with two overlapping shapes. Move the foreground just enough to reveal what the second shape really is.',
    9:'Match the motion of a tiny object to something vastly larger. Cut back on that same motion. Name both scales. Stay inside the requested world.',
    10:'Intercut two moments out of order. Show the effect first, repeat one sound across both moments, then reveal its earlier cause so I rethink the opening.'
  }
  const shotCues={
    7:[
      'name one small object the character moves in close-up. What does it do?',
      'ask for a sudden wide view of many things reacting to THAT move. Name what moves together',
      'show the whole crowd or space affected by the original object, and the character noticing',
      'tell the maker exactly when to pull back from the small object'
    ],
    8:[
      'name TWO objects with a similar outline in this scene, one right behind the other',
      'tell the maker how to line up those TWO shapes so they look like one thing. Name both',
      'move the front object aside and reveal the second object by name. What did I mistake it for?',
      'ask for one precise movement that gives away the trick'
    ],
    9:[
      'name one tiny moving object. Describe exactly how it moves',
      'ask to cut to something ENORMOUS moving in the same way. Name the big thing, repeat that verb',
      'match that movement back to the tiny object by name, show the consequence',
      'tell the maker which motion to match between the big and tiny things'
    ],
    10:[
      'begin at the END. Name one strange sound I hear and the visible result. Hide the cause',
      'ask to jump BACK in time. Repeat that sound. Name the character doing something just before it',
      'show the actual earlier action that makes that same sound and causes the opening result. Be specific',
      'ask to replay the opening now that we know who caused the sound'
    ]
  }
  const medium={
    film:'I am asking for an edit. Give the cutter an action, the sound or movement that matters and where to cut. No tourist lists or invented backstory.',
    game:'Playable design. Imagine future play: what I could do, what should change and why I would try again. For a named series, the interaction itself must identify the series even with the name and opening sentence removed.',
    music:'Let me hear it as it develops. Express the framing through sound, timing and the listener.',
    image:'Everything must coexist in one image. Follow my eye across the composition. The reveal comes from noticing something already visible.',
    writing:'Show the moment through a character or a reader. Build the effect through language.',
    web:'Experience the site as a visitor. Show what I do and what I notice in response.',
    software:'Use it as the intended user. Explore a single interaction with a concrete outcome.',
    architecture:'Move through the space as the person using it. Let the viewpoint reveal how it feels.'
  }
  // Setting cues go only to the proposer. They are never printed, never
  // appended to weak responses, and don't specify a quest or a punchline.
  const citySeries=info=>info.domain==='game' && /\b(?:gta\s*\d*|grand theft auto)\b|侠盗猎车|俠盜獵車/i.test(info.effective)
  function setting(info,U,trip) {
    if(info.domain==='film'){
      return [
        trip&&'A personal travel movie from my own footage. Imagine a possible edit. Keep the exact geographic restriction in the opening and in every shot. No itinerary. Treat unconfirmed shots as possibilities. Never invent a memory, companion or sighting as fact.',
        trip&&U<=4&&'Stay with what I might actually do while getting around or trying to film. Find something funny in my own behavior. No landmark trivia, travel-guide voice or poetic symbolism.'
      ].filter(Boolean).join(' ')
    }
    if(info.domain!=='game')return ''
    if(citySeries(info))return 'Grand Theft Auto. Contemporary urban crime sandbox with street-level social satire. Draw freely from its world, for instance civilian routines, car radio, odd jobs, driving, wanted stars or a getaway. Let an ordinary experience spark an unexpected connection. You choose the premise and the payoff. Keep the city believable.'
    return 'Infer what players know this game for. Demonstrate it through a single specific experience.'
  }
  const roles={
    Viewer:'short question about a concrete consequence',
    Backseater:'a practical suggestion about the thing I just mentioned. Use only what I said',
    Heckler:'short skeptical joke about the specific idea, never about the user'
  }
  // Supply the same escalation for any eligible subject, without embedding
  // slogans in the model instructions. The local score supplies those once.
  function rally(level,split=false){
    if(level===10)return (split?'':'Shout distinct assignments to two teams for details I just described. ')+
      'Interrupt myself: even that is nowhere near enough. Demand a whole extra team for ONE ridiculously specific detail from my scene. Go ballistic.'
    if(level===9)return 'Double the crew on the hardest moment I just described. Make the reason concrete.'
    if(level===8)return 'Demand more help with the specific effect that has to come together.'
    if(level===7)return 'Get everyone working together on the same moment.'
    if(level===6)return 'Bring different departments together on two connected parts of the idea.'
    if(level===5)return 'Get the studio behind one concrete moment in the scene.'
    if(level===4)return 'Ask one person or team for help on my specific detail. Name their job and the action, in one short breath.'
    return 'Ask a couple of people to help with the detail that matters.'
  }
  // A word search, a restart or an aside should change what the next
  // clause specifies. These describe the job of a phrase, never the line.
  const readings=[
    ['Start giving a direction, interrupt it to narrow the same action, then finish it.','Answer by finishing the direction they cut off.'],
    ['Refer back to something I just described as if I were pointing at it. Pin down exactly when it changes.','Use their objection to clarify exactly when it should happen.'],
    ['Ask for the same thing twice in connected clauses. The second time specify a smaller, visible detail.','Concede their smallest point and keep the actual request.'],
    ['Struggle to name the part. Point it out by saying what my hand or eye does there.','Pick up their noun and demonstrate what I meant.'],
    ['Talk through one action in first person. Catch myself going too far and put a precise limit on it.','Pull them back to the limit I just set.'],
    ['Check that the listener can picture the moment, then carry straight on with a concrete direction.','Use one plain action to prove my point.'],
    ['Get hung up on a tiny timing difference. Rephrase it mid-thought until I can say what I mean.','Tell them what a small change in timing would do.'],
    ['Try one thing out loud, cut myself off with a more exact way of saying it. Keep the same goal.','Answer with a concrete consequence in this scene.']
  ]
  function delivery(p,script){
    if(!script.pitch.discovery || script.level<7)return null
    const key=p.brief.text.normalize('NFKC').trim().toLowerCase()
    return readings[Math.floor(show.random(p.seed,'speaker/'+key)*readings.length)]
  }
  function directions(p,script,pairs) {
    const invent=p.levels.I>=5
    const film=script.pitch.domain==='film'
    const story=film && script.pitch.story
    const manner=delivery(p,script)
    const cues={
      speech:invent?'direct request in my words, naming the subject, number if any, and limits. one short sentence, no explanation':'direct request by name in the user’s own scope',
      situation:invent?(film?'if I try to do something ordinary on camera, what small thing could get in my way? First person, a physical action':'picture me doing ONE everyday thing. Say what I actually do in first person and the tiny annoyance or surprise I notice'):'describe where the user’s request would matter, within its scope',
      reaction:invent?(film?'my sudden idea for the edit, a short demand naming the same object and exactly when to cut or replay':'a sudden idea I get FROM that detail. Ask the maker to change one specific thing about it, in my own halting words'):'one specific thing I would like to experience',
      turn:invent?(film?'how the same object catches me out again, or my failed attempt to cover it up. No new props':'I do the same thing again in my head. Say exactly how I can tell the change worked. Keep the same object'):'what makes that exact detail work for me',
      payoff:film?'make the first detail pay off with something we can see or hear':'the little thing I would see or hear that makes the consequence hit home',
      keyword:'one short concrete noun heard in the situation or reaction above, verbatim',
      focusA:'copy a 2–4 word noun phrase from the situation, include the article',
      focusB:'copy a different 2–4 word noun phrase from what I just proposed',
      closeup:'copy a third tiny concrete detail verbatim from above, 2–4 words',
      more:script.rally && rally(script.rally.level),
      callback:'one final direct request to the maker, which exact change and when? Under 12 words',
      pushback:'the same chatter doubles down on their last objection in a few words',
      retort:'my sharper answer to this second objection, tying it back to the exact point I need'
    }
    // If the user gives a single control, imagination changes what the
    // interaction does. Asking for a generic everyday action invites the
    // model to smuggle in the controls it associates with the genre.
    const oneControl=/(?:\b(?:the\s+)?(?:only|one|single)[ -](?:button|key|control|input)\b|\b(?:one|1)[ -]button\b|\bonly (?:use|press|tap)\b|单键|唯一(?:的)?(?:操作|按键|按钮|输入)|只能(?:按|点|踩|用)|只用一个(?:键|按钮))/i
    if(invent && script.pitch.domain==='game' && oneControl.test(p.brief.text+' '+(p.brief.fixed||''))){
      cues.speech='ask for the whole idea including the exact single-control restriction. No other functions'
      cues.situation='in first person, hold ONLY that control. One thing I notice while holding. No other player inputs anywhere'
      cues.reaction='in first person, tell the maker what surprising effect I want on release of that SAME control. Everything else is automatic'
      cues.callback='ask for that effect at the exact instant I press or release the same control'
    }
    if(invent && story){
      cues.situation='one tiny physical action by a character that makes me lean in. Name what moves. Describe what I want to watch'
      cues.reaction='my idea for what the character does next with that same object'
      cues.turn='one consequence of that action'
    }
    for(const {hit,remark,answer} of pairs){
      cues[remark]=roles[hit.role]+' (3–7 words)'
      if(answer)cues[answer]=hit.mode==='short'?'my immediate reply in one to six words':(manner?manner[1]+' Under 10 words. No stock comparisons.':'a sharp comeback using their words, under 10 words')
    }
    if(script.openingRequest)cues.speech='the complete original request, copied exactly including the restriction. No other words'
    if(script.material){
      if(manner)cues.reaction+=' ('+['mid-sentence correction','exact timing','same demand, more specific','point at it with a hand','self-imposed limit','check for understanding','split-second difference','false start'][readings.indexOf(manner)]+')'
      cues.guess='my exact cocky prediction, 3–7 words starting with I or My. Say the object from situation again'
      cues.reveal='the tiny thing that goes wrong instead, present tense, repeat the object by name, 3–8 words'
      cues.blurt='a ridiculous excuse I blurt out for my own mistake, first person, 3–7 words'
      if(story){
        cues.guess='my cocky prediction as a viewer about the object, 3–7 words starting with I'
        cues.reveal='what I missed about that exact object, 3–8 words. Do not spoil the main reveal'
        cues.blurt='my ridiculous excuse for predicting wrong, 3–7 words'
      }
    }else if(manner)cues.reaction+=' '+manner[0]
    if(script.pitch.storyboard){
      const [setup,change,reveal,ask]=shotCues[p.levels.C]
      cues.situation=setup
      cues.reaction=script.pitch.sections.includes('turn')?change:change+'. '+reveal
      cues.turn=reveal
      cues.callback=ask
      cues.payoff='short payoff to that exact cause, name the original object, use no new props'
      for(const {remark,answer,at} of pairs){
        const field=script.pitch.sections[at]
        cues[remark]+='. Use a noun from '+field+' only'
        if(answer)cues[answer]='reply in under 8 words about that same noun'
      }
    }
    return cues
  }
  // Small models occasionally copy part of a field instruction as a heading.
  // Compare only against the instruction for that field. Keep all subsequent
  // content and protect anything that was also in the user's own words.
  function reader(p,script) {
    if(!script.pitch)return
    const cues=directions(p,script,show.dialogue(script))
    const norm=text=>text.toLowerCase().replace(/\b(?:a|an|one)\b/g,'one')
      .replace(/\b([a-z]{5,}?)(?:ing|e)\b/g,'$1').replace(/[^a-z0-9]+/g,' ').trim()
    const source=norm(p.brief.text+' '+p.brief.fixed)
    return (name,text)=>{
      const cue=cues[name]
      if(!cue || !text)return text
      // Also recognize direction leaks when importing a previously recorded take.
      const legacy={reaction:'Phrase as a design request',turn:'A second choice I could make under the SAME rule',speech:'Hold back the specific mechanic and the exact twist'}
      const old={reaction:'Struggle to name the part',turn:'Try it once on another bit',callback:'Pin down what the maker should actually change to get the feeling I wanted'}
      const notes=' '+norm(cue)+' '+norm(legacy[name]||'')+' '+norm(old[name]||'')+' '
      const matches=fragment=>{
        const part=norm(fragment)
        if(!part || source.includes(part))return false
        const words=part.split(' ')
        return (words.length>=2 && notes.includes(' '+part+' ')) ||
          (words.length>=5 && notes.includes(' '+words.slice(-5).join(' ')+' '))
      }
      // Only strip an instruction before a separator. Ordinary colons, quotes,
      // numbers and short interjections survive unchanged.
      const clean=text.replace(/(?:^|(?<=[.!?]\s))([A-Za-z][\w ,'’\-]{3,126})([:.?!])\s+(?=\S)/g,
        (all,label,end)=>matches(label) && (end===':' || label.split(/\s+/).length>=3)?'':all)
      const result=clean.replace(/^I ([a-z ]{10,60}?) by ([a-z]+ing)\b/i,
        (all,action,verb)=>matches('I '+action)?'I’m '+verb:all)
        .replace(/\b(My (?:immediate |first )?reaction) is to (?=[a-z])/gi,
          (all,note)=>matches(note)?'I ':all)
      if(!result || result===text)return text
      return result.replace(/(^|[.!?] +)([a-z])/g,(_,gap,ch)=>gap+ch.toUpperCase())
    }
  }
  // Evaluate only the model's own actions. No title, crew calls, chat or
  // dictionary text can supply evidence in this diagnostic.
  function inspect(info,body){
    if(!citySeries(info))return null
    const sample=body.split(/\n{2,}/).slice(1).join(' ').replace(/\b(?:GTA|Grand Theft Auto)\s*\d*/gi,'')
    const terms={
      wanted:/\b(?:wanted (?:level|stars?|meter)|star meter|cops?|police|(?:[1-5]|one|two|three|four|five)[ -]stars?)\b|通缉|警察|警星|警车|[一二三四五1-5]星/i,
      city:/\b(?:taxi|cab|driver|cars?|pedestrians?|traffic|passengers?|radio|vehicle|drive|driving|streets?|civilian|parking|cabbie|bus|tow|towing|red light|stoplight|intersection)\b|人行道|路人|市民|街|车|电台|交通|红灯/i,
      stakes:/\$|\b(?:(?:earn|cost|pay|payout|mission|job|dollar|fare|profit|tip|price|reward|fee|charge|wage)s?|paid|bonus|bonuses|cash|money|bounty|fined|fines|paying|earned|earning|paycheck|(?:a|the) fine)\b|任务|赚|钱|罚款|奖金|车费|订单|报酬|美元|生意/i
    }
    const evidence=Object.keys(terms).filter(k=>terms[k].test(sample))
    const named=/\b(?:GTA\s*\d*|Grand Theft Auto)\b|侠盗猎车|俠盜獵車/i.test(body)
    return {evidence,review:!named||evidence.length<2}
  }
  function guide(p,info,script) {
    const {I,C,E,U,J}=p.levels
    const {language,pitch}=script
    const story=pitch.story
    const plain=!story && script.material && U<=5 && !/\b(?:cinematic|poetic|lyrical|symbolic|artsy|art film|arthouse|atmospheric|metaphor|dreamlike|poem|poetry)\b|电影感|文艺|诗意|隐喻|氛围|意境|抒情|写诗/i.test(info.effective)
    const pairs=show.dialogue(script)
    const tone=J<=4?'The speaker is tired. Flat, dry, economical phrasing. No cheers, exclamations or presenter patter. Keep every requested detail. '+[
      '', 'Barely willing to speak. Use blunt contractions. Let my actual idea be odd, keep my delivery deadpan.',
      'Speak slowly with visible effort.', 'Sound resigned and slightly bored.', 'Sound casual and unhurried.'
    ][J]:null
    const scope='Use the framing to stress an existing detail. Keep the same subject, medium and objective. Do not add a new task, setting, cast member, stylistic requirement or celebrity.'
    const output=languages[language]
    const length=Math.round(([24,38,42,55,62,72,84][E-4] || 24)*(J<=4 && E<10?[0,.66,.74,.84,.93][J]:1))
    const cues=directions(p,script,pairs)
    if(J<=4){
      const budget=Math.max(6,Math.round(length/pitch.sections.length))
      for(const field of ['situation','reaction','turn','payoff','callback']){
        if(cues[field])cues[field]+='. One tired spoken fragment, '+(language==='EN'?budget+' words':Math.ceil(1.8*budget)+' characters')+' max. No explanation or narration.'
      }
    }
    const keys=show.fields(script)
    if(language==='ZH'){
      if(script.material){
        cues.guess='我自信地猜一句，指回刚才的细节'
        cues.reveal='同一个细节让我猜错了，短短一句'
        cues.blurt='我给自己找个台阶下，别加新情节'
      }
      if(pitch.travel){
        const style=['平实','直接','清爽','利落','有画面感','有现场感','由小见大','前后镜头呼应','把同一瞬间的反差说足','让声音提前引出下一幅画面'][C-1]
        Object.assign(cues,{
          speech:script.openingRequest?'逐字照用原来的简短请求，包含地域限制':'一句话说清我想把哪趟旅行的哪一段剪成电影。保留原地名和范围。',
          situation:'先说假如旅行素材里有一个什么样的瞬间，围绕我当时的行动或者表情',
          reaction:'我希望剪辑师怎样利用这个瞬间，指明画面或原声',
          turn:'回看同一个瞬间，发现我的反应有点好笑，把笑点说清楚',
          payoff:'这个细节怎么在片尾呼应',
          callback:'直接向剪辑师交代最后一个具体剪辑要求，重申范围',
          keyword:'从我刚说的细节中原样摘一个中文名词',
          focusA:'第一个剪辑细节的原词',focusB:'第二个剪辑细节的原词',closeup:'想单独盯住的一个细节，原文摘词',
          more:'招呼人一起做刚才那段剪辑，不加新要求'
        })
        for(const {hit,remark,answer} of pairs){
          cues[remark]=['观众问一句','有人出主意','有人损我一句'][hit.index]+'，只聊刚讲到的素材'
          if(answer)cues[answer]=hit.mode==='short'?'我随口回一句，六字以内':'我顺着那个细节反驳一句'
        }
        const system=[
          '用简体中文，像主播第一次找剪辑师提需求。所有台词都说人话，包括临时插话。只写我会说出口的内容，不要写标签、说明或已看过成片的评价。',
          '主题是我的旅行视频。用旅途里可能已经拍到的素材来设想剪辑，严格遵守地点和范围。没有说过的经历只是假设。不能要求补拍、新增道具、虚构景点或改成别的故事。',
          '电影感只通过已有画面的取舍、原声与节奏来表达。口气要'+style+'。'+(U<=4?'用白话，想想自己在路上会闹什么笑话。':'沿用用户熟悉的名称。'),
          (J<=4?'说得懒洋洋，能省字就省字。':J>=9?'从头到尾都兴奋得抢话，想法得讲清楚。':'边想边说，讲到具体的地方允许自己改口。'),
          '只按要求填写对象，每个值一句中文口语，主讲合计约'+Math.ceil(length*1.8)+'字。不要复述说明文字。',
          ...keys.map(name=>name+' = '+cues[name])
        ].join('\n')
        return {system,references:['PG14 原意','旅行素材','03/14 视角'],style:{language:'中文'}}
      }
    }
    // Keep the main arc adjacent in both the schema and the instruction.
    // Small models otherwise borrow a prop from an optional chatter.
    if(pitch.storyboard && story){
      const system=[
        'Speak in '+output+' as a streamer asking someone to make the film or cartoon in my brief. Keep all titles, numbers, limits and user instructions. No delivered result yet. No stage labels, explanations or profanity.',
        'First say what I want. Then pitch ONE example scene out loud in the requested genre. I am watching in my head, a character acts. Be quick and conversational. Ask the creator directly, in my own words. Short verbs. '+imagination[I],
        tone,
        cinema[C]+' Follow the SAME objects through the whole sequence. No new objects after the change. End on a demand, never a review.',
        vocabulary.instruction(U),
        'Return only JSON. One spoken breath per field, about '+Math.round(length/pitch.sections.length)+' words. Write the full scene through callback FIRST. Extra lines can only react to it. No new ideas in those lines. No talk of chat or recruitment within the scene.',
        ...keys.map(name=>name+' = '+cues[name])
      ].filter(Boolean).join('\n')
      return {system,references:['PG14 原意','03/14 视角',...(pairs.length?['28 接话']:[]),...(pitch.split?['PG05 分队']:[])],style:{language:output}}
    }
    const system=[
      'Voice one person thinking aloud, asking someone to make something. Write in '+output+'. Every value is usable spoken content, never a description of what to say.',
      'This is the FIRST request. Start with the big wish alone. Only after I notice something do I figure out what I really want. Each line continues my last thought. Everything is proposed. No reviews of delivered work. No explanations of the writing process.',
      'Short, informal first-person speech. Preserve the title, numbers and limits. No stage directions, headings, lists, profanity, team slogans, deadlines, budgets or tool permissions.',
      delivery(p,script) && 'Talk straight to the person making it, mid-conversation. First person, short everyday verbs and contractions. Leave in an unfinished thought that I immediately clarify. Stay within the original limits.',
      !story && script.everyday && I>=5 && E>=7 && 'Talk at an ordinary pace. '+script.everyday.hint+' Keep it conversational. Skip show openings, slogans and literary metaphors.',
      !story && script.instinct && script.instinct+' Keep it in my own words. Leave fillers and imitation to delivery. Never force a joke or invent a second task.',
      I>=5 && setting(info,U,pitch.travel),
      script.macau && 'Find a moment I could replay at my desk. My overconfidence about the outcome is the joke. No scenic shots or camera jargon unless requested. '+script.macau.hint+' Stay on the footage. No money, gambling venue, brand, actual bet or invented past event.',
      script.material && 'Supply spare spoken takes, not extra plot. The guess and reveal are a removable pair about the action in situation. The blurt is an optional aside. Keep the main request clear if all three are cut. Put the specific object in the main lines too.',
      plain && 'I am an impatient amateur. I try one thing with my hands, make a dumb mistake and see what it does. Plain verbs, no interpretation, grand significance or polished narration. This applies to replies too. Keep explicit subject and style requests.',
      tone,
      C>=7 && scope,
      imagination[I],
      story && I>=5?'I am pitching an original scene. Keep me outside the story. Let the characters do the action. Use simple visual verbs, concrete objects and quick comic timing. Keep every requested style and subject.':I>=5 && (medium[info.domain] || 'Experience the requested subject from the inside.'),
      info.domain==='film' && C>=7 ? cinema[C] : plain && info.domain==='film' ? [
        '', 'What do I do?', 'Stay on my hands.', 'Let me notice one object.',
        'Show the thing that moves.', 'Let me hear what I just did.',
        'Which movement or noise gives me away?'
      ][C] : framing[C],
      info.domain==='music'?'Use sound, never a camera.':info.domain==='image'?'Stay within a single still image.':'',
      vocabulary.instruction(U),
      U===1?'Talk like an excited amateur figuring it out on the spot. Simple words. Let me get something small wrong and see a clever use for it if the task allows. No expert labels or announcing how smart I am.':'',
      delivery(p,script) && (story?'Let visible actions explain it.':'Let my actions explain it.')+' Avoid poetic comparisons, symbolism, sales copy and magic unless requested or native to the subject. Chat can misunderstand me but cannot introduce new facts.',
      'Return ONLY a JSON object in this order. Each spoken field is one breath, ending with punctuation. Aim for '+(language==='EN'?length+' words of host speech, excluding optional takes, about '+Math.round(length/pitch.sections.length)+' words per breath':Math.ceil(length*1.8)+' 字的主讲')+'. Never repeat field instructions. Each audience line can only react to what has already been said.',
      !pairs.length && 'No audience dialogue.',
      !script.rally && 'No recruitment or team assignments.',
      ...keys.map(name=>name+' = '+cues[name])
    ].filter(Boolean).join('\n')
    const references=['PG14 原意',...(C>=7?['03/14 视角']:[]),...(pairs.length?['28 接话']:[]),...(pitch.split?['PG05 分队']:[])]
    if(script.macau)references.push('澳门 · '+script.macau.id)
    if(!story && script.everyday && I>=5 && E>=7)references.push(script.everyday.clip+' 日常开麦')
    return {system,references,style:{language:output}}
  }
  return {guide,rally,reader,inspect,vocabulary}
})()
if(typeof module!=='undefined')module.exports=PitchGuide
