// Write one new 120 Hz animation into each original GLB. Keep every original bufferView and clip.
import {enemyPos} from './routes.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {actor,moves} from './raid.js'
import fs from 'node:fs'
const uint=v=>{const b=Buffer.alloc(4);b.writeUInt32LE(v);return b}
const four=(b,pad=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,pad)])
const load=b=>new GLTFLoader().parseAsync(new Uint8Array(b).buffer,'')
const names=['Emberhorn','Asteria','Qingling','Shiyue']
async function bake(i){
 const m=moves.find(a=>a.i===i&&a.rank===3),src=fs.readFileSync('assets/'+names[i]+'.glb')
 let n=src.readUInt32LE(12),g=JSON.parse(src.subarray(20,n+20)),blob=[src.subarray(n+28)],off=blob[0].length
 let anim={name:m.clip,channels:[],samplers:[],extras:{label:m.title,ticksPerSecond:30,impactFrames:m.hits.map(a=>Math.round(a[0]*m.d/m.n)),targetDistance:null}}
 const model=await load(src),a=actor(model,i),start=a.pose(m.start)
 anim.extras.targetDistance=+start.p.distanceTo(enemyPos(m.start)).toFixed(5)
 const inv=a.obj.matrixWorld.clone().invert(),ids=g.skins[0].joints
 const joints=ids.map(j=>a.obj.getObjectByName(g.nodes[j].name))
 const ch=joints.map(()=>({translation:[],rotation:[],scale:[]}))
 const times=[],mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
 function key(j,b){
  mat.copy(b.matrix)
  if(b.name==='root')mat.multiplyMatrices(inv,b.matrixWorld)
  mat.decompose(v,q,s)
  let r=ch[j].rotation,n=r.length
  if(n&&q.dot(new T.Quaternion().fromArray(r,n-4))<0)q.set(-q.x,-q.y,-q.z,-q.w)
  r.push(...q.toArray());ch[j].translation.push(...v.toArray());ch[j].scale.push(...s.toArray())
 }
 for(let k=0;k<=m.d*4;k++){
  let t=m.start+Math.min(m.d-.00001,k*.25)
  a.pose(t);times.push(k/120)
  joints.forEach((b,j)=>key(j,b))
 }
 function add(values,d){
  if(!values.every(Number.isFinite))throw Error('invalid keyframe')
  let buf=Buffer.from(Float32Array.from(values).buffer)
  g.bufferViews.push({buffer:0,byteOffset:off,byteLength:buf.length})
  off+=buf.length;blob.push(buf)
  let x={bufferView:g.bufferViews.length-1,componentType:5126,count:values.length/d,type:d===1?'SCALAR':'VEC'+d}
  if(d===1){x.min=[0];x.max=[Math.fround(values.at(-1))]}
  g.accessors.push(x);return g.accessors.length-1
 }
 const input=add(times,1)
 for(let [j,streams] of ch.entries())for(let [path,data] of Object.entries(streams)){
  let output=add(data,path==='rotation'?4:3)
  anim.channels.push({sampler:anim.samplers.length,target:{node:ids[j],path}})
  anim.samplers.push({input,output,interpolation:'LINEAR'})
 }
 g.animations.push(anim);g.buffers[0].byteLength=off
 const json=four(Buffer.from(JSON.stringify(g)),32),bin=Buffer.concat(blob)
 const result=Buffer.concat([uint(0x46546c67),uint(2),uint(28+json.length+bin.length),uint(json.length),uint(0x4e4f534a),json,uint(bin.length),uint(0x004e4942),bin])
 fs.writeFileSync('deliver/'+names[i]+'-Raid.glb',result)
 const check=await load(result),mix=new T.AnimationMixer(check.scene),clip=check.animations.find(o=>o.name===m.clip)
 const act=mix.clipAction(clip).setLoop(T.LoopOnce,1).play();act.clampWhenFinished=true
 const re=joints.map(b=>check.scene.getObjectByName(b.name))
 let maxMM=0,maxDelta=0
 for(let k=0;k<=m.d*4;k++){
  a.pose(m.start+Math.min(m.d-.00001,k*.25))
  act.time=Math.fround(k/120);mix.update(0);check.scene.updateMatrixWorld(true)
  for(let [j,o] of joints.entries()){
   mat.multiplyMatrices(inv,o.matrixWorld)
   let d=mat.elements.map((x,k)=>Math.abs(x-re[j].matrixWorld.elements[k]))
   maxMM=Math.max(maxMM,Math.hypot(...d.slice(12,15))*1000)
   maxDelta=Math.max(maxDelta,...d.slice(0,12))
  }
 }
 if(maxMM>.1||maxDelta>.001)throw Error('roundtrip error '+maxMM+' '+maxDelta)
 return {name:names[i],clips:check.animations.map(a=>a.name),...anim.extras,frames:times.length,joints:ids.length,maxMM,maxDelta}
}
;(async()=>{
 let report=[];for(let i=0;i<4;i++)report.push(await bake(i))
 fs.writeFileSync('qa/baked.json',JSON.stringify(report,null,2));console.log(report)
})().catch(e=>{console.error(e);process.exitCode=1})
