const {chromium}=require('playwright')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch()
 try {
 const page=await browser.newPage({viewport:{width:1024,height:1024}})
 await page.setContent('<style>*{margin:0}svg{width:100%;height:100%}</style>'+fs.readFileSync('icons/ghoststep.svg','utf8'))
 for(const size of [32,180,192,512,1024]){
 await page.setViewportSize({width:size,height:size})
 await page.screenshot({omitBackground:true,path:'icons/'+size+'.png'})
 }
 await page.addStyleTag({content:'body{background:#102e3d}svg{transform:scale(.75)}'})
 await page.setViewportSize({width:512,height:512})
 await page.screenshot({path:'icons/maskable.png'})
 } finally {await browser.close()}
})()
