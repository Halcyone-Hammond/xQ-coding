// Original bilingual takes, selected from the host's own clause.
// ~ is a verified local fragment. No quoted prompts or role instructions.
const SpokenAsides=(()=>{
  const moves={
    measure:[
      ['When I say ~, I’m doing this with my fingers. You can’t see my fingers. Okay.','我说“~”的时候，手指在这儿比。哦，你看不见我的手。行。'],
      ['~. Like, this much. Dude, I’m showing my monitor how much.','~。就这么多。哥们，我在给显示器比大小。'],
      ['I said “~” and my hands are getting further apart as I’m talking.','我刚说了句“~”，怎么讲着讲着两只手越比越远了。'],
      ['~ by how much? I’m trying to show you. Hold on.','你问我~多少？等会，我在比划。'],
      ['I’m going like this. This. That’s what I mean by ~.','我的手是这么比的。这样。懂了吧？我说的~。'],
      ['~. I’m looking at my hand like it’s got numbers on it.','~。我还低头看了眼手，跟上面印了刻度似的。']
    ],
    sound:[
      ['I’m doing the ~ with my mouth and talking over it at the same time.','我嘴里学着~，还非得同时讲话。'],
      ['The ~. You heard it? No, you heard me saying “~.” Hold on.','~。听见没？哦，你听见的是我说“~”。等一下。'],
      ['It’s the little ~ at the end. I keep waiting for it.','就最后那点~，我每次都竖着耳朵等它。'],
      ['I wanna go, shh, listen to the ~. And I’m the one still talking.','我还想说，嘘，听那个~。结果就我一个人还在讲。'],
      ['Dude, how do I type a ~? I can do it. I can’t spell it.','哥们，~这玩意儿怎么打字？我会学，我不会拼啊。'],
      ['There. I just did the ~ again. Did my mic even pick that up?','听，我刚又学了一次~。麦收进去了吗？']
    ],
    replay:[
      ['Wait. Did I just do it again?','等会儿，我是不是又来了一遍？'],
      ['Okay, again. I’m looking at a different part this time.','好，再来。我这回盯的是另一个地方。'],
      ['See, the first time I’m just looking. Now I’m looking FOR it.','第一遍我就随便看看。现在我是专门在找它。'],
      ['I’m already going, one more. I haven’t even finished explaining the first one.','我都喊上再来一次了，头一次还没给你讲完。'],
      ['And now I wanna catch the exact bit I missed.','然后我就想抓到刚才漏看的那一下。'],
      ['Was it like that the first time? That’s gonna bother me all day.','头一遍也是这样吗？完了，这事我能惦记一整天。']
    ],
    timing:[
      ['Right there. Wait, I said “there” too late.','就是这儿。等下，我“这儿”喊晚了。'],
      ['I’m trying to say “now” at the right time. Now. Okay, I missed it.','我想掐准那个点喊“现在”。现在。行，错过了。'],
      ['You know the bit I mean? I always breathe in right there.','你知道我说哪儿吧？我到这儿正好就会吸一口气。'],
      ['I’m counting it in my head. I lose count when I talk.','我在心里数呢。一张嘴就数乱了。'],
      ['Wait. I’m trying to do both parts at the same time.','等下，我想一边比划前面一边比划后面。'],
      ['I can hit it with my hand. As soon as I say it I’m late.','手敲一下我能卡准，一说出来我就慢了。']
    ],
    comparison:[
      ['You know what I mean by “like”, right? I’m trying to get the feeling across.','你懂我这个“像”吧？我想跟你说那种感觉。'],
      ['That’s the closest thing I can think of. There’s a word for it.','差不多就那个意思。有个词儿，叫什么来着。'],
      ['Is that even a good example? Okay, you see what I’m trying to say.','我这例子举得行吗？行，你懂我在说什么了。'],
      ['Wait, I had a better example. It’s gone. Okay.','等一下，我刚有个更好的例子。没了。好。'],
      ['Like, like— dude, I can literally see it.','我怎么一直在说“像”。我脑子里都看得清清楚楚。'],
      ['You get the picture? I’m trying to find the actual word for it.','能想象出来吗？我在找那个准确的词。']
    ],
    action:[
      ['I ~. Right? I’m doing it as I’m telling you.','所以我~。对吧？我跟你讲的时候手就在做了。'],
      ['Why did I just do that in real life?','我怎么现实里也跟着做了一遍？'],
      ['I ~. Even saying it, my hand goes like this.','我~。我光说出来，手就这么动了。'],
      ['Hold on. I need my other hand to explain this.','等会，我得把另一只手也腾出来才能给你比划。'],
      ['I ~. You see what I did there? That’s the whole thing.','我~。你看我刚做了什么？关键就是那一下。'],
      ['I’m doing the motion right now. I look so stupid.','我现在就在做这个动作。我看起来好蠢啊。']
    ],
    precision:[
      ['You get what I’m saying? Okay. Lemme back up a little bit.','你懂我在说什么吧？行，我往回倒一点。'],
      ['Why am I saying it like that? It’s very, very simple.','我怎么说得这么绕？这事特、特别简单。'],
      ['Okay, I’m losing you. I’m losing myself a little bit.','好，你快跟丢了。我自己都有点跟丢了。'],
      ['I’m like, uh, how specific do I gotta be here?','我就在想，呃，这儿我得说到多细啊？'],
      ['Does that make sense? In my head it makes perfect sense.','说得通吗？我脑子里可太说得通了。'],
      ['I want you to— hold on. Let me finish this part.','我想让你——等会。我先把这段说完。']
    ],
    refine:[
      ['And when I say “~”, right, I mean that specific part.','我说“~”，对吧，说的就是刚才那个地方。'],
      ['The ~. Okay. I should’ve started with the ~.','~。好。我早该从~开始讲的。'],
      ['How long did it take me to get to the ~? That’s what I was trying to say.','我绕了多久才绕到~？我一直想说的就是它。'],
      ['I’m pointing at the ~. I know you can’t see me. I’m still pointing.','我正指着~呢。我知道你看不见我。我还在指。'],
      ['See, I keep going back to the ~. There’s a reason.','你看，我老是绕回~。有原因的。'],
      ['Okay, the ~. Bear with me. I’m getting somewhere with this.','好，~。先等我说完，我快讲到点子上了。']
    ]
  }
  // Strong cues outrank generic repetitions. Use only a *completed*
  // thought, leaving scope, direct quotes, Chat and the sign-off alone.
  function collect(lines,en) {
    const jobs=[]
    for(let i=1;i<lines.length-1;i++){
      const s=lines[i]
      if(!s || !/[.。!！?？]$/.test(s) || /["“”「」,，]$|[—\d@<>]|https?:|\b(?:not|no|never|don't|don’t|only|always|avoid|must|exactly|instead|without|one|two|three|four|five|six|seven|eight|nine|ten)\b|不要|不能|禁止|只用|别动|只许|必须|不准|绝对/i.test(s))continue
      const add=(key,word='')=>jobs.push({i,key,word})
      const size=en?s.match(/\b(thicker|thinner|bigger|smaller|narrower|wider|taller|shorter|larger|longer)\b/i):s.match(/(?:再|更)?(?:厚|薄|大|小|窄|宽|高|短|长)一点/)
      if(size)add('measure',size[0].toLowerCase())
      const sound=en?s.match(/\b(?:the|a|an|little|tiny|soft|quiet|faint|weird|subtle) (echo|whoosh|squeak|ding|hum|buzz|beep|rattle|thud|thump|click|whistle|hiss|squeal|tick)\b/i):s.match(/回音|回声|嗡嗡声|滴答声|咔哒声|吱呀声|摩擦声|铃声/)
      if(sound && !/silent|muted|silence|静音|无声/i.test(s))add('sound',en?sound[1].toLowerCase():sound[0])
      if(/\b(?:again|twice|a second time|rewind|replay|another look|second time|play (?:it|that) back|cut back|loop (?:it|that)|rewinding)\b|又来|再来|再看|重播|倒回|第二遍/i.test(s))add('replay')
      if(/\b(?:as soon as|the (?:second|moment|instant)|right (?:as|when|before|after)|just (?:as|when|before|after)|exactly when|at the same time)\b|一瞬间|那一刻|正好在|与此同时|那一秒/i.test(s))add('timing')
      if(/\b(?:almost like|feels? like|looks? like|sounds? like|sort of like|kind of like)\b|有点像|就好像|好比|感觉像/i.test(s))add('comparison')
      if(/\b(?:at least|at most|more of a|a little bit|kind of a|you could say)\b|起码|至少|怎么说呢|有那么一点/i.test(s))add('precision')
      const action=en?s.match(/\bI ((?:turn|grab|lift|shake|pull|push|press|hold|move|raise|lower|open|close|tap|flip|slide|drop|touch|drag|tilt|spin|kick|catch|wipe|reach for|pick up|squeeze|swing) (?:the|my|a|that|this) [a-z]{3,14})(?=[.,!]| (?:and|but|then|while|so|until|to|as|when)\b)/):
        s.match(/我((?:按下|摸到|抬起|拿起|推开|拉开|转动|松开|打开|关上|滑动)[\u3400-\u9fff]{1,5})(?=[，。！])/)
      if(action)add('action',action[1])
      const name=en?s.match(/\b(?:the|my|a|that) (handle|switch|door|wheel|brake|button|window|frame|light|shadow|camera|screen|cursor|chair|lamp|mirror|drum|coin|lens|sign|lever|hinge|knob|pedal|bell|dot|clock)\b/i):
        s.match(/把手|杯把|开关|门把手|车轮|刹车|按钮|窗户|影子|镜头|屏幕|光标|椅子|台灯|镜子|硬币|踏板|指针/)
      if(name){
        const noun=en?name[1].toLowerCase():name[0]
        if(lines.some((l,j)=>j!==i && (en?l.toLowerCase().split(/\W+/).includes(noun):l.includes(noun))))add('refine',noun)
      }
    }
    return jobs
  }
  function choose(lines,en,variation,random){
    const jobs=collect(lines,en)
    if(!jobs.length)return
    const index=Math.floor(random('job')*jobs.length)+variation
    const {key,i,word}=jobs[index%jobs.length]
    const choices=moves[key]
    const at=(Math.floor(random(key)*choices.length)+Math.floor(index/jobs.length))%choices.length
    let after=choices[at][en?0:1].replaceAll('~',word)
    if(en && key==='sound' && /^[aeiou]/.test(word))after=after.replace('type a '+word,'type an '+word)
    if(en)after=after[0].toUpperCase()+after.slice(1)
    return {i,type:'spoken-'+key,after}
  }
  return {moves,collect,choose}
})()
if(typeof module!=='undefined')module.exports=SpokenAsides
