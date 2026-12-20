const test=require('node:test'),assert=require('node:assert/strict')
const lex=require('../JUICERS.json'),e=require('../src/engine')(lex),io=require('../src/project')(lex,e)
const api=require('../src/opencode'),m=require('../src/mark'),live=require('../src/live-take')
const role=require('../src/host'),words=require('../src/mobilize').units
const brief='I wanna make a movie of my China trip, Macau only.'
const recipe=(J=10,subject=brief,seed=933539)=>{
  const p=io.parse('MC3-'+J+'.4.7.6.8.5.4-EN-DUCK-TIBO-'+seed).data
  p.brief.text=subject
  return p
}
const spec=p=>api.request(p,{provider:'llama',model:api.llamaAlias})
const parse=(p,fields,variation=0)=>api.parse({output_text:JSON.stringify(fields)},p,variation)
const row=(m,id)=>m.rows.find(r=>r.id===id)
const sample={speech:brief,situation:'I turn the handle.',guess:'I can turn that handle.',reveal:'The handle hits my elbow.',blurt:'My elbow started it!',
  reaction:'Can you replay that click?',turn:'I pull the handle the moment it clicks.',keyword:'handle',callback:'Cut back to the handle when it clicks.'}

test('9B gets optional spoken material for creative work. A short same-language scope is anchored at generation only',()=>{
  for(const j of [7,10]){
    const p=recipe(j),s=spec(p)
    const schema=s.body.response_format.json_schema.schema
    assert.deepEqual(schema.properties.speech.enum,[brief])
    assert.deepEqual(schema.required.slice(2,5),['guess','reveal','blurt'])
    assert.ok(!s.body.messages[0].content.includes('one cinematic idea'))
    assert.equal(s.body.messages[1].content,brief)
    const body=parse(p,{...sample,speech:'Please make a film.'})
    assert.ok(!body.text.includes(brief))
    assert.match(body.notice,/澳门/)
    const legacy=parse(p,{...sample,guess:'',blurt:'Shout ten times.'})
    assert.ok(!legacy.text.includes(sample.reveal)&&!legacy.text.includes('Shout ten times'))
    const translated=spec({...p,language:'ZH'})
    assert.equal(translated.body.response_format.json_schema.schema.properties.speech.enum,undefined)
  }
  for(const p of [recipe(6),recipe(10,brief+' No jokes.'),recipe(10,brief+' One sentence.'),{...recipe(),locks:{1:brief}}]){
    assert.ok(!spec(p).script.material)
    assert.ok(!spec(p).body.response_format?.json_schema.schema.required.includes('guess'))
  }
  const style=spec(recipe(10,'Make a lyrical film of my trip to Porto.')).body.messages[0].content
  assert.doesNotMatch(style,/impatient amateur/)
})
test('Separate accents bracket the host proposal. Desk reactions rotate without changing the callback or Radio draws',()=>{
  const p=recipe(),draws=spec(p).script.rounds,words=new Set(),local=new Set(),quiet=new Set()
  const groups=[live.opening,live.snap,live.beforeReveal,live.scramble,live.land,live.playback,live.callbacks]
  assert.equal(groups.flat().length,80)
  for(const chunk of groups.flat()){
    assert.ok(!e.unsafe(chunk.join(' ')))
    assert.match(chunk.at(-1),/\p{Script=Han}/u)
  }
  for(let variation=0;variation<24;variation++){
    const {text}=parse(p,sample,variation)
    assert.equal(text,parse(p,sample,variation).text)
    assert.ok(text.endsWith(sample.callback))
    assert.ok(live.opening.some(([v])=>text.startsWith(v)))
    assert.ok(live.land.concat(live.callbacks).some(([v])=>text.endsWith(v.replaceAll('~','HANDLE')+' '+sample.callback)))
    const beat=live.playback.find(([head,tail])=>text.includes(head)&&text.includes(tail))
    assert.ok(beat)
    assert.ok(text.indexOf(sample.guess)<text.indexOf(sample.reveal)&&text.indexOf(sample.reveal)<text.toLowerCase().indexOf(sample.blurt.toLowerCase()))
    assert.ok(live.beforeReveal.some(([v])=>text.includes(sample.guess+' '+v+' '+sample.reveal)))
    assert.doesNotMatch(text,/\b(?:casino|roulette|poker|baccarat|bet money|chat)\b|@@|undefined/i)
    words.add(beat[0])
    assert.deepEqual(spec(p).script.rounds,draws)
  }
  assert.equal(words.size,12)
  for(let seed=0;seed<150;seed++){
    const p=recipe(10,brief,seed)
    const scene=e.plan(p).macau
    const row=live.playback.find(([lead])=>scene.setup[0].includes(lead))
    if(!scene.angle.prediction){
      assert.equal(row,undefined)
      assert.doesNotMatch(scene.chat[2][0],/Cash out/i)
      quiet.add(scene.id)
      continue
    }
    local.add(scene.id+row[0])
    assert.ok(scene.turn[0].includes(row[1]))
  }
  assert.ok(local.size>=40)
  assert.equal(quiet.size,6)
})
test('Incomplete or staged material is not spoken. Other cities and restricted tasks get no playback joke',()=>{
  for(const data of [{reveal:''},{guess:'Swarm it.'},{guess:'Chat: my line'},{guess:'I see a UFO.',reveal:'UFO explodes.'},
      {guess:'My casino bet wins.'},{reveal:'Somebody help out with that part.'},{reveal:'@@A1 hello'}]){
    const result=parse(recipe(),{...sample,...data})
    assert.ok(!result.text.toLowerCase().includes(sample.blurt.toLowerCase()))
    assert.ok(!live.playback.some(([head])=>result.text.includes(head)))
  }
  for(const city of ['Porto','Kyoto']){
    const text=parse(recipe(10,brief.replace('Macau',city)),{...sample,speech:brief.replace('Macau',city)}).text
    assert.ok(!live.playback.some(([head,tail])=>text.includes(head)||text.includes(tail)))
  }
  const variant=recipe(10,brief+' No gambling jokes.')
  assert.equal(spec(variant).script.macau,null)
  assert.ok(!e.compile({...variant,levels:{...variant.levels,S:0}}))
})

