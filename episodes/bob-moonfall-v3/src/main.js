import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {V,pi,tau,sin,cos,cl,s,env,ramp,world,sovereign,tex,group} from './world.js'
import {chapters,actor,state,N,events,enemy} from './raid.js'
import {hud} from './hud.js'
import {magic} from './magic.js'
const $=id=>document.getElementById(id),scene=new T.Scene,cam=new T.PerspectiveCamera(38,16/9,.1,130)
const render=new T.WebGLRenderer({canvas:$('game'),antialias:true,preserveDrawingBuffer:true,alpha:true})
render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.07
const pm=new T.PMREMGenerator(render)
scene.environment=pm.fromScene(new RoomEnvironment(),.02,.1,100,{size:64}).texture;scene.environmentIntensity=.65
function light(x,y,z,c,k){let m=new T.DirectionalLight(c,k);m.position.set(x,y,z);scene.add(m)}
light(5,9,6,0xffdec1,2.21);light(-4,4,-7,0x83c7ff,2.54);light(-6,2,4,0xe6cbff,1.12)
scene.add(new T.HemisphereLight(0xc6d8ff,0xde6762,.62))
const ctrl=new OrbitControls(cam,$('game'));ctrl.enablePan=false;ctrl.enabled=false;ctrl.minDistance=9;ctrl.maxDistance=34;ctrl.maxPolarAngle=1.515
let mode=0,f=0,playing=true,speed=1,audio=false,bare=false,shots=false
const images=[],party=[],shadow=[],buf=document.createElement('canvas')
function canvas(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el}
const music=$('audio')
function size(){
 let w=Math.min(1920,Math.round($('arena').clientWidth*devicePixelRatio)),h=Math.round(w*9/16)
 render.setSize(w,h,false);$('hud').width=buf.width=w;$('hud').height=buf.height=h
}
import {enemyPos,leap,yaw,route} from './routes.js'
const angles=[
 [473,503,0,-1.89,-1.38,5.83,8.41,.09,.23],
 [620,662,2,-2.11,-1.39,6.74,10.15,.235,-.027],
 [780,800,3,-1.52,-1.31,5.44,6.75,.34,.21],
 [894,942,1,1.84,1.16,6.15,9.52,.13,-.066]
]
let dist=0
const strides=Array.from({length:N+2},(_,k)=>dist+=enemyPos(k).distanceTo(enemyPos(k-1))*1.93)
function camera(b,r){
 if(mode===2){ctrl.update();return}
 const t=b.t,B=enemyPos(t),entry=1-ramp(t,0,38)
 let high=env(t,361,388,407,425)+env(t,896,936,975,1005)+.52*env(t,622,657,695,717)
 let air=env(t,186,206,221,235)+env(t,705,730,749,770)+env(t,470,498,525,553)
 let az=.047*sin(t*.021),el=.741-.275*high-.111*air,d=20.62+entry*2.35+high*2.68+air*1.11
 let x=.41*B.x,y=2.39+1.68*high+.436*air,w=2.99+.405*B.z+.73*entry
 let shot=angles.find(([a,z])=>t>=a&&t<z)
 if(shot&&mode===0){
  let [a,z,i,l,h,near,far,lo,hi]=shot,u=(t-a)/(z-a),v=s(u)
  let p=r[i].hero
  az=l+(h-l)*v;el=lo+(hi-lo)*v;d=near+(far-near)*u*u
  x=p.x;y=p.y+.48;w=p.z
 }else if(t>=1030){az=pi;el=.251;d=16.84-.46*ramp(t,1030,1080);y=1.795;w=4.711}
 if(mode===1)[az,el,d,x,y,w]=[0,1.34,23.5,.3*B.x,2,3.16+.3*B.z]
 cam.position.copy(V(sin(az),el,cos(az)).normalize().multiplyScalar(d)).add(V(x,y,w));cam.lookAt(x,y,w)
}
async function init(){
 const loader=new GLTFLoader()
 render.setSize(140,140,false);cam.aspect=1;cam.updateProjectionMatrix()
 for(let [i,src] of files.entries()){
  const g=await loader.parseAsync(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer,'')
  const a=actor(g,i);party.push(a);scene.add(a.obj);a.pose(1050)
  a.obj.position.set(0,0,0);a.obj.rotation.y=-.205
  cam.position.set(0,1.94,2.49);cam.lookAt(0,1.81,0);render.render(scene,cam)
  let face=canvas(140,140);face.getContext('2d').drawImage(render.domElement,0,0);images.push(face);a.obj.visible=false
 }
 cam.aspect=16/9;cam.updateProjectionMatrix();size()
 const flames=world(scene),boss=sovereign(scene),drawHUD=hud($('hud'),images)
 let map=tex(128,128,g=>{let r=g.createRadialGradient(64,64,1,64,64,64);r.addColorStop(0,'#00000aff');r.addColorStop(.55,'#0203159f');r.addColorStop(1,'#01031400');g.fillStyle=r;g.fillRect(0,0,128,128)})
 for(let i=0;i<5;i++){
  let m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  m.rotation.x=-pi/2;m.scale.set(i===4?7.2:2.77,i===4?5.26:2,1);scene.add(m);shadow.push(m)
 }
 party.forEach(a=>a.obj.visible=true)
 const fx=magic(scene,party,flames)
 const chapter=$('chapter');chapters.forEach(([n,label])=>chapter.add(new Option(label,n)))
 function draw(t){
  const b=state(t),r=party.map((a,i)=>{
   let q=a.pose(t)
   shadow[i].position.copy(q.hero).setY(.002);shadow[i].material.opacity=cl(1.23-q.hero.y*.31)
   return q
  })
  shadow[4].material.opacity=1-ramp(t,990,1026)
  let B=enemyPos(t),j=Math.floor(t),v=enemyPos(t+1).distanceTo(enemyPos(t-1))*.5
  shadow[4].position.copy(B).setY(.005);shadow[4].material.opacity*=1-.235*leap(t)
  boss.update(t,b.attack,b.flash,+!b.ward,!b.health,B,yaw(t),leap(t),strides[j]+(strides[j+1]-strides[j])*(t-j),ramp(v,.006,.086))
  camera(b,r)
  for(let q of flames.columns){let a=q.rotation.y;q.visible=mode===2? -sin(a)*cam.position.x-cos(a)*cam.position.z < 6.3 : cos(a)*(t<1030||mode===1?1:-1)>-.27}
  fx(b,r,cam,boss);render.render(scene,cam)
  drawHUD(b,r,cam)
  if(bare)$('hud').getContext('2d').clearRect(0,0,1920,1080)
  $('seek').value=t;$('time').textContent=(t/30).toFixed(1)+' / 36 s';chapter.selectedIndex=chapters.findLastIndex(([n])=>n<=t)
 }
 let prev,hide
 function show(){clearTimeout(hide);document.querySelector('footer').classList.remove('hide');if(playing)hide=setTimeout(()=>document.querySelector('footer').classList.add('hide'),2300)}
 function sync(){
  music.pause();music.currentTime=f/30;music.playbackRate=speed
  if(audio&&playing)music.play().catch(()=>{})
  $('play').textContent=playing?'暂停':f>=N-1?'重播':'播放';show()
 }
 function seek(n){playing=false;f=Math.min(N-1,Math.max(n,0));draw(f);sync()}
 function loop(ts){
  if(!shots&&playing){
   let dt=(ts-(prev||ts))/1000
   f+=Math.min(.15,dt)*30*speed
   if(audio&&!music.paused)f=music.currentTime*30
   if(f>=N-1){f=N-1;playing=false;sync()}
   draw(f)
  }else if(!shots&&mode===2)draw(f)
  prev=ts;requestAnimationFrame(loop)
 }
 $('play').onclick=()=>{if(f>=N-1)f=0;playing=!playing;sync()}
 $('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;$('speed').textContent=speed+'×';sync()}
 $('sound').onclick=()=>{audio=!audio;$('sound').textContent=audio?'有声':'静音';sync()}
 $('cam').onclick=()=>{mode=(mode+1)%3;ctrl.enabled=mode===2;ctrl.target.set(0,2.2,3);$('cam').textContent=['跟拍','俯视','自由'][mode];draw(f)}
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 $('seek').oninput=e=>seek(+e.target.value)
 chapter.onchange=()=>{let p=playing;seek(+chapter.value);playing=p;sync()}
 window.onpointermove=window.onpointerdown=show
 window.onkeydown=e=>{
 if(e.target.tagName==='SELECT')e.target.blur()
 if(e.code==='Space'){e.preventDefault();$('play').click()}
 if(e.code==='KeyM')$('sound').click()
 if(e.code==='KeyC')$('cam').click()
 if(e.code==='KeyH'){bare=!bare;document.body.classList.toggle('clean',bare);draw(f)}
 if(e.code.startsWith('Arrow')){e.preventDefault();seek(Math.round(f)+(e.code==='ArrowRight'?1:-1))}
 }
 window.onresize=()=>{size();draw(f)}
 window.__getTimeline=()=>chapters.map(([a,title],k)=>({title,dur:((chapters[k+1]?.[0]||N)-a)/30}))
 window.__seek=(i,seconds=0)=>seek(chapters[i][0]+seconds*30);window.__renderAt=t=>seek(t*30)
 window.__setClean=b=>document.body.classList.toggle('clean',b)
 window.__shot=(t,quality=.939)=>{
  shots=true;playing=false;f=t;draw(f)
  let ctx=buf.getContext('2d');ctx.drawImage(render.domElement,0,0);ctx.drawImage($('hud'),0,0)
  if(render.getContext().isContextLost())throw Error('GPU context lost')
  return buf.toDataURL('image/jpeg',quality).split(',')[1]
 }
 window.report={events,enemy,finish:state(N-1),clips:party.map(a=>a.obj.name)}
 draw(0);$('load').remove();show();window.ready=true;requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e.stack);$('load').textContent=e.message})
