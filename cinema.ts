import {marks} from './checkpoint'

// One line for each shot. The POV stays with the same runner across all crossings.
const lines=[
 [
  "They stole my name. But my feet remember.",
  "Those red crosses hide live traps.",
  "I have to reach the green gate."
 ],
 [
  "The spillway is filling up.",
  "That drone turns back at the edge.",
  "I can wait and let it pass."
 ],
 [
  "The floodgate is closing.",
  "A second drone sweeps up and down.",
  "I need to watch both targets."
 ],
 [
  "My voice echoes through the flooded station.",
  "A gold relay powers the gate.",
  "I need to step on it first."
 ],
 [
  "Water covers the old tracks.",
  "The relay is on the far side.",
  "I need a path back to the gate."
 ],
 [
  "The last train left years ago.",
  "I can still hear the rails ticking.",
  "One pulse will reveal the traps again."
 ],
 [
  "Someone tied my scarf to the trees.",
  "That guard follows a square.",
  "It pauses at opposite corners."
 ],
 [
  "Two lights cut through the branches.",
  "Both relays have to be lit.",
  "I can take them in either order."
 ],
 [
  "The skybridge sways beneath me.",
  "I can follow a drone into an empty tile.",
  "But we must never trade places."
 ],
 [
  "Every window shows me running.",
  "A new patrol guards the lower lane.",
  "I need a gap to head north."
 ],
 [
  "The glass towers double every searchlight.",
  "The red brackets show the next landing.",
  "I can cross behind the guard."
 ],
 [
  "My signal is coming from above.",
  "Two relays control the lift.",
  "I need both to reach the roof."
 ],
 [
  "The machine knows my every move.",
  "The Warden sweeps the third column.",
  "I need to time my crossing."
 ],
 [
  "My memories are inside the core.",
  "Three relays hold the gate shut.",
  "I’ll save my pulse for the last stretch."
 ],
 [
  "I remember why I came here.",
  "Three final links. Five guards.",
  "Beyond that gate, I can send the route back."
 ]
]
export const duration=10.8
export function caption(level:number,time:number){return lines[level][Math.min(2,Math.floor(time/3.6))]}
const film=document.createElement('canvas'),p=film.getContext('2d')!
const ink='#0c2636',iron='#25475a',orange='#ff612b',cream='#fff4cc',ice='#75ffed'
const palettes=[
 ['#85cbd4','#ffedc3','#ff994c','#83afae','#437e88'],
 ['#708dad','#ffe0ae','#ff8763','#7c9aaa','#3f6583'],
 ['#7ccfbc','#fff2b2','#ffb442','#82b69a','#306c68'],
 ['#968cba','#ffd6bf','#ff715c','#9d8397','#504d72'],
 ['#354968','#ff9876','#ffe190','#885469','#473855']
]
const wave=Math.sin
function box(x:number,y:number,w:number,h:number,c:string){
 p.fillStyle=c;p.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function disk(x:number,y:number,r:number,c:string){
 for(let j=-r;j<=r;j++){
  const d=Math.round(Math.sqrt(r*r-j*j));box(x-d,y+j,2*d+1,1,c)
 }
}
function rod(x:number,y:number,X:number,Y:number,w:number,c:string){
 const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1))
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,c)
}
function scenery(c:number,t:number,pan:number,level:number){
 const [sky,light,sun,far,near]=palettes[c]
 const grad=p.createLinearGradient(0,-175,0,20)
 grad.addColorStop(0,skies[level]);grad.addColorStop(.72,light);grad.addColorStop(1,far)
 p.fillStyle=grad;p.fillRect(-800,-500,1600,1000)
 disk(36-pan*.04,-91,48,sun)
 for(let i=0;i<50;i++)box((i*163-t*3)%1000-480,-160+i*43%105,18+i%6*7,1+i%3,'#fffde556')
 for(let j=0;j<2;j++){
  const col=j?near:far
  for(let i=0;i<54;i++){
   const x=i*24-530-pan*(j ? .22 : .09),y=-45+26*j+Math.floor(23*wave(i*17)+18*wave(i*.6))
   if(c===2){
    box(x,y,6,180,col);disk(x,y,23,col);disk(x-8,y-14,12,col)
    for(let k=0;k<5;k++)box(x+k*5,y,1,50+24*wave(k+i),col)
   }else{
    box(x,y,22,160,col);box(x+4,y-6,12,7,col);box(x+8,y-16,1,14,col)
    for(let k=0;k<9;k++)box(x+3,y+3+k*5,3+(i*k)%14,1,k%4?sky:light)
   }
  }
 }
 if(c===0){
  // Spill gates, waterfalls and spray.
  box(-600,-27,1200,7,iron)
  for(let i=-8;i<9;i++){
   const x=i*74-pan*.38
   box(x,-25,14,200,near);box(x-4,-32,22,9,iron)
   box(x+14,-20,56,180,'#cbf5ed')
   for(let k=0;k<16;k++)box(x+14+k*3,-20+(k*13+t*67)%95,2,32,k%3?sky:cream)
  }
 }else if(c===1){
  for(let i=-6;i<=6;i++){
   const x=i*108-pan*.5
   box(x,-210,9,330,iron);rod(x,-64,x+46,-110,5,iron)
   box(x+6,-94,26,14,ink);box(x+10,-90,18,3,orange)
  }
  box(-700,-16,1400,200,'#50879c')
  for(let i=0;i<100;i++)box(i*113%900-450+wave(t+i)*6,-14+i*29%90,10+i%14,1,light)
 }else if(c===2){
  for(let i=-5;i<6;i++){
   const x=i*110-pan*.36
   box(x,-250,16,400,'#245855');rod(x,-53,x+60,-107,8,near)
   for(let k=0;k<8;k++){disk(x+k*12,-132+15*wave(k+i),24,near);box(x+k*12,-122,2,52+28*wave(k+i),near)}
  }
 }else if(c===3){
  for(let i=-5;i<6;i++){
   const x=i*95-pan*.35
   box(x,-95,42,210,iron);box(x+4,-91,34,54,sky)
   for(let k=0;k<11;k++)box(x+4,-91+5*k,34,1,near)
   box(x+5,-33,32,2,orange)
  }
 }else{
  for(const r of [77,65,48,44,34,29,20])disk(42,-53,r,({77:ink,65:near,48:orange,44:iron,34:ink,29:orange,20:cream} as Record<number,string>)[r])
  for(let i=0;i<12;i++)box(39+57*wave(t+i*.524),-56+57*Math.cos(t+i*.524),6,6,cream)
 }
 for(let i=-14;i<15;i++){
  const x=i*45-pan
  box(x,-12,2,14,iron);box(x,-12,45,1,iron)
  box(x,0,45,5,ink);box(x,1,43,1,cream);box(x,5,45,12,iron)
  box(x,9,32,2,ink);box(x+36,8,6,3,orange)
  rod(x,17,x+22,40,4,ink);rod(x+44,17,x+22,40,4,ink)
  box(x+20,41,9,160,ink)
 }
}
function player(t:number,run:boolean){
 const stride=run?wave(t*15):0
 p.save();p.translate(0,run?-Math.round(2*Math.abs(stride)):0)
 for(const d of [-1,1]){
  const k=d*stride
  rod(0,-13,d*3+5*k,-8,4,ink);rod(d*3+5*k,-8,d*4+8*k,-4-Math.max(0,k)*4,3,ink)
  box(d*4+8*k,-2-Math.max(0,k)*4,6,2,ink)
 }
 box(-4,-23,11,13,ink);box(-6,-22,4,10,iron);box(-4,-23,9,7,orange)
 box(-2,-32,10,10,ink);box(0,-34,6,3,ink);box(3,-29,6,3,ice)
 rod(1,-20,2-stride*7,-15,4,iron);rod(2-stride*7,-15,6-stride*6,-17,3,ink)
 for(let i=0;i<21;i++)box(3-i,-24+wave(i*.35-t*6)*i*.15,2,3,orange)
 p.restore()
}
function guard(x:number,y:number,t:number,logo:HTMLCanvasElement){
 const target=x-30+wave(t*2)*22
 for(let i=0;i<-y;i++){
  const k=i/-y
  box(x+(target-x)*k-k*16,y+i,1+k*32,1,'#ff431d55')
 }
 box(target-16,0,32,2,orange)
 for(const d of [-1,1]){
  rod(x,y,x+d*24,y-11,4,ink);box(x+d*20-2,y-6,6,12,iron);box(x+d*20-1,y+5,4,4,ice)
 }
 disk(x,y,17,ink);disk(x,y,15,'#91c0c4');disk(x,y,13,ink)
 box(x-3,y+14,7,3,orange)
 if(logo){p.save();p.globalCompositeOperation='screen';p.drawImage(logo,x-10,y-10,20,20);p.restore()}
}
export function renderFilm(canvas:HTMLCanvasElement,level:number,time:number,briefing:boolean){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const mobile=w/h<1.15,shot=briefing?3:Math.floor(time/3.6),u=time%3.6/3.6
 const zoom=[1+.28*u,1.95-.42*u,1.32-.3*u,1.05][shot]
 const scale=Math.min(h/200,w/(mobile?224:325))*zoom
 const W=Math.ceil(w/scale),H=Math.ceil(h/scale)
 if(film.width!==W)film.width=W
 if(film.height!==H)film.height=H
 const c=Math.floor(level/3),pan=(shot===2?140*u:time*(3+level%3*7))+level*5
 const anchor=shot===1 ? .41 : briefing&&!mobile ? .69 : .5
 p.setTransform(1,0,0,1,Math.round(W*anchor),Math.round(H*(briefing&&mobile ? .37 : .72)))
 location(level,time,pan)
 const x=shot===0?-75+u*(level%3===1?22:58):shot===2?-35+u*54:-24
 const y=(shot===1?-49:-66)+4*wave(time*2)
 guard((shot===1?29:52)+wave(time)*12,y,time,marks[level%7])
 if(level>=2&&shot!==1&&W*(1-anchor)>146)guard(112-13*wave(time),y-30,time+.9,marks[(level+3)%7])
 p.save();p.translate(Math.round(x),0);player(time,shot===0||shot===2);p.restore()
 for(let i=0;i<60;i++)box((i*183+time*13)%850-430,40-(i*43+time*7)%210,1,1,cream)
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 const out=canvas.getContext('2d')!
 out.imageSmoothingEnabled=false;out.drawImage(film,0,0,w,h)
}

