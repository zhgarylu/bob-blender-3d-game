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
import json
d=json.load(open('src/score.json'))
buf=np.zeros((800*d['N'],2))
def clip(i,idx,t,v):
 with wave.open(f'assets/sfx/{i}-sfx{idx}.wav','rb') as f:
  y=np.frombuffer(f.readframes(f.getnframes()),'<i2').reshape(-1,2)/32768
 buf[t*800:t*800+len(y)]+=v*y
for j in range(4):clip(j,1,j*3,.28)
for m in d['moves']:
 i,t,k=m['i'],m['start'],m['clip']
 idx={'Triad':2,'Tricut':2,'Barrage':2,'Vault':3,'Hunt':3,'Falcon':3,'Nova':3,'Slip':4,'Shift':4,'Blink':4,'RunCast':5}.get(k)
 if idx:clip(i,idx,t,.48 if m['rank'] else .31)
 if m['rank']==3:
  layer(t,1.19,.127,'rise');layer(t+3,.83,.25,'earth')
  if i==0:
   for f in [25,39,55,68,83]: layer(t+f,.356,.231,'whip',.61*np.sin(f))
   for f in range(89,111,6): glass(t+f,.233,np.sin(f)*.681)
  if i==2:
   for f in [12,30,39,51,63,84]:layer(t+f,.351,.21,'whip',np.sin(f)*.71);glass(t+f,.24)
   layer(t+61,1.12,.109,'rise')
  if i==3:
   for f in range(22,88,8):layer(t+f,.264,.192,'whip',.76*np.cos(f))
   layer(t+88,.32,.162,'rise')
  if i==1:
   for f in [15,45,55,65,78,88]:glass(t+f,.321);layer(t+f,.45,.095,'whip')
   layer(t+71,1.33,.221,'rise');layer(t+110,1.77,.499,'earth')
 for f,p in m['hits']:
  v=.049 if p<4000 else .185 if p<9000 else .381
  layer(t+f,.334,v,'hit',(i-1.5)*.25)
  if p>7000:layer(t+f,.74,.277,'earth');glass(t+f,.29)
  if i==3:layer(t+f,.34,.131,'ring')
for a in d['danger']:
 t=a['hit'];layer(a['start'],.651,.243,'earth')
 layer(t-21,.65,.081,'rise');layer(t-9,.42,.126,'whip')
 if t<1322:layer(t,.762,.248,'earth');layer(t,.223,.187)
for t in [1,708,785,1322,1345,1361,1374]:
 layer(t,1.14,.298,'earth')
for t in [708,710,716,1322,1338,1381,1384,1390]:glass(t,.261)
# Wind and distant rumble
for t in range(0,1420,53):layer(t,3.16,.043,'cloth',np.sin(t)*.75)
wet=buf.copy()
for i in range(1,5):
 n=round((.071*i+.004*i*i)*sr)
 wet[n:]+=buf[:-n,::(-1 if i%2 else 1)]*.155**(.54*i+.45)
wet[-7000:]*=np.linspace(1,0,7000)[:,None]
export('work/mix.wav',np.tanh(wet*1.18)*.83)
