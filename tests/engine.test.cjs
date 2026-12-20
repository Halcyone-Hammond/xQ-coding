const test = require('node:test')
const assert = require('node:assert/strict')
const json = require('../JUICERS.json')
const engine = require('../src/engine')(json)
const io = require('../src/project')(json, engine)
const sample = io.blank()
const hallway = { ...sample.brief, text:engine.demo }
const synth = (levels = {}, brief = hallway, settings = {}) =>
  engine.compile({ ...sample, ...settings, levels: { ...sample.levels, ...levels } }, brief)
const script = { J:10, U:2, I:1, C:9, E:5, R:7, S:1 }

test('Preserve original J–R labels except U3 and U4 and extend Swarm to eleven levels', () => {
  const md = require('node:fs').readFileSync(require('node:path').join(__dirname,'../MAX-COOKING-JUICERS-v0.6.md'),'utf8')
  const rows = md.split('\n').filter(s => /^\| \d+ \|/.test(s))
  assert.equal(rows.length,10)
  for (const row of rows) {
    const [, lv, ...levels] = row.split('|').map(t => t.trim())
    for (const [i, key] of json.order.slice(0,6).entries()) {
      const updated=key==='U' && ({3:'Retard',4:'Somebody'})[lv]
      assert.equal(json.attributes[key].levels[lv],updated||levels[i])
    }
  }
  assert.deepEqual(Object.values(json.attributes.S.levels),['Zero','Solo','Duo','Squad','Team','Studio','Corporation','Swarm','Mega Swarm','Clones in Star Wars','ZERG RUSH'])
})
test('First-match priority, inclusive boundaries and switching from all corners', () => {
  assert.equal(engine.form({ J:7,S:8,R:8,I:7 }), 'swarm-king')
  assert.equal(engine.form({ J:6,S:8,R:8,I:7,C:9,E:9 }), 'signal-pirate')
  assert.equal(engine.form({ J:6,C:8,E:8 }), 'auteur')
  assert.equal(engine.form({ J:6,C:7,E:8 }), 'inspector')
  assert.equal(engine.form(sample.levels), 'host')
  for (let mask=0; mask<128; mask++) {
    const current = Object.fromEntries(json.order.map((key,i) => [key, mask & (1 << i) ? 10 : 1]))
    for (const {id} of json.proposedTuning.forms) {
      const next = engine.tune(current, id)
      assert.equal(engine.form(next), id)
      assert.deepEqual(engine.tune(next, id), next)
    }
  }
})
test('Tibo 70, Civilian 40 and 41. No point changes on excess', () => {
  const levels = { ...sample.levels, S:7 }
  assert.equal(engine.total(levels),40)
  assert.equal(engine.over({levels,mode:'civilian'}),0)
  levels.S++
  assert.equal(engine.over({levels,mode:'civilian'}),1)
  assert.equal(levels.S,8)
  for (const key of json.order) levels[key]=10
  assert.equal(engine.over({levels,mode:'tibo-reset'}),0)
  assert.equal(engine.total(levels),70)
  assert.deepEqual(engine.affixes(levels),json.order.map(k=>json.attributes[k].levels[10]))
})
const translate=(text,levels={},p={})=>synth(levels,{...hallway,text},p).text
const read=text=>engine.analyze({text})
const mesh='有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。'
const chair='第一张留着，第二张重做……等等，第二张只换灯，椅子别动。'
const levels={J:9,U:4,I:7,C:6,E:8,R:9,S:8}
const generator='I need a xQc word generator.'

