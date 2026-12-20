// U is a fit to the requested register, not a count of uncommon nouns.
// Compare unrequested specialist language, explanatory cues and testable
// claims in the speaker's own sentences. Never use audience quotations.
const SpeechRegister=(()=>{
  const obs=typeof SpeechEvidence==='undefined'?require('./evidence'):SpeechEvidence
  const categories=[
    ['影像技术','craft',/\b(?:cinematograph\w*|colou?r grad(?:e|ing)|lens flare|rack focus|depth of field|wide[- ]angle(?: lenses?)?|focal length|aperture|anamorphic|bokeh|chromatic aberration|distortion|overexpos\w*|shutter (?:angle|speed)|motion compensation|mise.en.sc.ne|dolly zoom|chiaroscuro|exposure compensation|tracking shot|handheld shot|sharp close.up|match cut|focus pull|zoom ring|white balance|iso \d+|parallax|focal plane)\b|调色曲线|色彩分级|拉焦|光圈值|焦距|焦段|焦平面|曝光补偿|畸变|广角镜头|变焦环|景深|手持长镜头|声画对位/gi],
    ['音频技术','craft',/\b(?:soundscape|diegetic|frequenc(?:y|ies)|acoustic\w*|high[- ]pass|low[- ]pass|timbre|sidechain\w*|loudness normali[sz]ation|compressor|reverb(?:eration)?|equaliz\w+|harmonics?|(?:audio|auditory|spectral) masking|(?:milli|kilo)?hertz|decibels?|[0-9.]+\s*(?:khz|hz|db|lufs))\b|混响|声场|音频压缩|频率|声学|侧链|低通|高通|频段|泛音|掩蔽效应|分贝|赫兹/gi],
    ['技术术语','technical',/\b(?:api|cpu|gpu|fps|latency|pipeline|shader|rendering|reproducible|regression|benchmark|threshold|parameter|websocket|buffer|millisecond|payload|cache|endpoint|database|architecture|idempotenc\w*|throughput|quaternion|interpolation|mutex|schema|asymptotic|anisotrop\w*|photometr\w*|spectr(?:al|um)|deconvolution|fourier|stochastic|viscosity|entropy|kinetic|inertial|thermodynamic|oscillation|turbulence|probabilistic|aerodynamic|chromaticity|displacement|refractive|resonance)s?\b|帧率|延迟|渲染|缓存|阈值|回归测试|接口|参数|数据库|架构|归一化|幂等|吞吐|插值|光谱|傅里叶|共振|热力学|折射率|空气动力/gi],
    ['抽象阐释','literary',/\b(?:dream state|metaphor\w*|juxtapos\w*|symboli[sz]\w*|poignant|transcenden\w*|liminal|ephemeral|melanchol\w*|essence|ethereal|atmospheric|visual poetry|a sense of|the feeling i wanted|(?:convey|evoke|capture|embody|reflect|represent|mirror)s? (?:a |the )?(?:feeling|spirit|soul|mood)|(?:showing|conveying|capturing|illustrating) how (?:the |a )?\w+ feels)\b|梦境感|隐喻|象征着|营造出|传达出|诗意的|灵魂深处|展现出|隐喻着|叙事视角|超现实主义|朦胧意境|喻示|象征意义/gi]
  ]
  const styles={technical:/\b(?:expert|engineering|scientific|technical|jargon|specialist|professional|profiling|diagnostic)\b|术语|专业|工程|技术|科学|行话/i,
    craft:/\b(?:cinematic|cinematograph\w*|professional|technical|sound design|studio mix|engineer\w*)\b|电影感|专业|摄影术语|技术|声音设计|混音/i,
    literary:/\b(?:poem|poetic|poetry|cinematic|artsy|arthouse|lyrical|metaphor|symbolic|dreamlike|atmospheric|literary)\b|文艺|诗意|诗歌|写诗|电影感|氛围感|隐喻|意境|抒情/i}
  const prove=/\b(?:measur\w*|test|compare|prove|verify|check|confirm|difference|tradeoff|assert|validate|record the|count the|pass(?:es)? if)\b|验证|测量|比较|对照|确认|区别|取舍|测试|检查|记录/
  const why=/\b(?:because|if|unless|otherwise|when|whenever|once|means|forces?|leads? to|so that|so (?:it|we|i|you)|to (?:stop|let|prevent|make|avoid|hide)|until|causes?|by \w+ing)\b|所以|为了|因为|当|一旦|每次|就会|这样|如果|否则|导致|才会|一.{1,12}就/
  const doIt=/\b(?:keep|turn|make|tap|drop|walk|cut|edit|press|push|pull|try|move|use|hold|wait|let|save|change|set|switch|hide|compare|open|close|tap|fade|restart|replay|drag|fix|run|lock|call|trigger|reduce|avoid|stop|step|look at|watch|skip|leave|put|add)\b|按|动|拿|换|切|放|留|跑|使用|显示|跳|安装|打开|切换|点击|关|修复|剪|调/i
  function assess({level,host,orders,source}){
    if(!level)return {ratio:null,evidence:'未指定 U，跳过口吻匹配。',tip:''}
    const brief=source.toLowerCase()
    const plain=/\b(?:no jargon|plain language|no technical|simple words|no poetic|avoid jargon)\b|别用术语|不许用术语|不要术语|别文艺|说人话/.test(brief)
    const spoken=host.toLowerCase()
    const sentences=spoken.split(/[.?!。！？\n]+/).map(x=>x.trim()).filter(Boolean)
    const concrete=s=>{
      const action=s.replace(/^(?:i (?:want to|wanna|need to) |please )?(?:make|build|create) (?:a|an|me a) |^(?:我想|我要|我想要)(?:做|写|拍)(?:一个|一部|个)?/,'')
      return doIt.test(action)||obs.active.test(action)||obs.outcome.test(action)
    }
    const practical=sentences.filter(s=>concrete(s)&&obs.tags(s).size)
    const applied=practical.find(s=>why.test(s)&&s.length>=10)
    const cause=practical.find(s=>why.test(s)&&obs.tags(s).size>=2&&(obs.outcome.test(s)||obs.active.test(s)))
    const checks=sentences.find(s=>prove.test(s) && (/\d|before|after|against|versus|whether|twice|baseline|again|两次|前后|对照|是否|阈值/.test(s)||obs.tags(s).size>=3))
    const bounded=practical.find(s=>/\b(?:at most|at least|under \d|above \d|below \d|fewer than|instead of|trade.?off|without|rather than|otherwise|versus|within|\d+\s*(?:ms|fps|seconds?|%|hz))|以[上下内]|不超过|比.{1,10}更|代价|同时保证|至少|否则|毫秒/.test(s))
    const hits=new Map(),provided=new Set()
    // Token boundaries matter for abbreviations, e.g. API inside "rapid".
    const mentioned=new Set(categories.flatMap(([, ,re])=>Array.from(brief.matchAll(re),m=>m[0])))
    function scan(text,delegated){
      for(const [category,kind,pattern] of categories){
        for(const m of text.toLowerCase().matchAll(pattern)){
          const term=m[0]
          if(hits.has(term))continue
          const licensed=mentioned.has(term)||!plain&&styles[kind].test(brief)
          if(licensed){provided.add(term);continue}
          const context=text.slice(Math.max(0,m.index-42),m.index+term.length+64).toLowerCase()
          const explained=/\b(?:which means|that means|basically|in plain|in other words|meaning|what i mean is)\b|也就是|意思是|说白了|简单说/.test(context)
          hits.set(term,{term,category,cost:(delegated?.6:1)*(explained?.4:1)})
        }
      }
    }
    scan(spoken,false)
    // A directive to a specialist can carry some register evidence. It
    // cannot supply the substantive action, explanation or verification.
    scan(orders,true)
    const tokens=[...hits.values()],amount=tokens.reduce((v,h)=>v+h.cost,0)
    const clusters=new Set(tokens.map(h=>h.category)).size
    // Low levels tolerate familiar or explained words. Penalize a cluster
    // of unasked-for precision, never a single ordinary noun in isolation.
    const limit=level<4?.5:level<=5?1:level<=7?2:Infinity
    const penalty=Math.round(Math.min(60,Math.max(0,amount-limit)*(level<4?20:level<=5?12:6)+(amount>limit?Math.max(0,clusters-1)*4:0)))
    const base=level<=3?100:level<=5?55+20*Number(!!practical.length)+25*Number(!!applied):
      level<=7?40+20*Number(!!practical.length)+25*Number(!!cause)+15*Number(!!(checks||bounded)):
      20+15*Number(!!practical.length)+25*Number(!!cause)+20*Number(!!checks)+20*Number(!!bounded)
    const note=['U'+level,practical.length?'有具体行动':'行动不明确',applied?'同句交代条件或目的':'未见行动和条件配合',
      level>=6&&checks&&'有检验',level>=6&&bounded&&'有边界或对照',
      provided.size&&'按简报豁免 '+provided.size+' 项',
      hits.size&&'额外用语 '+tokens.slice(0,7).map(h=>h.term).join('、'),penalty&&'口吻偏差 −'+penalty].filter(Boolean).join(' · ')
    return {ratio:Math.max(0,base-penalty)/100,evidence:note,tip:penalty?'保留必需术语，用日常动作解释新概念。':'把做法、原因和可验证的差别连起来。'}
  }
  return {assess}
})()
if(typeof module!=='undefined')module.exports=SpeechRegister
