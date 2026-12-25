// Keep tracking scoped to the public game and never pass free-form player input.
const id='G-DNPC0JK30Y'
const live=location.origin==='https://ashish221singh.github.io'&&location.pathname.startsWith('/ghoststep/')
const w=window as any
const preference=document.querySelector<HTMLInputElement>('#analyticsChoice')!
const prompt=document.querySelector<HTMLElement>('#analyticsPrompt')!
const key='ghoststepMetrics'
let active=false,loaded=false
function tag(..._args:any[]){w.dataLayer.push(arguments)}
function consent(allow:boolean){
 active=allow&&live
 preference.checked=active
 prompt.hidden=true
 w['ga-disable-'+id]=!active
 if(!active||loaded)return
 loaded=true
 w.dataLayer=w.dataLayer||[]
 tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'})
 tag('js',new Date())
 tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
  cookie_prefix:'ghoststep',cookie_path:'/ghoststep/',page_location:location.origin+'/ghoststep/',page_referrer:''})
 const script=document.createElement('script')
 script.async=true
 script.referrerPolicy='no-referrer'
 script.src='https://www.googletagmanager.com/gtag/js?id='+id
 document.head.append(script)
}
function choose(allow:boolean){
 try{localStorage.setItem(key,allow?'yes':'no')}catch{}
 consent(allow)
}
if(live){
 let saved=null
 try{saved=localStorage.getItem(key)}catch{}
 consent(saved==='yes')
 prompt.hidden=!!saved
 document.getElementById('analyticsPrefs')!.hidden=false
 document.getElementById('allowMetrics')!.onclick=()=>choose(true)
 document.getElementById('declineMetrics')!.onclick=()=>choose(false)
 preference.onchange=()=>choose(preference.checked)
}
export function track(event:string){
 if(active)tag('event',event)
}
export function cardEvent(chapter:number,event:'clear'|'view'|'share'|'copy'|'save'|'share_start'|'share_cancel'){
 track('chapter_'+chapter+'_'+event)
}
