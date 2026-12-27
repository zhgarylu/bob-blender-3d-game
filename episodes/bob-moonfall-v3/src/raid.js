import * as T from 'three'
import {V,sin,cos,pi,tau,s,ramp,env,cl} from './world.js'
import score from './score.json'
export const {moves,danger,N,shield,hp}=score
export const heroes=['烬角','星璃','青翎','蚀月'],colors=[0xff8b3d,0xbd84ff,0x43ffbd,0xff4161]
import {route,enemyPos,leap,speed,aim,yaw} from './routes.js'
export const chapters=[[0,'夹击'],[41,'断岩横扫'],[91,'锁魂追撞'],[146,'裂地反击'],[187,'坠天震击'],[244,'赤焰震波'],[282,'双月回猎'],[315,'陨火点名'],[355,'坠星天幕'],[424,'怒角冲锋'],[470,'霜焰裂界'],[572,'六翼飞刃'],[619,'万羽天征'],[716,'坠天震击'],[772,'镜月千杀'],[839,'断岩横扫'],[894,'星门终焉'],[978,'终结']]
const seq=heroes.map((_,i)=>moves.filter(a=>a.i===i).sort((a,b)=>a.start-b.start))
export const findMove=(i,t)=>seq[i].find(a=>a.start<=t&&t<a.start+a.d)
const yaxis=V(0,1,0)
const legs=heroes.map((_,i)=>{let dist=0;return Array.from({length:N+2},(_,t)=>dist+=Math.min(2.56,speed(i,t)*14.4))})
const extra={Rift:['Vault',[[0,0],[23,19],[42,32],[63,44],[77,51],[90,65],[99,69],[130,108]]],Tempest:['Falcon',[[0,0],[15,15],[37,32],[46,38],[69,44],[104,54],[126,84]]],Mirage:['Hunt',[[0,0],[12,10],[20,16],[49,32],[73,45],[85,53],[91,59],[98,66],[132,90]]],Gate:['Nova',[[0,0],[16,12],[52,39],[79,55],[97,62],[104,72],[112,78],[144,108]]]}
function warp(f,k){let n=k.findIndex(a=>a[0]>f);if(n<0)return k.at(-1)[1];let [u,x]=k[n-1],[v,y]=k[n];return x+(y-x)*(f-u)/(v-u)}

