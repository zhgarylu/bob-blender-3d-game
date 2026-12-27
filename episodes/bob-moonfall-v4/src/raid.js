import * as T from 'three'
import {V,sin,cos,pi,tau,s,ramp,env,cl} from './world.js'
import {heroes,hp,shield} from './brain.mjs'
import {game,frame,vec,route,enemyPos,leap,speed,aim,yaw} from './routes.js'
export {heroes,hp,shield}
export const {moves,danger,N,history,enemy,events,finish,result,down}=game
export const death=result==='win'?finish:Infinity
export const colors=[0xff8b3d,0xbd84ff,0x43ffbd,0xff4161]
export const chapters=[[0,'接敌'],...danger.map(a=>[a.start,a.name+' · '+heroes[a.target]]),...moves.filter(m=>m.rank===3).map(m=>[m.start,heroes[m.i]+' · '+m.title]),[finish,'战局结算']].sort((a,b)=>a[0]-b[0]).filter(([n],i,l)=>!i||n!==l[i-1][0])
const seq=heroes.map((_,i)=>moves.filter(m=>m.i===i))
export const findMove=(i,t)=>seq[i].find(a=>a.start<=t&&t<a.end)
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
  for(let x of seq[i])w*=1-env(t,x.start-5,x.start,x.end,x.end+5)
  if(i===0&&frame(t).guard)w=0
  angle+=w*Math.atan2(sin(a),cos(a))
 }
 if(extra[clip]){
  name=extra[clip][0];fr=warp(f,extra[clip][1])
  if(i===0){lift=1.48*env(f,25,48,68,90);spin=tau*ramp(f,31,79)}
  if(i===2)lift=1.39*env(f,16,38,79,104)
  if(i===1){lift=1.42*env(f,10,49,99,125);spin=tau*ramp(f,15,61)}
  if(i===3){
   lift=(.66+.376*sin((f-24)*pi/16)**2)*env(f,21,31,79,98)
  }
 }
 let j=frame(t).jumps[i]
 if(j>=0)lift+=1.14*env(t,j-10,j-2,j+2,j+10)
 return {m,p,f,fr,clip,name,angle:angle+spin,lift,i,combatPosition:p.clone(),v}
}
export const center=V(0,2.85,.68)
export function hazard(a){
 return {end:vec(a.end),from:vec(a.from),points:a.points.map(vec),rays:a.rays.map(vec)}
}
export function state(t){
 let data=frame(t),active=events.filter(e=>t>=e.t&&t<e.t+27)
 let attack=danger.find(a=>t>=a.start&&t<a.recover&&t<finish)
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
  obj.rotation.order='YXZ';obj.rotation.x=-.21*bend+.29*(i===0&&frame(t).guard?1:0)
  let collapse=Number.isFinite(down[i])?ramp(t,down[i],down[i]+14):0
  obj.rotation.z=Number.isFinite(down[i])?-1.5*collapse:0
  if(Number.isFinite(down[i]))obj.position.y+=collapse*.42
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
