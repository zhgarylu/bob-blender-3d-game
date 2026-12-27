const esbuild=require(require.resolve('esbuild',{paths:[__dirname,__dirname+'/../../..']}))
esbuild.buildSync({entryPoints:['src/export.js'],bundle:true,platform:'node',format:'cjs',outfile:'work/export.cjs',nodePaths:[require('path').resolve('../../node_modules')]})
require('../work/export.cjs')
