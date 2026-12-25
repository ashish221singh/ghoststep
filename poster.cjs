const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const page=await browser.newPage({viewport:{width:1200,height:630}})
 await page.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await page.setContent(`<style>
 @font-face{font-family:Cond;src:url(barlow-condensed-latin-700-normal.woff2)}
 @font-face{font-family:Body;src:url(manrope-latin-600-normal.woff2)}
 body{margin:0;color:#102e3d;background:#eef7f5}
 canvas,.veil{position:absolute;inset:0}
 .veil{background:linear-gradient(90deg,#f7faf4 0%,#f7faf4ed 28%,#f7faf4b5 43%,transparent 62%)}
 section{position:absolute;left:58px;top:126px}
 small{display:flex;align-items:center;font:20px Cond;letter-spacing:4px;color:#b13b12}
 small:before{content:"";width:42px;height:19px;transform:skew(-23deg);margin-right:16px;background:repeating-linear-gradient(90deg,#ff6127 0 10px,transparent 10px 15px)}
 img{display:block;margin:29px 0 28px -4px;width:610px}
 p{font:32px/1.32 Body;letter-spacing:-1.2px;margin:0}
 b{display:inline-flex;align-items:center;gap:16px;font:26px Cond;letter-spacing:1px;background:#ff672e;margin-top:35px;padding:14px 27px;clip-path:polygon(0 0,calc(100% - 13px) 0,100% 13px,100% 100%,13px 100%,0 calc(100% - 13px))}
 b:before{content:"";border-left:15px solid #102e3d;border-block:10px solid transparent}
 </style><canvas id="checkpoint" width="1200" height="630"></canvas><div class="veil"></div>
 <section><small>WESTERN GHATS &nbsp; / &nbsp; 2074</small><img src="wordmark.svg">
 <p>AI guards the gate.<br>Can you remember the way out?</p><b>PLAY FREE</b></section>`)
 const script=buildSync({stdin:{contents:"import {drawCity} from './skyline';import {marks} from './checkpoint'; Object.assign(window,{drawCity,marks})",resolveDir:process.cwd()},bundle:true,write:false})
 await page.addScriptTag({content:script.outputFiles[0].text})
 await page.waitForFunction(()=>window.marks.filter(Boolean).length===7,null,{timeout:4000})
 await page.evaluate(async()=>{await document.fonts.ready;let ctx=document.querySelector('canvas').getContext('2d');ctx.translate(-84,-54);drawCity(ctx,1340,740,false,2.4,marks)})
 await page.screenshot({path:'ghoststep-share.png'})
 }finally{await browser.close()}
})()
