// Reads a local checkout of ctlst/xqc-vibe-coding/Transcripts. No model, network or transcript copies needed at runtime.
const editIds=['tYfRXRhD23I','atwowo-Nebg','fPypzNCJI0Y']
const revision='e8b46743a039cdc2ef66779f57bfb5688d953642'
const patterns={
  iWantYou:/\bi want you to\b/i,
  reset:/\b(?:okay|ok|all right|alright|hold on|wait)\b/i,
  check:/\b(?:right|you know what i mean|you know|does that make sense|you see)\b/i,
  like:/\b(?:it['’]s like|(?:a |little |kind of |bit )like|more like|sort of like|similar to|almost like)\b/i,
  echo:/\b([a-z]+(?: [a-z]+){0,3})[ ,.?!—-]+\1\b/i,
  stutter:/\b(i|a|the|it|that|to|and|like|in|of|you|so|this|is|for|with|but|there)\b[ ,.?!—-]+\1\b/i,
  group:/\b([a-z]+(?: [a-z]+){1,3})[ ,.?!—-]+\1\b/i,
  dismiss:/\b(?:just|only|don['’]t|not|instead)\b/i,
  detail:/\b(?:a little|a bit|sort of|kind of|more of|barely|almost)\b/i,
  chain:/\bi want\b.*\bi want\b/i,
  heat:/\b(?:swarm\w*|zerg\w*|cooking|cook|mega|rage)\b/i,
  whatif:/\bwhat if\b/i,
  requestArms:/\bi want you to\b.*\bi want (?:you to|to|the|this|a)\b/i,
  askEnding:/\bright\?/i,
  small:/\ba (?:nice |very )?little(?: bit)?\b/i,
  okayNow:/\b(?:okay|ok|all right|alright)[, ]+now\b/i,
  manual:/\b(?:if|when|once|as soon as|whenever|while)\b/i,
  prioritize:/\b(?:start (?:with|by|working)|focus on|work on|for now|for right now|first|one thing|instead of|as of (?:now|right now)|only)\b/i,
  pronouns:/\b(?:here|over there|over here|right there|right now|this one|that one|this part|this thing|that thing)\b/i,
  x2like:/\blike\b.*\blike\b/i,
  repair:/\b(?:actually|hold on|i mean|sorry|wait|rather|instead|no,? no|nevermind)\b/i,
  causal:/\b(?:so (?:i|you|it|we|that|the)|that way|because|in order to)\b/i,
  noises:/\b(?:boom|bam|pum|puk|bap|boom boom|bing|ding|damn)\b/i,
  clause:/\b(?:so|and|but|now)[, ]+i want\b/i,
  called:/\b(?:what (?:is that|do you) call|whatever|called|how (?:do|can) (?:i|you) (?:call|say)|what['’]s (?:it|that) called)\b/i,
  hedge:/\b(?:uh|um|er|ah|eh)\b/i
}
function count(rows){
  const out={n:rows.length}
  for(const [key,re] of Object.entries(patterns))out[key]=rows.filter(line=>re.test(line)).length
  return out
}
function edits(text){
  const rows=text.split('\n').filter(line=>/^\[\d\d:\d\d:\d\d\]/.test(line))
  const selected=rows.filter(line=>/\bi (?:want|need|would like) (?:you to|a|the|this|it|to)\b/i.test(line))
  return {all:count(rows),requests:count(selected)}
}
// Dec 16 uses much shorter, overlapping YouTube caption cues.
// Group each "I want you to" anchor with up to 4 subsequent cues,
// cut at a speaker marker, a >8s gap, or the next anchor. No re-use.
function mirror(text){
  const time=t=>t.split(':').reduce((v,n)=>60*v+Number(n),0)
  const rows=text.split('\n').flatMap(line=>{
    const m=/^\x60(\d\d:\d\d:\d\d\.\d+)–[\d:.]+\x60 (.+)/.exec(line)
    return m?[{t:time(m[1]),line:m[2].replaceAll('\\>','>')}]:[]
  })
  const groups=[]
  for(const [i,row] of rows.entries()){
    const match=patterns.iWantYou.exec(row.line)
    if(!match)continue
    const pieces=[row.line.slice(match.index)]
    for(let j=i+1;j<Math.min(i+5,rows.length);j++){
      if(rows[j].t-rows[j-1].t>8 || patterns.iWantYou.test(rows[j].line))break
      pieces.push(rows[j].line)
    }
    groups.push(pieces.join(' ').split('>>')[0].trim())
  }
  return {cues:rows.length,windows:count(groups)}
}
function study(roblox,full){
  return {repository:'https://github.com/ctlst/xqc-vibe-coding',revision,editIds,mirrorId:'2960869986',
    note:'Machine caption units, not speaker-verified utterances. Samples may overlap. Do not pool the groups or treat counts as target probabilities.',
    edits:edits(roblox),mirror:mirror(full)}
}
if(require.main===module){
  const dir=process.argv[2]
  if(!dir)throw Error('Supply the Transcripts folder as the first argument')
  const read=id=>require('node:fs').readFileSync(require('node:path').join(dir,id+'.md'),'utf8')
  console.log(JSON.stringify(study(editIds.map(read).join('\n'),read('2960869986')),null,2))
}
module.exports={edits,mirror,study}
