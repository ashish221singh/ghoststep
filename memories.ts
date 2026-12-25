import {memoryArt} from './cinema'
const $=(id:string)=>document.getElementById(id)!
const nameDialog=$('runnerName') as HTMLDialogElement
const gallery=$('memories') as HTMLDialogElement
const input=$('alias') as HTMLInputElement
const canvas=$('cardArt') as HTMLCanvasElement
const message=$('shareText') as HTMLTextAreaElement
const download=$('downloadCard') as HTMLAnchorElement
const share=$('shareCard') as HTMLButtonElement
const url='https://ashish221singh.github.io/offgrid/'
const chapters=[
 ['The Spillway','Footsteps','They erased my name. My feet still knew','the way across the spillway.'],
 ['Drowned Station','An echo','A voice called out from the flooded tracks.','For the first time, I knew it was mine.'],
 ['Hanging Forest','The orange thread','I found a thread tied to a branch.','I’d left a trail for myself.'],
 ['The Dead City','Three seconds','The city showed me my next three steps.','I took a fourth it couldn’t predict.'],
 ['The God Machine','The way home','The agents kept a copy of every memory.','They forgot I could make new ones.']
]
let turns:Record<number,number>={}
function shareMessage(index:number){
 const score=turns[index+1]
 const posts=[
  'I had 7 seconds to memorize the traps. 🧠\nI made it across The Spillway and unlocked my first memory in GHOSTSTEP!',
  'Turns out standing still can save your life. 😅\nI escaped Drowned Station and unlocked my second memory in GHOSTSTEP.',
  'I crossed the skybridge with drones on my heels. That’s 3 of 5 memories unlocked in GHOSTSTEP! 🌿',
  'I’m one memory away from beating GHOSTSTEP. Just cleared The Dead City and unlocked my fourth. 🔓',
  'The agents took my memories. I just stole all five back. 🔓\nI beat all 15 crossings in GHOSTSTEP!'
 ]
 const challenges=[
  score?'I did it in '+score+' turns. Can you beat that?':'Can you get across without getting caught?',
  score?'Six crossings in '+score+' turns. Can you get there faster?':'Can you make it through the station?',
  score?'Nine crossings took me '+score+' turns. How many do you need?':'How far can you get without a hint?',
  score?'12 crossings, '+score+' turns. Race you to the finish?':'Can you finish before I do?',
  score?'My score is '+score+' turns. Who can do it in fewer?':'Can you unlock all five?'
 ]
 return posts[index]+'\n\n'+challenges[index]+'\n'+url
}
let name:string|null=null,chapter=0,total=0,afterName:()=>void,advance:(()=>void)|undefined
let file:File|undefined,revision=0
try{name=localStorage.getItem('ghoststepName')}catch{}
function requestName(next:()=>void){
 afterName=next
 input.value=name||''
 $('nameTitle').textContent=name===null?'What’s your name?':'Change display name'
 nameDialog.showModal()
 input.focus()
}
export function identify(next:()=>void){
 if(name===null)requestName(next)
 else next()
}
$('nameForm').onsubmit=e=>{
 e.preventDefault()
 name=input.value.trim()
 try{localStorage.setItem('ghoststepName',name)}catch{}
 nameDialog.close()
 afterName()
}
$('dismissName').onclick=()=>nameDialog.close()
$('editName').onclick=()=>requestName(paint)
const number=(v:number)=>String(v).padStart(2,'0')
function paint(){
 const version=++revision
 const [place,memory,line1,line2]=chapters[chapter]
 const runner=name||'Ghost'
 const g=canvas.getContext('2d')!
 const ink='#102e3d',paper='#f7f8eb',accent='#ff682d'
 function rect(x:number,y:number,w:number,h:number,color:string){
  g.fillStyle=color;g.fillRect(x,y,w,h)
 }
 function label(value:string,x:number,y:number,size:number,color:string,font='Cond',limit=956){
  g.fillStyle=color;g.font=size+'px '+font+', sans-serif';g.fillText(value,x,y,limit)
 }
 rect(0,0,1080,1350,ink)
 rect(0,0,1080,14,accent)
 label('GHOSTSTEP',58,116,85,paper)
 label('MEMORY   '+number(chapter+1)+'  /  05',730,104,34,'#85f1d8','Body',290)
 memoryArt(chapter,g)
 rect(0,790,1080,560,paper)
 for(let i=0;i<5;i++)rect(60+i*195,835,178,10,i<=chapter?accent:'#cadad7')
 label('CHAPTER '+number(chapter+1)+'   /   '+place.toUpperCase()+'   •   CLEARED',60,918,32,'#a73711','Body')
 label(memory.toUpperCase(),55,1030,110,ink)
 label(line1,60,1102,39,ink,'Body')
 label(line2,60,1156,39,ink,'Body')
 rect(60,1213,960,2,'#b5ccca')
 label(runner,60,1297,58,ink,'Body',490)
 label('ashish221singh.github.io/offgrid/',562,1290,28,'#365565','Body',460)
 canvas.setAttribute('aria-label',runner+' cleared '+place+'. '+line1+' '+line2)
 message.value=shareMessage(chapter)
 $('shareStatus').textContent=''
 $('memoryHeading').textContent=advance?'Memory recovered':'Memory cards'
 $('cardIndex').textContent=number(chapter+1)+' / '+number(total)
 ;($('older') as HTMLButtonElement).disabled=chapter===0
 ;($('newer') as HTMLButtonElement).disabled=chapter===total-1
 $('cardNav').hidden=!!advance||total===1
 $('forward').textContent=advance?(chapter===4?'Enter the core →':'Next chapter →'):'Done'
 if(download.href)URL.revokeObjectURL(download.href)
 download.removeAttribute('href');file=undefined;share.disabled=true
 canvas.toBlob(blob=>{
  if(!blob||version!==revision)return
  const filename='Ghoststep-memory-'+number(chapter+1)+'.png'
  download.href=URL.createObjectURL(blob);download.download=filename
  file=new File([blob],filename,{type:'image/png'})
  share.disabled=false
 },'image/png')
}
export function showCards(count:number,scores:Record<number,number>,next?:()=>void){
 turns=scores
 total=count;chapter=count-1;advance=next
 gallery.showModal()
 gallery.scrollTop=0
 paint()
 if(document.fonts.status==='loading')document.fonts.ready.then(()=>{if(gallery.open)paint()})
}
$('older').onclick=()=>{if(chapter>0){chapter--;paint()}}
$('newer').onclick=()=>{if(chapter<total-1){chapter++;paint()}}
$('dismissCards').onclick=()=>gallery.close()
$('forward').onclick=()=>{gallery.close();advance?.()}
async function copy(){
 try{await navigator.clipboard.writeText(message.value);$('shareStatus').textContent='Message and link copied.'}
 catch{message.focus();message.select();$('shareStatus').textContent='Copy the selected message and link.'}
}
$('copyCard').onclick=copy
share.onclick=async()=>{
 if(!file)return
 if(!navigator.share){
  download.click();await copy();return
 }
 try{
  const files=[file]
  const attach=navigator.canShare?.({files})
  if(!attach)$('shareStatus').textContent='Text sharing only here. Save the PNG to attach it.'
  await navigator.share({title:'GHOSTSTEP',text:message.value,...(attach?{files}:{})})
 }catch(e){
  if(e.name!=='AbortError')$('shareStatus').textContent='Use Save PNG and Copy message to share manually.'
 }
}
if(!navigator.share)share.textContent='Save & copy'
