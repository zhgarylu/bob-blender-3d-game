from pathlib import Path
import json,wave,subprocess
import numpy as np
def read(path): return json.loads(Path(path).read_text())
out=[]
for seed in (12,17):
 g=read(f'qa/match{seed}.json')
 actual=read(f'qa/report{seed}.json')
 assert actual['N']==g['N'] and actual['result']==g['result']
 for k in ('moves','decisions','enemy'):assert g[k]==actual[k],k
 assert len(actual['events'])==len(g['events'])
 for h,e in zip(actual['events'],g['events']):
  assert abs(h.pop('dist')-e.pop('dist'))<1e-6 and h==e
 v,a=read(f'qa/codec{seed}.json')['streams']
 assert int(v['nb_frames'])==g['N'] and v['width']==1920 and v['height']==1080
 assert abs(float(a['duration'])-g['N']/30)<.01 and not Path(f'qa/frames{seed}.txt').stat().st_size
 stream=subprocess.check_output(f'ffmpeg -v error -i deliver/Moonfall-{seed}.mp4 -vn -ar 24000 -ac 2 -f s16le -'.split())
 x=np.frombuffer(stream,'<i2').reshape(-1,2).mean(1)
 with wave.open(f'work/{seed}.wav') as w:y=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).mean(1)
 delays={}
 for f in [a.get('interrupt',a['hit']) for a in g['danger']]:
  j=f*800
  lag=int(np.argmax(np.correlate(x[j-1600:j+3200],y[j:j+1600],mode='valid'))-1600)
  assert abs(lag)<24
  delays[f]=lag
 out.append(dict(seed=seed,frames=g['N'],result=g['result'],end=g['finish'],combos=sum(e['combo'] for e in g['events']),hp=g['last']['party'],timingOffsetsAt24k=delays))
print(out)
Path('qa/audit.json').write_text(json.dumps(out,indent=1))
