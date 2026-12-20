// Infer mobilization from visible text, without loading any line bank.
const DispatchReading=(()=>{
  const delegate=/\b(?:(?:(?:one|each|a|two|three|those|both|another|other|every|entire|whole|first|second|extra|fresh|new|same|more|your|the) (?:\w+ ){0,2}(?:teams?|squads?|crews?|units?|groups?|departments?|editors?|hands|people|guys|agents?|pairs?)) (?:on|to|for|just|gets?|handles?|takes?|does|doing|working|covers?|in|over|with|free|back|of|try|owns?|that|is|goes|finds?)|(?:pull|put|throw|bring|call|send|add|grab|get|give me|split|assign|double|move|have|round up|keep|set|need|want|hand|let|hire|moving|putting) (?:(?!for |while |while$|when |if |because |until |after |before |where )[\w’'-]+ ){0,5}(?:teams?|squads?|crews?|units?|groups?|departments?|guys|hands|people|editors?|agents?|somebody|everybody|everyone)|(?:you guys|everybody|everyone|(?:sound|picture|audio|video|music|camera|design|editing|lighting|art|story|graphics|team|crew|group|unit|editors?|animators?|designers?|writers?|engineers?)(?: (?:crew|team|[abc]|one|two|three))?)[,:]?\s+(?:pair up|team up|split up|take|cover|handle|grab|cut|own|find|pull|go|get|do|work|look|focus|on|give|keep|match|sync|track|is on|gets|you|lock|build|make|bring|try|run)|(?:who['’]s|who is) (?:on|doing|handling|in charge of)|(?:one|two|three|each|the other|a couple|a few|both) of you|(?:two|three|four|more) (?:editors?|designers?|teams?|squads?|groups?|agents?|crews?)(?=[,.:!])|(?:half|rest) (?:of )?(?:you|the crew|the team)|more (?:hands|people|teams?|agents?)|(?:both|all) (?:of you|teams?|crews?))\b|(?:来|喊|叫|找|派|拉)(?:大伙儿?|大家|俩人|两个人|几个人|个小组)(?:来|一起|上|去|帮)|你们(?:俩|两个|两个人|几个)(?:一起|搭|都来|去|负责)|动员|全力冲|全体上|[一二两三四整另]队|各队|调.{0,3}队|加派|加人|人手|火开到最大|找个人|拉一队|全员|[分派]给|(?:组|队|师)[，、]?(?:负责|给我|盯|去|把|做|先)|[剪声录音画后摄].{0,3}组[，：]/i
  const mobilize=/\b(?:(?:swarm|zerg)(?:ing)? (?:it|this|that|the|my|everything|him|her|them|those|was|means|now)|(?:the|whole|a|your|mega|that|another|say|by) (?:swarm|zerg)(?! of\b)|max cooking|(?:swarm|zerg)\s*[!?.—])|全上|火力全开|大动员/i
  const explain=/\bzerg\b[^.!?\n]{0,55}(?:ten times|times ten|10x|(?:means|=|as in|is|think|i mean)\b[^.!?\n]{0,45}(?:swarm|help|crews?|teams?|hands|effort|people|together|parallel|at once|double|split|everyone|everybody))|(?:times ten|ten times|10x|swarm)[^.!\n]{0,40}[.! ]{1,3}(?:that['’]s (?:what i mean by )?|i call (?:it|that) )zerg\b|\bzerg\b[!.?— ]{1,4}(?:that means|i mean|take the swarm|swarm|ten times|everybody|split)|(?:全力冲|虫群|zerg).{0,25}(?:十倍|就是|意思|同时|一起)|十倍.{0,18}全力冲/i
  const stripViewer=text=>text.replace(/(?:\b(?:chat|heckler|backseater|same guy|a viewer|someone in chat|somebody else)\b|弹幕|抬杠|指挥哥|有人说|又是你)[^“"「\n.!?]{0,22}[“"「][^”"」\n]*[”"」]/gi,' ')
  // Explicit role + obligation + action. A crew mentioned as part of a scene is not an order.
  const task=/^(?:(?:the |my )?(?:sound|audio|video|art|design|editing|camera|music|engineering|lighting) (?:team|crew)|(?:editors|designers|engineers|writers|animators))[, ]+ *(?:must|should|needs? to|has to|have to|please) (?:layer|add|bring|keep|cut|work|build|check|mix|match|hold|make|align|put|use|time|show|sync|move|try|test|fix|change|handle|cover|focus|find|record)\b/i
  // A single helper is enough for a low Swarm setting. Insist on a
  // direction and a job, excluding hands, people or editors in the scene.
  const specialist=/\b(?:ask|get|have|put|tell|let|bring in|assign|give|need|want|grab|send|can) (?:(?:the|an?|our|my|your|one|another|extra|second|local|other|lead) ){0,3}(?:(?:sound|audio|video|film|visual|game|level|lighting|camera|software|UI|music|lead) )?(?:mixers?|editors?|animators?|artists?|designers?|developers?|programmers?|engineers?|writers?|composers?|operators?|cameram[ae]n|videographers?|directors?|producers?|testers?|helpers?|somebody|someone)\s+(?:the (?:job|goal|task) of |to |on |for |help|handle|take|do |hold|time |line |record|cut|keep|make|add|bring|build|check|fix|layer|sync|match|try|watch|cover|test|run|work|pick|pull|track|focus|look|find|mix|adjust|show|zoom|trim|place|move|play|draw|slow|speed|stay|tweak|grab|leave|capture|shoot|pause|freeze|put|change|set|give|join)|^(?:hey |yo |please )?(?:(?:sound|video|film|audio|camera) )?(?:editor|operator|director|designer|engineer|programmer|mixer|animator)[, ]+ *(?:please |can you |could you )?(?:cut|keep|hold|try|play|use|time|leave|match|make|find|help|show|give|build|fix|put|change|track|watch|record|adjust|sync|catch|line|move|freeze|grab|zoom)\b|^(?:(?:please|can|could|let['’]s get) )?(?:somebody|someone|anybody|one person)[, ]+ *(?:please |can you )?(?:help (?:out|with|me (?:with|on))|take (?:care of|this)|work on|handle|cover|check|watch|grab|do this)\b|(?:找|叫|让|请|派|喊|给)(?:个|一位|一名|一个|我的|咱们的)?(?:剪辑师?|摄影师?|调音师|音效师|设计师|程序员|工程师|画师|动画师|编剧|个人|人)(?:[来去帮给把盯看做加剪录调接改配拿跟负]|处理|负责)|(?:来个?人|谁来|找一个人|找个人)(?:来|帮|负责|盯)/i
  const silentQuotes=s=>s.replace(/“[^”]*”|"[^"]*"|「[^」]*」/g,' ')
  // Score a span of orders using the same evidence for all sources. A switch
  // back to the pitch, a narrative, or an attributed quote ends the span.
  const narrative=/^(?:(?:the|my|an?|our) (?:[\w-]+ ){0,2}(?:editor|camera operator|designer|engineer|film crew|team|people) (?:is (?!on (?:sound|audio|editing|music))|was |are |were |in |at |walks? |on (?:the |a )?(?:train|bus|plane|street|platform|boat|way|camera)\b)|(?:i |you )?(?:get|grab|take|pull|want|keep|put|move|hold|raise|see|show|film|watch|record|wave) (?:both |my |your |his |her |their |our |two ){1,3}hands\b|(?:i |you )?(?:get|take|grab|want|bring|pull) .{1,36} from (?:my|an?|the|our) (?:editor|crew|team)|(?:i |you )?(?:see|watch|film|record|show) (?:the |a |my |an )?(?:editor|crowd|team|crew|people)\b)/i
  function analyzeCrew(parts,crowd,crew){
    const content=[],jobs=[],targets=new Map(),passages=[]
    let mass=0
    parts.forEach((part,index)=>{
      const main=[],order=[]
      for(const line of part.split(/(?<=\n)/)){
        const ss=line.match(/(?:“[^”]*”|"[^"]*"|「[^」]*」|[^.!?。？！“"「])+[.!?。？！]*|[“"「]|[.!?。？！]+/g)||[]
        let active=false
        const marks=ss.map(raw=>{
          const s=silentQuotes(raw).trim()
          const stop=narrative.test(s)||/^(?:if (?!we (?:need|have|want)|you (?:need|guys)|any (?:crew|team))|when |wait,? i (?:over|meant|did)|the bees|a swarm of|i (?:saw|hear|love|meet)|there (?:is|was)|you (?:can|see|hear)|画面里|路上|我看|蜂群)/i.test(s)||crowd.test(s)&&!/\bgroup chat\b/i.test(s)||
            /^(?:(?:now |then |so |but |and |okay,? )*(?:if i |i['’]m (?:in |on |at |driving|walking|making|sitting|standing|trying)|i (?:see|saw|hear|heard|want (?:my |a |the |this )?(?:movie|film|trip|game|city|story|player|scene|camera|car|radio)|drive|walk|wish|could|like)|(?:please )?(?:make|build|create) (?:me |the |a |my |this )?|imagine |picture this|what if |when i |the (?:city|crowd|bees|team|swarm|crew) (?:is|was|are|were|went|runs?|moves?|plays?|looked|flew|flees|won)|(?:a |the |my )?(?:swarm of|zerg (?:race|rush|army|unit|player)))|我想做|如果我|比如我|镜头里|这时我|一群)/i.test(s)
          return {raw,s,stop,anchor:!stop&&(delegate.test(s)||specialist.test(s)||task.test(s)||mobilize.test(s))}
        })
        for(let i=0;i<marks.length;i++){
          const {raw,s,stop,anchor}=marks[i]
          const ahead=marks.slice(i+1,i+4).find(m=>m.anchor||m.stop)?.anchor
          const lead=ahead&&(/^(?:oh|okay|ok|wait|hold|yo|no|look|trade places|switch places|swarm|who|nobody|you|that|we|one|two|go|listen|dude|right|all|first|now|more|not enough|are you|half|i want|how many)\b|^([等喂好你谁没这先再不来]|[一两三]个)/i.test(s))
          const linked=active&&(/^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(s)||/^(?:(?:i (?:want|wanna|need|mean)|they|keep|go|you|both|bring|gimme|give|same|put|hand|from|do|on|one|two|three|take|make sure|get|don['’]t|find|show|good|now|there|never|come|try|let|only|every|we|all|send|what|who|turn|nobody|no|not|more|that|other|before|a little|half|just|their|another|trade|double|triple|wait|beat|cut|congratulations|right|okay|bang|pull|times|ten)\b|[给各你他全一二三保先再让把就来别都我这同还上等要共做拿看])|^[\p{L}'’ -]{1,14}[.?!]/iu.test(s))
          if(!stop && s && (anchor||lead||linked)){
            active=true
            order.push(raw)
          }else{
            active=false
            main.push(raw)
          }
        }
      }
      if(main.length)content.push({text:main.join('').trim(),index})
      if(!order.length)return
      const text=order.join('').trim(),amount=crew.units(text)
      mass+=amount
      jobs.push(index)
      passages.push({paragraph:index+1,text,amount})
      for(const m of text.matchAll(/(?:\b(?:who['’]s on|moving .{1,26} over to|(?:team|crew|squad) (?:on|gets|just for)|swarm (?:the|my))\s+|[一二两]队(?:负责|盯))([^,.!?。，？！\n]{2,70})/gi)){
        const key=m[1].toLowerCase().trim()
        if(!targets.has(key) && !/^(?:it|that|this|them|which|the same|their|both|you|making|doing|everyone)\b/.test(key))targets.set(key,index)
      }
    })
    return {mass,content,jobs,targets,passages}
  }
  return {analyzeCrew,stripViewer,delegate,specialist,task,explain}
})()
if(typeof module!=='undefined')module.exports=DispatchReading
