import {createRequire} from 'module'
const resolve=createRequire(import.meta.url).resolve
const dir=resolve('three/examples/jsm/loaders/GLTFLoader.js',{paths:[process.cwd(),process.cwd()+'/../..']})
const T=await import(new URL('../../../build/three.module.js','file://'+dir).href)
const {GLTFLoader}=await import(dir)
import fs from 'node:fs'
const g=await new GLTFLoader().parseAsync(new Uint8Array(fs.readFileSync('deliver/Shiyue.glb')).buffer,'')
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
for (const anim of g.animations){
 const n=anim.name, a=mix.clipAction(anim).reset().setLoop(T.LoopOnce,1).play();a.clampWhenFinished=true
 const r=all[n]={},test=(k,v,f,high=false)=>{if(!(k in r)||(high?v>r[k][0]:v<r[k][0]))r[k]=[v,f]}
 const at=k=>byName(k).getWorldPosition(V()), rot=k=>byName(k).getWorldQuaternion(new T.Quaternion())
 let last={},planted={}
 for(let j=0;j<=Math.round(anim.duration*120);j++){
  const f=j/4
  a.time=Math.min(anim.duration-.0000001,f/30);mix.update(0);m.updateMatrixWorld(true)
  for(let s of ['l','r']){
   const plant=n==='Hunt'?(s==='l'?[25,35]:[30,40]):n==='Shift'?(s==='l'?[3,9]:[6,13]):[100,101]
   if(n!=='Run'&&(f<=plant[0]||f>=plant[1])){
    const k=s+Number(f>=plant[1]),p=at('foot_'+s)
    planted[k]??=p
    test('stanceDriftMM',planted[k].distanceTo(p)*1000,f,true)
   }
   let b='ring_'+s,h='hand_'+s,p=at(b)
   const [A,B]=n==='Hunt'?(s==='l'?[10,53]:[16,59]):n==='Tricut'&&s==='r'?[29,40]:[-1,-1]
   if(f<=A||f>=B){
    test('heldMM',p.distanceTo(at(h))*1000,f,true)
    test('angleDeg',rot(h).angleTo(rot(b))*180/Math.PI,f,true)}
   if(f===A||f===B)r[b+f]=p.distanceTo(at(h))*1000
   if(last[b])test('maxStep'+s,p.distanceTo(last[b]),f,true)
   last[b]=p
   const d=byName(b).matrixWorld,local=byName('head').matrixWorld.clone().invert().multiply(d),point=V()
   const other=byName('ring_'+(s==='l'?'r':'l')).matrixWorld.clone().invert().multiply(d)
   const near=p.distanceTo(at("ring_l"))<.87&&s==="r";let gap=9,sep=9
   for(let v of verts[b]){
    point.copy(v).applyMatrix4(local)
    gap=Math.min(gap,Math.hypot(point.x,(point.y-.39)*1.04,point.z)-.485)
    if(near){
     point.copy(v).applyMatrix4(other)
     sep=Math.min(sep,Math.hypot(Math.max(0,.244-Math.hypot(point.x,point.y),Math.hypot(point.x,point.y)-.421),point.z))
    }
   }
   test('headProxyGap'+s,gap,f);if(sep<9)test('bladeToPlane',sep,f)
   for(const k of [b,'foot_'+s]){
    let W=byName(k).matrixWorld.elements,min=99
    for(let v of verts[k])min=Math.min(min,W[1]*v.x+W[5]*v.y+W[9]*v.z+W[13])
    test(k.slice(0,4)+'Height',min,f)
   }
  }
  test('centers',at('ring_l').distanceTo(at('ring_r')),f)
 }
 a.stop();console.log(n,JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(5):v))
}
fs.writeFileSync('qa/check.json',JSON.stringify({triangles:count,actions:all},null,2))

for(const [n,r] of Object.entries(all)){
 if(r.heldMM[0]>.01||r.angleDeg[0]>.05||r.footHeight[0]<0||r.ringHeight[0]<0||r.headProxyGapl[0]<0||r.headProxyGapr[0]<0||r.stanceDriftMM?.[0]>.05)throw Error('Rig QA: '+n)
}
if(Object.keys(all).length!==5)throw Error('Missing animation')
