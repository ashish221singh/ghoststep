const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const {board}=await import('./logic.ts')
 const page=await browser.newPage({reducedMotion:'reduce'})
 await page.addInitScript(()=>localStorage.ghoststepName='Runner')
 await page.goto('file://'+process.cwd()+'/index.html')
 for(const selector of ['main button','.briefing main button'])await page.click(selector,{timeout:5000})
 for(const [width,height] of [[320,568],[390,844],[1280,800],[844,390]]){
 await page.setViewportSize({width,height})
 await page.locator('#console').screenshot({path:'/tmp/scan'+width+'.png'})
 }
 await page.click('#controls button')
 for(const [width,height] of [[320,568],[390,844],[1280,800],[844,390],[568,320]]){
 await page.setViewportSize({width,height})
 await page.locator('#console').screenshot({path:'/tmp/dock'+width+'.png'})
 }
 for(const key of ['ArrowUp','ArrowUp','Space'])await page.keyboard.press(key)
 await page.waitForSelector('#console.danger',{timeout:1500})
 await page.keyboard.press('Space')
 await page.click('#retry',{timeout:1500})
 await page.click('#controls button')
 for(const d of board(0).solution)await page.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Space'][d])
 for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800],[900,720],[375,667]]){
 await page.setViewportSize({width,height})
 await page.locator('#console').screenshot({path:'/tmp/result'+width+'.png'})
 if(await page.evaluate(()=>['.cleared','.routeStats','#next'].some(s=>{
 const r=document.querySelector(s).getBoundingClientRect()
 return r.x<0||r.right>innerWidth||r.bottom>innerHeight||r.top<document.querySelector('#console').getBoundingClientRect().top
 })))throw Error('Overflow '+width)
 }
 }finally{await browser.close()}
})()
