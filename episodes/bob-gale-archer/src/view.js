import {forgeFX} from './vfx.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const $=id=>document.getElementById(id)
$('stage').addEventListener('webglcontextlost',ev=>{ev.preventDefault();window.ready=false})
$('stage').addEventListener('webglcontextrestored',()=>{requestAnimationFrame(()=>{if(model){scene.environment=pm.fromScene(new RoomEnvironment(),.012,.1,100,{size:64}).texture;draw();window.ready=true}})})
const renderer=new T.WebGLRenderer({canvas:$('stage'),antialias:true,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.01;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.05,80),controls=new OrbitControls(camera,renderer.domElement)
controls.enablePan=false;controls.enableDamping=false;controls.minDistance=1.85;controls.maxDistance=36;controls.maxPolarAngle=1.565
const V=(...a)=>new T.Vector3(...a), color=h=>new T.Color(h)
const pm=new T.PMREMGenerator(renderer)
scene.environment=pm.fromScene(new RoomEnvironment(),.012,.1,100,{size:64}).texture;scene.environmentIntensity=.55
function directional(position,hex,intensity,shadow){
 const l=new T.DirectionalLight(hex,intensity);l.position.set(...position);scene.add(l)
 if(shadow){l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-3.1,right:3.1,top:3.1,bottom:-3.1,near:.2,far:22});l.shadow.camera.updateProjectionMatrix();l.shadow.bias=-.00018;l.shadow.normalBias=.008;l.shadow.radius=3}
}
directional([-3,5,4],0xffe4bd,2.57,true);directional([4,2,1],0xa1eaff,1.52);directional([1,3,-4],0x9cffe6,3.6);directional([-4,1,-3],0xff964b,1.43)
scene.add(new T.HemisphereLight(0xe6f3ff,0x96735e,.46))
function tex(w,h,cb){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');cb(g,w,h);let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m
}
let seed=72;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
scene.background=tex(2048,1440,(g,w,h)=>{
 const gr=g.createRadialGradient(1040,631,90,1024,650,1100)
 ;['#517e76','#284e48','#123338','#081d27','#030d17'].forEach((c,i)=>gr.addColorStop([0,.34,.61,.87,1][i],c));g.fillStyle=gr;g.fillRect(0,0,w,h)
 for(let i=0;i<52000;i++){g.fillStyle='rgba(226,240,240,'+rnd()*.042+')';g.fillRect(rnd()*w,rnd()*h,2,2)}
 for(let i=0;i<560;i++){let x=rnd()*w,y=rnd()*h*.8;g.fillStyle='rgba(241,209,149,'+rnd()*.71+')';g.beginPath();g.arc(x,y,.4+rnd()*2.1,0,7);g.fill()}
 const bg=g.createLinearGradient(0,h*.46,0,h);bg.addColorStop(0,'#0a111900');bg.addColorStop(.64,'#0b131be0');bg.addColorStop(1,'#060c13');g.fillStyle=bg;g.fillRect(0,0,w,h)
})
function cylinder(rad,y,height,hex,metal,rough){
 let m=new T.Mesh(new T.CylinderGeometry(rad,rad,height,128),new T.MeshStandardMaterial({color:hex,metalness:metal,roughness:rough}));m.position.y=y;m.receiveShadow=true;scene.add(m);return m
}
cylinder(2.09,-.076,.139,0x123333,.69,.36);cylinder(2.075,-.041,.012,0xc6954c,.76,.33);cylinder(2.04,-.114,.112,0x0c1922,.18,.58)
const stageTop=cylinder(2.045,-.006,.012,0xabb6bf,.23,.72)
stageTop.material.map=tex(1024,1024,(g,w,h)=>{
 g.fillStyle='#203632';g.fillRect(0,0,w,h)
 for(let i=0;i<80000;i++){g.fillStyle=rnd()>.5?'#7798a216':'#020b1322';g.fillRect(rnd()*w,rnd()*h,rnd()*5,1)}
 g.scale(.5,.5);g.translate(1024,1024)
 for(let r of [545,559,892,908,981,1002]){g.strokeStyle=r>890?'#b49360':'#3b624e';g.lineWidth=r===981?6:2;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
 for(let i=0;i<96;i++){g.rotate(Math.PI/48);g.fillStyle=i%4?'#847253':'#d8b279';g.fillRect(-2,927,4,i%4?16:33)
 if(i%12==0){g.strokeStyle='#9d8458';g.beginPath();g.moveTo(0,877);g.lineTo(26,818);g.lineTo(0,732);g.lineTo(-26,818);g.closePath();g.stroke();g.fillRect(-2,787,4,62)}}
})
const contact=new T.Mesh(new T.PlaneGeometry(2.55,1.62),new T.MeshBasicMaterial({map:tex(256,256,(g)=>{let p=g.createRadialGradient(128,128,16,128,128,125);p.addColorStop(0,'#030409db');p.addColorStop(1,'#03040900');g.fillStyle=p;g.fillRect(0,0,256,256)}),transparent:true,depthWrite:false}))
contact.rotation.x=-Math.PI/2;contact.position.y=.003;scene.add(contact)
const vfx=forgeFX(scene,tex,rnd,V)
let sound=false,track=null
const sounds=[null,...tracks.map(d=>{let a=new Audio("data:audio/wav;base64,"+d);a.volume=.74;return a})]
function sync(){
 if(track)track.pause()
 track=sounds[idx]
 if(!sound||!playing||!track)return
 track.currentTime=t;track.playbackRate=speed;track.preservesPitch=false;track.play().catch(()=>{})
}
$('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'有声':'静音';$('audio').classList.toggle('active',sound);sync()}
const names=['Idle','Run','Barrage','Falcon','Slip'],lens=[96,24,60,84,20],buttons=Array.from($('actions').children)
let filming=false;let model,mixer,acts,bow,root,idx=0,t=0,speed=1,playing=true,auto=false,fx=true,wire=false,mode=0
function view(v=0){
 mode=v;auto=false;$('spin').classList.remove('active')
 const aspect=innerWidth/innerHeight,wide=aspect>=1.1
 

 const base=[7.25,7.65,12.6,14.85,8.16][idx]
 const d=Math.max(base*(innerHeight<530?1.12:1),base*(idx<2?.87:1.21)/aspect)
 controls.target.set(idx<2?.09:idx===4?.67:idx===3?.38:.17,idx===3?1.89:1.135,idx===3?.84:idx===2?.51:0)
 camera.position.copy(controls.target).add([V(idx<2?-.32:idx===4?.37:-1.57,idx<2?.19:.44,1),V(-1,.19,0),V(0,1,.011),V(0,.1,1)][v].normalize().multiplyScalar(d))
 controls.update();if(model)needsDraw=true
}
function size(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight,false);view(mode)}
size();window.onresize=size
function pause(b=true){playing=!b;$('play').textContent=b?'播放':'暂停';sync()}
function offset(i){return [0,0,-1.87,-1.13,0][i]}
function select(i,reset=true){
 model.position.z=offset(i);contact.position.z=offset(i);
 idx=i;for(const p of plinth){p.scale.x=p.scale.z=[.835,.867,1.97,2.2,1.28][i]}acts.forEach(a=>a.stop());acts[i].reset().setLoop(T.LoopOnce,1).play();acts[i].clampWhenFinished=true
 buttons.forEach((b,j)=>b.classList.toggle('active',j==i));t=0;$('seek').max=lens[i];if(reset)view(mode)
}
const plinth=scene.children.filter(o=>o.geometry?.type==="CylinderGeometry")
const data=Uint8Array.from(atob(asset),s=>s.charCodeAt(0))
new GLTFLoader().parse(data.buffer,'',g=>{
 model=g.scene;scene.add(model);mixer=new T.AnimationMixer(model)
 acts=names.map(n=>mixer.clipAction(g.animations.find(a=>a.name===n)))
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.material.side=T.FrontSide}})
 bow=model.getObjectByName('bow');root=model.getObjectByName('hips')
 for(let i of [2,3,4]){select(i,false);vfx.bake(i,lens[i],pose,model)}
 select(0);draw();$('load').remove();window.ready=true;requestAnimationFrame(loop)
},err=>{$('load').textContent=String(err)})
function pose(f){let a=acts[idx];a.enabled=true;a.paused=false;a.time=Math.max(0,Math.min(lens[idx]/30-.000001,f/30));mixer.update(0);model.updateMatrixWorld(true)}
function draw(){
 let f=t*30;pose(f)
 const [dx,dy,z]=vfx.update(idx,f,fx,model,camera,root)
 const save=camera.position.clone()
 contact.position.z=root.getWorldPosition(V()).z;contact.position.x=root.getWorldPosition(V()).x
 camera.position.add(V(dx,dy,0).applyQuaternion(camera.quaternion));camera.zoom=1+z;camera.updateProjectionMatrix()
 contact.material.opacity=Math.min(1,1.4-root.getWorldPosition(V()).y*.62)
 $('seek').value=f;$('frame').value=String(Math.round(f)).padStart(2,'0')+' / '+lens[idx]
 renderer.render(scene,camera);camera.position.copy(save);camera.zoom=1;camera.updateProjectionMatrix()
}
let needsDraw=false;controls.addEventListener("change",()=>needsDraw=true);let prev=0
function loop(ts){let dt=Math.max(0,Math.min(.08,(ts-(prev||ts))/1000));prev=ts
 if(playing){
 const last=t;t=(t+dt*speed)%(lens[idx]/30)
 if(t<last)sync()
 if(sound&&track&&Math.abs(track.currentTime-t)>.145&&track.readyState>1)track.currentTime=t
 }
 controls.autoRotate=auto;controls.autoRotateSpeed=1.8;controls.update(dt);if(playing||auto||needsDraw){draw();needsDraw=false};requestAnimationFrame(loop)}
