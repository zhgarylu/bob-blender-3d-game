const fs=require('fs'),r=require('../work/raid.cjs')
const d=JSON.parse(fs.readFileSync('work/damage.json')),b=JSON.parse(fs.readFileSync('qa/report.json'))
const assert=require('node:assert/strict')
assert.deepEqual(d.hits,b.events)
assert.deepEqual(d.enemy,b.enemy)
const stats=r.heroes.map((name,i)=>{
 const speeds=d.steps.map(a=>a[i]),events=b.events.filter(h=>h.i===i)
 return {name,distance:+speeds.reduce((a,x)=>a+x,0).toFixed(2),moving:speeds.filter(x=>x>.017).length,
 run:speeds.filter((_,t)=>r.evaluate(i,t).clip==='Run').length,contact:events.length,combo:events.filter(h=>h.combo).length,hp:b.finish.party[i]}
})
const phases=r.danger.map(a=>{
 const {lock,end}=r.hazard(a),target=r.evaluate(a.target,a.hit).p
 const hit=b.enemy.filter(e=>e.start===a.start)
 return {name:a.name,t:a.hit,target:r.heroes[a.target],shift:+target.distanceTo(lock).toFixed(3),distFromBoss:+target.distanceTo(end).toFixed(3),hit:hit.map(e=>[r.heroes[e.i],e.loss])}
})
for(let start of [91,187,315,572,716]){
 const a=r.danger.find(e=>e.start===start)
 assert(!b.enemy.some(e=>e.start===start&&e.i===a.target&&e.loss>0))
}
assert(b.enemy.filter(e=>e.kind==='pulse'&&!e.loss).length===2)
assert(b.enemy.some(e=>e.guard&&e.loss===4))
assert(!b.enemy.some(e=>e.kind==='doom'))
const multi=d.steps.filter((_,t)=>r.heroes.filter((_,i)=>r.findMove(i,t)?.hits.length).length>=2).length
const out={stats,phases,multi,combo:d.hits.filter(h=>h.combo).length}
fs.writeFileSync('qa/stats.json',JSON.stringify(out,null,2))
console.log(stats,multi,out.combo)
