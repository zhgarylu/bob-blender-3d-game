from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from hashlib import sha256
import json,os
os.chdir(Path(__file__).resolve().parents[1])
def read(p):return json.loads(Path(p).read_text())
q=read('qa/report.json')
assert q['finish']['health']==0 and len(q['events'])==103 and all(q['finish']['party'])
assert [e['t'] for e in q['events'] if e['break'] or e['kill']]==[406,978]
assert {e['clip'] for e in q['events'] if e['rank']==3}=={'Rift','Tempest','Gate','Mirage'}
assert len(read('qa/baked.json'))==4 and not Path('qa/frames.txt').stat().st_size
v,a=read('qa/codec.json')['streams']
assert v['nb_frames']=='1080' and float(v['duration'])==float(a['duration'])==36
paths=['README.md','package.json','src/*','assets/*.glb','assets/sfx/*.wav','deliver/*.glb','deliver/*.html','deliver/*.jpg','deliver/Moonfall.mp4','deliver/Three-LICENSE.txt','qa/*.json','qa/final*.jpg','qa/frames.txt','qa/player.jpg','qa/player.log','qa/static.txt','qa/end.jpg','qa/arrows.jpg','qa/mirage.jpg','qa/opening.jpg','qa/check.txt','qa/render.log','deliver/Preview.mp4']
files=sorted(set(p for g in paths for p in Path('.').glob(g) if p.is_file() and not p.name.startswith('.')))
def digest(p):
 with p.open('rb') as f:
  h=sha256()
  for data in iter(lambda:f.read(1048576),b''):h.update(data)
 return h.hexdigest()
Path('SHA256SUMS').write_text(''.join(f'{digest(p)}  {p}\n' for p in files))
def pack(name,items):
 target=Path('deliver')/name
 with ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=4) as z:
  for p in items:z.write(p,'bob-moonfall-v3/'+str(p),compress_type=ZIP_STORED if p.suffix in ['.jpg','.mp4'] else ZIP_DEFLATED)
 with ZipFile(target) as z:
  assert z.testzip() is None
  print(name,len(z.namelist()),target.stat().st_size,digest(target))
pack('Raid-V3-GLB.zip',sorted(Path('deliver').glob('*.glb'))+[Path('qa/baked.json')])
pack('Moonfall-V3-Project.zip',files+[Path('SHA256SUMS')])
