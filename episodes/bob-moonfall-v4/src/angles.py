import json,sys,subprocess
from pathlib import Path
for s in sys.argv[1:]:
 data=json.load(open('qa/report'+s+'.json'))
 files=[]
 for shot in data['shotsAI']:
  a,z=shot['a'],shot['z']
  files.extend([a,(a+z)//2,z-1,z])
 with open('qa/frames.list','w') as f:
  for n in files:f.write("file '../work/frames%s/%04d.jpg'\n"%(s,n))
 subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i','qa/frames.list','-vf','scale=320:180,tile=4x4','-frames:v','1','-q:v','2',f'qa/angles{s}.jpg'],check=True)
