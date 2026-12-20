// No engine import or model call. Keep archived scores immutable and verify
// both the archived evaluator and distributed script against every field.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process')
const old=require('./legacy-mark4/mark'),grade=require('../src/grade')
const base=path.join(__dirname,'..','preview'),dir=path.join(base,'v020-showtime-933539')
const plugin=process.env.MARK_CLI||path.resolve(__dirname,'../mark-plugin/xqc-mark/scripts/score.cjs')
const frozen=[
  ['codex-j7','Codex J7','f4452369617168c141576ac0ec8791dd9198219f72b33bdb15501fcaa664b7a1'],
  ['9b-j7','9B J7','db70455a2d27196b89b89085c8bb91e7a68234b60ca6688541e1867e108ef1dc'],
  ['codex-j10','Codex J10','4db98c0593595a6f78c0383af56793405154bbb89817748aeec0bb6a64d12cad'],
  ['9b-j10','9B J10','36fee51ee5f892085ff895bd4e6f9d1b308bebfaa538c7beb24766e1e64ef82a']
]
const records=frozen.map(([id,name,sha256])=>{
  const file=ext=>path.join(dir,id+ext)
  const bytes=fs.readFileSync(file('.txt'))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256)
  const text=bytes.toString('utf8')
  const data=JSON.parse(fs.readFileSync(file('.json'),'utf8'))
  const {brief,recipe,levels}=data
  assert.equal(text,data.text)
  assert.deepEqual(grade.recipe(recipe),levels)
  const input={text,brief,recipe}
  const before={mark:old.score(text,{brief,levels}),daily:old.daily(text),entertainment:old.entertainment(text)}
  for(const [key,value] of Object.entries(before))assert.deepEqual(value,data[key])
  const after=grade.evaluate(input)
  assert.deepEqual(after.daily,before.daily)
  assert.equal(after.mark.version,5)
  assert.equal(after.entertainment.version,2)
  for(const args of [['--input-json'],[file('.project.json')],[file('.txt'),'--brief',brief,'--recipe',recipe]]){
    const output=execFileSync(process.execPath,[plugin,...args,'--json'],{input:JSON.stringify(input),encoding:'utf8',windowsHide:true})
    assert.deepEqual(JSON.parse(output),after)
  }
  return {id,name,sha256,brief,recipe,levels,text,before,after}
})
const rows=[]
const add=(group,label,max,f)=>rows.push({group,label,max,values:records.map(d=>[f(d.before),f(d.after)])})
add('总览','xQc-Mark',100,d=>d.mark.score)
add('总览','Entertainment',100,d=>d.entertainment.score)
add('总览','日常开麦',100,d=>d.daily.score)
const first=records[0].after
for(const [j,r] of first.mark.rows.entries()){
  for(const d of records)assert.equal(d.before.mark.rows[j].weight,r.weight)
  add('xQc-Mark · 权重保留',r.label+' · '+r.weight+'%',100,d=>d.mark.rows[j].score)
}
for(const [j,r] of first.entertainment.detail.entries())add('Entertainment · 独立',r.label,r.max,d=>d.entertainment.detail[j].points)
add('Entertainment · 独立','有效分布',3,d=>d.entertainment.coverage.count)
for(const [j,r] of first.mark.rows.entries())for(const [k,c] of (r.checks||[]).entries())
  add(r.label,c.label,c.max,d=>d.mark.rows[j].checks[k].points)
for(const [j,c] of first.mark.detail.entries())add('直播语流 · 相似度',c.label,100,d=>d.mark.detail[j].similarity)
for(const [j,c] of first.daily.detail.entries())add('日常开麦 · 相似度',c.label,100,d=>d.daily.detail[j].similarity)
const title='xQc-Mark 5 · 四稿重评'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cell=([a,b])=>a===b?'<td>'+a+'</td>':'<td><span>'+a+' → </span><b class="'+(a<b?'up':'down')+'">'+b+'</b></td>'
const book=records.map(d=>'<details><summary>'+esc(d.name)+'　'+d.after.mark.score+' / 100</summary><p class="hash">'+esc(d.recipe)+'<br>SHA-256　'+d.sha256+'</p><pre>'+esc(d.text)+'</pre>'+
  [d.before,d.after].map((q,j)=>'<details '+(j?'open':'')+'><summary>xQc-Mark '+q.mark.version+'　·　Entertainment '+(q.entertainment.version||1)+'</summary>'+
    [...q.mark.rows,...q.entertainment.detail].map(r=>'<article><b>'+esc(r.label)+'　'+(r.score??r.points??'—')+' / '+(r.max||100)+'</b>'+
      (r.checks||[r]).map(c=>'<p>'+(c.max&&r.checks?esc(c.label)+'　'+c.points+'/'+c.max:esc(c.evidence||c.reason||''))+
        (c.quote?'<br><i>'+(c.paragraph?'第 '+c.paragraph+' 段　':'')+esc(c.quote)+'</i>':'')+'</p>').join('')+'</article>').join('')+'</details>').join('')+'</details>').join('')
