// Eclipse, blade trails and crescent sigils. Every value is derived from the sampled frame.
import * as T from 'three'
const pi=Math.PI,tau=pi*2,{sin,cos,pow}=Math,cl=x=>Math.min(1,Math.max(0,x)),s=x=>cl(x)**2*(3-2*cl(x)),ramp=(v,a,b)=>s((v-a)/(b-a)),env=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d))
const gold=0xffb341,lemon=0xffefa2,red=0xff0c29,ice=0x59baff,white=0xfff8e6
export function forgeFX(scene,tex,rnd,V){
 const parent=new T.Group();scene.add(parent)
 const cache={},pt=(m,n)=>m.getObjectByName(n).getWorldPosition(V())
 function bake(i,N,pose,m){
  cache[i]=[]
  for(let j=0;j<=N*4;j++){
   pose(j*.25)
   cache[i].push(['ring_l','ring_r','hips'].map(k=>pt(m,k)))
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
 const lights=[red,ice].map(c=>{let l=new T.PointLight(c,0,2.36);parent.add(l);return l})
 const cols=[red,ice],cores=[0xffbd78,0xdfffff]
 function update(i,f,on,m,camera,root){
  parent.visible=on;if(!on)return [0,0,0]
  for(let o of pool)o.visible=false
  cursor=0;camPos=camera.position;haze.begin(camera);spark.begin(camera)
  const bank=cache[i],here=root.getWorldPosition(V()),hunt=i===3,tri=i===2
  function sample(j,frame){
   let x=Math.min(bank.length-1,Math.max(0,frame*4)),n=Math.floor(x)
   return bank[n][j].clone().lerp(bank[Math.ceil(x)][j],x-n)
  }
  function burst(p,age,col,size,N,dur=8){
   if(age<0||age>=dur)return
   let t=age/dur,k=1-(1-t)**3
   for(let j=0;j<N;j++){
    let [a,b,c,d,e]=dust[j],v=V(cos(a*tau),2*b-.73,sin(a*tau)).multiplyScalar(size*(.24+c)*k)
    let q=p.clone().add(v);q.y-=t*t*.54
    if(q.y<0)continue
    let tint=j%4?col:lemon
    if(j%3)glint(q,(.026+e*.113)*(1-t),tint,1-t*t,a*tau+t)
    else strip(r=>q.clone().addScaledVector(v,(r-1)*(.22+d*.36)*(1-t)),.014+.025*e,tint,1-t,true,3)
   }
  }
  let pulse=hunt?env(f,61,66,66,77):0
  // A moving, asymmetric crescent. Its inner and outer edges meet at the tips.
  function crescent(fn,w,col,opacity,n=64){
   if(opacity<.005)return
   for(let [scale,colr,a] of [[1.85,col,.13],[1,col,.68],[.31,white,.86]]){
    let idx=cursor
    strip(fn,w*scale,colr,opacity*a,false,n)
    if(idx===cursor)continue
    let pos=pool[idx].geometry.attributes.position
    for(let j=0;j<=n;j++){
     let a=V().fromBufferAttribute(pos,j*2),b=V().fromBufferAttribute(pos,j*2+1),q=a.clone().lerp(b,.5),k=sin(j*pi/n)**.77
     a.lerp(q,1-k);b.lerp(q,1-k);pos.setXYZ(2*j,...a);pos.setXYZ(2*j+1,...b)
    }
   }
  }
  for(let j=0;j<2;j++){
   let b=m.getObjectByName('ring_'+(j?'r':'l')),p=b.getWorldPosition(V()),q=b.getWorldQuaternion(new T.Quaternion()),c=cols[j],dir=j?-1:1
   let [a,z]=hunt?(j?[16,59]:[10,53]):tri&&j?[29,40]:[999,1024],power=env(f,a-6,a,z-4,z-.5)
   const circle=(x,r)=>p.clone().add(V(r*sin(x),r*cos(x),.035).applyQuaternion(q))
   let near=tri?env(f,j?3:12,j?8:17,j?9:18,j?13:22):pulse
   lights[j].position.copy(p).add(V(0,.11,.199));lights[j].intensity=.084+power*.87+near*.63
   for(let k=0;k<2;k++){
    let ang=pi*k+dir*(i===0?f*pi/48:f*pi/12)
    strip(t=>circle(ang+dir*t*2.49,.31+power*.073),.017+.057*power,c,.85,true,25)
    glint(circle(ang+dir*2.49,.319+power*.068),.092+.21*power,cores[j],.94,ang)
    if(power>.01)strip(t=>circle(ang+dir*2.49*t,.455),.039,c,power,true,24)
   }
   if(power>0)glow(p,1.4,c,.37*power)
   let trail=env(f,a-.2,a+3,z-4,z+1.2)
   if(trail>0){
    let to=Math.min(f,z),from=Math.max(a-.5,f-(hunt?16:6))
    let path=t=>sample(j,from+(to-from)*t)
    let w=(hunt?.195:.128)*trail
    stream(path,w,c,trail,68)
    for(let k of [-1,1]){
     let swirl=t=>path(t).add(V(.095*k*cos(t*7+f*.29),k*(.162+.06*sin(t*8-f*.33)),k*.115*sin(t*9)))
     strip(swirl,w*.148,k===1?cores[j]:c,trail*.86,true)
    }
    for(let k=0;k<100;k++){
     let [a,b,d,e,r]=dust[k+j*100],t=(a+f*.021)%1
     let v=path(t).addScaledVector(V(b-.5,d-.5,e-.5),.85-t*.6)
     glint(v,(.019+r*.105)*t**.4,k%4?c:cores[j],trail*(.21+t*.75),r*8+t*2)
    }
   }
   if(f>=z&&f<z+5){
    let w=1-(f-z)/5
    glint(circle(.41,.29),w*.311,white,w,.65)
    burst(p,f-z,c,.413,22,5)
   }
   if(tri&&near){
    let mid=j?8:17,t=cl((f-mid+4)/6)
    let line=u=>V(dir*(1.55*cos(pi*t*u)),(j?1.10+.826*cos(pi*t*u):.763-.526*cos(pi*t*u)),-.81+1.46*sin(pi*t*u))
    stream(line,.181,c,near);burst(V(0,.894,.72),f-mid,c,.7,43,6)
   }
  }
  for(let k=0;k<82;k++){
   let [a,b,c,d,e]=dust[k],t=(b+f/(i===0?96:24))%1,x=t*tau*.17+a*tau
   let p=here.clone().add(V(cos(x)*(1.08+c),2.78*t-.76,sin(x)*(1.08+c)))
   glint(p,.023+d*.045,e<.6?gold:red,sin(t*pi)*.78,a*7+t)
  }
  if(i===4||hunt){
   let a=hunt?26:4,b=hunt?39:11,k=env(f,a-3,a+2,b,b+5)
   if(k){
    for(let j=0;j<7;j++){
     const path=t=>sample(2,f-7*(1-t)).add(V(-.25+.107*j,.19*j-.62+.148*sin(t*5+j),-.041*j))
     strip(path,.033,j%2?gold:red,k*.8,true,22)
    }
    ring(V(here.x,.022,here.z),.79,.022,red,k)
    burst(sample(2,a).setY(.044),f-a,red,.946,64,11)
   }
  }
  if(hunt){
   let power=env(f,7,24,45,55),center=V(.22,.025,.398)
   if(power){
    let r=2.644*(.61+.39*s((f-7)/18))
    for(let j=0;j<2;j++){
     for(let h of [1,1.037,.628])ring(center,r*h,h===1?.023:.01,cols[j],power*.72,0,0,pi*j+f*.031,.497)
     for(let k=0;k<8;k++){
      let a=(j+k/8)*pi+f*.031
      let leaf=t=>center.clone().add(V(cos(a+t*.278),0,sin(a+t*.278)).multiplyScalar(r*(.653+.317*sin(t*pi))))
      strip(leaf,.018,cols[j],power*.74,false,22)
      glint(leaf(.5),.146,cores[j],power,a)
     }
    }
    ring(center,.99,.021,gold,.77*power)
    ring(center,1.14,.039,red,.87*power,0,0,-f*.071,.73)
    for(let j=0;j<128;j++){
     let [a,b,c,d,e]=dust[j],u=(b+f*.028)%1,q=V(.22+cos(a*tau)*r,u*u*2.136,sin(a*tau)*r+.398)
     glint(q,.052+.118*d,c>.36?(a<.5?red:ice):gold,power*sin(pi*u),a+f*.03)
    }
   }
   // Lunar corona behind the shoulders, split into two sharpened arcs
   let halo=env(f,45,58,69,83)
   if(halo){
    let origin=V(.93,1.206,-1.55),r=(.805+.494*halo+.299*pulse)
    for(let j=0;j<2;j++){
     let a=pi*j+.16+f*.019,c=cols[j]
     const path=(t,h=1)=>origin.clone().add(V(cos(a+t*pi)*r*h,sin(a+t*pi)*r*h,0))
     crescent(t=>path(t),.219,c,.94*halo)
     for(let h of [.874,1.091,1.15])strip(t=>path(t,h),.014,h>1.1?gold:c,halo*.88)
     for(let k=0;k<32;k++){
      let p=path(k/32,1.103),q=path(k/32,k%4?1.132:1.251)
      strip(t=>p.clone().lerp(q,t),k%4?.008:.038,cores[j],halo*.86,true,3)
      if(k%4===0)glint(q,.201,c,halo)
     }
    }
   }
   let cross=env(f,62.7,66,67,74),p=V(.93,1.174,.463)
   if(cross){
    let extent=.24+.76*s((f-62.5)/4.1)
    for(let j=0;j<2;j++){
     let sign=j?-1:1
     const path=(t,b=0)=>{
      let x=sign*(1-t*extent*2)
      return p.clone().add(V(2.41*x,-sign*1.084*x+b*(1-x*x)+.301*x*x,-1.07*x*x))
     }
     crescent(t=>path(t),.214,cols[j],cross)
     for(let k of [-1,1])strip(t=>path(t,.13*k),.027,cols[j],cross,true)
    }
   }
   if(f>=66){
    let u=(f-66)/11
    if(u<1){
     for(let k=0;k<32;k++){
     let [a,b,d,e]=dust[k],angle=a*tau,direction=V(cos(angle),sin(angle)*.67,d-.5)
     let len=(1-(1-u)**4)*(1.1+b*2.24)
     strip(t=>p.clone().addScaledVector(direction,len*(.51+.49*t)),.044*(1-u),k%2?gold:white,1-u,true,4)
    }
    flare(p,1.27*Math.exp(-5.3*u),white,1-u)
     ring(V(.93,.054,-.622),.42+3.44*(1-(1-u)**2),.084*(1-u),gold,1-u)
     for(let k=0;k<2;k++)ring(p,.16+2.19*u,.027,cols[k],1-u,1.49,k?.29:-.29,f*.04+k*pi,.49)
    }
    burst(p,f-66,red,2.25,116,14);burst(p,f-66,ice,1.66,73,11)
   }
  }
  haze.end();spark.end()
  let kick=hunt&&f>=66?Math.exp(-(f-66)*.49):0
  return [.038*kick*sin(f*4),.042*kick*cos(f*3),.045*kick]
 }
 return {bake,update}
}
