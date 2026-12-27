import {createRequire} from 'module'
const resolve=createRequire(import.meta.url).resolve
const dir=resolve('three/examples/jsm/loaders/GLTFLoader.js',{paths:[process.cwd(),process.cwd()+'/../..']})
const T=await import(new URL('../../../build/three.module.js','file://'+dir).href)
const {GLTFLoader}=await import(dir)
import fs from 'node:fs'
const g=await new GLTFLoader().parseAsync(new Uint8Array(fs.readFileSync('deliver/Emberhorn.glb')).buffer,'')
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
for(let anim of g.animations){
 let action=mix.clipAction(anim).reset().play();action.clampWhenFinished=true;action.setLoop(T.LoopOnce,1)
 let stats={},N=Math.round(anim.duration*30)
 for(let f=0;f<=N;f+=.25){
 action.time=Math.min(anim.duration-.00000001,f/30);mix.update(0);m.updateMatrixWorld(true)
 const tr=(bone,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(m.getObjectByName(bone).matrixWorld)
 const A=m.getObjectByName('axe').matrixWorld
 const measure=(k,v)=>{if(!(k in stats)||stats[k][0]>v)stats[k]=[v,f]}
 let h=tr('head',0,.4,0),c=tr('chest',0,.095,0),hip=tr('hips',0,.02,0)
 for(let s of [-1,1]){
  let u=s===1?'_l':'_r'
  measure('grip',-tr('hand'+u).distanceTo(tr('axe',0,.224*s)))
  if(anim.name==='Idle'||(anim.name==='Triad'&&s===-1))measure('stance',-tr('foot'+u).distanceTo(V(.305*s,.139,-.045*s)))
  for(let p of verts['foot'+u])measure('footY',p.clone().applyMatrix4(m.getObjectByName('foot'+u).matrixWorld).y)
 }
 for(let p of verts.axe){
 let v=p.clone().applyMatrix4(A)
 measure('floor',v.y);measure('head',v.distanceTo(h));measure('chest',v.distanceTo(c));measure('hips',v.distanceTo(hip))
 }
 }
 action.stop();console.log(anim.name,stats);all[anim.name]=stats
}
fs.writeFileSync('qa/check.json',JSON.stringify(all,null,2))
