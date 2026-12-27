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
def strike(f,large,p):
 layer(f-9,.435,.48 if large else .42,'whip',p)
 layer(f,.86 if large else .51,1.03 if large else .81,'hit',p)
 layer(f+.12,.88,.48,'ring',p)
 layer(f+.45,1.17 if large else .6,.51 if large else .19,'earth')
 for i in range(26 if large else 11):
  layer(f+rng.uniform(.3,14 if large else 5),rng.uniform(.035,.16),rng.uniform(.03,.14),'bit',rng.uniform(-.87,.87))
out=[]
for idx,N in enumerate([96,24,117,108]):
 buf=np.zeros((N*sr//30,2))
 if idx==1:
  for k in (0,12):layer(k,.31,.34,'hit');layer(k,.19,.1,'ring');layer(k+3,.24,.17,'cloth')
 if idx==2:
  for k in [5,30,56,93]:layer(k,.38,.23,'cloth')
  for k in [17,42,72,100]:layer(k,.29,.14,'ring')
  layer(20,.31,.26,'hit');layer(61,.65,.21,'rise')
  strike(24,False,-.32);strike(46,False,.31);strike(82,True,0)
 if idx==3:
  layer(3,.65,.38,'rise');layer(21,.65,.67,'hit');layer(23,.56,.35,'earth')
  for j in range(3):layer(21+j*6,.47,.38,'whip',(-1)**j*.45)
  layer(36,.82,.51,'rise');layer(59,.37,.28,'whip');strike(65,True,.01);layer(66,1.29,.65,'earth')
  layer(84,.32,.20,'cloth');layer(94,.28,.19,'ring')
 for delay,g in [(39,.089),(67,.082),(105,.06),(161,.043),(253,.031),(364,.02)]:
  off=sr*delay//1000;buf[off:]+=buf[:-off,::-1]*g
 buf=.8*np.tanh(buf*1.22);buf[-1000:]*=np.linspace(1,0,1000)[:,None]
 out.append(buf)
 if idx:export('work/sfx%d.wav'%idx,buf)
export('work/mix.wav',np.concatenate((out[0][:36*800],out[2],out[3],out[0][:21*800])))
