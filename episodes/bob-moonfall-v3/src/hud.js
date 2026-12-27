import {ramp,env,pi,tau} from './world.js'
import {heroes,shield,hp,moves,events} from './raid.js'
const inks=['#ffba73','#d9afff','#72ffd1','#ff8890'],gold='#f3d59a',white='#fff7e8'
const labels=[["三连斩",12,41,0],['断岩横扫',41,88,4],['锁魂追撞',91,137,4],['裂地反击',146,185,4],['坠天震击',187,242,4],['赤焰震波',244,281,4],['双月回猎',282,315,3],['陨火点名',315,355,4],['坠星天幕',355,424,1],['怒角冲锋',424,470,4],['霜焰裂界',470,566,0],['六翼飞刃',572,618,4],['万羽天征',619,715,2],['坠天震击',716,771,4],['镜月千杀',772,851,3],['断岩横扫',851,894,4],['星门终焉',894,990,1]]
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
  if(t<1030){
   g.globalAlpha=1-ramp(t,982,1004)
   let sh=g.createLinearGradient(0,0,0,146);sh.addColorStop(0,'#050819ce');sh.addColorStop(1,'#05081900');bar(0,0,1920,150,sh)
   text(60,68,'蚀 日 荒 神',30,white,'left')
   const col=ward?'#86ddff':'#fa6b55',ratio=ward?ward/shield:health/hp
   text(269,67,ward?'护 盾':t<424?'破 甲':'狂 暴',22,col,'left',550)
   text(508,68,Math.ceil(100*ratio)+'%',22,white,'right',520)
   bar(60,88,448,9,'#12121e');bar(60,88,448*ratio,9,col);bar(60,88,448*ratio,2,white+'83')
   for(let x of [49,519])diamond(x,92,9,gold)
   if(t>=896&&t<978){
    text(60,141,'日蚀灭界   ·   蓄力',23,'#ffae91','left')
    bar(60,155,448*(t-896)/89,5,'#fb6e59')
   }
   let info=labels.find(a=>t>=a[1]&&t<a[2])
   if(info){
    let [label,start,end,i]=info
    const warn=i===4,col=warn?'#ff927b':inks[i]
    g.globalAlpha=env(t,start,start+7,end-7,end)
    let x=warn?78:189
    let fill=g.createLinearGradient(0,0,580,0);fill.addColorStop(0,'#090b1ec8');fill.addColorStop(1,'#090b1e00')
    bar(0,882,575,135,fill)
    if(!warn){
     g.save();g.beginPath();g.arc(114,949,49,0,tau);g.clip();bar(62,897,104,104,'#242437');g.drawImage(portraits[i],62,897,104,104);g.restore()
     g.beginPath();g.arc(114,949,50,0,tau);g.strokeStyle=col;g.lineWidth=2;g.stroke()
    }
    text(x,931,warn?'荒神反击':heroes[i]+(start>=470?'   /   奥义':''),24,col,'left',550)
    text(x,987,label,44,white,'left',650,'Songti SC')
   }
   g.globalAlpha=1
  }else{
   g.globalAlpha=ramp(t,1030,1043);text(960,138,'讨 伐 成 功',60,white,'center',700,'Songti SC')
   for(let x of [672,1119])bar(x,118,129,2,gold)
   g.globalAlpha=1
  }
 }
}
