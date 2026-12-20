const test=require('node:test'),assert=require('node:assert/strict')
const {score}=require('../src/mark'),read=require('../src/reading')
const {options,texts}=require('../preview/v011-comparison-933539.json')
const row=(m,id)=>m.rows.find(r=>r.id===id).score
test('Use title-bound numbers, leave literal quotes, ordinary numbers and the original source alone',()=>{
  for(const name of ['Grand Theft Auto VII','GTA-7','GTA7','G.T.A. 7','侠盗猎车手7','Grand Theft Auto Ⅶ']){
    const m=score('Please make '+name+'.',options)
    assert.equal(row(m,'intent'),100,name)
    assert.equal(m.ceiling,100,name)
  }
  for(const text of ['Make GTA VI in 7 days.','Make GTA VIII.','Make GTA IIX.','Make a 7 day film.','Make me a movie. Chat says “Make GTA 7.”'])
    assert.ok(row(score(text,options),'intent')<100,text)
  assert.deepEqual(read.compare('Final Fantasy VII','Final Fantasy 7').missing,[])
  assert.deepEqual(read.compare('seven lights at 7:20','seven lights at VII:20').missing,['7:20'])
  assert.ok(row(score('Make GTA VII.',{brief:'Make "GTA 7".'}),'intent')<100)
  assert.ok(row(score('Make GTA VII.',{...options,fixed:'GTA 7'}),'intent')<100)
})
test('Scope survives geographic and media synonyms, catches omitted and expanded locations',()=>{
  const brief='I wanna make a movie of my China trip, Macau only.'
  const intent=s=>row(score(s,{brief}),'intent')
  assert.equal(intent('Make a film of my travels in China, just Macao.'),100)
  assert.ok(intent('Make a film of my trip to China and Macau.')<100)
  assert.ok(intent('Make a movie of my China trip, Macau only. Then cut to Hong Kong.')<100)
  assert.equal(intent('Make a film of my China trip, Macau only. No cut to Hong Kong.'),100)
})
test('Find outside orders and continuations. Exclude quotes, bees, game lore and uppercase host speech',()=>{
  const one='Editors, find the first laugh. I want it on that door closing.'
  const two='Put another crew on the footsteps. Double the team. Same beat.'
  const m=score(['I want a film.',one,two,'I want to hear it twice.'].join('\n\n'),options)
  assert.deepEqual(m.crew.passages.map(p=>p.text),[one,two])
  for(const x of ['Chat says “SWARM IT! ZERG IT!”','I saw a swarm of bees over the water.','The Zerg race was my favorite.','I WANT THE MOVIE IN BLACK AND WHITE!','THE TAXI DRIVER WANTS MORE MONEY!','The film crew was at the station.','Turn green for your lane while everyone waits.']){
    assert.equal(score(x,options).crew.amount,0,x)
  }
  assert.ok(score('一队负责脚步声，二队给我盯镜头。全员一起上！').crew.amount>0)
  assert.equal(score('Swarm it. Zerg it.').crew.explained,false)
  assert.equal(score('Swarm it. Zerg means ten times the effort.').crew.explained,true)
})
test('Compare frozen texts without changing or replaying the generation',()=>{
  const take=score(texts['9B'],options),independent=score(texts.Codex,options)
  for(const m of [take,independent])assert.equal(row(m,'intent'),100)
  assert.equal(take.crew.amount,284)
  assert.equal(independent.crew.amount,121)
  assert.equal(independent.crew.explained,false)
  assert.ok(row(take,'flow')<row(independent,'flow'))
  assert.ok(take.flags.some(f=>f.label.includes('写作指令')))
  assert.equal(row(score(texts.Live,options),'radio'),null)
  assert.ok(row(score(texts.Rage128,options),'radio')<100)
})
