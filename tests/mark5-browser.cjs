// Read only. Load frozen drafts, never click COOK.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const grade=require('../src/grade')
const root=path.resolve(__dirname,'..')
const at=p=>pathToFileURL(p).href
const standalone=at(path.resolve(process.env.MARK_HTML||path.join(root,'xQc-Mark.html')))
const samples=path.join(root,'preview/v020-showtime-933539')
const ids=['codex-j7','9b-j7','codex-j10','9b-j10']
;(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  const errors=[]
  try{
    const page=await browser.newPage({viewport:{width:1280,height:920}})
    page.setDefaultTimeout(4500)
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.route('**/*',r=>{if([standalone].includes(r.request().url().split('#')[0]))return r.continue();errors.push(r.request().url());return r.abort()})
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.lastCopy=s}}))
    await page.goto(standalone)
    const q=s=>page.locator(s)
    const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.screenshot({path:'.local/mark5-blank.png'})
    for(const [i,id] of ids.entries()){
      const file=path.join(samples,id+'.project.json'),d=JSON.parse(fs.readFileSync(file,'utf8'))
      const report=grade.evaluate(d)
      await q('#file').setInputFiles(file)
      await page.waitForFunction(text=>document.querySelector('#body').value===text,d.draft.text)
      await q('#score').click()
      const values=await Promise.all(['total','stream','fun'].map(k=>q('#'+k).textContent()))
      assert.deepEqual(values.map(Number),[report.mark.score,report.daily.score,report.entertainment.score])
      assert.equal(await q('#rows summary').count(),10)
      await q('#copy').click()
      assert.equal(await page.evaluate(()=>window.lastCopy),grade.summary(report))
      if(i===0){
        await page.screenshot({path:'.local/mark5-result.png',fullPage:true})
        const promise=page.waitForEvent('download')
        await q('#download').click()
        const file=await (await promise).path()
        assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8')),report)
        for(const width of [1360,900,740,390,320]){
          await page.setViewportSize({width,height:860})
          for(const [key,n] of [['fun',4],['daily',7],['main',10]]){
            await q('[data-tab="'+key+'"]').click()
            assert.equal(await q('#rows summary').count(),n)
            await q('#expand').click()
            assert.equal(await q('#rows details[open]').count(),n)
            await fit()
            await q('#expand').click()
            await fit()
          }
        }
        await page.setViewportSize({width:1280,height:920})
      }
      console.log(id,values)
    }
    await q('#body').fill('I want a short demo.')
    assert.equal(await q('#total').textContent(),'—')
    await q('#clear').click()
    await q('#file').setInputFiles(path.join(samples,'9b-j10.txt'))
    await page.waitForFunction(()=>document.querySelector('#body').value.length>50)
    assert.equal(await q('#recipe').inputValue(),'')
    await q('#max').click()
    assert.equal(await q('#recipe').inputValue(),'10.4.7.6.8.5.4')
    await q('#recipe').fill('1.2')
    await q('#score').click()
    assert.match(await q('#msg').textContent(),/MC3/)
    await q('#clear').click()
    await q('#body').fill('我想做个谜题。门开的时候让灯闪一下。我看不见钥匙。把钥匙放到门背后。<img src=x onerror="alert(1)">')
    await q('#daily').click()
    await page.keyboard.press('Control+Enter')
    assert.equal(await q('#stream').textContent(),'—')
    assert.match(await q('#total').textContent(),/^\d/)
    assert.equal(await q('img').count(),0)
    assert.deepEqual(errors,[])
    console.log('Offline page, TXT/JSON, labels, controls, clipboard, download, keyboard, widths 320–1360 OK')
  }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,370),e.stack?.slice(-380));process.exitCode=1})
