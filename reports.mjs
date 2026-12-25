import {execFileSync} from 'node:child_process'
const project='ghoststep-reports-221'
const reader='game-reports@'+project+'.iam.gserviceaccount.com'
const account=process.env.GHOSTSTEP_ACCOUNT||execFileSync('git',['config','--local','ghoststep.account'],{encoding:'utf8'}).trim()
const days=Number(process.argv[2]||7)
if(!Number.isInteger(days)||days<1||days>365)throw Error('Choose 1–365 days')
async function post(url,token,data){
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error.message)
 return body
}
const user=execFileSync('gcloud',['auth','print-access-token','--account='+account],{encoding:'utf8'}).trim()
const {accessToken}=await post('https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/'+reader+':generateAccessToken',user,{scope:['https://www.googleapis.com/auth/analytics.readonly'],lifetime:'600s'})
const base='https://analyticsdata.googleapis.com/v1beta/properties/571440339:'
const realtime=process.argv.includes('--live')
const result=await post(base+(realtime?'runRealtimeReport':'runReport'),accessToken,{
 ...realtime?{}:{dateRanges:[{startDate:(days-1)+'daysAgo',endDate:'today'}]},
 dimensions:[{name:'eventName'}],metrics:[{name:'eventCount'},{name:realtime?'activeUsers':'totalUsers'}]
})
console.log(realtime?'GHOSTSTEP · Last 30 minutes':'GHOSTSTEP · Last '+days+' days including today')
const rows=(result.rows||[]).map(r=>({event:r.dimensionValues[0].value,count:+r.metricValues[0].value,users:+r.metricValues[1].value}))
if(rows.length)console.table(rows)
else console.log('No events reported.')
console.table(['The Spillway','Drowned Station','Hanging Forest','The Dead City','The God Machine'].map((chapter,i)=>{
 const count=name=>rows.find(r=>r.event==='chapter_'+(i+1)+'_'+name)?.count||0
 return {chapter,clears:count('clear'),shares:count('share'),copies:count('copy'),downloads:count('save')}
}).sort((a,b)=>b.shares-a.shares))
