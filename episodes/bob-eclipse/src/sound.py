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
parts=[]
for i,N in enumerate([96,24,54,90,18]):
 buf=np.zeros((800*N,2))
 if i==1:
  for t in [0,12]:
   layer(t,.19,.16,'hit');layer(t+4,.23,.11,'cloth')
 if i in (2,3):
  if i==2:
   for j in [8,17]:layer(j-5,.265,.233,'whip');layer(j,.18,.19);glass(j,.235)
  for a,b,p in ([(10,53,.51),(16,59,-.51)] if i==3 else [(29,40,-.29)]):
   layer(a-7,.34,.243,'whip',p);glass(a,.34,p)
   for t in range(a+2,b-2,5):layer(t,.174,.063,'whip',p*np.cos((t-a)*.11))
   layer(b-6,.29,.166,'whip',p);layer(b,.125,.225,'hit',p);glass(b,.49,p)
 if i==3:
  layer(0,.30,.105,'rise');layer(25,.42,.294,'whip');layer(38,.52,.22,'earth')
  layer(39,.36,.19,'whip');layer(60,.20,.162,'rise');layer(62,.225,.278,'whip')
  layer(66,.73,.4,'earth');layer(66,.34,.45,'hit');glass(66,.64)
 if i==4:layer(1,.411,.283,'whip');layer(12,.18,.245,'hit')
 buf=np.tanh(buf);buf[-550:]*=np.linspace(1,0,550)[:,None]
 parts.append(buf)
 if i:export('work/sfx%d.wav'%i,buf)
a,b,c,d,e=parts
slow=np.stack([np.interp(np.arange(len(d)*2)*.5,np.arange(len(d)),y) for y in d.T],axis=1)
export('work/mix.wav',np.concatenate([a[:28800],b,b,e,c,d,slow,a[:19200]]))
