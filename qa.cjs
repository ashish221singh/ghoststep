const {chromium}=require('playwright')
;(async()=>{
const {board}=await import('./logic.ts')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1280,height:800}})
page.on('pageerror',e=>console.log('ERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.goto('file://'+process.cwd()+'/index.html')
let click=sel=>page.click(sel,{timeout:5000})
await click('main button')
await page.fill('#alias','Test Runner');await click('#nameForm .primary')
for(let i=0;i<15;i++){
if(i<12)await page.waitForFunction(()=>document.querySelector('#voice').currentTime>0&& !document.querySelector('#voice').paused)
await click('.cinema main .primary');await click('.briefing main .primary')
if(!i){
await page.waitForTimeout(800)
await page.screenshot({path:'/tmp/off.png'})
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(400)
await page.screenshot({path:'/tmp/offm.png'})
await page.setViewportSize({width:1280,height:800})
console.log(await page.evaluate(()=>[music.currentTime,music.error?.message]))
}
await click('#controls .primary')
if(!i){
 await page.keyboard.press('e');await page.keyboard.press('h')
 await page.keyboard.press('ArrowRight')
 await click('#retry');await click('#controls .primary')
}
if(i===1){
 await page.keyboard.press('r');await click('#controls .primary')
}
for(let d of board(i).solution)await page.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Space'][d])
console.log(i,await page.textContent('#note'))
if(i===14)await page.screenshot({path:'/tmp/off5.png'})
await click('#next')
if(i%3===2){
 await page.waitForSelector('#downloadCard[href]')
 if(!(await page.getAttribute('#cardArt','aria-label')).includes('Test Runner'))throw Error('Name missing')
 if(!(await page.inputValue('#shareText')).includes(i===2?'5 tries':'3 crossings, 3 tries'))throw Error('Score missing')
 await click('#forward')
}
}
await click('main button');await click('main button:nth-child(2)');await click('main button:nth-child(2)')
console.log(await page.textContent('h2'))
}finally{await browser.close()}
})()
