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
import {enemyPos,leap,yaw,route,game,seed,aim} from './routes.js'
import {moves,finish,death,result} from './raid.js'
import {mix} from './mix.mjs'
const clips=Object.fromEntries(Object.entries(samples).map(([k,b])=>[k,new Int16Array(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer)]))
music.src=URL.createObjectURL(new Blob([mix(game,clips)],{type:'audio/wav'}))
const shotsAI=[]
// Score both sides across the whole shot so an arm or another player doesn't cross the face.
function bossPose(boss,t){
 let b=state(t),B=enemyPos(t),j=Math.floor(t),v=enemyPos(t+1).distanceTo(enemyPos(t-1))*.5
 boss.update(t,b.attack,b.flash,+!b.ward,!b.health,B,yaw(t),leap(t),strides[j]+(strides[j+1]-strides[j])*(t-j),ramp(v,.006,.086),death,cl((b.stagger-t)/8))
}
function plan(boss){
 for(let m of moves.filter(m=>m.rank===3)){
  let i=m.i,a=m.start+[4,1,2,7][i],z=Math.min(finish,m.end,m.start+[32,46,41,28][i])
  if(z-a<14)continue
  let best=-Infinity,pick,frames=[]
  for(let t=a;t<z;t+=2){
   bossPose(boss,t);boss.body.updateMatrixWorld(true)
   let p=party[i].pose(t).hero.add(V(0,.54,0)),obs=[]
   for(let j=0;j<4;j++)if(j!==i)obs.push([party[j].pose(t).hero.add(V(0,.76,0)),1.58])
   for(let arm of boss.arms){
    obs.push([arm.localToWorld(V(0,-.44,0)),1.68])
    for(let y of [-.44,-1.6,-2.37])obs.push([arm.userData.hand.localToWorld(V(0,y,0)),1.56])
   }
   for(let y of [1.25,2.84,4.51])obs.push([enemyPos(t).setY(y+leap(t)),2.4])
   frames.push({t,p,obs})
  }
  for(let side of [-1,1])for(let delta of [.77,1.04,1.27,1.52,1.77,2.12,2.49,2.84,3.05])for(let high of [0,.48,1.1]){
   let az=aim(route(i,a),enemyPos(a))+side*delta,turn=side*[.43,.55,.45,.28][i]
   let score=-Math.abs(delta-.83)*2.8-high*5.8
   for(let {t,p,obs} of frames){
    let u=s((t-a)/(z-a)),q=az+turn*u,v=V(sin(q),[.09,.18,.18,.29][i]+[.11,-.21,-.24,-.13][i]*u+high,cos(q)).normalize()
    for(let [o,r] of obs){
     let d=o.clone().sub(p),proj=d.dot(v)
     if(proj>-.43&&proj<9){
      let diff=Math.max(0,r+.29-d.addScaledVector(v,-proj).length())
      score-=diff*diff*10+Math.max(0,diff-.63)*145
     }
    }
   }
   if(score>best){best=score;pick={i,a,z,az,turn,high}}
  }
  shotsAI.push(pick)
 }
}
let dist=0
const strides=Array.from({length:N+2},(_,k)=>dist+=enemyPos(k).distanceTo(enemyPos(k-1))*1.93)
function camera(b,r){
 if(mode===2){ctrl.update();return}
 const t=b.t,B=enemyPos(t),entry=1-ramp(t,0,38)
 let high=0,air=0
 for(let m of moves)if(t>=m.start&&t<m.end){
  let w=env(t,m.start,m.start+18,m.end-18,m.end)
  if(m.clip==='Gate'||m.clip==='Nova')high=Math.max(high,w)
  if(m.clip==='Tempest'||m.clip==='Rift'||m.clip==='Falcon')air=Math.max(air,w)
 }
 air=Math.max(air,leap(t)/3.12)
 let az=.044*sin(t*.021),el=.735-.26*high-.094*air,d=21.05+entry*2.01+high*2.13+air*1.1
 let x=.34*B.x,y=2.28+1.57*high+.46*air,w=2.23+.42*B.z+.83*entry
 let shot=shotsAI.find(k=>t>=k.a&&t<k.z)
 if(shot&&mode===0){
  let {i,a,z,turn}=shot,u=(t-a)/(z-a),v=s(u),p=r[i].hero
  az=shot.az+turn*v;el=shot.high+[.09,.18,.18,.29][i]+[.11,-.21,-.24,-.13][i]*v
  d=[6.34,6.51,6.81,5.98][i]+[2.31,3.14,3.03,1.66][i]*u*u
  x=p.x;y=p.y+.5;w=p.z
 }else if(t>=death+60){az=pi;el=.251;d=17.94-.46*ramp(t,death+60,N);x=0;y=1.795;w=4.711}
 if(mode===1)[az,el,d,x,y,w]=[0,1.34,24.5,.27*B.x,2,2.3+.3*B.z]
 cam.position.copy(V(sin(az),el,cos(az)).normalize().multiplyScalar(d)).add(V(x,y,w));cam.lookAt(x,y,w)
}
async function init(){
 const loader=new GLTFLoader()
 render.setSize(140,140,false);cam.aspect=1;cam.updateProjectionMatrix()
 for(let [i,src] of files.entries()){
  const g=await loader.parseAsync(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer,'')
  const a=actor(g,i);party.push(a);scene.add(a.obj);a.pose(0)
  a.obj.position.set(0,0,0);a.obj.rotation.set(0,-.205,0)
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
 plan(boss)
 const fx=magic(scene,party,flames)
 $('seek').max=N-1
 $('seed').value=seed
 function openMatch(id){location.search='?seed='+id}
 $('new').onclick=()=>{let id;do{id=Math.floor(Math.random()*900000)+100000}while(id===seed);openMatch(id)}
 $('same').onclick=()=>{if(/^\d{1,9}$/.test($('seed').value))openMatch(Number($('seed').value));else $('seed').value=seed}
 $('seed').onkeydown=e=>{if(e.key==='Enter')$('same').click();e.stopPropagation()}
 const chapter=$('chapter');chapters.forEach(([n,label])=>chapter.add(new Option(label,n)))
 function draw(t){
  const b=state(t),r=party.map((a,i)=>{
   let q=a.pose(t)
   shadow[i].position.copy(q.hero).setY(.002);shadow[i].material.opacity=cl(1.23-q.hero.y*.31)
   return q
  })
  shadow[4].material.opacity=result==="win"?1-ramp(t,death+12,death+48):1
  let B=enemyPos(t)
  shadow[4].position.copy(B).setY(.005);shadow[4].material.opacity*=1-.235*leap(t)
  bossPose(boss,t)
  camera(b,r)
  for(let q of flames.columns){let a=q.rotation.y;q.visible=mode===2? -sin(a)*cam.position.x-cos(a)*cam.position.z < 6.3 : cos(a)*(t<death+60||mode===1?1:-1)>-.27}
  fx(b,r,cam,boss);render.render(scene,cam)
  drawHUD(b,r,cam)
  if(bare)$('hud').getContext('2d').clearRect(0,0,1920,1080)
  $('seek').value=t;$('time').textContent=(t/30).toFixed(1)+' / '+(N/30).toFixed(1)+' s';chapter.selectedIndex=chapters.findLastIndex(([n])=>n<=t)
 }
 let prev,hide
 function show(){clearTimeout(hide);document.querySelector('footer').classList.remove('hide');if(playing)hide=setTimeout(()=>{if(document.activeElement!==$('seed'))document.querySelector('footer').classList.add('hide')},2300)}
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
 window.report={seed,N,events,enemy,shotsAI,result,attacks:game.danger,decisions:game.decisions,moves,finish:state(N-1),clips:party.map(a=>a.obj.name)}
 draw(0);$('load').remove();show();window.ready=true;requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e.stack);$('load').textContent=e.message})
