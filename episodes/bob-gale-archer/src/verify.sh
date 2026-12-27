#!/bin/bash
set -eu
ffmpeg -v error -threads 2 -i deliver/Qingling.mp4 -vf "select='between(n,316,339)',scale=320:180,tile=4x6" -y -frames:v 1 -q:v 2 qa/release.jpg
ffmpeg -v error -threads 2 -i deliver/Qingling.mp4 -vf "select='between(n,106,117)',scale=320:180,tile=4x3" -y -frames:v 1 -q:v 2 qa/first.jpg
ffmpeg -hide_banner -i deliver/Qingling.mp4 -vn -af volumedetect -f null - 2>&1|grep -E 'max_volume|mean_volume' > qa/volume.txt
python3.12 - <<'PY'
from pathlib import Path as P
import json,struct,wave
x=json.loads(P("qa/codec.txt").read_text())["streams"]
assert x[0]['nb_frames']=='440' and x[0]['r_frame_rate']=='30/1'
assert x[0]['width']==1920 and x[0]['height']==1080 and x[0]['duration']==x[1]['duration']
assert not P("qa/frames.txt").stat().st_size
assert wave.open("work/mix.wav").getnframes()==440*800
assert {p.name for p in P('work/demo').glob('*.jpg')}=={f'{n:04d}.jpg' for n in range(440)}
d=json.loads(P("qa/check.json").read_text())
assert len(d)==5
for k in ['leftGrip','rightGrip','arrowToString','cableTip','cableLengthDelta','stance']:
 e=max(v[k][0]*1000 for v in d.values() if k in v)
 print(k,e,'mm')
 assert e<.002
for k in ['foot_l','foot_r','limb_bottom','limb_top','bow','cape','vertToCable_head','vertToCable_forearm_l']:
 m=min(v[k][0]*1000 for v in d.values())
 print(k,m,'mm')
 assert m>=-.001
assert not any(json.loads(P('qa/clearance.json').read_text()).values())
assert 'controls OK' in P('qa/controls.txt').read_text()
b=P("deliver/Qingling.glb").read_bytes();g=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
print(len(g['skins'][0]['joints']),len(g['materials']),sum(g['accessors'][j['indices']]['count']//3 for m in g['meshes'] for j in m['primitives']),[a['name'] for a in g['animations']])
print('OK')
PY
