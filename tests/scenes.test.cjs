const test=require('node:test')
const assert=require('node:assert/strict')
const lexicon=require('../JUICERS.json')
const engine=require('../src/engine')(lexicon)
const io=require('../src/project')(lexicon,engine)
const contexts=require('../src/scenes')
const api=require('../src/opencode')
const live=require('../src/show')
const read=text=>engine.analyze({text,fixed:''})
function recipe(text,seed=27,language='EN'){
  const p=io.blank()
  p.brief.text=text
  Object.assign(p.levels,{J:10,U:4,I:8,C:7,E:8,R:8,S:8})
  return {...p,seed,language}
}
test('All local situations have bilingual cues and complete bilingual returns',()=>{
  const cases={
    vanish:['Fix the button that disappears on hover.','修复保存按钮，鼠标一移上去就消失。'],
    save:['Fix the unsaved changes.','修复丢档问题。'],
    connection:['Fix reconnect.','老是掉线。'],
    frames:['Improve the frame rate.','镜头转动的时候掉帧。'],
    load:['Make the dashboard load faster.','首屏打开太慢。'],
    motion:['Smooth out the transition.','调整面板缓动。'],
    auth:['Fix the login form.','优化验证码。'],
    failure:['Fix the checkout crash.','我的菜单闪退。'],
    search:['Make search useful.','调整排序。'],
    voice:['Make it sound less robotic.','减少套话。'],
    audio:['Improve the music.','改变通知的提示音。'],
    travelFilm:['Make a movie of my trip.','把旅行剪成一部短片。'],
    camera:['Fix the camera.','改进运镜。'],
    weight:['Change the tire grip.','调整赛车悬挂。'],
    numbers:['Make a spreadsheet.','统计本月销量。'],
    palette:['Change checkout button to blue.','把登录按钮改成蓝色。'],
    control:['Change the hotkey.','修改快捷键。'],
    layout:['Improve the home page.','修改侧边栏。'],
    journey:['Plan a trip to Singapore.','给我写一个新加坡三日游攻略。'],
    writing:['Write a welcome email.','翻译这篇文章。'],
    code:['Refactor the cache.','重构这段代码。'],
    art:['Design a poster.','给我做张海报。'],
    play:['Make a small game.','设计一个新关卡。'],
    choice:['Compare both options.','两个方案怎么选？']
  }
  assert.deepEqual(Object.keys(cases),contexts.ids)
  for(const [id,items] of Object.entries(cases))for(const [i,text] of items.entries()){
    const s=read(text).situation
    assert.equal(s?.id,id,text)
    assert.ok(s.focus.trim(),text)
    const beats=contexts.words(s,!i)
    assert.equal(beats.length,2)
    assert.ok(beats.every(x=>/[.!?。？！]$/.test(x)),id)
  }
})
test('Only the active speaker supplies scene and intent. Only real measurements supply quantity',()=>{
  const a=read('Chat says "Fix the login bug." Improve the frame rate. Keep the existing API.')
  assert.equal(a.act,'edit')
  assert.equal(a.scene,'open')
  assert.equal(a.reported.length,1)
  assert.equal(a.situation.id,'frames')
  assert.deepEqual(a.situation.limits,['Keep the existing API'])
  const text='Fix the transition after 2.5 seconds. Keep the menu unchanged.'
  assert.equal(read(text).situation.quantity,'2.5 seconds')
  assert.equal(read('只分析为什么启动要等 8 秒，不要改代码。').situation.quantity,'8 秒')
  assert.equal(read('Change the button label to "30 seconds".').situation.quantity,'')
  for(const ref of ['https://e.example/login?bug=2','C:\\repo\\login.js','\x60crash() ? "sort" : "save"\x60','“登录崩溃”','「登录」']){
    assert.equal(contexts.mask(ref).length,ref.length)
    assert.equal(read('Use '+ref+'. Improve the search.').situation.id,'search',ref)
  }
  assert.equal(read('保留按钮，修改布局。').situation.id,'layout')
  assert.equal(read('Do not change the login. Improve the frame rate.').situation.focus,'frame rate')
  assert.equal(read('Fix the button. Keep the form unchanged.').situation.id,'control')
  assert.equal(read('Make the transition smoother.').situation.focus,'transition')
  assert.equal(read('Keep the entire description intact.').situation,null)
  assert.equal(read('Use the inventory search.').evidence[0].source,'adopted')
  assert.equal(read('Someone suggested a camera. Use the inventory search.').situation.id,'search')
})
test('A limit, pause or question never becomes a team assignment',()=>{
  for(const t of ['别动界面。','只分析为什么启动要等 8 秒，不要改代码。','Keep the whole page unchanged.','Just analyze the checkout crash.','Can you explain the animation?']){
    const p=recipe(t,53219,'ZH')
    assert.equal(engine.plan(p).rally,null,t)
    assert.doesNotMatch(engine.compile(p).text,/一队|动员|全体出动|加人|zerg|swarm/i)
  }
  const p=recipe('Fix the button that vanishes on hover.')
  const {script,body}=api.request(p,{provider:'llama',model:api.llamaAlias})
  assert.equal(script.context.id,'vanish')
  assert.ok(body.messages[0].content.includes(script.context.beats[0]))
  assert.doesNotMatch(body.messages[0].content,/first thing I see|dashboard|dice|15%|Backseater1/i)
  p.levels.I=1
  assert.equal(engine.plan(p).context,undefined)
})
test('An unanswered read has no reply field. An unsolicited reply or an unrolled remark cannot leak',()=>{
  const p=recipe('Fix the button that vanishes on hover.',37)
  const script=engine.plan(p)
  assert.deepEqual(live.fields(script),['speech','backseater1','more'])
  const speech='Fix that button. I reach for it. It disappears.'
  const text=api.parse({output_text:JSON.stringify({speech,backseater1:'Hit it early.',replyToBackseater1:'UNSOLICITED',viewer1:'ROGUE',replyToViewer1:'MORE ROGUE'})},p).text
  assert.match(text,/Chat’s going, “Hit it early\.”[\s\S]*It disappears/)
  assert.doesNotMatch(text,/UNSOLICITED|ROGUE|That’s what I’m asking/)
  p.levels.R=1
  assert.throws(()=>api.parse({output_text:'Fix that button. Somebody in chat says try harder.'},p),/额外编了弹幕/)
  assert.doesNotThrow(()=>api.parse({output_text:'I want a chat window with that button.'},p))
})
test('High Juice restarts actions. Numbers, commands, quotes and locks survive intact',()=>{
  const p=recipe('Fix the button that vanishes on hover.',933539)
  p.levels.R=p.levels.S=1
  const sample='Fix the button that vanishes on hover.\n\nI move my hand over there. I want to press it and I see the button vanish right before my eyes.\n\nKeep it visible for 2.5 seconds. Keep “click me” intact.'
  const parse=()=>api.parse({output_text:sample},p).text
  const result=parse()
  assert.notEqual(result,sample)
  assert.equal(parse(),result)
  assert.ok(result.startsWith(p.brief.text))
  assert.ok(result.endsWith(sample.split('\n\n')[2]))
  assert.equal(result.match(/2\.5/g).length,1)
  const zh=recipe('修复保存按钮，鼠标一移上去就消失。',933539,'ZH')
  const chinese=engine.compile(zh).text
  assert.match(chinese,/([\u3400-\u9fff]{2,5})(?:……|，(?:呃，|就是，|我是说，)?)\1/)
  p.locks={2:sample.split('\n\n')[1]}
  assert.equal(parse(),sample)
  p.locks={}
  p.levels.J=3
  const tired=parse()
  assert.ok(tired.includes(p.brief.text) && tired.endsWith(sample.split('\n\n')[2]))
  assert.notEqual(tired,sample)
  assert.doesNotMatch(tired,/!|—/)
  p.levels.J=10
  p.levels.E=1
  assert.equal(parse(),sample)
})
