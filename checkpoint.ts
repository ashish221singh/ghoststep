// The painted door and camera are fixed. All effects use the painting's coordinate system.
const agents = ['Grok','Instinct','Muse','Claude','Gemini','OpenAI','DeepSeek']
const canvas = document.querySelector<HTMLCanvasElement>('#checkpoint')!
const ctx = canvas.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const backdrop = new Image()
backdrop.src='concepts/checkpoint.png'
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
const rain=Array.from({length:185},()=>[Math.random(),Math.random(),.4+Math.random()*.8])
let last=0,dirty=true
backdrop.onload=()=>{dirty=true}
window.addEventListener('resize',()=>{dirty=true})
reduced.addEventListener('change',()=>{dirty=true})
export function showCheckpoint(){
 document.body.className='landing'
 dirty=true
 changed=performance.now()
 previous=-1
}
function emblem(i:number,alpha:number){
 const image=marks[i]
 if(!image||!alpha)return
 ctx.save()
 ctx.globalAlpha=alpha
 ctx.globalCompositeOperation='screen'
 ctx.drawImage(image,1206,285,96,96)
 ctx.restore()
}
export function checkpoint(now:number){
 if(!backdrop.naturalWidth || (reduced.matches&&!dirty) || (!dirty&&now-last<32))return
 const still=reduced.matches
 if(!still&&auto&&now-changed>5200&&!panel.matches(':hover,:focus-within'))select((selected+1)%agents.length,now)
 last=now;dirty=false
 const t=still?0:now/1000
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,1.6)
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 const portrait=matchMedia('(max-aspect-ratio: 1/1) and (min-height: 501px)').matches
 const scale=portrait?Math.max(w/834,h*.69/941):Math.max(w/1672,h/941)
 const x=portrait?w*.5-1254*scale:Math.max(w-1672*scale,w*.745-1254*scale)
 const y=portrait?0:Math.min(0,(h-941*scale)*.33)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 ctx.fillStyle='#020a0f'
 ctx.fillRect(0,0,w,h)
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(scale,scale)
 ctx.drawImage(backdrop,0,0)
 // A cone of red light sweeps across the bridge from the lower optical sensor.
 const sweep=Math.sin(t*.93),end=1256+sweep*310,depth=756+42*Math.cos(t*1.86)
 ctx.globalCompositeOperation='lighter'
 const beam=ctx.createLinearGradient(1256,441,end,depth)
 beam.addColorStop(0,'#ff321d98')
 beam.addColorStop(.34,'#ff301228')
 beam.addColorStop(1,'#ff421408')
 ctx.fillStyle=beam
 ctx.beginPath()
 ctx.moveTo(1256,441)
 ctx.lineTo(end-102,depth)
 ctx.lineTo(end+102,depth)
 ctx.fill()
 ctx.strokeStyle='#ff503950'
 ctx.lineWidth=1
 ctx.stroke()
 ctx.beginPath()
 ctx.ellipse(end,depth,102,10,0,0,2*Math.PI)
 ctx.fillStyle='#ff20121e';ctx.fill();ctx.stroke()
 const glow=ctx.createRadialGradient(1256,441,2,1256,441,65)
 glow.addColorStop(0,'#ff4935');glow.addColorStop(1,'#ff110000')
 ctx.globalAlpha=.7+.25*Math.sin(t*4)
 ctx.fillStyle=glow;ctx.fillRect(1190,376,132,132)
 ctx.globalAlpha=1
 ctx.globalCompositeOperation='source-over'
 const mix=previous===-1||still?1:Math.min(1,Math.max(0,(now-changed)/380))
 emblem(previous,1-mix);emblem(selected,mix)
 ctx.strokeStyle='#ffbd5f';ctx.lineWidth=2
 for(let i=0;i<3;i++){
  const angle=t*.45+i*2*Math.PI/3
  ctx.beginPath();ctx.arc(1254,333,70,angle,angle+.6);ctx.stroke()
 }
 ctx.restore()
 // Layered monsoon streaks with depth-dependent velocity.
 if(!still)for(const [u,v,z] of rain){
  const sy=((v+t*z*.86)%1)*(h+60)-30,sx=u*(w+110)-sy*.09
  ctx.strokeStyle='rgba(171,220,255,'+z*.24+')'
  ctx.lineWidth=z*.85;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-z*2,sy+z*22);ctx.stroke()
 }
}
