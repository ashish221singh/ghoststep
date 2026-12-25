import * as T from 'three'
export const clock={value:0}
const water=new T.PlaneGeometry(40,40)
const colors=[0x1c6776,0x984e27,0x144777,0x593572,0x965d26]
const pond=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:clock,tint:{value:new T.Color()}},
vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec2 p;uniform float time;uniform vec3 tint;
float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.545);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
void main(){vec2 v=p*vec2(1.3,9.);float t=time*.6;
float a=noise(v+vec2(t,t))+noise(v*2.2-vec2(t,2.*t))*.45;
float l=pow(max(0.,a-.42),5.)*(.6+.4*cos(p.x*3.));
float fog=1.-smoothstep(2.,10.,length(p));gl_FragColor=vec4(tint*(.28+.56*a)+l*vec3(.66,.74,.8),fog*.82);}`})
const drops=new T.BufferGeometry(),a=[]
for(let i=0;i<1600;i++)a.push(Math.random()*22-11,Math.random(),Math.random()*18-9)
drops.setAttribute('position',new T.Float32BufferAttribute(a,3))
const weather=new T.ShaderMaterial({uniforms:{time:clock},transparent:true,depthWrite:false,
vertexShader:`uniform float time;void main(){vec3 p=position;float h=fract(position.y-time*.8);p.y=h*12.-1.;p.x+=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=12.;}`,
fragmentShader:`void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(.7,.92,1.,(1.-smoothstep(.0,.07,abs(q.x+q.y*.1)))*.2);}`})
export function surroundings(deck:T.Group,c:number){
 if(c<2){let o=new T.Mesh(water,pond);o.rotation.x=-Math.PI/2;o.position.y=-.59;pond.uniforms.tint.value.setHex(colors[c]);deck.add(o)}
 if(c!==4&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let rain=new T.Points(drops,weather);rain.frustumCulled=false;deck.add(rain)}
}