const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+
  'body{background:#111512;color:#f0f5e9;font:15px/1.6 "Segoe UI","Microsoft YaHei",sans-serif;margin:auto;padding:28px 14px 80px;max-width:1030px}h1{margin:8px 0;font-size:clamp(24px,4vw,36px)}h2{margin-top:35px}h3{color:#c0f185;letter-spacing:2px;font:600 14px monospace}a,.up{color:#c0f185}.down{color:#ffd185}span,i,p{color:#b8c8bf}div{overflow:auto;max-height:76vh;border:1px solid #3e493f;border-radius:10px}table{border-collapse:separate;border-spacing:0;width:100%;font-variant-numeric:tabular-nums}th,td{text-align:right;white-space:nowrap;background:#191e1b;padding:9px 14px;border-bottom:1px solid #303a33}td:first-child,th:first-child{text-align:left;position:sticky;left:0}th{background:#304336;position:sticky;top:0;z-index:2}th:first-child{z-index:3}th[colspan]{color:#ffcf87;background:#222e25;position:static}details{background:#1a221d;padding:12px 18px;border-radius:10px;border:1px solid #434f45;margin:10px 0}summary{font-weight:bold;cursor:pointer}article{margin-top:16px;border-top:1px solid #354138;padding:12px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.6 "Segoe UI",sans-serif}.hash{font:13px/1.7 monospace;overflow-wrap:anywhere}article p{margin:6px 0}i{color:#d1e7cb}@media(max-width:650px){td:first-child{position:static}td,th{padding:8px}details{padding:9px}}@media print{div{max-height:none;overflow:visible}*{color:black!important;background:white!important;font-size:10pt}}'+
  '</style><body><h3>MAX COOKING　/　933539</h3><h1>'+title+'</h1><strong>'+esc(records[0].brief)+'</strong><p>同一份 TXT 逐字校验，使用原简报和配方。箭头从旧版指向新版，单个数字表示两版相同。绿色表示上升，金色表示下降。节目效果与日常开麦单独展示。分数是规则估计。</p><div><table><thead><tr><th>分项 / 满分</th>'+records.map(d=>'<th>'+esc(d.name)+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map((r,i)=>(r.group!==rows[i-1]?.group?'<tr><th colspan="5">'+esc(r.group)+'</th></tr>':'')+'<tr><td>'+esc(r.label)+' / '+r.max+'</td>'+r.values.map(cell).join('')+'</tr>').join('')+
  '</tbody></table></div><h2>原稿与评分依据</h2><p>展开查看原句、段落和两版评分。U 衡量口吻是否匹配配方，I 看前后因果，C 看具体感受，E 看话题能否收回原要求。上下文和反讽仍可能漏判。</p>'+book+'</body></html>'
const csv=[['类别','指标','满分',...records.flatMap(r=>[r.name+' 旧',r.name+' 新'])],...rows.map(r=>[r.group,r.label,r.max,...r.values.flat()])]
const save=(ext,s)=>{
  const file=path.join(base,'mark5-933539.'+ext)
  if(process.argv.includes('--write'))fs.writeFileSync(file,s)
  else assert.equal(fs.readFileSync(file,'utf8')===s,true,'Changed report '+ext)
}
save('json',JSON.stringify({title,records,rows},null,2)+'\n')
save('csv','\uFEFF'+csv.map(r=>r.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
save('html',html)
console.log('Verified 4 TXT hashes, 4 archived reports, 12 independent CLI outputs and '+rows.length+' rows.')
for(const r of rows)console.log(r.label,r.values.map(([a,b])=>a===b?a:a+'→'+b).join(' | '))
