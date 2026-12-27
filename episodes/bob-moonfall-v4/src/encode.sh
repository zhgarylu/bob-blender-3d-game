#!/bin/bash
set -eu
p="deliver/Moonfall-$MATCH.mp4"
ffprobe -v error -show_entries stream=width,height,codec_name,nb_frames,r_frame_rate,duration,channels,sample_rate -of json "$p" >qa/codec$MATCH.json
ffmpeg -y -nostats -hide_banner -xerror -threads 3 -i "$p" -vf "blackdetect=d=0.1,freezedetect=n=-55dB:d=0.4,metadata=print:file=qa/frames$MATCH.txt,select='not(mod(n,15))',scale=288:162,tile=6x10" -fps_mode passthrough -q:v 2 "qa/final$MATCH-%d.jpg" -vn -af volumedetect -f null - 2>qa/check$MATCH.txt
