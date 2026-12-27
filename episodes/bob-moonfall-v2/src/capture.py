"""Capture one temporary local player, feed complete frames to the encoder in order."""
from pathlib import Path
import subprocess,time
Path('work/frames').mkdir(parents=True,exist_ok=True)
N=1440
filming=subprocess.Popen(['node','src/demo.cjs','film'])
cmd='ffmpeg -v error -y -f image2pipe -framerate 30 -c:v mjpeg -threads 2 -i pipe:0 -i work/mix.m4a -c:a copy -vf scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p -c:v libx264 -crf 18 -preset veryfast -threads 3 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart deliver/Moonfall.mp4'
with subprocess.Popen(cmd.split(),stdin=subprocess.PIPE) as enc:
 for t in range(N):
  file=Path('work/frames/%04d.jpg'%t)
  while True:
   if file.exists():
    frame=file.read_bytes()
    if frame.endswith(b'\xff\xd9'):break
   if filming.poll()!=None:raise RuntimeError('incomplete at frame '+str(t))
   time.sleep(.06)
  enc.stdin.write(frame)
 enc.stdin.close()
 assert filming.wait()==0 and enc.wait()==0
