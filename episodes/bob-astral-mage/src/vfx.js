// Celestial glass, orbital tracks and filaments. Every value is derived from the sampled frame.
import * as T from 'three'
const pi=Math.PI,tau=pi*2,{sin,cos,pow}=Math,cl=x=>Math.min(1,Math.max(0,x)),s=x=>cl(x)**2*(3-2*cl(x)),ramp=(v,a,b)=>s((v-a)/(b-a)),env=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d))
const gold=0xffb341,lemon=0xffefa2,cyan=0x58eaff,blue=0x4285ff,lilac=0x9951ff,pink=0xff72ed,white=0xfff8e6
export function forgeFX(scene,tex,rnd,V){
 const parent=new T.Group();scene.add(parent)
 const cache={},pt=(m,n)=>m.getObjectByName(n).getWorldPosition(V())
 let echo
 function makeEcho(m){
  // Store the actual skinned launch pose once. The particles drift apart as the dash ends.
  const xyz=[],tints=[],motion=[],point=V()
  m.traverse(o=>{
   if(!o.isSkinnedMesh)return
   const attr=o.geometry.attributes.position
   for(let k=0;k<attr.count;k+=3){
    point.fromBufferAttribute(attr,k);o.applyBoneTransform(k,point);point.applyMatrix4(o.matrixWorld)
    xyz.push(...point.toArray())
    let a=k*2.39996,j=.5+.5*sin(a*7.67)
    motion.push(.16*cos(a),.24+j*.54,.19*sin(a))
    tints.push(.43+j*.55,.25+.48*j,1)
   }
  })
  const geo=new T.BufferGeometry()
  for(const [k,a] of [['position',xyz],['tint',tints],['motion',motion]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
  const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{age:{value:0},opacity:{value:0},pixels:{value:1}},
   vertexShader:`uniform float age;uniform float pixels;attribute vec3 motion;attribute vec3 tint;varying vec3 shade;void main(){shade=tint;vec4 v=modelViewMatrix*vec4(position+age*motion,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(pixels*.034/(-v.z),1.5,6.);}`,
   fragmentShader:`uniform float opacity;varying vec3 shade;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(shade,opacity*(1.-smoothstep(.11,.5,d)));}`})
  echo=new T.Points(geo,mat);echo.visible=false;parent.add(echo)
 }
 function bake(i,N,pose,m){
  cache[i]=[]
  for(let f=0;f<=N;f++){pose(f);if(i===4&&f===5)makeEcho(m);cache[i].push({p:pt(m,'hand_l').add(V(0,.195,.06)),w:pt(m,'dial'),h:pt(m,'hips')})}
 }
 const dust=Array.from({length:320},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
 const mag=tex(1536,1536,g=>{
  g.translate(768,768);g.strokeStyle=g.fillStyle='#ffffff';g.shadowColor='#ffffff';g.shadowBlur=4
  const circle=(r,w=3,start=0,end=tau)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,r,start,end);g.stroke()}
  const path=(a,w=3,fill=false)=>{g.lineWidth=w;g.beginPath();for(let p of a)g.lineTo(...p);if(fill)g.fill();else g.stroke()}
  const compass=(n,r,u)=>{path(Array.from({length:n*2+1},(_,i)=>[(i%2?u:r)*sin(i*pi/n),(i%2?u:r)*cos(i*pi/n)]),4)}
  for(let r of [173,199,429,445,526,548,601,707,728])circle(r,r===728?7:3)
  compass(8,522,226);compass(8,430,253);compass(4,165,45)
  for(let j=0;j<144;j++){
   g.rotate(tau/144);path([[0,604],[0,j%6?618:636]],j%6?2:7)
   if(!(j%3)){
    g.save();g.translate(0,668);path([[-14,-15],[0,j%2?-2:16],[14,-15]],4)
    path([[0,16],[0,-17]],3);if(j%2)path([[-10,10],[10,10]])
    g.restore()
   }
   if(!(j%18)){
    path([[0,560],[14,574],[0,590],[-14,574],[0,560]],3,true)
    g.save();g.rotate(pi/8);path([[0,211],[67,329],[0,421],[-67,329],[0,211]],4)
    g.translate(0,332);circle(34,5);compass(4,27,7);g.restore()
   }
  }
 })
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
 const disks=Array.from({length:7},()=>{
  const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({...common,map:mag}));q.renderOrder=3;parent.add(q);return q})
 let diskIndex=0
 function seal(p,r,c,a,rot,tilt=-pi/2,yaw=0){
  if(a<=.005)return
  let q=disks[diskIndex++];q.visible=true;q.scale.setScalar(r);q.position.copy(p);q.rotation.set(tilt,yaw,rot,'YXZ');q.material.color.set(c);q.material.opacity=a
 }
 const nova=new T.Mesh(new T.SphereGeometry(1,64,40),new T.ShaderMaterial({uniforms:{tick:{value:0}},
 vertexShader:`varying vec3 p;varying vec3 n;varying vec3 v;void main(){p=position;n=normalMatrix*normal;vec4 h=modelViewMatrix*vec4(position,1.);v=-h.xyz;gl_Position=projectionMatrix*h;}`,
 fragmentShader:`varying vec3 p;varying vec3 n;varying vec3 v;uniform float tick;
 void main(){
 vec3 q=p*2.9;float t=tick*.033;for(int i=0;i<5;i++){q+=.62*sin(q.yzx*1.83+t)+.31*cos(q.zxy*2.51+t*1.3);}
 float c=.5+.5*sin(1.43*q.x+q.y+.4*q.z);
 float edge=pow(1.-max(0.,dot(normalize(n),normalize(v))),2.);
 vec3 col=mix(vec3(.034,.012,.24),vec3(.36,.089,.84),c)+pow(c,13.)*vec3(.25,.69,.94);
 col+=vec3(.35,.95,1.)*pow(edge,.64)+vec3(1.,.65,.25)*smoothstep(.41,.67,edge);
 gl_FragColor=vec4(col,1.);
 }`}))
 parent.add(nova)
 const beam=new T.PointLight(lilac,0,8),key=new T.PointLight(cyan,0,4)
 parent.add(beam,key)
 const gems=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({metalness:.43,roughness:.18,emissive:0x341668}),144)
 gems.frustumCulled=false;parent.add(gems)
 const dummy=new T.Object3D()
 function crystal(p,size,c,rot,slant){
  let i=gems.count++;dummy.position.copy(p);dummy.rotation.set(slant,rot,.63*slant);dummy.scale.set(size,size*3.44,size)
  dummy.updateMatrix();gems.setMatrixAt(i,dummy.matrix);gems.setColorAt(i,new T.Color(c))
 }
 function update(i,f,on,m,camera,root){
  parent.visible=on;if(!on)return[0,0,0]
  for(let o of [...pool,...disks,nova])o.visible=false
  diskIndex=cursor=gems.count=0;camPos=camera.position;haze.begin(camera);spark.begin(camera)
  let shake=0,zoom=0
  const palm=pt(m,'hand_l').add(V(0,.195,.06)),dial=pt(m,'dial'),caster=pt(m,'root'),ts=f/30
  beam.intensity=0;key.position.copy(dial);key.intensity=.46+.18*sin(f*.19)
  glow(dial,.93,lilac,.49);glint(dial,.34,cyan,.85,ts)
  for(let j=0;j<44;j++){
   let [a,b,c,d]=dust[j],ang=a*tau+ts*.46,e=(b+ts*.27)%1
   let p=caster.clone().add(V(sin(ang)*(.84+c*.58),e*2.5,cos(ang)*(.84+c*.58)))
   glint(p,.023+.064*d,j%2?lemon:lilac,.85*sin(e*pi)**2)
  }
  if(i===0){
   const p=palm.clone().add(V(.08,.116+sin(f*pi/24)*.039,.053))
   glow(p,.688,lilac,.73);glint(p,.31,lemon,1,ts);glint(p,.156,white)
   for(let j=0;j<2;j++)ring(p,.179+j*.046,.008,j?cyan:gold,.94,.72+j*.92,ts*1.96)
  }
  if(i===1||i===5)for(let j=0;j<2;j++){
   let g=(f+12*j)%24,t=g/17
   if(t<1){let p=caster.clone().add(V(j?.212:-.212,.023,.31-g*.058));ring(p,.093+.358*t,.013,lilac,1-t);glow(p,.83,blue,.56*(1-t))}
  }
  if(i===2||i===5){
   const hit=V(.05,1.08,1.94)
   ;[12,29,53].forEach((start,j)=>{
    const t=f-start,h=t-9,c=[cyan,pink,gold][j],k=j===2?1.52:1,from=j?dial:palm
    let a=env(t,j===2?-17:-8,-1,0,5)
    if(a>0){
     flare(from,.54*k,c,a);seal(from,.55*k,c,.88*a,ts*2,0,.52)
     key.position.copy(from);key.intensity=a*1.27
    }
    if(t>0&&t<17){
     const origin=cache[i][start][j?'w':'p']
     const path=u=>origin.clone().lerp(hit,u).add(V((j===1?-1:1)*.41,.48-j*.22,0).multiplyScalar(sin(u*pi)))
     const end=path(cl(t/9)),a=1-ramp(t,9,17)
     for(let n=0;n<3;n++){
      stream(q=>{let u=cl((t-(1-q)*8)/9),r=.143*k*sin(u*pi),an=u*8+n*tau/3
       return path(u).add(V(cos(an)*r,sin(an)*r,0))},.044*k,n?c:lemon,a)
     }
     flare(end,.439*k,c,a)
    }
    if(h>=0&&h<16){
     const g=h/16,a=1-ramp(g,.07,1)
     flare(hit,1.14*k,c,a);ring(hit,(.11+g)*k,.038*a,lemon,a,pi/2)
     for(let n=0;n<36;n++){let [p,b,d]=dust[n],r=g*(.22+d)*k*1.29
      glint(hit.clone().add(V(cos(p*tau)*r,sin(p*tau)*r,(b-.5)*r)),.132*(1-g),n%2?c:white,a)}
     beam.position.copy(hit);beam.color.set(c);beam.intensity=6*a
     shake=.028*k*a;zoom=.018*a
    }
    if(j<2&&h>0&&f<62)glint(hit.clone().add(V(j?.21:-.21,.35,0)),.24,c,ramp(h,0,4),ts*2)
   })
   let weight=env(f,18,24,61,67)
   seal(hit,.59,lemon,.7*weight,f*.021,0,.73)
   seal(caster.clone().add(V(0,.019,0)),1.19,lilac,env(f,31,46,53,68),-ts)
  }
  echo.visible=i===4
  if(i===4){
   const uniforms=echo.material.uniforms
   uniforms.age.value=ramp(f,9,21);uniforms.opacity.value=.61*env(f,6,10,12,20)
   uniforms.pixels.value=document.getElementById('stage').height
   const a=env(f,0,5,13,22)
   const anchor=V(0,.022,-.92),to=V(0,.022,.93)
   for(const [p,g,c] of [[anchor,env(f,0,4,9,20),lilac],[to,env(f,8,13,16,22),cyan]]){
    seal(p,g*1.19,c,g,f*.077);ring(p,g*1.24,.024,lemon,g)
    flare(p.clone().add(V(0,1.21,0)),1.18,c,.6*g)
   }
   for(let j=0;j<13;j++){
    const [d,h,b]=dust[j]
    stream(t=>{let u=cl((f-6-6*(1-t))/7)
     return V((d-.5)*1.08,.45+h*1.98+sin(pi*u)*.32,-.92+1.85*u)},.01+b*.062,[lemon,lilac,cyan][j%3],a,12)
   }
   for(let j=0;j<102;j++){
    const [u,b,d,e]=dust[j];glint(V((u-.5)*1.36,d*2.68,(b-.5)*2.15),(.033+e*.11)*a,j%2?lemon:cyan,a,ts)
   }
   zoom=.038*a
  }
  if(i===3){
   const focus=V(0,.032,1.76),fist=env(f,19,39,65,78)
   const rise=ramp(f,25,49),fall=cl((f-63)/15)**2.63,age=f-78
   const flash=env(f,76,78,79,91),circle=env(f,16,32,77,98)
   const sky=V(0,.55+2.35*rise-(2.45*fall),1.76)
   const charge=env(f,19,45,76.8,79.5)
   const ignite=env(f,10,12,13,22)
   const size=(.14+.647*rise+.049*sin(ts*6))*(1-.21*ramp(f,57,65))*(1-ramp(f,77,80))
   const earth=caster.clone().add(V(0,.026,0))
   seal(earth,1.296*ramp(f,10,22),lilac,env(f,11,19,80,99),-f*.022)
   seal(earth,.863,lemon,.81*env(f,12,23,80,94),ts)
   let base=pt(m,'hand_r');base.y=.023
   ring(base,(f-11)*.153,.032,lemon,ignite);flare(base,.79,gold,ignite)
   const jewel=palm.clone().add(V(0,.05,.163));flare(jewel,.28+fist*.19,lilac,fist*.77);glint(jewel,.23,lemon,fist,-ts*2)
   key.position.copy(palm);key.intensity=fist*.122+.041
   // spiraling attraction from the constellation at ground level
   if(circle>.002){
    let r=ramp(f,16,31)
    seal(focus,1.91*r,cyan,circle*.9,-ts*.72)
    seal(focus.clone().add(V(0,.014,0)),1.46*r,lemon,circle,ts*.36)
    seal(focus.clone().add(V(0,.038,0)),.912*r,lilac,circle*.9,-ts*.83)
    ring(focus,1.852*r,.026,pink,circle)
    glow(focus.clone().add(V(0,.15,0)),4.17,lilac,circle*.53)
    for(let n=0;n<12;n++){
     let a=n*tau/12-ts*.72
     let p=focus.clone().add(V(cos(a)*1.77*r,.066,sin(a)*1.77*r))
     glint(p,n%3?.133:.31,n%2?lemon:cyan,circle,ts)
     if(f<78)haze.add(p,.105,(1.33+.6*sin(a*3))*rise,lilac,circle*.63)
    }
    for(let j=0;j<137;j++){
     let [a,b,d,e]=dust[j],u=(a+ts*.61)%1,r=(2.11-u*1.93)*(.81+.25*b),th=tau*(b+u*.48)
     let p=focus.clone().add(V(r*cos(th),u*u*(.47+d*1.78),r*sin(th)))
     glint(p,(.044+e*.077),j%3?cyan:lemon,circle*sin(u*pi),th)
    }
   }
   if(f>=21&&f<80){
    nova.visible=true;nova.position.copy(sky);nova.scale.setScalar(size*ramp(f,21,30));nova.material.uniforms.tick.value=f
    beam.color.set(lilac);beam.intensity=charge*11;beam.position.copy(sky)
    glow(sky,6.61*size,lilac,1.08);glow(sky,3.71*size,pink,.72)
    const veil=env(f,28,47,58,66)
    // Three linked armillary rings and a distant corona
    for(let j=0;j<3;j++){
     const t=ts*.89+j*2.118,beta=[.4,1.09,1.95][j]+.18*sin(ts*3),rad=size*(1.28+j*.311)
     const path=u=>sky.clone().add(V(rad*cos(u),0,rad*sin(u)).applyAxisAngle(V(1,0,0),beta).applyAxisAngle(V(0,1,0),t))
     const c=[cyan,gold,pink][j]
     ring(sky,rad,.019,c,charge,beta,t)
     ring(sky,rad+.053,.008,lemon,charge,beta,t)
     for(let n=0;n<3;n++){
      let q=ts*(j%2?6:-5)+n*tau/3
      let point=path(q);stream(u=>path(q-1.77*(1-u)),.031,c,charge)
      glint(point,.241,white,charge,q);glow(point,.55,c,charge)
     }
    }
    let normal=V(.906,.13,.402)
    seal(sky.clone().addScaledVector(normal,-.47),1.91*rise,gold,.89*veil,-ts*.47,-.13,1.153)
    seal(sky.clone().addScaledVector(normal,-.45),1.56*rise,lilac,.67*veil,ts*.72,-.13,1.153)
    const front=sky.clone().addScaledVector(camera.position.clone().sub(sky).normalize(),size*1.135)
    glint(front,.86*size,lemon,charge*.85,ts*.79)
    haze.add(front,3.19*size,.086,cyan,charge)
    for(let j=0;j<8;j++){
     let a=j*pi/4+ts*.58
     let p=sky.clone().add(V(.395*cos(a),sin(a),-.917*cos(a)).multiplyScalar(1.68*rise))
     glint(p,.16+(j%2?.09:.26),lemon,veil,a)
     if(f<67)crystal(p,.066*veil,j%2?gold:cyan,a,a)
    }
    if(f>=62){
     for(let j=0;j<10;j++){
      const t=j*tau/10
      const w=env(f,62,72,76,80)
      stream(u=>{let a=t+u*3.4,r=.42+u*.41;return sky.clone().add(V(r*cos(a),(1-u)*(3.71*fall+.24),r*sin(a)))},.074,j%3?blue:gold,w*.81)
     }
    }
   }
   if(age>=0){
    const a=cl(age/29),wave=1-(1-a)**4,heat=1-ramp(age,3,27)
    beam.color.set(age<5?lemon:lilac);beam.position.copy(focus).y=1.1;beam.intensity=flash*27+4*heat
    flare(focus.clone().add(V(0,.51,0)),2.34,lemon,flash*.92)
    haze.add(focus.clone().add(V(0,.99,0)),1.17,8.46,lemon,flash*.76)
    for(let j=0;j<3;j++){
     let v=cl((age-j*2)/19),r=(1-(1-v)**3)*(2.47-j*.32)
     if(v>0){ring(focus,r,(1-v)*.136,[lemon,cyan,pink][j],1-v);ring(focus,r+.094,.027,white,1-v)}
    }
    for(let j=0;j<16;j++){
     const [d,b,e,h]=dust[j],ang=j*tau/16
     const path=u=>{let t=cl((age-(1-u)*8)/26),r=(.87+1.64*d)*t**.67
      return focus.clone().add(V(r*cos(ang),.087+(1.27+2.24*h)*sin(pi*(t**.69)),r*sin(ang)))}
     const g=1-ramp(age,9,26)
     stream(path,.072,j%2?gold:blue,g*.85)
     glint(path(1),.34,j%2?white:cyan,g)
    }
    for(let j=0;j<253;j++){
     let [b,d,h,k,e]=dust[j],ang=b*tau,t=cl((age+1)/(16+14*e)),r=(.7+2.29*d)*t**.74
     let p=focus.clone().add(V(cos(ang)*r,.051+(3.65*h+.14)*4*t*(1-t),sin(ang)*r))
     let g=1-ramp(t,.49,1)
     glint(p,(.047+.18*k)*g,j%3===0?lemon:j%3===1?cyan:pink,g,ang+ts)
     if(j<74)crystal(p,k*.053*g,j%2?lilac:gold,ang+ts*3,ang+ts*5)
    }
    shake=flash*.112+heat*.011;zoom=flash*.033
   }else{shake=.025*ignite+.015*fall;zoom=.02*fist}
  }
  haze.end();spark.end();if(gems.count){gems.instanceMatrix.needsUpdate=gems.instanceColor.needsUpdate=true}
  return[shake*sin(f*2.43),shake*cos(f*3.92),zoom]
 }
 return{bake,update}
}
