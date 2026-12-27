import {createRequire} from 'module'
const resolve=createRequire(import.meta.url).resolve
const dir=resolve('three/examples/jsm/loaders/GLTFLoader.js',{paths:[process.cwd(),process.cwd()+'/../..']})
const T=await import(new URL('../../../build/three.module.js','file://'+dir).href)
const {GLTFLoader}=await import(dir)
import fs from 'node:fs'
const g=await new GLTFLoader().parseAsync(new Uint8Array(fs.readFileSync('deliver/Asteria.glb')).buffer,'')
const m=g.scene,mix=new T.AnimationMixer(m),V=(...v)=>new T.Vector3(...v),all={}
m.updateMatrixWorld(true)
let count=0
const verts={}, inv={}
m.traverse(o=>{if(!o.isSkinnedMesh)return
const a=o.geometry.attributes;count+=o.geometry.index.count/3
for(let i=0;i<a.position.count;i++){
 let j=a.skinIndex.getX(i),b=o.skeleton.bones[j].name
 let p=V().fromBufferAttribute(a.position,i).applyMatrix4(o.skeleton.boneInverses[j])
 ;(verts[b]??=[]).push(p)
}})
for(let [k,vs] of Object.entries(verts)){let map=new Map();for(let v of vs)map.set(v.toArray().map(a=>a.toFixed(6)).join(','),v);verts[k]=Array.from(map.values())}
console.log('TRIS',count,'parts',Object.keys(verts))
const byName=n=>m.getObjectByName(n)
for(const anim of g.animations){
 const action=mix.clipAction(anim).reset().play();action.clampWhenFinished=true;action.setLoop(T.LoopOnce,1)
 let stats={},N=Math.round(anim.duration*30)
 for(let f=0;f<=N;f+=.25){
 action.time=Math.min(anim.duration-.00000001,f/30);mix.update(0);m.updateMatrixWorld(true)
 const tr=(bone,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(byName(bone).matrixWorld)
 const test=(k,v,max=false)=>{if(!(k in stats)||(max?stats[k][0]<v:stats[k][0]>v))stats[k]=[v,f]}
 test('grip',tr('hand_r').distanceTo(tr('staff')),true)
 test('axis',tr('dial').distanceTo(tr('staff',0,.94)),true)
 for(let b of ['foot_l','foot_r','staff','cape','skirt']){
 const w=byName(b).matrixWorld.elements
 let min=Infinity
 for(let p of verts[b])min=Math.min(min,p.x*w[1]+p.y*w[5]+p.z*w[9]+w[13])
 test(b,min)
 }
 if(['Idle','Triad','Nova'].includes(anim.name))for(let s of [-1,1])test('stance',tr(s>0?'foot_l':'foot_r').distanceTo(V(s*.234,.139,-.045*s)),true)
 if(anim.name==='Nova'&&f>=12&&f<=92)test('plant',tr('staff',0,-1.013).distanceTo(V(-.861,.003,.613)),true)
 }
 action.stop();console.log(anim.name,stats);all[anim.name]=stats
}
fs.writeFileSync('qa/check.json',JSON.stringify(all,null,2))
