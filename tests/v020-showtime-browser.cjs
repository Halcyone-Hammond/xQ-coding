const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const release=process.env.SHOWTIME_ROOT
const root=release || path.resolve(__dirname,'..')
const samples=path.join(root,release?'Macau':'preview/v020-showtime-933539')
const report=pathToFileURL(path.join(samples,'index.html')).href,app=pathToFileURL(path.join(root,'index.html')).href
const ids=['codex-j7','9b-j7','codex-j10','9b-j10']
const runs=ids.map(id=>JSON.parse(fs.readFileSync(path.join(samples,id+'.json'),'utf8')))
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 const errors=[]
 try{
  const page=await browser.newPage()
  page.setDefaultTimeout(4800)
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>{
    if([app,report].includes(r.request().url().split('#')[0]))return r.continue()
    errors.push(r.request().url());return r.abort()
  })
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.lastCopy=s}}))
  await page.goto(report)
  const q=s=>page.locator(s)
  const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  for(const w of [1320,390,320]){
    await page.setViewportSize({width:w,height:850})
    for(const i of [0,1,2]){
      await q('nav button').nth(i).click()
      if(i<2){
        assert.deepEqual(await q('.body').allTextContents(),runs.slice(2*i,2*i+2).map(x=>x.text))
        assert.equal(await q('article .tools a').count(),4)
        await q('.copy').last().click()
        assert.equal(await page.evaluate(()=>window.lastCopy),runs[2*i+1].text)
        await page.evaluate(()=>window.scrollTo(0,0))
        if(w===1320 && i===0)await page.screenshot({path:'.local/v020-showtime-compare.png'})
        await q('details:nth-of-type(2) summary').first().click()
        assert.match(await q('details[open]').textContent(),/后果引发新选择/)
        assert.equal(await q('details:nth-of-type(1) .box').count(),28)
      }else{
        assert.equal(await q('tbody tr:not(.group)').count(),45)
        assert.deepEqual(await q('tbody tr:not(.group)').first().locator('td').allTextContents(),['xQc-Mark 4',...runs.map(x=>String(x.mark.score))])
      }
      await fit()
    }
    console.log('Verified comparison, fragment count, copy, expandable scores at '+w)
  }
  await page.goto(app)
  const buildTitle=await page.title()
  assert.match(buildTitle,release ? /v0\.(?:20(?:\.1)?|21\.0)$/ : /v0\.21\.0$/)
  const archived=Boolean(release)&&buildTitle.endsWith('v0.20')
  await page.setViewportSize({width:1440,height:950})
  for(const [i,id] of ids.entries()){
    await q('#openRecipe').click()
    await q('#projectFile').setInputFiles(path.join(samples,id+'.project.json'))
    await q('#import').click()
    await q('#lastDraft').click()
    assert.equal(await q('#output').inputValue(),runs[i].text)
    await q('#copySettings').click()
    assert.equal(await page.evaluate(()=>window.lastCopy.split('\n')[0]),runs[i].recipe)
    await q('#resultMark').click()
    const scores=await Promise.all(['#markScore','#dailyScore','#funScore'].map(sel=>q(sel).textContent()))
    const appMark=require('../src/mark'),run=runs[i]
    const current=archived?run:{mark:appMark.score(run.text,run),daily:appMark.daily(run.text),entertainment:appMark.entertainment(run.text)}
    assert.deepEqual(scores.map(Number),[current.mark.score,current.daily.score,current.entertainment.score])
    console.log('Imported '+id,scores)
    await page.keyboard.press('Escape')
    await q('#result [data-close]').first().click()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,400),e.stack?.slice(-320));process.exitCode=1})
