import {track,cardEvent} from './analytics'
import {identify,showCards} from './memories'
import {caption,duration,renderFilm} from './cinema'
import {checkpoint as paintCheckpoint,showCheckpoint} from './checkpoint.ts'
import {board,step,solve,moves,patrol} from './logic.ts'
import {guideTurn,setup,draw,pick,finish,prepareFilm,previewGrid} from './crossing'
const $=(id:string):any=>document.getElementById(id),page=$('page'),hud=$('hud'),music=$('music'),manual=$('manual')
const titles=['The Spillway','Drowned Station','Hanging Forest','The Dead City','The God Machine']
const brief=[
'Remember the red crosses. The brackets show where the drone will land next.',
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
'The signal is coming from the roof. Get both relays to open the lift.',
'The Warden sweeps the third column. Look for gaps between the patrols.',
'Three relays power the core. Plan your first few moves, then use Pulse.',
'Sever the last three links. Reach the gate. Leave no trail home.'
]
const scenes=['Intake','High water','Floodgate','Platform nine','Last departure','Signal box','Canopy','Twin beacons','Skybridge','Street level','Glass towers','The lift','Outer ring','The aperture','Last transmission']
let l=0,b,s,phase='menu',remaining=0,pulse=0,used=false,stats={turns:0,falls:0,hints:0},muted=false,ac,gain,prev=0,checkpoint
try{checkpoint=JSON.parse(localStorage.offgrid1)}catch{}
const num=x=>String(x).padStart(2,'0'),chapter=()=>Math.floor(l/3)
function enableAudio(){
 if(!ac){
 ac=new AudioContext();gain=ac.createGain();gain.connect(ac.destination)
 }
 if(ac.state!=="running")ac.resume().catch(()=>{})
 gain.gain.value=muted?0:1
}
function audioStart(){
 enableAudio()
 music.muted=muted
 if(muted)music.pause()
 else music.play().catch(()=>{})

}
function fx(freq,end,dur=.23,v=.14){
 if(!ac)return
 let osc=ac.createOscillator(),env=ac.createGain(),t=ac.currentTime
 osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur)
 env.gain.setValueAtTime(v,t);env.gain.exponentialRampToValueAtTime(.0001,t+dur)
 osc.connect(env).connect(gain);osc.start();osc.stop(t+dur)
}
function buttonCue(e){
 const button=e.target.closest?.('button:enabled')
 if(!button||muted||!window.AudioContext)return
 const pressed=e.type==='click'
 if(e.type==='pointerover'&&(e.pointerType==='touch'||button.contains(e.relatedTarget)))return
 if(e.type==='focusin'&&!button.matches(':focus-visible'))return
 // Avoid replaying queued hover cues when the browser unlocks audio.
 if(!pressed&&ac?.state==='suspended'&&!navigator.userActivation?.hasBeenActive)return
 enableAudio()
 if(!pressed&&ac.state!=='running')return
 if(pressed)fx(440,880,.11,.07)
 else fx(button.classList.contains('primary')?760:580,1040,.065,.045)
}
for(const event of ['pointerover','focusin','click'])document.addEventListener(event,buttonCue,true)
$('sound').onclick=()=>{muted=!muted;audioStart();syncVoice();$('sound').textContent=muted?'♫ OFF':'♫ ON'}
$('help').onclick=()=>guide()
$('close').onclick=()=>manual.close()
const voice=$('voice') as HTMLAudioElement
function syncVoice(){
 if(phase!=='film'||paused||document.hidden||manual.open||muted||l>=12){voice.pause();return}
 voice.currentTime=elapsed
 voice.play().catch(()=>{})
}
manual.addEventListener('close',syncVoice)
document.addEventListener('visibilitychange',syncVoice)
let moved=false
function showExample(){
 guideTurn($('example'),moved)
 $('demo').textContent=moved?'Reset demo':'Move right →'
 $('exampleNote').textContent=moved?'You moved right. The drone moved left. The traps are hidden now.':'Try moving right. The tile above you is the drone’s next target.'
}
$('demo').onclick=()=>{moved=!moved;showExample()}
function guide(){
 track('guide_open')
 moved=false;showExample()
 $('records').textContent='Crossings cleared: '+records.cleared+' / 15 · Chapters completed: '+Math.floor(records.cleared/3)+' / 5 · Best full run: '+(records.best?records.best+' turns':'Finish all 15 to set a record.')
 manual.showModal();voice.pause()
 manual.querySelector('.guideBody').scrollTop=0
}
function screen(html,actions){
 voice.pause()
 music.volume=.24;document.body.className='';$('world').hidden=true;hud.hidden=true;page.hidden=false
 page.innerHTML=html+'<div class=row></div>'
 let row=page.lastChild
 for(let [i,[name,fn]] of actions.entries()){
 let el=document.createElement('button');el.textContent=name;if(!i)el.className='primary';el.onclick=()=>{if(phase!=='menu')audioStart();fn()};row.append(el)
 }
}
// Older checkpoints have no retry history. Leave those chapters unscored.
let tries:number|null=3
function addTry(){
 if(tries===null)return
 tries++
 if(checkpoint?.l===l){
  checkpoint.crossingTries=tries
  try{localStorage.offgrid1=JSON.stringify(checkpoint)}catch{}
 }
}
const records={cleared:0,best:0,bestCrossingTries:{} as Record<number,number>}
try{Object.assign(records,JSON.parse(localStorage.getItem('ghoststepRecords')||'{}'))}catch{}
// The previous version counted one initial try per chapter instead of three.
for(const [stage,old] of Object.entries((records as any).bestTries||{})){
 if(!records.bestCrossingTries[stage])records.bestCrossingTries[stage]=Number(old)+2
}
function recordProgress(){
 if(!checkpoint)return
 records.cleared=Math.max(records.cleared,checkpoint.l)

 if(checkpoint.l%3===0&&checkpoint.stats.turns>0){
  const stage=checkpoint.l/3
  if(checkpoint.totalCrossingTries)records.bestCrossingTries[stage]=Math.min(records.bestCrossingTries[stage]||Infinity,checkpoint.totalCrossingTries)
  if(stage===5)records.best=Math.min(records.best||Infinity,checkpoint.stats.turns)
 }
 localStorage.setItem('ghoststepRecords',JSON.stringify(records))
}
try{recordProgress()}catch{}
const resetRun=$('resetRun') as HTMLDialogElement
function freshRun(){
 track('run_start')
 audioStart()
 checkpoint=undefined;l=0;tries=3;stats={turns:0,falls:0,hints:0};intro()
}
function askReset(){
 $('saveName').textContent='Crossing '+num(checkpoint.l+1)+' · '+scenes[checkpoint.l]
 $('saveError').hidden=true
 resetRun.showModal()
}
$('dismissReset').onclick=$('cancelReset').onclick=()=>resetRun.close()
$('confirmReset').onclick=()=>{
 try{
  recordProgress()
  localStorage.removeItem('offgrid1')
 }catch{
  $('saveError').hidden=false
  return
 }
 resetRun.close()
 audioStart()
 freshRun()
}
function home(){
 phase='menu'
 const saved=checkpoint&&checkpoint.l<15
 let actions=[[saved?'New run':'Start run',saved?()=>identify(askReset):()=>identify(freshRun)]]
 if(saved)actions.unshift(['Continue · '+num(checkpoint.l+1),()=>identify(()=>{audioStart();track('run_resume');l=checkpoint.l;tries=checkpoint.crossingTries??(checkpoint.nextTries?checkpoint.nextTries+2:l%3===0?3:null);stats={...checkpoint.stats};intro()})])
 screen('<small class="coordinates">Western Ghats &nbsp; / &nbsp; India &nbsp; / &nbsp; 2074</small><h1><img src="wordmark.svg?v=ghost1" alt="GHOSTSTEP"></h1><p>The agents stole every thought but one.<br>Can you remember the way out?</p>',actions)
 const count=Math.floor(records.cleared/3)
 if(count){
  const archive=document.createElement('button')
  archive.id='archive';archive.textContent='Share your memory level · '+count+' / 5'
  archive.onclick=()=>showCards(count,records.bestCrossingTries)
  page.append(archive)
 }
 showCheckpoint()
}
$('home').onclick=home
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let elapsed=0,paused=false,filmFrame=-1
function filmScreen(movie:boolean){
 const c=chapter()
 phase=movie?'film':'intro'
 elapsed=0;paused=false;filmFrame=-1
 const label='Chapter '+num(c+1)+' / 05 &nbsp; · &nbsp; '+scenes[l]
 const action=movie?[['Skip film →',()=>{track('film_skip');filmScreen(false)}],['Pause',toggleFilm]]:[['Scan crossing',start],['Replay film',()=>filmScreen(true)]]
 const heading='<small class="coordinates">'+label+'</small>'
 const content=movie?heading+'<span class="signalTag"></span><div class="subtitles" aria-live="polite"></div><progress max="'+duration+'" value="0"></progress>':
 heading+'<h2>'+titles[c]+'</h2><div class=route>'+titles.map((_,i)=>'<span class="'+(i<=c?'on':'')+'"></span>').join('')+'</div><p>'+brief[l]+'</p>'
 screen('<canvas id="film" aria-hidden="true"></canvas>'+content,action)
 document.body.className=movie?'cinema':'landing briefing'
 if(movie){
  prepareFilm(l)
  if(l<12){
   voice.src='voice/'+num(l+1)+'.mp3'
   music.volume=.085
   syncVoice()
  }
  playFilm(0)
 }
 else renderFilm($('film'),l,duration,true)
}
function toggleFilm(){
 paused=!paused;syncVoice()
 page.querySelector('.row button:last-child').textContent=paused?'Resume':'Pause'
}
function playFilm(dt){
 if(manual.open||document.hidden||paused)return
 if(l<12&&!voice.paused&&!voice.ended&&!muted&&voice.readyState>=2)elapsed=voice.currentTime
 else elapsed+=dt/1000
 if(elapsed>=duration){filmScreen(false);return}
 const frame=Math.floor(elapsed*24)
 if(frame===filmFrame)return
 filmFrame=frame
 renderFilm($('film'),l,elapsed,false)
 if(elapsed>=3.6)previewGrid($('film'),elapsed)
 const tag=elapsed<3.6?(l<12?'Recovered signal ':'Signal lost · ')+num(l+1):elapsed<6.2?'Patrol scan':'First five moves'
 const badge=page.querySelector('.signalTag')
 if(badge.textContent!==tag)badge.textContent=tag
 const subtitle=page.querySelector('.subtitles'),line=caption(l,elapsed)
 if(subtitle.textContent!==line)subtitle.textContent=line
 page.querySelector('progress').value=elapsed
}
function intro(){filmScreen(!reducedMotion.matches)}
function start(){
 track('scan_'+num(l+1))
 b=board(l);s=b.s;phase='scan';pulse=0;used=false;remaining=7000+chapter()*850

 page.hidden=true;hud.hidden=false;$('world').hidden=false;document.body.className='play';setup(b,l)
 $('mission').innerHTML='<small>'+titles[chapter()]+'</small><h3>'+scenes[l]+'</h3><p>'+brief[l]+'</p><footer>Chapter '+num(chapter()+1)+'<div>'+[0,1,2].map(i=>'<i class="'+(i<=l%3?'done':'')+'"></i>').join('')+'</div></footer>'
 const labels=['Trap','Next patrol','Relay','Gate']
 const key=['trap','target','relay','exit'].map((type,i)=>'<span><i class="'+type+'"></i>'+labels[i]+'</span>').join('')
 $('keyline').innerHTML=key.replace('Next patrol','Target')
 $('legend').innerHTML='<small>Tile guide</small>'+key+'<div class="links"></div>'
 fx(140,1100,.8);ui()
}
function updateLinks(){
 const total=b.keys.length
 const count=b.keys.filter((_,i)=>s.m&1<<i).length
 const links=$('legend').querySelector('.links')
 links.innerHTML=total?'<strong>'+count+' / '+total+'</strong> '+(total===1?'relay':'relays')+' linked':'Gate open'
 links.classList.toggle('open',count===total)
}
function targeted(){return b.agents.some(a=>patrol(a,s.t+1)===s.p)}
function note(t){
 updateLinks()
 const danger=phase==='play'&&targeted()
 $('console').classList.toggle('danger',danger)
 $('note').textContent=danger?(t.startsWith('Safe move')?t+' · Move now!':'Move off this tile. Waiting gets you caught!'):t
}
function ui(){
 let scan=phase==='scan'
 let labels=scan?['Start moving →']:['←','↑','↓','→','Wait','Pulse','Hint','Retry']
 $('controls').innerHTML=''
 labels.forEach((label,i)=>{
 let el=document.createElement('button');el.textContent=label;el.disabled=i===5&&used
 if(scan)el.className='primary'
 else {
 const symbols=['M20 12H4m7-7-7 7 7 7','M12 20V4m-7 7 7-7 7 7','M12 4v16m-7-7 7 7 7-7','M4 12h16m-7-7 7 7-7 7','M8 5v14M16 5v14','M2 12h5l3-8 4 16 3-8h5','M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4','M4 10a8 8 0 1 1 1 7M4 4v6h6']
 el.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><path d="${symbols[i]}"/></svg>`+(i>=4?labels[i]:'')
 const key=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Space','E','H','R'][i]
 const label=['Move left','Move up','Move down','Move right','Wait one turn','Pulse • Reveal hidden panels','Hint • Show a safe move','Retry crossing'][i]
 el.setAttribute('aria-label',label);el.setAttribute('aria-keyshortcuts',key);el.title=label+' ('+key+')'
 }
 el.onclick=()=>scan?begin():action([3,0,2,1,4,5,6,7][i])
 $('controls').append(el)
 })
 note(b.keys.length?'Collect all gold relays to unlock the gate.':'Reach the green gate.')
 if(scan)$('note').innerHTML=`<strong class="scanTitle"><i aria-hidden="true"></i>Plan your route</strong><span class="tips"><span><i class="trap"></i>Remember traps</span><span><i class="target"></i>Avoid targets</span></span>`
}
function begin(){track('play');track('crossing_'+num(l+1)+'_start');phase='play';remaining=0;ui();fx(570,110)}
function action(d){
 if(d===7){
  if(phase==='play'||phase==='scan'){track('crossing_'+num(l+1)+'_restart');addTry()}
  else if(phase!=='fail')return
  start();return
 }
 if(phase!=='play')return
 if(d===5){
 if(!used){track('pulse_used');pulse=3000;used=true;ui();note('Pulse active · Live panels revealed');fx(130,900,.6)}
 return}
 if(d===6){
 track('hint_used');let path=solve(b,s);stats.hints++
 note(path?'Safe move · '+['Up ↑','Right →','Down ↓','Left ←','Wait'][path[0]]:'Route blocked. Retry this crossing.');return
 }
 let v=step(b,s,d)
 if(!v){note('Edge of the crossing');return}
 stats.turns++
 if(v.error){
 track('crossing_'+num(l+1)+(v.error==='Live panel'?'_trap':'_caught'))
 finish(b,s,v.p);phase='fail';addTry();stats.falls++;fx(220,26,.75,.33)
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
 track('crossing_'+num(l+1)+'_clear')
 if(l%3===2)cardEvent(chapter()+1,'clear')
 if(l===14)track('run_complete')
 finish(b,s,s.p);phase='won';fx(190,990,.85)
 checkpoint={l:l+1,stats:{...stats},crossingTries:l%3===2?3:tries,totalCrossingTries:l%3===2?tries:null}
 try{localStorage.offgrid1=JSON.stringify(checkpoint);recordProgress()}catch{}
 $('status').textContent='Signal secured'
 note('')
 $('note').innerHTML=`<strong class="cleared"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#08765f" d="M4 0h16v4h4v16h-4v4H4v-4H0V4h4z"/><path fill="#adffdc" d="M4 11h3v3h3v-3h3V8h3V5h3v6h-3v3h-3v3h-3v3H7v-3H4z"/></svg>Crossing complete</strong>
 <span class="routeStats"><span>Your turns <b>${s.t}</b></span><span>Shortest route <b>${b.solution.length}</b></span></span>`
 $('controls').innerHTML='<button class=primary id=next>'+(l===14?'Enter the core':l%3===2?'Next chapter':'Next crossing')+' →</button>'
 const advance=()=>{l++;tries=checkpoint.crossingTries;if(l===15)ending();else intro()}
 if(l%3===2){
  const button=$('next')
  button.textContent='View memory →'
  let viewed=false
  button.onclick=()=>{viewed=true;showCards(chapter()+1,{[chapter()+1]:tries},advance)}
  setTimeout(()=>{
   if(!viewed&&phase==='won'&&button.isConnected&&!document.querySelector('dialog[open]'))button.click()
  },1500)
 }else $('next').onclick=advance
 }}
function ending(choice=0){
 if(choice)track(choice===1?'ending_vanish':'ending_broadcast')
 phase='end'
 if(!choice)screen('<small>NEXUS / Final transmission</small><h2>One last signal</h2><p>The gate opens. You can cut the link and vanish, or broadcast the safe route to everyone still inside. NEXUS is listening.</p>',[['Cut the link',()=>ending(1)],['Send the route',()=>ending(2)]])
 else screen('<small>Journey complete / 15 crossings</small><h2>'+(choice===1?'Gone without a trace':'Signal sent')+'</h2><p>'+(choice===1?'You pull the cable. The patrols sweep the empty bridge as you slip into the valley.':'Your route flashes across the city. The drones turn toward the transmitter. Behind them, hundreds of runners cross the bridge.')+'</p><small>'+stats.turns+' actions · '+stats.falls+' detections · '+stats.hints+' hints</small>',[['Main menu',home],['Other ending',()=>ending()]])
 const art=document.createElement('canvas');art.id='film';page.prepend(art)
 document.body.className='landing briefing finale'
 renderFilm(art,14,duration,true)
}
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return
 let key=e.key.toLowerCase()
 if(phase==='film'&&key===' '&&!document.activeElement.matches('button:focus-visible')){e.preventDefault();if(!e.repeat)toggleFilm();return}
 if(key==='escape'){guide();return}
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
 if(phase==='film')playFilm(dt)
 if(!hud.hidden&&!manual.open&&!document.hidden){

 if(phase==='scan'){
 $('console').style.setProperty('--scan',String(remaining/(7000+chapter()*850)))
 remaining-=dt;if(remaining<=0)begin()
 else $('status').innerHTML='Memorize &nbsp; '+(remaining/1000).toFixed(1)+' s<div style="transform:scaleX('+remaining/(7000+chapter()*850)+')"></div>'
 }else if(phase==='play'){
 if(pulse>0&&(pulse-=dt)<=0)note('Pulse ended · Move from memory')
 let risk=targeted()
 $('status').innerHTML='Crossing '+num(l+1)+' &nbsp; • &nbsp; Turn '+num(s.t)+(risk?' &nbsp; <span class=bad>Move now</span>':'')
 if(risk&&(beat-=dt)<0){fx(97,36,.23,.22);beat=790}
 music.volume+=((risk?.095:.24)-music.volume)*.08
 }
 draw(b,s,phase==='scan'||phase==='fail'||pulse>0,t)
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',()=>{
 if(phase==='end')renderFilm($('film'),14,duration,true)
 else if(phase==='intro'||phase==='film'){
  renderFilm($('film'),l,phase==='intro'?duration:elapsed,phase==='intro')
  if(phase==='film'&&elapsed>=3.6)previewGrid($('film'),elapsed)
 }

})
home();requestAnimationFrame(frame)
