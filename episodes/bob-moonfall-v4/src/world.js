import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2, {cos,sin,pow}=Math,cl=x=>Math.min(1,Math.max(0,x)),s=x=>cl(x)**2*(3-2*cl(x)),ramp=(x,a,b)=>s((x-a)/(b-a)),env=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))
let seed=209;export function rnd(){return(seed=seed*16807%2147483647)/2147483647}
export function tex(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function group(parent,x=0,y=0,z=0){let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g}
const palette={rock:0x292846,slate:0x39415a,onyx:0x171424,coal:0x2b2032,iron:0x565872,pale:0xb8cfea,gold:0xe3a44e,brass:0x966337,blood:0x491d32,red:0xf73527,lava:0xed4220,fire:0xffd06a,blue:0x66a8cd,void:0x080819}
const mats={}
for(let [n,c] of Object.entries(palette))mats[n]=['fire','blue','lava'].includes(n)?new T.MeshBasicMaterial({color:c,toneMapped:false}):new T.MeshStandardMaterial({color:c,metalness:['gold','brass','iron','pale','onyx'].includes(n)?.69:.24,roughness:['rock','slate'].includes(n)?.76:.36,flatShading:true})
function mesh(p,geo,c,x,y,z){let m=new T.Mesh(geo,mats[c]||c);p.add(m);m.position.set(x,y,z);return m}
const cyl=(p,c,x,y,z,t,b,h,n=10)=>mesh(p,new T.CylinderGeometry(t,b,h,n),c,x,y,z)
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const hoop=(p,c,x,y,z,r,w)=>mesh(p,new T.TorusGeometry(r,w,6,72),c,x,y,z)
function gem(p,c,x,y,z,w,h,d=w){let m=mesh(p,new T.OctahedronGeometry(1),c,x,y,z);m.scale.set(w,h,d);return m}
function spike(p,c,a,b,r,q=0,n=6){
 const A=V(...a),B=V(...b),v=B.clone().sub(A),m=cyl(p,c,...A.lerp(B,.5),q,r,v.length(),n)
 m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m
}
function plate(p,c,z,xy,d=.1){
 const shape=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(p,new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.018,bevelSize:.016,bevelSegments:1}),c,0,0,z)
}
function weld(root){
 root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert(),by=new Map
 root.traverse(o=>{if(o.isMesh){let a=by.get(o.material)||[];let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));a.push(g);by.set(o.material,a);o.geometry.dispose()}})
 root.clear()
 for(let [c,a] of by){mesh(root,mergeGeometries(a),c,0,0,0);for(let g of a)g.dispose()}
}
function paving(g,w){
 g.fillStyle='#111629';g.fillRect(0,0,w,w);g.translate(w/2,w/2);g.scale(w/32,w/32)
 const circle=(r,c,l)=>{g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=l;g.strokeStyle=c;g.stroke()}
 for(let i=0;i<10;i++){
  let n=8+8*i,r=i*1.58
  for(let k=0;k<n;k++){
   let a=k*tau/n+i*.3,b=a+tau/n-.003
   g.beginPath();g.arc(0,0,r+1.552,a,b);g.arc(0,0,r+.018,b,a,true);g.closePath()
   let u=34+Math.floor(11*rnd());g.fillStyle='rgb('+u+','+(u+8)+','+(u+24)+')';g.fill()
   g.lineWidth=.014;g.strokeStyle='#303953';g.stroke()
  }
 }
 for(let i=0;i<84000;i++){g.fillStyle=rnd()>.5?'#cdeeff18':'#090b242e';g.fillRect(rnd()*32-16,rnd()*32-16,rnd()*.055,.012)}
 for(let r of [3.09,7.82,11.03,11.39,14.61])circle(r,'#655b54',.034)
 for(let r of [3,7.74,11.21,14.45])circle(r,'#405070',.026)
 for(let i=0;i<24;i++){
  g.rotate(pi/12)
  for(let r of [11.42]){
   g.beginPath();g.moveTo(0,r);g.lineTo(.239,r+.49);g.lineTo(0,r+(i%3?1.28:2.92));g.lineTo(-.239,r+.49);g.closePath()
   g.lineWidth=.031;g.strokeStyle='#897457';g.stroke();g.fillStyle='#374357';g.fill()
   g.fillStyle='#778796';g.fillRect(-.04,r+.31,.08,.371)
  }
  for(let j=0;j<12;j++){g.rotate(pi/144);g.fillStyle=j%3?'#9b7c50':'#ffe0a2';g.fillRect(-.014,10.81,.028,j%3?.087:.199)}
 }
}
export function world(scene){
 scene.fog=new T.FogExp2(0x151934,.023)
 const sky=mesh(scene,new T.SphereGeometry(85,50,24),new T.MeshBasicMaterial({side:T.BackSide,fog:false,toneMapped:false,map:tex(4096,2048,(g,w,h)=>{
  let grad=g.createLinearGradient(0,h*.23,0,h*.64);['#070b1c','#161838','#423460','#b36178','#283052'].forEach((c,i)=>grad.addColorStop(i/4,c));g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let j=0;j<5100;j++){g.fillStyle='rgba(255,233,203,'+rnd()+')';g.fillRect(rnd()*w,rnd()*h*.55,rnd()*3,2)}
  for(let j=0;j<1300;j++){let x=rnd()*w,y=(.37+rnd()*.19)*h;g.fillStyle=j%3?'#241e450d':'#ee9fbc0b';g.beginPath();g.ellipse(x,y,rnd()*256,1+rnd()*17,-.035,0,tau);g.fill()}
 })}),0,0,0)
 let floor=mesh(scene,new T.CircleGeometry(16,128),new T.MeshStandardMaterial({color:0x7e879c,map:tex(3072,3072,paving),roughness:.74,metalness:.18}),0,-.016,0)
 floor.rotation.x=-pi/2
 const ground=group(scene),flames=[];flames.columns=[]
 for(let i=0;i<68;i++){
  let a=tau*i/68,r=26+rnd()*19,h=5+rnd()*24
  cyl(ground,'rock',r*cos(a),-6,r*sin(a),.3,4+rnd()*7,h*1.34,6).rotation.z=.32*(rnd()-.5)
 }
 for(let i=0;i<20;i++){
  let a=tau*i/20,q=group(scene);q.rotation.y=a;flames.columns.push(q)
  let h=i%5===0?11:i%2?5+rnd()*3:3.6
  let p=group(q,0,0,-14.92)
  cyl(p,'rock',0,h*.49,0,.54,.81,h,8)
  for(let z of [.25,.51,h-.59,h-.18])cyl(p,z===h-.59?'gold':'slate',0,z,0,.846,.866,.24,8)
  cyl(p,'slate',0,h+.64,0,.16,.694,1.4,8)
  gem(p,'blue',0,h+1.71,0,.179,.562)
  box(p,'brass',0,h*.52,.64,.21,h*.63,.06);gem(p,'blue',0,h*.62,.701,.085,.47,.031)
  if(i%2){
   for(let d of [-1,1])spike(p,'rock',[d*.35,h-.94,0],[d*2.58,h+1.29,.24],.36,.16)
   box(p,'blood',1.22,h-2,.1,1.09,3.54,.06);box(p,'gold',1.22,h-.185,.1,1.6,.08,.09);gem(p,'gold',1.22,h-2,.158,.285,.69,.065)
  }
  for(let d of [-1,1])box(p,'slate',d*1.48,.233,0,1.89,.582,.72)
  if(i%2===0){
   let l=group(q,0,0,-11.4);if(i%10===0)l.position.y=-6
   cyl(l,'rock',0,.62,0,.4,.6,1.24,6);cyl(l,'gold',0,1.28,0,.706,.29,.421,8)
   gem(l,'fire',0,1.761,0,.318,.692);for(let d of [-1,1])gem(l,'lava',.286*d,1.68,0,.146,.389)
   flames.push(V(-sin(a)*11.4,i%10===0?-5:1.85,-cos(a)*11.4))
  }
  weld(q)
 }
 weld(ground)
 let moon=group(scene,6,10,-34);mesh(moon,new T.SphereGeometry(5.45,48,28),'void',0,0,0)
 for(let r of [5.52,5.71,6.47])hoop(moon,'fire',0,0,0,r,r===5.52?.135:.026)
 return flames
}
export function sovereign(scene){
 let body=group(scene),torso=group(body,0,2.66,0),skull=group(torso,0,1.58,.28),crest=group(torso,0,1.29,-1.25),arms=[],wings=[],legs=[]
 let armor=group(torso)
 cyl(armor,'onyx',0,.06,0,1.53,.681,2.42,9)
 for(let i=0;i<4;i++){
  cyl(armor,i%2?'brass':'coal',0,-1.48+.176*i,0,.97,.81,.195,10)
  cyl(armor,'gold',0,-1.43+.176*i,0,.996,.99,.048,10)
 }
 for(let i=0;i<12;i++){
  let p=group(armor);p.rotation.y=tau*i/12
  plate(p,i%2?'blood':'onyx',.81,[[-.281,-1.42],[.28,-1.42],[.31,-2.03],[0,-2.55],[-.33,-2.11]],.15)
  gem(p,'brass',0,-1.914,1,.17,.375,.051)
 }
 for(let j of [-1,1]){
  let p=group(body,j*.684,.65,0);legs.push(p)
  cyl(p,'iron',0,.181,0,.555,.423,1.31,7)
  box(p,'onyx',0,-.384,.213,1.01,.526,1.512)
  for(let k of [-1,0,1])spike(p,'brass',[k*.326,-.307,.747],[k*.351,-.55,1.21],.191)
  gem(p,'gold',0,.14,.582,.419,.59,.16);gem(p,'blood',0,.174,.706,.278,.432,.125)
  weld(p)
  const poly=(c,z,rows,d)=>plate(armor,c,z,rows.map(([x,y])=>[j*x,y]),d)
  for(let i=0;i<3;i++){
   let h=.41-i*.357
   poly(i%2?'coal':'iron',.936-i*.094,[[.21,h],[1.33-i*.13,h+.512],[1.17-i*.15,h],[.18,h-.52]],.193)
   spike(armor,'brass',[j*.188,h-.46,1.154-i*.094],[j*(1.201-i*.145),h+.026,1.104-i*.094],.071,.046)
  }
  poly('blood',1.14,[[0,.811],[1.81,1.273],[1.156,.641],[.24,.193]],.122)
  spike(armor,'gold',[0,.466,1.32],[j*1.783,1.267,1.32],.102,.039)
  const a=group(torso,j*1.65,.95,0);arms.push(a)
  let shoulder=group(a)
  for(let i=0;i<3;i++){
   cyl(shoulder,i===1?'brass':'onyx',j*i*.095,-i*.312,0,.624+i*.12,.991,.61,7)
   cyl(shoulder,'gold',j*i*.095,-i*.312-.265,0,.991,1.012,.075,7)
  }
  for(let k=0;k<3;k++)spike(shoulder,k===1?'brass':'iron',[j*k*.243,0,.144],[j*(.526+k*.53),1.345-k*.266,-.259],.363)
  gem(shoulder,'gold',j*.16,-.242,.97,.481,.61,.169)
  gem(shoulder,'lava',j*.16,-.206,1.107,.159,.339,.062)
  cyl(shoulder,'coal',j*.23,-.998,0,.431,.394,1.24)
  weld(shoulder)
  let hand=group(a,j*.23,-1.47,0);a.userData.hand=hand
  cyl(hand,'onyx',0,-.657,0,.548,.663,1.528,8)
  for(let y of [-.32,-1.16,-1.3])cyl(hand,y===-1.16?'lava':'brass',0,y,0,.706,.729,.126,8)
  for(let d of [-1,1])spike(hand,'iron',[d*.412,-.886,0],[d*.911,.361,0],.291,.043)
  gem(hand,'iron',0,-1.727,0,.937,.852,.766)
  for(let k=-1.5;k<=1.5;k++){
   box(hand,'onyx',k*.356,-1.993,.227,.339,.62,.68)
   spike(hand,'gold',[k*.356,-2.26,.312],[k*.351,-2.717,.641],.162)
  }
  gem(hand,'blood',0,-.721,.61,.321,.581,.126);gem(hand,'fire',0,-.721,.745,.103,.269,.048)
  weld(hand)
  for(let k=0;k<3;k++){
   let wing=group(torso,j*1.12,.683,-.91);wings.push({wing,j,k})
   let len=3.69-k*.361
   plate(wing,'onyx',0,[[-.173,0],[.257,.41],[.493,2.09],[0,len],[-.423,1.427]],.197)
   spike(wing,'brass',[.376,1.844,.239],[0,len,.144],.115)
   gem(wing,'blood',0,1.713,.226,.267,1.41,.094);gem(wing,'lava',0,1.842,.306,.092,.912,.054)
   weld(wing)
  }
 }
 for(let [r,c] of [[.638,'brass'],[.541,'void'],[.462,'lava']])hoop(armor,c,0,.184,1.435,r,.055)
 gem(armor,'blood',0,.184,1.449,.399,.588,.266);gem(armor,'fire',0,.184,1.678,.133,.349,.091)
 weld(armor)
 cyl(skull,'void',0,.354,0,.91,.688,1.62,9)
 gem(skull,'iron',0,-.266,.717,.67,.551,.252)
 for(let j of [-1,1]){
  const face=(c,z,arr)=>plate(skull,c,z,arr.map(([x,y])=>[j*x,y]))
  face('iron',.866,[[0,.522],[.956,.957],[.76,.513],[.165,.229]])
  face('gold',.981,[[0,.544],[1.059,.956],[.675,.599],[.078,.249]])
  face('lava',.898,[[.062,.2],[.746,.48],[.47,.165],[.111,.094]])
  face('fire',1.012,[[.12,.192],[.588,.365],[.246,.161]])
  face('onyx',.95,[[.747,.327],[.805,-.251],[.202,-.686],[.312,-.095]])
  spike(skull,'gold',[j*.551,-.122,1.091],[j*.266,-.691,1.12],.11)
  for(let k=0;k<2;k++){
   let x=.731+j*0,y=.691+k*.181,z=k?-.216:.26
   let points=[[j*x,y,z],[j*(1.292-.22*k),1.073,z],[j*(1.547-.411*k),1.616,z-.126],[j*(1.314-.492*k),2.205+k*.307,z-.23]]
   for(let r=0;r<3;r++)spike(skull,r===1?'gold':'brass',points[r],points[r+1],[.333,.267,.167][r],[.267,.167,.002][r])
  }
 }
 for(let k=-1;k<=1;k++)spike(skull,'gold',[k*.416,.753,.62],[k*.631,2.061-Math.abs(k)*.516,.407],.284)
 gem(skull,'gold',0,.961,1.016,.303,.705,.106);gem(skull,'blood',0,.965,1.126,.211,.428,.132);gem(skull,'lava',0,.965,1.246,.082,.288,.099)
 weld(skull)
 for(let r of [2.27,2.397,2.68])hoop(crest,r===2.397?'lava':'brass',0,0,0,r,.033)
 for(let i=0;i<32;i++){
  let g=group(crest);g.rotation.z=tau*i/32
  gem(g,i%4?'gold':'fire',0,2.571,0,i%4?.063:.142,i%4?.17:.418,.071)
 }
 weld(crest)
 let hit=new T.PointLight(0xff7031,0,6);scene.add(hit);hit.position.set(0,2.95,2.36)
 return {body,arms,update(t,atk,flash,phase,dead,B,face,jump,step,walk,death,stunned){
  let fall=Number.isFinite(death)?ramp(t,death+1,death+50):0,u=atk?t-atk.hit:200,power=env(u,-29,-9,-2,16),k=atk?.kind
  const rush=k==='rush'?env(u,-24,-17,-2,9):0,sweep=k==='sweep'?env(u,-28,-13,-9,0)-env(u,-9,2,4,16):0
  const slam=k==='jump'||k==='smash'||k==='pulse',spread=k==='fan'||k==='mark'||k==='doom'
  let load=slam?env(u,-29,-12,-7,1):spread?env(u,-42,-17,-13,6):0
  let strike=slam?env(u,-6,1,3,16):0
  walk*=cl(1-jump)*(1-fall)
  body.position.copy(B);body.visible=t<death+52;body.position.y=jump-5.8*fall**2
  body.rotation.y=face-.95*sweep-.422*fall+.085*sin(step)*walk
  for(let [i,p] of legs.entries()){
   let n=step+i*pi;p.position.z=.56*sin(n)*walk+(i?1:-1)*jump*.16
   p.position.y=.65+.406*Math.max(0,cos(n))*walk+jump*.11
   p.rotation.x=-.23*cos(n)*walk-.14*jump
  }
  torso.position.y=2.66+.13*Math.abs(sin(step))*walk+.068*sin(t*.086)-.222*flash-.5*strike-.4*fall-.27*rush-.48*stunned
  torso.rotation.x=.062+.029*sin(t*.07)-flash*.139+strike*.49-.21*load+fall*.62+.46*rush
  torso.rotation.z=.061*walk*sin(step)-.117*sweep
  skull.rotation.y=.128*sin(t*.057)+.51*sweep;skull.rotation.x=.096+.066*sin(t*.054)-.241*power-.43*rush+.46*stunned
  crest.rotation.z=t*(phase?.012:.006);crest.scale.setScalar(1+.167*power+.123*phase)
  hit.position.copy(B).add(V(sin(face)*2.36,2.95+jump,cos(face)*2.36));hit.intensity=flash*32+power*3
  for(let {wing,j,k} of wings)wing.rotation.z=-j*(.516+.449*k+.16*sin(t*.06+k)+.11*phase-.31*power+.78*fall+jump*.13+load*.43)
  for(let [idx,a] of arms.entries()){
   let j=idx?1:-1,h=a.userData.hand
   let raise=load*(k==='smash'&&idx===0?.24:1)
   let slash=k==='sweep'?env(u,-23,-8,3,16)*(idx?.31:1):0
   a.rotation.z=j*(.56+.11*sin(t*.061+j)+raise*(spread?1.28:.58)+.56*slash+.3*rush)
   a.rotation.x=.087-.05*sin(t*.091)-raise*(spread?.86:2.32)-.78*strike-.412*fall-1.55*slash+.68*rush-.34*j*walk*sin(step)
   h.rotation.x=-.447+.094*sin(t*.093+j)-.52*raise+.251*strike
  }
 }}
}
