import {board,step,patrol,type Board,type State} from './logic'
import {marks} from './checkpoint'
import {backdrop,runnerSprite} from './cinema'

const canvas=document.createElement('canvas')
let ctx=canvas.getContext('2d')!
const area=document.getElementById('playArea')!
const still=matchMedia('(prefers-reduced-motion: reduce)')
const navy='#113242',red='#de4226',gold='#ffb625',teal='#008f70'
let left=0,top=0,size=0,n=0,level=0,last=0,changed=0,old:State,previous:State
const bg=document.createElement('canvas')
document.getElementById('world')!.append(canvas)
function layout(){
 const bounds=area.getBoundingClientRect(),ratio=Math.min(devicePixelRatio,2)
 size=Math.floor(Math.min(bounds.width,bounds.height)/(n+.32))
 left=Math.round(bounds.left+(bounds.width-size*n)/2)
 top=Math.round(bounds.top+(bounds.height-size*n)/2)
 canvas.width=bg.width=Math.round(innerWidth*ratio)
 canvas.height=bg.height=Math.round(innerHeight*ratio)
 backdrop(bg,level)
 ctx.setTransform(ratio,0,0,ratio,0,0)
}
export function setup(b:Board,l:number){
 outcome=null;level=l;n=b.n;old=previous=b.s;changed=last=0
 layout()
}
window.addEventListener('resize',()=>{if(document.body.classList.contains('play'))layout()})
export function pick(x:number,y:number){
 const a=Math.floor((x-left)/size),b=Math.floor((y-top)/size)
 return a>=0&&b>=0&&a<n&&b<n?a+n*b:-1
}
function box(x:number,y:number,w:number,h:number,color:string){
 ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
}
function circle(x:number,y:number,r:number,color:string){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function tile(i:number,paint:()=>void,from=i,f=1){
 ctx.save()
 ctx.translate((from%n+(i%n-from%n)*f)*48,(Math.floor(from/n)+(Math.floor(i/n)-Math.floor(from/n))*f)*48)
 paint();ctx.restore()
}
function drone(id:number,t:number,k:number,count:number){
 ctx.save()
 if(count>1){ctx.translate(24+(k-(count-1)/2)*42/count,24);ctx.scale(.96/count,.96/count);ctx.translate(-24,-24)}
 ctx.translate(0,Math.sin(t*3+id)*1.3)
 for(const side of [-1,1]){
  ctx.save();ctx.translate(24,24);ctx.scale(side,1)
  box(10,-5,10,5,navy);box(16,-10,5,17,navy);box(17,-8,3,5,'#70949d')
  box(17,5,3,3,'#05e7cd');box(19,-12,3,3,navy)
  ctx.restore()
 }
 circle(24,24,15,navy);circle(24,24,13.5,'#8badb7');circle(24,24,12.4,'#0c2231')
 box(20,37,8,3,red)
 ctx.globalCompositeOperation='screen'
 if(marks[id])ctx.drawImage(marks[id],14.5,14.5,19,19)
 ctx.restore()
}
function target(){
 for(let i=0;i<4;i++){
  ctx.translate(48,0);ctx.rotate(Math.PI/2)
  box(2,2,12,2.6,red);box(2,2,2.6,12,red)
 }
}
function gate(open:boolean){
 const color=open?teal:'#59707c'
 box(9,7,30,35,navy);box(12,10,24,32,color);box(16,15,16,27,open?'#72f5bf':'#adc2c7')
 box(7,39,34,4,navy);box(12,39,24,2,open?'#30ffc0':gold)
 if(open){
  for(let i=0;i<6;i++)box(17+i,26-i,14-2*i,2,navy)
  box(22,27,4,6,navy)
 }else{box(19,22,10,10,navy);box(21,19,6,6,navy);box(23,25,2,4,gold)}
}
export function draw(b:Board,s:State,scan:boolean,now:number){
 if(now-last<30&&s===old)return
 last=now
 if(s!==old){previous=old;old=s;changed=now}
 const t=still.matches?0:now/1000,f=still.matches?1:1-Math.pow(1-Math.min(1,(now-changed)/180),3)
 ctx.drawImage(bg,0,0,innerWidth,innerHeight)
 box(0,0,innerWidth,innerHeight,'#f5faf583')
 for(let j=0;j<50+level*5;j++){
  const x=(j*113+Math.sin(t+j)*20)%innerWidth
  const y=(j*51+t*(22+level*3+j%16))%innerHeight
  box(x,y,2,level<6?10:3,level<6?'#ffffffa6':level<12?'#ffb235':'#ff672e')
 }
 ctx.save();ctx.translate(left,top);ctx.scale(size/48,size/48)
 const age=outcome?(still.matches?3:(now-outcome.start)/1000):0
 paintGrid(b,s,scan,t,f,outcome,age)
 if(outcome)finale(outcome,age)
 ctx.restore()
}
function paintGrid(b:Board,s:State,scan:boolean,t:number,f:number,result:Outcome|null=null,age=0){
 const edge=n*48
 ctx.shadowColor='#173a4b50';ctx.shadowBlur=28;ctx.shadowOffsetY=12
 box(-4,-4,edge+8,edge+11,navy)
 ctx.shadowBlur=ctx.shadowOffsetY=0
 box(-2,-2,edge+4,edge+5,'#547889')
 for(let i=0;i<n*n;i++)tile(i,()=>{
  const live=scan&&b.traps.includes(i)
  box(.6,.6,46.8,46.8,'#aec6c8')
  box(.6,.6,46.8,44.8,live?'#ffe1d3':i===s.p?'#bff5ef':i===n-1?'#b9f3db':(i%n+Math.floor(i/n))%2?'#e6f0ed':'#f6faf4')
  box(2,1,44,1,'#ffffff')
  if(live){
   ctx.translate(24,23);ctx.rotate(Math.PI/4)
   box(-12,-3,24,6,red);box(-3,-12,6,24,red)
  }
 })
 for(let i=0;i<n;i++){
  box(48*i+14,-3,20,2,i%2?'#92b0b4':'#ff6e30')
  box(48*i+14,edge+3,20,2,i%2?'#ff6e30':'#92b0b4')
 }
 tile(n-1,()=>gate(s.m===(1<<b.keys.length)-1))
 b.keys.forEach((q,i)=>{if(!(s.m&1<<i))tile(q,()=>{
  ctx.translate(24,23+Math.sin(t*3));ctx.rotate(Math.PI/4)
  box(-10,-10,20,20,'#975600');box(-8,-8,16,16,gold);box(-5,-5,7,7,'#ffed87')
 })})
 const groups=b.agents.map(a=>patrol(a,s.t))
 b.agents.forEach((a,i)=>{
  const pos=groups[i],shared=groups.filter(v=>v===pos).length
  tile(pos,()=>{
   const hazard=scan&&b.traps.includes(pos)
   const relay=b.keys.indexOf(pos)
   if(hazard||relay>=0&&!(s.m&1<<relay)){ctx.translate(17,0);ctx.scale(.62,.62)}
   drone((level+i*3)%7,t,groups.slice(0,i).filter(v=>v===pos).length,shared)
  },patrol(a,previous.t),f)
 })
 const failed=result&&result.kind!=='escape'
 if(!result||age<(failed ? .25 : .4))tile(result?.at??s.p,()=>{
  if(result&&age>.18)ctx.globalAlpha=Math.max(0,1-(age-.18)*5)
  ctx.fillStyle='#0b4e5b45';ctx.beginPath();ctx.ellipse(24,40,15,4,0,0,Math.PI*2);ctx.fill()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(runnerSprite(t,f<1),-2,4-Math.sin(f*Math.PI)*5,44,40)
 },failed?s.p:previous.p,failed?Math.min(1,age/.18):f)
 if(!result)for(const a of b.agents){
  const next=patrol(a,s.t+1)
  tile(next,()=>{
   if(next!==s.p)return target()
   box(1,1,46,46,'#ff63232b')
   box(33,2,13,16,red);box(38,4,3,7,'white');box(38,13,3,3,'white')
  })
 }
}

// A short rehearsal of real turns from this crossing. Never modify the player's state.
let preview:ReturnType<typeof board>,frames:State[]
export function prepareFilm(l:number){
 level=l;preview=board(l);n=preview.n
 frames=[preview.s]
 for(const d of preview.solution.slice(0,5)){
  frames.push(step(preview,frames[frames.length-1],Number(d)) as State)
 }
}
export function previewGrid(screen:HTMLCanvasElement,time:number){
 const w=screen.width,h=screen.height,edge=Math.min(w*.84,h*.65)
 const progress=Math.min(5,Math.max(0,(time-6.2)*1.35))
 const i=Math.floor(progress)
 const s=frames[Math.min(5,i+1)]
 previous=frames[i]
 ctx=screen.getContext('2d')!
 ctx.save()
 box(0,0,w,h,'#09213199')
 ctx.translate((w-edge)/2,(h-edge)/2-h*.037)
 ctx.scale(edge/(48*n),edge/(48*n))
 const state=progress===0?frames[0]:s
 paintGrid(preview,state,time<6.7||level===5&&time>9,time,progress===0||i===5?1:Math.min(1,(progress-i)*2))
 let focus:number[]
 if(level===2||level===9||level===10||level===12||level===6||level===8){
  focus=preview.agents.map(a=>patrol(a,state.t+1))
 }else if(level>=3)focus=preview.keys.filter((_,i)=>!(state.m&1<<i))
 else focus=[level===0?n-1:patrol(preview.agents[0],state.t+1)]
 for(const q of focus){
  tile(q,()=>{
   ctx.strokeStyle=level===0?teal:preview.keys.includes(q)?'#e49309':red
   ctx.lineWidth=1.6
   const r=17+3*Math.sin(time*6)
   ctx.strokeRect(24-r,24-r,r*2,r*2)
  })
 }
 ctx.restore()
 ctx=canvas.getContext('2d')!
}

type Outcome={kind:'escape'|'trap'|'caught',at:number,start:number,source:number}
let outcome:Outcome|null=null
export function finish(b:Board,s:State,at:number){
 const agent=b.agents.find(a=>patrol(a,s.t+1)===at||patrol(a,s.t)===at&&patrol(a,s.t+1)===s.p)
 const kind=s.win?'escape':b.traps.includes(at)?'trap':'caught'
 outcome={kind,at,start:performance.now(),source:agent?patrol(agent,s.t):at}
}
function finale(event:Outcome,age:number){
 const {at,source,kind}=event
 const win=kind==='escape'
 const x=(at%n+.5)*48,y=(Math.floor(at/n)+.5)*48
 const u=age-.18
 if(u<0)return
 const accent=win?'#00ab84':red
 ctx.save()
 ctx.translate(x,y)
 if(!win){
  box(-22,-22,44,44,'#ff51282e')
  ctx.strokeStyle=red;ctx.lineWidth=2;ctx.strokeRect(-22,-22,44,44)
 }
 if(still.matches){ctx.restore();return}
 if(kind==='caught'&&u<.48){
  const dx=(source%n-at%n)*48,dy=(Math.floor(source/n)-Math.floor(at/n))*48
  ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(0,0)
  ctx.shadowColor=red;ctx.shadowBlur=12;ctx.strokeStyle=red;ctx.lineWidth=5;ctx.stroke()
  ctx.strokeStyle='white';ctx.lineWidth=1.6;ctx.stroke();ctx.shadowBlur=0
 }
 if(kind==='trap'&&u<.5){
  ctx.globalAlpha=1-2*u
  for(let i=-3;i<=3;i++){
   const h=(4-Math.abs(i))*15*Math.sin(Math.PI*u*2)
   box(i*6-2,20-h,5,h,red);box(i*6-1,20-h,2,h,gold)
  }
 }
 if(u<.67){
  ctx.globalAlpha=1-u/.67
  circle(0,0,16+u*22,win?'#86ffd5':'#ffce73')
  ctx.beginPath();ctx.arc(0,0,17+u*72,0,Math.PI*2);ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.stroke()
 }
 const colors=win?['#ff6532','#00c398','#ffb000','#1768a8','#b158dc']:['#fc521c','#ffb424',navy,ironBlue]
 const count=win?112:42
 for(let i=0;i<count;i++){
  const k=u-(i%7)*.027
  if(k<0||k>(win?2.3:.85))continue
  const a=i*2.39996,speed=(win?188:78)*(1+(i%11)/12)
  const vx=win?Math.cos(a)*speed-speed*.45:Math.cos(a)*speed
  const vy=win?-35-145*Math.abs(Math.sin(a)):Math.sin(a)*speed-55
  ctx.save()
  ctx.globalAlpha=Math.min(1,((win?2.3:.85)-k)*2)
  ctx.translate(vx*k+5*waveAt(i,k),vy*k+(win?190:146)*k*k)
  ctx.rotate(i+k*(i%9+4))
  box(-2,-2,win?2+2*Math.abs(waveAt(i,k)):4,win?7:4,colors[i%colors.length])
  ctx.restore()
 }
 ctx.restore()
}
function waveAt(i:number,k:number){return Math.sin(i+k*11)}
const ironBlue='#42758b'

// Render the guide with the same sprites, without changing a paused board.
export function guideTurn(target:HTMLCanvasElement,moved:boolean){
 const saved={ctx,n,level,previous}
 const example:Board={n:4,s:{p:12,t:0,m:0},traps:[1,10],keys:[6],agents:[{name:'Heron',path:[9,8],offset:0}],period:2}
 try{
  ctx=target.getContext('2d')!
  n=example.n;level=0;previous=example.s
  ctx.setTransform(2,0,0,2,10,10)
  ctx.clearRect(-5,-5,202,202)
  paintGrid(example,moved?step(example,example.s,1) as State:example.s,!moved,0,1)
 }finally{
  ;({ctx,n,level,previous}=saved)
 }
}
