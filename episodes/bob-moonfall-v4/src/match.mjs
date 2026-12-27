import {battle} from './brain.mjs'
import {mix} from './mix.mjs'
import fs from 'node:fs'
let seed=Number(process.env.MATCH||12),g=battle(seed)
let clips=Object.fromEntries(fs.readdirSync('assets/sfx').filter(n=>n.endsWith('.wav')).map(n=>[n.slice(0,-4),new Int16Array(Uint8Array.from(fs.readFileSync('assets/sfx/'+n).subarray(44)).buffer)]))
fs.writeFileSync('work/'+seed+'.wav',mix(g,clips))
let {history,...report}=g
fs.writeFileSync('qa/match'+seed+'.json',JSON.stringify({...report,last:history.at(-1)},null,2))
