import * as T from 'three'
import {V,sin,cos,pi,tau,s,ramp,env,cl} from './world.js'
import score from './score.json'
export const {moves,danger,N,shield,hp}=score
export const heroes=['烬角','星璃','青翎','蚀月'],colors=[0xff8b3d,0xbd84ff,0x43ffbd,0xff4161]
export const chapters=[[0,'集结'],[36,'三连斩'],[63,'引星三式'],[104,'穿林连矢'],[136,'月牙三切'],[186,'闪避'],[213,'腾空旋斩'],[294,'猎隼破空'],[364,'双月回猎'],[434,'坠星天幕'],[529,'蚀日狂潮'],[620,'霜焰裂界'],[741,'万羽天征'],[861,'镜月千杀'],[981,'星门终焉'],[1093,'终结']]
const bases=[[-1.67,2.47],[-4.81,7.66],[5.44,5.99],[3.18,1.12]]
const seq=heroes.map((_,i)=>moves.filter(a=>a.i===i).sort((a,b)=>a.start-b.start))
export const findMove=(i,t)=>seq[i].find(a=>a.start<=t&&t<a.start+a.n)
const aim=(x,z)=>Math.atan2(-x,-z)
const path=(x,z)=>V(x,0,z)
const yaxis=V(0,1,0)
function coord(i,t,m){
 let [x,z]=bases[i],P=path(x,z)
 const change=(a,b,c,d)=>{
  if(t>=a&&t<b)return
  if(t>=b)P.add(path(c,d).applyAxisAngle(yaxis,aim(P.x,P.z)))
 }
 if(i===1)change(189,211,0,1.85)
 if(i===2){change(190,210,1.485,0);change(294,378,0,-1.417)}
 if(i===3){change(191,209,1.56,.17);change(364,454,.93,1.42)}
 if(i===1&&t>=551)P.x-=2.23*ramp(t,551,623)
 if(i===3&&t>=464)P.add(path(.73,.85).multiplyScalar(ramp(t,464,486)))
 P.addScaledVector(P.clone().normalize(),3.55*(1-ramp(t,-8,36)))
 return P
}
const extra={Rift:['Vault',[[0,0],[23,19],[42,32],[63,44],[77,51],[90,65],[99,69],[130,108]]],Tempest:['Falcon',[[0,0],[15,15],[37,32],[46,38],[69,44],[104,54],[126,84]]],Mirage:['Hunt',[[0,0],[12,10],[20,16],[49,32],[73,45],[85,53],[91,59],[98,66],[132,90]]],Gate:['Nova',[[0,0],[16,12],[52,39],[79,55],[97,62],[104,72],[112,78],[144,108]]]}
function warp(f,k){let n=k.findIndex(a=>a[0]>f);if(n<0)return k.at(-1)[1];let [u,x]=k[n-1],[v,y]=k[n];return x+(y-x)*(f-u)/(v-u)}
export function evaluate(i,t){
 let m=findMove(i,t),p=coord(i,t,m),f=m?t-m.start:t%96,clip=m?.clip||'Idle',name=clip,fr=f
 if(i===3&&t>=464&&t<486){name='Run';fr=t-464}
 let angle=aim(p.x,p.z),lift=0,spin=0
 if(extra[clip]){
  name=extra[clip][0];fr=warp(f,extra[clip][1])
  if(i===0){lift=1.66*env(f,25,48,68,90);spin=tau*ramp(f,31,79)}
  if(i===2){lift=1.39*env(f,16,38,79,104);p.addScaledVector(p.clone().normalize(),-1.417*cl((fr-15)/39))}
  if(i===1){lift=1.42*env(f,10,49,99,125);spin=tau*ramp(f,15,61)}
  if(i===3){
   let u=ramp(fr,26,39),w=env(f,21,31,79,98)
   let v=path(.93,1.42).multiplyScalar(-u)
   const orb=2*tau*cl((f-22)/64)
   p.applyAxisAngle(yaxis,orb);angle+=orb
   p.add(v.applyAxisAngle(yaxis,angle));lift=(.44+.62*sin((f-24)*pi/16)**2)*w
  }
 }
 return {m,p,f,fr,clip,name,angle:angle+spin,lift,i}
}
export const center=V(0,2.85,.68)
const hits=moves.flatMap(m=>m.hits.map(([f,power],j)=>({t:m.start+f,power,i:m.i,rank:m.rank,j,clip:m.clip}))).sort((a,b)=>a.t-b.t)
export const events=[],enemy=[],history=[]
let health=hp,ward=shield,party=[100,100,100,100],streak=0
for(let t=0;t<N;t++){
 if(health>0){
  for(let d of danger.filter(d=>d.hit===t)){
   for(let i=0;i<4;i++){
    let {p,clip}=evaluate(i,t)
    let safe=['Blink','Slip','Shift','Tempest','Mirage'].includes(clip)
    const hit=d.kind==='wave'||d.kind==='mark'||(d.kind==='fist'||d.kind==='claw')&&p.distanceTo(path(d.kind==='fist'?-2.32:2.32,2.27))<2.64
    if(hit){
     let loss=safe?0:d.kind==='wave'?24:d.kind==='mark'?12:14
     party[i]=Math.max(0,party[i]-loss);enemy.push({t,i,loss})
    }
   }
  }
  for(let h of hits.filter(e=>e.t===t)){
   let {p}=evaluate(h.i,t)
   if(p.length()>([4.5,14,14,5.8][h.i])||party[h.i]<=0)continue
   const take=Math.min(ward,h.power);ward-=take;health=Math.max(0,health-h.power+take)
   events.push({...h,break:ward===0&&take>0,kill:health===0});streak++
  }
 }
 history.push({health,ward,party:[...party],streak})
}
export function state(t){
 let data=history[Math.min(N-1,Math.floor(t))],active=events.filter(e=>t>=e.t&&t<e.t+27)
 let attack=danger.find(a=>t>=a.start&&t<a.hit+22&&(data.health>0||a.kind==='doom'&&t<1102))
 let flash=active.reduce((v,a)=>Math.max(v,Math.exp(-(t-a.t)*.282)*(a.power>7000?1:.45)),0)
 return {t,...data,active,attack,flash,damage:enemy.filter(e=>t>=e.t&&t<e.t+21)}
}
export function actor(g,i){
 const obj=g.scene, mixer=new T.AnimationMixer(obj),actions={}
 obj.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.side=T.FrontSide}})
 for(let a of g.animations){let m=mixer.clipAction(a);m.clampWhenFinished=true;m.setLoop(T.LoopOnce,1);actions[a.name]=m}
 const bone=k=>obj.getObjectByName(k)
 const at=(k,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(bone(k).matrixWorld)
 let last=null
 function pose(t){
  const r=evaluate(i,t),{name,p,angle,fr,lift,clip,f}=r,a=actions[name]
  if(last!==a){last?.stop();a.reset().play();last=a}
  a.time=Math.min(a.getClip().duration-.00001,fr/30);mixer.update(0)
  obj.rotation.y=angle;obj.position.copy(p);obj.position.y+=lift
  if(i===3&&clip==='Hunt'){
   for(let j=0;j<2;j++){
    let ring=bone(j?'ring_r':'ring_l'),k=env(f,j?16:10,j?26:20,j?48:42,j?59:53)
    if(k>0){
     let a=((f-(j?16:10))/43)*tau*(j?-1:1)+.73
     let q=V(sin(a)*3.82,2.48+1.26*sin(a*1.5+j),cos(a)*3.76)
     ring.position.lerp(bone('root').worldToLocal(q),k)
    }
   }
  }
  if(i===3&&clip==='Mirage'){
   let root=bone('root')
   for(let j=0;j<2;j++){
    let ring=bone(j?'ring_r':'ring_l'),w=env(f,j?21:13,31,70,j?90:84)
    if(w>0){
     obj.updateMatrixWorld(true)
     let a=f*.216+j*pi
     let q=V(cos(a)*2.39,2.585+1.625*sin(a*1.45+j),sin(a)*2.39)
     ring.position.lerp(root.worldToLocal(q),w)
    }
   }
  }
  if(i===2){
   let shots=name==='Barrage'?[10,24,45]:name==='Falcon'?[38]:[]
   for(let [j,u] of shots.entries())if(fr>u&&fr<(name==='Barrage'?54:78))bone('arrow'+j).scale.setScalar(.00001)
  }
  obj.updateMatrixWorld(true)
  return {...r,at,obj,hero:at('hips')}
 }
 return {pose,obj,at}
}
