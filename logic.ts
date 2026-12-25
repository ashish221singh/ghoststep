export interface Agent {name:string;path:number[];offset:number}
export interface State {p:number;t:number;m:number;win?:boolean}
export interface Board {n:number;s:State;keys:number[];agents:Agent[];traps:number[];period:number}
export const moves=[[0,-1],[1,0],[0,1],[-1,0],[0,0]]
export function patrol(a:Agent,t:number){
 let k=(t+a.offset)%a.path.length
 return a.path[k]
}
export function step(b:Board,s:State,d:number){
 let {n,traps,agents,keys}=b,[x,y]=moves[d],p=s.p+x+y*n
 if(p<0||p>=n*n||s.p%n+x<0||s.p%n+x>=n)return null
 let t=s.t+1,m=s.m
 if(traps.includes(p))return {error:'Live panel',p}
 for(let a of agents){
 let q=patrol(a,t),r=patrol(a,t-1)
 if(q===p||r===p&&q===s.p)return {error:a.name+' interception',p}
 }
 if(keys.includes(p))m|=1<<keys.indexOf(p)
 return {p,t,m,win:p===n-1&&m===(1<<keys.length)-1}
}
export function solve(b:Board,s:State){
 let list:[State,string][]=[[s,'']],seen=new Set()
 for(let [u,path] of list){
 if(u.win)return path
 let h=u.p+':'+u.t%b.period+':'+u.m
 if(seen.has(h))continue
 seen.add(h)
 for(let i=0;i<5;i++){
 let v=step(b,u,i)
 if(v&&!v.error)list.push([v as State,path+i])
 }
 }
}
export function board(l:number){
 let c=Math.floor(l/3),n=5+c,start=n*(n-1),s={p:start,t:0,m:0},seed=701+l*71
 let rand=k=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*k)
 let agents:Agent[]=[]
 function add(name,path){agents.push({name,path,offset:rand(path.length)})}
 function lane(i,vertical=false){
 let a=Array.from({length:n},(_,j)=>vertical?i+n*j:i*n+j)
 return [...a,...a.slice(1,-1).reverse()]
 }
 add('Heron',lane(Math.floor(n/2)))
 if(l>=2)add('Owl',lane(n-2,true))
 if(l>=6){let i=n+1;add('Mantis',[i,i,i+1,i+n+1,i+n+1,i+n])}
 if(l>=9)add('Jackal',lane(n-2))
 if(l>=12)add('Warden',lane(2,true))
 let period=2*n-2
 while(agents.some(a=>period%a.path.length))period+=2*n-2
 for(let trial=0;trial<500;trial++){
 let keys=l<3?[]:[l%2?n+1:n*(n-2)+n-1]
 if(l>=7)keys.push(l%2?n*n-2:0)
 if(l>=13)keys.push(4*n+4)
 let traps=[]
 while(traps.length<4+l+Math.floor(l/3)){
 let p=rand(n*n)
 if(![start,n-1,...keys,...traps].includes(p))traps.push(p)
 }
 let b={n,s,keys,agents,traps,period}
 let solution=solve(b,s)
 if(solution&&solution.length>=2*n-2+(l<2?0:2))return {...b,solution}
 }
 throw Error(String(l))
}
