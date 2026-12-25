import {drawCity} from './skyline'
const agents = ['Grok','Instinct','Muse','Claude','Gemini','OpenAI','DeepSeek']
const canvas = document.querySelector<HTMLCanvasElement>('#checkpoint')!
const ctx = canvas.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const marks:HTMLCanvasElement[]=new Array(agents.length)
agents.forEach((name,i)=>{
 const logo=new Image()
 logo.src='agents/'+name.toLowerCase()+(name==='Instinct'?'.png':'.svg')
 logo.alt=''
 logo.onload=()=>{
  // Bake light-on-dark versions once, including on Safari without canvas filters.
  const mark=document.createElement('canvas')
  mark.width=mark.height=256
  const ink=mark.getContext('2d')!
  ink.fillStyle='white'
  ink.fillRect(0,0,256,256)
  ink.drawImage(logo,0,0,256,256)
  ink.globalCompositeOperation='difference'
  ink.fillRect(0,0,256,256)
  marks[i]=mark
  dirty=true
 }
})
let last=0,dirty=true
window.addEventListener('resize',()=>{dirty=true})
reduced.addEventListener('change',()=>{dirty=true})
export function showCheckpoint(){
 document.body.className='landing'
 dirty=true
}
export function checkpoint(now:number){
 if((reduced.matches&&!dirty) || (!dirty&&now-last<32))return
 const still=reduced.matches
 last=now;dirty=false
 const t=still?1.8:now/1000
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,1.6)
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 const portrait=matchMedia('(max-aspect-ratio: 1/1) and (min-height: 501px)').matches
 ctx.setTransform(dpr,0,0,dpr,0,0)
 drawCity(ctx,w,h,portrait,t,marks)
}
