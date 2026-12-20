const test=require('node:test'),assert=require('node:assert/strict')
const mark=require('../src/mark'),roles=require('../src/host')
const {compare}=require('./mark3-rescore.cjs')
const brief='I wanna make a movie of my China trip, Macau only.'
const row=(result,id)=>result.rows.find(r=>r.id===id)
const axes=m=>['idea','frame','flow'].map(id=>row(m,id).score)
const film=text=>mark.score(text,{brief:'Make a film.'})
test('Both 9B takes match the original bytes, options, old totals and every archived v2 field',()=>{
  const [a,b]=compare()
  assert.equal(a.brief,brief)
  assert.deepEqual([a,b].map(x=>x.previous.scored.score),[81.4,84.5])
  assert.deepEqual([a,b].map(x=>axes(x.previous.scored)),[[100,100,100],[100,100,100]])
  assert.deepEqual([a,b].map(x=>axes(x.current.scored)),[[50,75,63],[80,75,80]])
  for(const {current:{scored:m,daily},levels,text} of [a,b]){
    assert.equal(m.version,4)
    assert.equal(m.flags.length,0)
    assert.equal(row(m,'intent').score,100)
    assert.equal(row(m,'radio').score,100)
    assert.match(row(m,'radio').evidence,/2 处引语，1 次接话/)
    for(const r of m.rows.filter(r=>r.checks)){
      assert.equal(r.checks.length,4)
      assert.equal(r.checks.reduce((sum,c)=>sum+c.points,0),r.score)
      for(const c of r.checks)if(c.quote)assert.ok(text.split('\n\n')[c.paragraph-1].includes(c.quote))
    }
    // Compare each scoring version with itself when only the dials move.
    const swap={brief,levels:{...levels,J:13-levels.J,I:10,C:10,E:10}}
    assert.deepEqual(axes(require('./legacy-mark4/mark').score(text,swap)),axes(m))
    assert.deepEqual(axes(mark.score(text,swap)),axes(mark.score(text,{brief,levels})))
    assert.deepEqual(daily,mark.daily(text))
  }
  assert.deepEqual([a,b].map(x=>x.current.scored.crew.amount),[6,18])
  assert.deepEqual([a,b].map(x=>x.current.daily.words),[95,71])
  assert.match(b.current.scored.crew.passages[0].text,/Sound team must layer/)
})
test('Scope is about the source of the footage. Literal titles and extra destinations stay binding',()=>{
  const intent=(t,b=brief)=>row(mark.score(t,{brief:b}),'intent').score
  const ok='I want a travel film using only my footage from Macao.'
  assert.equal(intent(ok),100)
  assert.equal(intent(ok+' Cut to Macau. Do not show Hong Kong.'),100)
  assert.ok(intent(ok,brief+' The title must say "China".')<100)
  for(const text of [ok+' Also show Hong Kong.',ok+' Then cut to Zhuhai.',
    'Make a movie of my China trip, not just Macau.',
    'Make a travel movie. I only have the camera. I went to Macau.',
    'Make a travel movie in China. Somebody goes, “Macau only.”'])
    assert.ok(intent(text)<100,text)
})
test('A viewer cannot supply the scene or the assignment. Retain a quoted line from the movie',()=>{
  const line='I want a film. Chat says “A neon fireball spins and glows before you hear it crash!” No, dude!'
  const job='Sound team must layer a train whistle over every shot.'
  assert.deepEqual(axes(film(line+'\n\n'+job)),[0,0,20])
  assert.equal(roles.host(line+'\n\n'+job),'I want a film. No, dude!')
  const own='I want the actor to say “I want my money back.”'
  assert.equal(roles.host(own),own)
  assert.equal(film('Chat says “Sound team must layer a whistle.”').crew.amount,0)
  assert.equal(film('The sound team was on the train.').crew.amount,0)
  const both=roles.analyze(['Somebody goes, “Why?” This guy goes, “Really?” What do you mean?!'])
  assert.deepEqual(both.turns.map(t=>!!t.reply),[false,true])
  assert.equal(both.text,'What do you mean?!')
})
test('A late request cannot eat the setup. Loose keywords and generic closes do not buy a story',()=>{
  assert.deepEqual(axes(film("I want a film. The camera. Somebody. Before. Only. What if? Tell me you're ready.")),[0,0,20])
  assert.ok(row(film('A red lantern swings behind the curtain.\n\nI wish the lantern was blue.'),'frame').score>0)
  const setup='I want a film. A red lantern swings behind a curtain. What if every lantern swing makes the footsteps stop? '
  const turn='Cut to silence when the red lantern stops. But when the lantern goes dark, the audience can hear the footsteps again. '
  const end='End on the lantern when the footsteps stop.'
  const complete=film(setup+turn+end)
  assert.deepEqual(axes(complete),[100,100,100])
  assert.ok(row(film(setup+end+turn),'flow').score<row(complete,'flow').score)
  assert.ok(row(film(setup+turn+'Make it the heartbeat of the film.'),'flow').score<100)
  assert.ok(row(film(setup+'The lantern sounds exactly like a drum.'),'idea').score<80)
  assert.deepEqual(axes(film(setup+'Wait! Wait! Brrrr! '+turn+end)),axes(complete))
  const zh=mark.score('我想拍电影。街灯在司机身后闪。要不要让街灯一闪就关掉声音？每次街灯熄灭的时候，司机才听到脚步声。原来司机以为是身后的脚步声，其实脚步声从前面响起。最后在脚步声消失的时候，切回街灯。',{brief:'做电影'})
  assert.deepEqual(axes(zh),[100,100,100])
})
test('Expanded connectors apply to the same 12 reference clips and to host speech only',()=>{
  const {profile,dailyProfile}=require('../src/metrics')
  const ref=require('../src/daily-reference.json')
  assert.deepEqual(ref.all.ids,ref.spoken.ids)
  assert.equal(ref.spoken.words,1245)
  assert.ok(ref.spoken.metrics.links>ref.all.metrics.links)
  assert.deepEqual({...ref.spoken.metrics,links:0},{...ref.all.metrics,links:0})
  const text=['While it spins, before the coin drops, until it stops.']
  assert.equal(profile(text).metrics.links,0)
  assert.equal(dailyProfile(text).metrics.links,30)
})
