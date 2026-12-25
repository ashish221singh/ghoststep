import {checkpoint as paintCheckpoint,showCheckpoint} from './checkpoint.ts'
import {board,step,solve,moves,patrol} from './logic.ts'
import {setup,draw,pick,ready} from './scene.ts'
const $=(id:string):any=>document.getElementById(id),page=$('page'),hud=$('hud'),music=$('music'),drums=$('drums'),manual=$('manual')
const titles=['The Spillway','Drowned Station','Hanging Forest','The Dead City','The God Machine']
const story=[
['Arjun','Thirty years since the machines took the valley. That dish on the ridge still broadcasts our mother’s distress call. Meera says she can trace it.'],
['Meera','The last train left in 2044. Every night since, the station has announced the names of passengers who never got out. Tonight it called mine.'],
['Arjun','The forest grew through the old listening posts. We found Mum’s climbing rope tied around a tree. The knot was fresh.'],
['Meera','“Welcome back, Administrator.” The whole city lit up when I spoke. I finally told my brother who taught NEXUS to track people.'],
['Nexus','Your mother took the survivors off the network. I borrowed her voice to bring you back, Meera. Only you can reconnect them.']
]
const brief=[
'Cross to the green gate. Memorize red crosses. Red corner marks show the Heron’s NEXT step.',
'The Heron doubles back at the edge. Wait a beat to let it pass.',
'An Owl sweeps vertically. Watch both targets. Never trade places with a machine.',
'Touch the gold relay before the gate. All relays stay lit until collected.',
'The relay is across the flooded tracks. Trace your return route before moving.',
'The last platform is live. Use Pulse to check the panels around the turn.',
'The Mantis moves in a square. It pauses on opposite corners.',
'Collect both relays in either order. Look for a safe place to wait.',
'Moving onto a vacated panel is safe unless you swap places with the patrol.',
'Jackal patrols the lower lane. Find a gap before heading north.',
'Cross the Owl’s lane twice. Its red brackets predict the next landing.',
'The signal is coming from above us. Get both relays to open the lift.',
'The Warden sweeps the third column. Look for gaps between the patrols.',
'Three relays power the core. Plan your first few moves, then use Pulse.',
'Sever the last three links. Reach the gate together. Leave no trail home.'
]
const scenes=['Intake','High water','Floodgate','Platform nine','Last departure','Signal box','Canopy','Twin beacons','Skybridge','Street level','Glass towers','The lift','Outer ring','The aperture','Last transmission']
let l=0,b,s,phase='menu',remaining=0,pulse=0,used=false,stats={turns:0,falls:0,hints:0},muted=false,ac,noise,gain,prev=0,checkpoint
try{checkpoint=JSON.parse(localStorage.offgrid1)}catch{}
const num=x=>String(x).padStart(2,'0'),chapter=()=>Math.floor(l/3),female=()=>l%2===1
function audioStart(){
 if(!ac){
 ac=new AudioContext();gain=ac.createGain();gain.connect(ac.destination)
 let buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 noise=ac.createBufferSource();noise.buffer=buf;noise.loop=true
 let filter=ac.createBiquadFilter();filter.frequency.value=1300
 let vol=ac.createGain();vol.gain.value=.022;noise.connect(filter).connect(vol).connect(gain);noise.start()
 }
 ac.resume();gain.gain.value=muted?0:1;music.volume=.38;music.muted=muted;drums.muted=muted;drums.volume=0;drums.play().catch(()=>{});music.play().catch(()=>{})
}
function fx(freq,end,dur=.23,v=.14){
 if(!ac)return
 let osc=ac.createOscillator(),env=ac.createGain(),t=ac.currentTime
 osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur)
 env.gain.setValueAtTime(v,t);env.gain.exponentialRampToValueAtTime(.0001,t+dur)
 osc.connect(env).connect(gain);osc.start();osc.stop(t+dur)
}
$('sound').onclick=()=>{muted=!muted;audioStart();$('sound').textContent=muted?'♫ OFF':'♫ ON'}
$('help').onclick=()=>manual.showModal()
$('close').onclick=()=>manual.close()
for(let i=0;i<85;i++)$('rain').innerHTML+='<i style="left:'+Math.random()*105+'%;animation-duration:'+(Math.random()*.6+.55)+'s;animation-delay:-'+Math.random()*2+'s"></i>'
function bg(c){
 let box=$('sky'),x=(c-1)%2,y=c>2?1:0
 box.style.background=c?'url(concepts/views.png) '+x*100+'% '+y*100+'% / '+(box.clientWidth>box.clientHeight?'201% auto':'auto 201%')+' no-repeat':'url(concepts/spillway.png) center / cover'
 $('rain').hidden=c===4
}
function screen(html,actions){
 drums.volume=0;document.body.className='';$('world').hidden=true;hud.hidden=true;page.hidden=false
 page.innerHTML=html+'<div class=row></div>'
 let row=page.lastChild
 for(let [i,[name,fn]] of actions.entries()){
 let el=document.createElement('button');el.textContent=name;if(!i)el.className='primary';el.onclick=()=>{audioStart();fn()};row.append(el)
 }
}
function home(){
 phase='menu';bg(0)
 let actions=[['Begin journey',()=>{l=0;stats={turns:0,falls:0,hints:0};intro()}]]
 if(checkpoint&&checkpoint.l<15)actions.unshift(['Continue · '+num(checkpoint.l+1),()=>{l=checkpoint.l;stats={...checkpoint.stats};intro()}])
 screen('<small class="coordinates">Western Ghats &nbsp; / &nbsp; India &nbsp; / &nbsp; 2074</small><h1><img src="wordmark.svg?v=city1" alt="OFFGRID"></h1><p>Two siblings. Five crossings. One way out.<br>Remember the path before the signal dies.</p>',actions)
 showCheckpoint()
}
$('home').onclick=home
function intro(){
 phase='intro';let c=chapter();bg(c)
 screen('<small>Chapter '+num(c+1)+' / 05 &nbsp; • &nbsp; '+scenes[l]+'</small><h2>'+titles[c]+'</h2><div class=route>'+titles.map((_,i)=>'<span class="'+(i<=c?'on':'')+'"></span>').join('')+'</div><small>'+story[c][0]+'</small><p>“'+story[c][1]+'”</p><p>'+brief[l]+'</p>',[['Scan crossing  →',start]])
}
function start(){
 b=board(l);s=b.s;phase='scan';pulse=0;used=false;remaining=7000+chapter()*850
 bg(chapter())
 page.hidden=true;hud.hidden=false;$('world').hidden=false;document.body.className='play';setup(b,l,female())
 $('mission').innerHTML='<small>'+num(chapter()+1)+' / 05 &nbsp; '+titles[chapter()]+' &nbsp; · &nbsp; '+(1+l%3)+'/3</small><h3>'+scenes[l]+'</h3><p>'+brief[l]+'</p>'
 $('keyline').innerHTML='<span class=bad>✕ Live panel</span><span class=bad>⌖ Next patrol</span><span style="color:#ffbf55">◆ Relay</span><b>⊓ Exit</b>'
 $('legend').innerHTML='<span class=bad>✕ &nbsp; Live panel<br>⌖ &nbsp; Next patrol</span><br><span style="color:#ffbf55">◆ &nbsp; Relay</span><br><b>⊓ &nbsp; Exit gate</b><br>↑ ↓ ← → &nbsp; Move'
 fx(140,1100,.8);ui()
}
function note(t){$('note').textContent=t}
function ui(){
 let scan=phase==='scan'
 let labels=scan?['Start moving →']:['←','↑','↓','→','Wait','Pulse','Hint','Retry']
 $('controls').innerHTML=''
 labels.forEach((label,i)=>{
 let el=document.createElement('button');el.textContent=label;el.disabled=i===5&&used
 if(scan)el.className='primary'
 else {
 const key=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space','E','H','R'][i]
 const label=['Move left','Move up','Move down','Move right','Wait one turn','Pulse • Reveal hidden panels','Hint • Show a safe move','Retry crossing'][i]
 el.setAttribute('aria-label',label);el.setAttribute('aria-keyshortcuts',key);el.title=label+' ('+key+')'
 }
 el.onclick=()=>scan?begin():action([3,0,2,1,4,5,6,7][i])
 $('controls').append(el)
 })
 note(scan?'Remember the red crosses. Avoid red brackets on your next move.':'Tap a nearby tile or wait. '+(b.keys.length?'Collect all gold relays.':'Reach the green gate.'))
}
function begin(){phase='play';remaining=0;ui();fx(570,110)}
function action(d){
 if(d===7){start();return}
 if(phase!=='play')return
 if(d===5){
 if(!used){pulse=3000;used=true;ui();note('Pulse active · Live panels revealed');fx(130,900,.6)}
 return}
 if(d===6){
 let path=solve(b,s);stats.hints++
 note(path?'Safe move · '+['Up ↑','Right →','Down ↓','Left ←','Wait'][path[0]]:'Route blocked. Retry this crossing.');return
 }
 let v=step(b,s,d)
 if(!v){note('Edge of the crossing');return}
 stats.turns++
 if(v.error){
 phase='fail';stats.falls++;fx(220,26,.75,.33)
 $('status').innerHTML='<span class=bad>Signal lost</span>'
 note(v.error+' · Study the revealed panels, then retry.')
 $('controls').innerHTML='<button class=primary id=retry>Retry crossing ↵</button>'
 $('retry').onclick=start;return
 }
 let got=v.m!==s.m;s=v
 let left=b.keys.filter((_,i)=>!(s.m&1<<i)).length
 note(got?'Relay linked · '+(left?left+' remaining':'Gate unlocked'):left?'Reach '+left+' gold relay'+(left>1?'s':'')+' before exiting.':'Reach the green gate.')
 if(got)fx(320,930,.45);else fx(d===4?210:115,42,.13)
 if(s.win){
 phase='won';fx(190,990,.85)
 checkpoint={l:l+1,stats:{...stats}}
 try{localStorage.offgrid1=JSON.stringify(checkpoint)}catch{}
 $('status').textContent='Signal secured'
 note('Crossing complete · '+s.t+' turns · Shortest route '+b.solution.length)
 $('controls').innerHTML='<button class=primary id=next>'+(l===14?'Enter the core':l%3===2?'Next chapter':'Next crossing')+' →</button>'
 $('next').onclick=()=>{l++;if(l===15)ending();else if(l%3===0)intro();else start()}
 }}
