import {cardEvent} from './analytics'
import {memoryArt} from './cinema'
const $=(id:string)=>document.getElementById(id)!
const nameDialog=$('runnerName') as HTMLDialogElement
const gallery=$('memories') as HTMLDialogElement
const input=$('alias') as HTMLInputElement
const canvas=$('cardArt') as HTMLCanvasElement
const message=$('shareText') as HTMLTextAreaElement
const download=$('downloadCard') as HTMLAnchorElement
const share=$('shareCard') as HTMLButtonElement
const url='https://ashish221singh.github.io/ghoststep/'
const chapters=[
 ['The Spillway','Footsteps','They erased my name. My feet still knew','the way across the spillway.'],
 ['Drowned Station','An echo','A voice called out from the flooded tracks.','For the first time, I knew it was mine.'],
 ['Hanging Forest','The orange thread','I found a thread tied to a branch.','I’d left a trail for myself.'],
 ['The Dead City','Three seconds','The city showed me my next three steps.','I took a fourth it couldn’t predict.'],
 ['The God Machine','The way home','The agents kept a copy of every memory.','They forgot I could make new ones.']
]
let tries:Record<number,number>={}
function shareMessage(index:number){
 const score=tries[index+1]
 const stories=[
  ['The agents erased my memories, but I still remembered the way across The Spillway. 🧠',
   'I unlocked my first memory in GHOSTSTEP. Four more to reclaim.',
   'Think you can cross in fewer tries?', 'Can you find the way across?'],
  ['A voice over the flooded tracks at Drowned Station told me which way to run. Halfway across, I recognized it. It was mine.',
   'I unlocked my second memory in GHOSTSTEP. Three to go.',
   'Can you reach the other side in fewer tries?', 'Would you follow the voice?'],
  ['I followed an orange thread through the Hanging Forest. At the skybridge, I found the other end in my pocket. 🌿',
   'I unlocked my third memory in GHOSTSTEP. I’d left myself a trail.',
   'Can you follow the trail in fewer tries?', 'Where would you leave a clue?'],
  ['Every window in The Dead City showed me three steps ahead. On the fourth, I went left. My reflection went right.',
   'I unlocked my fourth memory in GHOSTSTEP. One left.',
   'Can you get here in fewer tries?', 'Can you outsmart the city?'],
  ['The God Machine had a copy of every memory the agents stole. It had no record of the ones I made on the way back. 🔓',
   'I reclaimed my fifth memory and cleared all 15 crossings in GHOSTSTEP.',
   'Can you beat the final chapter in fewer tries?', 'Can you reclaim all five?']
 ]
 const [scene,unlock,challenge,invite]=stories[index]
 const result=score===3?'3 crossings, 3 tries. No retries!':`It took me ${score} tries to clear this chapter.`
 const prompt=score===3?'Can you match my perfect run?':challenge
 return [scene,unlock,score?result+' '+prompt:invite,url].join('\n\n')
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
 label('ashish221singh.github.io/ghoststep/',562,1290,28,'#365565','Body',460)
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
 tries=scores
 total=count;chapter=count-1;advance=next
 cardEvent(chapter+1,'view')
 gallery.showModal()
 gallery.scrollTop=0
 paint()
 if(document.fonts.status==='loading')document.fonts.ready.then(()=>{if(gallery.open)paint()})
}
$('older').onclick=()=>{if(chapter>0){chapter--;cardEvent(chapter+1,'view');paint()}}
$('newer').onclick=()=>{if(chapter<total-1){chapter++;cardEvent(chapter+1,'view');paint()}}
$('dismissCards').onclick=()=>gallery.close()
$('forward').onclick=()=>{gallery.close();advance?.()}
download.addEventListener('click',()=>cardEvent(chapter+1,'save'))
async function copy(){
 const stage=chapter+1
 try{await navigator.clipboard.writeText(message.value);cardEvent(stage,'copy');$('shareStatus').textContent='Message and link copied.'}
 catch{message.focus();message.select();$('shareStatus').textContent='Copy the selected message and link.'}
}
$('copyCard').onclick=copy
share.onclick=async()=>{
 if(!file)return
 if(!navigator.share){
  download.click();await copy();return
 }
 const stage=chapter+1
 cardEvent(stage,'share_start')
 try{
  const files=[file]
  const attach=navigator.canShare?.({files})
  if(!attach)$('shareStatus').textContent='Text sharing only here. Save the PNG to attach it.'
  await navigator.share({title:'GHOSTSTEP',text:message.value,...(attach?{files}:{})})
  cardEvent(stage,'share')
 }catch(e){
  if(e.name==='AbortError')cardEvent(stage,'share_cancel')
  if(e.name!=='AbortError')$('shareStatus').textContent='Use Save PNG and Copy message to share manually.'
 }
}
if(!navigator.share)share.textContent='Save & copy'
