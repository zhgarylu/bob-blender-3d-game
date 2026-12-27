import numpy as np,wave
from pathlib import Path
rng=np.random.default_rng(101)
sr=24000
def export(path,s):
 with wave.open(str(path),'wb') as f:
  f.setparams((2,2,sr,0,'NONE',''));f.writeframes((np.clip(s,-.99,.99)*32767).astype('<i2').tobytes())
def layer(f,d,v,typ='hit',pan=0):
 n=int(sr*d);t=np.arange(n)/sr;u=t/d
 def noise(lo,hi):
  freq=np.fft.rfftfreq(n,1/sr);w=np.fft.rfft(rng.normal(size=n))
  y=np.fft.irfft(w*np.exp(-(freq/hi)**2)*(1-np.exp(-(freq/lo)**2)),n=n)
  return y/(np.std(y)+1e-8)
 def tone(h,drop,rate):return np.sin(2*np.pi*(t*h+drop*rate*(1-np.exp(-t/rate))))
 if typ=='hit':
  y=(.82*tone(49,113,.027)+.47*noise(25,168))*np.exp(-6*u)+noise(200,2300)*.47*np.exp(-32*u)+noise(1800,10500)*.36*np.exp(-91*u)
 elif typ=='earth':
  y=(noise(20,103)*.86+noise(134,680)*.23)*np.exp(-4*u)+.48*tone(36,51,.11)*np.exp(-4*u)
 elif typ=='ring':
  y=sum(tone(k,9,.013)*np.exp(-u*(3+j)) for j,k in enumerate([436,709,1189,1641,2280,4533]))*.14+noise(360,7600)*.28*np.exp(-60*u)
 elif typ=='cloth':
  y=(noise(70,680)+noise(1760,6800)*.17)*np.sin(np.pi*u)**2*.4
 elif typ=='rise':
  y=(noise(125,650)+.55*noise(609,2080)+.27*np.sin(2*np.pi*(96*t+245*t*u)))*u**2*.64
 elif typ=='whip':
  y=(.8*noise(52,370)+.23*noise(500,2300)+.073*noise(3500,11e3)+.47*tone(58,320,.144))*np.exp(-((u-.61)/.22)**2)
 else:y=(noise(835,6405)+.55*tone(rng.uniform(990,4620),50,.02))*np.exp(-6*u)
 y*=np.minimum(1,t*1250)*np.minimum(1,(d-t)*85)*v;start=round(f*sr/30);end=min(start+n,len(buf));length=end-start
 if length<=0:return
 buf[start:end,0]+=y[:length]*(1-pan)**.5
 buf[start:end,1]+=y[:length]*(1+pan)**.5
def glass(f,v=.25,p=0):
 layer(f,.58,v,'ring',p)
 for _ in range(8):layer(f+rng.random()*6,.18,.033,'spark',rng.uniform(-.83,.83))
# Twin moving limbs, cable twang and a rushing vortex. No music.
def bow(f,power):
 layer(f-8,.279,.31*power,'rise',-.37)
 layer(f-1,.091,.48*power,'cloth',-.41)
 layer(f,.17,.56*power,'hit',-.28)
 n=int(.32*sr);t=np.arange(n)/sr
 q=np.sin(6.28318*(192*t+4.5*(1-np.exp(-t/.014))))*np.exp(-t*17)*.32
 for z in [1.98,3.15,5.64]:
  q+=np.sin(6.28318*(192*z*t+3.1*(1-np.exp(-t/.013))))*.13*np.exp(-t*23)
 start=800*f;buf[start:start+n]+=power*q[:,None]*np.array([.88,.61])
 layer(f-1,.243,.43*power,'whip',.23)
out=[]
for idx,N in enumerate([96,24,60,84,20]):
 buf=np.zeros((N*800,2))
 if idx==1:
  for f in [0,12]:layer(f,.092,.23,'hit');layer(f,.247,.213,'cloth')
 if idx==2:
  for f,v in [(10,.78),(24,.87),(45,1.12)]:
   bow(f,v);layer(f+9,.28,.64*v,'hit',.53);glass(f+9,.23*v,.49)
  layer(29,.51,.29,'rise')
 if idx==3:
  layer(4,.5,.37,'cloth');layer(14,.46,.706,'hit');layer(8,.487,.53,'whip',-.21);layer(15,.73,.49,'rise',-.37)
  glass(30,.36,-.37);bow(38,1.12);layer(38,.7,.58,'whip',.39);layer(40,.525,.53,'rise',.21)
  layer(54,.27,.31,'hit',-.63);layer(56,.92,.95,'hit',.33);layer(56,.9,.74,'earth',.46);glass(56,.54,.52)
  layer(60,.21,.29,'hit',-.53)
  for _ in range(24):layer(56+rng.uniform(0,17),.173,.048,'spark',rng.uniform(-.63,.95))
 if idx==4:
  layer(0,.41,.57,'whip');layer(3,.24,.3,'cloth');layer(13,.18,.35,'hit')
 for ms,a in [(68,.12),(121,.08),(204,.055)]:
  k=24*ms;buf[k:]+=buf[:-k,::-1]*a
 buf=.855*np.tanh(buf*1.214)
 buf[-720:]*=np.linspace(1,0,720)[:,None]
 if idx:export('work/sfx%d.wav'%idx,buf)
 out.append(buf)
# Intro, run x2, slip, triple shot, falcon at full speed and a slow replay with stretched effects
replay=out[3]
slow=np.stack([np.interp(np.arange(len(replay)*2)*.5,np.arange(len(replay)),c) for c in replay.T],axis=1)
export('work/mix.wav',np.concatenate([out[0][:36*800],out[1],out[1],out[4],out[2],out[3],slow*.78,out[0][:24*800]]))