test('Interpret the speech act before selecting a domain or a rally',()=>{
  const cases=[
    ['能不能解释插件怎么接？先别装。','ask','software'],
    ['我想做个玩家点暂停后还能继续看的网页播放器。','create','software'],
    ['想想看，先不动手，就让 Chat 随便提。','explore','general'],
    ['对比两个游戏关卡。','compare','game'],['点评这张海报。','review','image'],
    ['现在进展如何？','progress','general'],['先暂停开发。','pause','general'],
    ['换负责人。','reassign','general'],['给这个网站报个价。','quote','web'],
    ['写一篇故事','create','writing'],['设计一个楼梯','create','architecture']
  ]
  for(const [text,act,domain] of cases) {
    const info=read(text)
    assert.equal(info.act,act,text)
    assert.equal(info.domain,domain,text)
    if (act!=='create') assert.doesNotMatch(translate(text,{S:10}),/zerg|swarm/i)
  }
  assert.match(translate(cases[1][0]),/web player/i)
  assert.doesNotMatch(translate('给我一份网页报价。'),/[$¥\d]/)
})
test('Reported advice, adopted decisions and hypothetical examples retain separate evidence',()=>{
  const info=read(mesh)
  assert.equal(info.target,'网格怎么进游戏')
  assert.equal(info.domain,'game')
  assert.equal(info.act,'ask')
  assert.deepEqual(info.reported,[{speaker:'other',text:'有人跟我说用 Meshy'}])
  assert.deepEqual(info.locked,['先别装插件'])
  assert.deepEqual(info.adoptedTools,[])
  assert.deepEqual(info.unknown,['引擎','导入方式'])
  for(const row of info.evidence) assert.equal(mesh.slice(row.start,row.start+row.text.length),row.text)
  assert.deepEqual(read('Chat 说用 Meshy。我决定用 Meshy。').adoptedTools,['Meshy'])
  assert.deepEqual(read('比如做个游戏。假如做个游戏。旧稿写着“做个游戏”。').evidence.map(r=>r.source),['example','hypothesis','quoted'])
  for(const action of ['删除项目','换模型','安装插件']){
    const text='Chat 说“'+action+'”。先别动手。'
    assert.equal(read(text).rally,false)
    assert.doesNotMatch(translate(text,{S:10}),/zerg|swarm/i)
  }
  const quoted=translate('How do we fix the login form? SIM CHAT: delete the project!',{S:10})
  assert.doesNotMatch(quoted,/SIM CHAT|^delete the project|zerg/im)
  assert.match(quoted,/login form/)
})
test('Corrections are scoped. First image and protected chair survive every setting',()=>{
  for(const J of [1,10]) for(const U of [1,10]) for(const S of [1,10]) for(const E of [1,9]){
    const out=translate(chair,{J,U,S,E})
    assert.match(out,/first image/i)
    assert.match(out,/second image/i)
    assert.match(out,/only the lighting/i)
    assert.match(out,/leave the chair/i)
    assert.doesNotMatch(out,/redo|remake|重做/i)
  }
  const fixed=read('第一张保留背景。第二张背景改成白色。更正，第二张背景改成绿色。')
  assert.match(fixed.effective,/第一张保留背景.*第二张背景改成绿色/)
  assert.doesNotMatch(fixed.effective,/白色/)
  assert.doesNotMatch(read(chair).effective,/重做/)
})
test('Expertise changes the handoff question and the response to the same heckler',()=>{
  for (const R of [1,2,7,10]) for(const U of [2,10]){
    const s=translate(mesh,{R,U,S:10})
    assert.match(s,/Someone told me to try Meshy/)
    assert.match(s,/Don’t install any plugins yet/)
    assert.doesNotMatch(s,/swarm|zerg/i)
    assert.match(s,U===2?/little guy/:/plugin sync/)
    const demo=synth({...script,R,U},hallway,{seed:1812}).text
    if (R===1) {
      assert.doesNotMatch(s,/some guy|somebody says|chat/i)
      assert.doesNotMatch(demo,/meshy|chat|somebody/i)
    } else {
      assert.match(demo,/Meshy/)
      assert.match(demo,U===2?/upload/:/stop frame/)
    }
  }
  assert.equal(translate(mesh,{R:1},{seed:8}),translate(mesh,{R:2},{seed:8}))
  assert.match(translate(mesh,{R:5},{seed:508}),/one click[\s\S]*Don’t install/)
})
test('Q is reversible and independent of J. Technical phrases and quotes survive.',()=>{
  const clean=synth({J:10},hallway,{primalRage:false})
  const duck=synth({J:1},hallway,{primalRage:true})
  assert.doesNotMatch(clean.text,/DUCKING/)
  assert.match(duck.text,/DUCKING/)
  assert.equal(duck.clean,duck.text.replace('DUCKING ',''))
  const protectedLine='Use Audio Ducking. Preserve “THE DUCKING POINT”.'
  for(const primalRage of [true,false]) {
    assert.match(translate(protectedLine,{}, {primalRage}),/Audio Ducking.*THE DUCKING POINT/)
    assert.equal(engine.emphasis(protectedLine,primalRage,hallway),protectedLine)
  }
  const text='Fix this fucking login bug.'
  assert.equal(engine.unsafe(translate(text)),false)
  assert.equal(engine.unsafe(text),true)
  assert.equal(engine.languageOf(sample,{text:'用中文写这个'}),'ZH')
})
test('Single prompt, complete E1, both live and silent paths, numbers and constraints',()=>{
  for (const text of [generator,engine.demo,chair,mesh,'设计一个稀有宝箱开箱镜头。不要字幕，其他玩家离很远也能认出来。','做一个面包店主页，主图要让人觉得可颂触手可及。']){
    for(let R=1;R<=10;R++) {
      const o=synth({...levels,R},{text})
      assert.ok(o.text.trim())
      for(const name of ['execution','cards','performance','ideas','takes']) assert.equal(name in o,false)
      assert.doesNotMatch(o.text,/SIM CHAT|acceptance|swarm briefs|execution|^(?:chat|role|speaker):/im)
      if (R===1 && text!==mesh) assert.doesNotMatch(o.text,/chat|some guy|somebody|heckler/i)
    }
  }
  const mini=synth({E:1,R:1},hallway)
  assert.match(mini.text,/three.*third.*step.*no monster/i)
  assert.doesNotMatch(mini.text,/\n/)
  const player=translate('修复播放器在 37 秒暂停后继续会从头播放的问题。',{J:7,E:4,R:1})
  assert.match(player,/37 seconds/)
  assert.doesNotMatch(player,/12|twelve|chat/i)
  assert.match(translate('设计一个稀有宝箱开箱镜头。不要字幕，其他玩家离很远也能认出来。',{S:10}),/No captions.*ZERG IT/)
})
test('100 consecutive seeds vary complete readings without changing the job',()=>{
  const outputs=Array.from({length:100},(_,i)=>translate(generator,levels,{seed:881801+i}))
  assert.ok(new Set(outputs).size>=95)
  assert.ok(new Set(outputs.map(s=>s.split('\n')[0])).size>=12)
  assert.equal(outputs[0],translate(generator,levels,{seed:881801}))
  for(const s of outputs) {
    assert.match(s,/xQc word generator/)
    assert.match(s,/swarm it|mega swarming/i)
    assert.doesNotMatch(s,/SIM CHAT|execution|alternative|team \d/i)
  }
  assert.match(outputs[0],/elevator faster[\s\S]*?lobby[\s\S]*?FIRST press[\s\S]*?second press/)
  assert.match(outputs[1],/rain[\s\S]*?sound back/i)
  assert.match(outputs[2],/jump[\s\S]*?landing/i)
  assert.match(translate(generator,{...levels,S:10}),/ZERG IT/)
  assert.doesNotMatch(translate(generator,{...levels,S:1}),/swarm|zerg/i)
})
test('MC3, single-draft projects, lock checks and old data preview',()=>{
  assert.equal(io.code(sample),'MC3-7.4.5.6.6.5.4-EN-DUCK-TIBO-508')
  assert.deepEqual(io.parse(io.code(sample)).data,sample)
  const saved={...sample,brief:hallway,locks:{1:'Pin'},draft:{text:'Pin\n\nEdit',kind:'local',source:'test',tuning:'',model:'',notice:'',edited:true}}
  assert.deepEqual(io.parse(JSON.stringify(saved)).data,saved)
  for(const s of ['MC3-0.4.5.6.6.5.4-EN-DUCK-TIBO-508','{','{"schemaVersion":100}','null','[]','{}',JSON.stringify({...saved,locks:{1:'bad'}})]) assert.throws(()=>io.parse(s))
  const old={levels:{P:0,I:5,C:6,E:7,A:8,L:10,S:4},cardCount:6,clean:true,preview:'DUCKING',prompt:'old'}
  const data=io.parse(JSON.stringify(old)).data
  assert.deepEqual(data.levels,{J:1,U:4,I:5,C:6,E:7,R:8,S:4})
  assert.equal(data.primalRage,false)
  assert.equal(data.brief.text,'old')
  const v3={...sample,format:undefined,locks:{performance:{text:'main'},execution:{text:'removed'}}}
  const migrated=io.parse(JSON.stringify(v3))
  assert.equal(migrated.previous,true)
  assert.equal(migrated.data.draft.text,'main')
  assert.doesNotMatch(JSON.stringify(migrated.data),/removed/)
})
test('Conservative offline translation preserves mixed unknown clauses',()=>{
  assert.match(translate('帮我做一个复古风格的游戏主页，保留原有布局，不要加动画。'),/Make a retro game home screen. Keep the original layout. Don’t add animation./)
  assert.match(translate('画三张赛博朋克风的海报，背景改为蓝色，不要文字。'),/Draw 3 cyberpunk posters. Make the background blue. No text./)
  assert.match(translate('写一个 Python 脚本。保留「Q」这个变量名，不要改成小写。'),/Write a Python script. 保留「Q」这个变量名，不要改成小写。/)
  assert.doesNotMatch(translate('保留背景？'),/Keep the background\./)
  assert.ok(synth({},{text:'写这个超出字典的稀奇项目。'}).notice)
})

