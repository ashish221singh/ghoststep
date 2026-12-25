const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({reducedMotion:"reduce",hasTouch:true})
await page.addInitScript(()=>{localStorage.ghoststepName="Test";localStorage.offgrid1=JSON.stringify({l:3,stats:{turns:0,falls:0,hints:0}})})
await page.goto('file://'+process.cwd()+'/index.html')
for(let i=0;i<2;i++)await page.click('main button')
await page.click('#controls button')
for(let [width,height] of [[1310,783],[1024,768],[768,1024],[390,844],[320,568],[844,390],[568,320]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(250)
 const clipped=await page.evaluate(()=>[...document.querySelectorAll('#hud button,header button,#mission,#legend,#status,#note')].filter(el=>{let r=el.getBoundingClientRect();return r.x<0||r.y<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(el=>el.innerText))
 console.log(width,clipped)
 if(width===1310||width===390)await page.screenshot({path:'/tmp/nine'+width+'.png'})
}
await page.tap('#controls button:nth-child(5)')
await page.waitForTimeout(200)
console.log(await page.textContent('#status'))
}finally{await browser.close()}
})()
