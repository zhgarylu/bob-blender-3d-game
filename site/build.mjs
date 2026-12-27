// Keep the offline players unchanged. Only the web build gets an embedded interface and shared assets.
import {build} from 'esbuild'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'

const base='episodes/bob-moonfall-v4',out='docs/app'
const roles=['ember-warden-v2','astral-mage','gale-archer','eclipse','moonfall-v4']
const ids=['ember','aster','gale','moon','raid'],models=['Emberhorn','Asteria','Qingling','Shiyue']
fs.mkdirSync(out,{recursive:true})
const html=[],meta=[]
for(let i=0;i<5;i++){
 const src='episodes/bob-'+roles[i]+'/src',raid=i===4
 const template=fs.readFileSync(src+'/page.html','utf8')
 html.push(template.slice(0,template.indexOf('<script>')).replace('</style>',`
 .ui,footer,#load{display:none!important}html,body{background:#080e17!important;overflow:hidden;margin:0}
 canvas{touch-action:none}#arena{width:min(100vw,177.77778dvh)}
 </style>`))
 if(!raid){
  const wav=Array.from({length:[3,5,4,4][i]},(_,j)=>fs.readFileSync(base+'/assets/sfx/'+i+'-sfx'+(j+1)+'.wav'))
  const glb=fs.readFileSync(base+'/assets/'+models[i]+'.glb')
  if(!glb.equals(fs.readFileSync(src+'/../deliver/'+models[i]+'.glb')))throw Error('Different model: '+ids[i])
  const data=gzipSync(Buffer.concat([glb,...wav]),{level:9})
  let name=ids[i]+'-'+createHash('sha256').update(data).digest('hex').slice(0,8)+'.bin'
  fs.writeFileSync(out+'/'+name,data)
  meta.push({name,lengths:[glb,...wav].map(p=>p.length)})
 }
}
const result=await build({entryPoints:Object.fromEntries(roles.map((name,i)=>[ids[i],'episodes/bob-'+name+'/src/'+(i===4?'main':'view')+'.js'])),format:'esm',outdir:out,bundle:true,splitting:true,metafile:true,entryNames:'[name]-[hash]',minify:true,target:'es2022',plugins:[{
 name:'web',setup(b){b.onLoad({filter:/\/src\/(view|main)\.js$/},({path})=>{
  let s=fs.readFileSync(path,'utf8')
  function sub(old,value){if(!s.includes(old))throw Error('Player interface changed: '+old);s=s.replace(old,value)}
  if(path.endsWith('view.js')){
   sub('Uint8Array.from(atob(asset),s=>s.charCodeAt(0))','window.pack[0][0]')
   sub('tracks.map(d=>','window.pack[0].slice(1).map(d=>')
   sub('"data:audio/wav;base64,"+d','URL.createObjectURL(new Blob([d],{type:"audio/wav"}))')
   sub('Math.min(devicePixelRatio,2)','Math.min(devicePixelRatio,1.55,1920/innerWidth)')
   sub('camera.aspect=innerWidth/innerHeight;',`camera.aspect=innerWidth/innerHeight;
    const inset=innerWidth>760&&innerWidth/innerHeight>1.12?-.075:0;
    camera.setViewOffset(innerWidth,innerHeight,innerWidth*inset,0,innerWidth,innerHeight);`)
   sub('camera.zoom=1+z','camera.zoom=(idx<2?1.045:1)+z')

  }else{
   sub('window.report={seed,','window.battleState=state;window.report={seed,')
   const l=s.indexOf('const clips='),r=s.indexOf('music.src=',l)
   if(l<0||r<0)throw Error('Audio hook')
   s=s.slice(0,l)+`const files=window.pack.map(p=>p[0]),clips=Object.fromEntries(window.pack.flatMap((p,i)=>p.slice(1).map((b,j)=>[i+'-sfx'+(j+1),new Int16Array(b.buffer,44)])))\n`+s.slice(r)
   sub('Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer','src.buffer')
   sub('Math.min(1920,Math.round','Math.min(1680,Math.round')
  }
  return {contents:s,loader:'js'}
 })}}
]})
for(let i=0;i<5;i++){
 let entry=Object.keys(result.metafile.outputs).find(p=>p.startsWith(out+'/'+ids[i]+'-')&&p.endsWith('.js'))
 let code=`
  try{
   if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL2')
   const all=${JSON.stringify(meta)}
   async function getPack({name,lengths}){
     const req=await fetch(name)
     if(!req.ok)throw Error(req.status)
     const data=new Uint8Array(await new Response(req.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
     let offset=0
     return lengths.map(n=>data.slice(offset,offset+=n))
   }
   window.pack=await Promise.all(${i===4?'all':'[all['+i+']] '}.map(getPack))
   await import('./${entry.split('/').at(-1)}')
  }catch(e){window.loadFailure=String(e);console.error(e)}
 `
 fs.writeFileSync(out+'/'+ids[i]+'.html',html[i]+'<script type="module">'+code+'</script></html>')
}
const keep=new Set([...Object.keys(result.metafile.outputs),...meta.map(m=>out+'/'+m.name)])
for(let f of fs.readdirSync(out))if(/\.(js|bin)$/.test(f)&&!keep.has(out+'/'+f))fs.unlinkSync(out+'/'+f)
fs.copyFileSync(base+'/deliver/Three-LICENSE.txt',out+'/Three-LICENSE.txt')
fs.writeFileSync('docs/.nojekyll','')
