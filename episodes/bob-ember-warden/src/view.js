import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const $=id=>document.getElementById(id)
$('stage').addEventListener('webglcontextlost',ev=>{ev.preventDefault();window.ready=false})
$('stage').addEventListener('webglcontextrestored',()=>{requestAnimationFrame(()=>{if(model){draw();window.ready=true}})})
const renderer=new T.WebGLRenderer({canvas:$('stage'),antialias:true,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,80),controls=new OrbitControls(camera,renderer.domElement)
controls.enablePan=false;controls.enableDamping=false;controls.minDistance=1.85;controls.maxDistance=14;controls.maxPolarAngle=1.565
const V=(...a)=>new T.Vector3(...a), color=h=>new T.Color(h)
const pm=new T.PMREMGenerator(renderer)
scene.environment=pm.fromScene(new RoomEnvironment(),.035).texture;scene.environmentIntensity=.74
function directional(position,hex,intensity,shadow){
 const l=new T.DirectionalLight(hex,intensity);l.position.set(...position);scene.add(l)
 if(shadow){l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-3.1,right:3.1,top:3.1,bottom:-3.1,near:.2,far:22});l.shadow.camera.updateProjectionMatrix();l.shadow.bias=-.00018;l.shadow.normalBias=.008;l.shadow.radius=3}
}
directional([-3,5,4],0xffe4bd,3.15,true);directional([4,2,1],0xb3e5ff,1.52);directional([1,3,-4],0x94deff,4.8);directional([-4,1,-3],0xff8c49,2.4)
scene.add(new T.HemisphereLight(0xe6f3ff,0x96735e,.46))
function tex(w,h,cb){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');cb(g,w,h);let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m
}
let seed=72;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
scene.background=tex(2048,1440,(g,w,h)=>{
 const gr=g.createRadialGradient(1040,631,90,1024,650,1100)
 ;['#839b9d','#4a676f','#243842','#101a23','#091119'].forEach((c,i)=>gr.addColorStop([0,.34,.61,.87,1][i],c));g.fillStyle=gr;g.fillRect(0,0,w,h)
 for(let i=0;i<52000;i++){g.fillStyle='rgba(226,240,240,'+rnd()*.042+')';g.fillRect(rnd()*w,rnd()*h,2,2)}
 for(let i=0;i<220;i++){let x=rnd()*w,y=rnd()*h*.8;g.fillStyle='rgba(241,209,149,'+rnd()*.52+')';g.beginPath();g.arc(x,y,.4+rnd()*1.6,0,7);g.fill()}
 const bg=g.createLinearGradient(0,h*.46,0,h);bg.addColorStop(0,'#0a111900');bg.addColorStop(.64,'#0b131be0');bg.addColorStop(1,'#060c13');g.fillStyle=bg;g.fillRect(0,0,w,h)
})
function cylinder(rad,y,height,hex,metal,rough){
 let m=new T.Mesh(new T.CylinderGeometry(rad,rad,height,128),new T.MeshStandardMaterial({color:hex,metalness:metal,roughness:rough}));m.position.y=y;m.receiveShadow=true;scene.add(m);return m
}
cylinder(1.52,-.076,.139,0x15252f,.69,.36);cylinder(1.506,-.041,.012,0xc6954c,.76,.33);cylinder(1.48,-.114,.112,0x0c1922,.18,.58)
const sparks=new T.Group();scene.add(sparks)
const flare=new T.PointLight(0x5cfcff,0,2.2);sparks.add(flare);flare.position.y=.25
const ring=new T.Mesh(new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({color:0x87ffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
ring.rotation.x=-Math.PI/2;sparks.add(ring)
const motes=[]
for(let i=0;i<39;i++){
 const m=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:i%3==0?0xffc46c:0x92ffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 let a=rnd()*Math.PI*2,r=.28+.78*rnd(),y=.23+1.65*rnd()
 motes.push([m,V(Math.cos(a)*r,y,Math.sin(a)*r)]);sparks.add(m)
}
function impact(f){
 const v=(f-(idx==2?63:51))/14
 sparks.visible=fx&&idx>=2&&v>=0&&v<1
 if(!sparks.visible)return
 pose(idx==2?64:51)
 let point=V(.5,1.128,0).applyMatrix4(axe.matrixWorld)
 sparks.position.set(point.x,.016,point.z);ring.scale.setScalar(.072+.84*Math.sqrt(v));ring.material.opacity=.78*(1-v)**3
 flare.intensity=4*(1-v)**5
 for(const [m,d] of motes){
  m.position.copy(d).multiplyScalar(v);m.position.y-=1.38*v*v
  m.visible=m.position.y>0;m.scale.set(.012,.012,.095*(1-v));m.quaternion.setFromUnitVectors(V(0,0,1),d.clone().add(V(0,-2.76*v,0)).normalize());m.material.opacity=1-v
 }
}
const stageTop=cylinder(1.47,-.006,.012,0xabb6bf,.23,.72)
stageTop.material.map=tex(2048,2048,(g,w,h)=>{
 g.fillStyle='#283742';g.fillRect(0,0,w,h)
 for(let i=0;i<80000;i++){g.fillStyle=rnd()>.5?'#7798a216':'#020b1322';g.fillRect(rnd()*w,rnd()*h,rnd()*5,1)}
 g.translate(1024,1024)
 for(let r of [545,559,892,908,981,1002]){g.strokeStyle=r>890?'#b49360':'#536069';g.lineWidth=r===981?6:2;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
 for(let i=0;i<96;i++){g.rotate(Math.PI/48);g.fillStyle=i%4?'#847253':'#d8b279';g.fillRect(-2,927,4,i%4?16:33)
 if(i%12==0){g.strokeStyle='#9d8458';g.beginPath();g.moveTo(0,877);g.lineTo(26,818);g.lineTo(0,732);g.lineTo(-26,818);g.closePath();g.stroke();g.fillRect(-2,787,4,62)}}
})
const contact=new T.Mesh(new T.PlaneGeometry(2.55,1.62),new T.MeshBasicMaterial({map:tex(256,256,(g)=>{let p=g.createRadialGradient(128,128,16,128,128,125);p.addColorStop(0,'#030409db');p.addColorStop(1,'#03040900');g.fillStyle=p;g.fillRect(0,0,256,256)}),transparent:true,depthWrite:false}))
contact.rotation.x=-Math.PI/2;contact.position.y=.003;scene.add(contact)
const names=['Idle','Run','Triad','Vault'],lens=[96,24,84,78],buttons=Array.from($('actions').children)
let model,mixer,acts,axe,root,idx=0,t=0,speed=1,playing=true,auto=false,fx=true,wire=false,mode=0
function view(v=0){
 mode=v;auto=false;$('spin').classList.remove('active')
 const aspect=innerWidth/innerHeight,wide=aspect>=1.1
 const defaultD=idx===3?9.32:idx===2?7.72:6.55
 const d=Math.max(defaultD*(innerHeight<520?1.15:innerHeight<790?1.07:1), (idx===3?8.5:idx===2?8.5:6.45)/aspect)
 controls.target.set(v==0&&idx<2?.147:0,idx===3?1.44:innerHeight<790?.96:1.012,0)
 camera.position.copy(controls.target).add([V(-.35,.21,1),V(1,.18,0),V(0,1,.011),V(0,.1,1)][v].normalize().multiplyScalar(d))
 controls.update();if(model)needsDraw=true
}
function size(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false);view(mode)}
size();window.onresize=size
function pause(b=true){playing=!b;$('play').textContent=b?'播放':'暂停'}
function select(i,reset=true){
 idx=i;acts.forEach(a=>a.stop());acts[i].reset().setLoop(T.LoopOnce,1).play();acts[i].clampWhenFinished=true
 buttons.forEach((b,j)=>b.classList.toggle('active',j==i));t=0;$('seek').max=lens[i];if(reset)view(mode)
}
const data=Uint8Array.from(atob(asset),s=>s.charCodeAt(0))
new GLTFLoader().parse(data.buffer,'',g=>{
 model=g.scene;scene.add(model);mixer=new T.AnimationMixer(model)
 acts=names.map(n=>mixer.clipAction(g.animations.find(a=>a.name===n)))
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.material.side=T.FrontSide}})
 axe=model.getObjectByName('axe');root=model.getObjectByName('hips')
 select(0);draw();$('load').remove();window.ready=true;requestAnimationFrame(loop)
},err=>{$('load').textContent=String(err)})
function pose(f){let a=acts[idx];a.enabled=true;a.paused=false;a.time=Math.max(0,Math.min(lens[idx]/30-.000001,f/30));mixer.update(0);model.updateMatrixWorld(true)}
const ribbon=new T.BufferGeometry(),S=24,arr=new Float32Array((S+1)*6),inds=[],cols=[]
for(let j=0;j<=S;j++){let k=2*j;if(j<S)inds.push(k,k+1,k+2,k+2,k+1,k+3);let v=(1-j/S)**2;cols.push(.09*v,.49*v,.56*v,.46*v,1.15*v,1.28*v)}
ribbon.setIndex(inds);ribbon.setAttribute('position',new T.BufferAttribute(arr,3));ribbon.setAttribute('color',new T.Float32BufferAttribute(cols,3))
const trail=new T.Mesh(ribbon,new T.MeshBasicMaterial({transparent:true,opacity:.72,vertexColors:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));scene.add(trail);trail.frustumCulled=false
function draw(){
 let f=t*30
 let power=idx==2?Math.max(...[17,36,61].map(k=>Math.max(0,1-Math.abs(f-k)/7))):idx==3?Math.max(0,Math.min((f-18)/6,(41-f)/6,1),1-Math.abs(f-50)/6):0
 trail.visible=fx&&power>.02
 if(trail.visible){
  for(let j=S;j>=0;j--){pose(f-j/S*4.1);for(let k=0;k<2;k++)V(0,k?1.59:1.04,0).applyMatrix4(axe.matrixWorld).toArray(arr,6*j+3*k)}
  ribbon.attributes.position.needsUpdate=true;trail.material.opacity=.8*power
 }
 impact(f);pose(f);contact.material.opacity=Math.min(1,1.4-root.getWorldPosition(V()).y*.62)
 $('seek').value=f;$('frame').value=String(Math.round(f)).padStart(2,'0')+' / '+lens[idx]
 renderer.render(scene,camera)
}
let needsDraw=false;controls.addEventListener("change",()=>needsDraw=true);let prev=0
function loop(ts){let dt=Math.max(0,Math.min(.08,(ts-(prev||ts))/1000));prev=ts
 if(playing)t=(t+dt*speed)%(lens[idx]/30)
 controls.autoRotate=auto;controls.autoRotateSpeed=1.8;controls.update(dt);if(playing||auto||needsDraw){draw();needsDraw=false};requestAnimationFrame(loop)}
function step(n){pause();t=Math.min(lens[idx],Math.max(0,Math.round(t*30)+n))/30;draw()}
$('seek').oninput=e=>{pause();t=+e.target.value/30;draw()}
$('play').onclick=()=>pause(playing);$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1)
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('speed').onclick=()=>{speed=speed==1?.5:speed==.5?.25:1;$('speed').textContent=speed+'×'}
buttons.forEach((b,i)=>b.onclick=()=>{select(i);pause(false)})
;['reset','side','top'].forEach((b,i)=>$(b).onclick=()=>view(i))
$('spin').onclick=()=>{$('spin').classList.toggle('active',auto=!auto)}
$('wire').onclick=()=>{needsDraw=true;$("wire").classList.toggle('active',wire=!wire);model.traverse(o=>{if(o.isMesh)o.material.wireframe=wire})}
$('fx').onclick=()=>{needsDraw=true;$("fx").classList.toggle('active',fx=!fx)}
controls.addEventListener('start',()=>{auto=false;$('spin').classList.remove('active')})
window.onkeydown=e=>{if(e.code=='Space'){e.preventDefault();pause(playing)}if(e.code=='KeyH')document.body.classList.toggle('clean');if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();step(e.code==='ArrowLeft'?-1:1)}}
window.__getTimeline=()=>names.map((n,i)=>({title:n,dur:lens[i]/30}))
window.__seek=(i,s)=>{pause();select(i);t=s;draw()}
window.__renderAt=s=>{let i=0;while(i<3&&s>=lens[i]/30){s-=lens[i++]/30}window.__seek(i,s)}
window.__setClean=b=>document.body.classList.toggle('clean',b)
window.__view=v=>{view(v);draw()}
window.__capture=(i,f,angle,el,d,y,x)=>{
 pause();if(idx!==i)select(i,false)
 t=f/30;controls.target.set(x,y,0);camera.position.copy(controls.target).add(V(Math.sin(angle),el,Math.cos(angle)).normalize().multiplyScalar(d));controls.update();draw();needsDraw=false
 if(renderer.getContext().isContextLost())throw Error("WebGL context lost")
 return renderer.domElement.toDataURL("image/jpeg",.965).split(",")[1]
}
