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
def nova():
 layer(1,.347,.28,'whip',.27);layer(12,.43,.62);glass(12,.53)
 layer(13,1.46,.7,'rise',-.23);layer(23,1.1,.42,'earth')
 for i in range(18):glass(25+rng.random()*32,.06,rng.uniform(-.85,.85))
 layer(39,.76,.44,'rise');layer(56,.49,.48,'hit')
 layer(59,.89,.64,'whip',-.3);layer(65,.428,.8,'rise')
 layer(78,.92,1.13,'hit');layer(78,.99,1.18,'earth',-.23);glass(78,.62,-.17)
 for i in range(42):layer(78+rng.random()*20,.23,rng.uniform(.02,.102),'spark',rng.uniform(-.9,.9))
out=[]
for idx,N in enumerate([96,24,72,108,22,72]):
 buf=np.zeros((800*N,2))
 if idx in [1,5]:
  for f in range(0,N,12):layer(f,.116,.23,'hit');layer(f,.31,.24,'cloth')
 if idx in [2,5]:
  for f,v in [(12,.34),(29,.39),(53,.62)]:
   layer(f-7,.338,v,'whip',.28);glass(f,v,.25);layer(f+9,.41,v,'hit',-.43);glass(f+9,v*.8,-.41)
  layer(36,.54,.45,'rise')
 if idx==3:nova()
 if idx==4:
  layer(0,.28,.6,'rise');layer(2,.459,.46,'whip',-.22);glass(6,.53);glass(14,.31,.35)
 for ms,amp in [(52,.121),(109,.09),(174,.075),(235,.04)]:
  n=ms*24;buf[n:]+=amp*buf[:-n,::-1]
 buf=.87*np.tanh(buf*1.1);buf[-720:]*=np.linspace(1,0,720)[:,None]
 out.append(buf)
 if idx:export('work/sfx%d.wav'%idx,buf)
# shot list: intro, run, attack, blink, running cast, finale, hold
export('work/mix.wav',np.concatenate([out[0][:42*800],out[1],out[2],out[4],out[5],out[3],out[0][:24*800]]))
