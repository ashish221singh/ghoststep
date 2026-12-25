const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({reducedMotion:"reduce",isMobile:true,deviceScaleFactor:2,hasTouch:true,viewport:{width:390,height:844}})
 await page.addInitScript(()=>{localStorage.ghoststepName="Test";localStorage.offgrid1=JSON.stringify({l:4,stats:{turns:0,falls:0,hints:0}})})
 await page.goto('file://'+process.cwd()+'/index.html')
 for(let i=0;i<2;i++)await page.tap('main button')
 await page.tap('#controls button')
 for(let [width,height] of [[390,844],[844,390],[375,667],[320,568],[393,852],[430,932],[360,740]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(350)
 let bad=await page.evaluate(()=>{
 let rect=s=>document.querySelector(s).getBoundingClientRect()
 let items=['canvas','#hud','#console','#status','#controls','#playArea']
 return [document.documentElement.scrollWidth,document.documentElement.scrollHeight,...items.filter(s=>Math.abs(rect(s).left+rect(s).width/2-document.documentElement.clientWidth/2)>1||rect(s).bottom>innerHeight+1),...[...document.querySelectorAll('#controls button')].filter(b=>b.offsetHeight<44||b.offsetWidth<44||b.getBoundingClientRect().bottom>innerHeight).map(b=>b.innerText)]
 })
 console.log(width,height,bad)
 await page.screenshot({path:'/tmp/mobile'+width+'.png',scale:'css',fullPage:true})
 }
 await page.tap('#controls button:nth-child(5)')
 await page.waitForTimeout(400)
 console.log(await page.textContent('#status'))
 }finally{await browser.close()}
})()