export function evaluate(i,t){
 const m=findMove(i,t),p=route(i,t),B=enemyPos(t),v=speed(i,t),clip=m?.clip||(v>.017?'Run':'Idle')
 let f=m?(t-m.start)*m.n/m.d:t%96,name=clip,fr=f,angle=aim(p,B),lift=0,spin=0
 if(clip==='Run'){
  let j=Math.floor(t),d=legs[i],u=t-j
  fr=(d[j]*(1-u)+d[j+1]*u)%24
  let a=aim(route(i,t-3),route(i,t+3))-angle
  let w=ramp(v,.018,.086)
  for(let x of seq[i])w*=1-env(t,x.start-5,x.start,x.start+x.d,x.start+x.d+5)
  if(i===0)w*=1-env(t,420,425,466,472)
  angle+=w*Math.atan2(sin(a),cos(a))
 }
 if(extra[clip]){
  name=extra[clip][0];fr=warp(f,extra[clip][1])
  if(i===0){lift=1.48*env(f,25,48,68,90);spin=tau*ramp(f,31,79)}
  if(i===2)lift=1.39*env(f,16,38,79,104)
  if(i===1){lift=1.42*env(f,10,49,99,125);spin=tau*ramp(f,15,61)}
  if(i===3){
   let w=env(f,21,31,79,98),orb=.499*env(f,18,28,32,44)-.721*env(f,29,48,54,72)+.393*env(f,59,74,77,91)
   p.sub(B).applyAxisAngle(yaxis,orb).multiplyScalar(1+.16*w).add(B)
   angle+=orb;lift=(.66+.376*sin((f-24)*pi/16)**2)*w
  }
 }
 if(clip==="Falcon")lift+=1.14*env(t,269,279,287,297)
 if(i===0)lift+=.96*env(t,264,273,277,287)
 return {m,p,f,fr,clip,name,angle:angle+spin,lift,i,combatPosition:p.clone(),v}
}
export const center=V(0,2.85,.68)
export function hazard(a){
 const start=enemyPos(a.start),lock=route(a.target,a.start),end=enemyPos(a.hit)
 const from=a.kind==='rush'?enemyPos(a.hit-19):end.clone()
 const dir=lock.clone().sub(from).normalize()
 const rays=[-.27,0,.27].map(q=>dir.clone().applyAxisAngle(yaxis,q))
 const points=a.kind==='mark'?heroes.map((_,i)=>route(i,a.start)):a.kind==='smash'?[lock]:[end]
 return {start,lock,end,from,dir,rays,points}
}
export const events=[],enemy=[],history=[]
const hits=moves.flatMap(m=>m.hits.map(([f,power],j)=>({t:m.start+Math.round(f*m.d/m.n),power,i:m.i,rank:m.rank,j,clip:m.clip}))).sort((a,b)=>a.t-b.t)
let health=hp,ward=shield,party=[100,100,100,100],streak=0,mark=-1,source=-1
for(let t=0;t<N;t++){
 if(health>0){
  for(let a of danger){
   const u=t-a.hit,k=a.kind
   if(k==='pulse'?u<0||u>20:k==='rush'?u< -18||u>0:k==='fan'?u< -11||u>0:u!==0)continue
   const {points,from,end,rays}=hazard(a)
   for(let i=0;i<4;i++){
    if(enemy.some(e=>e.start===a.start&&e.i===i))continue
    let {p,clip,lift,f}=evaluate(i,t),rel=p.clone().sub(end),d=rel.length()
    let hit=points.some(q=>q.distanceTo(p)<=a.r)
    if(k==='rush')hit=enemyPos(t).distanceTo(p)<=a.r&&(a.target!==0||i!==0||u>=-1)
    if(k==='sweep')hit=hit&&cos(aim(end,p)-yaw(t))>-.4
    if(k==='fan')hit=rays.some(r=>r.clone().multiplyScalar((u+12)*.82).distanceTo(rel)<a.r)
    if(k==='pulse')hit=Math.abs(d-u*a.r/20)<.39
    if(!hit)continue
    let guard=k==='rush'&&i===0&&a.target===0
    let air=lift+(clip==='Falcon'?1.57*env(f,15,33,47,56):clip==='Vault'?1.25*env(f,21,35,51,65):0)
    let loss=guard?4:air>.6&&['pulse','smash','sweep'].includes(k)?0:a.loss
    party[i]=Math.max(0,party[i]-loss);enemy.push({start:a.start,t,i,loss,kind:k,air,guard})
   }
  }
  for(let h of hits.filter(e=>e.t===t)){
   let dist=evaluate(h.i,t).p.distanceTo(enemyPos(t))
   if(dist>[4.95,16,16,6.64][h.i]||!party[h.i]||!health)continue
   let combo=mark>=t&&h.i!==source
   if(combo){h.power=Math.round(h.power*1.18);mark=-1}
   else if(h.i===2||h.i===1){mark=t+28;source=h.i}
   const take=Math.min(ward,h.power);ward-=take;health=Math.max(0,health-h.power+take)
   events.push({...h,dist,combo,break:ward===0&&take>0,kill:health===0});streak++
  }
 }
 history.push({health,ward,party:[...party],streak})
}
export function state(t){
 let data=history[Math.min(N-1,Math.floor(t))],active=events.filter(e=>t>=e.t&&t<e.t+27)
 let attack=danger.find(a=>t>=a.start&&t<a.hit+(a.kind==='pulse'?26:17)&&data.health>0)
 let flash=active.reduce((v,a)=>Math.max(v,Math.exp(-(t-a.t)*.282)*(a.power>7000?1:.45)),0)
 return {t,...data,active,attack,flash,damage:enemy.filter(e=>t>=e.t&&t<e.t+13&&e.loss)}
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
  obj.rotation.y=angle;let root=bone('root').position.clone()
  obj.position.copy(p).sub(root.applyAxisAngle(yaxis,angle));obj.position.y+=lift
  const strike=enemy.find(e=>e.i===i&&e.loss&&t>=e.t&&t<e.t+12)
  const bend=strike?env(t-strike.t,0,2,3,12):0
  obj.rotation.order='YXZ';obj.rotation.x=-.21*bend+.29*(i===0?env(t,435,447,462,469):0)
  obj.updateMatrixWorld(true)
  if(i===3&&clip==='Hunt'){
   for(let j=0;j<2;j++){
    let ring=bone(j?'ring_r':'ring_l'),k=env(f,j?16:10,j?26:20,j?48:42,j?59:53)
    if(k>0){
     let a=((f-(j?16:10))/43)*tau*(j?-1:1)+.73
     let q=V(sin(a)*3.82,2.48+1.26*sin(a*1.5+j),cos(a)*3.76)
     ring.position.lerp(bone('root').worldToLocal(q.add(enemyPos(t))),k)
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
     ring.position.lerp(root.worldToLocal(q.add(enemyPos(t))),w)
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
