const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']})),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:150000,args:['--enable-unsafe-swiftshader','--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-watchdog']})
 try{
 const p=await browser.newPage({viewport:{width:1152,height:864}})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto('file://'+process.cwd()+'/deliver/Emberhorn.html',{timeout:240000,waitUntil:'commit'})
 await p.waitForFunction(()=>window.ready,null,{timeout:240000})
 console.log("Ready",await p.evaluate(()=>{let g=document.querySelector('canvas').getContext('webgl2');let ext=g.getExtension('WEBGL_debug_renderer_info');return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2'}))
 await p.evaluate(()=>window.__setClean(true));fs.mkdirSync('work/demo',{recursive:true})
 let k=0
 const render=async(...pose)=>{
 let file='work/demo/'+String(k++).padStart(4,'0')+'.jpg'
 if(!fs.existsSync(file)){
 let jpg=await p.evaluate(args=>window.__capture(...args),pose)
 if(!jpg){await p.waitForFunction(()=>window.ready,null,{timeout:50000});jpg=await p.evaluate(args=>window.__capture(...args),pose)}
 if(jpg.length<10000)throw Error('Empty frame');fs.writeFileSync(file,Buffer.from(jpg,'base64'))
 }
 if(k%60===0)console.log(k)
 }

 for(let [n,i,f] of [['new-hero',0,0],['sweep',2,25],['spin',3,35],['load',3,54],['smash',3,68]]){
 const raw=await p.evaluate(a=>window.__capture(...a),[i,f,-.37,.24,i===3?9:i===2?7.7:6.12,i===3?1.72:1.21,.04])
 if(raw)fs.writeFileSync('qa/'+n+'.jpg',Buffer.from(raw,'base64'))
 }
 for(let i=0;i<36;i++)await render(0,i,-.59+.32*i/36,.22,5.98+.34*i/36,1.18,.05)
 for(let i=0;i<117;i++){
  let a=i<34?-.49+.017*i:.088+.52*Math.sin((i-34)/83*2.21)
  let z=7.41+.29*Math.sin(i*.048)+.41*Math.sin(Math.PI*i/117)
  await render(2,i,a,.249+.055*Math.sin(i*.059),z,1.225,.015)
 }
 for(let i=0;i<108;i++){
  let k=Math.max(0,1-((i-45)/22)**2)
  let a=-.59+.79*Math.sin(i*.028)
  await render(3,i,a,.24+.125*Math.sin(i*.052),7.96+1.14*k,1.26+.826*k,.016)
 }
 for(let i=0;i<21;i++)await render(0,i,-.28-.31*i/21,.22,7.66-1.68*Math.sin(i/21*Math.PI/2),1.21-.03*i/21,.05)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
