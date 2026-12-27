// Kestrel plume geometry, blade streams and wind. Every value is derived from the sampled frame.
import * as T from 'three'
const pi=Math.PI,tau=pi*2,{sin,cos,pow}=Math,cl=x=>Math.min(1,Math.max(0,x)),s=x=>cl(x)**2*(3-2*cl(x)),ramp=(v,a,b)=>s((v-a)/(b-a)),env=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d))
const gold=0xffb341,lemon=0xffefa2,cyan=0x49faff,blue=0x4285ff,jade=0x1dff95,grass=0xc5ff50,white=0xfff8e6
export function forgeFX(scene,tex,rnd,V){
 const parent=new T.Group();scene.add(parent)
 const cache={},pt=(m,n)=>m.getObjectByName(n).getWorldPosition(V())
 function bake(i,N,pose,m){
  cache[i]=[]
  for(const [j,f] of (i===2?[10,24,45]:i===3?[38]:[]).entries()){
   pose(f)
   let b=m.getObjectByName('arrow'+j),origin=pt(m,b.name),d=V(0,0,1).applyQuaternion(b.getWorldQuaternion(new T.Quaternion())).normalize()
   cache[i].push({origin,d})
  }
 }
 const dust=Array.from({length:320},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
 const glyph=tex(256,256,g=>{
  g.translate(128,128);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-121)
  for(let k=0;k<4;k++){g.quadraticCurveTo(7,-9,121,0);g.rotate(pi/2)}
  g.fill()
 })
 const halo=tex(256,256,g=>{
  const gr=g.createRadialGradient(128,128,0,128,128,128)
  ;[1,.76,.36,.14,.05,0].forEach((a,k)=>gr.addColorStop([0,.075,.19,.36,.62,1][k],'rgba(255,255,255,'+a+')'))
  g.fillStyle=gr;g.fillRect(0,0,256,256)
 })
 const common={transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false}
 // Reusable camera-facing quad batches in world units.
 function batch(map,capacity){
  const geo=new T.BufferGeometry(),pos=new Float32Array(capacity*12),rgba=new Float32Array(capacity*16),uv=[],ids=[]
  for(let i=0;i<capacity;i++){let k=i*4;uv.push(0,0,1,0,1,1,0,1);ids.push(k,k+1,k+2,k+2,k+3,k)}
  geo.setIndex(ids);geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(rgba,4));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({...common,vertexColors:true,map}));parent.add(m);m.frustumCulled=false;m.renderOrder=6
  let k=0,right,up,c=new T.Color()
  return {begin(cam){k=0;right=V(1,0,0).applyQuaternion(cam.quaternion);up=V(0,1,0).applyQuaternion(cam.quaternion)},
   add(p,w,h,col,a,r=0){
    if(a<.002||w<=0||h<=0||k>=capacity)return
    c.set(col)
    let u=right.clone().multiplyScalar(cos(r)).addScaledVector(up,sin(r)).multiplyScalar(w*.5)
    let v=up.clone().multiplyScalar(cos(r)).addScaledVector(right,-sin(r)).multiplyScalar(h*.5)
    for(let i=0;i<4;i++){
     let t=k*4+i,sx=i===1||i===2?1:-1,sy=i<2?-1:1
     pos[3*t]=p.x+sx*u.x+sy*v.x;pos[3*t+1]=p.y+sx*u.y+sy*v.y;pos[3*t+2]=p.z+sx*u.z+sy*v.z
     rgba.set([c.r,c.g,c.b,a],t*4)
    }k++
   },end(){geo.setDrawRange(0,k*6);geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true}}
 }
 const haze=batch(halo,950),spark=batch(glyph,550),glow=(p,r,c,a=1)=>haze.add(p,r,r,c,a)
 function glint(p,r,c,a=1,rot=0){spark.add(p,r*.8,r*1.3,c,a,rot);glow(p,r*1.6,c,a*.48)}
 function flare(p,r,c,a=1){glow(p,r*3,c,a*.65);glow(p,r,c,a);glint(p,r*.79,white,a);haze.add(p,4*r,.093*r,c,a)}
 const pool=[];let cursor=0,camPos
 function strip(fn,w,col,op=1,trail=false,n=52){
  if(op<=.004||w<=0)return
  if(!pool[cursor]){
   const g=new T.BufferGeometry(),a=new Float32Array(202*3),ix=[]
   for(let j=0;j<100;j++){let k=j*2;ix.push(k,k+1,k+2,k+2,k+1,k+3)}
   g.setAttribute('position',new T.BufferAttribute(a,3));g.setIndex(ix)
   let m=new T.Mesh(g,new T.MeshBasicMaterial(common));m.frustumCulled=false;m.renderOrder=4;parent.add(m);pool.push(m)
  }
  const m=pool[cursor++],g=m.geometry,attr=g.attributes.position;m.visible=true;m.material.color.set(col);m.material.opacity=op
  const path=Array.from({length:n+1},(_,j)=>fn(j/n))
  for(let j=0;j<=n;j++){
   const q=path[j],a=path[Math.min(j+1,n)].clone().sub(path[Math.max(j-1,0)]).cross(camPos.clone().sub(q)).normalize().multiplyScalar(w*.5*(trail?pow(j/n,.77):1))
   attr.setXYZ(j*2,q.x-a.x,q.y-a.y,q.z-a.z);attr.setXYZ(j*2+1,q.x+a.x,q.y+a.y,q.z+a.z)
  }
  attr.needsUpdate=true;g.setDrawRange(0,n*6)
 }
 function stream(fn,w,c,a=1,n=32){strip(fn,w*3.2,c,a*.17,true,n);strip(fn,w,c,a*.78,true,n);strip(fn,w*.23,white,a,true,n)}
 function ring(p,r,w,c,a=1,tilt=0,turn=0,spin=0,span=1){
  strip(t=>p.clone().add(V(cos(t*tau*span+spin)*r,0,sin(t*tau*span+spin)*r).applyAxisAngle(V(1,0,0),tilt).applyAxisAngle(V(0,1,0),turn)),w,c,a,span<1,88)
 }
 const key=new T.PointLight(jade,0,4),beam=new T.PointLight(cyan,0,5)
 parent.add(key,beam)
 // Each feather has a keel and two folded vanes, tapering to an asymmetric tip.
 function featherGeo(){
  const g=new T.BufferGeometry(),verts=[],colors=[]
  const stops=[[0,0,.07],[.21,.029,.47],[.49,.105,.52],[.74,.244,.326],[1,.478,.003]]
  for(let i=0;i<4;i++){
   let row=([x,h,w],s)=>[x,h+w*s,.32*w*(1-Math.abs(s))]
   for(let a of [-1,1]){
    let p=stops[i],q=stops[i+1],v=row(p,0),u=row(q,0),b=row(p,a),c=row(q,a)
    for(let k of [v,u,c,c,b,v]){
     verts.push(...k);let l=k===v||k===u?1:a===1?.76:.42;colors.push(l,l,l)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g
 }
 const feathers=new T.InstancedMesh(featherGeo(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}),330)
 feathers.frustumCulled=false;parent.add(feathers)
 const frame=new T.Matrix4(),up=V(0,1,0)
 function plume(o,end,axis,w,c){
  if(w<.0008||feathers.count>=330)return
  const x=end.clone().sub(o),z=x.clone().cross(axis).normalize(),y=z.clone().cross(x).normalize()
  x.addScaledVector(y,-.478*w)
  frame.makeBasis(x,y.multiplyScalar(w),z.multiplyScalar(w)).setPosition(o)
  feathers.setMatrixAt(feathers.count,frame);feathers.setColorAt(feathers.count++,new T.Color(c))
 }
 function wind(p,rad,height,angle,c,a,width=.036){
  if(a<=.002)return
  let point=t=>p.clone().add(V(cos(angle+3.74*t)*rad*(.64+t*.36),height*t,sin(angle+3.74*t)*rad*(.64+t*.36)))
  stream(point,width,c,a,37);glint(point(1),.124,c,a,angle)
 }
 function leaves(p,n,r,h,start,prog,fade){
  if(fade<=.01)return
  for(let j=0;j<n;j++){
   let [a,b,c,d,e]=dust[j],ang=tau*a+start+prog*(1.56+1.8*e),l=r*(.21+.79*b)*prog
   const o=p.clone().add(V(cos(ang)*l,h*(.1+c)*sin(pi*prog),sin(ang)*l))
   let size=(.11+.176*d)*fade
   plume(o,o.clone().add(V(-sin(ang),cos(e*6+prog*7),cos(ang)).multiplyScalar(size)),V(b,.6,a),size*.33,[0x64ed9e,0xc7f35a,0xeefed9,0xfbc555][j%4])
   if(j%2===0)glow(o,size*1.38,grass,.26*fade)
  }
 }
 // A three-dimensional falcon unfolds around the travelling shaft.
 function wings(p,d,f,g){
  if(g<.01)return
  const cross=up.clone().cross(d).normalize(),normal=d.clone().cross(cross).normalize()
  const phase=(f-42)/11
  const bank=.18+.24*cos(phase*pi*1.31),sweep=.54+.72*s(phase),flap=.83-.84*s(phase*1.08)
  const pt=(x,y,z)=>p.clone().addScaledVector(cross,(x*cos(bank)-y*sin(bank))*g).addScaledVector(normal,(x*sin(bank)+y*cos(bank))*g).addScaledVector(d,z*g)
  for(let side of [-1,1]){
   let root=pt(.054*side,.04,0)
   function edge(t){return pt(side*1.62*t,1.12*flap*sin(t*1.63)+t*.16,.31*sin(pi*t)-sweep*t*t)}
   for(let k=0;k<12;k++){
    let t=k/11,b=edge(t*.967+.014)
    let x=side*(.19+1.68*t),y=flap*(1.23*sin(t*1.66)+.27*t)+.148*t-.23*(1-t)
    const tip=pt(x,y,-.77-sweep*t*t-.417*t-.17*sin(t*3.14))
    plume(b,tip,normal.clone().addScaledVector(cross,1.67*side),(.264+.136*t)*g,[0x39cbb3,0x82f8db,0x1cd9ed][k%3])
    let mid=tip.clone().lerp(b,.39).addScaledVector(normal,.039*g)
    plume(b,mid,cross,.256*g,k%2?0xe6ffc6:0xffffef)
    strip(v=>b.clone().lerp(tip,v),(.007+.005*t)*g,k%3===0?lemon:white,.98,true,7)
    glint(tip,.099*g,k%2?cyan:lemon,.92,phase)
    if(k%4===2)stream(t=>tip.clone().addScaledVector(d,-(1-t)*(.94+.37*phase)).addScaledVector(normal,.18*(1-t)*sin(k+phase*4)),.023*g,cyan,.84,12)
   }
   stream(t=>edge(1-t),g*.112,lemon,.91)
   stream(t=>pt(side*(.13+1.67*t),flap*(sin(t*1.61)*1.27)+.22*t+.07,-sweep*t*t+.29*sin(pi*t)),.031*g,white,.91)
   for(let k=0;k<4;k++){
    let t=k/3,tip=pt(side*(.19+.34*t),.085-.16*t,-1.94+.52*t)
    plume(root,tip,cross,g*.153,k%2?0xffe792:0xdcffff)
    strip(v=>root.clone().lerp(tip,v),.013*g,cyan,1,true,8)
   }
   plume(pt(0,.03,-.55),pt(side*.082,.065,.526),normal,.284*g,0xeeeead)
   plume(pt(.01*side,.17,.154),pt(.146*side,.24,.416),cross,.084*g,0x087766)
   glint(pt(.061*side,.192,.272),.109*g,gold,1)
  }
  plume(pt(0,.137,.344),pt(0,-.029,.756),normal,.185*g,0xffba3d)
  flare(pt(0,0,.701),.343*g,lemon,.97);glow(p,1.94*g,cyan,.69)
 }
 function update(i,f,on,m,camera,root){
  parent.visible=on;if(!on)return [0,0,0]
  for(const o of pool)o.visible=false
  cursor=0;feathers.count=0;camPos=camera.position;haze.begin(camera);spark.begin(camera)
  const hero=pt(m,'hips'),floor=pt(m,'root'),grip=pt(m,'bow'),nock=pt(m,'nock'),top=pt(m,'limb_top'),ts=f/30
  floor.y=.035
  key.intensity=beam.intensity=0;let kick=0,zoom=0
  // Suspended golden pollen
  for(let j=0;j<57;j++){
   let [a,b,c,e]=dust[j],angle=tau*a+ts*.5,y=(b+ts*.212)%1
   let p=hero.clone().add(V(sin(angle)*(1+c*.417),y*2.319-.611,cos(angle)*(1+c*.417)))
   glint(p,.026+.044*e,j%3?lemon:cyan,.87*sin(y*pi)**2,angle)
  }
  if(i===0||i===1){
   glint(top,.147,cyan,.73,ts)
   if(i===0)glint(pt(m,'arrow0').add(V(0,0,1.175).applyQuaternion(m.getObjectByName('arrow0').getWorldQuaternion(new T.Quaternion()))),.165,lemon,.6+.25*sin(ts*4),ts)
   else for(let n=0;n<2;n++){
    let t=(f+12*n)%24/24
    leaves(floor.clone().add(V(n?.21:-.21,0,-1.56*t)),11,.64,.189,n,t,sin(t*pi))
   }
  }
  if(i===4){
   const a=env(f,1,6,13,20)
   for(let j=0;j<7;j++){
    let o=hero.clone().add(V(-.21,.036+j*.164,.267*sin(j)))
    stream(t=>o.clone().add(V(-a*(1-t)*(1.66+j*.084),.14*sin(t*5+j),-.25*cos(t*pi))),j%2?.021:.043,j%3?jade:lemon,a)
   }
   wind(floor,.92,.67,f*.39,jade,a)
   leaves(V(.4,.032,.03),61,1.89,1.012,3,cl(f/20),a)
  }
  const big=i===3
  if(big){
   const take=V(0,.037,-1.13),landing=V(0,.037,-2.547)
   const push=env(f,4,13,16,29),draw=env(f,19,33,37,44)
   for(let j=0;j<4;j++)wind(take,(.31+.221*j)*(1+cl((f-13)/12)),.3+.138*j+.982*ramp(f,13,24),ts*6+pi*j*.51,j%2?jade:lemon,push)
   leaves(take,80,1.87,1.77,2,cl((f-10)/22),push)
   const foot=env(f,53,56,60,75)
   for(let j=0;j<3;j++)wind(landing,.66+j*.28,.32+j*.136,ts*9+j*2,j%2?grass:jade,foot)
   leaves(landing,47,1.76,.73,2,cl((f-52)/21),foot)
   ring(landing,.2+1.28*cl((f-54)/12),.032,lemon,foot*.82)
   if(draw>.003){
    const mid=hero.clone().add(V(0,.04,-.146))
    for(let j=0;j<4;j++){
     const a=j*pi/2+ts*4.85
     stream(t=>mid.clone().add(V(cos(a+3.98*t)*(1.84-t*1.11),-1.48+2.14*t,sin(a+3.98*t)*(1.84-t*1.11))),j%2?.025:.041,j%2?cyan:lemon,.58*draw)
    }
    for(let j=0;j<98;j++){
     let [a,b,c,e]=dust[j],z=(b+ts*.8)%1,r=1.82-.86*z
     let p=mid.clone().add(V(cos(6*a+3*z)*r,z*2.59-1.567,sin(6*a+3*z)*r))
     glint(p,.035+c*.071,j%3?lemon:cyan,sin(z*pi)*draw,ts+e)
    }
   }
  }
  if(big||i===2)for(let [j,q] of (big?[38]:[10,24,45]).entries()){
   const age=f-q,end=big?18:9,after=age-end,amp=big?1.42:j===2?1.12:.79
   const c=big?cyan:[jade,cyan,gold][j]
   const {origin,d}=cache[i][j]
   function dist(t){return big?.245*Math.min(t,10)+.427*Math.max(0,t-10):.435*t}
   const a0=origin.clone().addScaledVector(d,1.179)
   const hit=a0.clone().addScaledVector(d,dist(end))
   const cross=up.clone().cross(d).normalize(),normal=d.clone().cross(cross).normalize()
   const set=env(age,big?-14:-7,-2,0,3)
   if(set>0){
    const tip=pt(m,'arrow'+j).add(V(0,0,1.175).applyQuaternion(m.getObjectByName('arrow'+j).getWorldQuaternion(new T.Quaternion())))
    const line=t=>nock.clone().lerp(tip,t)
    strip(line,.016,c,set, false,8);glow(nock,.29,c,set*.64)
    flare(tip,.296*amp,c,set);key.position.copy(tip);key.intensity=set*.71
    if(big)for(let j=0;j<5;j++){
     let a=j*tau/5+ts*5
     stream(t=>{let r=.58*(1-t)**1.63;return line(.14+.86*t).addScaledVector(cross,r*cos(a+t*6)).addScaledVector(normal,r*sin(a+t*6))},.013,j%2?jade:lemon,set*.77,21)
    }
   }
   if(age>=0&&age<end+7){
    const fade=1-ramp(after,0,6),pulse=1-ramp(age,0,6)
    for(let k=0;k<2;k++){
     const t=cl((age-k*.89)/5.5)
     ring(origin.clone().addScaledVector(d,.69+t*.21),(.17+t*.86)*amp,.029,k?lemon:c,pulse,1.31,.37)
    }
    const head=a0.clone().addScaledVector(d,dist(Math.min(end,age)))
    const trail=t=>a0.clone().addScaledVector(d,dist(Math.min(end,Math.max(0,age-(1-t)*(big?10:6)))))
    stream(trail,.076*amp,c,fade)
    for(let k=0;k<(big?5:2);k++){
     const a=k*tau/(big?5:2)+age*.31
     stream(t=>{
      let b=a+t*8,r=(1-t)*.46*amp
      return trail(t).addScaledVector(cross,r*cos(b)).addScaledVector(normal,r*sin(b))
     },.024*amp,k%2?lemon:c,fade)
    }
    for(let k=0;k<58;k++){
     const [a,b,v,h]=dust[k],p=trail(a).addScaledVector(cross,(v-.5)*b).addScaledVector(normal,(h-.5)*b)
     glint(p,.032+.066*h,k%2?white:c,fade*.87,ts+v)
    }
    if(age<end)flare(head,.408*amp,c,1)
    if(big)wings(head.clone().addScaledVector(d,-.65),d,f,env(f,40,44,49,55))
   }
   if(after>=0&&after<16){
    const t=cl(after/(big?15:8)),e=1-ramp(t,.11,1),r=(1-(1-t)**3)*amp
    if(e>.001){
     flare(hit,1.54*amp,c,e);kick+=.053*e*amp;zoom=.031*e
     beam.position.copy(hit);beam.color.set(c);beam.intensity=e*amp*9
     for(let k=0;k<3;k++){
      const center=hit.clone().addScaledVector(d,-.178*k)
      ring(center,r*(.82-.14*k),.043*(1-t),k===1?lemon:c,e,1.31,.37)
     }
     for(let n=0;n<17;n++){
      const [b,w,h,v]=dust[n],a=tau*n/17
      const dir=cross.clone().multiplyScalar(cos(a)).addScaledVector(normal,sin(a))
      const streak=u=>hit.clone().addScaledVector(dir,(.5+w)*r*u).addScaledVector(d,(b-.18)*r*1.41*u)
      stream(streak,.034*amp,n%2?lemon:cyan,e,5)
      glint(streak(1),.127*amp,n%2?white:gold,e,a)
     }
     if(big)leaves(hit,63,2.02,1.58,1,t,e)
    }
   }
  }
  haze.end();spark.end()
  if(feathers.count){feathers.instanceMatrix.needsUpdate=true;feathers.instanceColor.needsUpdate=true}
  return [kick*sin(f*2.78),kick*cos(f*3.35),zoom]
 }
 return {bake,update}
}
