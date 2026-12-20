// Regenerate the listening samples from the same code and settings as index.html.
const fs=require('node:fs')
const path=require('node:path')
const json=require('./JUICERS.json')
const engine=require('./src/engine')(json)
const io=require('./src/project')(json,engine)
const out=path.join(__dirname,'preview','v015-samples')
fs.mkdirSync(out,{recursive:true})
const word='I need a xQc word generator.'
const mesh='有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。'
const sample={J:9,U:4,I:7,C:6,E:8,R:9,S:8}
const cases=[
  ['881801','大堂里的第二下',word,881801,sample],
  ['881802','雨声要留着',word,881802,sample],
  ['881803','跳起来，还是落下去',word,881803,sample],
  ['dash','快一点，还是早一点','Make my dash feel snappier.',515,{J:8,U:4,I:5,C:8,E:8,R:6,S:10}],
  ['mesh-low','小人往哪儿拖',mesh,531,{J:7,U:2,I:3,C:3,E:7,R:7,S:10}],
  ['mesh-high','导出还是同步',mesh,531,{J:7,U:10,I:3,C:3,E:7,R:7,S:10}],
  ['chair','只调第二张的光','第一张留着，第二张重做……等等，第二张只换灯，椅子别动。',509,{J:8,U:7,I:3,C:6,E:7,R:7,S:1},'ZH'],
  ['bakery','手指已经伸出去了','做一个面包店主页，主图要让人觉得可颂触手可及。',508,{J:6,U:4,I:5,C:8,E:6,R:1,S:1}],
  ['rare','离得很远也认得出','设计一个稀有宝箱开箱镜头。不要字幕，其他玩家离很远也能认出来。',508,{J:9,U:7,I:8,C:10,E:8,R:7,S:10}],
  ['v012-933539','三词简报','Make GTA 7.',933539,{J:10,U:1,I:10,C:10,E:10,R:8,S:10}],
  ['v012-button','跑掉的保存按钮','修复保存按钮，鼠标一移上去就消失。',26,{J:10,U:4,I:8,C:7,E:8,R:8,S:10},'ZH'],
  ['v012-save','关掉再打开','Fix the save file that disappears after reopening.',8,{J:10,U:4,I:8,C:7,E:8,R:8,S:8}],
  ['v012-report','三人命中，两条连读，触发反向举报','Make my dash feel snappier.',1812,{J:10,U:4,I:6,C:6,E:6,R:10,S:8}],
  ['resume','暂停后又回到开头','修复播放器在 37 秒暂停后继续会从头播放的问题。',515,{J:7,U:4,I:3,C:6,E:4,R:1,S:1}]
]
const index=['# v0.15 离线 Prompt 试读','以下均由本版离线引擎直接生成。每个 TXT 只有一份正文。复现时在「配方」导入短码，再把对应原文贴入 INPUT。前三条只换了种子，两条 Meshy 只改变 U。']
for(const [id,title,text,seed,levels,language='EN'] of cases) {
  const p={...io.blank(),brief:{text,fixed:''},seed,levels,language}
  const result=engine.compile(p)
  fs.writeFileSync(path.join(out,id+'.txt'),result.text)
  index.push('## ['+title+']('+id+'.txt)',text,'`'+io.code(p)+'`',result.text.split('\n').map(s=>'> '+s).join('\n'))
}
index.splice(2,0,'[关掉弹幕和动员，只听 J6 到 J10 的差别](JUICE.md)')
fs.writeFileSync(path.join(out,'PROMPTS.md'),index.join('\n\n')+'\n')
const takes=['# 同一句话，从 J6 到 THE JUICE',
  '输入 `Make GTA 7.`，种子固定为 933539。以下是离线引擎生成的完整正文，只有 J 不同。R1 关闭弹幕，S1 保持单人，其他参数与[开启弹幕和动员的对照稿](v012-933539.txt)相同。']
for(const [J,title] of [[6,'冷静开麦'],[7,'日常 xQc'],[8,'话赶话'],[9,'开始过载'],[10,'跟自己抢麦']]){
  const p={...io.blank(),brief:{text:'Make GTA 7.',fixed:''},seed:933539,language:'EN',levels:{J,U:1,I:10,C:10,E:10,R:1,S:1}}
  takes.push('## J'+J+' · '+json.attributes.J.levels[J]+' · '+title,'`'+io.code(p)+'`',
    engine.compile(p).text.split('\n').map(line=>'> '+line).join('\n'))
}
fs.writeFileSync(path.join(out,'JUICE.md'),takes.join('\n\n')+'\n')
console.log('Generated '+cases.length+' single-prompt files, preview/v015-samples/PROMPTS.md and JUICE.md')
