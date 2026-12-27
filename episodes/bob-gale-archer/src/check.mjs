import {createRequire} from 'module'
const resolve=createRequire(import.meta.url).resolve
const dir=resolve('three/examples/jsm/loaders/GLTFLoader.js',{paths:[process.cwd(),process.cwd()+'/../..']})
const T=await import(new URL('../../../build/three.module.js','file://'+dir).href)
const {GLTFLoader}=await import(dir)
import fs from 'node:fs'
const g=await new GLTFLoader().parseAsync(new Uint8Array(fs.readFileSync('deliver/Qingling.glb')).buffer,'')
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
 let stats={},N=Math.round(anim.duration*30),shots=anim.name==='Falcon'?[38]:anim.name==='Barrage'?[10,24,45]:[]
 for(let f=0;f<=N;f+=.25){
 action.time=Math.min(anim.duration-1e-8,f/30);mix.update(0);m.updateMatrixWorld(true)
 const tr=(b,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(byName(b).matrixWorld)
 const test=(k,v,max=false)=>{if(!(k in stats)||(max?stats[k][0]<v:stats[k][0]>v))stats[k]=[v,f]}
 const pin=tr('nock')
 test('leftGrip',tr('hand_l').distanceTo(tr('bow',.059)),true)
 if(anim.name==='Idle'||anim.name==='Slip'||shots.some((q,i)=>f>=(i?shots[i-1]+7:0)&&f<=q-1))test('rightGrip',tr('hand_r').distanceTo(pin),true)
 shots.forEach((q,j)=>{
 if(f>=(j?shots[j-1]+7:0)&&f<=q)test('arrowToString',tr('arrow'+j).distanceTo(pin),true)
 })
 let length=0
 for(let [u,s] of [['top',1],['bottom',-1]]){
  let end=tr('limb_'+u,0,.734*s,-.234)
  test('cableTip',tr('string_'+u,0,1,0).distanceTo(end),true)
  length+=end.distanceTo(pin)
  const closest=(a,b,p)=>{let d=b.clone().sub(a);return a.clone().addScaledVector(d,Math.max(0,Math.min(1,p.clone().sub(a).dot(d)/d.lengthSq()))).distanceTo(p)}
  for(const name of ['head','forearm_l']){
   const a=end.clone().sub(pin),m=byName(name).matrixWorld.clone().invert()
   const pp=pin.clone().applyMatrix4(m),v=end.clone().applyMatrix4(m).sub(pp)
   const n=1/v.lengthSq();let closestSq=1e3
   for(let point of verts[name]){
    const x=point.x-pp.x,y=point.y-pp.y,z=point.z-pp.z
    const u=Math.max(0,Math.min(1,(x*v.x+y*v.y+z*v.z)*n))
    closestSq=Math.min(closestSq,(x-v.x*u)**2+(y-v.y*u)**2+(z-v.z*u)**2)
   }
   test('vertToCable_'+name,Math.sqrt(closestSq))
  }
  test('stringHead',closest(pin,end,tr('head',0,.367,0)))
  test('stringArm',closest(pin,end,tr('forearm_l',0,-.14,0)))
 }
 test('cableLengthDelta',Math.abs(length-1.889),true)
 for(let b of ['foot_l','foot_r','limb_bottom','limb_top','bow','cape']){
 const w=byName(b).matrixWorld.elements
 let min=Infinity
 for(let p of verts[b])min=Math.min(min,p.x*w[1]+p.y*w[5]+p.z*w[9]+w[13])
 test(b,min)
 }
 if(['Idle','Barrage'].includes(anim.name))test('stance',tr('foot_r').distanceTo(V(-.241,.139,-.153)),true)
 if(anim.name==='Falcon'&&[15,33,37,38,54,60].includes(f))console.log('F',f,'hands',...[tr('hand_l'),tr('hand_r'),tr('head',0,.34,0),tr('arrow0',0,0,1.179)].map(p=>p.toArray().map(n=>+n.toFixed(3))))
 }
 action.stop();console.log(anim.name,stats);all[anim.name]=stats
}
fs.writeFileSync('qa/check.json',JSON.stringify(all,null,2))