// The board uses the film set without its foreground actors.
export function backdrop(target:HTMLCanvasElement,level:number){
 const w=target.width,h=target.height
 const scale=Math.max(h/290,w/820)
 film.width=Math.ceil(w/scale);film.height=Math.ceil(h/scale)
 p.translate(Math.floor(film.width*.68),Math.floor(film.height*.76))
 location(level,0,level*9)
 const ctx=target.getContext('2d')!
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(film,0,0,w,h)
}
export function runnerSprite(t:number,moving:boolean){
 if(film.width!==44||film.height!==40){film.width=44;film.height=40}
 p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,44,40)
 p.translate(25,38);player(t,moving)
 return film
}
// Stage signatures appear in the establishing shot and behind the playable grid.
const skies=[
 '#87ccdb','#4c9ec6','#496484','#98bfda','#367f92','#463e7f',
 '#80c5a8','#3ea49e','#34706f','#fdad73','#79749b','#403775',
 '#675083','#823c57','#341a37'
]
function location(level:number,t:number,pan:number){
 const c=Math.floor(level/3)
 scenery(c,t,pan,level)
 const x=35-pan*.09
 p.save();p.translate(Math.round(x),-32)
 switch(level){
  case 0: // intake meters
   for(let i=0;i<3;i++){
    box(-112+i*18,-36,12,37,ink);box(-110+i*18,-29,8,24,iron)
    box(-110+i*18,-10-i*5,8,5+i*5,ice)
   }
   break
  case 1:
   for(let y=0;y<55;y++)box(-600,25-y,1200,1,'#2fa6ce88')
   for(let j=0;j<90;j++)box(j*47%460-240+wave(j+t)*8,-28+j%52,10,1,ice)
   break
  case 2:
   for(let d of [-1,1]){
    box(d*90,-130,16,160,iron)
    for(let k=0;k<9;k++)box(d*90,-100+k*12,16,5,orange)
   }
   box(-89,-112+Math.min(45,t*10),185,14,ink)
   break
  case 3:
   box(-122,-130,3,66,ink);box(-137,-81,35,30,ink)
   p.fillStyle=cream;p.font='bold 20px monospace';p.fillText('9',-125,-59)
   break
  case 4:
   for(let k=0;k<8;k++){box(-160+k*38,3,22,8,iron);box(-160+k*38,0,22,3,ice)}
   rod(-170,5,180,5,2,iron);break
  case 5:
   for(let k=0;k<9;k++){
    const u=k*74-260-(t*40)%220
    box(u,-28,72,39,cream);box(u,-22,71,15,ink);box(u,0,72,4,orange)
    for(let j=1;j<6;j++)box(u+12*j,-22,2,15,cream)
   }break
  case 6:
   for(let j=0;j<260;j++)box(j-174,-45+wave(j*.05+t)*10,2,2,orange)
   break
  case 7:
   for(const u of [-117,68]){
    box(u,-55,6,89,ink);disk(u+3,-55,13,'#ffba4188');disk(u+3,-55,7,cream)
   }break
  case 8:
   for(let j=-240;j<240;j++){
    const y=-40-j*j*.0017
    box(j,y,2,2,iron);if(j%20===0)box(j,y,1,-y+10,iron)
   }break
  case 9:
   for(let j=0;j<5;j++){box(j*72-165,-50,24,34,ink);box(j*72-163,-48,20,28,ice);box(j*72-159,-42,10,12,iron)}break
  case 10:
   for(let j=0;j<10;j++)rod(j*42-198,-134,j*42-240,22,4,'#fff9e67a')
   break
  case 11:
   for(const u of [-130,45])box(u,-200,7,240,ink)
   box(-128,-20-(t*14)%70,178,8,orange);break
  case 12:
   for(let i=0;i<44;i++)box(Math.cos(i+t*.32)*90,-30+wave(i+t*.32)*90,4,4,cream)
   break
  case 13:
   for(const u of [-115,-10,87]){rod(u,-58,5,-21,3,orange);disk(u,-58,9,ink);disk(u,-58,6,cream)}
   break
  case 14:
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16+t*.14
    rod(6+80*Math.cos(a),-21+80*wave(a),6+140*Math.cos(a),-21+140*wave(a),2,'#ff502d8c')
   }
 }
 p.restore()
}

// A fresh pixel buffer avoids importing remote image data into the export.
export function memoryArt(c:number,out:CanvasRenderingContext2D){
 film.width=270;film.height=156
 p.translate(121,123)
 location([0,5,7,10,14][c],2.1,22*c)
 p.save();p.translate(-52,0);p.scale(1.55,1.55);player(.08+c*.19,true);p.restore()
 if(c!==4){
  guard(73,-65,2.3,undefined)
  disk(73,-65,8,iron);disk(73,-65,5,orange);box(70,-68,4,3,cream)
 }
 out.imageSmoothingEnabled=false
 out.drawImage(film,0,166,1080,624)
}
