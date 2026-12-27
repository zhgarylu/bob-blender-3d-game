from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
import os
os.chdir(Path(__file__).resolve().parents[1])
paths=['README.md','package.json','src/*','deliver/*.glb','deliver/*.blend','deliver/*.html','deliver/*.jpg','deliver/*.mp4','deliver/Three-LICENSE.txt','qa/check.json','qa/check.txt','qa/video.png','qa/clean.png','qa/view*.jpg','qa/codec.txt','qa/*frames.txt','qa/render.log','work/*.wav','work/diag.json','work/parts.json','work/eclipse.*','work/build.log']
files=sorted(p for g in paths for p in Path('.').glob(g) if p.is_file() and not p.name.startswith('.'))
def hashfile(p):return sha256(p.read_bytes()).hexdigest()
Path('SHA256SUMS').write_text(''.join(f'{hashfile(p)}  {p}\n' for p in files))
target=Path('deliver/Shiyue-V1.zip')
with ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=4) as z:
 for p in files+[Path('SHA256SUMS')]:z.write(p,'bob-eclipse/'+str(p))
with ZipFile(target) as z:
 assert z.testzip() is None
 print(len(z.namelist()),target.stat().st_size,hashfile(target))
