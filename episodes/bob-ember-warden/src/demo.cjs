const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']})),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-watchdog']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:960}})
 p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto('file://'+process.cwd()+'/deliver/Emberhorn.html',{timeout:150000,waitUntil:'commit'})
 await p.waitForFunction(()=>window.ready,null,{timeout:150000})
 await p.evaluate(()=>window.__setClean(true));fs.mkdirSync('work/demo',{recursive:true})
 let k=0
 const render=async(...pose)=>{
 let file='work/demo/'+String(k++).padStart(4,'0')+'.jpg'
 if(!fs.existsSync(file)){
 const jpg=await p.evaluate(args=>window.__capture(...args),pose)
 if(jpg.length<10000)throw Error('Empty frame');fs.writeFileSync(file,Buffer.from(jpg,'base64'))
 }
 if(k%60===0)console.log(k)
 }
 for(let i=0;i<68;i++)await render(0,i,-.56+.68*i/68,.16+.04*i/68,5.89+.25*i/68,1.18,.11)
 for(let i=0;i<48;i++)await render(1,i%24,.80-i*.013,.23,6.38,1.135,.13)
 for(let i=0;i<84;i++)await render(2,i,.39+.19*Math.sin(i*.048),.23,7.51,1.21,.05)
 for(let i=0;i<78;i++)await render(3,i,-.15-.54*Math.sin(i*.041),.21+.12*Math.sin(i*.041),8.05,1.31+.31*Math.max(0,Math.sin((i-16)*Math.PI/36)),.04)
 for(let i=0;i<39;i++)await render(0,i,-.15-.41*i/39,.21-.05*i/39,8.05-(8.05-5.89)*Math.sin(i/39*Math.PI/2),1.31-.13*i/39,.04+.07*i/39)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
