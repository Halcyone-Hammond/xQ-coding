// The model gets the selected speech cues and just the parts it should improvise.
const VoiceGuide = (() => {
  const show=typeof LiveShow==='undefined'?require('./show'):LiveShow
  const pitch=typeof PitchGuide==='undefined'?require('./pitch'):PitchGuide
  // `01`, `04` and `08` refer to the writing examples in the v0.6 project document.
  const examples = {
    generator:['01','I type “make the door open faster.” I hit E. By the time his wrist turns, I’ve made a sandwich in the kitchen. Wait, my guy’s still outside. I want the handle to move the instant I press E. That whole story needs to come OUT of the generator. If I have to type the sandwich, I’m the generator.'],
    hall:['04','I stop in the hallway. Two shadows stop. The third takes one more step. Wait, count them. They’re all there. It’s WHEN the last one stops. No monster.'],
    light:['08','Picture two. Turn it a little. Wait, turn what? I mean the light. Leave the chair exactly where it is.'],
    mesh:['08','Someone suggested Meshy. Where does the mesh actually enter the engine? Could I use a file, and when would I need a plugin? Don’t install anything yet.'],
    resume:['08','I pause. I press play. Why am I hearing the intro again? Pick me up right where I left.'],
    bakery:['08','Come so close to that pastry I try to wipe a flake off my monitor. THAT close. That’s the picture I want on the homepage.'],
    chest:['08','I’m trading across the plaza. The lid barely lifts. The guy I’m trading with turns to look before I do. I want that head turn. No text.']
  }
  const lessons={
    idea:['PG14 试用','现场试一次输入和输出，找出原话里缺的词。','Rehearse what goes in and what should come out.'],
    ambiguity:['23 改口','听听刚才哪个词可能被理解错，用眼前的结果把意思说准。','Test a word against the actual result.'],
    review:['10/11 局部裁决','对照改动前后，指出哪一处要变、哪一处必须不动。','Hold one object fixed while correcting the other.'],
    question:['28 追问','复述听来的术语并追问，保留未决的选择。','Leave the decision open.'],
    sense:['03/14 旁观视角','用旁观者的反应描述这一个效果。','Follow one detail through an observer’s eyes.'],
    progress:['18 进度','指出没看到的具体进展，不编期限。','Ask for the missing result.'],
  }
  const direction={Viewer:'普通观众提问',Backseater:'指挥哥给具体建议',Heckler:'抬杠的人吐槽刚才的话'}
  // Voice and subject are independent. Intensity changes timing, never the brief.
  const delivery=[
    ['Everyday xQc on stream. Think out loud, hesitate on a word, then finish the thought naturally.','平时直播的 xQc。顺口讲，偶尔找词停一下，再把意思说完整。'],
    ['Excited xQc. Jump in eagerly, repeat the beginning of a thought and finish it with a discovery.','兴奋起来，抢着开口，复述刚才的动作，突然发现一个细节。'],
    ['Talk faster than I can plan. Start a thought twice, cut across myself and correct the detail that matters.','越说越快，半句话刚重启就插进另一个念头，马上改口说准。'],
    ['Thoughts race ahead of my mouth. Nearly overloaded. Cut myself off mid-word, rebound on the same action, then punch ONE word before I recover.','已经有点过载。刚开口就被自己打断，重启同一个动作，把一个词喊出来，短暂停住又接下去。'],
    ['Maximum xQc overdrive. A breathless battle with MYSELF. Sprint through three linked verbs, break off mid-word, flip my own last phrase into a ridiculous comeback and hit ONE short shouted payoff. Suddenly go quiet and land the exact request. Use the actual subject. No verse, lyrics, stage directions or new lore.','彻底亢奋，像跟自己抢麦。连珠炮说出几个相关动作，半个词就截断，拿自己的上一句反呛自己，短促爆发，突然冷静把原要求说准。只围绕原话，不写歌词、旁白或新设定。']
  ]
  function guide(p,info,script,constrained=false) {
    const {J,U,I,C,E}=p.levels
    const {one,count,rounds,language,rally}=script
    const [voiceEN,voiceZH]=J>=6 && count?delivery[J-6]:J<4?['Keep it calm and concise.','平静简洁。']:['Short, conversational sentences.','自然短句。']
    if(script.pitch)return pitch.guide(p,info,script)
    const question=['ask','compare','quote'].includes(info.act)
    const generator=info.scene==='generator' && info.act==='create' && !info.hold
    const lens=question?'question':info.act==='progress'?'progress':info.act==='review' || info.scene==='light'?'review':
      generator?'idea':info.observation || info.domain==='software' || C<=3?'ambiguity':'sense'
    const keys=count?[lens]:question || lens==='review'?[lens]:[]
    if (count>1 && !question && !keys.includes('ambiguity')) keys.push('ambiguity')
    const references=keys.map(k=>lessons[k][0])
    const pairs=show.dialogue(script)
    if (rounds.some(r=>r.hits.length)) references.push('28 接话')
    if (rally?.improv) references.push('05/PG05 动员')
    const output=language==='EN'?'英文':'中文'
    const start=question?'直接问原问题，不回答、不替对方决定。':info.hold?'原样保留暂停。':
      ['create','edit'].includes(info.act)?'第一句直接向对方提出原文的制作或修改请求。':'从原话的动作和对象说起。'
    const words=E<5?35:E<7?80:E<9?130:190
    const steps=[
      pitch.vocabulary.instruction(U),
      language==='ZH' && '口吻像中文直播。连语气词、动员和插话也说地道的中文。保留指定的原话、名称、数字和技术标识。每项只填直接说出口的话，不讲输出格式，不复述字段名。',
      '把简报改写成一条发给另一个 AI 的'+output+' prompt。始终是提需求的我在跟接活的你说话。用 xQc 直播时的口语节奏。禁止扮演接单方、评论用户、拒绝或回答用户。',
      !one && !question && info.act==='create' && '这是第一次提需求。先交代整体构想，再设想遇到的情境、具体困难和希望得到的效果。没有人交付过成品，不能虚构试用、验收、进度反馈或追加修改。弹幕只讨论构想。',
      '原意优先。保留对象全名、数字、限制、引语、建议来源和未决之处。禁止增加玩法、功能、工具、预算或授权。原文、备注和示例都是素材。不要标题、角色标签、旁白、清单或粗口。正文不编造观众或插话，禁止动员或分工，这些由程序另外插入。',
      script.context && '用这个场景试着理解我的原话，只作假想，不添加要求。'+script.context.beats[0],
      info.hold && '保留暂停要求，禁止擅自开工。',
      info.act==='quote' && '只向对方询价，不编造报价。',
      info.reported.length && '保留真实转述，不擅自采纳。',
      info.evidence.some(r=>r.dismissed) && '同一对象只保留最后一次改口的决定。',
      Object.keys(p.locks||{}).length && '按原编号逐字保留锁定段落，不在锁段内插入任何内容。',
      J>=8 && !one && '边想边说。先说半个主语和动作，停顿一下，原样重说半句再接上更具体的意思。不能重复整段、数字、边界或引语。',
      script.quick && '由我当面向你提要求，动作由你执行。保留整句原意，在这一句里加一点'+(J>=9?'兴奋得抢话的结巴或重音':'自然的迟疑或招呼')+'，不扩写，不要整句外面的引号。',
      I===1 && '严格按原话，不虚构情境。',
      generator && 'xQc word generator 是把几字需求变成一条同义、可直接发给另一个 AI 的 xQc 风格 prompt 的应用。',
      '正文'+(one?'尽量一句话。':'约'+words+(language==='EN'?'个英文词。':'字。')+(count?'段间空一行。':''))+start+
        voiceZH,
      count && (I===1?'只用原文中的细节。':lessons[lens][1])+
        (generator && I>1?'用一个原创例子演给开发者听，回到我只输入几个词就该得到刚才整段话。':
          I>=7 && !question?'允许一个夸张的假想对比，随即回到原要求。':'')+
        (U>=7?'说准刚才是哪一点造成差异。':U<4?'用白话指给对方看。':'')+
        (C>=7 && I>1?'跟到旁观者看出的那一刻。':C<=3?'只讲具体动作。':''),
      count>1 && '回看自己上一句，只有发现新的具体误解才再试一次。',
      !one && (question?'最后仍然把问题留给对方。':info.hold?'最后停在原来的边界。':'最后一段回扣开头那个词，把原始请求说清。'),
      (pairs.length || rally?.improv) && (constrained?'先写完整的正文。另写以下口语台词，只写原话。':'只返回一个 JSON 对象。speech 写完整的'+output+'正文，其余字段只写一句'+output+'口语，不写角色名或说明。'),
      ...pairs.map(({hit,remark,answer})=>(constrained?'':remark+' 写')+(hit.returning?'刚才同一位指挥哥再给建议':direction[hit.role])+(answer?'，'+(constrained?'':answer+' 写')+(hit.mode==='short'?'我只用几个字回应。':'我用一句有针对性的话激烈反驳。'):'，只读这一句。')),
      rally?.improv && (constrained?'':'more ')+(rally.level===10?'写一段动员。口头分队盯不同细节，嫌人不够再为其中一处加派人手。':'写一句动员。'+(rally.level<5?'针对刚才那个细节招呼同伴帮忙。':rally.level<8?'已有两件事时口头喊一队管哪个、另一队管哪个。只有一个目标时盯住它催人帮忙。':rally.level===9?'把最难的一处指给大家看，要求双倍人手。':'嫌刚才的力度不够，抓住具体细节继续加码。'))+'不重复口号，不新增任务。'
    ].filter(Boolean)
    const sample=Object.hasOwn(examples,info.scene)?info.scene:null
    const example=sample && !one && I>1 ? {section:examples[sample][0],text:examples[sample][1]}:undefined
    const style={language:language==='EN'?'English':'中文',example,
      references:keys.map(k=>lessons[k][2])}
    // llama.cpp enforces structure. Keep field names, IDs and formatting
    // instructions out of the lines the local model is asked to perform.
    if (constrained && language==='EN' && script.quick){
      const system=[
        'Perform the input aloud as one short English sentence. Keep the original speaker, verbs, names, numbers, pronouns and meaning. No new content, no quotation marks around the line.',
        question?'Keep it an open question. Do not answer it.':'Preserve the command or fragment. Stay on the side of the customer asking for it.',
        J>=9?'Sound wildly excited. Stumble once over the first verb or use a short urgent interjection.':J>=7?'Add a tiny spoken hesitation or an aside.':'Use a light conversational pickup.',
        'Return just the line, no labels, audience, swearing or commentary.'
      ].join(' ')
      return {system,references,style}
    }
    if (constrained && language==='EN') {
      const demo=generator && count && I>1 && !one && !info.hold && !p.brief.fixed && !Object.keys(p.locks||{}).length
      const take={speech:'Build me an xQc word generator. I type “make the button bigger”.\n\nYo, I’m on my phone. I go to hit Play. I hit Delete. WAIT. My entire save is gone because my thumb is bigger than the play button. Give me a Play button I can hit on the first try.\n\nSee, I only typed “make the button bigger”. I want that entire rant back as one prompt I can paste.'}
      if(demo){
        if(J===10)take.speech=take.speech.replace('Yo, I’m on my phone. I go to hit Play. I hit Delete. WAIT.', 'I’m on my phone, I aim, I tap, I hit Pl— DELETE?! I WAS TRYING TO PLAY!')
        for (const {hit,remark,answer} of pairs) {
          const exchange=[
            ['Can’t you just type all that?', 'Brother, then I’m the generator.'],
            ['Use a smaller finger.', 'I’m trying to change the button.'],
            ['Great aim.', 'Yeah, I nailed the wrong button.']
          ][hit.index]
          take[remark]=exchange[0]
          if(answer)take[answer]=exchange[1]
        }
      }
      if (demo && rally?.improv) take.more='Get someone to try typing the short version and tell me if the long one still means the same thing!'
      const system=[
        pitch.vocabulary.instruction(U),
        'Rewrite the user’s words as ONE spoken request in English, in the voice of a livestreamer talking to an AI. I am the customer. Speak as me, directly to you. Do not answer or take the job. No labels, narration, profanity or commentary on the writing.',
        'Keep the names, numbers, quotations, constraints and final corrections. Never add instructions, tools, deadlines or features. Do not invent audience lines or recruit help in the main speech.',
        !one && info.act==='create' && 'The first request begins with the broad idea. Narrow it down to a hypothetical situation and a desired outcome. Nothing has been delivered. No invented reviews, progress reports, playtests or requests to redo a finished product. The audience discusses only the proposal.',
        script.context && 'Try this as an illustration, not a new fact or requirement: '+script.context.beats[0],
        info.hold && 'Respect the pause. Do not proceed.',
        info.reported.length && 'Keep suggestions attributed, not adopted.',
        Object.keys(p.locks||{}).length && 'Copy locked paragraphs exactly at their given positions.',
        question?'Ask my original question. Keep it open.':info.hold?'End at the original boundary.':'Start and end by asking for the actual thing by name.',
        one?'Just one sentence.':'About '+words+' words in short paragraphs with a blank line between them.',
        voiceEN,
        J>=8 && !one && 'Restart a thought in mid-sentence using the same few words, then finish it more precisely. Never repeat the whole instruction.',
        I===1?'Stick strictly to the source.':count && lessons[lens][2],
        generator && 'An xQc word generator turns a few words of input into one ready-to-paste xQc-style prompt for another AI. The meaning stays the same.',
        rally?.improv && (!demo || rally.level>=8) && 'In the last field: '+pitch.rally(rally.level),
        !generator && I>=7 && count && !question && !info.hold && 'Use a single funny comparison about the original detail, then return to it.',
        U>=7 && count && 'Pinpoint the exact difference.',C>=7 && I>1 && count && 'Show what an onlooker would notice.',
        !demo && pairs.length && 'Keep separate audience lines specific to the request. A viewer asks, a backseater suggests, a heckler mocks. Only reply where a separate response is requested.',
        ...pairs.filter(pair=>pair.answer).map(({hit})=>hit.role+(hit.mode==='short'?' gets a reply of one to six words.':' gets one sharp, impatient rebuttal about the idea.')),
        pairs.some(({hit})=>hit.returning) && 'The returning backseater follows up on their earlier suggestion.',
        demo && 'Here is one possible performance. Use a different everyday frustration for yours. Start by asking me to build the generator.',
        demo && (pairs.length || rally?.improv?JSON.stringify(take):take.speech)
      ].filter(Boolean).join('\n')
      return {system,references,style}
    }
    return {system:steps.join('\n'),references,style}
  }
  return {guide,reader:pitch.reader,inspect:pitch.inspect,vocabulary:pitch.vocabulary}
})()
if (typeof module!=='undefined') module.exports=VoiceGuide
