const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:1150,height:730}})
 p.setDefaultTimeout(5000)
 p.on('pageerror',console.error)
 await p.addInitScript(()=>{
  localStorage.ghoststepName='Ashish'
  localStorage.ghoststepRecords=JSON.stringify({cleared:15,best:351})
  Object.defineProperty(navigator,'canShare',{value:()=>true})
  Object.defineProperty(navigator,'share',{value:async data=>{window.payload=[data.text,data.files[0].type,data.files[0].size]}})
 })
 await p.goto(process.argv[2]||pathToFileURL(process.cwd()+'/index.html').href)
 await p.click('#archive')
 for(let i=5;i>0;i--){
  await p.waitForSelector('#downloadCard[href]')
  await p.click('#shareCard')
  const [text,type,size]=await p.evaluate(()=>window.payload)
  assert.ok(!text.includes('Ashish')&&text.includes('GHOSTSTEP')&&text.includes('https://ashish221singh.github.io/offgrid/'))
  assert.ok(type==='image/png'&&size>10000)
  const downloaded=p.waitForEvent('download')
  await p.click('#downloadCard')
  await (await downloaded).saveAs('/tmp/memory'+i+'.png')
  if(i===5)await p.screenshot({path:'/tmp/checkgallery.png'})
  if(i===2)await p.setViewportSize({width:390,height:844})
  if(i>1)await p.click('#older')
 }
 await p.screenshot({path:'/tmp/checkcardmob.png'})
 await p.click('#editName')
 await p.fill('#alias','Asha')
 await p.click('#nameForm .primary')
 assert.ok((await p.getAttribute('#cardArt','aria-label')).includes('Asha'))
 console.log('Five PNGs, share payloads and rename passed')
 }finally{await browser.close()}
})()