function ending(choice=0){
 phase='end'
 if(!choice)screen('<small>NEXUS / Final transmission</small><h2>One last signal</h2><p>In the silence, Arjun hears three short clicks. Their mother’s climbing code. She’s alive. Opening the channel will reveal her location to NEXUS.</p>',[['Cut the link',()=>ending(1)],['Answer her',()=>ending(2)]])
 else screen('<small>Journey complete / 15 crossings</small><h2>'+(choice===1?'Offgrid':'Home signal')+'</h2><p>'+(choice===1?'Meera pulls the cable. Arjun flashes three short bursts into the valley with his torch. A hundred lights answer.':'“Look up,” their mother whispers. The dish turns toward the rising sun. A thousand false coordinates flood the network. Somewhere below, a rescue flare goes up.')+'</p><small>'+stats.turns+' actions · '+stats.falls+' detections · '+stats.hints+' hints</small>',[['Main menu',home],['Other ending',()=>ending()]])
}
window.addEventListener('keydown',e=>{
 if(manual.open||e.metaKey||e.altKey||e.ctrlKey)return
 let key=e.key.toLowerCase()
 if(key==='escape'){manual.showModal();return}
 if(e.repeat)return
 if(key===' '&&document.activeElement?.matches('button:focus-visible'))return
 if(key==='enter'&&document.activeElement.tagName!=='BUTTON'){document.querySelector<HTMLButtonElement>(phase==='won'||phase==='fail'||phase==='scan'?'#controls button':'main .primary')?.click();return}
 if(phase!=='play'&&phase!=='scan'&&phase!=='fail')return
 let d=[['arrowup','w'],['arrowright','d'],['arrowdown','s'],['arrowleft','a'],[' '],['e'],['h'],['r']].findIndex(a=>a.includes(key))
 if(d>=0){e.preventDefault();if(phase==='scan'&&d===4)begin();else action(d)}
})
$('world').onclick=e=>{
 if(phase!=='play')return
 let p=pick(e.clientX,e.clientY)
 if(p<0)return
 let d=moves.findIndex(([x,y])=>s.p%b.n+x===p%b.n&&s.p+y*b.n+x===p)
 if(d>=0)action(d);else note('Tap a neighbouring panel to move.')
}
let beat=0
function frame(t){
 if(phase==='menu'&&!document.hidden)paintCheckpoint(t)
 let dt=Math.min(100,t-prev);prev=t
 if(!hud.hidden&&!manual.open&&!document.hidden){
 if(phase!=='play')drums.volume*=.9
 if(phase==='scan'){
 remaining-=dt;if(remaining<=0)begin()
 else $('status').innerHTML='Memorize &nbsp; '+(remaining/1000).toFixed(1)+' s<div style="transform:scaleX('+remaining/(7000+chapter()*850)+')"></div>'
 }else if(phase==='play'){
 if(pulse>0&&(pulse-=dt)<=0)note('Pulse ended · Move from memory')
 let risk=b.agents.some(a=>patrol(a,s.t+1)===s.p)
 $('status').innerHTML=(female()?'Meera':'Arjun')+' &nbsp; • &nbsp; Turn '+num(s.t)+(risk?' &nbsp; <span class=bad>Move now</span>':'')
 if(risk&&(beat-=dt)<0){fx(97,36,.23,.22);beat=790}
 let close=b.agents.some(a=>{
 let q=patrol(a,s.t+1)
 return Math.abs(q%b.n-s.p%b.n)+Math.abs(Math.floor(q/b.n)-Math.floor(s.p/b.n))<2
})
drums.volume+=((risk?.6:close?.32:.025)-drums.volume)*.09
music.volume=risk?.16:.38
 }
 draw(b,s,phase==='scan'||phase==='fail'||pulse>0,t)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',()=>bg(phase==='menu'?0:chapter()))
ready.then(()=>{home();requestAnimationFrame(frame)}).catch(e=>{page.textContent=String(e)})
