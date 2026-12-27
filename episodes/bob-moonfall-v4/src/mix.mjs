// 24 kHz stereo event mix. Both the player and the recorder consume identical PCM.
export function mix(g,clips){
 let n=800*g.N,out=new Float32Array(2*n),z=g.seed+37
 const noise=()=>((z=Math.imul(z,1664525)+1013904223|0)/2147483648)
 function play(f,id,v,d,rate){
  const x=clips[id];if(!x)return
  const l=Math.min(n-800*f,Math.floor(x.length/2/rate),800*d)
  for(let j=0;j<l;j++){
   let h=Math.floor(j*rate)*2,k=(800*f+j)*2,w=v*Math.min(1,(l-j)/850)/32768
   out[k]+=x[h]*w;out[k+1]+=x[h+1]*w
  }
 }
 function sound(f,type,v,d,pan=0){
  let x=0,y=0,h=0,l=Math.min(n-f*800,Math.round(24000*d))
  for(let j=0;j<l;j++){
   const t=j/24000,u=j/l,k=(f*800+j)*2,a=noise()
   x+=.044*(a-x);y+=.31*(a-y);h+=.018*(x-h)
   let s=type===0?(Math.sin(300*t+24*(1-Math.exp(-36*t)))+5*h+1.5*x+1.41*y*Math.exp(-42*u))*Math.exp(-5*u):
    type===1?(.85*Math.sin(3637*t)+.49*Math.sin(5520*t)+.35*Math.sin(8710*t)+y)*Math.exp(-8*u):
    type===2?(3.8*x+1.1*y+.31*Math.sin(445*t+1263*t*u))*Math.sin(u*Math.PI)**2:
    (7*h+x)*Math.exp(-3*u)
   s*=v*Math.min(1,j/42,(l-j)/260)
   out[k]+=s*(1-pan);out[k+1]+=s*(1+pan)
  }
 }
 for(let m of g.moves){
  let id={Triad:2,RunCast:5,Barrage:2,Tricut:2,Shift:4,Blink:4,Slip:4}[m.clip]||3
  play(m.start,m.i+'-sfx'+id,.42,m.end-m.start,m.n/m.d)
  if(m.rank===3){sound(m.start,2,.25,1.18);sound(m.start,3,.37,1.33);sound(m.start+8,1,.13,.72)}
 }
 for(let a of g.danger){
  sound(a.start,3,.29,.78)
  let end=a.interrupt??a.hit
  sound(Math.max(a.start,end-17),2,.19,.54)
  sound(end,0,.33,.71);sound(end,3,.34,1)
 }
 for(let h of g.events){
  let pan=g.history[h.t].pos[h.i][0]*.045
  sound(h.t,0,h.power>7000?.32:.116,.44,pan)
  if(h.combo||h.rank===3)sound(h.t,1,.087,.5,pan)
  if(h.break||h.interrupt||h.kill){sound(h.t,1,.24,.83);sound(h.t,3,.52,1.2)}
 }
 for(let e of g.enemy)if(e.loss)sound(e.t,e.guard?1:0,.19,.41)
 for(let t=8;t<g.finish;t+=7){
  let i=t%4,p=g.history[t].pos[i],q=g.history[t-3].pos[i]
  if(Math.hypot(p[0]-q[0],p[1]-q[1])>.23)sound(t,0,.055,.12,p[0]*.04)
 }
 for(let t=0;t<g.N;t+=44)sound(t,2,.022,2.9)
 for(let f=0;f<3;f++)sound(g.finish+f*9,3,.37,1.37)
 const wav=new Uint8Array(44+4*n),v=new DataView(wav.buffer)
 for(const [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])wav.set(new TextEncoder().encode(s),i)
 for(let [k,x] of [[4,wav.length-8],[16,16],[24,24000],[28,96000],[40,wav.length-44]])v.setUint32(k,x,true)
 for(let [k,x] of [[20,1],[22,2],[32,4],[34,16]])v.setUint16(k,x,true)
 for(let i=0;i<out.length;i++)v.setInt16(44+2*i,26880*Math.tanh(1.5*(out[i]+.138*(out[i-3682]||0)))*Math.min(1,(out.length-i)/15000),true)
 return wav
}
