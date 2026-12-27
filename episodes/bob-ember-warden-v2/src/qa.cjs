const {chromium}=require(require.resolve('playwright-core',{paths:[__dirname,__dirname+'/../../..']}))
;(async()=>{
const browser=await chromium.launch({channel:"chrome",headless:true,timeout:150000,args:['--use-angle=metal','--ignore-gpu-blocklist','--disable-gpu-watchdog','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,260))})
 await p.goto('file://'+process.cwd()+'/deliver/Emberhorn.html',{timeout:150000,waitUntil:'commit'})
 await p.waitForFunction(()=>window.ready,null,{timeout:150000})
 const shot=async(n,i,f,v=0,clean=true)=>{await p.evaluate(([i,f,v,clean])=>{window.__setClean(clean);window.__view(v);window.__seek(i,f/30)},[i,f,v,clean]);await p.screenshot({timeout:150000,path:'qa/'+n+'.png'})}
 await shot('hero',0,0,0,false)
 await shot('charge',3,54);await shot('spin',3,36);await shot('strike',3,69);await shot('combo',2,25)
 if(process.argv[2]=='quick')return
 await p.setViewportSize({width:450,height:780});await shot('phone',0,1,0,false)
 await p.setViewportSize({width:760,height:610})
 for(const [i,ff] of [[0,[3,48,76]],[1,[0,4,7,11,14,20]],[2,[14,24,31,46,67,81,85,111]],[3,[19,31,37,54,63,67,71,98]]])for(let f of ff)await shot('c'+i+'_'+String(f).padStart(2,'0'),i,f)
 await shot('side',0,0,1);await shot('top',0,0,2)
 await p.evaluate(()=>window.__setClean(false));await p.getByText("三连斩").click();await p.locator('#play').click();await p.locator('#next').click();await p.locator('#speed').click();await p.locator('#top').click();await p.locator('#wire').click()
 console.log(await p.evaluate(()=>[document.querySelector('output').value,document.getElementById('speed').textContent,document.getElementById('wire').className]))
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
