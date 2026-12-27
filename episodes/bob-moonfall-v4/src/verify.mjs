import assert from 'node:assert/strict'
import fs from 'node:fs'
import {battle} from './brain.mjs'
const count=256,stats={win:0,loss:0,timeout:0,length:[Infinity,0],skills:{},orders:{},firstTarget:[0,0,0,0],deathless:0,doomBreak:0,newRoutes:0}
for(let i=1;i<=count;i++){
 const g=battle(i),a=g.history.at(-1)
 stats[g.result]++
 stats.length=[Math.min(stats.length[0],g.finish),Math.max(stats.length[1],g.finish)]
 if(a.party.every(Boolean))stats.deathless++
 stats.firstTarget[g.danger[0].target]++
 if(g.events.some(e=>e.interrupt))stats.doomBreak++
 for(let d of g.danger){
  assert(g.history[d.start-1].party[d.target]>0)
  stats.skills[d.kind]=(stats.skills[d.kind]||0)+1
 }
 let order=g.moves.filter(m=>m.rank===3).map(m=>m.i).join('-')
 stats.orders[order]=(stats.orders[order]||0)+1
 for(let j=0;j<4;j++){
  let prev=0
  for(let m of g.moves.filter(m=>m.i===j)){
   assert(m.start>=prev&&m.end>=m.start&&m.start<g.down[j])
   prev=m.end
  }
 }
 for(let [t,h] of g.history.entries()){
  assert(h.party.every((x,j)=>x>=0&&x<=100&&(!t||x<=g.history[t-1].party[j])))
  assert(h.energy.every(x=>x>=0&&x<=100))
  assert(h.pos.flat().concat(h.B).every(Number.isFinite))
 }
 assert((g.result==='win')===(a.health===0))
 assert((g.result==='loss')===(!a.party.some(Boolean)&&a.health>0))
 if(i<=16){
  assert.deepEqual(battle(i),g)
  let alt=battle(i,{spawn:{1:[0,1]}})
  if(g.danger.some((x,j)=>x.target!==alt.danger[j]?.target||x.kind!==alt.danger[j]?.kind||x.start!==alt.danger[j]?.start))stats.newRoutes++
 }
}
fs.writeFileSync('qa/stress.json',JSON.stringify({count,...stats},null,2))
console.log(stats.win,stats.loss,stats.timeout,stats.length,stats.skills,Object.keys(stats.orders).length,stats.firstTarget,stats.newRoutes)
