// World-space VFX. All random data is generated once, then time sampled.
import * as T from 'three'
export function forgeFX(scene,tex,rnd,V){
 const add=(obj)=>{scene.add(obj);return obj}
 const sat=n=>Math.min(1,Math.max(0,n)),gate=(x,a,b,c,d)=>sat((x-a)/(b-a))*sat((d-x)/(d-c))
 const mat=opts=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,...opts})
 const ramp=(g,w,h,arr)=>{let x=g.createLinearGradient(0,0,0,h);for(let [p,c] of arr)x.addColorStop(p,c);g.fillStyle=x;g.fillRect(0,0,w,h)}
 const glowTex=tex(128,128,(g,w,h)=>{
  let grad=g.createRadialGradient(64,64,0,64,64,64)
  for(const [f,c] of [[0,'#ffffffff'],[.09,'#ffffffe8'],[.28,'#ffffff6f'],[.58,'#ffffff25'],[1,'#ffffff00']])grad.addColorStop(f,c)
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 })
 const makeGlow=(col)=>add(new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})))
 const cyan=0x39efff,gold=0xffab3c
 const core=makeGlow(cyan),flash=makeGlow(gold),wide=makeGlow(0xffcf6a)
 const keyLight=add(new T.PointLight(cyan,0,2.7)),impactLight=add(new T.PointLight(gold,0,3.4))
 const sigil=tex(1024,1024,(g,w,h)=>{
  g.translate(512,512);g.shadowBlur=9;g.shadowColor='#1feeff'
  function line(ps,c,width,closed=false){g.lineWidth=width;g.strokeStyle=c;g.beginPath();for(let [x,y] of ps)g.lineTo(x,y);if(closed)g.closePath();g.stroke()}
  for(let r of [235,248,369,382,462,476]){g.beginPath();g.arc(0,0,r,0,7);g.strokeStyle=r==369||r==476?'#fff8db':'#59dffa';g.lineWidth=r==369?5:2;g.stroke()}
  for(let i=0;i<12;i++){
   g.rotate(Math.PI/6)
   line([[0,-491],[21,-422],[0,-385],[-21,-422]],'#ffd690',4,true)
   line([[0,-460],[8,-425],[0,-402],[-8,-425]],'#fff',3,true)
   line([[-58,-393],[-76,-430],[-45,-442],[-39,-411],[-65,-409]],'#8fffee',4)
   line([[0,-363],[58,-314],[0,-263],[-58,-314]],'#4fcfee',3,true)
   line([[0,-332],[15,-310],[0,-285],[-15,-310]],'#fceea6',5,true)
   line([[-54,-232],[0,-174],[54,-232]],'#ffcf75',3)
   g.save();for(let j=0;j<10;j++){g.rotate(Math.PI/60);g.fillStyle='#acfaff';g.fillRect(-1.5,-463,3,10)}g.restore()
  }
 })
 const fractures=tex(1024,1024,(g)=>{
  g.translate(512,512);g.lineJoin='round'
  for(let i=0;i<15;i++){
   g.rotate(.419);let len=210+rnd()*270
   g.beginPath();g.moveTo(0,0)
   for(let j=1;j<10;j++){
    let x=j*len/9,y=(rnd()-.5)*j*11
    g.lineTo(x,y)
    if(j==4||j==7){g.lineTo(x+41,y+39);g.lineTo(x+76,y+42);g.moveTo(x,y)}
   }
   g.shadowColor='#ff6900';g.shadowBlur=13;g.strokeStyle='#fe7a0c';g.lineWidth=6;g.stroke()
   g.shadowBlur=2;g.strokeStyle='#ffeb97';g.lineWidth=2;g.stroke()
  }
 })
 function disk(map){let o=add(new T.Mesh(new T.PlaneGeometry(2,2),mat({map})));o.rotation.x=-Math.PI*.5;return o}
 const seal=disk(sigil),crack=disk(fractures)
 const waveTex=tex(512,512,g=>{g.translate(256,256);let r=g.createRadialGradient(0,0,0,0,0,253)
 for(const [i,c] of [[0,'#ffffff00'],[.69,'#ffffff00'],[.87,'#ffffff17'],[.925,'#ffffff71'],[.95,'#fffffffd'],[.957,'#ffffff70'],[1,'#ffffff00']])r.addColorStop(i,c)
 g.fillStyle=r;g.fillRect(-256,-256,512,512)})
 const rings=[disk(waveTex),disk(waveTex),disk(waveTex)]
 const bladeMaps=[false,true].map(fire=>tex(1024,256,(g,w,h)=>{
  ramp(g,w,h,[[0,'#ffffff00'],[.05,fire?'#ff761350':'#48ebff64'],[.12,'#fffcecf0'],[.135,fire?'#fffeb8f8':'#adfcffff'],[.155,fire?'#ffad1de3':'#1aeafdec'],[.36,fire?'#ff610096':'#0caaff7f'],[.70,fire?'#ff5e0026':'#166afe2e'],[1,'#ffffff00']])
  for(let i=0;i<90;i++){
   let x=rnd()*w,y=rnd()*220+4;g.fillStyle=i%3?'#ffedbd6a':'#ffffffa0';g.fillRect(x,y,rnd()*245+8,rnd()*2+.4)
  }
  for(let i of [8,15,57,169,187]){g.fillStyle='#fffecd95';g.fillRect(0,i,w,1.7)}
  g.globalCompositeOperation='destination-in';let fade=g.createLinearGradient(0,0,w,0);fade.addColorStop(0,'white');fade.addColorStop(.45,'#ffffffa0');fade.addColorStop(1,'#ffffff00');g.fillStyle=fade;g.fillRect(0,0,w,h)
 }))
 const n=44
 function strip(){
  const geom=new T.BufferGeometry(),pos=new Float32Array((n+1)*6),indices=[],uv=[]
  for(let i=0;i<=n;i++){let k=2*i;if(i<n)indices.push(k,k+1,k+2,k+2,k+1,k+3);uv.push(i/n,0,i/n,1)}
  geom.setIndex(indices);geom.setAttribute('position',new T.BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  let o=add(new T.Mesh(geom,mat({map:bladeMaps[0]})));o.frustumCulled=false
  return o
 }
 const trails=[strip(),strip(),strip(),strip()]
 const axis=V(0,0,1)
 const glints=add(new T.InstancedMesh(new T.OctahedronGeometry(1),mat({}),228))
 const chunks=add(new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x354553,metalness:.3,roughness:.7}),42))
 const obj=new T.Object3D(),dust=[]
 for(let i=0;i<228;i++){
  const a=6.283*rnd(),r=.45+rnd()*1.33
  dust.push({a,r,h:.35+rnd()*2.36,lag:rnd()*.19,width:.004+rnd()*.022,spin:rnd()*12})
  glints.setColorAt(i,new T.Color([0xffb047,0xff7624,0xffedad,0x66faff][i%4]))
 }
 glints.frustumCulled=chunks.frustumCulled=false
 const history={}
 const v=V()
 function bake(idx,len,pose,axe){
  const frames=[]
  for(let j=0;j<=len*2;j++){
   pose(j/2);frames.push(axe.matrixWorld.clone())
  }
  history[idx]=frames
 }
 const frame=(i,f)=>history[i][Math.max(0,Math.min(history[i].length-1,Math.round(f*2)))]
 const hitPos=(i,f,slam)=>{
  const matrix=frame(i,f)
  if(!slam)return V(0,1.36,0).applyMatrix4(matrix)
  const pt=V(.544,1.128,0).applyMatrix4(matrix),far=V(.335,1.532,0).applyMatrix4(matrix)
  if(far.y<pt.y)pt.copy(far);pt.y=.032;return pt
 }
 function update(idx,f,active,axe,camera,root){
  let jump=idx===3,combat=active&&idx>=2
  let hit=jump?65:f>=82?82:f>=46?46:24,slam=hit>60,dt=f-hit
  let wind=jump?gate(f,2,19,22,30)*.7+gate(f,37,55,60,66):Math.max(gate(f,4,16,19,24)*.6,gate(f,31,40,41,46)*.4,gate(f,57,74,78,83))
  let swing=jump?Math.max(gate(f,23,28,43,54),gate(f,56,62,66,73)):Math.max(gate(f,16,22,27,35),gate(f,38,44,49,58),gate(f,75,81,84,93))
  let blast=combat&&dt>=0&&dt<=(slam?28:12)
  const on=blast?Math.pow(1-sat(dt/(slam?9:5)),2):0
  const fire=jump?f>50:f>58||f<36
  let head=V(0,1.128,0).applyMatrix4(axe.matrixWorld)
  core.visible=combat;core.position.copy(head);core.material.color.set(fire?gold:cyan)
  core.scale.setScalar(.44+wind*.91+swing*.47);core.material.opacity=.14+.65*wind+.37*swing
  keyLight.position.copy(head);keyLight.color.set(fire?gold:cyan);keyLight.intensity=combat?(wind+swing)*1.2:0
  let pos=combat?hitPos(idx,hit,slam):V()
  for(let [k,o] of trails.entries()){
   o.visible=combat&&swing>.001&&(k<2||(jump&&f<56&&f>24))
   if(!o.visible)continue
   const buf=o.geometry.attributes.position
   o.material.map=bladeMaps[+(k===0?fire:!fire)]
   o.material.opacity=swing*[.96,.84,.58,.46][k]
   for(let j=0;j<=n;j++){
    let q=j/n,L=jump&&f<56?13:8.5
    const m=frame(idx,f-q*L*(k===1?1.2:1))
    for(let d=0;d<2;d++){
     if(k<2){
      const low=k===0?.86+q*.55:1.58+q*.09,high=k===0?1.68:1.78+q*.12
      v.set(0,d?high:low,0).applyMatrix4(m)
     }else{
      let a=(f-22)*.26-q*4.9+k*3.14,r=1.72+q*.36+(d?.02:-.10)
      v.set(Math.cos(a)*r,1.34+q*.86+(k-2)*.35+Math.sin(a)*.13,Math.sin(a)*r)
     }
     buf.setXYZ(j*2+d,v.x,v.y,v.z)
    }
   }
   buf.needsUpdate=true
  }
  seal.visible=combat&&jump&&f>4&&f<88
  seal.position.y=.014;seal.rotation.z=f*.019
  seal.scale.setScalar(1.44*(.65+.35*sat((f-4)/17))+.6*on)
  seal.material.opacity=gate(f,4,19,69,88)*(.57+.17*Math.sin(f*.31)+.46*on)
  crack.visible=blast&&slam;crack.position.copy(pos);crack.position.y=.018;crack.scale.setScalar((jump?1.62:1.13)*sat((dt+1)/5));crack.material.opacity=(1-sat(dt/27))**1.5
  for(let [i,o] of rings.entries()){
   let k=(dt-i*2.5)/(16+i*1.5)
   o.visible=blast&&slam&&k>=0&&k<1
   o.position.copy(pos);o.position.y=.025+i*.045
   o.scale.setScalar(.13+Math.sqrt(Math.max(k,0))*(jump?2.85:2.03));o.material.opacity=(1-sat(k))**1.6;o.material.color.set(i==1?cyan:gold)
  }
  flash.visible=wide.visible=!!on;flash.position.copy(pos);wide.position.copy(pos)
  flash.material.color.set(hit===46?cyan:0xffb739);flash.scale.setScalar((slam?1.92:1.12)*on+.36);flash.material.opacity=1.25*on
  wide.scale.set((slam?3.73:1.96)*on,.16+.13*on,1);wide.material.opacity=on
  impactLight.position.copy(pos);impactLight.position.y+=.26;impactLight.intensity=(slam?10:4)*on
  let ns=0,nc=0
  for(let j=0;j<dust.length&&combat;j++){
   const {a,r,h,lag,width,spin}=dust[j]
   if(blast){
    const u=dt/(slam?25:12)-lag*.59
    if(u>=0&&u<1){
     let dist=r*u*(slam?1.19:.67),dy=h*u*(slam?1.95:.82)-(slam?4.2:1.9)*u*u
     if(pos.y+dy>.002){
      obj.position.copy(pos).add(V(dist*Math.cos(a),dy,dist*Math.sin(a)))
      obj.quaternion.setFromUnitVectors(axis,V(r*Math.cos(a),h*(slam?1.95:.82)-(slam?8.4:3.8)*u,r*Math.sin(a)).normalize())
      obj.scale.set(width*.59,width*.62,width*(4+spin*.73)).multiplyScalar((1-u)*(jump?1.25:1));obj.updateMatrix();glints.setMatrixAt(ns++,obj.matrix)
      if(slam&&j<42){obj.rotation.set(spin*u,a,u*9);obj.scale.set(width*2.6,width*1.7,width*3.5).multiplyScalar(1-u);obj.updateMatrix();chunks.setMatrixAt(nc++,obj.matrix)}
     }
    }
   }else if(wind>.01||swing>.01){
    const phase=(j*.061+f*(.029+lag*.092))%1
    if(swing>.1){
     let m=frame(idx,f-phase*(jump?13:7.5))
     obj.position.set((.2+phase*.54)*Math.sin(a),1.19+r*.24,.26*Math.cos(a)).applyMatrix4(m)
     obj.position.y+=phase*(h-1.2)*.45
     obj.quaternion.setFromUnitVectors(axis,V(1,0,0).transformDirection(m));obj.scale.set(.006,.006,.035+width*2).multiplyScalar(swing*(1-phase))
    }else{
     const ang=a+phase*3.4,dist=(1-phase)*r*.61
     obj.position.copy(head).add(V(Math.cos(ang)*dist,dist*(h-1.35),Math.sin(ang)*dist))
     obj.quaternion.setFromUnitVectors(axis,head.clone().sub(obj.position).normalize())
     obj.scale.set(.008,.008,.065).multiplyScalar(wind*Math.sin(phase*3.14))
    }
    obj.updateMatrix();glints.setMatrixAt(ns++,obj.matrix)
   }
  }
  glints.count=ns;chunks.count=nc;glints.instanceMatrix.needsUpdate=chunks.instanceMatrix.needsUpdate=true
  return [(slam?.061:.026)*on*Math.sin(dt*2.31+.96),(slam?.097:.043)*on*Math.cos(dt*2.05),wind*.025+on*(slam?.061:.026)]
 }
 return {update,bake}
}
