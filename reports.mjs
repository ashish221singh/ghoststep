import {OAuth2Client} from 'google-auth-library'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {join} from 'node:path'

const configDir=join(homedir(),'.config','ghoststep')
const client=join(configDir,'client.json')
const session=join(configDir,'report-session.json')
const scope='https://www.googleapis.com/auth/analytics.readonly'
if(!existsSync(client))throw Error('Missing desktop OAuth client at '+client)
const {client_id,client_secret}=JSON.parse(readFileSync(client)).installed
const auth=new OAuth2Client(client_id,client_secret)

async function login(){
 const state=randomUUID()
 const {codeVerifier,codeChallenge}=await auth.generateCodeVerifierAsync()
 const server=createServer()
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
 const redirect_uri='http://127.0.0.1:'+server.address().port+'/'
 const url=auth.generateAuthUrl({scope,redirect_uri,state,access_type:'offline',prompt:'consent',code_challenge:codeChallenge,code_challenge_method:'S256'})
 const timeout=setTimeout(()=>{console.error('Authorization timed out. Run node reports.mjs --login again.');server.close();process.exitCode=1},600000)
 server.on('request',async(req,res)=>{
  const query=new URL(req.url,redirect_uri).searchParams
  if(query.get('state')!==state){res.writeHead(400).end();return}
  clearTimeout(timeout)
  server.close()
  try{
   const code=query.get('code')
   if(!code)throw Error()
   const {tokens}=await auth.getToken({code,codeVerifier,redirect_uri})
   if(!tokens.refresh_token)throw Error()
   writeFileSync(session,JSON.stringify({refresh_token:tokens.refresh_token}),{mode:0o600})
   res.end('GHOSTSTEP Reports connected. You can close this tab.')
   console.log('Connected.')
  }catch{
   res.writeHead(400).end('Authorization incomplete. Please retry.')
   process.exitCode=1
  }
 })
 execFileSync(process.platform==='darwin'?'open':'xdg-open',[url],{stdio:'ignore'})
 console.log('Waiting for read-only Analytics authorization.')
}
if(process.argv.includes('--login'))await login()
else await report()

async function report(){
 const days=Number(process.argv.slice(2).find(arg=>arg!=='--live')||7)
 if(!Number.isInteger(days)||days<1||days>365)throw Error('Choose 1–365 days')
 async function post(url,token,data){
  const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)})
  const body=await r.json()
  if(!r.ok)throw Error(body.error.message)
  return body
 }
 if(!existsSync(session))throw Error('Run node reports.mjs --login first.')
 auth.setCredentials(JSON.parse(readFileSync(session)))
 const accessToken=await auth.getAccessToken().then(r=>r.token).catch(()=>{throw Error('Sign in again with node reports.mjs --login')})
 const base='https://analyticsdata.googleapis.com/v1beta/properties/571440339:'
 const realtime=process.argv.includes('--live')
 const result=await post(base+(realtime?'runRealtimeReport':'runReport'),accessToken,{
  ...realtime?{}:{dateRanges:[{startDate:(days-1)+'daysAgo',endDate:'today'}]},
  dimensions:[{name:'eventName'}],metrics:realtime?[{name:'eventCount'}]:[{name:'eventCount'},{name:'totalUsers'}]
 })
 console.log(realtime?'GHOSTSTEP · Last 30 minutes':'GHOSTSTEP · Last '+days+' days including today')
 const rows=(result.rows||[]).map(r=>({event:r.dimensionValues[0].value,count:+r.metricValues[0].value,...realtime?{}:{users:+r.metricValues[1].value}}))
 if(realtime){
  const active=await post(base+'runRealtimeReport',accessToken,{metrics:[{name:'activeUsers'}]})
  console.log('Active users',active.rows?.[0]?.metricValues[0].value??0)
 }
 if(rows.length&&!realtime){
  const users=event=>rows.find(r=>r.event===event)?.users??0
  console.log('Visitors',users('page_view'),'· Players',users('play'),'· Finishers',users('run_complete'))
 }
 if(rows.length)console.table(rows)
 else console.log('No events reported.')
 console.table(['The Spillway','Drowned Station','Hanging Forest','The Dead City','The God Machine'].map((chapter,i)=>{
  const count=name=>rows.find(r=>r.event==='chapter_'+(i+1)+'_'+name)?.count||0
  return {chapter,clears:count('clear'),shares:count('share'),copies:count('copy'),downloads:count('save')}
 }).sort((a,b)=>b.shares-a.shares))
}
