(()=>{
  'use strict'
  const $=id=>document.getElementById(id)
  const el=(tag,content,cls)=>{
    const node=document.createElement(tag)
    if(content!==undefined)node.textContent=content
    if(cls)node.className=cls
    return node
  }
  const modes={daily:'7.4.7.6.8.5.4',max:'10.4.7.6.8.5.4'}
  const fields=['body','brief','recipe','fixed']
  const tabs=[...document.querySelectorAll('nav button')]
  let answer=null,tab='main'
  function message(s,bad=false){
    $('msg').textContent=s
    $('msg').classList.toggle('error',bad)
  }
  function signal(score){
    $('signal').replaceChildren(...Array.from({length:10},(_,i)=>el('i','',i<Math.round(score/10)?'on':'')))
  }
  function reset(){
    answer=null
    $('count').textContent=$('body').value.length.toLocaleString()+' 字符'
    $('report').hidden=true
    $('empty').hidden=false
    $('rows').replaceChildren()
    for(const id of ['total','stream','fun'])$(id).textContent='—'
    $('weight').textContent='等待评分'
    $('readout').classList.remove('error')
    for(const [id,v] of Object.entries(modes))$(id).classList.toggle('on',$('recipe').value===v)
    try{
      const l=MarkGrade.recipe($('recipe').value)
      $('readout').textContent=l?Object.entries(l).map(([k,v])=>k+v).join('  '):'留空按 J7 评估语气，跳过 U。'
    }catch(err){
      $('readout').textContent=err.message
      $('readout').classList.add('error')
    }
    message('Ctrl / ⌘ + Enter 快速评分')
    signal(0)
  }
  function block(label,score,max,meta=''){
    const box=el('details'),header=el('summary'),name=el('span',label),bar=el('span',undefined,'bar')
    if(meta)name.append(el('small',meta))
    const percent=(score??0)*100/max,fill=el('i','',percent<70?'low':'')
    fill.style.width=percent+'%'
    bar.append(fill)
    header.append(name,bar,el('b',score==null?'—':score+(max===100?'':'/'+max)))
    const explain=el('div',undefined,'explain')
    box.append(header,explain)
    $('rows').append(box)
    return explain
  }
  function evidence(parent,data){
    if(data.quote)parent.append(el('blockquote',(data.paragraph?'第 '+data.paragraph+' 段　':'')+data.quote))
    if(data.tip)parent.append(el('p',data.tip,'tip'))
  }
  function show(key){
    if(!answer)return
    tab=key
    tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)))
    $('rows').replaceChildren()
    $('expand').textContent='全部展开'
    const {mark,daily,entertainment}=answer
    if(key==='main'){
      $('notice').textContent='点击分项查看依据。数字旁的 % 为原始权重，跳过项不参与加权。'+
        (mark.short?'短稿的证据有限。':'')+(mark.ceiling<100?'原始加权 '+mark.base+'，封顶 '+mark.ceiling+'。':'')
      for(const r of mark.rows){
        const p=block(r.label,r.score,100,r.weight+'%')
        if(r.checks){
          for(const c of r.checks){
            const line=el('div',undefined,'sub')
            line.append(el('span',c.label),el('b',c.points+'/'+c.max))
            p.append(line)
            evidence(p,c)
          }
          if(r.checks.reduce((sum,c)=>sum+c.points,0)>r.score)p.append(el('p',r.evidence))
        }else{
          p.append(el('p',r.evidence))
          evidence(p,r)
        }
        if(r.id==='cadence'&&mark.detail.length)for(const d of mark.detail)p.append(el('p',d.label+'　'+d.similarity))
      }
      if(mark.flags.length){
        const f=el('div',undefined,'explain')
        for(const x of mark.flags){f.append(el('div',x.label,'sub'));evidence(f,x)}
        $('rows').append(f)
      }
    }else if(key==='fun'){
      $('notice').textContent='每项 25 分，独立观察主讲表演。'+entertainment.note
      for(const r of entertainment.detail){
        const p=block(r.label,r.points,r.max)
        p.append(el('p',r.reason))
        evidence(p,r)
      }
    }else{
      $('notice').textContent=daily.score==null?'日常开麦仅对照英文语料，主讲需要至少 30 个英文词，汉字占比低于 15%。':'只看主讲语流，与 '+daily.samples+' 段日常开麦样本对照。各项为相似度。'
      const format=v=>Array.isArray(v)?v.map(n=>Number(n.toFixed(2))).join(' / '):Number(v.toFixed(2))
      for(const r of daily.detail){
        const p=block(r.label,r.similarity,100)
        p.append(el('p','本稿　'+format(r.value)),el('p','参考　'+format(r.reference)))
      }
    }
    $('expand').hidden=!$('rows').querySelector('details')
  }
  function score(){
    try{
      const data={text:$('body').value,brief:$('brief').value,recipe:$('recipe').value,fixed:$('fixed').value}
      answer=MarkGrade.evaluate(data)
      const {mark,daily,entertainment}=answer
      $('empty').hidden=true
      $('report').hidden=false
      $('total').textContent=mark.score
      $('weight').textContent='有效权重 '+mark.weight+' / 100'
      $('stream').textContent=daily.score??'—'
      $('fun').textContent=entertainment.score??'—'
      signal(mark.score)
      show('main')
      message('评分完成 · 展开分项可核对原句')
      if(window.innerWidth<=880)document.querySelector('.results').scrollIntoView({block:'start'})
    }catch(err){reset();message(err.message,true)}
  }
  function assign(input){
    $('body').value=input?.text||''
    for(const id of fields.slice(1))$(id).value=input?.[id]||''
    document.querySelector('.fixed').open=!!$('fixed').value
    reset()
  }
  $('open').onclick=()=>$('file').click()
  $('file').onchange=async e=>{
    const file=e.target.files[0]
    if(!file)return
    e.target.value=''
    try{
      if(file.size>6000000)throw Error('文件过大，请导入 6 MB 内的 TXT 或项目 JSON。')
      const raw=await file.text()
      if(/\.json$/i.test(file.name))assign(MarkGrade.read(JSON.parse(raw)))
      else assign(MarkGrade.read(raw))
      message('已载入 '+file.name+' · 请核对设置后评分')
    }catch(err){message(err instanceof SyntaxError?'无法解析 JSON，请检查文件。':err.message,true)}
  }
  fields.forEach(id=>$(id).oninput=reset)
  $('clear').onclick=()=>{assign();$('body').focus()}
  $('score').onclick=score
  tabs.forEach(b=>b.onclick=()=>show(b.dataset.tab))
  for(const [id,v] of Object.entries(modes))$(id).onclick=()=>{$('recipe').value=$('recipe').value===v?'':v;reset()}
  $('expand').onclick=()=>{
    const list=[...$('rows').querySelectorAll('details')],open=list.some(e=>!e.open)
    list.forEach(d=>d.open=open)
    $('expand').textContent=open?'全部折叠':'全部展开'
  }
  $('copy').onclick=async()=>{
    const str=MarkGrade.summary(answer)
    try{await navigator.clipboard.writeText(str);message('已复制分数')}
    catch{
      const field=el('textarea')
      field.value=str
      document.body.append(field);field.select()
      const ok=document.execCommand('copy')
      field.remove()
      message(ok?'已复制分数':'浏览器未允许复制，请保存 JSON。',!ok)
    }
  }
  $('download').onclick=()=>{
    const link=el('a'),url=URL.createObjectURL(new Blob([JSON.stringify(answer,null,2)],{type:'application/json'}))
    link.download='xQc-Mark-5.json';link.href=url;link.click()
    setTimeout(()=>URL.revokeObjectURL(url),5000)
    message('已导出评分 JSON，包含证据摘句。')
  }
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();score()}})
  reset()
})()
