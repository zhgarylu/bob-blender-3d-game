const fs=require('fs'),{chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']}))
;(async()=>{
 const seed=process.env.MATCH||"12",mode=process.argv[2]||'test',full=['film','poster'].includes(mode),w=full?1920:mode==='grid'?544:960
 const browser=await chromium.launch({channel:'chrome',headless:true,timeout:90000,args:['--enable-unsafe-swiftshader','--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-watchdog','--disable-background-networking']})
 try{
 const p=await browser.newPage({viewport:{width:w,height:w*9/16}})
 p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,390))})
 await p.goto('file://'+process.cwd()+'/deliver/Moonfall.html?seed='+seed,{waitUntil:'commit'})
 await p.waitForFunction(()=>window.ready,null,{timeout:45000})
 const rep=await p.evaluate(()=>window.report)
 console.log('ready',rep.events.length,rep.finish.health,rep.finish.party)
 fs.writeFileSync('qa/report'+seed+'.json',JSON.stringify(rep,null,2))
 if(mode==="ui"){
  await p.evaluate(()=>{window.__renderAt(22);document.querySelector('#speed').click();document.querySelector('#cam').click()})
  await p.screenshot({path:'qa/player.jpg'})
  await p.click('#cam')
  await p.click('#sound')
  await p.click('#play')
  await p.waitForFunction(()=>document.querySelector('#audio').currentTime>22.15&&Number(document.querySelector('#seek').value)>664,null,{timeout:15000}).catch(()=>console.log("playback delayed"))
  await p.waitForTimeout(500)
  console.log(await p.evaluate(()=>[document.querySelector('#cam').textContent,document.querySelector('#audio').currentTime,document.querySelector('#audio').error?.message,document.querySelector('#audio').readyState,document.querySelector('#audio').paused,document.querySelector('#seek').value,document.querySelector('#speed').textContent]))
  await p.click('#new')
  await p.waitForFunction(seed=>window.ready&&window.report.seed!==+seed,seed)
  let other=await p.evaluate(()=>window.report.seed)
  await p.fill('#seed',seed);await p.click('#same')
  await p.waitForFunction(seed=>window.ready&&window.report.seed===+seed,seed)
  const same=await p.evaluate(()=>window.report)
  require('assert/strict').deepEqual(rep,same);console.log('New seed',other,'reproduced',seed)
  return
 }
 const range=process.argv.slice(3).map(Number)
 const cut=rep.shotsAI.flatMap(s=>[s.a,Math.floor((s.a+s.z)/2),s.z-1,s.z])
 const list=mode==='cut'?cut:mode==='film'?Array.from({length:rep.N},(_,i)=>i):mode==='grid'?Array.from({length:Math.ceil(rep.N/15)},(_,i)=>15*i):range.length?range:Array.from({length:15},(_,i)=>Math.floor(i*(rep.N-1)/14))
 for(let t of list){
  let file=(mode==='film'?'work/frames'+seed+'/':mode==='grid'?'work/grid'+seed+'/':'qa/'+mode+seed+'-')+String(t).padStart(4,'0')+'.jpg'
  if(mode==='film'&&fs.existsSync(file)&&fs.statSync(file).size>12000)continue
  let data=await p.evaluate(([t,q])=>window.__shot(t,q),[t,mode==='poster'?.982:.934])
  if(data.length<12000)throw Error('invalid frame at '+t)
  fs.writeFileSync(file,Buffer.from(data,'base64'))
  if(mode==='film'&&t%60===0)console.log('frames',t,new Date().toISOString())
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
