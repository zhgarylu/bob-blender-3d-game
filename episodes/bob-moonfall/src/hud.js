import {V,sin,pi,tau,cl,ramp,env} from './world.js'
import {heroes,colors,shield,hp,moves,chapters} from './raid.js'
const inks=['#ffae60','#dba4ff','#86ffcf','#ff6574'],gold='#ffdb95',white='#fff7dc',dark='#0a0a1ae3'
export function hud(c,portraits){
 const g=c.getContext('2d'),W=1920,H=1080
 function text(x,y,v,size,col=white,align='center',bold=600,font='system-ui'){
  g.textAlign=align;g.fillStyle=col;g.font=bold+' '+size+'px '+font+', "PingFang SC", sans-serif';g.shadowColor='#03051a';g.shadowBlur=5;g.shadowOffsetY=2;g.fillText(v,x,y);g.shadowBlur=g.shadowOffsetY=0
 }
 function bar(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function fade(x,y,w,h,color,right=false){let d=g.createLinearGradient(x,0,x+w,0);d.addColorStop(right?1:0,color);d.addColorStop(right?0:1,'#04061100');bar(x,y,w,h,d)}
 function diamond(x,y,r,col){g.save();g.translate(x,y);g.rotate(pi/4);bar(-r/2,-r/2,r,r,col);g.restore()}
 function tag(x,y,r,col){diamond(x,y,r,col);diamond(x,y,r*.78,dark);diamond(x,y,r*.43,col)}
 return (b,states,camera)=>{
  const {t,ward,health,streak,active,damage,attack,party}=b
  g.setTransform(c.width/W,0,0,c.height/H,0,0);g.clearRect(0,0,W,H)
  const project=v=>{v.project(camera);return [(1+v.x)*960,(1-v.y)*540]}
  let sh=g.createLinearGradient(0,0,0,222);sh.addColorStop(0,'#050819dd');sh.addColorStop(1,'#05081900');bar(0,0,W,222,sh)
  let v=g.createRadialGradient(960,540,445,960,540,1116);v.addColorStop(0,'#04021600');v.addColorStop(1,'#07021889');bar(0,0,W,H,v)
  if(t<1150){
   text(78,68,'蚀 日 王 庭',30,gold,'left');text(78,100,'E C L I P S E    /    0 1',16,'#d9c6bb','left')
   text(1844,72,'00 : '+String(Math.floor(t/30)).padStart(2,'0'),29,white,'right',500,'Georgia')
   tag(48,59,19,gold);text(960,61,'蚀 日 荒 神',36,white)
   text(773,58,ward?'Ⅰ  /  护盾 '+Math.ceil(100*ward/shield)+'%':'Ⅱ  /  狂 暴',19,ward?'#9bdeff':'#ffa687','right')
   text(1145,58,Math.ceil(100*health/hp)+'%',23,gold,'left')
   bar(510,81,900,22,'#171224');bar(510,79,900,2,'#cba675');bar(510,103,900,2,'#cba675')
   bar(512,84,896*health/hp,16,'#c93446');bar(512,84,896*health/hp,4,'#ff715c')
   for(let k=1;k<10;k++)bar(508+90*k,82,3,19,'#461931')
   if(ward){bar(510,110,900,8,dark);bar(510,110,900*ward/shield,8,'#6fd6ff')}
   for(let k of [496,1424])tag(k,92,26,gold)
   if(attack&&attack.hit>=t){
    let a=attack
    bar(829,147,262,42,dark);bar(829,187,262*(t-a.start)/(a.hit-a.start),3,'#ff5b53')
    text(960,176,'⚠   '+a.name,24,'#ffb29a')
   }
   if(t>=512&&t<560){text(960,226,'破  甲',42,'#a3eaff');text(960,255,'B R E A K',16,white)}
   if(streak){
    text(1839,222,streak,74,gold,'right',700,'Georgia');text(1839,255,'连 击   /   H I T S',19,white,'right')
   }
   let cur=moves.filter(m=>m.rank>0&&t>=m.start&&t<m.start+m.n).sort((a,b)=>b.rank-a.rank||b.start-a.start)[0]
   for(let i=0;i<4;i++){
    let y=177+i*87,col=inks[i],show=states[i].m,hot=cur?.i===i
    fade(34,y-33,273,72,hot?'#37182ae8':'#080c20d9')
    g.save();g.beginPath();g.arc(75,y,33,0,tau);g.clip();bar(36,y-37,78,78,'#202038');g.drawImage(portraits[i],40,y-35,70,70);g.restore()
    g.beginPath();g.arc(75,y,33,0,tau);g.lineWidth=hot?4:2;g.strokeStyle=col;g.stroke()
    text(125,y-6,heroes[i],24,white,'left');text(254,y-6,party[i]+'%',17,white,'right')
    bar(125,y+7,130,7,'#162126');bar(125,y+7,1.3*party[i],7,party[i]<30?'#ff6752':'#53e6ad')
    if(show?.title)text(125,y+35,show.title,16,col,'left')
   }
   if(cur){
    let col=inks[cur.i],u=t-cur.start
    fade(1134,855,786,156,'#090817e9',true)
    let tier=['','战技','秘技','奥义'][cur.rank]
    text(1788,906,(t>=189&&t<211)?'星隙  ·  掠草步  ·  换影':heroes[cur.i]+'   /   '+tier,24,col,'right')
    text(1788+27*(1-ramp(u,0,6)),982,(t>=189&&t<211)?"三人闪避":cur.title,cur.rank===3?68:57,white,'right',750,'Songti SC')
    bar(1462,1003,355,2,col);tag(1848,967,24,col)
   }
   for(let [j,e] of active.entries()){
    let u=(t-e.t)/27,[x,y]=project(V((e.i%2?-1:1)*(.92+j*.45),3.47+(e.j%3)*.45,1.36))
    g.globalAlpha=1-ramp(u,.48,1)
    text(x+(u*113+57)*(e.i%2?-1:1),y-137*Math.sqrt(u),e.power.toLocaleString('en-US'),(e.power>7000?56:35)+14*(1-ramp(u,0,.19)),e.power>7000?gold:inks[e.i],'center',800,'Georgia')
   }
   for(let e of damage){
    let [x,y]=project(states[e.i].hero.clone().add(V(0,1.75,0)))
    g.globalAlpha=1-(t-e.t)/21;text(x,y-(t-e.t)*3,e.loss?'−'+e.loss*100:'闪 避',30,e.loss?'#ff645d':'#99ffe6')
   }
   g.globalAlpha=1
  }else{
   g.globalAlpha=ramp(t,1150,1170)
   text(960,147,'讨 伐 成 功',65,white,'center',800,'Songti SC')
   for(let x of [588,1140])bar(x,126,192,2,gold)
   text(960,198,'V  I  C  T  O  R  Y',23,gold);g.globalAlpha=1
  }
 }
}
