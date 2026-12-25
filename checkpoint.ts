import {drawCity} from './skyline'
const agents = ['Grok','Instinct','Muse','Claude','Gemini','OpenAI','DeepSeek']
const canvas = document.querySelector<HTMLCanvasElement>('#checkpoint')!
const ctx = canvas.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const panel=document.getElementById('sentries')!
const buttons=panel.querySelector('.badges')!
let selected=0,previous=-1,changed=0,auto=true
const marks:HTMLCanvasElement[]=[]
const badges=agents.map((name,i)=>{
 const btn=document.createElement('button')
 btn.title=name
 btn.setAttribute('aria-label',name)
 btn.setAttribute('aria-pressed', String(!i))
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
 btn.append(logo)
 btn.onclick=()=>{auto=false;select(i,performance.now())}
 buttons.append(btn)
 return btn
})
function select(i:number,now:number){
 if(i===selected)return
 previous=selected
 badges[previous].setAttribute('aria-pressed','false')
 selected=i
 badges[i].setAttribute('aria-pressed','true')
 panel.querySelector('strong')!.textContent=agents[i]
 changed=now
 dirty=true
}
let last=0,dirty=true
window.addEventListener('resize',()=>{dirty=true})
reduced.addEventListener('change',()=>{dirty=true})
export function showCheckpoint(){
 document.body.className='landing'
 dirty=true
 changed=performance.now()
 previous=-1
}
function emblem(i:number,alpha:number,x:number,y:number,size:number){
 const image=marks[i]
 if(!image||!alpha)return
 ctx.save()
 ctx.globalAlpha=alpha
 ctx.globalCompositeOperation='screen'
 ctx.drawImage(image,x-size/2,y-size/2,size,size)
 ctx.restore()
}
export function checkpoint(now:number){
 if((reduced.matches&&!dirty) || (!dirty&&now-last<32))return
 const still=reduced.matches
 if(!still&&auto&&now-changed>5200&&!panel.matches(':hover,:focus-within'))select((selected+1)%agents.length,now)
 last=now;dirty=false
 const t=still?0:now/1000
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,1.6)
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 const portrait=matchMedia('(max-aspect-ratio: 1/1) and (min-height: 501px)').matches
 ctx.setTransform(dpr,0,0,dpr,0,0)
 const {x,y,size}=drawCity(ctx,w,h,portrait,t)
 const mix=previous===-1||still?1:Math.min(1,Math.max(0,(now-changed)/380))
 emblem(previous,1-mix,x,y,size)
 emblem(selected,mix,x,y,size)
}
