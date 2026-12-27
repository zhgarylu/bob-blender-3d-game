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
const cameras=[
 [0,-.19,.47,23.3,0,2.39,5.45],[36,.144,.466,19.66,0,2.48,3.2],
 [37,-1.27,.32,14.66,-.39,3.11,1.51],[62,-1.14,.365,15.41,-1.3,2.8,2.9],[63,-1.59,.263,17.95,-2.71,2.38,4.29],[101,-1.38,.348,18.7,-2.44,2.47,4.41],
 [102,1.612,.31,16.78,2.81,2.32,3.54],[137,1.238,.362,16.462,2.365,2.377,3.52],[158,.873,.48,15,1,2.242,2.7],
 [159,.213,.824,19.61,0,1.95,3.56],[212,-.22,.832,18.5,0,1.6,3.19],
 [213,-1.287,.221,12.65,-1.1,2.63,1.619],[263,-.73,.229,14.35,-.71,3.41,1.34],[293,-.51,.492,15,0,2.02,1.02],
 [294,1.76,.218,14.24,2.6,2.36,4.19],[327,1.359,.194,14.1,2.38,2.931,4.17],[363,.785,.464,16.75,2.01,2.59,3.04],
 [364,.317,.712,15.1,.776,2.46,1.273],[408,.656,1.162,15.55,.375,2.387,.88],[433,.955,.35,13.64,.392,2.291,1.119],
 [434,-1.75,.188,16.683,-1.92,2.58,3.61],[488,-1.257,.188,22.61,-.91,4.641,3.14],[501,-1.128,.164,22.4,-.912,4.695,3.14],[531,-.427,.51,19,-.52,2.489,2.11],
 [532,.523,.29,19.44,0,3.71,2.1],[619,-.362,.718,20.9,0,2.302,3.44],
 [620,-1.516,.244,13.27,-1.042,2.48,1.41],[681,-.827,.25,15.76,-.316,3.587,1.079],[713,-.571,.47,17,-.354,2.262,.64],[740,-.36,.448,15.36,0,2.36,.85],
 [741,1.968,.22,13.8,3.36,2.72,5.738],[777,1.445,.215,17.26,2.516,3.79,4.107],[818,1.127,.427,19.7,1.81,3.729,3.17],[860,.728,.57,17.92,1.53,2.58,3.024],
 [861,1.047,.41,13.9,.73,2.335,1.466],[913,.43,1.28,16.3,0,1.39,.325],[959,-.417,.49,14.25,.15,2.525,1.33],[980,-.58,.38,14.66,0,2.346,1.11],
 [981,-1.787,.136,13.227,-3.425,2.614,4.05],[1025,-1.538,.119,22.81,-2.515,4.944,3.7],[1071,-.527,.225,23.98,-.77,5.15,2.84],[1093,.026,.38,21.38,0,3.516,2.816],[1128,.364,.368,16.559,0,2.9,1.32],[1150,.521,.372,15.28,0,2.322,1.451],
 [1151,3.324,.282,17.13,-.298,1.73,5.19],[1230,3.018,.211,15.07,-.194,1.92,5.15]]
function camera(b){
 if(mode===2){ctrl.update();return}
 let t=b.t,n=cameras.findIndex(q=>q[0]>t),a=cameras[n-1],z=cameras[n]
 let [,az,el,d,x,y,w]=a.map((v,i)=>v+(z[i]-v)*ramp(t,a[0],z[0]))
 if(mode===1)[az,el,d,x,y,w]=[.147,1.22,23.5,0,1.88,3.26]
 let k=mode?0:b.flash*.09
 cam.position.copy(V(sin(az),el,cos(az)).normalize().multiplyScalar(d)).add(V(x+k*sin(t*6),y+k*cos(t*4),w))
 cam.lookAt(x,y,w)
}
async function init(){
 const loader=new GLTFLoader()
 render.setSize(140,140,false);cam.aspect=1;cam.updateProjectionMatrix()
 for(let [i,src] of files.entries()){
  const g=await loader.parseAsync(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer,'')
  const a=actor(g,i);party.push(a);scene.add(a.obj);a.pose(1180)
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
  shadow[4].material.opacity=1-ramp(t,1115,1150)
  boss.update(t,b.attack,b.flash,+!b.ward,!b.health)
  camera(b)
  for(let q of flames.columns){let a=q.rotation.y;q.visible= -sin(a)*cam.position.x-cos(a)*cam.position.z < 6.3}
  fx(b,r,cam,boss);render.render(scene,cam)
  drawHUD(b,r,cam)
  if(bare)$('hud').getContext('2d').clearRect(0,0,1920,1080)
  $('seek').value=t;$('time').textContent=(t/30).toFixed(1)+' / 41 s';chapter.selectedIndex=chapters.findLastIndex(([n])=>n<=t)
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
 $('cam').onclick=()=>{mode=(mode+1)%3;ctrl.enabled=mode===2;ctrl.target.set(0,2.2,3);$('cam').textContent=['运镜','俯视','自由'][mode];draw(f)}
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
 window.report={events,enemy,finish:state(1229),clips:party.map(a=>a.obj.name)}
 draw(0);$('load').remove();show();window.ready=true;requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e.stack);$('load').textContent=e.message})