function step(n){pause();t=Math.min(lens[idx],Math.max(0,Math.round(t*30)+n))/30;draw()}
$('seek').oninput=e=>{pause();t=+e.target.value/30;draw()}
$('play').onclick=()=>pause(playing);$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1)
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('speed').onclick=()=>{speed=speed==1?.5:speed==.5?.25:1;$('speed').textContent=speed+'×';sync()}
buttons.forEach((b,i)=>b.onclick=()=>{select(i);pause(false)})
;['reset','side','top'].forEach((b,i)=>$(b).onclick=()=>view(i))
$('spin').onclick=()=>{$('spin').classList.toggle('active',auto=!auto)}
$('wire').onclick=()=>{needsDraw=true;$("wire").classList.toggle('active',wire=!wire);model.traverse(o=>{if(o.isMesh)o.material.wireframe=wire})}
$('fx').onclick=()=>{needsDraw=true;$("fx").classList.toggle('active',fx=!fx)}
controls.addEventListener('start',()=>{auto=false;$('spin').classList.remove('active')})
window.onkeydown=e=>{if(e.code=='Space'){e.preventDefault();pause(playing)}if(e.code=='KeyM')$('audio').click();if(e.code=='KeyH')document.body.classList.toggle('clean');if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();step(e.code==='ArrowLeft'?-1:1)}}
window.__getTimeline=()=>names.map((n,i)=>({title:n,dur:lens[i]/30}))
window.__seek=(i,s)=>{pause();select(i);t=s;draw()}
window.__renderAt=s=>{let i=0;while(i<4&&s>=lens[i]/30){s-=lens[i++]/30}window.__seek(i,s)}
window.__setClean=b=>document.body.classList.toggle('clean',b)
window.__view=v=>{view(v);draw()}
window.__capture=(i,f,angle,el,d,y,x,targetZ=0)=>{
 filming=true;pause();if(idx!==i)select(i,false)
 t=f/30;controls.target.set(x,y,targetZ);camera.position.copy(controls.target).add(V(Math.sin(angle),el,Math.cos(angle)).normalize().multiplyScalar(d));controls.update();draw();needsDraw=false
 if(renderer.getContext().isContextLost())return ""
 return renderer.domElement.toDataURL("image/jpeg",.965).split(",")[1]
}
