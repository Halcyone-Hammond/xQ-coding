// Browsing a portrait never edits the project. Only Apply commits a copy of
// the seven faders. Personality names, example lines and portraits stay local.
function setupPersonaGallery({ $, el, project, apply, engine }) {
  const { all, groups, pick } = JuicePersonas
  const { order, attributes } = JUICERS
  const opener = $('#openPersonas')
  const dialog = $('#personaDialog')
  const choices = $('#personaChoices')
  const narrow = matchMedia('(max-width:840px)')
  const cards = [], families = [], tabs = []
  const perGroup = all.length / groups.length
  let current = -1, selected = 0

  function sync() {
    const match = pick(project().levels)
    const index = all.indexOf(match)
    if (index !== current) {
      current = index
      $('#personaCurrent').textContent = match.name
      opener.dataset.match = match.id
      opener.setAttribute('aria-label', '打开人格图鉴，当前接近' + match.name)
      opener.title = '人格图鉴 · ' + match.name + ' · ' + match.title
    }
  }
  function build() {
    for (const [group, label] of groups.entries()) {
      const first = group * perGroup
      const tab = el('button', label)
      tab.onclick = () => preview(first + selected % perGroup)
      tabs.push(tab)
      $('#personaBands').append(tab)
      const family = el('div', '', 'personaFamily')
      const header = el('h3', label)
      const values = all.slice(first,first+perGroup).map(card => card.levels.J)
      const lo = Math.min(...values), hi = Math.max(...values)
      header.append(el('span', 'J' + lo + (lo === hi ? '' : '–' + hi)))
      const faces = el('div', '', 'personaFaces')
      family.append(header,faces)
      families.push(family)
      choices.append(family)
      for (let i = first; i < first + perGroup; i++) {
        const entry = all[i]
        const button = el('button')
        button.dataset.persona = entry.id
        button.title = entry.name + ' · ' + entry.title
        button.setAttribute('role', 'radio')
        button.setAttribute('aria-label', label + ' · ' + button.title)
        button.setAttribute('aria-posinset', i+1)
        button.setAttribute('aria-setsize', all.length)
        const image = el('img')
        image.alt = ''
        image.src = personaArt(i)
        button.append(image)
        button.onclick = () => preview(i)
        cards.push(button)
        faces.append(button)
      }
    }
  }
  function preview(index) {
    selected = (index + all.length) % all.length
    const group = Math.floor(selected / perGroup)
    const entry = all[selected]
    dialog.dataset.band = group
    for (const [i, family] of families.entries()) {
      family.classList.toggle('selected', i === group)
      tabs[i].setAttribute('aria-pressed', i === group)
    }
    for (const [i, card] of cards.entries()) {
      card.setAttribute('aria-checked', i === selected)
      card.setAttribute('aria-current', i === current)
      card.tabIndex = i === selected ? 0 : -1
    }
    $('#personaNumber').textContent = String(selected+1).padStart(2,'0') + ' / ' + all.length
    $('#personaImage').src = cards[selected].firstChild.src
    $('#personaImage').alt = entry.icon
    $('#personaBand').textContent = entry.group + (selected === current ? ' · 当前匹配' : '')
    $('#personaName').textContent = entry.name
    $('#personaTitle').textContent = entry.title
    $('#personaDescription').textContent = entry.description
    $('#personaLine').textContent = entry.line
    $('#personaLevels').replaceChildren(...order.map(key => {
      const n = entry.levels[key]
      const meter = el('b', key + n)
      meter.style.setProperty('--load', n * 10 + '%')
      meter.title = attributes[key].zh + ' · ' + attributes[key].levels[n]
      meter.append(el('span',' ' + meter.title, 'sr'))
      return meter
    }))
    const p = project()
    const same = order.every(key => entry.levels[key] === p.levels[key])
    const over = engine.over({mode:p.mode,levels:entry.levels})
    const points = engine.total(entry.levels) + ' 点'
    const note = $('#personaNote')
    note.classList.toggle('alert', Boolean(over))
    note.textContent = over ? points + ' · 超上限 ' + over + ' 点' :
      same ? '推子已匹配' : !p.levels.S ? points + ' · 将开启 COOK' : points + (p.draft ? ' · 保留原稿' : ' · 仅调推子')
    $('#personaApply').disabled = same
  }
  opener.onclick = () => {
    if (!cards.length) build()
    preview(current)
    dialog.showModal()
    dialog.querySelector('.body').scrollTop = 0
    cards[selected].focus({preventScroll:true})
  }
  choices.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const step = narrow.matches ? perGroup / 2 : perGroup
    const move = {ArrowLeft:selected-1, ArrowRight:selected+1, ArrowUp:selected-step, ArrowDown:selected+step, Home:0, End:all.length-1}
    if (!Object.hasOwn(move,e.key)) return
    e.preventDefault()
    preview(move[e.key])
    cards[selected].focus()
  }
  $('#personaShuffle').onclick = () => preview(selected+1+Math.floor(Math.random()*(all.length-1)))
  $('#personaApply').onclick = () => {
    dialog.close()
    apply(all[selected])
  }
  return sync
}
