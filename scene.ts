import {clock,surroundings} from './fx'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import arjun from './models/Arjun.glb?inline'
import meeraModel from './models/Meera.glb?inline'
import portal from './models/Portal.glb?inline'
let assets:T.Group[]=[],limbs=[]
export const ready=Promise.all([arjun,meeraModel,portal].map(async url=>{
 let bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))
 return (await new GLTFLoader().parseAsync(bytes.buffer,'')).scene
})).then(all=>{assets=all})
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {patrol} from './logic.ts'
let G=()=>new T.Group(),scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,100)
let renderer,deck,player,agents,targets,risks,relays,gate,n,tiles,old,gait=0
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,8),ring=new T.TorusGeometry(1,.06,6,32),mat={},metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.18})
function piece(parent,color,x,y,z,w,h,d,geo:T.BufferGeometry=cube,lit=false){
 let key=color+':'+lit
 let m=mat[key]??=lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.52,metalness:.12})
 let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
}
function batch(g){
 g.updateMatrixWorld(true)
 let geo=[]
 g.traverse(o=>{if(!o.isMesh)return
 let a=o.geometry.clone().applyMatrix4(o.matrixWorld),c=o.material.color,arr=[]
 // Static sky visibility and lamp spill baked into deck vertices.
 for(let i=0;i<a.attributes.position.count;i++){
 let pos=a.attributes.position,x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
 let ao=Math.max(.2,Math.min(1,.86+1.45*y))*(.84+.16*Math.cos(x*.9+z))
 let rim=Math.pow(Math.abs(x)/(n*.5+.6),6)
 arr.push(c.r*ao+.084*rim,c.g*ao+.036*rim,c.b*ao+.006*rim)
 }
 a.setAttribute('color',new T.Float32BufferAttribute(arr,3));geo.push(a)})
 let merged=mergeGeometries(geo);merged.userData.custom=true
 return new T.Mesh(merged,metal)
}
function place(o,p){o.position.set(p%n-(n-1)/2,0,Math.floor(p/n)-(n-1)/2);return o}
function build(){let g=G();deck.add(g);return g}
const ink=0x111922,white=0xe7e3cf,red=0xff342c,mint=0x45ffcf,amber=0xffc356
function hero(meera){
 let g=build(),model=clone(assets[meera?1:0]);g.add(model)
 limbs=['Leg1','Leg3','Arm1','Arm3'].map(name=>{let bone=model.getObjectByName(name);return [bone,bone.quaternion.clone()]})
 model.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
 piece(g,mint,0,.045,0,.427,.427,.427,ring,true).rotation.x=Math.PI/2
 return g
}
function robot(name){
 let g=build(),bird=name==='Heron',fly=name==='Owl'||name==='Warden'
 let y=fly?.81:bird?.51:.34
 piece(g,ink,0,y,0,.197,.16,.29,ball)
 for(let i of [-1,1]){
 piece(g,white,i*.14,y+.054,0,.094,.145,.27,ball)
 if(fly){
 piece(g,white,i*.31,y,0,.12,.12,.12,ring).rotation.x=Math.PI/2
 }else for(let j of bird?[0]:[-1,1]){
 piece(g,ink,i*.143,y*.54,.18*j,.045,y,.055).rotation.x=.25
 piece(g,white,i*.143,y*.7,.18*j,.085,.21,.095)
 }}
 if(bird){
 piece(g,white,0,.72,-.18,.09,.48,.09).rotation.x=-.28
 piece(g,ink,0,.925,-.41,.075,.05,.25)
 }
 let h=bird?.954:y+.06
 piece(g,white,0,h,-.24,.15,.124,.145,ball)
 piece(g,red,0,h+.04,-.34,.24,.085,.12,cube,true)
 piece(g,red,0,y+.172,0,.12,.03,.15,cube,true)
 return g
}
function init(){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true});document.getElementById('world').append(renderer.domElement)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 scene.add(new T.HemisphereLight(0xe2faff,0x335177,1.6))
 let sun=new T.DirectionalLight(0xffedd4,2.05);sun.position.set(-3,8,-4);scene.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:30})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.016
 let fill=new T.PointLight(0x4bc9ff,14,9);fill.position.set(-2,2,1);scene.add(fill)
 let edge=new T.PointLight(0xff9a43,13,7);edge.position.set(2,1.8,-2);scene.add(edge)
 cam.position.set(0,16,10);cam.lookAt(0,0,0)
 const observer=new ResizeObserver(resize)
 observer.observe(renderer.domElement.parentElement)
 observer.observe(document.getElementById('playArea'))
 window.visualViewport?.addEventListener('resize',resize)
 window.addEventListener('resize',resize)
}
function resize(){
 if(!n || document.getElementById('hud').hidden)return
 const frame=renderer.domElement.parentElement.getBoundingClientRect()
 const w=frame.width,h=frame.height
 if(!w||!h)return
 const area=document.getElementById('playArea').getBoundingClientRect()
 // The gate rises above the far edge. Preserve its headroom on every grid size.
 const scale=Math.min(area.width/(n+.48),area.height/(n*.848+1.17))
 renderer.setSize(w,h,false)
 cam.left=-w/(2*scale);cam.right=-cam.left
 cam.top=h/(2*scale);cam.bottom=-cam.top
 const centerY=area.top-frame.top+area.height/2+.18*scale
 cam.setViewOffset(w,h,w/2-(area.left-frame.left+area.width/2),h/2-centerY,w,h)
 cam.updateProjectionMatrix()
}
export function setup(b,l,female){
 if(!renderer)init()
 if(deck){scene.remove(deck);deck.traverse(o=>{if(o.geometry?.userData.custom)o.geometry.dispose()})}
 deck=G();scene.add(deck);n=b.n;resize()
 let c=Math.floor(l/3),base=G(),palette=[0x354c54,0x53535a,0x35455f,0x45415d,0x66584a][c]
 tiles=[]
 for(let p=0;p<n*n;p++){
 let g=place(G(),p);tiles.push(g);base.add(g)
 piece(g,ink,0,-.25,0,.996,.37,.996)
 piece(g,palette,0,-.063,0,.958,.12,.958)
 piece(g,palette,0,-.003,0,.85,.02,.85)
 for(let i of [-1,1])for(let j of [-1,1])piece(g,0x8d978f,i*.405,.012,j*.405,.042,.014,.042)
 if(c===2)for(let i=-1;i<=1;i++)piece(g,0x4b3930,i*.29,.012,0,.27,.01,.85)
 if(p%n===0||p%n===n-1){
 let i=p%n?1:-1
 piece(g,ink,i*.55,-.18,0,.13,.64,.99)
 piece(g,0xe69437,i*.55,.15,0,.074,.04,.48)
 if(p%2===0){
 piece(g,ink,i*.6,.155,.38,.115,.63,.115)
 piece(g,white,i*.6,.49,.38,.09,.055,.09)
 for(let k=0;k<6;k++)piece(g,c===3?0x50526f:0x23533d,i*(.7+k*.045),-.09+k*.03,.05+k*.09,.074,.39,.085,ball).rotation.z=i*(k-2)*.48
 }}
 if(p>=n*n-n){piece(g,0x242d34,0,-.37,.5,.94,.35,.16);piece(g,amber,0,-.29,.585,.34,.04,.02)}
 }
 let panels=batch(base);panels.receiveShadow=true;deck.add(panels)
 surroundings(deck,c)
 risks=build()
 for(let p of b.traps){
 let g=place(G(),p);risks.add(g)
 piece(g,0x8b2924,0,.024,0,.84,.017,.84)
 for(let i of [-1,1])piece(g,0xff694f,0,.041,0,.65,.015,.097,cube,true).rotation.y=i*.785
 }
 gate=place(build(),n-1)
 let arch=assets[2].clone();arch.position.z=-.48;gate.add(arch)
 for(let i of [-1,1]){
 piece(gate,ink,i*.43,.54,-.42,.15,1.08,.17)
 piece(gate,mint,i*.39,.54,-.33,.065,.97,.04,cube,true)
 }
 piece(gate,mint,0,1.06,-.41,.89,.06,.11,cube,true)
 piece(gate,mint,0,.041,0,.6,.02,.07,cube,true)
 relays=b.keys.map(p=>{let g=place(build(),p);piece(g,amber,0,.46,0,.31,.31,.31,cube,true).rotation.z=.785;piece(g,amber,0,.06,0,.35,.35,.35,ring,true).rotation.x=1.57;return g})
 player=place(hero(female),b.s.p);old=b.s
 agents=b.agents.map(a=>place(robot(a.name),patrol(a,0)))
 agents.forEach(o=>o.traverse(m=>{if(m.isMesh)m.castShadow=true}))
 targets=b.agents.map(()=>{let g=build()
 for(let i of [-1,1])for(let j of [-1,1]){
 piece(g,red,.34*i,.067,.235*j,.06,.032,.26,cube,true)
 piece(g,red,.235*i,.067,.34*j,.26,.032,.06,cube,true)}
 return g})
}
function facing(obj,p,q){if(p!==q)obj.rotation.y=Math.atan2(p%n-q%n,Math.floor(p/n)-Math.floor(q/n))}
export function draw(b,s,scan,now){
 if(s.p!==old.p){facing(player,old.p,s.p);gait=now;old=s}
 risks.visible=scan
 let f=Math.min(1,(now-gait)/250)
 function go(o,p){let pos=tiles[p].position;o.position.lerp(pos,.28)}
 clock.value=now*.001
 limbs.forEach(([o,q],i)=>{o.quaternion.copy(q);o.rotateX(Math.sin(2*Math.PI*f)*[.62,-.62,-.43,.43][i])})
 go(player,s.p);player.position.y=.035+.18*Math.sin(f*Math.PI)+.013*Math.sin(now*.006)
 relays.forEach((o,i)=>{o.visible=!(s.m&1<<i);o.rotation.y=now*.002})
 b.agents.forEach((a,i)=>{
 let p=patrol(a,s.t),q=patrol(a,s.t+1),o=agents[i]
 go(o,p);facing(o,p,q);o.position.y=.05+.03*Math.sin(now*.004+i)
 place(targets[i],q)
 })
 renderer.render(scene,cam)
}
export function pick(x,y){
 let ray=new T.Raycaster(),v=new T.Vector3()
 const rect=renderer.domElement.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height),cam)
 ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),v)
 let a=Math.floor(v.x+n/2),b=Math.floor(v.z+n/2)
 return a>=0&&b>=0&&a<n&&b<n?a+n*b:-1
}
