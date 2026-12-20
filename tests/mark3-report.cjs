// All numeric values and quotations in the comparison come from the two archived texts.
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const val=n=>n==null?'—':n.toFixed(1).replace(/\.0$/,'')
const styles=`
:root{color-scheme:dark;--ink:#f4f0db;--dim:#c1bfab;--base:#121610;--card:#1b211a;--line:#3a4033;--green:#cefa97;--amber:#ffd082}
*{box-sizing:border-box}
body{margin:0;background:var(--base);color:var(--ink);font:16px/1.65 system-ui,"Microsoft Yahei",sans-serif}
main{width:min(1060px,93%);margin:auto;padding:36px 0 56px}
nav,.tag,small,td,.value,footer{font:600 .83rem/1.6 Consolas,monospace;letter-spacing:.045em}
nav{display:flex;justify-content:space-between;gap:8px;color:var(--green);border-bottom:1px solid var(--line);padding:0 0 12px}
.tag,small{color:var(--amber)}
h1,h2,h3,p,blockquote{margin:0}
h1{font-size:clamp(26px,4.4vw,48px);line-height:1.22;letter-spacing:-.04em;margin:8px 0}
header{padding:30px 0 22px}
header p{font:italic 1.07em/1.6 Georgia,serif;color:var(--dim)}
h2{font-size:1.33em;margin:32px 0 12px}
h3{font-size:1.06rem;color:var(--green);margin-bottom:10px}
p{color:var(--dim)}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
article,details,aside{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px;min-width:0}
.hero{background:linear-gradient(118deg,#28291d,#1b211a);border-color:#595238}
.hero:last-child{background:linear-gradient(118deg,#24321d,#1b211a);border-color:#576f3a}
.hero .value{font-size:2.4rem;color:var(--ink);line-height:1.35;letter-spacing:-.04em}
strong{color:var(--green)}
.hero p{margin-top:8px}
table{border-collapse:collapse;width:100%;background:var(--card);border-radius:12px;overflow:hidden}
td,th{padding:8px 16px;border-bottom:1px solid var(--line);text-align:right}
th{text-align:left;font-weight:500}thead th{color:var(--dim);background:#262e23;text-align:right}
thead th:first-child{text-align:left}
td{font-size:1.02rem}
tr:last-child>*{border:0}
.focus th,td b{color:var(--green)}
td span{color:#aaa997;margin-right:.7em;font-size:.86rem}
.focus{background:#23301d}
.note{font-size:.92rem;margin-top:10px}
details{margin:10px 0;padding:0}
summary{cursor:pointer;color:var(--amber);font-weight:650;padding:14px 20px}
details>.grid{padding:0 18px 16px}
ol{list-style:none;padding:0;margin:0}
li{border-top:1px solid var(--line);padding:8px 0;font-size:.94rem}
li b{float:right;color:var(--green);margin-left:8px}
li p{font-size:.9em;color:#baceab}
li q{color:var(--dim);display:block;font:italic 1rem/1.5 Georgia,serif}
blockquote{white-space:pre-wrap;font:1.06rem/1.58 Georgia,serif}
aside{border-left:3px solid var(--amber)}
aside blockquote{margin:10px 0;font-size:1.17rem}
footer{color:var(--dim);border-top:1px solid var(--line);margin-top:28px;padding-top:16px;overflow-wrap:anywhere}
a{color:var(--green);text-underline-offset:.24em}
@media(max-width:660px){
  .grid{grid-template-columns:1fr;gap:10px}main{padding-top:20px}body{font-size:15px}
  header{padding:20px 0}article,aside{padding:15px}
  th,td{padding:8px 6px;font-size:.85rem}td span{margin-right:.35em;font-size:.8rem}
  td{letter-spacing:0}td:first-child{white-space:normal}
  td:not(:first-child){white-space:nowrap}
  details>.grid{padding:0 14px 14px}nav{flex-wrap:wrap}
}
`
function render(list){
  const [{brief,model,seed,version}]=list
  const series=list[0].current.scored.rows
  const cell=(old,now)=>`<td>${old===now?'':`<span>${val(old)} →</span>`}<b>${val(now)}</b></td>`
  const table=(headers,rows)=>`<table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`
  const headers=['分项','权重','J6','J7']
  const scores=series.map(({id,label,weight,checks})=>{
    const get=version=>version.scored.rows.find(r=>r.id===id).score
    return `<tr class="${checks?'focus':''}"><th scope="row">${esc(label)}</th><td>${weight}</td>${list.map(x=>cell(get(x.previous),get(x.current))).join('')}</tr>`
  }).join('')
  const measures=list[0].current.daily.detail.map(({key,label},i)=>`<tr><th scope="row">${label}</th>${list.map(({previous,current})=>cell(previous.daily.detail[i].similarity,current.daily.detail[i].similarity)).join('')}</tr>`).join('')
  const audit=series.filter(x=>x.checks).map(({id,label})=>`<details><summary>${esc(label)} · 逐项依据</summary><div class="grid">${list.map(({levels,current})=>{
    const item=current.scored.rows.find(x=>x.id===id)
    return `<section><h3>J${levels.J}　${item.score} / 100</h3><ol>${item.checks.map(c=>`<li><b>${c.points} / ${c.max}</b>${esc(c.label)}${c.paragraph?' · ¶'+c.paragraph:''}${c.quote?`<q lang="en">${esc(c.quote)}</q>`:''}${c.tip?`<p>${esc(c.tip)}</p>`:''}</li>`).join('')}</ol></section>`
  }).join('')}</div></details>`).join('')
  const cards=list.map(({levels:{J},previous,current})=>`<article class="hero"><small>J${J}　/　${current.scored.total} 词 · 主讲 ${current.daily.words} 词</small>
    <div class="value">${current.scored.score.toFixed(1)} <small>原分 ${val(previous.scored.score)}</small></div>
    <strong>日常语流　${previous.daily.score.toFixed(1)} → ${current.daily.score.toFixed(1)}</strong>
    <p>${J===6?'拍糊了就趁模糊切镜头，这个主意成立。球撞塑料壁的声音像老虎机，后文却没用这个声音剪下一刀。':'硬币旋转给了剪辑节奏，卷轴快停时突然静音。最后的“电影的心跳”呼应了开头，没说明观众最后会听见什么。'}</p></article>`).join('')
  const originals=list.map(({levels,text})=>`<article><h3>J${levels.J}　/　9B 原稿</h3><blockquote lang="en">${esc(text)}</blockquote></article>`).join('')
  return `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>xQc-Mark 3 · 澳门两份原稿重评</title><style>${styles}</style>
<main>
<nav><span>MAX COOKING　/　v${version}</span><span>xQc-MARK　02 → 03</span></nav>
<header><div class="tag">MACAU　/　SEED ${seed}　/　U4 I7 C6 E8 R5 S4</div>
<h1>同一趟澳门，两种开麦</h1><p lang="en">${esc(brief)}</p></header>
<div class="grid">${cards}</div>
<p class="note">本机 9B 旧成稿逐字重评，已核对文件哈希和旧版逐项分数。只变更评分器。本题 I7，两份稿都达不到反转这一步。日常语流独立显示，不计入总分。</p>
<h2>整稿评分</h2>
${table(headers,scores)}
<p class="note">有变化的项目用旧分 → 新分表示。主讲、观众引语、主播回应和派工先分开识别。I、C、E 对照主讲中的提案，按实际出现的次序找证据。</p>
<h2>三项满分从哪儿来</h2>
<p>旧版把 only 当作转念，Somebody 或 before 都能给足视角分，tell me 和 Make 也很容易通过收尾检查。展开下面三项可查新版给分的原句和缺失的证据。¶ 表示原稿段号。</p>
${audit}
<details><summary>日常主讲语流 · 七项相似度</summary><div class="grid"><section>${table(['指标','J6','J7'],measures)}</section><section><p>同一组 12 段英文字幕，共 1,245 词。移除能识别的观众引语和派工，保留主播的回答。J7 的 while、before、until 和 if 现在都计入连接词，参照字幕也按同一词表重算。</p>
<p class="note">上表的“直播语流”仍按整篇和原有两组字幕比较。主讲词数少，一次断句就可能改变相似度。单篇的相似度无法判断哪一档普遍更像直播，也无法判断笑点好坏。</p></section></div></details>
<h2>这次修正了什么</h2>
<div class="grid"><article><h3>J6　/　地点和弹幕</h3><p>“using only my footage from Macau” 已限定取材范围。China trip 交代旅行背景，未要求字幕照写 China。Somebody goes 引出观众的话，不能充当电影中的人物。</p></article>
<article><h3>J7　/　接话和派工</h3><p>两篇都读了两条，正式接了一条。J7 的 This guy goes 后面跟着 What do you mean?!。Sound team must layer… 归入派工，计数从 7 词改为 18 词。全片铺底音和最后静音之间还需明确例外。</p></article></div>
<h2>两份原稿</h2><div class="grid">${originals}</div>
<h2>可以把碎嘴放在哪儿</h2>
<aside><small>手写试句　/　未交给 9B · 不参与评分</small>
<blockquote lang="en">Tk-tk-tk-tk—wait. Wait. I’m sitting here going, “One more spin, one more spin.” Dude, I’m dragging the video back two seconds. How am I DUE? IT’S THE SAME COIN.</blockquote>
<blockquote lang="en">Keep the whir under every cut except the last one. Kill it one frame before the reel stops. Cut to black. All you hear is me whispering, “One more.”</blockquote>
<p>先用嘴演出硬币转动，再让“我在对着回放赌下一把”变成自嘲。最后那声 one more 既收了笑点，也告诉剪辑师怎么做。拟声和卡壳可以放开，具体要求只说清一版。</p></aside>
<footer>${esc(model)}　·　SEED ${seed}　·　<a href="mark3-macau-933539.json">分项数据与 SHA-256</a>
${list.map(x=>`<div>J${x.levels.J}　${x.sha256}</div>`).join('')}</footer>
</main></html>\n`
}
module.exports={render}
