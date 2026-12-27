import {ramp,env,pi,tau} from './world.js'
import {heroes,shield,hp,moves,events} from './raid.js'
const inks=['#ffba73','#d9afff','#72ffd1','#ff8890'],gold='#f3d59a',white='#fff7e8'
import {game,seed} from './routes.js'
import {finish,result} from './raid.js'
export function hud(c,portraits){
 const g=c.getContext('2d')
 function text(x,y,v,size,col=white,align='center',bold=600,font='system-ui'){
  g.textAlign=align;g.fillStyle=col;g.font=bold+' '+size+'px '+font+', "PingFang SC", sans-serif'
  g.shadowColor='#08081d';g.shadowBlur=6;g.shadowOffsetY=2;g.fillText(v,x,y);g.shadowBlur=g.shadowOffsetY=0
 }
 function bar(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function diamond(x,y,r,col){g.save();g.translate(x,y);g.rotate(pi/4);bar(-r/2,-r/2,r,r,col);g.restore()}
 return (b,states,camera)=>{
  const {t,ward,health}=b
  g.setTransform(c.width/1920,0,0,c.height/1080,0,0);g.clearRect(0,0,1920,1080)
  let v=g.createRadialGradient(960,525,403,960,525,1140);v.addColorStop(0,'#06071c00');v.addColorStop(1,'#020212aa');bar(0,0,1920,1080,v)
  if(t<finish+47){
   g.globalAlpha=1-ramp(t,finish+20,finish+44)
   let sh=g.createLinearGradient(0,0,0,184);sh.addColorStop(0,'#050819ee');sh.addColorStop(1,'#05081900');bar(0,0,1920,184,sh)
   text(56,60,'蚀 日 荒 神',30,white,'left')
   const col=ward?'#86ddff':'#fa6b55',ratio=ward?ward/shield:health/hp
   text(266,60,ward?'护盾':t<b.stagger?'硬直':'狂暴',22,col,'left')
   text(497,60,Math.ceil(100*ratio)+'%',23,white,'right')
   bar(56,80,440,9,'#12121e');bar(56,80,440*ratio,9,col);bar(56,80,440*ratio,2,white+'83')
   for(let x of [45,507])diamond(x,84,9,gold)
   let a=b.attack,id=b.focus
   let action=a?.kind==='doom'?'全场锁定':a?.kind==='mark'?'全队散开':heroes[id]
   let title=a?.kind==='doom'&&t>=a.hit?'日蚀灭界   ·   释放':t<b.stagger?'硬直  ·  集火窗口':a?(a.name+'   ›   '+action):b.intent+'   ›   '+heroes[id]
   text(56,129,title,26,t<b.stagger?gold:a?'#ffac94':'#dadcf5','left',570)
   if(a&&t<a.hit)bar(56,144,440*(t-a.start)/(a.hit-a.start),4,'#ff8668')
   if(a?.kind==='doom'&&t<a.hit){
    let total=events.filter(e=>e.t>=a.start&&e.t<=t&&e.t<a.hit).reduce((n,e)=>n+e.power,0)
    text(56,183,'打断进度   '+Math.min(100,Math.floor(total/350))+'%',22,gold,'left')
   }
   text(960,55,'AI   /   '+String(seed).padStart(4,'0'),22,'#e1d4bc','center',550)
   for(let i=0;i<4;i++){
    let x=1204+i*172,h=b.party[i],k=b.energy[i],color=inks[i]
    let focus=id===i&&t>=b.stagger&&h
    g.save();g.beginPath();g.arc(x+24,59,26,0,tau);g.clip();bar(x-3,32,54,54,'#2b2843');g.drawImage(portraits[i],x-3,32,54,54);g.restore()
    g.beginPath();g.arc(x+24,59,27,0,tau);g.strokeStyle=focus?'#ff6647':color+'bc';g.lineWidth=focus?4:1.5;g.stroke()
    let left=x+62
    text(left,51,heroes[i],21,color,'left')
    bar(left,62,82,6,'#101024');bar(left,62,82*h/100,6,h<28?'#ff604c':'#84e1c0')
    bar(left,74,82,4,'#23253b');bar(left,74,.82*k,4,k>=100?'#fff2ac':'#dcaf62')
    text(x+70,120,b.why[i],21,h?white:'#c28270','center',520)
   }
   let m=moves.find(m=>m.rank===3&&t>=m.start&&t<m.end) || moves.find(m=>m.rank===2&&t>=m.start&&t<m.end)
   let react=game.decisions.findLast(e=>e.t<=t&&t<e.t+29&&/格挡|脱身|避险|震波|落点/.test(e.why))
   if(react&&m?.rank!==3)m={i:react.i,title:react.why,start:react.t,end:react.t+29,rank:1}
   let stop=b.active.find(e=>e.interrupt||e.break)
   if(stop)m={i:stop.i,title:stop.interrupt?'打断灭界':'击碎护盾',start:stop.t,end:stop.t+27,rank:1}
   if(m&&t<finish+10){
    let {i,start,end}=m,col=inks[i]
    g.globalAlpha=env(t,start,start+4,end-5,end)
    let fill=g.createLinearGradient(0,0,535,0);fill.addColorStop(0,'#080819c8');fill.addColorStop(1,'#08081900')
    bar(0,882,535,140,fill);bar(54,910,4,81,col)
    text(83,933,heroes[i]+(m.rank===3?'   /   奥义':''),25,col,'left')
    text(83,989,m.title,43,white,'left',650,'Songti SC')
   }
   g.globalAlpha=1
  }else{
   g.globalAlpha=ramp(t,finish+55,finish+67)
   text(960,134,result==='win'?'讨 伐 成 功':result==='loss'?'小 队 覆 灭':'战 斗 超 时',58,white,'center',700,'Songti SC')
   for(let x of [672,1119])bar(x,114,129,2,gold)
   text(960,190,'战局  '+seed+'     /     '+(finish/30).toFixed(1)+' 秒     /     '+events.filter(e=>e.combo).length+' 次配合',24,gold)
   g.globalAlpha=1
  }
 }
}