test('S recognises specialists and helpers in both languages without taking camera subjects or hand actions',()=>{
  const calls=['Somebody help out with that part, please. Ask my editor to hold the frame steady on that reflection.',
    'Put a small crew on that for me. Ask a sound designer to layer a low rumble under the scene.',
    'Hey editor, please keep the sneaker squeaking.', 'Ask a local sound engineer for a wind track.',
    '让剪辑师盯住这一下。',...require('../src/lines').swarm[4].flatMap(r=>r.slice(0,2))]
  for(const text of calls){
    const report=m.score(text)
    assert.equal(report.crew.amount,words(text),text)
    assert.equal(role.host(text),'')
    assert.ok(row(report,'swarm').score>=85,text)
  }
  for(const text of ['The editor is on the train.','The editor in the movie walks home.',
    'The sound designer was outside.','I get my camera from the editor.','I want my hands on the handlebars.',
    'Chat says “Ask my editor to hold the frame.”','我看到一名剪辑师。'])assert.equal(m.score(text).crew.amount,0,text)
})
test('A cluster of cinematic abstraction is a mismatch at low U, except by request',()=>{
  const text='I want a movie. If I walk into the room, cut to a color grade that evokes a feeling of joy. Then a handheld shot of the doorway should convey a sense of dread. The neon glow creates a dream state.'
  const options={levels:recipe().levels,brief:'Make a movie.'}
  const u=(t,b=options.brief)=>row(m.score(t,{...options,brief:b}),'expertise').score
  assert.ok(u(text)<u(text,'Make a cinematic movie.'))
  assert.equal(u('If I turn my head, cut when the key drops. Then I want to hear the key again.'),100)
  assert.equal(u('I want a film. If I open the window, cut when my hand moves. Chat says “Dream state, color grade, handheld shot?”'),100)
})
test('One hot middle loses to a sustained host take even without paragraph marks. Effects are not performances',()=>{
  const bits=['I want a reel. I try to turn the wheel on the cart and let it slide to the right twice.',
    'I keep the red lamp in the corner while the cart moves slowly through a row of narrow doors.',
    'Cut to the side of the cart when the cart touches the wall and I step away from it.']
  const a='Listen, listen! Tchk!',b='Wait, wait, I’m pointing at it!',c='Oh my god, why am I leaning?!'
  const cluster=[bits[0],a,b,c,bits[1],bits[2]].join(' ')
  const spread=[a,bits[0],b,bits[1],c,bits[2]].join(' ')
  const low=m.entertainment(cluster),high=m.entertainment(spread)
  assert.ok(high.score>low.score)
  assert.equal(high.coverage.count,3)
  assert.equal(low.coverage.count,1)
  assert.equal(m.entertainment(cluster.replaceAll('. ','.\n\n')).score,low.score)
  assert.ok(row(m.score(spread,{levels:recipe().levels}),'voice').score>row(m.score(cluster,{levels:recipe().levels}),'voice').score)
  assert.equal(m.entertainment('Add a beep. Let me hear the bang.').detail[0].reason.includes('拟声'),false)
  assert.ok(m.entertainment('Whip. Tch!').detail[0].reason.includes('拟声'))
  assert.ok(m.entertainment('I see a sign. Wait! I chose the sign.').detail.at(-1).points<15)
})
test('Real v0.16.1 single-burst prompts and single-worker orders are re-read from their original visible text',()=>{
  for(const j of [7,10]){
    const a=require('../preview/v0161-macau-9b-933539-j'+j+'.json')
    const report=m.score(a.text,a),fun=m.entertainment(a.text)
    assert.equal(a.entertainment.score,j===7?87:99)
    assert.equal(report.crew.amount,j===7?18:30)
    assert.ok(fun.score<a.entertainment.score)
    if(j===10)assert.ok(row(report,'expertise').score<80)
    else assert.ok(report.flags.some(f=>/指令/.test(f.label)))
  }
})

test('All 48 earlier bilingual asides can actually reach the Macau editor on repeat deliveries',()=>{
  const aside=require('../src/asides')
  const examples={measure:'Make the rim thinner.',sound:'There is a little echo.',replay:'I do it twice.',
    timing:'The moment it starts.',comparison:'It looks like a car.',action:'I lift the cup.',
    precision:'A little bit louder.',refine:'The wheel turns.'}
  const p=recipe(7)
  p.levels.S=p.levels.R=1
  for(const [id,reaction] of Object.entries(examples)){
    const turn=id==='refine'?'I watch this wheel.':'I watch it fall.'
    const data={...sample,situation:'I see my arm.',reaction,turn,guess:'',blurt:'',reveal:'',keyword:''}
    const takes=Array.from({length:18},(_,i)=>parse(p,data,i+1).text)
    const lines=['',data.situation,reaction,turn,'']
    const job=aside.collect(lines,true)[0]
    assert.equal(job.key,id)
    for(let i=0;i<6;i++){
      const {after}=aside.choose(lines,true,i,()=>0)
      assert.ok(takes.some(text=>text.includes(after)),after)
    }
  }
})
