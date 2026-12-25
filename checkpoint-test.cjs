const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try {
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:850},hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?'reduce':'no-preference'})
   page.setDefaultTimeout(13000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
   if(mobile)await page.addInitScript(()=>localStorage.offgrid1=JSON.stringify({l:4,stats:{turns:0,falls:0,hints:0}}))
   await page.goto(process.argv[2]||pathToFileURL(process.cwd()+'/index.html').href)
   await page.waitForSelector('.landing')
   await page.waitForFunction(()=>Array.from(document.querySelectorAll('.badges img')).every(i=>i.naturalWidth))
   if(!mobile)await page.waitForFunction(()=>document.querySelector('.signal strong').textContent!=='Grok')
   const buttons=page.locator('.badges button')
   assert.equal(await buttons.count(),7)
   for(const btn of await buttons.all()){
    await btn.click()
    assert.equal(await page.textContent('.signal strong'),await btn.getAttribute('aria-label'))
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
   }
   await page.click('#help')
   await page.click('#close')
   await page.click('main .primary')
   assert.equal(await page.locator('#sentries').isVisible(),false)
   await page.click('main .primary')
   await page.click('#controls .primary')
   console.log(mobile?'Mobile':'Desktop',await page.textContent('#status'))
   await page.click('#home')
   assert.equal(await page.textContent('.signal strong'),'DeepSeek')
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
})()
