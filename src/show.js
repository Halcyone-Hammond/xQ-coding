// One deterministic score per recipe. Rolls are keyed independently from wording.
const LiveShow = (() => {
  const bank=typeof LiveLines==='undefined'?require('./lines'):LiveLines
  const reel=typeof MacauReel==='undefined'?require('./macau'):MacauReel
  const adlib=typeof Juice==='undefined'?require('./juice'):Juice
  const deliveryBank=typeof JuiceLines==='undefined'?require('./juice-lines'):JuiceLines
  const dispatch=typeof DispatchReading==='undefined'?require('./dispatch'):DispatchReading
  const live=typeof LiveTake==='undefined'?require('./live-take'):LiveTake
  const delivery=typeof VoiceMix==='undefined'?require('./delivery'):VoiceMix
  const daily=typeof Everyday==='undefined'?require('./everyday'):Everyday
  const contexts=typeof LocalScenes==='undefined'?require('./scenes'):LocalScenes
  const cadence=typeof Delivery==='undefined'?require('./cadence'):Delivery
  const radio=typeof RadioChat==='undefined'?require('./chat'):RadioChat
  const mobilize=typeof Mobilize==='undefined'?require('./mobilize'):Mobilize
  // Each row is a percentage. A later opening is independent of the first.
  // Candidate and response columns use the stable A / B / C model-field order.
  const roles=['Viewer','Backseater','Heckler']
  const priority=[2,1,0]
  const tuning=[
    // V   B   H     J6 reply rates   next last pair duo cut  heated
    [ 0,  0,  0,     0,  0,  0,    0,  0,  0,  0,  0,  0],
    [ 1,  2,  3,    12, 25, 38,    0,  0,  2,  1,  0,  2],
    [ 3,  4,  6,    14, 28, 42,    0,  0,  4,  2,  4,  4],
    [ 5,  7,  9,    16, 32, 46,    3,  0,  6,  4,  9,  6],
    [ 8, 11, 14,    19, 36, 50,   10,  0,  9,  6, 15, 10],
    [11, 16, 19,    23, 41, 56,   20,  3, 12,  8, 25, 14],
    [14, 20, 25,    27, 46, 62,   36,  8, 16, 11, 39, 19],
    [19, 25, 32,    32, 52, 68,   52, 18, 20, 14, 55, 25],
    [25, 34, 40,    40, 61, 75,   73, 41, 24, 18, 72, 35],
    [32, 42, 51,    51, 72, 82,   93, 72, 30, 22, 91, 48]
  ].map(row=>({read:row.slice(0,3),reply:row.slice(3,6),open:[100,row[6],row[7]],
    pair:row[8],duoEvent:row[9],cut:row[10],heat:row[11]}))
  function profile(R,J=6) {
    const base=tuning[R-1]
    const shift=J-6
    return {...base,limit:R<=8?2:R===9?3:Infinity,
      reply:base.reply.map(n=>R===1?0:Math.max(3,Math.min(96,n+shift*3))),
      heat:Math.max(0,Math.min(90,Math.round(base.heat*(1+shift*.2))))}
  }
  const modes={call:'只喊 Chat',read:'念完不回',short:'简短回应',heated:'激烈回应'}
  function random(seed,channel) {
    let n=seed^0x811c9dc5
    for (const ch of channel) n=Math.imul(n^ch.charCodeAt(0),0x01000193)
    n=Math.imul(n^(n>>>16),0x7feb352d)
    n=Math.imul(n^(n>>>15),0x846ca68b)
    return ((n^(n>>>16))>>>0)/4294967296
  }
  // One person can be read once per draft. Passing a first roll is a bid for
  // attention. Only the runner-up can join the winner, subject to another die.
  function roll(seed,R,count,draw=key=>random(seed,key),earlierAdvice=false,J=6) {
    if (!count || R===1) return []
    const rates=profile(R,J),used=new Set(),rounds=[]
    let hadEvent=false,replies=0,duel=false
    for(let turn=0;turn<Math.min(3,count) && used.size<3;turn++){
      const die=key=>Math.floor(draw('chatter/'+turn+'/'+key)*100)+1
      const gate=turn?die('air'):1
      if(gate>rates.open[turn])continue
      const values=roles.map((role,i)=>used.has(i)?null:die(role))
      const bids=priority.filter(i=>values[i]!==null && values[i]<=rates.read[i])
      const pair=bids.length>=2?die('double'):null
      const answers=[null,null,null]
      const hits=bids.slice(0,pair!==null && pair<=rates.pair?2:1).map(index=>{
        const role=roles[index]
        used.add(index)
        const value=answers[index]=die(role+'/reply')
        const capped=replies>=rates.limit
        const reply=!capped && value<=rates.reply[index]
        const temper=die(role+'/temper')
        const mode=reply?(temper<=rates.heat?'heated':'short'):(temper<=25?'call':'read')
        const returning=mode!=='call' && index===1 && earlierAdvice && die('return')<=50
        if(reply)replies++
        return {id:'ABC'[index]+'1',role,index,occurrence:0,returning,reply,mode,temper,capped}
      })
      // The crowd can cause an event even when only one line makes it on air.
      const chance=hadEvent?0:bids.length===3?60:bids.length===2?rates.duoEvent:0
      const bonus=chance?die('bonus'):null
      const event=bonus!==null && bonus<=chance?bank.events[Math.floor(draw('event/'+turn)*bank.events.length)]:null
      if(event)hadEvent=true
      // A continuing argument needs an earlier exchange and a second
      // opening. It is the same speaker pushing back, never a fourth role.
      const last=hits.at(-1)
      if(R===10 && count>=3 && !duel && !event && turn>0 && replies>=2 &&
        last?.mode==='heated' && die('argue')<=Math.min(95,15+J*8)){
        last.volley=J>=9?2:1
        duel=true
      }
      const interrupt=hits.length>0 && die('interrupt')<=rates.cut
      const position=R<=4?1:R>=9?0:draw('chat-position/'+turn)
      rounds.push({R,J,turn,gate,values,answers,bids,pair,hits,chance,bonus,event,position,compact:R<=4,interrupt})
    }
    return rounds
  }
  // R9 and R10 reserve three separate exchanges in a sufficiently long
  // creative take. Retain the seeded casting and any earned R10 follow-up.
  // The roll is still the source of the original bid diagnostics.
  function fullConversation(seed,R,J,rolls) {
    const existing=rolls.flatMap(r=>r.hits)
    const remaining=roles.map((_,i)=>i).filter(i=>!existing.some(h=>h.index===i))
    return [0,1,2].map(turn=>{
      const prior=rolls.find(r=>r.turn===turn)
      const die=name=>Math.floor(random(seed,'chatter/'+turn+'/'+name)*100)+1
      const base=prior || {R,J,turn,gate:die('air'),values:[null,null,null],answers:[null,null,null],
        bids:[],pair:null,chance:0,bonus:null,event:null,compact:false,position:0,interrupt:die('interrupt')<=profile(R,J).cut}
      const previous=existing[turn]
      const index=previous?.index??remaining.shift()
      const role=roles[index]
      const temper=previous?.temper??die(role+'/temper')
      // Keep the model fields stable across J7–10. The delivery layer
      // supplies the intensity for the same words.
      const heated=J>=6 && (R===10 && turn===1 || temper<=profile(R,10).heat)
      const hit={...previous,id:'ABC'[index]+'1',role,index,occurrence:0,reply:true,capped:false,temper,
        mode:heated?'heated':'short',exchange:true}
      return {...base,hits:[hit],exchange:true,interrupt:base.interrupt && (R===10 || turn>0)}
    })
  }
  const chant=/\b(?:(?:mega |mass )?swarm(?:ing)? (?:it|this|all|hard)|mega swarm(?:ing)?|super swarm|zerg (?:it|this)|max cooking)\b|全力冲|全员出动|大动员/i
  const assignment=/\b(?:one team|another team|grab one more person|put the team|get (?:the team|everyone|everybody|another team|a squad)|bring in (?:more|another))\b|(?:一队|另一队|再叫|加派|叫上大伙|全体出动|再拉一队)/i
  // Quiet delivery keeps the two neutral S4 calls from earlier releases.
  const crewLines=(S,J)=>(S===4 || S===7) && J<7?bank.swarm[S].slice(0,2):bank.swarm[S]
  function plan(p,info,language) {
    const {J,U,I,E,R,S}=p.levels
    if (!S) return null
    const source=info.effective.trim()
    const boundaries=source+'\n'+(p.brief.fixed||'')
    const english=language==='EN', space=english?' ':''
    const index=language==='ZH'?1:0
    const pick=(name,items)=>items[Math.floor(random(p.seed,name)*items.length)]
    const cue=name=>pick(name,bank.juice[name])[index]
    const one=E===1 || /只(?:要|用|写|说)一句|one sentence/i.test(boundaries)
    const subject=p.replayVersion==='0.20'?source:source.replace(/^I (?:want to|wanna|need to) (?=(?:make|build|create|design) )/i,'')
    const tiny=info.scene==='open' && !info.situation && info.act==='create' && !info.observation && !info.reported.length &&
      !info.literal.length && !info.locked.length && !/[。！？,，;；\n]|[.!?]\s+\S/.test(source.slice(0,-1)) &&
      (/\p{Script=Han}/u.test(source)?source.length<=14:subject.split(/\s+/).length<=5)
    const count=one || E<3?0:E<7?1:E<9?2:3
    const silent=/不要弹幕|不加弹幕|禁止插话|不要插话|no (?:chat|audience|interruptions)/i.test(boundaries)
    const earlierAdvice=info.reported.some(r=>/backseater|指挥哥|指挥老哥/i.test(r.text))
    const openings=!count?0:E<5?1:E<8?2:3
    let rounds=roll(p.seed,silent || info.limitsOnly?1:R,openings,undefined,earlierAdvice,J)
    if(info.hold || info.literal.length || info.locked.length || Object.keys(p.locks||{}).length || I===1 || info.act!=='create')
      for(const r of rounds)for(const h of r.hits)delete h.volley
    // I9 and I10 ask for a second choice. A short game title can carry a
    // whole idea even when there is no model available to invent a scene.
    const replay=tiny && info.domain==='game' && I>=5 && E>=5 && !one && !p.brief.fixed?.trim() && !Object.keys(p.locks||{}).length
    const key=tiny?(replay?'play':'tiny'):info.scene==='open' && info.situation?info.situation.id:info.scene
    const topic=(info.target||source).replace(/[“”"「」]/g,'').trim().split(/[,，。！？.!?\n]/)[0].split(/\s+/).slice(0,7).join(' ').slice(0,50) || (english?'that part':'刚才那句')
    const guarded=info.hold || info.limitsOnly || !!info.reported.length || !!info.literal.length ||
      /\x60|https?:|[a-z]:\\/i.test(boundaries) || I===1
    // A scope such as “Macau only” still permits discussion. Locked
    // paragraphs, quoted material and explicit audience limits take priority.
    if(p.replayVersion!=='0.20' && R>=9 && openings===3 && I>=5 && !silent && !guarded && info.act==='create' &&
       !Object.keys(p.locks||{}).length && !p.brief.fixed?.trim() && !delivery.fixed.test(boundaries) &&
       !delivery.structured.test(boundaries) && !info.evidence.some(x=>x.dismissed))
      rounds=fullConversation(p.seed,R,J,rounds)
    const peak=J===10 && !guarded && count && E>=4 && source.length<650 &&
      ['create','edit'].includes(info.act) && !Object.keys(p.locks||{}).length
    const sceneBurst=peak && Object.hasOwn(bank.bursts,key)
    const object=info.situation?.focus||''
    const adapt=line=>radio.adapt({key,object},line)
    const burst=peak?adapt(pick('burst',sceneBurst?bank.bursts[key]:bank.bursts.general)[english?0:1]):''
    const opening=J===10?'peak':J===9?'nuclear':J===8?'wired':J===7?'mic':J===6?'normal':'calm'
    const juice=adlib.eligible(p,info,guarded,one)
    const everyday=(J!==7 || juice) && info.scene==='open' && !guarded && !one && I>=3 && E>=5 && !Object.keys(p.locks||{}).length &&
      (J===7?adlib.inScope(info):['create','edit'].includes(info.act))?daily.plan(p,key,id=>random(p.seed,'daily/'+id+(J===7?'/'+source:'')),english):null
    const sketch=juice && key==='tiny' && I>=3
    const mic=juice && J===10?live.open(source,p.seed,index,random):everyday?everyday.start:count && J>=4?cue(key==='travelFilm' && J>=9?'live':opening):''
    let pivot=!everyday && count && J>=7 && I>1?cue(J===10?'sprint':J===9?'lunge':J===8?'interrupt':'pivot'):''
    if (pivot && /look/i.test(mic) && /look/i.test(pivot)) pivot=english?'So here’s what I mean.':'所以，我是这个意思。'
    const canRally=info.rally && S>=2 && !one && !chant.test(boundaries) && !assignment.test(boundaries) &&
      !Object.values(p.locks||{}).some(x=>chant.test(x)||assignment.test(x)||Object.values(bank.swarm).flat().some(([a,b])=>x.includes(a)||x.includes(b)))
    let rally=null
    if (canRally) {
      const line=pick('swarm'+S,crewLines(S,J))
      const add=bank.extra[key] || bank.extra.open
      const improv=S>=3 && E>=3
      const mass=J===10 && S===10 && count>0 && !guarded && !Object.keys(p.locks||{}).length && !p.brief.fixed?.trim()
      rally={level:S,line:mobilize.shout(line[index],S),clip:line[2]||'',improv,mass,
        extra:improv && (bank.extra[key] && key!=='open' && S>=5 || S>=8)?adapt(add[english?0:1]):''}
    }
    return {key,object,topic,juice,quick:one && adlib.shortVoice(p,info),sketch,tiny,one,count,rounds,seed:p.seed,act:info.act,original:source,protected:guarded,burst,sceneBurst,english,language,space,expertise:U,level:J,rally,
      // Each cue has a specific place in the speech. No JUICERS table goes to the model.
      mic,pivot,everyday,macau:!guarded && !one?reel.pick(p,info,key,random):null,
      doubt:count && J>=7?cue('disbelief'):'',
      close:!everyday && count && J>=6 && E>=5 && info.rally?cue(J===10 || J<=7?'land':'callback'):''
    }
  }
  function call(script,custom='') {
    const r=script.rally
    return r?mobilize.shout([r.level===10&&mobilize.definition(script),r.line,custom || r.extra].filter(Boolean).join(script.space),r.level):''
  }
  // Offline has rehearsed lines for very short inputs. A model can invent its
  // own scene, so never feed it those lines or put them back after generation.
  function forModel(script,p,info) {
    if(!script)return null
    script={...script}
    const {I,E}=p.levels
    if(script.tiny){
      script.key='open'
      script.sketch=false
      script.burst=''
      script.sceneBurst=false
      script.tiny=false
    }
    const task=info.situation?.id
    const concrete=task && !['play','camera','art','writing','audio','motion','weight','layout','travelFilm','journey'].includes(task)
    const strict=/(?:不要|别|禁止|不许|不准|不得).{0,6}(?:创作|发挥|扩写|想象|编造|添加|改动|新增|加戏)|照抄|逐字|原样|仅翻译|\b(?:verbatim|literal(?:ly)?|exactly|translate|no (?:new|extra|invented)|(?:do not|don['’]t|never) (?:invent|add|expand|change))\b/i
    if(I<=1 || E<4 || script.one || script.protected || info.act!=='create' || info.scene!=='open' ||
      concrete || info.observation || info.evidence.some(r=>r.dismissed) || Object.keys(p.locks||{}).length ||
      strict.test(info.effective+'\n'+p.brief.fixed))return script
    // The returned field order is also the order the speaker experiences it.
    // A reveal can now take the preceding interruption into account.
    if(script.macau)script.macau=script.macau.angle
    if(script.juice && I>=5 && E>=7){
      const choices=deliveryBank.instincts
      script.material=true
      script.instinct=choices[Math.floor(random(p.seed,'improv/'+script.original)*choices.length)]
    }
    if(script.material || (script.level<=4 && I>=5 && E>=5)){
      // A concise, scoped first request in the output language can itself
      // be the first spoken line. Constrain generation, never patch a reply.
      const first=info.effective.trim()
      if(info.locked.length && first.length<=150 && !/[.!?。？！]\s*\S|\n/.test(first) &&
        !/no (?:chat|swarm|audience|interruptions)|[不别禁].{0,4}(?:弹幕|插话|动员)/i.test(first) &&
        (script.english && /^[\x20-\x7e’‘]+$/.test(first) && /^(?:i (?:want|wanna|need)|please|make|create|build|design|write)\b/i.test(first) ||
        script.language==='ZH' && /^(?:我想|我要|请|帮我|给我|做|画|写|剪)/.test(first)))script.openingRequest=first
    }
    const sections=['speech']
    if(E>=7)sections.push('situation')
    if(E>=5)sections.push('reaction')
    if(E>=8)sections.push('turn')
    if(E===10)sections.push('payoff')
    sections.push('callback')
    const film=info.domain==='film'
    const travel=film && /\b(?:trip|travel|travels|vacation|holiday|journey|travelogue)\b|旅行|旅程|旅游|出游|之行|之旅|游记|旅拍|旅途/i.test(info.effective)
    const story=film && !travel && /\b(?:cartoons?|animated|animations?|fictional|short films?|horror|comedy|sci-fi|thriller)\b|动画|卡通|剧情片|恐怖片|科幻片/i.test(info.effective)
    script.pitch={sections,domain:info.domain,story,travel,discovery:I>=5&&E>=7,
      storyboard:film && I>=5 && E>=7 && p.levels.C>=7,
      split:script.rally?.level>=8 && (E>=5 || script.rally.mass),echo:script.level>=7 && E>=5}
    script.doubt=''
    script.burst=''
    delete script.context
    return script
  }
  // Keep the order in the constrained model schema and the editor identical.
  function placements(rounds,room) {
    if(!room)return []
    const active=rounds.filter(r=>r.hits.length)
    const chosen=active.slice(0,room)
    const special=active.find(r=>r.event)
    if(special && !chosen.includes(special))chosen[chosen.length-1]=special
    let start=0
    return chosen.map((round,n)=>{
      const left=chosen.length-n
      const at=start+Math.round((room-start-left)*round.position/left)
      start=at+1
      return {at,round}
    })
  }
  function modelRally(script,slots) {
    const {rally:r,space,language}=script
    if(!script.pitch?.split)return call(script,slots.S)
    const join=(...items)=>items.filter(Boolean).join(space)
    if(slots.focusA && slots.focusB){
      slots.teams=script.english?'One team on '+slots.focusA+', another on '+slots.focusB+'.':'一队负责'+slots.focusA+'，另一队负责'+slots.focusB+'。'
    }
    if(slots.closeup)slots.S=script.english?'Get '+(r.level===8?'more hands':'a whole extra crew')+' on '+slots.closeup+'!':'再派人来盯'+slots.closeup+'！'
    if(r.level<10)return mobilize.shout(join(r.line,slots.teams,slots.S),r.level)
    // A short local cue, the model's own assignments, its escalation, then
    // the seeded Zerg line. Keep the signature climax exactly once.
    const zh=language==='ZH'
    // A lead-in to the S10 finale must stay short. The longer S7 calls
    // have their own payoff and belong to standalone recruitment.
    const lead=bank.swarm[7][script.seed%2][zh?1:0]
    const finish=/MAX COOKING|火开到最大/i.test(r.line)?'':zh?'火开到最大！':'MAX COOKING.'
    let teams=slots.teams,extra=slots.S
    if(script.english && script.level>=9) {
      // Convert third-person assignment notes to direct calls to the crew.
      teams=teams?.replace(/\b((?:Team|Crew|Squad) [A-Z0-9]\w*) (build|construct|make|handle|take|work|track|design|test|check|run|cover|manage|watch|focus|start|stop)s\b/g,'$1, $2')
      extra=extra?.replace(/\b(?:the|an? extra|another) team (?:must|needs to|should) /i,'Get me ANOTHER TEAM to ')
        .replace(/\b((?:not|nowhere near|never) enough)\./i,(_,phrase)=>phrase.toUpperCase()+'!')
    }
    return mobilize.shout([join(lead,teams),join(extra,mobilize.definition(script),r.line,finish)].join('\n\n'),r.level)
  }
  function summary(script) {
    if (!script) return 'S0 · COOK 已关闭'
    if (!script.rounds.length) return '独白 · 不插话'
    const rates=profile(script.rounds[0].R,script.level)
    const rows=[]
    for(const r of script.rounds){
      if(r.exchange){
        const h=r.hits[0]
        rows.push('第 '+(r.turn+1)+' 处 · 长稿三段接话 · '+h.role+' · '+modes[h.mode]+(h.volley?' · 追问 '+h.volley+' 回合':''))
        if(r.event)rows.push('现场事件 · '+r.event[1])
        continue
      }
      rows.push('第 '+(r.turn+1)+' 处 · '+(!r.hits.length?'无人抢话':r.interrupt?'打断':'句间读')+
        (r.turn?'  入场 '+r.gate+'/'+rates.open[r.turn]:''))
      for(const i of priority){
        if(r.values[i]===null)continue
        const who=r.hits.find(hit=>hit.index===i)
        rows.push(roles[i]+(who?.returning?' ↩':'')+' · 候选 '+r.values[i]+'/'+rates.read[i]+
          (who?' · 回 '+r.answers[i]+'/'+rates.reply[i]+(who.capped?' 回复已达上限':'')+' · '+modes[who.mode]+(who.reply?'（激烈骰 '+who.temper+'/'+rates.heat+'）':'')+(who.volley?' · 追问 '+who.volley+' 回合':''):r.bids.includes(i)?' 让位':' 未中'))
      }
      if(r.pair!==null)rows.push('第二条 '+r.pair+'/'+rates.pair+(r.hits.length===2?' 连读':' 跳过'))
      if(r.bonus!==null)rows.push('事件骰 '+r.bonus+'/'+r.chance+(r.event?'  ★ '+r.event[1]:' 未中'))
    }
    return rows.join('\n')
  }
  // Use different host beats. A one-paragraph model take can still contain
  // several sentences. A protected instruction or a lock is never split.
  function spaces(parts,free,script,model,needed,pinned) {
    const slots=free.slice(0,-1).map(i=>({i,at:parts[i].length}))
    if (model && !pinned && !script.protected && slots.length<needed) {
      const extra=[]
      for(const i of free) {
        const line=parts[i]
        // Keep the boundary immediately AFTER a complete opening request.
        // It is safe to hear a comment there, never inside the request.
        const ending=script.original.match(/[.!?。！？]$/)?.[0] || ''
        const masked=contexts.mask(line).replaceAll(script.original,ending.padStart(script.original.length))
        for(const m of masked.matchAll(/[.?!。！？]+(?=\s|[\u3400-\u9fff])/g)) {
          const at=m.index+m[0].length
          if(!line.slice(at).trim() || /(?:\b[A-Z]|\bMr|\bDr|\be\.g)\.$/.test(line.slice(0,at)))continue
          if(/^(?:Listen|Look|Okay|Wait|Now|So|Yo|听着|等下|好|喂)[.!?。！？]+$/i.test(line.slice(0,at)))continue
          extra.push({i,at})
        }
      }
      // Prefer the pause just before the sign-off.
      for(const slot of extra.reverse()){
        if(slots.length>=needed)break
        slots.push(slot)
      }
      slots.sort((a,b)=>a.i-b.i || a.at-b.at)
    }
    if(!slots.length && free.length)slots.push({i:free[0],at:parts[free[0]].length})
    return slots
  }
  function weave(parts,script,slots={},locks={},model=false,stats={}) {
    if(script.quick && parts.length===1 && !Object.keys(locks).length){
      parts[0]=adlib.breath(parts[0],script,random)
      return parts
    }
    let performance
    const original=parts.slice()
    if(script.pitch){
      // A small model may omit the stop before a live interruption. Do
      // not let the audience tag read as part of the speaker's sentence.
      if(!Object.keys(locks).length)for(let i=0;i<parts.length-1;i++){
        if(/[\p{L}\d]$/u.test(parts[i]))parts[i]+=script.english?'.':'。'
      }
      // Keep Radio decisions and the structured request on the recipe seed.
      // Only the performance varies with the actual words of a completed take.
      const body=[...parts,slots.guess,slots.reveal,slots.blurt].filter(Boolean).join('\n').normalize('NFKC').replace(/\s+/g,' ').trim().toLowerCase()
      const seed=Math.floor(random(script.seed,'take/'+script.pitch.domain+'/'+script.level+'/'+body)*4294967296)
      const sample=(channel,rows)=>rows[Math.floor(random(seed,channel)*rows.length)]
      const cue=key=>sample(key,bank.juice[key])[script.language==='ZH'?1:0]
      const j=script.level
      const opening=j>=9?'live':j===8?'wired':j===7?'mic':'normal'
      const launch=j>=6 && random(seed,'launch')<(j>=9?.72:.52)
      const starts=script.everyday?(j===7?deliveryBank.openers:daily.starts):bank.juice[opening]
      const mic=j===10 && slots.guess?'':launch?sample('start/'+parts[0],starts)[script.language==='ZH'?1:0]:''
      const pivot=j>=7?cue(j===10?'sprint':j===9?'lunge':j===8?'interrupt':'pivot'):''
      let rally=script.rally
      if(rally && !rally.mass){
        const row=sample('swarm'+rally.level,crewLines(rally.level,j))
        rally={...rally,line:mobilize.shout(row[script.language==='ZH'?1:0],rally.level),clip:row[2]||''}
      }
      script={...script,seed,mic,pivot,rally,paired:!!slots.guess}
      performance=adlib.arrange(parts,script,slots.keyword,model,random)
      cadence.pitch(parts,script,random,slots.keyword,performance)
    }else{
      performance=adlib.arrange(parts,script,'',model,random)
      cadence.deliver(parts,script,locks,model,random,performance)
    }
    if(!Object.keys(locks).length){
      adlib.place(parts,script,performance)
      live.perform(parts,original,script,slots,performance,random,model)
      delivery.stage(parts,script,random,locks)
    }
    const {rounds,english,space}=script
    const join=(...items)=>items.filter(Boolean).join(space)
    const free=parts.map((_,i)=>i).filter(i=>!Object.hasOwn(locks,i+1))
    if (!free.length) return parts
    const last=free.at(-1)
    const pinned=Object.keys(locks).length>0
    const gap=pinned?space:'\n\n'
    // When a provider omits an exchange never substitute an unrelated joke
    // from the offline bank into an original scene.
    const active=rounds.map(r=>script.pitch?{...r,hits:r.hits.filter(h=>h.mode==='call' || slots[h.id])}:r).filter(r=>r.hits.length)
    const pauses=spaces(parts,free,script,model,active.length,pinned)
    const inserts=[]
    for(const [n,{round,at}] of placements(active,pauses.length).entries()){
      const {i,at:cut}=pauses[at]
      const detail=!model && i>0 && script.key==='generator' && script.story
      const lines=round.hits.map((hit,k)=>radio.say(script,hit,slots[hit.id],detail,round,k>0))
      if(round.interrupt && !script.protected && !pinned){
        const next=parts[i].slice(cut).trim() || parts[free[free.indexOf(i)+1]] || ''
        const lead=radio.breakOff(script,next,n)
        lines[0]=join(lead,lines[0])
      }
      if (round.event) {
        lines.push(round.event[english?2:3])
        if(i!==last || cut<parts[i].length)lines.push(english?'Anyway. Back to what I asked for.':'行，接着说刚才那件事。')
      }
      const inline=!round.event && !round.interrupt && (round.compact || round.hits.every(hit=>!hit.reply))
      const sep=inline?space:gap
      inserts.push({i,cut,body:sep+lines.join(sep),sep})
    }
    const spoken=model && script.rally?free.map(i=>parts[i]).join('\n'):''
    const mass=script.rally?.mass && !pinned
    const rally=model && script.rally && !mass?(chant.test(spoken) || spoken.includes(script.rally.line)?mobilize.shout(slots.S||'',script.rally.level):modelRally(script,slots)):''
    // Apply from the end to keep offsets stable, including within one paragraph.
    const lastBreak=inserts.at(-1)
    for(const insert of inserts.reverse()){
      const {i,cut,body,sep}=insert
      const rest=parts[i].slice(cut).trimStart()
      const tail=insert===lastBreak && i===last?join(rally,rest):rest
      parts[i]=parts[i].slice(0,cut)+body+(tail?sep+tail:'')
    }
    if(rally && lastBreak?.i!==last){
      if(script.pitch && last>0)parts.splice(last,0,rally)
      else parts[last]=last>0?join(rally,parts[last]):join(parts[last],rally)
    }
    return mass?mobilize.compose(parts,script,slots,random,stats):parts
  }
  function dialogue(script) {
    const rounds=script.pitch?placements(script.rounds,script.pitch.sections.length-1):script.rounds.map(round=>({round}))
    return rounds.flatMap(({round,at})=>round.hits.filter(h=>h.mode!=='call').map(hit=>{
      const name=hit.role+(hit.occurrence+1)
      return {hit,at,remark:name[0].toLowerCase()+name.slice(1),answer:hit.reply?'replyTo'+name:null,duel:!!(script.pitch && hit.volley)}
    }))
  }
  function fields(script) {
    const names=[],pairs=dialogue(script)
    for(const [i,part] of (script.pitch?.sections || ['speech']).entries()){
      if(part==='callback')continue
      names.push(part)
      if(script.material && part==='situation')names.push('guess','reveal','blurt')
      for (const {at,remark,answer,duel} of pairs) if(at===undefined || at===i)names.push(remark,...(answer?[answer]:[]),...(duel?['pushback','retort']:[]))
    }
    if (script.pitch?.echo)names.push('keyword')
    if (script.pitch?.split) names.push('focusA','focusB','closeup')
    else if (script.rally?.improv) names.push('more')
    if (script.pitch) names.push('callback')
    // Generate the whole visual idea before optional asides can divert
    // the model. Playback still interleaves only the rolled audience lines.
    if(script.pitch?.storyboard){
      const main=script.pitch.sections
      return main.concat(names.filter(k=>!main.includes(k)))
    }
    return names
  }
  // Only the spoken text and complete, requested pairs can reach the editor.
  // Plain prose and older responses are still accepted from other providers.
  function unpack(raw,script,p,read=(_,text)=>text) {
    const slots=Object.create(null)
    const ids=new Map(script.rounds.flatMap(r=>r.hits.map(h=>[h.id,h])))
    const source=p.brief.text+'\n'+(p.brief.fixed||'')+'\n'+Object.values(p.locks||{}).join('\n')
    const originals=new Set(source.split('\n'))
    // "只返回一个结果" is a perfectly ordinary search requirement. Only a
    // format instruction or a control token should fail this check.
    const staging=/(?:replyTo)?(?:viewer|backseater|heckler)[123]\b|\b(?:speech|more|situation|callback|reaction) (?:field|property)\b|(?:speech|more|situation|callback|reaction)\s*字段|\bJSON\b(?=\s*(?:object|schema|format|response|对象|格式|结构|正文))|三轮限制|\b(?:two|three) rounds only\b|perform short interruptions|each followed by my immediate reply|one more line demanding MORE help|只(?:返回|输出)(?:一个|一份)?\s*(?:JSON|json|[“"]?speech\b|正文(?:和|与)字段)|正文不编造观众|(?:^|\n)\s*(?:speech|situation|callback|reaction|replyTo\w+|focus[AB]|closeup|keyword|more)\s*[:：=]/gim
    const leaked=text=>(text.match(staging)||[]).some(term=>!source.toLowerCase().includes(term.toLowerCase()))
    const meta=/^(?:以下是|这是|下面是)?(?:按照要求(?:生成)?的)?(?:提示词正文|生成的提示词|最终提示词|最终正文|提示词|正文|口播正文|中文提示词|中文正文|输出结果|最终回答|最终输出|改写后的提示词|JSON(?:\s*对象|\s*格式)?(?:输出|结果)?)[：:]\s*/i
    function unwrap(text,name=''){
      if(script.language!=='ZH' || !text || originals.has(text) || source.includes(text))return text
      let value=text.trim().replace(meta,'').trim()
      // A label can be repeated inside its *own* schema value. Never
      // strip other labels, an inline instruction, or a literal quote.
      if(name && !Object.keys(p.locks||{}).length && /^[a-z][a-z0-9]*$/i.test(name))
        value=value.replace(new RegExp('^'+name+'\\s*[:：]\\s*','i'),'')
      return value
    }
    if(script.language==='ZH' && !Object.keys(p.locks||{}).length && !source.includes(raw)){
      raw=unwrap(raw)
      const wrapped=raw.match(/^(?:~~~|\x60{3})(?:json)?\s*(\{[\s\S]*\})\s*(?:~~~|\x60{3})$/i)
      if(wrapped)raw=wrapped[1]
    }
    function cue(key,body) {
      if (leaked(body)) return
      const crew=key==='S' || key==='teams'
      if(crew && script.pitch?.split && script.rally.level===10)
        body=body.replace(/\b(?:swarm it|zerg it|max cooking)\s*[.!?]+|(?:全力冲|火开到最大)[！。]+/gi,'').trim()
      if (!body || body.length>(crew && script.pitch?720:360) || slots[key] || /[\r\n]|@@|^[-*#]|^\d+[.)、]|(?:^|[|｜]\s*)(?:chat|xqc|host|user|assistant|viewer|backseater|heckler|主播|弹幕|观众)[:：]|我当场回应这句话|固定口号|普通观众提问/i.test(body)) return
      if (crew) {
        const callsForHelp=dispatch.specialist.test(body) || assignment.test(body) || /\b(?:hands?|teams?|people|everyone|everybody|somebody|someone|crews?|more|help|squads?|another|reinforcements|department|guys)\b|帮|人手|多叫|更多|一组|一批|人来|加人|都来|全员|团队|小组|一队|全都/i.test(body)
        if (script.rally?.improv && (callsForHelp || (script.pitch?.split && !script.rally.mass)) && !chant.test(body) && !/[|｜]/.test(body) && !body.includes(script.rally.line)) slots[key]=body
      } else if (ids.has(key) && !chant.test(body)) {
        const pair=body.split(/[|｜]/).map(x=>x.trim().replace(/^[“"「]|[”"」]$/g,''))
        if (!ids.get(key).reply && pair[0]) slots[key]=[pair[0]]
        else if (pair.length===2 && pair.every(Boolean)) slots[key]=pair
      }
    }
    if (/^(?:\{|~~~json|\x60{3}json)/i.test(raw)) {
      let data
      try { data=JSON.parse(raw.replace(/^(?:~~~|\x60{3})json\s*|\s*(?:~~~|\x60{3})$/gi,'')) } catch {}
      if (typeof data?.speech!=='string') throw new Error('模型没有返回可用的正文。')
      raw=unwrap(data.speech.replace(/\r\n?/g,'\n'),'speech')
      const pairs=dialogue(script)
      const remarks=new Set([...pairs.map(pair=>pair.remark),'pushback'])
      const line=name=>{
        if(typeof data[name]!=='string')return ''
        let value=unwrap(data[name],name).replace(/\s*\r?\n\s*/g,script.space).trim()
        // The host introduces the speaker and punctuates each cut. Avoid
        // a double attribution or a trailing comma before the full stop.
        if(script.language==='ZH' && !source.includes(value) && !Object.keys(p.locks||{}).length){
          if(remarks.has(name))value=value.replace(/^(?:有人|有观众|弹幕(?:里有人)?)(?:说|建议|问|觉得)[：:，, ]*/,'').replace(/[，,]+$/,'')
          else if(script.pitch?.sections.includes(name) || /^replyTo|^retort$/.test(name))
            value=value.replace(/[，,]+$/,'。')
        }
        return read(name,value)
      }
      // A captured v0.10 proposal has no situation field. Preserve its
      // cadence and the order of the host fragments without inventing one.
      if(script.pitch && !line('situation') && line('reaction'))
        script.pitch={...script.pitch,sections:script.pitch.sections.filter(key=>key!=='situation')}
      if(script.pitch && script.pitch.sections.slice(1).some(name=>line(name))){
        raw=script.pitch.sections.map(line).filter(Boolean).join('\n\n')
        if(/@@/.test(raw))throw new Error('模型将分段指令写进了正文。')
      }
      for (const {hit,remark,answer,duel} of pairs) {
        if (line(remark) && (!answer || line(answer)))
          cue(hit.id,line(remark)+(answer?' | '+line(answer):''))
        if(duel && slots[hit.id] && line('pushback') && line('retort')){
          const key=hit.id+'-again'
          ids.set(key,hit)
          cue(key,line('pushback')+' | '+line('retort'))
          if(slots[key])slots[hit.id].push(...slots[key])
          delete slots[key]
        }
      }
      if(script.pitch){
        if(script.material)Object.assign(slots,live.read(line,raw,script,leaked))
        const keys=script.pitch.split?['focusA','focusB','closeup']:[]
        if(script.pitch.echo)keys.push('keyword')
        for(const key of keys){
          const phrase=line(key).replace(/^[“"「]+|[.,!?:;。！？，：；”"」]+$/gu,'').trim()
          // Do not promote a new prop from a crew-only field into the story.
          if(key==='closeup' && !raw.toLowerCase().includes(phrase.toLowerCase().replace(/^(?:the|a|an) /i,'')))continue
          if(phrase && !leaked(phrase) && !chant.test(phrase) && !/@@|[|｜\n]|^(?:AI|Chat|User|assistant|system|focusA|focusB|keyword|closeup)[:：]/i.test(phrase) &&
            mobilize.units(phrase)<=(key==='keyword'?5:14))slots[key]=phrase
        }
      }
      const legacy=script.pitch?.split && !['focusA','focusB','closeup'].some(key=>Object.hasOwn(data,key))
      if (legacy) cue('teams',line('teams'))
      if (script.rally?.improv && (!script.pitch?.split || legacy)) cue('S',line('more'))
    }
    const lines=[]
    for (const original of raw.split('\n')) {
      if (originals.has(original) || !original.includes('@@')) { lines.push(original); continue }
      const [prefix,...chunks]=original.split(/@@(?=S\b|[ABC]\d\b)/)
      if (!chunks.length || prefix.includes('@@')) throw new Error('正文混入未知分段标记。')
      if (prefix.trim()) lines.push(prefix.trimEnd())
      for (const chunk of chunks) {
        const match=/^(S|[ABC][123])(?:\s*[:：]\s*|\s+)(.+?)\s*$/.exec(chunk)
        // A marker used as a word is not a valid trailing cue. Don't silently
        // truncate a sentence or pass through a corrupted model instruction.
        if (prefix.trim() && (!match || (match[1]==='S' ? !/[.!?。！？]$/.test(prefix.trim()) : !/[|｜]/.test(match[2]))))
          throw new Error('正文中出现了未完成的分段标记。')
        if (match) cue(match[1],match[2])
      }
    }
    const body=lines.map(line=>originals.has(line)?line:line.trimEnd()).join('\n').trim()
    if (!body) throw new Error('未收到提示词正文，已保留原稿。')
    if (leaked(body)) throw new Error('正文含有多余的格式说明或分段字段，请检查模型输出。')
    const spoken=[body,...Object.values(slots).flat()].join('\n')
    const level=script.rally?.level||0
    const excessive=level<7 || (level<10 && /\bzerg\b|全力冲/i.test(spoken))
    if ((!chant.test(source) && chant.test(spoken) && excessive) ||
        (!level && !assignment.test(source) && assignment.test(spoken)))
      throw new Error('稿件含未经授权的动员，已保留原稿。')
    return {body,slots}
  }
  return {profile,roles,random,roll,plan,forModel,sketch:s=>adlib.sketch(s,random),call,summary,weave,dialogue,fields,unpack}
})()
if (typeof module!=='undefined') module.exports=LiveShow
