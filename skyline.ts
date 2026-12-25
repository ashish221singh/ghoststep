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
function sentinel(t:number){
 const lift=Math.round(Math.sin(t*1.9)*3)
 pen.save();pen.translate(0,lift)
 // Sweep the deck and light the sensor.
 const target=24*Math.sin(t*1.21)
 for(let y=36;y<=114;y++){
  const k=(y-36)/78
  rect(target*k-17*k,y,1+34*k,1,'#ff481b36')
 }
 rect(target-17,114,34,1,'#ff8752')
 for(const side of [-1,1]){
  pen.save();pen.scale(side,1)
  const flap=Math.round(Math.sin(t*1.9+.6)*2)
  for(let i=0;i<86;i++){
   const y=Math.floor(5-i*.31+flap*i/86)
   const h=Math.ceil((86-i)*.34)
   rect(15+i,y-6,1,h+1,ink)
   rect(15+i,y-6,1,2,'#9ab8bc')
   if(i<65)rect(15+i,y-3,1,Math.ceil((65-i)*.13),steel)
   if(i>23&&i<75)rect(15+i,y+h-9,1,2,fire)
  }
  rect(38,-12,17,27,ink);rect(41,-15,11,3,steel)
  rect(40,-10,13,3,'#698795');rect(42,6,9,3,mint)
  for(let j=0;j<4;j++)rect(42+j*2,14,1,3+Math.sin(t*9+j)*3,'#a3fff6')
  line(27,14,12,31,ink,5);line(26,13,16,25,fire,2)
  pen.restore()
 }
 disk(0,0,34,ink);disk(0,-1,32,'#61828e');disk(0,0,30,'#081d2b')
 for(let j=0;j<3;j++)for(let i=0;i<20;i++){
  const a=t*.48+j*2*Math.PI/3+i/28
  rect(Math.cos(a)*28,Math.sin(a)*28,1,1,mint)
 }
 rect(-8,30,16,7,ink);rect(-4,32,8,3,fire);rect(-2,33,4,1,white)
 pen.restore()
 return lift
}
export function drawCity(ctx:CanvasRenderingContext2D,w:number,h:number,portrait:boolean,t:number){
 const height=portrait?318:360
 const scale=portrait?Math.max(h*.575/height,w/495):Math.max(h/height,w/1024)
 const width=Math.ceil(w/scale),rows=Math.ceil(h/scale)
 const anchorX=Math.round(width*(portrait ? .5 : .736))
 const anchorY=Math.round(portrait?Math.min(h*.265/scale,147):rows*.43)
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
 const lift=sentinel(t)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(stage,0,0,width*scale,rows*scale)
 ctx.imageSmoothingEnabled=true
 return {x:cx*scale,y:(cy+lift)*scale,size:40*scale}
}
