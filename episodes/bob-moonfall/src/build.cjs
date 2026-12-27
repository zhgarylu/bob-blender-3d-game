const fs=require('fs'),dir=__dirname+'/../../..',esbuild=require(require.resolve('esbuild',{paths:[__dirname,dir]}))
const js=esbuild.buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,nodePaths:[dir+'/node_modules']}).outputFiles[0].text
const b=f=>fs.readFileSync(f).toString('base64')
fs.writeFileSync('deliver/Moonfall.html',fs.readFileSync('src/page.html','utf8').replace('<html','<!--\n'+fs.readFileSync('deliver/Three-LICENSE.txt')+'\n-->\n<html').replace('MODELS',JSON.stringify(['Emberhorn','Asteria','Qingling','Shiyue'].map(n=>b('assets/'+n+'.glb')))).replace('RUMBLE',b('work/mix.m4a')).replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script')))
