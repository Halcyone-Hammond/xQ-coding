// Independent, text-only performance notes. No recipe values, line bank,
// generation metadata, network calls or effect on the ten Mark rows.
const Entertainment=(()=>{
  const roles=typeof HostReading==='undefined'?require('../../src/host'):HostReading
  const dev=typeof Development==='undefined'?require('./development'):Development
  const units=s=>(s.match(/[a-z0-9]+(?:['’][a-z]+)*|[\u3400-\u9fff]/gi)||[]).length
  const filler=/\b(?:look|listen|dude|wait|bro|brother|hold on|okay|i mean|like|you know|literally|actually|oh|yo|right|uh+|um+|hear me out)\b|哥们|哎呀|兄弟|听我说|等一?下|等等|就是|我是说|我天|呃|懂吧|对吧/i
  const echo=/\b([a-z][a-z’']*(?: [a-z’']+){0,3})\b[\s,–—.!?…-]+(?:like, |uh, |i mean, )?\1\b|([\u3400-\u9fff]{1,5})[，。！？、…—]*\2/i
  const restart=/(?:\b\w[’'\w]*|[\u3400-\u9fff])\s*(?:[—…]|\.{3})|\b(?:no,? wait|i mean|let me|hold on|actually,|i was gonna)\b|不对|等下|我是说|说错了|重新说/i
  // Detect syllable patterns, including unfamiliar spellings. No points for
  // copying a particular stored line, its casing or an actual speaker's name.
  const mouth=/\b(?:(?:[tc]h?k|tch|tik|tic|tok|tup|puk|bweep|chik|klak|pff+t?|shwoop|fwi?p|kchow|[ptk]rr+[a-z]*)|[bdfvwrp]r{2,}[a-z-]*|[szpfw]h?[woaei]{2,}sh|(?:tktk|tchk|skr+r|kchk|pshh|tsss|shhh|zzzip|wip-wip)\w*|t[ikac]+[ -]t[ikac]+|(?:[a-z]{1,4}-){2}[a-z]{1,4}|(?:ba|da|ka|pa|mm|tik|tic|dum|pom|tak|sh)[- ](?:bap|da|dum|chk|tap|mm|tik|toc|tak|tss)|[a-z]*([aeiou])\1{2,}[a-z]*|bap|bip|beep|ding|bam|tock|thunk|tss|bloop|clack|fwoosh|pshh|wham|kaboom|bang|boom|skrr|shh+)\b|(?:咔|哒|啪|哐|砰|轰|唰|嗖|咚|嗒|噔|咻|嘭|哔|啵|滋溜|呜呜|嗡嗡|扑通|嘟嘟|滴答)/i
  const emphasis=/[?!！]{2,}|[？！!]|(?:^|[\s—])(?:[A-Z]{3,})(?:[\s!?,.]|$)/
  const surprise=/\b(?:what do you mean|are you kidding|how (?:am i|did i|is that|do i|come)|why (?:am i|did i|do i|is my)|since when|oh my (?:god|gosh)|are you serious|what am i|wait,? what)\b|怎么回事|我怎么|我干嘛|怎么还|什么意思|不是吧|我天|真的假的|什么玩意/i
  const embodied=/\b(?:i(?:['’]m| am| just)? (?:lean\w*|blink\w*|flinch\w*|whisper\w*|point\w*|nod\w*|squint\w*|count\w*|laugh\w*|shout\w*|scream\w*|hold\w* my breath|go(?:ing)?[ ,]|sitting here)|my (?:hand|arm|head|mouth|eyes?|face|foot|shoulder|neck|fingers?|thumb|brain)[’'s ]|i (?:changed my mind|just realized|can['’]t even|lied))\b|我.{0,7}(?:坐这|学着|喊|憋|眨|抖|点头|比划|愣|居然|竟然|歪|盯|反应过来)|我(?:的)?(?:脑子|手|脚|脸|嘴|眼睛|脖子|肩膀)/i
  const turn=/\b(?:but|until|except|instead|again|turns out|actually|apparently|oh|my own|myself|realiz\w*|i lied|even|forgot|there it is|why|how|still|same|one more|all along)\b|结果|原来|竟然|居然|其实|才发现|怎么|自己|反而|偏偏|又|刚才|还在|再来/i
  const stop=/^(?:word|didn|gonna|that|what|right|brother|thing|okay|actual|mean|only|other|wait|turn|again|bein|throug|everything|voice|saying|next|finish|doin|done|close|while|already|sorry|before|does|last|feel|think|little|would|know|guess|whole|exact|again|really|literally|should|guy|still|right|ever|say|there|myself|这就|好了|怎么|哥们|自己|等一|一下|不对|等等|说了|还是|然后|你看|就是|刚才|我又|现在|大家|不是|我在|已经|我的|一个|什么|说的|要我|我都|我想|那一|这一|这样|刚刚|看到|时候)$/
  // A punchline can be two ordinary words inside quotes. Also prefer the
  // longest matching Chinese span over an arbitrary pair across a word break.
  function motifs(s){
    const lower=s.toLowerCase()
    const tags=new Set()
    for(const m of lower.matchAll(/[“"「]([^”"」\n]{2,85})/g)){
      const words=m[1].match(/[a-z]+(?:['’][a-z]+)*/g)||[]
      for(let n=2;n<=Math.min(5,words.length);n++)for(let i=0;i+n<=words.length;i++){
        const phrase=words.slice(i,i+n).join(' ')
        if(!filler.test(phrase)&&new Set(words.slice(i,i+n)).size>1)tags.add(phrase)
      }
    }
    for(const raw of lower.match(/[\u3400-\u9fff]{2,}/gu)||[]){
      const line=raw.replace(/^(?:我想|我要|这个|那个|这些|那些|一[个只辆张台]|那[个只辆张台]|这[个只辆张台]|还有|刚才|就是|还是|就|的|让|把|我|你|它|在|做)+/,'')
      for(let n=2;n<=Math.min(6,line.length);n++)for(let i=0;i+n<=line.length;i++){
        const word=line.slice(i,i+n)
        if(!/^[这个那的了一又着和但来还说我要才让在到里上]|[个的了在是着和一还就把让]$|^(.)\1+$/.test(word) &&
          !stop.test(word)&&!filler.test(word))tags.add(word)
      }
    }
    for(const w of dev.stems(lower))if(/^[a-z]+$/.test(w)&&!stop.test(w)&&!filler.test(w))tags.add(w)
    return tags
  }
  const clean=s=>s.toLowerCase().replace(/[\s\p{P}]/gu,'')
  const quote=s=>s.length>108?s.slice(0,107)+'…':s
  // Measure distance by host words, independent of paragraph wrapping.
  // A loud acronym, an instruction to add a sound, or a literal body part
  // in a camera direction is not an impersonation by the speaker.
  const spoken=/^(?:oh|yo|hey|well|hold on|dude|bro|look|wait|okay|right|listen|um|uh|i mean|no|huh|holy|like|and i go)\b|^(?:哎|诶|呀|等等|等一下|我去|我天|哥们|兄弟|不是|好好|你看|哦|啊)/i
  const effects=/\b(?:add|play|hear|keep|record|use|make|with|little|the|a|an) (?:a |the |another |loud |little |soft |tiny )?(?:\w+-)?(?:bang|ding|boom|clack|beep|wham|thunk|bam|beeping|sound|click)\b|(?:听到|加一?个|播放|加上|配上).{0,6}(?:叮|哔|咔|砰|啪|声音)/i
  const physical=/\bi (?:am |just |literally )?(?:keep |start )?(?:lean|blink|flinch|laugh|shout|nod|scream|squint|point|whisper|hold my breath)|\bi['’]m (?:sitting here|leaning|pointing|laughing|counting|going|screaming)|\bi go[, ]+[“"「]|\bwhy (?:am i|is my)|我.{0,6}(?:坐这|笑|喊|叫|憋|眨|抖|点头|比划|愣|歪|盯|数|居然|怎么)/i
  const pivot=/\b(?:turns out|instead|actually|except|that['’]s why|i (?:lied|forgot|realiz\w*)|how (?:did|am|is)|why (?:did|is|am)|only now|this time|bring .{1,32} back|back to|end on|cut back|still|again|after all|all along|but (?:then|now|this))\b|结果|原来|竟然|居然|才发现|怎么|反而|偏偏|刚才|还在|再来|切回|又是|这次/i
  function distribution(beats,words){
    const strong=beats.filter(b=>b.live)
    const regions=['开头','中段','收尾']
    const counts=regions.map((_,i)=>strong.filter(b=>b.zone===i).length)
    const span=strong.length>1?(strong.at(-1).at-strong[0].at)/words:0
    // A single burst straddling a boundary still counts as a single burst.
    const count=words<45?null:Math.min(counts.filter(Boolean).length,span<.24?1:span<.49?2:3)
    const reason=count===null?'短稿不按三段折算。':regions.map((name,i)=>name+' '+counts[i]).join(' · ')+'，有效分布 '+count+'/3。'
    return {count,counts,reason}
  }
  function inspect(source){
    const text=String(source||'').replace(/\r\n?/g,'\n').trim()
    if(text.length>160000)throw Error('单次最多分析 160000 个字符。')
    const host=roles.analyze(text.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean))
    const words=units(host.text)
    if(!words)return {score:null,words,detail:[],note:'没有足够的主讲内容。'}
    const beats=[],seen=new Set()
    let copies=0,offset=0
    for(const {index,text:line} of host.lines){
      for(const m of line.matchAll(/[^.!?。？！\n]+[.!?。？！]*[”」"]?/g)){
        const s=m[0].trim(),size=units(s)
        if(!size || !s)continue
        const at=offset+size/2,zone=Math.min(2,Math.floor(3*at/words))
        offset+=size
        const key=clean(s)
        if(seen.has(key)){copies++;continue}
        seen.add(key)
        const tags=motifs(s)
        const sound=mouth.test(s) && !effects.test(s) && (size<7 || /(?:[.!?,，、…—]|^)\s*[a-z]{0,6}[-,，、!！]|(.)\1{2,}/i.test(s))
        const stress=emphasis.test(s.replace(/\b(?:GTA|LED|API|USB|GPU|CPU|USA|FPS|AI|HUD|URL|JSON)\b/g,''))
        const pop=stress||sound||restart.test(s)||echo.test(s)
        const live=sound||echo.test(s)||/\b(?:so i['’]m like|i['’]m (?:doing|making|sitting here|trying to) .{0,35}\b(?:my mouth|my hands|my fingers|say it)|i go,? like)\b|我.{0,6}(?:比划|嘴里学)/i.test(s)||restart.test(s)||surprise.test(s)||physical.test(s)||
          (stress && (size<=8 || spoken.test(s))) || (size<=6 && spoken.test(s))
        beats.push({s,size,p:index+1,tags,pop,sound,at,zone,live,turn:turn.test(s)})
      }
    }
    const coverage=distribution(beats,words)
    const detail=[]
    function add(id,label,points,reason,example,prior){
      // Keep the four published maxima. A single example can demonstrate a
      // form but cannot prove sustained variation or recurring tempo changes.
      if(coverage.count!==null && points && id!=='return'){
        const ceiling={variety:[8,15,21,25],timing:[6,12,19,25],response:[8,15,21,25]}[id][coverage.count]
        if(points>ceiling){points=ceiling;reason+='。表演集中，按分布折算'}
      }
      detail.push({id,label,points,max:25,reason,paragraph:example?.p||null,
        quote:example?(prior?quote(prior.s)+' … ':'')+quote(example.s):''})
    }
    const forms=[['口头词',b=>filler.test(b.s)],['短复读',b=>echo.test(b.s)],['重启',b=>restart.test(b.s)],['拟声',b=>b.sound]]
    const found=forms.filter(([,test])=>beats.some(test))
    const standout=beats.find(b=>b.sound)||beats.find(b=>echo.test(b.s)||restart.test(b.s))||beats.find(b=>filler.test(b.s))
    add('variety','碎嘴变化',[0,6,13,19,25][found.length],found.map(x=>x[0]).join('、')||'没有明显的口头变化',standout)
    const hit=beats.find(b=>b.pop&&b.live)
    const contrast=beats.find((b,i)=>{
      const prev=beats[i-1]
      if(!prev || !(b.pop&&b.live||prev.pop&&prev.live))return false
      const short=Math.min(b.size,prev.size),long=Math.max(b.size,prev.size)
      return short<=6 && long>=Math.max(8,short*2)
    })
    const settle=hit && beats.slice(beats.indexOf(hit)+1).find(b=>b.size>=6&&!b.pop)
    add('timing','节奏落差',(hit?6:0)+(contrast?12:0)+(settle?7:0),
      [hit&&'突然加重或停顿',contrast&&'相邻长短句切换',settle&&'重新说完整句'].filter(Boolean).join('、')||'语气变化较少',contrast||hit,contrast&&beats[beats.indexOf(contrast)-1])
    const body=beats.find(b=>physical.test(b.s)||embodied.test(b.s)&&(b.live||b.turn))
    const why=beats.find(b=>surprise.test(b.s))
    const reply=host.turns.find(t=>t.reply)
    const reaction=beats.find(b=>b.turn&&(b.live||pivot.test(b.s))&&b!==body&&b!==why&&/\b(?:me|my|i|myself)\b|我/i.test(b.s))
    add('response','临场反应',Math.min(25,(body?11:0)+(why?10:0)+(reply?7:0)+(reaction?6:0)),
      [body&&'把自己演进去',why&&'追问或惊讶',reply&&'回应观众',reaction&&'自我转念'].filter(Boolean).join('、')||'未见明确反应',why||body||reaction||beats.find(b=>reply?.paragraph===b.p))
    // Return to an object after at least one different sentence. Check for
    // a change of attitude or a performance between mention and return.
    const history=new Map()
    let points=0,first,last,topic='',lastPop=-1,changed=false
    for(const [i,b] of beats.entries()){
      for(const t of b.tags){
        if(!history.has(t))history.set(t,i)
        const n=history.get(t)
        if(i-n<2 || Math.min(b.size,beats[n].size)<2)continue
        const bridge=lastPop>n
        // Mere repetition of a noun after an unrelated shout is weak
        // evidence. The returning sentence itself must do some work.
        const payoff=pivot.test(b.s)||surprise.test(b.s)||b.live&&b.turn||t.includes(' ')
        const score=6+(bridge?4:0)+(payoff?10:0)+(payoff&&bridge?5:0)
        if(score>points || score===points && t.length>topic.length){points=score;first=beats[n];last=b;topic=t;changed=payoff}
      }
      if(b.live)lastPop=i
    }
    add('return','前后回扣',points,topic?'隔句重提「'+topic+'」附近的内容'+(changed?'，回来时有转念、呼应或重音':'，只有词面重现'):'未见隔句重提的实词',last,first)
    const spam=copies>=2 && copies>=beats.length || (words>=12 && new Set(host.text.toLowerCase().match(/[a-z0-9’']+|[\u3400-\u9fff]/g)).size/words<.18)
    const raw=detail.reduce((n,d)=>n+d.points,0)
    return {score:spam?Math.min(raw,20):raw,words,detail,coverage,note:coverage.reason+(spam?'重复过密，最多计 20 分。':words<25?'短稿可观察的线索较少。':'')}
  }
  return {inspect}
})()
if(typeof module!=='undefined')module.exports=Entertainment
