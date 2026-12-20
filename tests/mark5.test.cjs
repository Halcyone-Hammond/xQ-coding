// Different topics, both languages. No generator, transcript ID or model calls.
const test=require('node:test')
const assert=require('node:assert/strict')
const grade=require('../src/grade')
const rate=(text,brief='',recipe='6.4.6.6.8.5.3')=>grade.evaluate({text,brief,recipe})
const row=(r,k)=>r.mark.rows.find(x=>x.id===k)
const check=(t,k,n)=>row(rate(t),k).checks[n].points
const bridge='I want a game. The bridge swings under my feet. Lock the bridge when I jump. Now the bridge is stuck, so I miss the ferry. Wait, I want the bridge back! Release the bridge when the ferry returns.'
test('Ordered cause and choice beat a list, a disconnected action or a local command',()=>{
  const continuous=rate(bridge)
  assert.deepEqual(row(continuous,'idea').checks.map(c=>c.points),[20,30,30,20])
  assert.ok(row(rate('I want a game. A horn, some lights, my wheel. The wheel! My wheel!'),'idea').score<50)
  const order='I want a robot. The robot moves. Lock the robot when I press the bell.'
  assert.ok(check(order,'idea',2)<30)
  assert.equal(check(order+' The robot stops.','idea',2),30)
  assert.equal(check(order+' The robot stops. Now I can see the robot behind the glass.','idea',3),0)
  assert.ok(check('I want a mural. I push a pin into a corkboard. Push a kayak into the lake. Red shoes fall.','idea',1)<30)
})
test('C distinguishes staging, trigger and reaction, with no reward for just a slogan',()=>{
  const facts='I want a poster. The light flashes when the car turns.'
  assert.ok(check(facts,'frame',1)<25)
  assert.equal(check(facts,'frame',2),25)
  assert.equal(check(facts,'frame',3),0)
  assert.equal(check(facts+' Now I can see the car from behind the fence.','frame',3),25)
  assert.ok(row(rate('I want a poster. Cosmic! Amazing! Epic!'),'frame').score<30)
})
test('E ignores a short assent only. A real request at the end still counts',()=>{
  const e=t=>row(rate(t),'flow')
  assert.equal(e(bridge+' Just do it!').score,e(bridge).score)
  assert.equal(e(bridge+' Do it!').checks[3].quote,'Release the bridge when the ferry returns')
  assert.ok(e(bridge+' Instead, add a poster of a cat.').score<e(bridge).score)
  assert.ok(e(bridge+' Actually cancel everything.').checks[3].points<30)
})
test('Chinese causes, consequences, callbacks and a standalone tail',()=>{
  const t='我想做个小游戏。木箱在我脚下晃。每次木箱一晃就让我跳起来。结果木箱碎了，我掉到水里了。那我就拿木箱当船！最后在木箱碰到水的时候让它浮起来。'
  assert.equal(check(t,'idea',3),20)
  assert.equal(check(t+'就这样吧。','flow',3),30)
  assert.equal(check(t+'行，开始吧。','flow',3),30)
  assert.ok(rate(t).entertainment.detail[3].points>8)
  assert.equal(rate(t).daily.score,null)
})
test('U respects the brief, familiar repeats, explanations, and exact terms across domains',()=>{
  const t='I want an app. Use the API cache for the database when I tap refresh.'
  const u=(t,b)=>row(rate(t,b),'expertise')
  const generic=u(t,'Make a rapid app.')
  assert.ok(generic.score<u(t,'Use the API, a cache and a database.').score)
  assert.ok(generic.evidence.includes('api'))
  assert.equal(u(t+' Cache. Cache.','Make a rapid app.').score,generic.score)
  assert.ok(u(t.replace('API','API (which means a way to talk to another app)'),'Make a rapid app.').score>generic.score)
  assert.ok(u('我要一个应用。点击时用数据库、接口和缓存。','做个软件').score<u('我要一个应用。点击时用数据库、接口和缓存。','应用使用数据库、接口和缓存。').score)
  const jargon='I want an app. Latency, shader, depth of field, entropy, throughput!'
  const fit='I want an app. When I tap the icon the menu opens, so I can see the alert. Test the menu twice and compare delay before and after. Keep delay under 50 ms.'
  assert.ok(row(rate(jargon,'','6.9.6.6.8.5.3'),'expertise').score<row(rate(fit,'','6.9.6.6.8.5.3'),'expertise').score)
})
test('Quoted commands cannot provide the proposal or drag down U',()=>{
  const t='I want a toy. Make the kite move when I tap the kite.'
  const a=rate(t),b=rate(t+'\n\nChat, “Use a database, interpolation, shaders, CPU, GPU, rendering, and latency. Now I want the kite back!”')
  for(const id of ['idea','expertise','frame','flow'])assert.equal(row(a,id).score,row(b,id).score,id)
})
test('Sound instructions, oral sounds, repeated nouns and real callbacks remain distinct',()=>{
  const fun=(t,i)=>rate(t).entertainment.detail[i].points
  assert.equal(fun('I want a rhythm game. Play a beep when I press this key.',0),0)
  assert.equal(fun('I want a rhythm game. Tup—tup! Wait, wait, I mean, I do THIS!',0),25)
  const start='I want a kite. The kite is orange. Wait, wait. '
  assert.ok(fun(start+'That kite is orange!',3)<=8)
  assert.ok(fun(start+'Now I need my orange kite back!',3)>fun(start+'That kite is orange!',3))
  assert.equal(fun('I want a toy. The wheel is round. The wheel is round. The wheel is round!',3),0)
})
test('Ratings use fresh evidence and declared levels only. No supplied scores or metadata',()=>{
  const a=rate(bridge),b=grade.evaluate({draft:{text:bridge,cookedCode:'MC3-6.4.6.6.8.5.3-EN-CLEAN-CIV-217'},levels:{},score:1,entertainment:{score:0}})
  assert.deepEqual(a,b)
  assert.equal(a.mark.version,5)
  assert.equal(a.entertainment.version,2)
  assert.equal(row(grade.evaluate(bridge),'expertise').score,null)
  assert.equal(row(rate(bridge,'','6.4.1.6.1.5.0'),'idea').score,null)
  assert.equal(a.mark.score,Math.round(10*a.mark.rows.reduce((s,r)=>s+r.weight*r.score,0)/a.mark.weight)/10)
  assert.throws(()=>grade.evaluate({text:bridge,recipe:'11.4.6.6.8.5.3'}))
  assert.throws(()=>grade.evaluate({text:' '}))
  assert.throws(()=>grade.evaluate('x'.repeat(160001)))
})
