const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 let loads=0
 const game='https://ashish221singh.github.io/ghoststep/'
 await p.route('**/*',route=>{
  const url=route.request().url()
  if(url.startsWith(game))return route.fulfill({path:url.slice(game.length).split('?')[0]||'index.html'})
  if(url.startsWith('https://www.googletagmanager.com/gtag/js?'))loads++
  return route.abort()
 })
 await p.addInitScript(()=>{
  localStorage.ghoststepRecords=JSON.stringify({cleared:3})
  localStorage.ghoststepName='Private Runner'
  Object.defineProperty(navigator,'share',{value:async()=>{}})
 })
 await p.goto(game)
 await p.click('#declineMetrics')
 await p.reload()
 assert.equal(loads,0)
 await p.evaluate(()=>localStorage.removeItem('ghoststepMetrics'))
 await p.reload()
 await p.click('#allowMetrics')
 await p.click('#archive')
 await p.click('#shareCard')
 await p.click('#forward')
 await p.click('main button')
 await p.click('.briefing main button')
 await p.click('#controls button')
 await p.keyboard.press('ArrowRight')
 const data=await p.evaluate(()=>JSON.stringify(window.dataLayer))
 assert.equal(loads,1)
 for(const name of ['chapter_1_view','chapter_1_share','run_start','crossing_01_start','crossing_01_trap'])assert.ok(data.includes('"'+name+'"'),name)
 assert.ok(!data.includes('Private Runner')&&!data.includes('Spillway'))
 console.log('Consent, event and privacy checks passed')
 }finally{await browser.close()}
})()
