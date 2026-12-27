#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
ffmpeg -v error -y -framerate 30 -i work/demo/%04d.jpg -i work/mix.wav -c:a aac -b:a 160k -ar 48000 -af "volume=-3.0dB,alimiter=limit=0.88:level=0:latency=1" -vf 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p' -c:v libx264 -crf 16 -preset veryfast -threads 3 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart deliver/Emberhorn.mp4
ffprobe -loglevel error -show_entries stream=width,height,r_frame_rate,nb_frames,codec_name,duration -of json deliver/Emberhorn.mp4
ffmpeg -v error -xerror -i deliver/Emberhorn.mp4 -vf "blackdetect=d=0.1,freezedetect=n=-55dB:d=0.4,metadata=print:file=qa/frames.txt" -f null -
ffmpeg -v error -y -i deliver/Emberhorn.mp4 -vf "select='not(mod(n,9))',scale=256:192,tile=4x8" -frames:v 1 qa/video.png
