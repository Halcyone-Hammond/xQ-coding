// Shared English caption statistics. The full generator and xQc-Mark use the same definitions.
const XqcMetrics=(()=>{
  const words=text=>text.toLowerCase().replaceAll('’',"'").match(/[a-z0-9]+(?:'[a-z]+)*/g)||[]
  const filler=/\b(?:okay|ok|alright|well|look|listen|wait|hold on|like|actually|literally|dude|bro|brother|man|yo|chat|right|uh+|um+|i mean|you know|you understand|i feel like|oh|yeah|my god)\b/gi
  // Repeated word mass: longest repeated 2-5 word sequence with at most 6
  // intervening tokens, or an immediate single-word repeat. Count each echo once.
  function echoes(tokens) {
    let repeated=0, singles=0, phrases=0
    for(let i=1;i<tokens.length;) {
      let n=0
      for(let len=Math.min(5,i,tokens.length-i);len>0 && !n;len--){
        for(let j=i-len;j>=Math.max(0,i-len-(len>1?6:0));j--){
          if(tokens.slice(j,j+len).every((t,k)=>tokens[i+k]===t)){n=len;break}
        }
      }
      if(n===1)singles++
      if(n>1)phrases++
      repeated+=n
      i+=n||1
    }
    return {repeated,singles,phrases}
  }
  function adjacent(tokens){
    let mass=0
    for(let i=0;i<tokens.length;i++){
      for(let n=1;n<=8 && i+2*n<=tokens.length;n++){
        const same=()=>tokens.slice(i,i+n).every((word,k)=>tokens[i+n+k]===word)
        if(!same())continue
        do{mass+=n;i+=n}while(same())
        i+=n-1
        break
      }
    }
    return mass
  }
  // Full cadence stays comparable to the published stream and course.
  const classicLinks=/\b(?:and|also|because|but|so|then|now)\b/gi
  const spokenLinks=/\b(?:and|also|because|but|so|then|now|or|yet|if|when|whenever|while|before|after|until|unless|since|though|although|once|otherwise|whereas|as soon as)\b/gi
  function profile(texts,links=classicLinks){
    const lengths=re=>texts.flatMap(s=>s.split(re).map(t=>words(t).length).filter(Boolean))
    function hist(ns,edges){
      const counts=[...edges,Infinity].map(()=>0)
      for(const n of ns)counts[edges.filter(k=>n>k).length]++
      return counts.map(n=>n/ns.length)
    }
    const beats=lengths(/[,;:.?!…—\n]+/), sentences=lengths(/[.?!…\n]+/)
    const wc=texts.reduce((s,t)=>s+words(t).length,0)
    const count=re=>texts.reduce((n,t)=>n+(t.match(re)||[]).length,0)
    const reps=texts.map(t=>echoes(words(t)))
    const freq=key=>100*reps.reduce((s,x)=>s+x[key],0)/wc
    return {samples:texts.length,words:wc,meanBeat:wc/beats.length,meanSentence:wc/sentences.length,
      shortEcho:freq('singles'),phraseEcho:freq('phrases'),
      metrics:{
        beat:hist(beats,[3,7,13]),
        sentence:hist(sentences,[5,12,22]),
        fillers:100*count(filler)/wc,
        repetition:freq('repeated'),
        adjacent:100*texts.reduce((n,t)=>n+adjacent(words(t)),0)/wc,
        links:100*count(links)/wc,
        questions:100*count(/\?+/g)/sentences.length
      }}
  }
  function similarity(a,b){
    const parts={}
    for(const [key,x] of Object.entries(a.metrics)){
      const y=b.metrics[key]
      // Histogram intersection for lengths. Symmetric ratio (Bray–Curtis
      // similarity) for rates. Equal weights; never round before comparing.
      parts[key]=100*(Array.isArray(x)?x.reduce((v,n,i)=>v+Math.min(n,y[i]),0):
        x+y?2*Math.min(x,y)/(x+y):1)
    }
    return {parts,score:Object.values(parts).reduce((a,b)=>a+b,0)/Object.keys(parts).length}
  }
  const dailyProfile=texts=>profile(texts,spokenLinks)
  return {words,echoes,adjacent,profile,dailyProfile,similarity}
})()
if(typeof module!=='undefined')module.exports=XqcMetrics
