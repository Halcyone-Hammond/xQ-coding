// Manual analysis tool. Read course strings as JSON literals, never as a script.
// No transcript, audio or third-party executable is bundled with the app.
const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const root=path.resolve(__dirname,'..')
const files=['curriculum.js','curriculum-2.js']
const local=name=>path.join(root,'.local',name+'.txt')
const digest=buf=>crypto.createHash('sha256').update(buf).digest('hex')
const rawUrl='https://aivideotranscript.com/video/xqc-vibe-coded-9-games-in-unreal-engine-5-ft-lauren-tan-9Ua34HrWjXc'
const rawPath=path.join(root,'.local','9Ua34HrWjXc.html.txt')
async function refresh(){
  for (const name of files) {
    const response=await fetch('https://xqc.academy/'+name,{redirect:'error',signal:AbortSignal.timeout(20000)})
    if (!response.ok) throw new Error(name+' '+response.status)
    const text=await response.text()
    if(text.length>1e6 || !text.includes('transcript')) throw new Error('Unexpected course format')
    fs.mkdirSync(path.dirname(local(name)),{recursive:true})
    fs.writeFileSync(local(name),text)
  }
  const res=await fetch(rawUrl,{redirect:'error',signal:AbortSignal.timeout(20000)})
  if(!res.ok)throw new Error('Transcript '+res.status)
  fs.writeFileSync(rawPath,await res.text())
}
// Seven whole, non-overlapping transcript intervals. End timestamps are exclusive.
// They come from the same recording, and are not added to the Academy sample.
function recording(){
  const windows=[[1759,2134],[2608,2876],[3365,3765],[15746,16145],[21643,21829],[23533,23652],[27033,27317]]
  const raw=fs.readFileSync(rawPath,'utf8')
  const chunks=[...raw.matchAll(/data-s="(\d+)"[^>]*>.*?<p class="lib-srow-x">(.*?)<\/p>/g)].map(([,n,t])=>
    [Math.floor(n/1000),t.replaceAll('&#39;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&')])
  const texts=windows.map(([start,end])=>chunks.filter(([n])=>n>=start && n<end).map(x=>x[1]).join(' '))
  if(texts.some(x=>!x))throw new Error('Check automatic transcript windows')
  return {url:rawUrl,sha256:digest(texts.join('\n')),windows,wordCounts:texts.map(t=>words(t).length),profile:profile(texts),
    firstThree:profile(texts.slice(0,3)),lastFour:profile(texts.slice(3))}
}
function corpus(){
  const sources=[]
  const clips=files.flatMap((name,i)=>{
    const raw=fs.readFileSync(local(name),'utf8')
    sources.push({file:name,sha256:digest(raw)})
    const rows=[...raw.matchAll(/"?(video|transcript)"?\s*:\s*("(?:[^"\\]|\\.)*")/g)]
    const clips=[]
    let id
    for(const [,key,json] of rows) {
      const value=JSON.parse(json)
      if(key==='video') id=value.split('/').pop().split('.')[0]
      else {
        if(!id || !/^[a-z0-9-]+$/.test(id)) throw new Error('Check course captions')
        clips.push({id,book:i+1,text:value})
        id=null
      }
    }
    return clips
  })
  // Conservative allow list. Skip uncertain mixed panels, read-aloud quotes,
  // and PG28 which overlaps lesson 20. Line positions are one-based.
  const pick={8:[1,3,5],16:[3,4,5,6,7],25:[1,2,5],26:[1,2,4,6],27:[1,3,4],28:[2]}
  const pg=[1,3,4,5,6,7,9,23,24,25,26,27,33]
  const chosen=[]
  for(const c of clips){
    const n=Number(c.id.match(/\d+/)[0])
    if(c.book===1?[1,9].includes(n):!pg.includes(n)) continue
    const indices=c.book===1?pick[n]:null
    const lines=c.text.split('\n')
    const text=indices?indices.map(i=>lines[i-1]).join(' '):c.text
    if(words(text).length>=30) chosen.push({id:c.id,text})
  }
  return {sources,clips:clips.length,chosen}
}
const {words,echoes,adjacent,profile,similarity}=require('../src/metrics')
// Sort by repetition, then take every fourth example for a stratified check.
// High Juice reference is the more repetitive half in each partition.
function reference(c,heldOut=false){
  const ranked=c.chosen.slice().sort((a,b)=>profile([a.text]).metrics.repetition-profile([b.text]).metrics.repetition || a.id.localeCompare(b.id))
  const set=ranked.filter((a,i)=>(i%4===2)===heldOut)
  const hot=set.slice(Math.floor(set.length/2))
  return {ids:set.map(x=>x.id),hotIds:hot.map(x=>x.id),ordinary:profile(set.map(x=>x.text)),hot:profile(hot.map(x=>x.text))}
}
const prompts=[
'Make GTA 7.','Build a cozy game.','Make a physics sandbox.','Create a small city.',
'I need a xQc word generator.','Fix the login bug. Keep the existing API. Add one regression test.',
'Fix the video player restarting on resume.','Make my dash feel snappier.',
'Make the dashboard load faster.','Fix the inventory search.','Fix the button that disappears on hover.',
'Fix the save file that disappears after reopening.','Make the menu transition smoother.',
'Fix the frame drops when I turn the camera.','Fix the WebSocket disconnect after 30 seconds. Keep the existing API.',
'Design a poster for the night market.','Give me a softer sound when the page turns.',
'Make the mobile layout easier to read.','Improve the camera when I turn a corner.',
'Fix the blurry graph labels.','Make the product photo pop.','Improve the grip of the tires on turns.',
'Write a warm welcome email.','Plan a three day trip to Singapore.',
'Fix the checkout crash.','Add a dark theme to the editor.','Refactor the cache module. Keep the public API.',
'Make the sign up form easier to use.','Build a music search screen.','Make the page switch faster.'
]
function testCases(heldOut=false){
  return prompts.map((text,i)=>({text,i})).filter(p=>(p.i%3===2)===heldOut)
}
// Different topics and unseen seeds. The published split never changes.
const additional=[
  'Fix the menu that jumps away from the mouse.',
  'I want a tiny puzzle game.', 'Plan a road trip to the coast.',
  'Change the profile button to green. Preserve the label.',
  'Make a poster for a jazz festival.', 'Make the notification tone less harsh.',
  'Improve the motion when I open the sidebar.', 'Fix the stutter at the finish line.',
  'Fix the filters on my reading list.', 'Write a thank you email.',
  'Fix the crash when closing the settings panel.',
  'Make an inventory screen for my game.'
]
function generate(heldOut=false,level=10,version=root,replayVersion){
  const j=require(path.join(version,'JUICERS.json')), engine=require(path.join(version,'src/engine'))(j)
  const texts=[]
  const cases=heldOut==='extra'?additional.map((text,i)=>({text,i:60+i})):heldOut==='all'?[...testCases(false),...testCases(true)]:testCases(heldOut)
  for(const {text,i} of cases)for(let k=0;k<12;k++){
    const p={...engine.makeRecipe(),replayVersion,levels:{J:level,U:4,I:8,C:7,E:8,R:8,S:8},seed:1000+100*i+k,brief:{text,fixed:''},locks:{}}
    texts.push(engine.compile(p).text)
  }
  return texts
}
function report(heldOut=false){
  const c=corpus(),ref=reference(c,heldOut)
  const scores={},raw=recording()
  for(const J of [3,6,7,8,9,10]){
    const generated=profile(generate(heldOut,J))
    const target=J>=9?'recording':'ordinary'
    scores[J]={target,generated,...similarity(target==='recording'?raw.profile:ref.ordinary,generated),
      academy:similarity(J>=9?ref.hot:ref.ordinary,generated),firstThree:similarity(raw.firstThree,generated),lastFour:similarity(raw.lastFour,generated)}
  }
  return {sources:c.sources,clips:c.clips,retained:c.chosen.length,heldOut,ref,raw,scores}
}
function dice(total=100000,R=8,openings=3,J=6){
  const show=require('../src/show')
  const rates=show.profile(R,J)
  const modes={call:0,read:0,short:0,heated:0}
  let argumentsStarted=0,maxReplies=0,threeReplies=0
  const role=show.roles.map((name,i)=>({name,bidChance:rates.read[i],conditionalReply:rates.reply[i],read:0,reply:0}))
  let three=0,special=0,silent=0,interruptions=0,double=0,cutIns=0,withCut=0
  for(let seed=0;seed<total;seed++){
    const rounds=show.roll(seed,R,openings,undefined,false,J)
    let replies=0
    if(!rounds.some(r=>r.hits.length))silent++
    if(rounds.some(r=>r.interrupt))withCut++
    for(const round of rounds){
      if(round.hits.length)interruptions++
      if(round.interrupt)cutIns++
      if(round.hits.length===2)double++
      if(round.bids.length===3)three++
      if(round.event)special++
      for(const h of round.hits){
        modes[h.mode]++
        if(h.volley)argumentsStarted++
        if(h.reply)replies+=1+(h.volley||0)
        role[h.index].read++
        if(h.reply)role[h.index].reply++
      }
    }
    maxReplies=Math.max(maxReplies,replies)
    if(replies>=3)threeReplies++
  }
  return {R,J,openings,total,silent,interruptions,double,cutIns,withCut,three,special,role,modes,maxReplies,threeReplies,argumentsStarted}
}
function archive(){
  // Explicit opt-in. A historical response only; never launch a server or write a request.
  const j=require('../JUICERS.json'), engine=require('../src/engine')(j)
  const io=require('../src/project')(j,engine), api=require('../src/opencode')
  const data=[['MC3-10.1.10.10.10.8.10-EN-DUCK-TIBO-933539','Make GTA 7.'],
    ['MC3-9.4.7.6.8.9.8-EN-DUCK-TIBO-881801','I need a xQc word generator.']]
  return profile(data.map(([code,text])=>{
    const p=io.parse(code).data
    p.brief.text=text
    const raw=JSON.parse(fs.readFileSync(path.join(root,'.local','live-'+p.seed+'.json'),'utf8'))
    return api.parse(raw,p).text
  }))
}
function release(historical=false){
  const c=corpus(),raw=recording()
  const measure=g=>({generated:g,...similarity(raw.profile,g)})
  const compare=(split,base=root)=>Object.fromEntries([3,6,7,8,9,10].map(J=>[J,measure(profile(generate(split,J,base)))]))
  const full=compare('all')
  const academy={development:reference(c),check:reference(c,true)}
  const sensitivity=Object.fromEntries([9,10].map(J=>{
    const g=full[J].generated
    return [J,{firstThree:similarity(raw.firstThree,g),lastFour:similarity(raw.lastFour,g),
      editedCourse:similarity(academy.check.ordinary,g),editedCourseHot:similarity(academy.check.hot,g)}]
  }))
  return {version:'0.11',target:'English text cadence / 7 windows, one recording',raw,
    courses:{sources:c.sources,available:c.clips,retained:c.chosen.length,...academy},
    recipe:{U:4,I:8,C:7,E:8,R:8,S:8,language:'EN',seeds:'1000 + 100 * i + [0..11]',development:testCases(),check:testCases(true),
      extra:additional.map((text,i)=>({text,i:60+i}))},
    development:compare(false),check:compare(true),all:full,extra:compare('extra'),sensitivity,
    radio:Array.from({length:10},(_,i)=>dice(100000,i+1)),
    ...(historical?{v071:compare('all',path.join(root,'.local','baseline-code')),archivedModelOnly:measure(archive())}:{})}
}
if(require.main===module)(async()=>{
  if(process.argv.includes('--refresh'))await refresh()
  const save=process.argv.includes('--save')
  const data=save?release(process.argv.includes('--with-history')):report(process.argv.includes('--check'))
  if(!save) return console.log(JSON.stringify(data,(k,v)=>typeof v==='number'?+v.toFixed(3):v,2))
  const file=path.join(root,'preview',process.argv.includes('--publish')?'cadence-v011.json':'cadence-current.json')
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')
  console.log(file)
  for(const key of ['v071','development','check','all','extra']) if(data[key])
    console.log(key,Object.fromEntries(Object.entries(data[key]).map(([j,x])=>[j,x.score.toFixed(2)])))
  if(data.archivedModelOnly)console.log('archivedModelOnly',data.archivedModelOnly.score.toFixed(2))
  console.table(data.radio.map(({R,silent,interruptions,double,cutIns,withCut,special})=>({R,silent,interruptions,double,cutIns,withCut,special})))
})()
module.exports={recording,adjacent,profile,similarity,corpus,reference,testCases,report,generate,words,echoes,dice,release}
