// Additional segment/triangle test on the animated GLB. Centerlines, not a swept volume.
import {createRequire} from 'module'
const resolve=createRequire(import.meta.url).resolve
const dir=resolve('three/examples/jsm/loaders/GLTFLoader.js',{paths:[process.cwd(),process.cwd()+'/../..']})
const T=await import(new URL('../../../build/three.module.js','file://'+dir).href)
const {GLTFLoader}=await import(dir)
import fs from 'node:fs'
const g=await new GLTFLoader().parseAsync(new Uint8Array(fs.readFileSync('deliver/Qingling.glb')).buffer,'')
const m=g.scene,mix=new T.AnimationMixer(m),V=(...v)=>new T.Vector3(...v),all={}
const groups={head:[],forearm_l:[]}
m.traverse(o=>{
 if(!o.isSkinnedMesh)return
 const attr=o.geometry.attributes,idx=o.geometry.index
 const pt=(i,j)=>V().fromBufferAttribute(attr.position,i).applyMatrix4(o.skeleton.boneInverses[j])
 for(let a=0;a<idx.count;a+=3){
  let i=idx.getX(a),j=attr.skinIndex.getX(i),k=o.skeleton.bones[j].name
  if(k in groups)groups[k].push([pt(i,j),pt(idx.getX(a+1),j),pt(idx.getX(a+2),j)])
 }
})
const tr=(b,x=0,y=0,z=0)=>V(x,y,z).applyMatrix4(m.getObjectByName(b).matrixWorld)
const ray=new T.Ray(),tmp=V()
for(const anim of g.animations){
 const action=mix.clipAction(anim).reset().play();action.clampWhenFinished=true;action.setLoop(T.LoopOnce,1)
 let issues={},N=Math.round(anim.duration*30)
 for(let f=0;f<=N;f+=.25){
  action.time=Math.min(anim.duration-1e-8,f/30);mix.update(0);m.updateMatrixWorld(true)
  for(const [b,tris] of Object.entries(groups)){
   const inv=m.getObjectByName(b).matrixWorld.clone().invert()
   function test(key,a,z){
    a.applyMatrix4(inv);z.applyMatrix4(inv)
    const d=a.distanceToSquared(z);ray.set(a,z.clone().sub(a).normalize())
    for(const [p,q,r] of tris)if(ray.intersectTriangle(p,q,r,false,tmp)&&tmp.distanceToSquared(a)<d){
     ;(issues[key+'_'+b]??=[]).push(f);break
    }
   }
   for(const u of ['top','bottom'])test(u,tr('nock'),tr('string_'+u,0,1,0))
   for(const k of ['arrow0','arrow1','arrow2']){
    const a=tr(k),z=tr(k,0,0,1.179)
    if(z.distanceTo(a)>1.11)test('shaft',a,z)
   }
  }
 }
 action.stop();all[anim.name]=issues
}
console.log(JSON.stringify(all,null,2))
