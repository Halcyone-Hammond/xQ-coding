// Local delivery pass for offline lines and a single returned model take.
// Echo the beginning of a thought, never a number, a quoted line or a command.
const Delivery=(()=>{
  const contexts=typeof LocalScenes==='undefined'?require('./scenes'):LocalScenes
  const startEN=/(?<![\w’'])(?:I(?:’m|'m|’ve|'ve| wanna| want| have| need| thought| think| mean| go| put| hit| type| typed| open| move| start| click| try| watch| come| scroll| could| know| look| can| feel| keep| see| was| just| press| don['’]t| get| would| let| tried| went| give| hear| turn| copied| close| read| push)|[Yy]ou(?:['’]re| know| have| see| want| can)|[Ww]e(?:['’]re| need| want)|[Ii]t(?:['’]s| took| feels| looks| starts| was| goes| has| doesn['’]t)|[Tt]hat(?:['’]s| time| first)|[Ww]hen I|[Ss]o I|[Tt]he (?:first|second|last|whole|thing|moment|camera|button|door|way))\b/gu
  const startZH=/我(?:刚才|一按|一看|一听|一动|回去|想要|想看|就想|现在|要的|感觉|想|要|已经|还|看|正|刚|手|说|又|试|打|再|先|按|把|得|都)|你(?:看|就|把|能|得)|它(?:就|还|从|现在|也)|这(?:个|一下|一段|时候|就是)|刚刚|最后|所以|等一下|怎么|就是|那个|从我|好像|我在/g
  const openings=/^(?:[Aa]nd |[Ss]o |[Nn]ow |[Bb]ut |[Tt]hen |[Oo]kay|[Ww]ait|[Yy]eah|[Ll]ook|[Nn]o[, .]|[Oo]h|[Uu][hm]|好|现在|所以|然后|但|等|不|哎|呃)/
  const protectedWords=/(?:\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten) (?:more|test|regression|file|image|second|minute|frame)|__|https?:|@|(?:^|\s)(?:do not|don['’]t|keep|never|only|exactly|must|without|no extra|leave|preserve|stop)\b|不要|不能|别动|保留|只改|不许|禁止|原样|不动|仅限|必须)/i
  const discourse=/\b(?:okay|ok|well|like|now|look|listen|wait|actually|literally|dude|bro|yo|chat|right|uh+|um+|i mean|oh|yeah)\b/gi
  function deliver(parts,s,locks,model,random,performance){
    const J=s.level
    if(!s.count || s.one || J<6 || s.protected || Object.keys(locks).length || !parts.length)return
    const en=s.english
    const take=s.variation>0?'take'+s.variation+'/':''
    const draw=id=>random(s.seed,'voice/'+take+id)
    const pick=(id,items)=>items[Math.floor(draw(id)*items.length)]
    const space=s.space
    const original=parts.join(space)
    const size=en?original.split(/\s+/).length:original.length/1.6
    if(size>520 || size<9 || (model && /\bi(?:'ll|’ll| will| can) (?:build|make|create|write|fix)\b[^.!?]{0,80}\bfor you\b|我现在帮你/i.test(original)))return
    const already=(original.match(/\b([a-z’']+(?: [a-z’']+){0,3})[,— .]+\1\b|([\u3400-\u9fff]{2,5})[，。——、]*\2/gi)||[]).length
    const interval=[53,45,37,31,25][J-6]
    const max=Math.min(J-4,Math.ceil(size/interval))
    const repeatedPhrase=/\b([a-z’']+(?: [a-z’']+){1,3})[,— .]+\1\b/i.test(original)
    let left=Math.max(0,max-(model?already:Math.max(0,already-1)))
    // A speaker at normal pace can still search for a word. A written
    // crescendo has its own stops and accents and should not be edited twice.
    if(J===6 && (model || s.tiny))left=Math.min(1,left)
    // In a quiet room an existing hesitation is enough. Resume an action at most once.
    if(s.everyday)left=already || draw('restart')>.55?0:Math.min(1,left)
    const candidates=[]
    const links=[]
    let transition
    const protectedZones=[s.rally?.line,s.rally?.extra,s.original,s.pivot,s.mic,s.close,s.burst].filter(Boolean)
    for(const [index,line] of parts.entries()){
      if(performance?.before && performance.i===index)continue
      let mask=contexts.mask(line)
      for(const item of protectedZones)mask=mask.replaceAll(item,' '.repeat(item.length))
      // A clean sentence is useful even when a different sentence is locked by meaning.
      for(const m of mask.matchAll(/[^.?!。？！\n]+[.?!。？！]?/g)){
        const phrase=m[0],off=m.index
        if(!phrase.trim() || protectedWords.test(phrase))continue
        const cut=off+phrase.search(/\S/)
        if(model && J>=9 && index>0 && cut>0 && !transition && !/[?？]$/.test(phrase) &&
          (en?/^I(?: (?:hit|go|see|try|can|could|want|start|look|move|need|thought|mean)\b|['’]m )/:/^我(?:看|想|按|试|一)/).test(phrase.trim()) &&
          /[.!。！]\s*$/.test(mask.slice(0,cut)) && !s.original.includes(phrase.trim()))
          transition={index,cut,action:/^I (?:hit|start|try|move|go)\b/.test(phrase.trim())}
        if(index>0 && cut===0 && !openings.test(phrase.trim()) && !/["“”‘’”「」]/.test(line[0]) &&
            (en?/^(?:I |I['’]m |The |It |My |That |We |What |How )/:/^(?:我|你|这|那|它|手|要|从)/).test(line))
          links.push(index)
        const hits=phrase.matchAll(en?startEN:startZH)
        for(const h of hits){
          const at=off+h.index
          // Skip stock setups and the initial request. Listen for a
          // concrete movement or a change of mind to restart instead.
          if(s.pitch && (index===0 || /^(?:I have a clip|I caught|we have footage|我有一段|我拍到)/i.test(phrase.slice(h.index))))continue
          if(phrase.slice(h.index+h[0].length).trim().length<4)continue
          if(en && (phrase.slice(0,h.index).endsWith('when ') || /\b(?:if|unless|not|no)\b/i.test(phrase.slice(0,h.index))))continue
          if(/^[，,。.?!？！]/.test(phrase.slice(h.index+h[0].length)))continue
          if(line.slice(Math.max(0,at-10),at).toLowerCase().includes(h[0].toLowerCase()))continue
          // Usually resume on the same verb or object. A bridge buys time
          // to find the next word without changing the original observation.
          const suffix=phrase.slice(h.index+h[0].length)
          const fragment=en?suffix.match(/^(?: [a-z]+(?:[’'][a-z]+)?){1,3}/)?.[0]?.trim().split(' ')||[]:[]
          const take=draw('extend'+index+'.'+at)
          const maxWords=s.paired && J>=9?1:J<8?(take<.5?1:2):take<.12?0:take<.48?1:take<.83?2:3
          const extra=[]
          for(const w of fragment.slice(0,maxWords)){
            if(/^(and|but|so|not|or|because|then|if|no|never|exactly|all|only)$/.test(w))break
            extra.push(w)
          }
          // Leave at least one new word for the speaker to find on the restart.
          if(en && !/\w/.test(suffix.slice(extra.join(' ').length+1))) extra.pop()
          const echo=[h[0],...extra].join(' ')
          const score=draw('echo'+index+'.'+at)+(at===cut?.35:0)+(echo.length>5?.15:0)
          candidates.push({index,at,echo,score})
        }
      }
    }
    const edits=new Map()
    const add=(i,at,str)=>{if(!edits.has(i))edits.set(i,[]);edits.get(i).push([at,str])}
    const used=new Set()
    let n=0
    for(const {index,at,echo} of candidates.sort((a,b)=>b.score-a.score)){
      if(!left)break
      const key=echo.toLowerCase()
      if(used.has(key) || (s.paired && edits.has(index)) || edits.get(index)?.some(([p])=>Math.abs(p-at)<(en?(model?56:85):30)))continue
      const shape=draw('shape'+n)
      const kind=s.everyday?(shape<.32?1:2):model && n===0 && !repeatedPhrase?1:model && n===1?2:shape<.16?0:shape<(J===6?.52:.41)?1:2
      const word=kind===0 && en?echo.split(' ')[0]:echo
      const join=kind!==2?(en?', ':'，'):en?pick('bridge'+n,[', like, ',', uh, ',', I mean, ',', um, ',', okay, ',', like, ', '— I mean, ', '— ']):pick('bridge'+n,['，呃，','，就是，','……','，我是说，'])
      const gap=/\bI mean\b/i.test(word) && join.includes('I mean')?', like, ':join
      const fast=J>=9 && n===0 && (J===10 || shape>.58) && (!s.pitch || shape>.28)
      const pickup=fast && en?word.replace(/([a-z]{3,})(?:ing|tion|ment|able|ally|ing’s)$/i,'$1'):word
      const splice=fast?(en?'— ':'——'):gap
      add(index,at,pickup+splice)
      used.add(key)
      n++
      left--
    }
    // Rare bare commands need a whole thought to restart, not a repeated imperative.
    if(!n && left && J>=9 && !already && s.act==='create' && s.tiny && parts.length>1 && (!model || parts.length>2))
      add(1,0,en?'I mean, I mean, that’s literally all I typed. ':'我就，我就打了这么几个字。')
    // Restore a missing transition in a flat model take. Preserve its opening
    // request and its very last words, and avoid stacking two interjections.
    if(model && !s.pitch && J>=9 && size>=30 && ['create','edit'].includes(s.act) && parts.length>1){
      const mid=parts.length>2?1:0
      const line=parts[mid]
      const fillerCount=en?(original.match(discourse)||[]).length:(original.match(/呃|就是|好|等一?下|对吧|哦/g)||[]).length
      if(!/[?？]/.test(original) && /[.。!]$/.test(line) && !protectedWords.test(line) && !line.endsWith(s.original)){
        add(mid,line.length,en?pick('check',[' Right?', ' You know what I mean?', ' You see what I mean?']):'懂我意思吧？')
      }
      if(fillerCount<size*.065 && mid>0 && !openings.test(line) && !protectedWords.test(line) && !/^(Yo|Dude|Bro|Listen|Chat|喂|哎|听)/i.test(line)){
        add(mid,0,en?pick('breath',['Okay, so, like, ','And now, look, ','And, uh, ','So, I mean, ']):pick('breath',['然后，呃，','好，我是说，','所以你看，']))
        const at=links.indexOf(mid)
        if(at>=0)links.splice(at,1)
      }
    }
    let linkBudget=s.everyday?1:Math.min(s.pitch?1:J>=8?3:2,Math.ceil(size/38))
    let fillers=(original.match(discourse)||[]).length
    // Spoken series often resume with "and then" at an action boundary.
    if(transition && size>=30 && (original.match(en?/\b(?:and|but|so|then|now)\b/gi:/然后|所以|但|接着/g)||[]).length<size*.05){
      const {index,cut,action}=transition
      add(index,cut,en?action?'And then ':pick('resume',['And, like, ','So now ','And, I mean, ']):'然后，')
      linkBudget--
    }
    for(const i of links){
      if(!linkBudget || draw('join'+i)>(J>=8?.95:.82) || (s.burst && !model && s.tiny))continue
      const starter=en?pick('connect'+i,['And ','So ','But ','And then ','So now ']):pick('connect'+i,['然后，','所以，','那，','接着，','这时候，'])
      if(en && !/^I(?: |['’])/.test(parts[i]))continue
      const extra=!s.everyday && fillers<size*.085 && J<10 && !(J===6 && s.tiny) && draw('fill'+i)<.8
      const launch=extra && en?starter.trimEnd()+', '+pick('pad'+i,['like, ','I mean, ','you know, ','actually, ']):starter
      add(i,0,launch)
      if(extra)fillers++
      linkBudget--
    }
    for(const [index,ops] of edits){
      for(const [at,sound] of ops.sort((a,b)=>b[0]-a[0])){
        const line=parts[index]
        const rest=line.slice(at)
        const resume=en && /^(?:It|My|When|You|We|So|That|The)\b/.test(rest)?rest[0].toLowerCase()+rest.slice(1):rest
        parts[index]=line.slice(0,at)+sound+resume
      }
    }
    // A very flat model answer gets at most one pickup. Never rewrite the
    // actual request, or double a climax the model already performed.
    if(model && s.burst && parts.length>=2 && size>=24 &&
      !/(?:\b[A-Z]{3,}\b[^.\n]{0,32}[!?]|[！!]{2}|[？！][^。]{0,8}！)/.test(original.replaceAll(s.original,''))){
      if(s.tiny && parts.length>2)parts.splice(parts.length-1,0,s.burst)
      else if(s.mic && !original.includes(s.mic))parts[0]+=space+s.mic
    }
  }
  // A model may return a good idea in the form of flat exposition. Only
  // perform a pickup on such takes. Leave an already excited voice alone,
  // and always reserve the last quiet line for the speaker.
  function pitch(parts,s,random,keyword,performance){
    if(s.level<6 || parts.length!==s.pitch.sections.length)return
    const main=parts.slice(0,-1),text=main.join(s.space)
    const en=s.english
    if((en?text.split(/\s+/).length:text.length/1.6)<12)return
    const pick=(key,lines)=>lines[Math.floor(random(s.seed,'spoken/'+key)*lines.length)][en?0:1]
    const alternate=s.variation>0 && s.level>=7 && !s.protected
    const hasPeak=/\b[A-Z]{4,}\b[^.!\n]{0,24}[?!]|[!！]{2}|[？！][^。]{0,8}！/.test(text.replaceAll(s.original,''))
    // On a local re-take, keep the writer's words intact. Repeat a short
    // lead-in or check a shared observation before a more precise request.
    if(!alternate)deliver(main,s,{},true,random,performance)
    else {
      const i=s.pitch.sections.indexOf('situation'),k=s.pitch.sections.indexOf('reaction')
      const candidate=[k,i].find(n=>n>0 && main[n] && !protectedWords.test(main[n]) &&
        !/["“「@#<>`]|https?:|[?!？]{2}/.test(main[n]) && !s.original.includes(main[n]))
      if(candidate){
        const line=main[candidate]
        const head=en?line.match(/^(I want you to|I need you to|I want|What if|What happens|I['’]m|It['’]s|I (?:go|get|watch|see|take|try|look|open)|When I|So I|There['’]s|That['’]s|The (?:whole|first|only|second|next|last))(?= [a-z])/i)?.[0]:
          line.match(/^(我想要|我刚才|我想|我说的|那要是|如果我|你看|它就|所以我|假如|就是)/)?.[0]
        const variant=s.variation%5
        // A word search can happen *inside* a noun phrase. Keep the
        // original noun, its modifiers and the rest of the sentence.
        const article=en?line.match(/ (a|an|the) (?=(?:big|little|small|thin|thick|tiny|soft|heavy|large|light|long|short|red|blue|round|white|black|nice|new|old|same) [a-z]{3,}\b)/):
          line.match(/(那个|这个|一个)(?=[大小黑白红蓝短长圆软很轻重细厚])/)
        if(variant===3 && article && !/[—…]|\b(?:um|uh|like)\b|那个那个|呃/i.test(line)){
          const pos=article.index+(en?1:0)
          const sound=pick('search/'+s.variation,[[', um, ','，呃，'],['— ','——'],[', uh, ','，就是，']])
          main[candidate]=line.slice(0,pos)+article[1]+sound+line.slice(pos)
        }else if(head && variant<2 && !line.slice(head.length).trimStart().toLowerCase().startsWith(head.toLowerCase()+' ')){
          main[candidate]=head+(en?(variant?'— like, ':'— '):(variant?'，我是说，':'——'))+line
        }else if(variant===2 && i>0 && i!==performance?.i && !protectedWords.test(main[i]) &&
                 /[。.]$/.test(main[i]) && !/\b(?:right|you know)\b|对吧/i.test(main[i])){
          main[i]+=en?' Right?':'对吧？'
        }else if(!openings.test(line) && performance?.i!==candidate){
          const lead=pick('pickup/'+s.variation,[
            ['Okay, but now—','好，但是这会儿——'],['See, here’s the thing.','你看啊，关键就在这儿。'],
            ['And I go, like—','我就，怎么说呢——'],['You see where I’m going?','你明白我意思吧？'],
            ['No, like, listen.','不，就是，听我说。'],['And I’m sitting here thinking,','我坐在这儿就在想，'],
            ['You know what I mean? Like—','你懂我说的吧？就是——'],['Wait, wait. So,','等一下，等等。所以，']
          ])
          main[candidate]=lead+s.space+line
        }
      }
    }
    const started=/^(?:yo|chat|guys|dude|bro|wait|okay|ok|look|listen|hold on|oh|no|so|hey|hear me out|what if|what about|imagine)\b|^(?:哎|喂|等|哥们|听我说|要不|如果|假如|你看|想象)/i
    if(s.mic && !started.test(main[0]) && !text.includes(s.mic))main[0]=s.mic+s.space+main[0]
    const turn=s.pitch.sections.indexOf('turn'),peak=s.pitch.sections.indexOf('payoff')
    const idea=s.pitch.sections.indexOf('reaction')
    // Let a question or a change of direction do its own work. When a
    // detail sticks, repeat it only AFTER it has been heard in the scene.
    const draw=key=>random(s.seed,'spoken/'+key)
    // If the proposed keyword names a mood, listen for a concrete object
    // that actually recurs in the observation and the new idea.
    const noticed=s.pitch.sections.indexOf('situation')
    if(en && noticed>0 && idea>noticed && draw('object')<.8){
      const words=s=>s.toLowerCase().match(/\b[a-z]{4,}\b/g)||[]
      const observed=words(parts[noticed])
      const actual=new Set(words(parts[idea]))
      const repeated=observed.filter(word=>actual.has(word) &&
        !/^(this|that|there|they|what|when|where|with|from|then|have|caught|into|would|every|about|just|like|some|only|them|will|your|film|movie|clip|make|want|right|footage)$/.test(word))
      if(repeated.length){
        const pair=observed.map((w,i)=>w+' '+observed[i+1]).find(phrase=>
          phrase.split(' ').every(w=>repeated.includes(w)) &&
          [noticed,idea].every(i=>parts[i].toLowerCase().includes(phrase)))
        keyword=pair || repeated.find(w=>!/(?:ing|ed)$/.test(w)) || keyword
      }
    }
    const emphasis=keyword && !protectedWords.test(keyword) && !/[?！!。，,]/.test(keyword)
    const index=emphasis?parts.slice(0,-1).findIndex(x=>x.toLowerCase().includes(keyword.toLowerCase())):-1
    const echo=!performance && index>=0 && s.level>=7 && !hasPeak && draw('repeat')<(s.level===10?.9:s.level>=9?.72:.32)
    const at=echo?Math.min(main.length-1,index+1+(draw('delay')<.38?1:0)):-1
    const slam=s.level===10 && draw('volume')<.7
    if(at>index && at>0 && !main[at].toLowerCase().startsWith(keyword.toLowerCase())){
      const word=s.level>=9?keyword.toUpperCase():keyword
      const line=pick('echo',[
        [word+'?!',word+'？！'],['Wait. The part with '+keyword+'.','等会，就'+keyword+'那一下。'],
        [word+'! That’s it!','就是'+word+'！'],[word+'. That. THAT.',word+'。就这，就这！'],
        ['You hear me? '+word+'.','听到没？'+word+'。'],['Like, '+word+'—','就是，'+word+'——']
      ])
      main[at]=(slam?line.toUpperCase():line)+s.space+main[at]
    }
    if(!performance && !hasPeak && s.pitch.discovery && s.level>=8 && draw('spark')<.7){
      const candidates=[idea,turn,peak].filter(i=>i>0 && i!==at && !started.test(parts[i]) &&
        !/[?!？！]$/.test(parts[i]) && !/^(?:And|So|But|Then|Now|然后|所以)\b/i.test(main[i]))
      if(candidates.length){
        const i=candidates[Math.floor(draw('accent')*candidates.length)]
        const line=pick('spark/'+(keyword||main[i]),[
          ['Wait, actually—','等等，其实——'],['Oh. OH!','哦。噢！'],['Hold on, that works.','等下，这说得通。'],
          ['Dude, you know what?','哥们，你知道吗？'],['Listen, listen.','听着听着。'],['No, wait, even better.','不，等会儿，还有更好的。']
        ])
        main[i]=(slam?line.toUpperCase():line)+s.space+main[i]
      }
    }else if(!performance && !echo && s.level>=7 && turn>0 && draw('pivot')<.4 && s.pivot && !started.test(main[turn]) && !text.includes(s.pivot))
      main[turn]=s.pivot+s.space+main[turn]
    if(s.level===10 && !hasPeak && peak>0 && !protectedWords.test(main[peak]) && !s.original.includes(main[peak])){
      // Punch the speaker's own closing phrase, without inventing a payoff.
      if(en)main[peak]=main[peak].replace(/\b(?:in|on|under|over|through|into|out of|at|with|from|to) (?:my|your|the|a|his|her|their) (?:[a-z]+ ){0,2}[a-z]+\.$/i,
        tail=>tail.slice(0,-1).toUpperCase()+'?!')
      else main[peak]=main[peak].replace(/。$/,'！')
    }
    parts.splice(0,main.length,...main)
  }
  return {deliver,pitch}
})()
if(typeof module!=='undefined')module.exports=Delivery
