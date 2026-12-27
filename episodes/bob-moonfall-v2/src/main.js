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
// One side of the arena for the entire encounter. The final portrait comes after the defeat.
function camera(b){
 if(mode===2){ctrl.update();return}
 const t=b.t,entry=1-ramp(t,0,52),end=ramp(t,1324,1389)
 let high=env(t,640,678,696,722)*.81+env(t,1214,1259,1320,1353)+env(t,727,765,784,809)*.5
 let air=env(t,452,481,512,548)+env(t,943,973,1038,1070)
 let melee=env(t,357,399,433,462)+env(t,538,567,610,646)+env(t,797,841,902,945)+env(t,1068,1101,1174,1211)
 let az=0,el=.755-.272*high-.126*air+.051*melee,d=19.65+entry*3.13+high*3.15+air*1.84-.51*melee
 let x=.59*air,y=2.36+1.79*high+.358*air,w=3.06+1.48*entry-.44*melee
 if(t>=1393){az=pi;el=.252;d=16.84-.46*ramp(t,1393,1440);y=1.795;w=4.711}
 if(mode===1)[az,el,d,x,y,w]=[0,1.34,22.2,0,2,3.16]
 cam.position.copy(V(sin(az),el,cos(az)).normalize().multiplyScalar(d)).add(V(x,y,w));cam.lookAt(x,y,w)
}
async function init(){
 const loader=new GLTFLoader()
 render.setSize(140,140,false);cam.aspect=1;cam.updateProjectionMatrix()
 for(let [i,src] of files.entries()){
  const g=await loader.parseAsync(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer,'')
  const a=actor(g,i);party.push(a);scene.add(a.obj);a.pose(1410)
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
  shadow[4].material.opacity=1-ramp(t,1344,1379)
  boss.update(t,b.attack,b.flash,+!b.ward,!b.health)
  camera(b)
  for(let q of flames.columns){let a=q.rotation.y;q.visible=mode===2? -sin(a)*cam.position.x-cos(a)*cam.position.z < 6.3 : cos(a)*(t<1393||mode===1?1:-1)>-.27}
  fx(b,r,cam,boss);render.render(scene,cam)
  drawHUD(b,r,cam)
  if(bare)$('hud').getContext('2d').clearRect(0,0,1920,1080)
  $('seek').value=t;$('time').textContent=(t/30).toFixed(1)+' / 48 s';chapter.selectedIndex=chapters.findLastIndex(([n])=>n<=t)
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
 $('cam').onclick=()=>{mode=(mode+1)%3;ctrl.enabled=mode===2;ctrl.target.set(0,2.2,3);$('cam').textContent=['全队','俯视','自由'][mode];draw(f)}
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
