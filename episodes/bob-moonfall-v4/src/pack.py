from pathlib import Path
import hashlib,zipfile
paths=['README.md','package.json','src/*','assets/*.glb','assets/sfx/*.wav','deliver/Three-LICENSE.txt','deliver/Moonfall.html','qa/static.txt','qa/stress.json','qa/audit.json','qa/player.jpg','qa/player.log','qa/final-render.log']
for i in [12,17]:
 paths.extend([f'qa/{x}{i}.json' for x in ('match','report','codec')]+[f'qa/check{i}.txt',f'qa/angles{i}.jpg',f'qa/final{i}-*.jpg'])
files=sorted({p for g in paths for p in Path('.').glob(g) if p.is_file() and not p.name.startswith('.')})
def digest(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
Path('SHA256SUMS').write_text(''.join(f'{digest(p)}  {p}\n' for p in files))
with zipfile.ZipFile('deliver/Moonfall-AI-V4.zip','w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 for f in files+[Path('SHA256SUMS')]:z.write(f,'bob-moonfall-v4/'+str(f))
with zipfile.ZipFile('deliver/Moonfall-AI-V4.zip') as z:assert z.testzip() is None
