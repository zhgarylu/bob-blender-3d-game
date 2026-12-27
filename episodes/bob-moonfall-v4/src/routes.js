import {V,cl} from './world.js'
import {battle} from './brain.mjs'
const input=new URLSearchParams(location.search).get('seed')
export const seed=input&&/^\d{1,9}$/.test(input)?Number(input):Math.floor(Math.random()*900000)+100000
export const game=battle(seed)
const {N,history}=game
export const frame=t=>history[Math.min(N-1,Math.max(0,Math.floor(t)))]
export const vec=p=>V(p[0],0,p[1])
const point=(t,f)=>vec(f(frame(t))).lerp(vec(f(frame(t+1))),t-Math.floor(t))
const scalar=(t,k)=>frame(t)[k]+(frame(t+1)[k]-frame(t)[k])*(t-Math.floor(t))
export const route=(i,t)=>point(t,r=>r.pos[i])
export const enemyPos=t=>point(t,r=>r.B)
export const leap=t=>scalar(t,'alt'),yaw=t=>scalar(t,'face')
export const speed=(i,t)=>route(i,t+1).distanceTo(route(i,t-1))*.5
export const aim=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
