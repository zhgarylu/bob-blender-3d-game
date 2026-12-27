const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']})),fs=require('fs')
;(async()=>{
 const mode=process.argv[2]||'test'
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:120000,args:['--enable-unsafe-swiftshader','--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-watchdog']})
 try{
 const p=await browser.newPage({viewport:mode==='test'?{width:768,height:432}:{width:1920,height:1080}})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto('file://'+process.cwd()+'/deliver/Asteria.html',{timeout:120000,waitUntil:'commit'})
 await p.waitForFunction(()=>window.ready,null,{timeout:120000})
 console.log('ready')
 await p.evaluate(()=>window.__setClean(true))
 let k=0
 const render=async(file,...pose)=>{
 let jpg=await p.evaluate(args=>window.__capture(...args),pose)
 if(!jpg||jpg.length<10000)throw Error('Empty frame');fs.writeFileSync(file,Buffer.from(jpg,'base64'))
 }
 if(mode==='test'||mode==='poster'){
 for(let [n,...args] of [['portrait',0,3,-.176,.178,6.12,1.397,-.21],['back',0,28,2.68,.215,6.25,1.39,0],['walk',1,6,1,.23,6.5,1.38,0],['tri',2,57,1.11,.32,7.65,1.28,0],['nova',3,51,1.188,.302,11.97,2.012,0],['meteor',3,73,1.12,.32,10.3,1.87,0],['crash',3,83,1.17,.361,11.26,1.49,0],['blink',4,13,1.22,.28,7.53,1.24,0]]){
 await render('qa/'+n+'.jpg',...args)
 }
 }else if(mode==='film'){
 const dir='work/demo'
 fs.mkdirSync(dir,{recursive:true})
 const frame=async(...params)=>{
  const file=dir+'/'+String(k++).padStart(4,'0')+'.jpg'
  if(process.argv[3]==='blink'&&params[0]!==4&&fs.existsSync(file))return
  if(process.argv[3]==='resume'&&fs.existsSync(file)&&fs.statSync(file).size>10000)return
  await render(file,...params)
  if(k%30===0)console.log('frames',k)
 }
 const s=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),pi=Math.PI
 for(let f=0;f<42;f++)await frame(0,f,-.45+.66*s(f/46),.135+.071*s(f/42),6.62-.54*s(f/42),1.387,-.19)
 for(let f=0;f<24;f++)await frame(1,f,.26+.64*s(f/28),.227,6.68+.49*f/24,1.356,-.18)
 for(let f=0;f<72;f++){
  let q=f/72
  await frame(2,f,.962+.31*s(q),.276+.096*Math.sin(q*pi),8.29+.42*Math.sin(q*pi),1.268,0,-.193+.346*s(q))
 }
 for(let f=0;f<22;f++)await frame(4,f,1.238-.558*s(f/22),.284,7.39,1.329,-.136,-.41+.84*s((f-4)/14))
 for(let f=0;f<72;f++)await frame(5,f,1.51-.714*s(f/77),.463-.217*s(f/72),8.61+.422*Math.cos(f*.116),1.24,0,-.26)
 for(let f=0;f<108;f++){
  let q=s((f-10)/36),hit=s((f-61)/18),end=s((f-89)/19),early=s(f/18)
  await frame(3,f,.501+.687*s(f/51)+.165*s((f-53)/28)-.211*end,.174+.13*q+.082*hit-.11*end,6.72+5.31*q-.46*hit-2.15*end,1.357+.682*q-.48*hit-.22*end,-.18+.18*early,-1.62+1.62*early-.78*end)
 }
 for(let f=0;f<24;f++)await frame(0,f,.25-.26*s(f/24),.16,6.63-.48*s(f/24),1.393,-.204)
 if(k!==364)throw Error('frame count '+k)
 }else if(mode==='controls'){
 await p.evaluate(()=>{window.__setClean(false);window.__seek(0,0)})
 for(const [w,h,i,f] of [[1280,720,0,0],[1280,720,3,51],[450,780,0,8],[450,780,3,51]]){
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