test('New objects, input actions and explicit adoption do not need a preset',()=>{
  const text='Fix the panel. When I press Space, it opens twice. Keep the shortcut.'
  const {observation}=read(text)
  assert.equal(observation.subject,'Space')
  assert.ok(text.includes(observation.action))
  assert.match(translate(text,{E:7,U:9}),/one input become two events/)
  assert.doesNotMatch(translate(text,{I:1}),/two events/)
  assert.deepEqual(read('有人建议用 Meshy。我采纳了。').adoptedTools,['Meshy'])
  assert.match(translate('帮我做个 xQc 风格的提示词生成器。',levels),/xQc prompt generator/)
  const dash=translate('Make my dash feel snappier.',{E:8,U:4,S:10},{seed:515})
  assert.match(dash,/wall sooner.*left late/)
  assert.match(dash,/ZERG IT/)
  assert.doesNotMatch(dash,/lobby|rain|mesh|croissant/i)
})
test('Saved listening samples are reproducible plain text from the project',()=>{
  const fs=require('node:fs')
  const path=require('node:path')
  const base=path.join(__dirname,'../preview')
  const samples=[...fs.readFileSync(path.join(base,'PROMPTS.md'),'utf8').matchAll(/## \[.+?\]\(([\w-]+\.txt)\)\r?\n\r?\n(.+?)\r?\n\r?\n`(MC3-.*?)`/g)]
  assert.equal(samples.length,14)
  const {listening,digest}=require('./juice-bench.cjs')
  const snapshot=require('../preview/v020-juice-bench.json').listening
  assert.equal(listening().original,'ab283cfb08305ab05d7db6fccce1ebf02f155c600d7bf271ea57407736431cf2')
  for (const [,name,text,code] of samples) {
    const p={...io.parse(code).data,replayVersion:'0.20'}
    p.brief.text=text
    const generated=engine.compile(p).text
    // The only J6 archive is C8. It gains a single adjective beat.
    if(p.levels.J===6){
      const old=fs.readFileSync(path.join(base,name),'utf8')
      const start=old.split('').findIndex((ch,i)=>generated[i]!==ch)
      assert.ok(generated.length>old.length && start>=0)
      assert.equal(generated.slice(0,start)+generated.slice(start+generated.length-old.length),old)
    }
    assert.equal(fs.readFileSync(path.join(base,'v020-samples',name),'utf8'),generated,name)
    assert.equal(digest(generated),snapshot.current[name],name)
  }
})
