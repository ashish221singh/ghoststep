// Pixel space is anchored at the guardian. Bake the architecture only on resize.
const city=document.createElement('canvas')
const foreground=document.createElement('canvas')
const stage=document.createElement('canvas')
const base=city.getContext('2d')!, live=stage.getContext('2d')!
let pen=base
const ink='#122f3d', steel='#416574', mint='#6ffff0', fire='#ff5929', white='#fffdee'
const lights:number[][]=[], pixels:number[][]=[]
let seed=0, cx=0,cy=0
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rect(x:number,y:number,w:number,h:number,c:string){
 pen.fillStyle=c;pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function line(x:number,y:number,X:number,Y:number,c:string,width=1){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))))
 for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,width,width,c)
}
function disk(x:number,y:number,r:number,c:string){
 for(let j=-r;j<=r;j++){
  const dx=Math.round(Math.sqrt(r*r-j*j))
  rect(x-dx,y+j,2*dx+1,1,c)
 }
}
const palettes=[
 ['#d9e9e5','#c3dddb','#edf5ef','#b6d4d2'],
 ['#afcfcd','#8cb8be','#d8e8df','#76a7b1'],
 ['#749da9','#4d7c90','#b5d5d0','#396477'],
 ['#385e71','#1c4155','#87b3b8','#153448']
]
function tower(x:number,y:number,w:number,layer:number){
 const [wall,shade,lit,dark]=palettes[layer]
 const floor=city.height-cy, split=Math.round(w*(x<0?.38:.62))
 const face=x<0?split:0,side=x<0?0:split,fw=x<0?w-split:split,sw=w-fw
 // Stepped rooftop, service structures and spires.
 const spire=Math.floor(random()*30+7)
 rect(x+3,y-5,w-6,7,shade)
 rect(x+split-2,y-11,4,11,wall)
 rect(x+split,y-spire,1,spire,dark)
 if(layer>0)lights.push([x+split,y-spire,random()*9,1])
 for(let i=0;i<w/3;i++){
  const u=Math.floor(random()*w)
  rect(x+u,y-1-random()*6,1,8,random()>.5?shade:wall)
 }
 rect(x,y,w,floor-y,wall)
 rect(x+side,y,sw,floor-y,shade)
 rect(x+face,y,1,floor-y,lit)
 rect(x+split,y,1,floor-y,dark)
 const stride=layer>1?4:3
 const banded=random()>.55
 for(let j=3;j<w-1;j+=stride){
  if(j===split)continue
  const vertical=random()>.72
  const edge=x<0?j<split:j>split
  if(vertical)rect(x+j,y+2,1,floor-y,edge?dark:lit)
  for(let i=y+3;i<floor;i+=stride){
   if(random()<.18)continue
   const c=random()<.35?lit:edge?dark:shade
   rect(x+j,i,banded?stride-1:1,banded?1:2,c)
   if(layer>0&&random()<.057)lights.push([x+j,i,random()*12,0])
  }
 }
 for(let i=y+12;i<floor;i+=22+Math.round(random()*30)){
  rect(x-2,i,w+4,3,dark);rect(x-2,i,w+4,1,lit)
  rect(x+side,i+3,sw,2,shade)
  if(layer>1)rect(x+face+1,i+1,fw*.42,1,fire)
 }
 if(layer>0){
  const column=x+face+Math.max(2,fw-5)
  rect(column,y+2,3,Math.min(48,floor-y),dark)
  for(let j=0;j<5;j++)rect(column+1,y+4+j*3,1,2,lit)
  for(let j=0;j<w*.8;j++)pixels.push([x+Math.floor(random()*w),y,random()*44,random()*5,layer])
 }
}
function build(width:number,height:number,anchorX:number,anchorY:number){
 city.width=stage.width=foreground.width=width;city.height=stage.height=foreground.height=height
 cx=anchorX;cy=anchorY;seed=2074;lights.length=pixels.length=0
 pen=base;pen.translate(cx,cy)
 const sky=pen.createLinearGradient(0,-cy,0,130)
 sky.addColorStop(0,'#cce9ee');sky.addColorStop(.56,'#fffae9');sky.addColorStop(1,'#eff6ec')
 pen.fillStyle=sky;pen.fillRect(-cx,-cy,width,height)
 disk(-34,-43,77,'#ffae69')
 for(let i=0;i<8;i++)rect(-112,-35+i*9,156,1+Math.floor(i/3),'#ffe2af')
 for(let i=0;i<Math.ceil(width/10);i++){
  const x=random()*width-cx,y=random()*cy-cy
  for(let j=0;j<8;j++)rect(x+random()*55,y+random()*7,random()*30,1+random()*2,'#fffff677')
 }
 for(let layer=0;layer<3;layer++){
  for(let x=-cx-28;x<width-cx;){
   const w=10+Math.round(random()*14)+layer*5
   const low=Math.abs(x)<78?42:0
   const y=Math.round(9+layer*48-random()*(80+layer*10)+low+Math.max(0,-x-160)*.37)
   tower(x,y,w,layer);x+=w+Math.floor(random()*10)-3
  }
 }
 tower(-146,-68,32,1);tower(-124,-27,30,2)
 tower(76,-80,41,2);tower(90,-108,19,2)
 tower(128,-42,46,3);tower(116,14,28,3)
 tower(-190,31,46,2);tower(-168,61,38,3)
 // Elevated transit viaducts across the valley.
 for(const y of [7,69]){
  rect(-cx,y,width,3,steel);rect(-cx,y-1,width,1,white)
  for(let x=-cx;x<width-cx;x+=37){
   rect(x,y+3,3,height,steel);line(x-9,y+3,x,y+12,steel,2)
   line(x+10,y+3,x,y+12,steel,2)
  }
 }
 const haze=pen.createLinearGradient(0,8,0,162)
 haze.addColorStop(0,'#e1f3ee00');haze.addColorStop(1,'#f4faf2')
 pen.fillStyle=haze;pen.fillRect(-cx,8,width,height)
 tower(167,-9,68,3);tower(-231,115,55,2)
 pen=foreground.getContext('2d')!
 pen.translate(cx,cy)
 // Gate frame. Repeated chamfers form the inset and the orange power channel.
 for(const [inset,color] of [[0,ink],[4,steel],[7,'#7399a2'],[9,ink],[14,fire],[17,'#ffdf80'],[18,ink],[23,'#416778'],[25,'#183947']] as const){
  const r=64-inset,top=-61+inset
  for(let j=0;j<=18;j++)rect(-r+j,top+18-j,2*(r-j),1,color)
  rect(-r,top+18,r*2,125-top,color)
 }
 for(const side of [-1,1]){
  pen.save();pen.scale(side,1)
  rect(1,-14,36,132,'#294d60')
  for(let y=-13;y<119;y+=17){
   rect(2,y,34,1,ink);line(24,y,37,y+10,ink,2)
  }
  rect(55,20,14,111,ink);rect(58,22,8,97,steel)
  for(let y=28;y<111;y+=8)rect(60,y,4,3,'#9bc2bd')
  rect(72,77,13,48,ink);rect(74,79,9,4,fire)
  for(let i=0;i<3;i++)line(36-i*7,-53,32-i*7,-48,'#ffc071',2)
  pen.restore()
 }
 rect(-1,-35,2,155,'#ffbc57')
 // Perspective runway, glowing edge strips and staggered slab seams.
 for(let y=109;y<height-cy;y++){
  const r=35+(y-109)*1.34
  rect(-r,y,2*r,1,steel)
  for(const side of [-1,1]){
   rect(side*r-4,y,8,1,ink)
   rect(side*(r-7),y,2,1,'#ff9861')
   rect(side*r*.34,y,1,1,ink)
  }
  if(random()<.8)rect(-random()*9,y,random()*16,1,'#ffbc7099')
 }
 for(let y=110;y<height-cy;y+=4+(y-109)*.27){
  const r=26+(y-109)*1.34
  rect(-r,y,r*2,1,ink)
 }
 for(const d of [-1,1]){
  for(let i=0;i<6;i++){
   const y=110+i*5+i*i*2,x=d*(42+(y-109)*1.34)
   rect(x-2,y-10-i,5,16+i,ink);rect(x-1,y-9-i,3,3,fire)
  }
 }
}
// Each patrol covers one lane. The runner and the targeting beam share a clock.
function runner(x:number,y:number,t:number,lane:number){
 const stride=Math.sin(t*14)
 const coat=['#ff793a','#ffcd50','#44e3cf'][lane%3]
 pen.save()
 pen.translate(x,y)
 const s=(y-48)/82
 pen.scale(s,s)
 rect(-7,-1,15,2,'#08223677')
 pen.translate(0,-Math.round(Math.abs(stride)*2))
 for(const d of [-1,1]){
  const swing=Math.round(d*stride*3)
  line(d*2,-10,d*2+swing,-6,ink,3)
  line(d*2+swing,-6,d*3,-3-swing,ink,3)
  rect(d*3,-2-swing,3,1,white)
  line(d*4,-16,d*5,-12-swing,ink,3)
  rect(d*5,-13-swing,2,3,coat)
 }
 rect(-4,-18,10,10,ink);rect(-3,-18,8,8,coat)
 rect(-2,-16,6,7,'#203441');rect(-1,-15,4,2,'#64888c')
 rect(-2,-24,6,6,ink);rect(-3,-23,8,4,ink)
 rect(-2,-24,5,1,'#94684b');rect(-2,-19,6,1,'#f5ab76')
 rect(-4,-18,9,1,white)
 pen.restore()
}
function patrol(t:number,lane:number,marks:HTMLCanvasElement[]){
 const d=lane-3
 const phase=(t+lane*12/7)%6,hit=phase-5
 const y=Math.round(132+Math.abs(d)*9+Math.max(0,-hit)*11)
 const x=Math.round(d*(y-58)*.217+2*Math.sin(Math.min(phase,5)*2+lane))
 const u=Math.round(d*29+3*Math.sin(t*1.4+lane*2))
 const v=Math.round((lane%2?-9:43)+4*Math.sin(t*2+lane))
 const locked=hit>-.85&&hit<.18
 if(hit<0)runner(x,y,phase,lane)
 if(hit<=-.85)line(u,v+17,x,y-16,'#ff642dbb')
 if(locked){
  line(u,v+17,x,y-16,hit<0?'#ff794377':'#ff3b12',hit<0?1:4)
  if(hit>=0)line(u+1,v+17,x+1,y-16,white,2)
  for(const a of [-1,1])for(const b of [-1,1]){
   rect(x+a*13-2,y-15+b*18,6,2,fire)
   rect(x+a*15,y-15+b*16,2,6,fire)
  }
 }
 if(hit>=0&&hit<.85){
  pen.globalAlpha=1-hit/.85
  for(let i=0;i<38;i++){
   const r=hit*(12+i*1.5)
   rect(x+Math.sin(i*7)*r,y-16+Math.cos(i*7)*r+hit*hit*25,2+i%3,3,[fire,white,'#ffb730',ink][i%4])
  }
  pen.globalAlpha=1
 }
 pen.save();pen.translate(u,v)
 for(const side of [-1,1]){
  pen.save();pen.scale(side,1)
  line(12,-3,23,-12,ink,5);line(15,-4,25,-13,white,2)
  rect(18,-7,6,15,ink);rect(19,-6,4,8,steel)
  rect(19,6,4,2,mint);rect(20,8,2,4+Math.sin(t*17)*2,'#8effee')
  pen.restore()
 }
 disk(0,0,18,ink);disk(0,-1,17,locked?fire:'#93b8bf');disk(0,0,15,'#081b2a')
 rect(-5,14,10,5,ink);rect(-3,15,6,3,locked?fire:mint)
 pen.restore()
 const mark=marks[lane]
 return {mark,u,v}
}
export function drawCity(ctx:CanvasRenderingContext2D,w:number,h:number,portrait:boolean,t:number,marks:HTMLCanvasElement[]){
 const height=portrait?318:360
 const scale=portrait?Math.min(w/235,Math.max(h*.575/height,w/495)):Math.max(h/height,w/1024)
 const width=Math.ceil(w/scale),rows=Math.ceil(h/scale)
 const anchorX=Math.round(width*(portrait ? .5 : .736))
 const anchorY=Math.round(portrait?Math.min(h*.212/scale,122):rows*.43)
 if(city.width!==width||city.height!==rows||cx!==anchorX||cy!==anchorY)build(width,rows,anchorX,anchorY)
 pen=live;pen.setTransform(1,0,0,1,0,0);pen.drawImage(city,0,0);pen.translate(cx,cy)
 for(const [x,y,phase,antenna] of lights){
  const on=Math.sin(t*2.2+phase+x*.07)
  if(on>.52&&y<135)rect(x,y,antenna?2:1,antenna?2:1,antenna?fire:mint)
 }
 for(const [x,y,start,speed,layer] of pixels){
  const z=(start+t*(4+speed))%44
  pen.globalAlpha=(1-z/44)*.84
  rect(x+Math.floor(z/14),y-z,1,1,palettes[layer][2])
  if(z<24)rect(x,y-z,1,1,palettes[layer][1])
 }
 pen.globalAlpha=1
 for(const [y,velocity] of [[7,29],[69,-42]]){
  const x=((t*velocity+width*20+180)%(width+90)+width+90)%(width+90)-cx-70
  for(let j=0;j<3;j++){
   rect(x+j*22,y-6,21,5,white);rect(x+j*22,y-5,20,2,ink);rect(x+j*22,y-2,21,1,fire)
  }
 }
 pen.drawImage(foreground,-cx,-cy)
 const drones=[1,3,5,0,2,4,6].map(lane=>patrol(t,lane,marks))
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(stage,0,0,width*scale,rows*scale)
 ctx.imageSmoothingEnabled=true
 // Keep fine strokes legible at phone sizes while retaining the pixel hulls.
 ctx.save()
 ctx.globalCompositeOperation='screen'
 for(const {mark,u,v} of drones){
  if(mark)ctx.drawImage(mark,(cx+u-11)*scale,(cy+v-11)*scale,22*scale,22*scale)
 }
 ctx.restore()
}
