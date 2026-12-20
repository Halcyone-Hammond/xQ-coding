function setupMark($,project){
  const dialog=$('#markDialog'),input=$('#markInput'),text=$('#markText'),brief=$('#markBrief')
  const recipe=$('#markRecipe'),body=$('#markBody'),report=$('#markReport'),status=$('#markStatus')
  const node=(tag,content,cls)=>{
    const el=document.createElement(tag)
    if(content!==undefined)el.textContent=content
    if(cls)el.className=cls
    return el
  }
  function clearResult(){
    report.hidden=true
    status.textContent='只分析这里的副本。编辑或清空不会修改神谕。'
  }
  function load(){
    const p=project()
    text.value=p.draft?.text||''
    brief.value=p.brief.text||''
    recipe.checked=Boolean(text.value)
    $('#markLevels').textContent=Object.entries(p.levels).map(([k,v])=>k+v).join(' ')
    $('#loadMark').disabled=!p.draft?.text
    clearResult()
  }
  function row(item){
    const section=node('details')
    const heading=node('summary')
    const rail=node('span',undefined,'markRail')
    const ink=node('i')
    ink.style.width=(item.score||0)+'%'
    if(item.score<60)ink.className='weak'
    rail.append(ink)
    heading.append(node('span',item.label),rail,node('b',item.score??'—'))
    section.append(heading)
    if(item.checks){
      const points=item.checks.reduce((s,c)=>s+c.points,0)
      section.append(node('p','权重 '+item.weight+(points>item.score?' · 含写作指令，封顶 '+item.score+' 分':'')))
      const list=node('ol',undefined,'markChecks')
      for(const check of item.checks){
        const li=node('li')
        li.append(node('b',check.points+' / '+check.max),node('span',check.label+(check.paragraph?' · 第 '+check.paragraph+' 段':'')))
        if(check.quote)li.append(node('q',check.quote))
        if(check.tip)li.append(node('small',check.tip,'markTip'))
        list.append(li)
      }
      section.append(list)
    }else{
      section.append(node('p','权重 '+item.weight+' · '+item.evidence))
      if(item.tip)section.append(node('p',item.tip,'markTip'))
    }
    return section
  }
  const fmt=value=>Array.isArray(value)?value.map(n=>Math.round(n*100)).join(' / '):value.toFixed(1)
  function run(){
    const p=project()
    const options={brief:brief.value.trim(),...(recipe.checked?{levels:p.levels,fixed:p.brief.fixed}:{})}
    let result
    try{result=XqcMark.score(text.value,options)}catch(err){
      clearResult()
      status.textContent=err.message
      input.open=true
      text.focus()
      return
    }
    input.open=false
    status.textContent=result.short?'短稿可用证据较少，分数仅供参考。':''
    $('#markScore').textContent=result.score.toFixed(1)
    $('#markBasis').textContent=result.total+(result.english?' 词':' 字词')+' · 有效权重 '+result.weight+'/100'+
      (result.ceiling<result.base?' · 封顶 '+result.ceiling+' 分':'')+(result.english?'':' · 未比对英文语流')
    $('#markContext').textContent=recipe.checked?$('#markLevels').textContent:'未套用配方'
    const fun=XqcMark.entertainment(text.value)
    $('#markFun').open=false
    $('#markFun').hidden=fun.score===null
    $('#funScore').textContent=fun.score??'—'
    $('#funAbout').textContent='只看主讲和接话。每项最多 25 分。长稿按主讲字词分三段，碎嘴、节奏和反应集中在一处会折算。'+fun.note
    const grid=node('div',undefined,'funGrid')
    for(const item of fun.detail){
      const card=node('section')
      card.append(node('b',item.points+' / 25'),node('strong',item.label),node('p',item.reason))
      if(item.quote)card.append(node('blockquote',item.quote))
      grid.append(card)
    }
    $('#funRows').replaceChildren(grid)
    const daily=XqcMark.daily(text.value)
    $('#markDaily').open=false
    $('#markDaily').hidden=daily.score===null
    $('#dailyTable').replaceChildren()
    if(daily.score!==null){
      $('#dailyScore').textContent=daily.score.toFixed(1)
      $('#dailyWords').textContent=' · '+daily.words+' 词'
      $('#dailyAbout').textContent='从正文中去掉识别到的动员和弹幕引语，保留主播自己的回应。对照 '+daily.samples+' 段日常英文字幕，共 '+daily.referenceWords.toLocaleString('en-US')+' 词。只比较语流，不计入总分。短稿容易受一两处断句影响。这里的连接词也统计 while、before、until 等时间和条件词。'
      const table=node('table')
      const head=node('tr')
      for(const label of ['指标','主讲','日常字幕','相似度'])head.append(node('th',label))
      table.append(head)
      for(const {label,value,reference,similarity} of daily.detail){
        const tr=node('tr')
        for(const v of [label,fmt(value).replaceAll(' / ','/'),fmt(reference).replaceAll(' / ','/'),similarity])tr.append(node('td',v))
        table.append(tr)
      }
      $('#dailyTable').append(table,node('p','停顿依次按 3、7、13 词分组，句长按 5、12、22 词分组。问句按每百句，其他频率按每百词。'))
    }
    $('#markIssues').replaceChildren(...result.flags.map(flag=>{
      const card=node('details')
      card.append(node('summary','第 '+flag.paragraph+' 段 · '+flag.label),node('blockquote',flag.quote),node('p',flag.tip))
      return card
    }))
    $('#markRows').replaceChildren(...result.rows.map(row))
    $('#markOrders').open=false
    $('#markOrders').hidden=!result.crew.passages.length
    $('#markPassages').replaceChildren(...result.crew.passages.map(({paragraph,amount,text})=>{
      const section=node('div')
      section.append(node('b','第 '+paragraph+' 段 · '+amount+' 字词'),node('blockquote',text))
      return section
    }))
    $('#markStats').hidden=!result.english
    $('#markStats').open=false
    $('#markTable').replaceChildren()
    if(result.english){
      const table=node('table')
      const head=node('tr')
      for(const label of ['指标','本稿','直播','课程','相似度'])head.append(node('th',label))
      table.append(head)
      for(const {label,value,stream,course,similarity} of result.detail){
        const tr=node('tr')
        for(const v of [label,fmt(value),fmt(stream),fmt(course),similarity])tr.append(node('td',v))
        table.append(tr)
      }
      $('#markTable').append(table,node('p','停顿按 3、7、13 词分组，句长按 5、12、22 词分组。四个数字分别为各组占比（%）。问句按每百句，其余频率按每百词统计。整稿沿用原有七个连词口径，便于与历史报告对照。'))
    }
    report.hidden=false
    body.scrollTop=0
  }
  function open(){
    load()
    dialog.showModal()
    if(text.value.trim())run()
    else{input.open=true;text.focus()}
    body.scrollTop=0
  }
  $('#openMark').onclick=$('#resultMark').onclick=open
  $('#runMark').onclick=run
  $('#loadMark').onclick=()=>{load();run()}
  $('#clearMark').onclick=()=>{
    text.value=brief.value=''
    recipe.checked=false
    clearResult()
    text.focus()
  }
  for(const el of [text,brief,recipe])el.oninput=clearResult
  dialog.onclose=()=>{
    text.value=brief.value=''
    $('#markIssues').replaceChildren()
    $('#markRows').replaceChildren()
    $('#markPassages').replaceChildren()
    $('#markTable').replaceChildren()
    $('#dailyTable').replaceChildren()
    $('#funRows').replaceChildren()
    $('#markInfo').open=false
    clearResult()
  }
}
