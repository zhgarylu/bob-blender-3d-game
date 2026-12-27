import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import assert from 'node:assert/strict'
const mode=process.argv[2]||'assets'
const remote=process.env.PUBLIC_URL
const dir=process.env.SHOTS||'../output/moonfall-pages/'
mkdirSync(dir,{recursive:true})
const server=createServer((req,res)=>{
 let url=new URL(req.url,'http://localhost/'),file=resolve('docs',url.pathname.slice(1)||'index.html')
 if(!file.startsWith(resolve('docs')+'/'))return res.writeHead(403).end()
 try{const buf=readFileSync(file);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.jpg':'image/jpeg','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream');res.end(buf)}catch{res.writeHead(404).end()}
})
if(!remote)await new Promise(cb=>server.listen(0,'127.0.0.1',cb))
let b
try{
 const origin=remote||'http://127.0.0.1:'+server.address().port+'/'
 b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-networking']})
 const p=await b.newPage({viewport:{width:320,height:320}})
 p.on('pageerror',e=>console.error('ERROR',e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,170))})
 if(mode==='assets'){
  for(let [i,k] of ['ember','aster','gale','moon','raid'].entries()){
   await p.goto(origin+'app/'+k+'.html'+(i===4?'?seed=12':''))
   await p.waitForFunction(()=>window.ready||window.loadFailure,null,{timeout:45000})
   let state=await p.evaluate(()=>window.loadFailure||window.__getTimeline().length);console.log(k,state)
   assert.equal(typeof state,'number')
   if(i!==4){
    let data=await p.evaluate(i=>window.__capture(0,0,[-.28,.17,-.29,-.39][i],.15,[3.15,3.45,3.48,3.37][i],[1.72,1.91,1.84,1.75][i],[0,-.03,0,0][i]),i)
    writeFileSync('docs/images/'+k+'.jpg',Buffer.from(data,'base64'))
   }
  }
 }else{
  await (await import('./interact.mjs')).default(p,origin,dir,mode)
 }
}finally{await b?.close();server.close()}
