(() => {
  'use strict'
  const engine = createTranslator(JUICERS)
  const io = projectStore(JUICERS, engine)
  const { order, attributes } = JUICERS
  const $ = selector => document.querySelector(selector)
  const cooking=createCooking($)
  const all = selector => [...document.querySelectorAll(selector)]
  const el = (tag, text = '', cls = '') => {
    const node = document.createElement(tag)
    node.textContent = text
    if (cls) node.className = cls
    return node
  }
  const examples = [
    engine.demo,
    '第一张留着，第二张重做……等等，第二张只换灯，椅子别动。',
    'Fix the login bug. Keep the existing API. Add one regression test.',
    'I need a xQc word generator.',
    '有人跟我说用 Meshy。那网格怎么进游戏？先别装插件。',
    '做一个面包店主页，主图要让人觉得可颂触手可及。',
    '设计一个稀有宝箱开箱镜头。不要字幕，其他玩家离很远也能认出来。',
    '修复播放器暂停后继续会从头播放的问题。',
    'Make my dash feel snappier.',
    'I wanna make a movie of my China trip, Macau only.',
    'Make a racing game where the only button is the brake.',
    'I want a horror short set in a laundromat. No monsters.',
    'Design a mug that makes my cheap tea feel expensive.',
    'Make a weather app for someone who never looks out the window.',
    'Make a voice recorder for people who forget why they walked into a room.'
  ]
  const copy = value => JSON.parse(JSON.stringify(value))
  const recipe = name => {
    const p = engine.makeRecipe()
    if (name === 'king') p.levels = engine.tune(p.levels, 'swarm-king')
    if (name === 'demo') p.levels = { J: 10, U: 2, I: 1, C: 9, E: 5, R: 7, S: 1 }
    if (name === 'max') p.levels = Object.fromEntries(order.map(k => [k, 10]))
    if (name === 'report') {
      p.levels = { J:10,U:4,I:6,C:6,E:6,R:10,S:8 }
      p.seed = 1812
    }
    if (name === 'rush') {
      p.levels = { J:9,U:4,I:7,C:6,E:8,R:9,S:8 }
      p.seed = 881801
    }
    return p
  }
  // Match the supplied front panel at power-on. Reset always restores the JSON defaults.
  let p = Object.assign(io.blank(), recipe('king'))
  if($('meta[name=mc-desktop]'))p.levels={...Everyday.levels}
  // Only commit the new roll together with a finished draft. Previews,
  // retakes, cancellation and failed requests keep the visible recipe.
  let seedFixed=false
  const rollSeed=()=> (p.seed+1+Math.floor(Math.random()*999999))%1000000
  const nextTake=()=>seedFixed?p:{...p,seed:rollSeed()}
  p.seed = Math.floor(Math.random()*1000000)
  let pendingImport = null
  let cooked = null
  let personaPreview = null
  const history = []
  let toastTimer
  function toast(message) {
    const box = $('#toast')
    box.textContent = message
    if (box.showPopover) {
      if (box.matches(':popover-open')) box.hidePopover()
      box.showPopover()
    }
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      if (box.hidePopover && box.matches(':popover-open')) box.hidePopover()
      box.textContent = ''
    }, 2600)
  }
  function checkpoint() {
    history.push({project:copy(p),personaPreview,seedFixed})
    if (history.length > 45) history.shift()
    all('[data-act=undo]').forEach(b => b.disabled = false)
  }
  function update(patch,fixed=seedFixed) {
    checkpoint()
    seedFixed=fixed
    if (patch.levels) personaPreview=null
    Object.assign(p, patch)
    render()
  }
  function undo() {
    if (!history.length) return
    const previous = history.pop()
    p = previous.project
    seedFixed = previous.seedFixed
    personaPreview = previous.personaPreview
    if (engine.over(p)) $('#result').close()
    render()
    toast('已撤销')
  }
  const demoMode = () => !p.brief.text.trim()
  const usingModel = () => ai.enabled() && !demoMode() && !VoiceMix.localOnly(p)
  const getBrief = () => demoMode() ? { ...p.brief, text:engine.demo } : p.brief
  const paragraphs = text=>text.split(/\n{2,}/)
  const stale = ()=>p.draft && io.source(p)!==p.draft.source
  const locked = ()=>Object.keys(p.locks).length>0
  function localDraft(data,take=p) {
    const parts=paragraphs(data.text)
    for (const [index,value] of Object.entries(p.locks)) {
      if (!parts[index-1] || stale()) return null
      parts[index-1]=value
    }
    const model=VoiceMix.localOnly(take)?'纯 xQcify · 本地词库':''
    return {text:parts.join('\n\n'),kind:'local',model,edited:false,notice:data.notice,source:io.source(take),tuning:io.tuning(take),cookedCode:io.code(take)}
  }
  function randomSeed() {
    if (cooking.busy()) return
    if (!p.levels.S || usingModel() || p.draft?.kind==='model') {
      const seed=rollSeed()
      update({seed},true)
      return toast('种子 '+seed+(p.levels.S?' · 重新生成后生效':' · S0 已关闭 COOK'))
    }
    const current=(cooked || engine.compile(p,getBrief())).text
    let next
    for (let i=0; i<18; i++) {
      const seed=Math.floor(Math.random()*1000000)
      const alt=engine.compile({...p,seed},getBrief())
      if (alt.text!==current) {
        next=seed
        if (alt.text.split('\n')[0]!==current.split('\n')[0]) break
      }
    }
    if (next===undefined) return toast('这条简译没有其他演法，可提高 E 或更换简报。')
    checkpoint()
    p.seed=next
    seedFixed=true
    if ($('#result').open && p.draft?.kind==='local' && !stale()) {
      const replacement=localDraft(engine.compile(p,getBrief()))
      if (replacement) p.draft=replacement
      else toast('锁定段落超出了新稿段数，已保留原稿。')
    }
    render()
    toast('种子 '+p.seed+(p.draft && io.tuning(p)!==p.draft.tuning?' · 重新生成后生效':''))
  }
  function toggleQ() {
    checkpoint()
    p.primalRage=!p.primalRage
    if (p.draft && !stale()) {
      const from=cooked?paragraphs(p.primalRage?cooked.clean:cooked.duck):[]
      const to=cooked?paragraphs(p.primalRage?cooked.duck:cooked.clean):[]
      const before=p.draft.text
      let n=0
      p.draft.text=before.split(/(\n{2,})/).map(piece=>{
        if (piece.startsWith('\n\n')) return piece
        n++
        if (p.locks[n]) return piece
        if (p.draft.kind==='local' && piece===from[n-1]) return to[n-1]
        if (p.draft.kind==='model' && !p.draft.edited) {
          const changed=engine.emphasis(piece,p.primalRage,p.brief)
          return engine.emphasis(changed,!p.primalRage,p.brief)===piece ? changed : piece
        }
        return piece
      }).join('')
      if (before===p.draft.text) toast('已切换 Q，当前正文没有可替换的语气词。')
    }
    render()
  }

  function setArt(node, entry) {
    node.dataset.face = entry.id
    node.src = personaArt(JuicePersonas.all.indexOf(entry))
    node.alt = entry.icon
  }

  // Five-column bitmap lettering drawn as a single path, with an accessible text equivalent.
  const glyphs = {
    A:'7e0909097e', B:'7f49494936', C:'3e41414122', D:'7f4141221c', E:'7f49494941',
    F:'7f09090901', G:'3e4141497a', H:'7f0808087f', I:'00417f4100', K:'7f08142241',
    L:'7f40404040', M:'7f020c027f', N:'7f0408107f', O:'3e4141413e', P:'7f09090906',
    R:'7f09192946', S:'4649494931', T:'01017f0101', U:'3f4040403f', V:'1f2040201f',
    W:'7f2018207f', Y:'0304780403', J:'2040413f01', Q:'3e4151215e', X:'6314081463', Z:'6151494543'
  }
  function pixelTitle(word) {
    let path = '', x = 0
    for (const ch of word.toUpperCase()) {
      if (ch === ' ') { x += 3; continue }
      for (const col of (glyphs[ch]||'0201510906').match(/../g)) {
        for (let y = 0; y < 7; y++) if (parseInt(col, 16) & (1 << y)) path += `M${x} ${y}h1v.95h-1Z`
        x++
      }
      x++
    }
    $('#title').innerHTML = `<svg viewBox="0 0 ${x - 1} 7" aria-hidden="true"><path d="${path}"/></svg>`
    $('#title').append(el('span', word, 'sr'))
  }
  let lastPersona
  function renderScreens() {
    const active = JuicePersonas.pick(p.levels)
    const max = engine.affixes(p.levels)
    const god = max.length === order.length
    if (lastPersona !== active) {
      lastPersona = active
      const all = JuicePersonas.all, current = all.indexOf(active)
      setArt($('#portrait'),active)
      pixelTitle(active.title)
      $('#trigger').textContent = 'CH '+String(current+1).padStart(2,'0')+' / '+all.length
      // One other channel in every energy band. The current band advances
      // one position within its row, so every portrait stays reachable.
      const width=all.length/JuicePersonas.groups.length
      for (const [index, button] of Array.from($('#channels').children).entries()) {
        const offset = current%width
        const other = all[index*width+(offset+Number(index===Math.floor(current/width)))%width]
        setArt(button.querySelector('.art'), other)
        button.querySelector('.name').textContent = other.title.toUpperCase()
        button.querySelector('.req').textContent = other.name+' · J'+other.levels.J
        button.dataset.target = other.id
        button.title = '套用 '+other.name+' · '+order.map(k=>k+other.levels[k]).join(' ')
        button.setAttribute('aria-label', button.title)
      }
    }
    $('#affixes').textContent = god ? 'PROMPT GODHOOD ACHIEVED' : ''
    $('#trigger').title = max.join(' · ')
    $('#quip').textContent = p.levels.S ? active.line : 'S0  /  COOK OFF'
    $('#quip').title = active.description
    $('#static').hidden = p.levels.R!==2
  }

  const hints=Object.fromEntries(order.map(k=>[k,attributes[k].summary+'。'+attributes[k].description]))
  for (let index = 0; index < 4; index++) {
    const button = el('button', '', 'channel')
    button.innerHTML = '<img class="art" alt=""><span class="name"></span><span class="req"></span>'
    button.onclick = () => applyPersona(JuicePersonas.all.find(entry=>entry.id===button.dataset.target))
    $('#channels').append(button)
  }
  const controls = {}
  for (const key of order) {
    const { name, zh, min=1 } = attributes[key]
    const span=10-min
    const clamp=n=>Math.max(min,Math.min(10,n))
    const strip = el('div', '', 'strip')
    strip.dataset.key = key
    strip.title = name + ' · ' + zh + '\n' + hints[key]
    strip.innerHTML = `
      <button class="key" aria-label="${key} · ${attributes[key].summary}" aria-haspopup="dialog"><b>${key}</b><span>${name.toUpperCase()}</span></button>
      <div class="fader" role="slider" aria-orientation="vertical" tabindex="0" aria-label="${name} ${zh}" aria-valuemin="1" aria-valuemax="10">
        <div class="rail"><div class="handle"></div></div>
      </div>
      <div class="readout">
        <button class="nudge down" aria-label="降低 ${name}">−</button>
        <output></output>
        <button class="nudge up" aria-label="提高 ${name}">+</button>
      </div>
      <div class="level"></div>`
    const fader = strip.querySelector('.fader')
    const rail = fader.querySelector('.rail')
    fader.setAttribute('aria-valuemin',min)
    const lights = Array.from({ length:span+1 }, (_, i) => {
      const tick = el('i', [min,5,10].includes(i+min) ? String(i+min) : '')
      tick.style.bottom = (i / span) * 100 + '%'
      rail.append(tick)
      return tick
    })
    controls[key] = { strip, fader, lights, min, span }
    function set(n, save = true) {
      if (p.levels[key] === clamp(n)) return
      if (save) checkpoint()
      p.levels[key] = clamp(n)
      render()
    }
    strip.querySelector('.down').onclick = () => set(p.levels[key] - 1)
    strip.querySelector('.up').onclick = () => set(p.levels[key] + 1)
    fader.onkeydown = event => {
      const n = p.levels[key]
      const keys = { ArrowUp:n+1, ArrowRight:n+1, ArrowDown:n-1, ArrowLeft:n-1,
        PageUp:n+2, PageDown:n-2, Home:min, End:10 }
      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault()
        set(keys[event.key])
      }
    }
    let drag
    function track(event) {
      if (!drag || event.pointerId !== drag.id) return
      const step = clamp(min + Math.round((drag.bottom - event.clientY + drag.offset) * span / drag.height))
      if (step === p.levels[key]) return
      if (!drag.changed) checkpoint()
      drag.changed = true
      set(step, false)
    }
    fader.onpointerdown = event => {
      if (event.button !== 0 || !event.isPrimary) return
      fader.setPointerCapture(event.pointerId)
      fader.focus({ preventScroll:true })
      const {bottom, height} = rail.getBoundingClientRect()
      const center = bottom - (p.levels[key] - min) * height / span
      const offset = event.target.closest('.handle') ? event.clientY - center : 0
      drag = { bottom, height, offset, id:event.pointerId }
      track(event)
    }
    fader.onpointermove = track
    fader.onpointerup = event => { track(event); drag = null }
    fader.onlostpointercapture = fader.onpointercancel = () => { drag = null }
    $('#strips').append(strip)
    const heading=el('b',key+' · '+zh)
    heading.id='help-'+key
    fader.setAttribute('aria-description',hints[key])
    $('#guideList').append(heading,el('span',hints[key]))
    strip.querySelector('.key').onclick=()=>{
      all('#guideList b').forEach(node=>node.classList.toggle('active',node===heading))
      $('#guide').showModal()
      heading.scrollIntoView({block:'center'})
    }
  }
  function renderControls() {
    for (const key of order) {
      const { strip, fader, lights, min, span } = controls[key]
      const n = p.levels[key]
      const level = attributes[key].levels[n]
      if (fader.getAttribute('aria-valuenow') === String(n)) continue
      if (key==='J') strip.dataset.juice=String(n)
      fader.setAttribute('aria-valuenow', n)
      fader.setAttribute('aria-valuetext', n + ' · ' + level)
      fader.style.setProperty('--position', ((n - min) * 100 / span) + '%')
      lights.forEach((light, i) => light.classList.toggle('lit', n>0 && i+min<=n))
      strip.querySelector('output').textContent = n
      strip.querySelector('.level').textContent = level
      strip.querySelector('.up').disabled = n === 10
      strip.querySelector('.down').disabled = n === min
    }
    $('#rage').setAttribute('aria-pressed', p.primalRage)
    $('#rageName').textContent = p.primalRage ? 'PRIMAL RAGE' : 'CLEAN'
    $('#rage').setAttribute('aria-label', 'Q · 脏口过滤 · ' + (p.primalRage ? 'PRIMAL RAGE · DUCKING' : 'CLEAN'))
    $('#qResult').textContent = p.primalRage ? 'Q · DUCKING' : 'Q · CLEAN'
    $('#qResult').setAttribute('aria-pressed', p.primalRage)
    for (const name of ['mode','language']) {
      all('[data-' + name + ']').forEach(b => b.setAttribute('aria-pressed', b.dataset[name] === p[name]))
    }
    $('#seed').value = p.seed
    $('#seedMode').textContent=seedFixed?'固定':'随机'
    $('#seedMode').setAttribute('aria-pressed',seedFixed)
    $('#seedMode').title=seedFixed?'已固定当前种子，点击恢复每次 COOK 随机':'每次 COOK 换种子，点击固定当前数值'
    all('[data-act=undo]').forEach(b => b.disabled = !history.length)
    const excess = engine.over(p)
    $('#points').textContent = engine.total(p.levels) + '/' + (JUICERS.modes[p.mode].pointCap ?? 70)
    $('#points').classList.toggle('excess', Boolean(excess))
    $('#limit').hidden = !excess && p.levels.S>0
    $('#cook').disabled=Boolean(excess || !p.levels.S)
    $('#cook').setAttribute('aria-disabled', $('#cook').disabled)
    $('#cook').title=!p.levels.S?'S0 · COOK 已关闭':'COOK · '+ai.label()+' (Ctrl + Enter)'
    if (!p.levels.S) $('#limit').textContent='S0 · 没有 AI，COOK 已关闭。把 Swarm 调到 1 或以上即可生成。'
    else if (excess) {
      const back = el('button','返回 Tibo Reset')
      back.onclick = () => update({ mode:'tibo-reset' })
      $('#limit').replaceChildren('Seedance Mode 超出 ' + excess + ' 点，请先降低推子。', back)
    }
  }

  function render() {
    ai.sync()
    if ($('#prompt').value !== p.brief.text) $('#prompt').value = p.brief.text
    $('#openBrief').classList.toggle('has-brief', Boolean(p.brief.fixed))
    // Auditioning the seven levels must not replace an existing local draft.
    if (personaPreview && order.some(k=>p.levels[k]!==personaPreview.levels[k])) personaPreview=null
    cooked = personaPreview || usingModel() || !p.levels.S ? null : engine.compile(p, getBrief())
    $('#lastDraft').hidden=!p.draft
    $('#lastDraft').textContent=(stale()?'上次输出待复核':'查看正文')+'  ·  OUTPUT ↗'
    renderControls()
    syncPersona()
    renderScreens()
    if ($('#result').open) renderResult()
  }
  all('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close())
  all('[data-act=random]').forEach(b => b.onclick = randomSeed)
  all('[data-act=undo]').forEach(b => b.onclick = undo)
  for (const key of ['mode', 'language']) {
    all('[data-' + key + ']').forEach(b => b.onclick = () => {
      if (b.dataset[key] === p[key]) return
      update({ [key]: b.dataset[key] })
      if (engine.over(p)) toast('超出 ' + engine.over(p) + ' 点，可调低推子或返回 Tibo Reset')
    })
  }
  $('#seedMode').onclick = () => update({},!seedFixed)
  $('#seed').onchange = e => {
    if (/^\d{1,9}$/.test(e.target.value)) update({ seed:Number(e.target.value) },true)
    else { e.target.value = p.seed; toast('请使用 1 至 9 位数字') }
  }
  $('#rage').onclick = $('#qResult').onclick = toggleQ
  $('#help').onclick = () => {
    all('#guideList b').forEach(node=>node.classList.remove('active'))
    $('#guide').showModal()
    $('#guide .body').scrollTop=0
  }
  document.addEventListener('keydown', e => {
    if (e.repeat || e.isComposing || e.keyCode === 229 || e.defaultPrevented) return
    const dialog = $('dialog[open]')
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      if (!dialog) {
        e.preventDefault()
        if(e.target===$('#seed'))e.target.blur()
        cook()
      }
      else if (dialog === $('#briefDialog')) { e.preventDefault(); applyBrief(); cook() }
      return
    }
    if (dialog && dialog !== $('#result')) return
    if (e.target.closest('input,textarea,select,[contenteditable]') || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return
    if (e.key.toLowerCase() === 'q') {
      e.preventDefault()
      toggleQ()
    }
  })
  function changeBrief(brief) {
    personaPreview=null
    p.brief = brief
    render()
  }
  let typing = false
  $('#prompt').onblur = () => { typing = false }
  $('#prompt').oninput = e => {
    if (!typing) checkpoint()
    typing = true
    changeBrief({ ...p.brief, text:e.target.value })
  }
  const briefFields={text:'#longText',fixed:'#fixed'}
  const readBrief=()=>({text:$('#longText').value,fixed:$('#fixed').value})
  function describe() {
    $('#changeNote').textContent=locked()?'修改原文或不可改项后，请先复核锁段。':''
  }
  $('#openBrief').onclick = () => {
    for (const [key, selector] of Object.entries(briefFields)) $(selector).value = p.brief[key]
    describe()
    $('#briefDialog').showModal()
  }
  $('#briefDialog').oninput = describe
  for(const {name,text} of RICH_BRIEFS){
    const sample=el('button',name)
    sample.dataset.example=examples.length
    examples.push(text)
    $('#richBriefs').append(sample)
  }
  all('[data-example]').forEach(b => b.onclick = () => {
    $('#longText').value = examples[b.dataset.example]
    $('#fixed').value = ''
    describe()
  })
  function applyBrief() {
    checkpoint()
    changeBrief(readBrief())
    $('#briefDialog').close()
  }
  $('#applyBrief').onclick = applyBrief

  function allowExport(text) {
    return !/\b(?:fuck(?:ing|ed|er|s)?|shit(?:ty)?|bitch|cunt|motherfucker)\b|操你|他妈的|傻逼/i.test(text) ||
      confirm('内容含有可能不适合播出的原话，已原样保留。检查后仍要导出吗？')
  }
  async function clipboard(text) {
    if (!allowExport(text)) return
    try {
      await navigator.clipboard.writeText(text)
      toast('已复制')
    } catch {
      const field = $('#manual textarea')
      field.value = text
      $('#manual').showModal()
      field.focus()
      field.select()
    }
  }
  function download(name, text, json = false) {
    if (!allowExport(text)) return
    const link = el('a')
    const blob = new Blob([text], { type: (json ? 'application/json' : 'text/plain') + ';charset=utf-8' })
    link.href = URL.createObjectURL(blob)
    link.download = 'MAX-COOKING-' + name + (json ? '.json' : '.txt')
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }

  function recipeText(data) {
    const names = order.map(k => k + data.levels[k] + ' ' + attributes[k].levels[data.levels[k]]).join(' · ')
    return io.code(data) + '\n' + JuicePersonas.pick(data.levels).title + '  /  ' + engine.total(data.levels) + ' pts\n' + names
  }
  function clearPreview() {
    $('#previewData').textContent = ''
    $('#import').disabled = true
    pendingImport = null
  }
  $('#openRecipe').onclick = () => {
    $('#current').textContent = recipeText(p)
    $('#importText').value = ''
    clearPreview()
    $('#recipeDialog').showModal()
  }
  $('#dailyLevels').textContent=order.map(k=>k+Everyday.levels[k]).join('  ')
  $('#voiceLevels').textContent=order.map(k=>k+VoiceMix.preset[k]).join('  ')
  $('#voicePreset').onclick=()=>{
    update({levels:{...VoiceMix.preset}})
    $('#recipeDialog').close()
    toast('纯 xQcify · 保留原文，不调用模型')
  }
  $('#dailyPreset').onclick=()=>{
    applyPersona({name:'日常 xQc',levels:Everyday.levels},true)
    $('#recipeDialog').close()
  }
  all('[data-preset]').forEach(button => button.onclick = () => {
    update(recipe(button.dataset.preset),['report','rush'].includes(button.dataset.preset))
    $('#recipeDialog').close()
    toast('已载入参数，简报不变')
  })
  $('#copyCode').onclick = () => clipboard(io.code(p))
  $('#saveProject').onclick = () => download('project-' + p.seed, JSON.stringify(p, null, 2), true)
  $('#importText').oninput = clearPreview
  $('#browse').onclick = () => $('#projectFile').click()
  $('#projectFile').onchange = async e => {
    const file = e.target.files[0]
    if (!file) return
    clearPreview()
    e.target.value = ''
    try {
      if (file.size > 10000000) throw new Error('项目文件过大，请选择小于 10 MB 的文件。')
      $('#importText').value = await file.text()
      preview()
    } catch (error) { $('#previewData').textContent = error.message }
  }
  function preview() {
    clearPreview()
    try {
      pendingImport = io.parse($('#importText').value)
      const { legacy, full, previous, data } = pendingImport
      $('#previewData').textContent = [
        legacy && 'SPECIAL 迁移预览 · U 取 4，S 沿用旧动员强度。',
        previous && '旧版项目 · 仅取原主稿作草稿，请重新翻译。原文件保留。',
        full && data.draft?.text.slice(0,140),
        recipeText(data), full ? '完整项目将替换当前简报与锁段，可撤销。' : '仅替换调音参数，保留当前简报。',
        full && data.brief.text.slice(0, 240)
      ].filter(Boolean).join('\n')
      $('#import').disabled = false
    } catch (error) { $('#previewData').textContent = error.message }
    $('#previewData').scrollIntoView({ block:'nearest' })
  }
  $('#preview').onclick = preview
  $('#import').onclick = () => {
    if (!pendingImport) return
    const { full, data } = pendingImport
    const { brief, locks, draft, ...settings } = data
    if (full) ai.reset()
    update(full ? data : settings,true)
    $('#recipeDialog').close()
    toast('已导入')
  }

  function showDraft() {
    if (!p.draft) return
    const dialog=$('#result')
    if (!dialog.open) dialog.showModal()
    renderResult()
  }
  function reveal() {
    showDraft()
    output.setSelectionRange(0,0)
    output.scrollTop=0
    $('#result .body').scrollTop=0
    cooking.descend()
  }
  function fallback(take) {
    if (!p.levels.S || locked() || (p.draft?.edited && !stale())) return null
    const draft=localDraft(engine.compile(take,getBrief()),take)
    if (draft) draft.model='离线备用稿'
    return draft
  }
  // Variants use only the current visible model fields or the current
  // offline recipe. Neither the reply nor its replay state goes into exports.
  let session=null
  function canRemix(draft){
    return Boolean(session && session.seen.has(draft.text) && session.model===draft.model &&
      !draft.edited && !locked() && !stale() && !demoMode() && p.levels.S &&
      p.primalRage===session.duck && io.tuning(p)===draft.tuning && !engine.over(p))
  }
  $('#remix').onclick=()=>{
    if(!p.draft || cooking.busy() || !canRemix(p.draft))return
    const take=session
    for(let n=0;n<12;n++){
      const variation=++take.index
      const data=take.replay?OpenCode.parse(take.replay,p,variation):engine.compile(p,getBrief(),variation)
      if(!data || !data.text || engine.unsafe(data.text) || take.seen.has(data.text))continue
      checkpoint()
      take.seen.set(data.text,variation)
      p.draft={...p.draft,...data}
      render()
      toast('只换碎嘴 · 未请求模型')
      return
    }
    toast('这条的演法都试过了，可撤销或重抽种子。')
  }
  function accept(data,model,replay,seed) {
    checkpoint()
    p.seed=seed
    const script=engine.plan(p)
    personaPreview=null
    p.draft=model?{...data,kind:'model',model,source:io.source(p),tuning:io.tuning(p),cookedCode:io.code(p),edited:false}:data
    session=(!model || replay) && p.levels.J>=7 && !demoMode() &&
      (script?.juice || script?.quick || VoiceMix.localOnly(p) || VoiceMix.focus(p)) && !locked() &&
      p.draft.model!=='离线备用稿'?{model:p.draft.model,replay,duck:p.primalRage,index:0,seen:new Map([[p.draft.text,0]])}:null
    render()
    reveal()
  }
  async function offline() {
    if (!p.levels.S || cooking.busy()) return
    const take=nextTake()
    const fresh=localDraft((take===p && cooked) || engine.compile(take,getBrief()),take)
    if (!fresh) {
      toast('锁定段落与当前简报或段数有冲突，请核对并解锁。')
      return showDraft()
    }
    const before=OpenCode.basis(p)
    const done=cooking.start(ai.label(),()=>toast('已取消，保留原稿。'))
    if (!await done() || before!==OpenCode.basis(p)) return
    accept(fresh,null,null,take.seed)
  }
  function cook() {
    if (cooking.busy()) return
    if (!p.levels.S) return toast('S0 · 把 Swarm 调到 1 或以上即可生成。')
    if (engine.over(p)) {
      toast('Seedance Mode 超出 '+engine.over(p)+' 点，请降低推子或返回 Tibo Reset')
      $('#limit').scrollIntoView({block:'nearest'})
      return
    }
    if (stale() && locked()) return showDraft()
    if (usingModel()) return ai.generate()
    offline()
  }
  $('#cook').onclick=()=>cook()
  $('#lastDraft').onclick=showDraft
  $('#useDemo').onclick=()=>{
    checkpoint()
    p.brief=getBrief()
    p.draft.source=io.source(p)
    render()
  }
  $('#regenerate').onclick=cook
  const output=$('#output')
  const currentPara=()=>paragraphs(output.value.slice(0,output.selectionStart)).length
  function indicate() {
    const n=currentPara()
    const pinned=Boolean(p.locks[n])
    $('#lockPara span').textContent=(pinned?'解锁第 ':'锁定第 ')+n+' 段'
    $('#lockPara').setAttribute('aria-pressed',pinned)
    $('#lockPara').disabled=!paragraphs(output.value)[n-1]?.trim() || (!pinned && stale())
  }
  function toggleLock(n) {
    if (!p.draft) return
    checkpoint()
    if (p.locks[n]) delete p.locks[n]
    else p.locks[n]=paragraphs(p.draft.text)[n-1]
    render()
  }
  $('#lockPara').onclick=()=>toggleLock(currentPara())
  for (const event of ['click','keyup','select','selectionchange']) output.addEventListener(event,indicate)
  let editing=false
  output.onblur=()=>{editing=false}
  output.oninput=()=>{
    const parts=paragraphs(output.value)
    if (Object.entries(p.locks).some(([n,v])=>parts[n-1]!==v)) {
      const cursor=output.selectionStart
      output.value=p.draft.text
      output.setSelectionRange(cursor,cursor)
      toast('这次编辑会改变锁段或其位置，请先解锁。')
      return
    }
    if (!editing) checkpoint()
    editing=true
    p.draft.text=output.value
    p.draft.edited=true
    renderResult()
  }
  $('#copyText').onclick=()=>clipboard(p.draft.text)
  $('#copySettings').onclick=()=>clipboard(io.settings(p.draft))
  $('#saveText').onclick=()=>download('prompt-'+p.seed,p.draft.text)
  function renderResult() {
    const draft=p.draft
    if (!draft) return $('#result').close()
    if (output.value!==draft.text) {
      output.value=draft.text
      output.scrollTop=0
      output.setSelectionRange(0,0)
    }
    $('#resultHeading').textContent=demoMode()?'示例预览':'xQc 神谕'
    $('#copySettings').disabled=!draft.cookedCode
    const source=draft.kind==='legacy'?'旧版':draft.model||'离线'
    const remix=canRemix(draft)
    $('#remix').hidden=!remix
    const variation=remix && session.seen.get(draft.text)
    $('#resultBadge').textContent=[source,variation?'本地变奏 '+variation:'',draft.edited?'已编辑':'',io.tuning(p)===draft.tuning?'':'待复核'].filter(Boolean).join(' · ')
    $('#useDemo').hidden=!demoMode() || stale()
    $('#locked').replaceChildren(...Object.keys(p.locks).map(n=>{
      const button=el('button','第 '+n+' 段 ×')
      button.title='解锁第 '+n+' 段'
      button.onclick=()=>toggleLock(n)
      return button
    }))
    indicate()
    const outOfDate=io.tuning(p)!==draft.tuning
    const next=ai.label()
    $('#regenerate').title=next
    $('#regenerate').textContent=usingModel() && draft.model==='离线备用稿'?'重试模型':'重新生成'
    $('#regenerate').setAttribute('aria-label',$('#regenerate').textContent+' · '+next)
    const warn=stale() ? (locked()?'简报或语言已改变，锁段需复核。请解锁后重新生成。':'简报或语言已改变，请复核原稿或重新生成。') :
      outOfDate ? '参数已调整，重新生成后生效。' : ''
    const unsafe=engine.unsafe(draft.text)
    $('#outputNotice').textContent=[warn,draft.notice,unsafe?'含强粗口，请修改后导出。':'',
      !warn && draft.edited?'重抽或重新生成会覆盖未锁定的编辑，可撤销。':''].filter(Boolean).join('\n')
    $('#outputNotice').classList.toggle('alert',Boolean(warn || unsafe))
    $('#regenerate').disabled=Boolean(!p.levels.S || engine.over(p) || stale() && locked())
    $('#result [data-act=random]').disabled=Boolean(stale())
    $('#copyText').disabled=$('#saveText').disabled=unsafe || !draft.text.trim()
  }
  setupMark($,()=>p)
  function applyPersona(entry,fitMode=false){
    checkpoint()
    personaPreview=entry
    p.levels={...entry.levels}
    const switched=fitMode && engine.over(p)>0
    if(switched)p.mode='tibo-reset'
    render()
    toast(entry.name+' · 七项推子已套用'+(switched?'，已切换至 Tibo Reset':engine.over(p)?'，超出 '+engine.over(p)+' 点':''))
  }
  const syncPersona=setupPersonaGallery({$,el,project:()=>p,engine,apply:applyPersona})
  const ai=setupOpenCode({$,project:()=>p,nextTake,io,accept,fallback,showDraft,engine,cooking,render,toast,cook})
  render()
})()
