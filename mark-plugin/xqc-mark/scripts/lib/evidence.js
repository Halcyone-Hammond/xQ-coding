// Shared, task-neutral surface evidence. No recipe, sample or generation data.
// The semantic and performance rubrics consume these observations separately.
const SpeechEvidence=(()=>{
  const stop=new Set(('a about above across actually after again against all already also always an and another any anymore anything are around ask audience away back because been before behind best better between both brings bro but calls camera can change chat choice clip clips comes coming cool could cut decided detail didnt different does doing done down dude edit either else end enough even event ever every everybody everyone everything exactly experience feel feels film finally fine first footage for found frame from game get getting give goes going gonna good got gotta guess guy guys had has have hear hello help her here hey him his hold how i idea im image important instead into it its just keep keeps kinda know last late left let like listen literally little long look looks lot made make making matter me mean meant might mine more movie much music must my need never new next not nothing now off okay old once one only onto other otherwise ours out over own part person place play player please point pop pretty preview put question ready real really repeated right said same say saying says scene screen second see seems she shot should show since single some somebody something soon sound sounds speak start started still stop suddenly sure take tell that thats the their theirs them then there these they thing things think this those three through time too took top tried try trying turn under understand until us use user very video voice wait wanna want wanted wants was watch way we well went were what whatever when whenever where which while who whole why will with without word words work would yeah yes yet you your').split(/\s+/))
  const noise=/^(?:就是|那个|这个|什么|每次|一次|一点|怎么|一下|想到|这里|那里|然后|镜头|画面|一个|声音|的时候|原来|结果|看到|听到|说的|时候|想要|做个|游戏|电影|观众|玩家|最后|出现|再来|我想|我要|那就|每当|时间|他们|大家|突然|已经|你看|东西|刚才|现在|应该|好像|开始|直接|还是|如果|这样|自己|可以|觉得|所以|之后|之前|不是|没有|知道|这次|那一|一样|因为|刚好|下个|要不|起来|回去|看着|把它|后面|但是|反而|要是|别的|不得|第一|第二|同时|只要|不要|为什么|它的|刚刚|我们|弹幕|才会|出来|回来)$/
  function root(t){
    if(/(?:ies)$/.test(t)&&t.length>4)return t.slice(0,-3)+'y'
    if(/(?:ches|shes|sses|xes|ses)$/.test(t))return t.slice(0,-2)
    if(t.length>4 && /(?:ing|ed)$/.test(t) && !/(?:thing|speed|seed|ceed|need|feed|red|wing|ring|string|king|signing|spring)$/.test(t))
      return t.replace(/(?:ing|ed)$/,'').replace(/([bdfgklmnprt])\1$/,'$1')
    if(t.length>=4 && /[^sui]s$/.test(t) && !/(?:ens|ous|ess|ics|as|ous)$/.test(t))return t.slice(0,-1)
    return t
  }
  function tags(text){
    const set=new Set()
    const s=text.toLowerCase().replace(/['’](?:m|re|ve|ll|d|t|s)\b/g,'')
    for(const token of s.match(/[a-z]{3,}|[\u3400-\u9fff]{2,}/gu)||[]){
      if(/^[a-z]/.test(token)){
        const key=root(token)
        if(key.length>=3 && !stop.has(token) && !stop.has(key))set.add(key)
      }else{
        for(let i=0;i<token.length-1;i++){
          const word=token.slice(i,i+2)
          if(!noise.test(word)&&!/[这那的了着你我他它也都在是有要跟把给一就才又再还被向当别让对会]/.test(word))set.add(word)
        }
      }
    }
    return set
  }
  const weakLink=/^(?:move?|move[sd]?|push|pull|drop|hold|bring|touch|step|try|start|play|open|close|clos|miss|change|chang|walk|run|hide|come|say|jump|make|leave|switch|cut|turn|post|click|press|replay|stop|stand|follow|add|put|hit|remove|remov|appear|throw|slide|follow|fall|move|play|keep|need|之前|回到|这样|转身|看到|起来|掉下|放下|发现|打开|发出|关上|出来|掉进|变成|响起|加上|然后|拿起|按下|变亮|转动|亮起)$/
  function shared(a,b){
    if(a&&b)for(const k of a.tags)if(b.tags.has(k)&&!weakLink.test(k))return k
    return ''
  }
  const active=/\b(?:grab|catch|pick|place|put|pull|punch|cover|clear|hold|mov[e]?|block|reach|land|spill|lift|hide|miss|drag|fly|copy|fall|push|flip|roll|swing|bounce|pass|bump|wave|fail|drop|rise|hit|wrap|break|snap|jump|spin|crack|collapse|hop|shake|jerk|turn|close|open|slide|press|tap|swip[e]?|touch|strike|lean|play|switch|click|run|bend|tilt|clap|step|move|walk|throw|stick|blur|ring|pan|zoom|wake|skip|blink|flash|raise|slip|fire|release|brush|fold|tear|eat|bite|kick|freeze|crash|crumble|fade|start|stop|repeat|stutter|fill|empty|leak|charge|swap|vanish|sway|dodge|flex|lose|appear|return|scan|float|glow|melt)(?:s|es|ed|ing)?\b|(?:拿|碰|捡|跳|掀|弹起|被挡|拉开|打开|遮|捂|掉|落|盖|松开|发亮|退回|离开|按下|冲|打翻|挤|撞|抬起|拉|推|甩|挥|转身|拍手|旋转|颤|闪|蹦|飞|划过|擦|滚|扔|刹|吃|碎|切到|走|跑|倒下|晃|缩小|伸手|折|掰|裂开)/i
  const sonic=/\b(?:crunch|rustl[e]?|crack|slam|clang|bang|thud|buzz|squeak|swish|scrape|splash|whirr?|snap|clap|whistle|whisper|beep|tick|pop|hum|click|chime|clink|rumble|thump|ring|hiss|chatter|drip|snore|loud|silent|booming|screech|thunder|rattle|clatter|bell|sizzle|smack|bark|shriek|bump|chord|footstep|echo|beat)(?:s|es|ed|ing)?\b|响|咔|啪|声|嘭|砰|叮|哐|嚓|鼓点|咚|刺耳|回音|轰|沙沙|哗|安静/i
  const outcome=/\b(?:turns? (?:to|into|from)|becomes?|gets? (?:too |all |so )?(?:small\w*|huge|big\w*|hot\w*|cold\w*|closer|loud\w*|fast\w*|slow\w*|bright\w*|dark\w*)|go(?:es)? (?:from|out|up|down|left|right|quiet|silent|black|dark|flat|red|green|white|off|blank|wrong|back)|comes? (?:back|out|off|on)|shows? up|disappears?|hides?|blurs?|clears?|reveal\w*|blocks?|covers?|bounces?|miss(?:es)?|changes?|lands?|jerks?|doubles?|dries|distorts?|fades?|splits?|shatter\w*|breaks?|fails?|ends? up|stops?|starts?|falls?|goes? away|lights? up|gets? stuck|turns? out|keeps? \w+ing|(?:i|we|it|you|they)['’](?:m|re|s) (?:already |suddenly |now )?(?:in|on|at|somewhere|back|out)|(?:can|cannot|can['’]t|couldn['’]t) (?:see|hear|tell|find|reach|move|read|feel|open|stop)|runs? out|(?:cut|switch|jump|swap|fade|turn) (?:to|into|back|off)|leaves?|wins?|loses?|drains?|empties|fills?|vanishes|unlocks?|hangs?|rings?|squeaks?|cracks?)\b|变成|变得|看不|听不|撞|变亮|掉|散开|露出|冒出|翻倍|只剩|发现|一下子|原来|没了|消失|响起|退回|亮起|恢复|熄灭|打开|跳到|换成|切回|切到|变暗|突然|没想到|这才|全都|停住|弹回|碎了|停下|关上/i
  const payoff=/\b(?:turns? out|(?:i|we|you|they) (?:actually |just |finally )?(?:realiz\w*|changed (?:my|our) mind|was wrong|lied|meant|forgot)|after all|only to|this time (?:i|it|we)|but (?:now|then) (?:i|we)|(?:instead|except) (?:i|we)|(?:and |so |but )?now (?:i|we) (?:want|need|have to|can['’]t|don['’]t)|(?:i|we) (?:want|need|get|have)(?: .{1,32})? (?:back|instead)|(?:see|turns out|look|so)[, ]+i (?:didn['’]t|wasn['’]t|don['’]t|never|still|actually|did|won)|(?:i|we) (?:win|won|lose|lost|was right|was wrong|give up)|that (?:counts|was intentional)|(?:put|bring|give|take) .{1,32} back)\b|才发现|才知道|原来|居然|明明|结果|这回|反而|改主意|又想|我输了|我赢了|算我|现在却|那我就|我偏要|没想到|这次|我还得|我又要|还给我|偏偏|结果却/i
  const reversal=/\b(?:(?:out|off|away|remove|lose|stop|throw|cut|hide|erase|don['’]t|no more|never|without|avoid|get rid of|skip|exclude|kill|hate|turned off)\b.{0,100}\b(?:back|now i|instead|keep|put|use|on purpose|include|want|need|leave in|save|show|love)|(?:keep|bring|turn on|use|include|save)\b.{0,90}\b(?:instead|throw|remove|discard|don['’]t|away))\b|(?:去掉|去除|关掉|关上|藏|挡|剪掉|扔|不要|拿掉|删|取消|停下|不想|拒绝).{0,40}(?:留|要|放回|需要|打开|还|改成|留下|恢复|用|再来)/i
  const pivot=/\b(?:wait|hold on|on second thought|scratch that|rather|no[,!—]|now i|instead|actually|turns out|what if|but now|change of plan|i lied)\b|等等|等下|不对|要不|那就|原来|这样的话|结果|换个|还不如|改成|才发现|别|我改主意了/i
  function revises(s){
    return payoff.test(s)||reversal.test(s)&&pivot.test(s)
  }
  return {tags,shared,active,sonic,outcome,payoff,reversal,pivot,revises}
})()
if(typeof module!=='undefined')module.exports=SpeechEvidence
