import book from './skills.mjs'
export const heroes=['烬角','星璃','青翎','蚀月'],hp=366000,shield=111000
const types={
 sweep:['断岩横扫',29,4.35,18,91],rush:['锁魂追撞',42,1.92,24,153],jump:['坠天震击',41,3.44,26,163],
 mark:['陨火点名',34,1.93,19,177],smash:['裂地反击',24,2.47,17,122],
 pulse:['赤焰震波',28,8.45,18,183],fan:['六翼飞刃',35,1.03,18,138],doom:['日蚀灭界',76,30,85,460]
}
const basic=['Triad','Triad','Barrage','Tricut'],heavy=['Vault','Nova','Falcon','Hunt'],ult=['Rift','Gate','Tempest','Mirage'],roll=['','Blink','Slip','Shift']
const {sin,cos,atan2,min,max,hypot,round,PI}=Math
const clamp=(x,l=0,h=1)=>min(h,max(l,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1]],dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),angle=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]),unit=a=>[sin(a),cos(a)],lerp=(a,b,k)=>add(a,add(b,a,-1),k),step=(a,b,k)=>lerp(a,b,min(1,k/max(.001,dist(a,b))))
const bound=p=>[clamp(p[0],-8.85,8.85),clamp(p[1],-4.1,8.64)],arena=p=>[clamp(p[0],-5,5),clamp(p[1],-2.88,4.03)]
const lineDist=(p,a,b)=>{let d=add(b,a,-1),x=add(p,a,-1);return dist(p,add(a,d,clamp((d[0]*x[0]+d[1]*x[1])/max(.01,d[0]**2+d[1]**2))))}
function gap(a,p){
 const {kind:k,from,end,points,r,face}=a,d=dist(p,end)
 if(k==='rush')return lineDist(p,from,end)-r
 if(k==='fan')return min(...a.rays.map(v=>lineDist(p,end,add(end,v,9.84))))-r
 if(k==='sweep'&&cos(angle(end,p)-face)<-.4)return 2
 return min(...points.map(x=>dist(x,p)))-r
}
export function battle(seed,options={}){
 let z=seed>>>0
 function random(){z=(z+0x6D2B79F5)|0;let x=Math.imul(z^z>>>15,1|z);x=x+Math.imul(x^x>>>7,61|x)^x;return ((x^x>>>14)>>>0)/4294967296}
 const range=(a,b)=>a+(b-a)*random(),rand=(a,b)=>round(range(a,b))
 const moves=[],danger=[],events=[],enemy=[],history=[],decisions=[],misses=[]
 const start=[[-3,6.2],[-6.3,5.5],[6.3,5.6],[3.45,6.4]]
 const P=heroes.map((name,i)=>({i,name,p:options.spawn?.[i]||add(start[i],[range(-.8,.8),range(-.7,.7)]),life:100,charge:rand(0,20),threat:range(4,18),react:rand(4,11),next:rand(6,25),dodge:0,special:rand(35,95),ultimate:0,side:i<2?-1:1,lane:0,rotate:0,guard:-1,jump:-1,stun:-1,reason:'接敌',until:0}))
 let t=0,B=[range(-1.3,1.3),-3],face=0,alt=0,ward=shield,health=hp,foe=null,focus=-1,rethink=0,ready=rand(21,36),cool={},last=-1,teamCd=0,mark=-1,source=-1,finish=-1,result='',stagger=0
 const note=(q,why,d=25)=>{q.reason=why;q.until=t+d;decisions.push({t,i:q.i,why})}
 const alive=()=>P.filter(q=>q.life>0)
 function chooseTarget(){
  let targets=alive().map(q=>{
   let d=dist(q.p,B),risk=(100-q.life)*.34,aggro=q.threat*1.18
   let utility=aggro+risk+max(0,9-d)*2.8+(q.m?.rank===3?24:0)-(last===q.i?30:0)+range(0,33)
   return {q,utility,why:q.m?.rank===3?'打断奥义':risk>19?'追击残血':aggro>24?'压制输出':d<4?'反制近身':'突袭后排'}
  })
  return targets.sort((a,b)=>b.utility-a.utility)[0]
 }
 let intent=''
 function attack(q){
  const d=dist(B,q.p),near=alive().filter(x=>dist(x.p,B)<4.65).length
  let scores={sweep:d<4.56?30+near*11:-99,smash:d<4.35?44:-99,rush:d>3.63?42+d:-99,jump:d>4?47:-99,fan:d>4&&d<10?45:-99,pulse:near?33+near*7:8,mark:37,doom:!ward&&health<hp*.37?106:-99}
  const choices=Object.entries(scores).filter(([k,v])=>v>0&&!(cool[k]>t)).map(([k,v])=>[k,v+range(0,36)])
  if(!choices.length)return
  let k=choices.sort((a,b)=>b[1]-a[1])[0][0],[name,delay,r,loss,cd]=types[k]
  let hit=t+delay,dir=angle(B,q.p),end=(k==='jump'||k==='rush')?arena(add(q.p,unit(dir),-.82)):B.slice()
  if(['jump','rush'].includes(k)&&dist(B,end)<1.9){
   k=d<5?'smash':'fan'
   if(cool[k]>t)return
   ;[name,delay,r,loss,cd]=types[k];hit=t+delay;end=B.slice()
  }
  let points=k==='mark'?alive().map(x=>x.p):k==='smash'?[q.p]:[end]
  let recover=hit+(k==='pulse'?26:k==='doom'?22:16)
  foe={kind:k,name,start:t,target:q.i,why:intent,from:B,end,face:dir,points,hit,r,loss,rays:[-.27,0,.27].map(x=>unit(dir+x)),recover,touched:[],resolve:0}
  danger.push(foe);cool[k]=t+cd;last=q.i
  ready=recover+rand(ward?13:7,ward?26:19);rethink=recover
  for(let x of alive()){x.react=t+rand(4,13);x.responded=false}
 }
 function boss(){
  alt=0
  if(foe&&t>=foe.recover)foe=null
  if(t>=stagger&&!foe){
   if(t>=rethink||!P[focus]?.life){let v=chooseTarget();focus=v.q.i;intent=v.why;rethink=t+rand(25,42)}
   let q=P[focus]
   if(t>=ready)attack(q)
   if(!foe){
    // Recover toward open ground when boxed in. Leave room for a run-up.
    let trapped=Math.abs(B[0])>3.8||B[1]>2.68
    let retreat=trapped&&dist(q.p,B)<5.31&&(t+8<ready||dist(arena(q.p),B)<1.5)
    if(retreat)B=step(B,[0,-1.35],.143)
    else if(dist(B,q.p)>2.52)B=arena(step(B,q.p,ward?.139:.171))
   }
  }
  if(foe){
   let a=foe,u=t-a.hit
   if(['rush','jump'].includes(a.kind)){
    let k=a.kind==='rush'?19:22,w=clamp(1+u/k)
    B=lerp(a.from,a.end,ease(w));if(a.kind==='jump')alt=3.12*4*w*(1-w)
   }
  }
  let aim=foe?foe.face:angle(B,P[focus]?.p||B)
  face+=clamp(atan2(sin(aim-face),cos(aim-face)),-.19,.19)
 }
 function cast(q,k,why){
  let data=book[q.i+'-'+k],m={...data,start:t,end:t+data.d,why}
  q.m=m;moves.push(m);note(q,why,min(45,m.d))
  q.next=m.end+rand(9,23)
  if(data.rank===2)q.special=t+rand(158,223)
  if(data.rank===3){q.charge=0;q.ultimate=t+670;teamCd=t+rand(90,114)}
 }
 function cancel(q){if(q.m){q.m.end=min(q.m.end,t);if(q.m.end===q.m.start)moves.splice(moves.indexOf(q.m),1);q.m=null}q.next=t+rand(6,11)}
 function sidestep(q,a){
  let best=-Infinity,pos=q.p
  for(let k=0;k<24;k++){
   let p=bound(add(q.p,unit(k*PI/12),q.i===0?3.21:4.13))
   let room=min(...alive().filter(x=>q!==x).map(x=>dist(x.p,p)),3)
   let score=4*min(1.6,gap(a,p))+room-.33*Math.abs(dist(p,a.end)-[3.2,7.8,7,3.45][q.i])+range(0,.65)
   if(lineDist(B,p,q.p)<1.71)score-=4
   if(score>best){best=score;pos=p}
  }
  return pos
 }
 function defend(q,a){
  if(!a||q.responded||t<q.react||t>a.hit||a.kind==='doom'||q.stun>t)return
  const k=a.kind,u=a.hit-t
  if(gap(a,q.p)>.45||u>(k==='jump'?19:k==='rush'?26:k==='fan'?21:17))return
  q.responded=true
  if(q.m?.rank===3||q.dodge>t)return
  if(q.m?.rank===2&&['Falcon','Vault'].includes(q.m.clip)&&k==='pulse')return
  cancel(q)
  if(q.i===0&&['rush','sweep','smash','fan'].includes(k)){
   q.guard=a.hit+7;q.next=q.guard;q.dodge=t+50;a.block=true;note(q,'架盾格挡',u+7);return
  }
  if(k==='pulse'){
   q.jump=a.hit+round(dist(a.end,q.p)*20/a.r);q.next=q.jump+7;q.dodge=t+70;note(q,'跃过震波',q.next-t);return
  }
  let goal=sidestep(q,a)
  q.dodge=t+rand(70,103);q.evade={p:q.p,goal,start:t,d:q.i?[0,15,14,13][q.i]:16,until:a.hit+3}
  if(q.i)cast(q,roll[q.i],['','星隙脱身','侧滑避险','换影避险'][q.i])
  else note(q,'撤出落点',u+4)
  q.next=max(q.next,a.hit+3)
 }
 function decide(q){
  let i=q.i,m=q.m,a=foe,d=dist(q.p,B),melee=i===0||i===3
  if(m&&t>=m.end)q.m=null
  if(q.evade&&t>q.evade.until&&t>=q.evade.start+q.evade.d)q.evade=null
  defend(q,a)
  if(q.m||q.evade||q.guard>=t||q.stun>t||q.next>t)return
  let danger=a&&a.hit>=t&&a.kind!=='doom'&&gap(a,q.p)<.66
  let burst=a?.kind==='doom'||t<stagger||a&&t>a.hit
  if(danger&&q.dodge<=t&&a.hit-t<25)return
  let safety=!danger||a?.kind==='pulse'&&i===2
  // Save one burst for the cast that can wipe the group. A low-health team may have to spend it.
  let conserve=i===1&&!ward&&health<hp*.53&&health>hp*.29&&!(cool.doom>t)&&q.life>35
  if(a?.kind==='doom'&&a.hit>t&&q.charge>=100&&i!==1&&teamCd-t<24)teamCd=t
  if(a?.kind==='doom'&&a.hit>t&&a.hit-t<34&&i===1)safety=false
  if(conserve&&q.charge>=100&&q.until<t)note(q,'留招打断',36)
  if(!conserve&&q.charge>=100&&q.ultimate<=t&&teamCd<=t&&d<[4.55,13,13,5.72][i]&&safety&&(!ward||burst)&&(!a||!['jump','rush'].includes(a.kind)||a.hit<t||!melee)){
   cast(q,ult[i],a?.kind==='doom'&&a.hit>t?'集火打断':burst?'抓住硬直':mark>=t?'引爆标记':'能量已满');return
  }
  if(alt>1.6&&melee)return
  if(t>=q.special&&d<[5.23,13,12.8,6.6][i]&&(safety||burst)&&(!a||a.hit<t||!melee||a.kind!=='rush')){
   cast(q,heavy[i],burst?'反击窗口':ward?'集中破盾':'技能追击');return
  }
  if(d>[3.87,12.55,11.9,4.02][i])return
  let moving=i===1&&(d<6.3||focus===i||random()<.46)
  cast(q,moving?'RunCast':basic[i],moving?'移动牵制':mark>=t&&source!==i?'协攻标记':melee?'近身压制':'远程掩护')
 }
 function move(q){
  if(q.stun>t||q.guard>=t)return
  if(q.evade){
   const e=q.evade;q.p=lerp(e.p,e.goal,ease((t-e.start)/e.d));return
  }
  const i=q.i,m=q.m,melee=i===0||i===3
  if(t>=q.rotate){
   q.rotate=t+rand(38,80);q.lane=range(-.48,.48)
   if((i===3||i===2)&&random()<.16)q.side*=-1
  }
  const d=dist(q.p,B),isHunted=q.i===focus&&!foe
  let az=q.side*[.61,.83,.96,1.05][i]+q.lane
  let ideal=[3.24,7.85,7.61,3.34][i]+(!melee&&isHunted?1.5:0)
  if(i===3)az+=clamp(face,-.62,.62)*.57
  // Rotate toward the free lane instead of stacking against the edge.
  let flank=clamp((B[1]-.55)/3.1)
  az+=q.side*flank*(melee?.39:1.12)
  if(Math.abs(B[0])>3.2&&q.side*B[0]>0&&!melee)az=q.side*(2.39+q.lane*.48)
  if(melee&&Math.abs(B[0])>3.44)az-=Math.sign(B[0])*.42
  let dest=bound(add(B,unit(az),ideal))
  if(melee&&d>4.4)dest=lerp(dest,B,.34)
  if(!melee&&d<4.75)dest=bound(add(q.p,unit(angle(B,q.p)),4))
  let rate=m?m.clip==='RunCast'?.149:m.clip==='Vault'?.123:m.rank===3?.008:melee?.048:0:[.183,.153,.18,.226][i]
  if(foe&&foe.hit>t&&foe.kind!=='doom'&&gap(foe,q.p)>.49&&gap(foe,dest)<0&&!m)rate=0
  let p=step(q.p,dest,rate)
  for(let o of alive())if(o!==q&&dist(p,o.p)<1.98)p=add(p,unit(angle(o.p,p)),min(.093,(1.98-dist(p,o.p))*.3))
  if(dist(p,B)<2.68&&alt<1)p=add(p,unit(angle(B,p)),min(.26,2.68-dist(p,B)))
  q.p=bound(p)
 }
 function resolve(){
  let a=foe
  if(a)for(let q of alive()){
   let k=a.kind,u=t-a.hit,p=q.p
   if(a.touched.includes(q.i))continue
   let hit=u===0&&gap(a,p)<=0
   if(k==='rush')hit=u>=-18&&u<=0&&dist(p,B)<a.r
   if(k==='pulse')hit=u>=0&&u<=20&&Math.abs(dist(p,B)-u*a.r/20)<.39
   if(k==='fan')hit=u>=-11&&u<=0&&a.rays.some(v=>dist(add(B,v,.82*(12+u)),p)<a.r)
   if(!hit)continue
   a.touched.push(q.i)
   let guard=q.guard>=t,air=Math.abs(t-q.jump)<7&&q.jump>=0
   let m=q.m,x=m?(t-m.start)/m.d:0
   if(['Falcon','Vault','Rift','Tempest'].includes(m?.clip)&&x>.26&&x<.59)air=true
   let loss=guard?4:k==='pulse'&&air?0:round(a.loss*(q.i===0?.79:1)*(m?.rank===3?.68:1))
   q.life=max(0,q.life-loss);q.charge=min(100,q.charge+loss*.66+(guard?12:0))
   enemy.push({start:a.start,t,i:q.i,loss,kind:k,air,guard})
   if(!q.life){cancel(q);q.down=t;note(q,'倒地',3000)}
   else if(loss&&!guard&&m?.rank!==3){cancel(q);q.stun=t+7;note(q,'受击',9)}
  }
  for(let q of alive()){
   let m=q.m;if(!m||health===0)continue
   m.hits.forEach(([f,power],j)=>{
    if(t!==m.start+round(f*m.d/m.n))return
    let i=q.i,d=dist(q.p,B)
    if(d>(m.rank===3?16:m.rank===2?13:[4.95,16,16,5.14][i])||alt>1.9&&m.rank===1&&(i===0||i===3)){misses.push({t,i});return}
    const combo=mark>=t&&i!==source
    if(combo)mark=-1
    else if(i===1||i===2){mark=t+28;source=i}
    power=round(power*(combo?1.18:1)*(t<stagger?1.14:1))
    q.threat+=power/385;q.charge=min(100,q.charge+(m.rank===3?0:3.4+power/535)+(combo?4:0))
    let take=min(power,ward);ward-=take;health=max(0,health+take-power)
    let e={t,i,clip:m.clip,rank:m.rank,power,j,combo,dist:d,break:!ward&&take>0,kill:!health}
    events.push(e)
    if(a?.kind==='doom'&&a.hit>t){a.resolve+=power;if(a.resolve>=35000){a.interrupt=t;stagger=t+41;a.recover=t+1;ready=stagger+9;e.interrupt=true}}
    if(e.break){stagger=t+35;ready=max(ready,stagger+6);if(a&&a.hit>t&&alt<.01){a.interrupt=t;a.recover=t+1}}
   })
  }
 }
 for(;t<2200;t++){
  if(finish<0){
   boss()
   for(let q of alive()){q.threat*=.986;q.charge=min(100,q.charge+.094);decide(q);move(q)}
   resolve()
   if(health===0||!alive().length||t>=2099){
    finish=t;result=!health?'win':!alive().length?'loss':'timeout'
    if(foe)foe.recover=t+1
    if(foe&&foe.hit>t)foe.interrupt=t
   }
  }else{
   alt*=.83
   if(t>=finish+19)for(let q of alive()){
    if(q.m)cancel(q)
    if(result==='win')q.p=step(q.p,[[ -1.87,4],[-5.63,5.57],[5.63,5.57],[1.87,4]][q.i],.225)
   }
  }
  history.push({B,face,alt,focus,intent,ward,health,stagger,party:P.map(q=>q.life),energy:P.map(q=>q.charge),pos:P.map(q=>q.p),guard:P[0].guard>=t,jumps:P.map(q=>q.jump),why:P.map(q=>t<q.until?q.reason:q.m&&q.m.end>t?q.m.title:focus===q.i?'遭到锁定':'调整站位')})
  if(finish>=0&&t>=finish+99)break
 }
 return {history,danger,moves,enemy,events,misses,decisions,finish,result,N:history.length,seed,down:P.map(q=>q.down??Infinity)}
}
