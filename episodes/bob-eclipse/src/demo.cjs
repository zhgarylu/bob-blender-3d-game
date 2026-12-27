const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']})),fs=require('fs')
;(async()=>{
 const mode=process.argv[2]||'test'
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:120000,args:['--enable-unsafe-swiftshader','--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-watchdog']})
 try{
 const p=await browser.newPage({viewport:mode==='test'||mode==='outline'?{width:768,height:432}:{width:1920,height:1080}})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto('file://'+process.cwd()+'/deliver/Shiyue.html',{timeout:120000,waitUntil:'commit'})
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
 ['portrait',0,4,-.351,.158,5.95,1.289,0],['back',0,0,2.72,.24,6.3,1.31,.02],
 ['run',1,8,-.89,.22,6.46,1.26,.074],['low',2,17,-.46,.24,6.32,1.17,0,-.99],['aim',2,34,-.929,.42,7.77,1.21,-.18,-.012],
 ['launch',3,13,-.19,.38,7.33,1.3,0,-1.41],['peak',3,35,-.19,.81,11.15,1.07,.21,.24],
 ['flight',3,44,-.24,.611,10.12,1.24,.48,.867],['impact',3,68,-.127,.184,7.96,1.221,.93,-.11],['cross',3,69,.042,.128,7.87,1.248,.93,-.174],['catch',3,53,-.492,.271,6.49,1.23,.95,-.26],
 ['left',3,53,.59,.16,5.79,1.24,.93,-.39],['right',3,59,-.655,.19,5.79,1.24,.93,-.39],
 ['step',4,11,-.37,.237,7.21,1.26,.742,0]]){
 await render('qa/'+n+'.jpg',...args)
 }
 }else if(mode==='film'||mode==='outline'){
 const dir=mode==='outline'?'work/outline':'work/demo'
 fs.mkdirSync(dir,{recursive:true})
 const frame=async(...params)=>{
  const file=dir+'/'+String(k++).padStart(4,'0')+'.jpg'
  if(mode==='outline'&&k%5!==1)return
  if(process.argv[3]==='tricut'&&params[0]!==2&&fs.existsSync(file))return
  if(process.argv[3]==='hunt'&&params[0]!==3&&fs.existsSync(file))return
  if(process.argv[3]==='resume'&&fs.existsSync(file)&&fs.statSync(file).size>10000)return
  await render(file,...params)
  if(k%30===0)console.log('frames',k)
 }
 const s=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),pi=Math.PI
 for(let f=0;f<36;f++)await frame(0,f,-.63+.76*s(f/37),.14+.072*s(f/36),6.3-.42*s(f/36),1.292,0)
 for(let f=0;f<48;f++)await frame(1,f,-.24-1.28*s(f/48),.16+.16*s(f/48),6.44+.47*f/48,1.253,0)
 for(let f=0;f<18;f++)await frame(4,f,-.45+.96*s(f/18),.203,7.18,1.183,.36+.88*s(f/17))
 for(let f=0;f<54;f++){
  let u=s((f-22)/10)*(1-s((f-35)/11))
  await frame(2,f,-.51+.61*s(f/19)-.83*s((f-20)/21),.24+.28*u,6.67+1.29*u,1.205,-.19*u,-.944+.76*u)
 }
 for(const slow of [false,true]){
  for(let j=0;j<(slow?180:90);j++){
   let f=j/(slow?2:1),out=s((f-7)/21),back=s((f-41)/13),open=out-back,advance=s((f-25)/15),end=s((f-68)/21)
   let yaw=slow?.93-.86*out-.591*back+.49*s((f-59)/9)+.281*end:-.47+.72*out-.51*back+.17*end
   let el=(slow?.18:.32)+(slow?.91:.47)*open-.052*back
   let d=(slow?6.65:7.14)+(slow?5.58:4.61)*open-.29*back+1.61*s((f-59)/7)*(1-s((f-70)/12))-.56*end
   let z=-1.939+2.41*open+1.47*back
   await frame(3,f,yaw,el,d,1.248-.07*open,.39*advance+.54*back,z)
  }
 }
 for(let f=0;f<24;f++)await frame(0,f,.25-.38*s(f/24),.155,6.33-.439*s(f/24),1.29,0)
 if(k!==450)throw Error('frame count '+k)
 }else if(mode==='clean'){
  await p.evaluate(()=>document.getElementById('fx').click())
  const dir='work/clean'
  fs.mkdirSync(dir,{recursive:true})
  const s=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
  for(let k=0;k<180;k++){
   let f=k*.5,u=s((f-25)/16)
   let x=.93*u,z=-1.861+1.425*u
   await render(dir+'/'+String(k).padStart(4,'0')+'.jpg',3,f,.552-.992*s((f-5)/42)+.781*s((f-61)/26),.165,5.99,1.214,x,z)
  }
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
