// Self-contained bilingual catalogue and replay. No provider or credentials.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dictionaryOnly=process.argv.includes('--dictionary')
const {color,words}=require('../src/diction'),{pairs}=require('../src/local-speech')
const labels={vanish:'鼠标悬停',save:'保存失败',connection:'掉线',frames:'掉帧',load:'加载',motion:'动效',auth:'验证',failure:'报错',search:'搜索',voice:'碎嘴',audio:'音乐',travelFilm:'旅行剪辑',camera:'运镜',weight:'重量感',numbers:'读图',palette:'配色',control:'点击',layout:'布局',journey:'路程',writing:'行文',code:'代码',art:'画面',play:'玩法',choice:'取舍',generator:'提示词',hall:'走廊',light:'光线',mesh:'网格',resume:'续播',bakery:'烘焙',chest:'宝箱',dash:'冲刺',login:'登录',plugin:'插件',timer:'计时',cut:'剪点',checkout:'结算',cinema:'电影'}
assert.deepEqual(Object.keys(labels),Object.keys(words))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function row(label,[en,zh,meaning='',gloss='']){
  return '<article><small>'+esc(label)+'</small><div lang="en">'+esc(en)+(meaning?'<span>'+esc(meaning)+'</span>':'')+'</div><div>'+esc(zh)+(gloss?'<span>'+esc(gloss)+'</span>':'')+'</div></article>'
}
function replay(i){
  const {engine,parse}=require('../src/take'),io=require('../src/project')(require('../JUICERS.json'),engine)
  const d=require('../preview/v020-zh-9b-933539-'+i+'.json')
  assert.equal(d.status,200)
  const p=io.parse(d.recipe).data
  p.brief.text=d.brief
  const body=parse({output_text:d.content},p).text
  return '<article class="take"><small>本机 9B　·　'+(d.elapsedMs/1000).toFixed(1)+' 秒　·　'+esc(d.recipe)+'</small><h2>'+esc(d.brief)+'</h2><p>'+esc(body)+'</p><details><summary>查看这次请求的原始拼接块</summary><pre>'+esc(JSON.stringify(JSON.parse(d.content),null,2))+'</pre></details></article>'
}
const views=[
  ['临场造词','38 种场景，各备两种说法。C6 起有机会临时发明一个词，随口把它讲明白。',Object.entries(words).flatMap(([id,group])=>group.map(x=>row(labels[id],x)))],
  ['形容词','每档八种强调语气。C8 到 C10 还可能借用导演、歌手或动作明星来形容眼前的事。',color.flatMap((group,i)=>group.map(x=>row('C'+i,x)))],
  ['双语原句','先按整段匹配，再看单句。离线词库拿不准的表达会保留原文。',pairs.map((x,i)=>row(String(i+1).padStart(2,'0'),x))],
]
if(!dictionaryOnly)views.push(['中文 9B 回放','本机 deepseek-v4-pro-qwen35-9b-heretic 的两份真实回包。正文用 v0.20 重新拼接，展开可核对当时的模型原文。', [1,3].map(replay)])
const html=`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MAX COOKING · 双语词库${dictionaryOnly?'':'和 9B 回放'}</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#121411;color:#f9efd9;font:17px/1.55 system-ui,"Microsoft YaHei",sans-serif}
main{max-width:1110px;margin:auto;padding:42px 24px}
header{display:flex;flex-wrap:wrap;gap:15px 28px;align-items:center;justify-content:space-between}
.logo{font:bold 14px/1.5 ui-monospace,Consolas,monospace;letter-spacing:.14em;color:#efb45b}
.logo:before{content:'';display:inline-block;width:9px;height:9px;border-radius:100%;background:#c0ed7c;box-shadow:0 0 9px #abec6066;margin-right:10px}
h1{font-size:clamp(26px,5vw,42px);margin:6px 0;letter-spacing:.02em}
nav{display:flex;gap:7px;flex-wrap:wrap;margin:24px 0 14px}
button,input{background:#20241c;color:inherit;border:1px solid #505343;border-radius:8px;font:inherit;padding:8px 15px}
input{min-width:0;max-width:100%;flex:1 1 210px;width:260px;max-width:320px}
button{cursor:pointer;font-weight:650}
input:focus,button:focus-visible,summary:focus-visible{outline:2px solid #ffcf7d;outline-offset:3px}
button b{font:14px monospace;margin-left:10px;opacity:.85}
button[aria-pressed=true]{background:#ffd089;color:#302409;border-color:#ffd089}
button:hover{border-color:#ffd089}
#intro,span,output,pre{font-size:15px;color:#c7c8b8;font-weight:400}
#intro{margin:10px 0 20px}
output{float:right;color:#d3ec98;padding-left:12px}
section{border:1px solid #434939;border-radius:10px;overflow:hidden;background:#1b1e18}
article{display:grid;grid-template-columns:100px 1fr 1fr;align-items:baseline;gap:8px 18px;padding:14px 18px;overflow-wrap:anywhere}
article+article{border-top:1px solid #373c31}
article:hover{background:#23271d}
article div{font-weight:550}
article div:last-child{color:#dbedab}
span{display:block;margin-top:2px}
small{font:600 14px/1.6 ui-monospace,Consolas,monospace;color:#f5bc72}
[hidden]{display:none!important}
.take{display:block;padding:24px}
h2{font-size:21px;color:#d4ec9c}
p,pre{white-space:pre-wrap;overflow-wrap:anywhere}
summary{color:#ffcd82;cursor:pointer}
pre{font-family:ui-monospace,Consolas,monospace}
@media(max-width:660px){main{padding:24px 14px}article{grid-template-columns:1fr;gap:6px;padding:13px 15px}nav{display:grid;grid-template-columns:1fr 1fr;margin-top:16px}button{font-size:15px;padding:8px 4px}button b{margin-left:5px;font-size:12px}input{width:100%;max-width:none}.take{padding:15px}small{font-size:13px}}
</style>
<main><header><div><div class="logo">MAX COOKING${dictionaryOnly?'':'　/　V0.20'}</div><h1>双语词库${dictionaryOnly?'':'与实测回放'}</h1></div><input type="search" aria-label="在当前页签搜索" placeholder="搜场景或中英文表达"></header>
<nav aria-label="词库分类">~buttons~</nav><output aria-live="polite"></output><p id="intro"></p>~tabs~</main>
<script>
const buttons=[...document.querySelectorAll('button')],tabs=[...document.querySelectorAll('section')],search=document.querySelector('input')
let active
function filter(){
 const term=search.value.trim().toLowerCase()
 let count=0
 for(const item of active.children){
   item.hidden=!item.textContent.toLowerCase().includes(term)
   if(!item.hidden)count++
 }
 document.querySelector('output').textContent=term?(count?count+' 条':'没有匹配项'):''
}
function select(i){
 active=tabs[i]
 tabs.forEach((tab,j)=>{tab.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j))})
 document.querySelector('#intro').textContent=active.dataset.intro
 search.value=''
 filter()
}
buttons.forEach((btn,i)=>btn.onclick=()=>{select(i);history.replaceState(null,'','#'+tabs[i].id)})
search.oninput=filter
select(Math.max(0,tabs.findIndex(x=>'#'+x.id===location.hash)))
</script></html>`.replace('~buttons~',views.map(([name,,rows])=>'<button>'+name+'<b>'+rows.length+'</b></button>').join(''))
.replace('~tabs~',views.map(([,desc,rows],i)=>'<section id="'+['words','color','pairs','replay'][i]+'" data-intro="'+esc(desc)+'" '+(i?'hidden':'')+'>'+rows.join('\n')+'</section>').join('\n'))
if(dictionaryOnly) return process.stdout.write(html)
const file=path.resolve(__dirname,'../preview/v020-words.html')
if(process.argv.includes('--write'))fs.writeFileSync(file,html)
else assert.equal(fs.readFileSync(file,'utf8'),html)
console.log('Catalogue and two archived Chinese 9B replays verified.')
