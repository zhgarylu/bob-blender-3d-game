import {route,enemyPos,leap,yaw} from './routes.js'
import {hazard} from './raid.js'
const base=V()
import * as T from 'three'
import {V,pi,tau,sin,cos,pow,cl,s,ramp,env,tex,rnd,group} from './world.js'
import {center,colors,evaluate,moves,death,finish} from './raid.js'
const gold=0xffb541,lemon=0xffefa2,red=0xff1334,ice=0x51bbff,white=0xfff9ef,violet=0x963eff,mint=0x38ffc2,fire=0xff4a12
export function magic(scene,party,flames){
 const parent=group(scene)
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
 // Sample the animated weapons once in world space. Trails remain stable on seek.
 const paths=new Map
 for(let m of moves)if(m.clip!=='Run'){
  let a=[]
  for(let j=0;j<=m.n*2;j++){
   let {at,hero}=party[m.i].pose(m.start+Math.min(Math.max(0,m.end-m.start-.001),j*.5*m.d/m.n))
   a.push(m.i===0?[at('axe',0,1.19,0),hero]:m.i===1?[at('dial'),at('hand_l'),hero]:m.i===2?[at('bow'),hero]:[at('ring_l'),at('ring_r'),hero])
  }paths.set(m,a)
 }
 function sample(m,f,j=0){
  let a=paths.get(m),x=cl(f/m.n)*(a.length-1)
  return a[Math.floor(x)][j].clone().lerp(a[Math.ceil(x)][j],x%1).sub(base)
 }
 const stamp=tex(768,768,g=>{
  g.translate(384,384)
  for(let r of [115,125,230,259,284,345,363]){
   g.strokeStyle=r===345||r===230?'#fffffff0':'#ffffffac';g.lineWidth=r===345?5:2
   g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
  }
  for(let k=0;k<12;k++){
   g.rotate(pi/6);g.lineWidth=2.5
   g.beginPath();g.moveTo(0,346);g.lineTo(-53,244);g.lineTo(0,113);g.lineTo(53,244);g.closePath();g.stroke()
   g.beginPath();g.moveTo(0,324);g.lineTo(13,282);g.lineTo(0,243);g.lineTo(-13,282);g.closePath();g.fillStyle='#ffffffd0';g.fill()
   for(let j=0;j<12;j++){g.rotate(pi/72);g.fillRect(-1.2,349,2.4,j%3?8:17)}
  }
  for(let k=0;k<2;k++){g.rotate(pi/3);g.beginPath();g.moveTo(0,234);g.lineTo(203,-117);g.lineTo(-203,-117);g.closePath();g.lineWidth=4;g.stroke()}
 })
 const seals=[],shards=[],orbs=[];let si,bi,oi
 const plane=new T.PlaneGeometry(2,2),crystal=new T.OctahedronGeometry(1),sphere=new T.IcosahedronGeometry(1,2)
 function use(pool,i,geo,mat){
  if(!pool[i]){
   let o=new T.Mesh(geo,mat());parent.add(o);pool.push(o)
  }
  let o=pool[i];o.visible=true;return o
 }
 const up=V(0,1,0),Z=V(0,0,1),floor=V(0,.054,0)
 function seal(p,r,col,op,w,normal=up){
  if(op<.01)return
  let o=use(seals,si++,plane,()=>new T.MeshBasicMaterial({...common,map:stamp}));o.position.copy(p);o.scale.setScalar(r);o.material.opacity=op;o.material.color.set(col)
  o.quaternion.setFromUnitVectors(Z,normal);o.rotateZ(w)
 }
 function shard(a,b,w,c,alpha=1){
  if(w<.002||alpha<.014)return
  let o=use(shards,bi++,crystal,()=>new T.MeshBasicMaterial(common)),d=b.clone().sub(a)
  o.position.copy(a).lerp(b,.5);o.scale.set(w,d.length()*.5,w*.68);o.material.color.set(c);o.material.opacity=alpha;o.quaternion.setFromUnitVectors(up,d.normalize())
 }
 function ball(p,r,c){
  let o=use(orbs,oi++,sphere,()=>new T.MeshStandardMaterial({roughness:.31,metalness:.48,flatShading:true}))
  o.position.copy(p);o.scale.setScalar(r);o.material.color.set(c);o.rotation.set(now*.024,now*.031,0)
 }
 const lights=[red,violet].map(c=>{let l=new T.PointLight(c,0,9);parent.add(l);return l})
 let now
 function flash(p,c,k,a=1){glow(p,3.3*k,c,.49*a);glint(p,1.41*k,white,.92*a,now*.024);haze.add(p,k*4.3,k*.118,c,a)}
 function burst(p,u,c,r=2,n=32,duration=14){
  if(u<0||u>=duration)return
  let a=u/duration,m=1-(1-a)**3
  for(let j=0;j<n;j++){
   let [x,y,z,h,b]=dust[j],d=V(cos(x*tau),2.1*y-.78,sin(x*tau)).multiplyScalar((.31+z)*r*m)
   let q=p.clone().add(d);q.y-=a*a*r*.71
   if(q.y<0)continue
   let col=j%3?c:lemon
   if(j%5===0)shard(q,q.clone().addScaledVector(d,-.39*(1-a)),.021+h*.058,col,1-a)
   else glint(q,(.061+.221*b)*(1-a),col,1-a*a,x*9+a)
  }
 }
 function wave(p,f,c,r,d=20){
  if(f<0||f>d)return
  let u=f/d,R=r*(1-(1-u)**2)
  ring(p,R,.146*(1-u),c,1-u);ring(p,R*.917,.037,white,1-u)
 }
 function ray(a,b,w,c,opacity=1){
  let line=t=>a.clone().lerp(b,t)
  strip(line,w*2.6,c,opacity*.18,false,3);strip(line,w,c,opacity*.83,false,3);strip(line,w*.247,white,opacity,false,3)
 }
 function streak(m,f,j,age,w,col,alpha=1){
  const path=x=>sample(m,f-age*(1-x),j)
  stream(path,w,col,alpha,32)
  for(let k of [-1,1])strip(x=>path(x).add(V(.062*k,.165*k*sin(x*2.51),0)),w*.129,col,.81*alpha,true,25)
 }
 function feathers(p,right,span,op,c,phase){
  if(op<=.01)return
  for(let sign of [-1,1]){
   for(let k=0;k<11;k++){
    let t=k/10,w=span*(1-.47*t),y=sin(phase)*.22
    let a=p.clone().addScaledVector(right,sign*(.12+.42*(1-t))*span).add(V(0,span*(.185-.28*t),0))
    let b=p.clone().addScaledVector(right,sign*w).add(V(0,span*(.66-.993*t+y),0))
    shard(a,b,span*.058,c,.74*op);shard(a,b,span*.018,k%3?white:gold,op)
    glint(b,.136+span*.033,white,op)
   }
   stream(t=>p.clone().addScaledVector(right,t*sign*span).add(V(0,span*(.48*t+.15*sin(t*5)+.077),0)),.108,lemon,op)
  }
 }
 function arrow(a,b,u,c,lift=0,scale=1){
  if(u<0||u>1)return
  let at=t=>a.clone().lerp(b,t).add(V(0,lift*4*t*(1-t),0)),p=at(u),tail=at(Math.max(0,u-.28))
  let tip=p.clone().addScaledVector(p.clone().sub(tail).normalize(),.169*scale)
  stream(t=>at(u*(.28+.72*t)),.093*scale,c,.97,20)
  shard(p.clone().lerp(tail,.31),tip,.107*scale,white);glow(tip,.827*scale,c,.81)
 }
 return (b,states,camera,boss)=>{
  const t=now=b.t
  for(let ar of [pool,seals,shards,orbs])for(let m of ar)m.visible=false
  cursor=si=bi=oi=0;base.copy(enemyPos(t));parent.position.copy(base);camPos=camera.position.clone().sub(base);haze.begin(camera);spark.begin(camera)
  for(let l of lights)l.intensity=0
  let core=V(0,2.867+leap(t),1.35).applyAxisAngle(up,boss.body.rotation.y)
  for(let [j,q] of flames.entries())if(q.y>0&&flames.columns[j*2].visible){
   let p=q.clone().sub(base)
   glow(p,3.71+.38*sin(t*.28+j),fire,.72);glow(p,1.16,lemon,.9)
   for(let i=0;i<3;i++){let [x,y]=dust[j*8+i],u=(t*.026+x)%1;glint(p.clone().add(V(.56*(y-.5),1.65*u,.3*sin(x*6))),.083,gold,1-u)}
  }
  for(let i=0;i<36;i++){
   let [x,y,z,v,w]=dust[i],q=V((x-.5)*23+.48*sin(t*.024+i),((y+t*.003)%1)*8,(z-.5)*21)
   glint(q.sub(base),.038+.081*v,w>.47?gold:ice,.44+.274*sin(i+t*.12),v+t*.013)
  }
  if(t<death+28){
   glow(core,2.14,b.ward?red:fire,.44+.26*sin(t*.165))
   if(!b.ward){
    ring(floor,1.843,.031,red,.32)
    for(let k=0;k<15;k++){
     let u=(t*.033+k*.318)%1,a=k*2.41
     glow(V(cos(a)*1.7,2.411*u,sin(a)*1.49),.893*(1-u),fire,.45)
    }
   }
  }
  let atk=b.attack
  if(t<finish&&b.focus>=0&&b.party[b.focus]>0&&b.stagger<=t){
   let q=route(b.focus,t).sub(base).setY(.096)
   ring(q,1.02,.055,red,.76,0,0,t*.06,.76)
   for(let j=0;j<3;j++){
    let d=V(sin(t*.06+j*tau/3),0,cos(t*.06+j*tau/3))
    shard(q.clone().addScaledVector(d,1.32),q.clone().addScaledVector(d,.96),.09,red,.79)
   }
  }
  if(b.guard&&atk?.kind!=='rush'){
   let g=route(0,t).sub(base).setY(1.32),d=g.clone().setY(0).normalize().negate()
   seal(g.addScaledVector(d,.89),1.71,ice,.92,t*.051,d)
  }
  if(atk){
   const k=atk.kind,u=t-atk.hit,h=hazard(atk),r=atk.r,alpha=env(t,atk.start,atk.start+6,atk.hit-2,atk.hit+4)
   const local=p=>p.clone().sub(base).setY(.088),origin=local(h.from)
   const progress=cl((t-atk.start)/(atk.hit-atk.start))
   if(k==='rush'){
    let end=local(h.end),axis=end.clone().sub(origin),side=V(axis.z,0,-axis.x).normalize()
    for(let sign of [-1,1]){
     let edge=side.clone().multiplyScalar(sign*1.62)
     ray(origin.clone().add(edge),end.clone().add(edge),.095,red,alpha)
     for(let x of [.27,.53,.81]){
      let p=origin.clone().addScaledVector(axis,x)
      ray(p.clone().addScaledVector(edge,.52).addScaledVector(axis,-.063),p,.097,fire,alpha)
     }
     if(u>-20)stream(x=>enemyPos(t-7+7*x).sub(base).addScaledVector(edge,.81).setY(.4+x*1.16),.26,fire,env(u,-20,-12,0,7))
    }
    ring(end,r,.073,red,alpha)
    wave(end,u,fire,4.15,15);burst(end,u,fire,2.98,44,14)
    if(atk.block&&b.guard){
     let p=route(0,t).sub(base).setY(1.32),d=p.clone().setY(0).normalize().negate(),w=env(u,-24,-16,1,9)
     p.addScaledVector(d,.88);seal(p,1.84,ice,w,t*.053,d);glow(p,3,ice,.58*w)
     burst(p,u+1,ice,2.44,51,13)
    }
   }else if(k==='fan'){
    for(let dir of h.rays){
     let e=origin.clone().addScaledVector(dir,10.5)
     ray(origin,e,.083,red,alpha)
     if(u>=-12)for(let j of [-1,1]){
      let p=origin.clone().addScaledVector(dir,(u+12)*.82).setY(1.5+j*.52)
      stream(x=>p.clone().addScaledVector(dir,-2.9*(1-x)).add(V(dir.z,.25*j,-dir.x).multiplyScalar(.36*j*sin(x*pi))),.24,fire,1-ramp(u,0,6))
      shard(p,p.clone().addScaledVector(dir,1.23),.176,lemon,1-ramp(u,0,6))
     }
    }
   }else if(k==='sweep'){
    const point=(a,d,y)=>V(sin(a)*d,y,cos(a)*d)
    let az=atk.face
    strip(x=>point(az+3.964*(x-.5),r,.074),.079,red,alpha)
    for(let j of [-1,1])ray(floor,point(az+1.98*j,r,.074),.057,red,alpha)
    for(let j=0;j<3;j++)stream(x=>point(az-2.24+4.71*ramp(u-8*(1-x),-7,5),r-.28*j,1.18+.29*j+.31*sin(pi*x)),j?.09:.36,j?gold:red,env(u,-9,-4,5,15))
   }else if(k==='pulse'){
    ring(origin,r,.056,red,alpha*.78);ring(origin,2.2,.13,fire,alpha)
    if(u>=0)for(let j=0;j<3;j++)ring(origin.clone().setY(.14+j*.1),u*r/20,.21-j*.063,j?gold:red,1-ramp(u,19,25))
    burst(core,u,fire,4.2,54,15)
   }else if(k==='doom'){
    let a=progress*progress;wave(floor,u,red,15,17);burst(core,u,fire,6,90,16)
    ring(floor,3.82,.096,red,a);ring(floor,3.94,.042,gold,a)
    for(let j=0;j<12;j++){
     let q=j*pi/6+.012*t,p=V(4*sin(q),.096,4*cos(q))
     shard(p,p.clone().setY(6*a),.11,red,.76*a)
    }
   }else for(let v of h.points){
    const p=local(v)
    ring(p,r,.078,red,alpha);ring(p,r*(1-progress),.052,lemon,alpha)
    seal(p,r,red,alpha*.54,t*.036)
    if(k!=='jump')ray(p.clone().setY(6.87),p,.27,fire,env(u,-6,0,1,9))
    wave(p,u,fire,r*1.1,15);burst(p,u,fire,r*.97,38,14)
    if(k==='jump'&&u>=0)for(let j=0;j<12;j++){
     let a=j*pi/6,q=p.clone().add(V(sin(a)*r,0,cos(a)*r))
     shard(q,q.clone().add(V(sin(a)*.61,1.3+.62*sin(7*a),cos(a)*.61)),.22,fire,env(u,0,4,5,14))
    }
   }
  }
  for(let e of b.damage)burst(states[e.i].hero.clone().sub(base),t-e.t,e.guard?ice:fire,1.29,21,9)
  for(let r of states){
   let {m,clip,f,i}=r,hero=r.hero.clone().sub(base),at=(...a)=>r.at(...a).sub(base),c=colors[i],foot=hero.clone().setY(.067)
   if(r.v>.074&&hero.y<1.58){
    for(let j=1;j<6;j++){
     const p=route(i,t-j*1.4).sub(base).setY(.099+j*.061)
     glow(p,.51,c,.32*(1-j/6))
     glint(p,.075,lemon,.78*(1-j/6))
    }
   }
   if(!b.party[i]||!m||clip==='Run')continue
   let focus=env(f,0,8,m.n-17,m.n)
   if(focus>0&&m.rank>0){
    ring(foot,.83,.036,c,focus*.93)
    lights[1].position.copy(foot).add(V(0,1.65,.6));lights[1].color.setHex(c);lights[1].intensity=focus*3.84
   }
   const side=V(hero.z,0,-hero.x).normalize()
   if(['Blink','Slip','Shift','RunCast'].includes(clip)){
    const k=env(f,0,5,m.n-6,m.n)
    if(clip!=='RunCast'){
     seal(foot,1.532,c,k,f*.109);burst(m?sample(m,3,paths.get(m)[0].length-1):foot,f-4,c,1.76,48,17)
     for(let j=0;j<5;j++)strip(u=>sample(m,f-(1-u)*6,paths.get(m)[0].length-1).add(V(0,j*.25-.45,.071*j)),.054,c,k,true,18)
    }
   }
   if(i===0){
    let axe=sample(m,f),big=clip==='Rift'
    let a=clip==='Triad'?Math.max(...[24,46,82].map(x=>env(f,x-12,x-4,x+1,x+10))):big?env(f,9,30,90,104):env(f,17,27,65,78)
    if(a){
     glow(axe,1.86,fire,a*.59);streak(m,f,0,big?10:6,big?.437:.301,fire,a)
     stream(x=>sample(m,f-7*(1-x)).lerp(sample(m,f-7*(1-x),1),.333),.157,ice,a)
    }
    if(clip==='Triad'){
     for(let frame of [24,46,82]){
      let v=env(f,frame-7,frame-2,frame+1,frame+7),d=frame===46?-1:1
      if(v>0)stream(x=>hero.clone().add(V(1.95*cos(x*pi+.12),frame===82?2.18-2.57*x:.45+d*(x-.5)*1.52,-1.893*sin(pi*x))),.221,frame===46?ice:fire,v)
     }
    }
    if(clip==='Vault'){
     seal(foot,2.11,ice,a*.89,t*.048)
     wave(axe.clone().setY(.088),f-65,fire,5.32,21)
     burst(axe,f-65,fire,3.16,93,24)
    }
    if(big){
     let u=env(f,5,32,94,121)
     let radius=1.986+1.469*env(f,29,61,71,92)
     for(let j=0;j<3;j++){
      let a=t*.167+j*tau/3
      stream(x=>hero.clone().add(V(cos(a-2*x)*radius,.332+1.17*sin(2*x+a),sin(a-2*x)*radius)),.107,j===1?gold:ice,.739*u)
     }
     for(let j of [-1,1]){
      let col=j>0?ice:fire,angle=j*f*.097
      let p=V(cos(angle)*2.61,hero.y+.2,sin(angle)*2.61).add(V(-.731,0,.995))
      seal(foot,2.74*u,col,u*.18,angle)
      stream(x=>V(-.731+(2.74+x*.26)*cos(angle-j*3.53*(1-x)),p.y-.82*(1-x)+.37*sin(t*.15+x*6),.995+2.81*sin(angle-j*3.53*(1-x))),.361,col,u)
      flash(p,col,.64,.68*u)
      for(let k=0;k<7;k++){
       let ang=j*(.45+k*.368),v=env(f,75+k*1.8,88+k*1.43,103+k,119+k)
       let start=V(j*(1.45+2.36*sin(Math.abs(ang))),0,2.62*cos(ang)-.7),end=start.clone().add(V(j*.8,(1.74+1.93*dust[k][0])*v,-.53))
       shard(start,end,.366*v,col,.73);shard(start,end,.076*v,white)
       if(v)glow(start,2.33,col,v*.67)
      }
     }
     if(f>=88){wave(floor,f-90,ice,8.8,23);wave(floor,f-96,fire,7.19,25);burst(center,f-90,gold,4.1,57,19)}
    }
   }
   if(i===2){
    let bow=at('bow'),big=clip==='Tempest'
    if(clip==='Barrage'){
     for(let j of [10,24,45]){
      let p=sample(m,j);arrow(p,core,(f-j)/9,mint,.23,j===45?1.99:1)
      glow(bow,1.13,mint,env(f,j-6,j-1,j,j+3))
     }
    }
    if(clip==='Falcon'){
     let u=env(f,19,37,49,61),v=cl((f-38)/16)
     let p=sample(m,38).lerp(core,v)
     feathers(p,side,2.73,u,mint,f*.152)
     seal(bow,1.38,mint,u,f*.062,hero.clone().setY(0).normalize())
     arrow(sample(m,38),core,v,mint,.12,3.16)
     if(f>38)ray(sample(m,38),p,.194,mint,1-ramp(f,54,62))
    }
    if(big){
     let normal=hero.clone().setY(0).normalize(),w=env(f,7,33,82,109),p=hero.clone().add(normal.clone().multiplyScalar(.823)).add(V(0,.63,0))
     seal(p,2.733*w,mint,.813*w,f*.023,normal)
     feathers(p,V(.969,0,-.247),2.96*w,w*.629,mint,f*.147)
     seal(floor,3.693,mint,.49*env(f,33,53,92,110),t*.031)
     for(let j=0;j<3;j++){
      let hit=59+j*12,u=(f-hit+14)/14
      for(let k=-2;k<=2;k++){
       let a=p.clone().addScaledVector(side,1.171*k).add(V(0,2.313-.096*k*k,0))
       let b=V(.4*k,1.764+sin(k+j)*1.022,.49+j*.232)
       let power=env(f,hit-20,hit-16,hit-14,hit-11)
       glint(a,.55,lemon,power,t*.127)
       arrow(a,b,u,k%2?mint:lemon,1.402,1.02)
      }
     }
     if(f>=70&&f<108){
      let q=cl((f-74)/22),a=V(0,10.063,.61),p=a.clone().lerp(center,q)
      arrow(a,center,q,mint,0,5.38);ray(a,p,.616,mint,env(f,72,85,98,107));wave(floor,f-96,mint,7,15)
      for(let j=0;j<7;j++)glint(V(sin(j)*1.366,1.67+j*.83,cos(j)*1.366),.44,lemon,w)
     }
    }
   }
   if(i===3){
    let big=clip==='Mirage',hunt=clip==='Hunt'
    for(let j=0;j<2;j++){
     let p=at(j?'ring_r':'ring_l'),col=j?ice:red
     let q=big?env(f,8,23,93,108):hunt?env(f,6+j*6,13+j*6,50+j*6,55+j*6):clip==='Tricut'?Math.max(env(f,j?3:11,j?7:16,j?10:18,j?15:23),j?env(f,26,29,38,41):0):0
     if(q){
      streak(m,f,j,big?6:hunt?10:4,big?.207:.152,col,q)
      glow(p,1.239,col,q*.64);glint(p,.398,white,q,t*.13)
     }
     if(hunt||big){
      let hit=big?98:66,k=env(f,hit-5,hit,hit+1,hit+11)
      let dir=j?-1:1
      if(k)stream(x=>V((-3.7+x*7.4)*dir,3.933-3.72*x,1.505+sin(pi*x)),.27,col,k)
     }
    }
    if(big){
     let v=env(f,9,27,84,111)
     ring(floor,3.94,.037,red,v*.76)
     for(let j=0;j<8;j++){
      let a=t*.011+j*tau/8,col=j%2?red:ice,k=env(f,20+j*8,28+j*8,31+j*8,42+j*8)
      let p=V(cos(a)*4.414,2.038+.778*sin(2*a),sin(a)*4.414)
      let n=p.clone().setY(0).normalize()
      ring(p,.484*v,.045,col,v*.752,pi/2,pi/2-a,t*.122,.86)
      glint(p,.466,col,v)
      if(k){
       let d=p.clone().sub(center).multiplyScalar(.9);d.y=j%2?2:-2
       let u=cl((f-22-j*8)/8)
       stream(x=>center.clone().addScaledVector(d,1-2*x*u),.244,col,k)
       burst(center,f-29-j*8,col,1.77,29,9)
      }
     }
     let h=env(f,81,97,99,115)
     for(let j of [-1,1]){
      let c=j===1?red:ice
      ring(center,4.221*h,.137,c,h,1.16,j*.87,j*.054*t,.92)
      ring(center,4.713*h,.043,c,h,1.16,j*.87,j*.054*t,.89)
     }
     wave(floor,f-98,red,7.033,19)
    }
   }
   if(i===1){
    let orb=at('dial')
    glint(orb,.406,gold,.72,t*.057)
    if(['Triad','RunCast'].includes(clip)){
     for(let k of [12,29,53]){
      let u=(f-k)/10
      if(u<0||u>1)continue
      const a=sample(m,k,k===12?1:0)
      const fn=x=>a.clone().lerp(core,x*u).add(V(1.026*sin(x*u*pi)*(k===12?-1:1),sin(x*u*pi)*1.681,0))
      stream(fn,k===53?.26:.157,violet)
      flash(fn(1),k===53?gold:violet,k===53?1.371:.718)
     }
    }
    if(clip==='Nova'){
     let w=env(f,12,39,78,96),p=V(0,7.845-7.358*ramp(f,58,78),.316),d=env(f,22,57,76,83)
     seal(floor,4.997*w,violet,w,t*.016)
     seal(foot,1.716,gold,w,t*.062)
     if(d){
      ball(p,1.379*d,0x5830c8);glow(p,5.96,violet,w)
      for(let j=0;j<5;j++){
       ring(p,d*(1.39+j*.213),.053,j%2?gold:violet,d,t*.04+j*.711,j*1.34,t*.08,.891)
       let a=j*1.2566+t*.092;glint(p.clone().add(V(cos(a)*2.23,d*sin(a*2),sin(a)*2.23)),.842,gold,d,a)
      }
     }
     if(f>63&&f<88)ray(V(0,9,0),p,.79,violet,w)
     wave(floor,f-78,violet,9.317,24);burst(V(0,1.52,0),f-78,violet,4.967,83,21)
    }
    if(clip==='Gate'){
     let sig=env(f,5,19,56,75)
     let halo=hero.clone().add(V(0,.55,0)).addScaledVector(hero.clone().setY(0).normalize(),.73)
     seal(halo,1.96,gold,.69*sig,t*.028,hero.clone().setY(0).normalize())
     for(let j=0;j<9;j++){
      let a=j*tau/9+f*.069
      glint(halo.clone().add(V(cos(a)*1.89,sin(a)*1.89,.23)),.18,j%2?gold:violet,sig)
     }
     let v=env(f,5,42,113,138),k=env(f,28,69,104,115)
     let p=V(0,7.47,-.41),normal=V(0,.411,1).normalize()
     seal(foot,2.361,violet,v,f*.049)
     seal(floor,4.81,violet,.53*v,-t*.009)
     seal(p,3.151*v,gold,v,t*.013,normal)
     ring(p,2.91*v,.079,violet,v,1.29)
     if(v>0){
      ball(p,v*1.614,0x090518)
      for(let j=0;j<4;j++)ring(p,(1.75+j*.302)*v,.084,j%2?gold:violet,v,1.23,t*.031+j*.785,t*.073,.931)
      for(let j=0;j<93;j++){
       let [x,y,z,h,w]=dust[j],a=x*tau+t*.025,d=1.92+((y-t*.011)%1+1)%1*3.19
       glint(p.clone().add(V(cos(a)*d,sin(a)*d*.686,d*(h-.5))),.05+z*.216,j%3?violet:gold,k,a)
      }
      for(let j=0;j<3;j++){
       let a=j*tau/3+.18,anchor=V(cos(a)*4.69,5.318,sin(a)*4.69),u=env(f,33+j*12,57+j*12,69+j*12,76+j*12)
       seal(anchor,1.681,gold,u,t*.071,center.clone().sub(anchor).normalize())
       ray(anchor,center,.323,violet,u);glow(anchor,2.76,violet,u)
      }
      if(f<89)stream(x=>orb.clone().lerp(p,x).add(V(0,2.55*sin(x*pi),0)),.119,violet,k)
     }
     let beam=env(f,95,109,115,131)
     if(beam){
      ray(p,V(0,.344,0),1.361*beam,violet,beam)
      for(let j=0;j<6;j++){
       let c=j%2?gold:violet
       stream(x=>V(cos(6*x+j*1.047+t*.163)*(1.64+.75*x),p.y*(1-x),sin(6*x+j*1.047+t*.163)*(1.64+.75*x)),.174,c,beam)
      }
      glow(center,6.77,violet,.411*beam)
     }
    }
   }
  }
  for(let e of b.active){
   let j=t-e.t,col=colors[e.i],heavy=e.power>=7000,k=heavy?1.43:.767
   let p=V(e.i%2?.709:-.81,e.i===0?1.89:2.734,1.24)
   flash(p,col,k*1.21,1-ramp(j,0,8));burst(p,j,col,k*1.764,heavy?36:13,heavy?15:8)
   if(j<10){lights[0].color.setHex(col);lights[0].position.copy(p).add(V(0,1.24,1.51));lights[0].intensity=13*k*(1-j/10)}
   if(e.break||e.kill||e.interrupt){
    wave(floor,j,e.break?ice:gold,11,26);burst(core,j,e.break?ice:gold,4.867,53,19)
   }
  }
  if(t>=finish&&death===Infinity){
   wave(floor,t-finish,red,14,22);burst(core,t-finish,fire,6,90,22)
   for(let j=0;j<6;j++)burst(V(3*cos(j*1.047),1,3*sin(j*1.047)),t-finish-j*1.6,red,2.6,24,21)
  }
  if(t>=death){
   for(let k=0;k<93;k++){
    let [x,y,z,h]=dust[k],u=cl((t-death-5-34*z)/39),w=sin(u*pi)
    if(w<.01)continue
    let q=V(sin(x*tau)*(1.62+4.35*u),1.9+3.51*z+2.2*sin(pi*u)-3.92*u*u,cos(x*tau)*(1.62+4.35*u))
    shard(q,q.clone().add(V(.25*cos(y*9),h*.821,.47*sin(y*15))),w*.109,k%3?fire:gold,w)
    glow(q,w*.358,gold,.53*w)
   }
   let age=t-death,v=env(age,0,14,42,59)
   for(let i=0;i<11;i++){
    let [x,y,z]=dust[i],p=V(cos(x*tau)*2.01,.24,sin(x*tau)*1.94)
    shard(p,p.clone().add(V((x-.5)*2,1+6.522*y,(z-.5)*2)),.097*v,i%2?red:gold,v*.62)
   }
   for(let i=0;i<6;i++)burst(V(sin(i)*1.25,3.88-i*.49,cos(i)*1.24),age-i*8,fire,3.14,28,22)
   if(age>42)wave(floor,age-42,gold,9.81,25)
   for(let j=0;j<52;j++){
    let [x,y,z]=dust[j],u=(age*.014+y)%1
    glint(V((x-.5)*16,6*u,(z-.5)*11+4),.041+.136*y,gold,sin(u*pi)*ramp(age,34,75),t*.051)
   }
  }
  haze.end();spark.end()
 }
}
