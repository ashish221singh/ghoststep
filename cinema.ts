import {marks} from './checkpoint'

// One line for each shot. The POV stays with the same runner across all crossings.
const lines=[
 ['They took my name. My face. Even the sound of my voice.', 'But when the spillway opened, my feet knew where to go.', 'Three steps. Wait for the light. Then run.'],
 ['The water climbed another notch.', 'The patrol turned back before I expected it.', 'I held my breath and let it pass.'],
 ['I could see the station across the floodgate.', 'A second light cut across the first.', 'There was a gap between them. Just one step wide.'],
 ['The station was underwater. The speakers still worked.', 'A voice called out a platform number. My voice.', 'I followed it down to the tracks.'],
 ['A single light blinked across the rails.', 'The water carried the sound of my footsteps.', 'I needed a way back before the patrol heard me.'],
 ['The last train left years ago.', 'Something in the signal box was still sending directions.', 'The next stop was above the trees.'],
 ['Someone had tied orange thread around the branches.', 'I found the other end in my pocket.', 'How many times had I taken this path?'],
 ['Two lights burned through the leaves.', 'Each one lit half the bridge.', 'I had to reach them both.'],
 ['The bridge swayed over the canopy.', 'An agent crossed it first.', 'I stepped into the shadow it left behind.'],
 ['Every window lit up when I reached the city.', 'On every screen, I saw myself running.', 'The feed was three seconds ahead.'],
 ['Glass towers doubled every searchlight.', 'Only one reflection followed my steps.', 'I watched where it went next.'],
 ['The signal came from above the clouds.', 'The lift had two dead switches.', 'I knew which one to touch first.'],
 ['At the top, I found a machine full of memories.', 'I could hear a thousand voices trying to get out.', 'Mine was one of them.'],
 ['Three links held the network together.', 'I felt a memory return with each flicker.', 'I remembered why I came here.'],
 ['I had left myself a way out.', 'The agents had followed me all the way to the core.', 'One last crossing. Then I could send the route back.']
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
function scenery(c:number,t:number,pan:number){
 const [sky,light,sun,far,near]=palettes[c]
 const grad=p.createLinearGradient(0,-175,0,20)
 grad.addColorStop(0,sky);grad.addColorStop(.72,light);grad.addColorStop(1,far)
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
 const c=Math.floor(level/3),pan=shot===2?140*u:time*3
 const anchor=shot===1 ? .41 : briefing&&!mobile ? .69 : .5
 p.setTransform(1,0,0,1,Math.round(W*anchor),Math.round(H*(briefing&&mobile ? .37 : .72)))
 scenery(c,time,pan)
 const x=shot===0?-75+u*58:shot===2?-35+u*54:-24
 const y=(shot===1?-49:-66)+4*wave(time*2)
 guard((shot===1?29:52)+wave(time)*12,y,time,marks[level%7])
 if(shot!==1&&W*(1-anchor)>146)guard(112-13*wave(time),y-30,time+.9,marks[(level+3)%7])
 p.save();p.translate(Math.round(x),0);player(time,shot===0||shot===2);p.restore()
 for(let i=0;i<60;i++)box((i*183+time*13)%850-430,40-(i*43+time*7)%210,1,1,cream)
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 const out=canvas.getContext('2d')!
 out.imageSmoothingEnabled=false;out.drawImage(film,0,0,w,h)
}
