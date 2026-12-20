const path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const url=pathToFileURL(path.resolve(__dirname,'../preview/v020-words.html')).href
;(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)})
  const errors=[]
  try{
    const page=await browser.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(4000)
    await page.route('**/*',route=>{
      if(route.request().url()===url)return route.continue()
      errors.push(route.request().url())
      return route.abort()
    })
    const q=s=>page.locator(s)
    const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
    await page.goto(url+'#replay')
    assert.equal(await q('#replay:visible article').count(),2)
    for(const width of [1120,390,320]){
      await page.setViewportSize({width,height:740})
      for(const [i,n] of [76,80,72,2].entries()){
        await q('nav button').nth(i).click()
        assert.equal(await q('section:visible article:visible').count(),n)
        await fit()
        if(i===0){
          if(process.env.SNAP_DIR)await page.screenshot({path:path.join(process.env.SNAP_DIR,'v020-words-'+width+'.png')})
          for(const term of ['画面打嗝','FrameHiccups']){
            await q('input').fill(term)
            assert.equal(await q('section:visible article:visible').count(),1)
            assert.match(await q('article:visible').textContent(),/画面打嗝/)
          }
        }
        if(i===3){
          const bodies=await q('.take p').allTextContents()
          assert.match(bodies[0],/排序/)
          assert.match(bodies[1],/快门/)
          await q('summary').last().click()
          await fit()
          await q('summary').last().click()
        }
      }
      console.log(width,'Chinese replays, bilingual search and layout checked')
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
