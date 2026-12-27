const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']})),fs=require('fs')
;(async()=>{
 const mode=process.argv[2]||'test'
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:120000,args:['--enable-unsafe-swiftshader','--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-watchdog']})
 try{
 const p=await browser.newPage({viewport:mode==='test'||mode==='outline'?{width:768,height:432}:{width:1920,height:1080}})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto('file://'+process.cwd()+'/deliver/Qingling.html',{timeout:120000,waitUntil:'commit'})
 await p.waitForFunction(()=>window.ready,null,{timeout:120000})
 console.log('ready')
 await p.evaluate(()=>window.__setClean(true))
 let k=0
 const render=async(file,...pose)=>{
 let jpg=await p.evaluate(args=>window.__capture(...args),pose)
 if(!jpg||jpg.length<10000)throw Error('Empty frame');fs.writeFileSync(file,Buffer.from(jpg,'base64'))
 }
 if(mode==='test'||mode==='poster'){
 for(let [n,...args] of [
 ['portrait',0,4,-.362,.183,6.12,1.314,.215],['back',0,0,2.72,.24,6.3,1.31,.02],
 ['run',1,8,-.89,.22,6.46,1.26,.074],['low',2,9,-1.19,.17,6.19,1.17,0,-1.32],['aim',2,43,-1.3,.109,5.98,1.32,0,-1.38],
 ['launch',3,15,-1.1,.15,6.15,1.37,0,-1.13],['peak',3,35,-.69,.117,6.65,2.924,0,-1.53],['side',3,37,-1.52,.06,6.1,2.85,0,-1.49],
 ['flight',3,45,-.86,.43,10.68,2.39,.181,-.41],['impact',3,58,-1.17,.35,12.61,1.72,.68,1.48],['falcon',3,47,-.47,.611,10.98,2.37,.19,-.093],['prep',3,12,-.61,.18,6.77,1.229,0,-1.13],['land',3,59,-.86,.225,6.7,1.22,0,-2.45],
 ['step',4,11,-.37,.237,7.21,1.26,.742,0]]){
 await render('qa/'+n+'.jpg',...args)
 }
 }else if(mode==='film'||mode==='outline'){
 const dir=mode==='outline'?'work/outline':'work/demo'
 fs.mkdirSync(dir,{recursive:true})
 const frame=async(...params)=>{
  const file=dir+'/'+String(k++).padStart(4,'0')+'.jpg'
  if(mode==='outline'&&k%5!==1)return
  if(process.argv[3]==='barrage'&&params[0]!==2&&fs.existsSync(file))return
  if(process.argv[3]==='falcon'&&params[0]!==3&&fs.existsSync(file))return
  if(process.argv[3]==='resume'&&fs.existsSync(file)&&fs.statSync(file).size>10000)return
  await render(file,...params)
  if(k%30===0)console.log('frames',k)
 }
 const s=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),pi=Math.PI
 for(let f=0;f<36;f++)await frame(0,f,-.62+.62*s(f/38),.15+.054*s(f/36),6.54-.51*s(f/36),1.326,.24)
 for(let f=0;f<48;f++)await frame(1,f,-.11-1.04*s(f/49),.16+.153*s(f/48),6.75+.56*f/48,1.252,.081)
 for(let f=0;f<20;f++)await frame(4,f,-.456+.97*s(f/20),.257,7.41,1.204,.36+.86*s(f/19))
 for(let f=0;f<60;f++){
  let q=f/60,m=s((f-27)/9)*(1-s((f-43)/7))
  await frame(2,f,-1.18+.37*Math.sin(q*pi),.304-.17*m,10.52-3.86*m,1.241,.32,.582-1.99*m)
 }
 for(const slow of [false,true]){
  for(let j=0;j<(slow?168:84);j++){
   let f=j/(slow?2:1),h=s((f-12)/17)*(1-s((f-39)/17)),release=s((f-35)/15),impact=s((f-44)/14),end=s((f-61)/21)
   let yaw=slow?-1.58+.83*s((f-12)/29)+.172*s((f-38)/9)-.66*impact+.718*end:-.65-.436*s(f/34)+.109*release-.248*impact+.67*end
   let el=slow?.114+.512*s((f-32)/15)-.361*impact-.074*end:.22-.13*h+.198*release-.09*end
   let d=(slow?6.71:7.74)+.63*s((f-9)/14)+(slow?4.68:3.41)*release+2.07*impact-6.01*end
   let y=1.308+h*1.49+.304*release+.205*s((f-38)/6)*(1-s((f-47)/6))-.266*end
   let z=-1.032-.636*s((f-16)/18)+1.39*release+1.83*impact-3.81*end
   await frame(3,f,yaw,el,d,y,.11+.72*impact-.62*end,z)
  }
 }
 for(let f=0;f<24;f++)await frame(0,f,-.51+.28*s(f/24),.155,6.62-.439*s(f/24),1.329,.205)
 if(k!==440)throw Error('frame count '+k)
 }else if(mode==='controls'){
 await p.evaluate(()=>{window.__setClean(false);window.__seek(0,0)})
 for(const [w,h,i,f] of [[1280,720,0,0],[1280,720,3,45],[450,780,0,8],[450,780,3,45]]){
  await p.setViewportSize({width:w,height:h})
  await p.evaluate(([i,f])=>window.__seek(i,f/30),[i,f])
  await p.screenshot({path:'qa/view'+w+'-'+i+'.jpg',timeout:30000})
 }
 await p.evaluate(()=>{
  for(const a of document.querySelectorAll('#actions button'))a.click()
  for(const id of ['play','next','speed','audio','top','wire','fx','reset'])document.getElementById(id).click()
  if(!document.querySelector('#wire.active')||document.querySelector('#fx.active')||!document.querySelector('#audio.active')||document.getElementById('speed').textContent!=='0.5×')throw Error('Control check')
 })
 console.log('controls OK')
 }else{throw Error("unsupported mode")}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
