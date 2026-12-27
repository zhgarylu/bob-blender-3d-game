#!/bin/bash
set -eu
ffprobe -v error -show_entries stream=width,height,codec_name,nb_frames,r_frame_rate,duration,channels,sample_rate -of json deliver/Moonfall.mp4 >qa/codec.json
ffmpeg -y -nostats -hide_banner -xerror -threads 3 -i deliver/Moonfall.mp4 -vf "blackdetect=d=0.1,freezedetect=n=-55dB:d=0.4,metadata=print:file=qa/frames.txt,select='not(mod(n,15))',scale=286:161,tile=6x8" -fps_mode passthrough -q:v 2 qa/final%d.jpg -vn -af volumedetect -f null - 2>qa/check.txt
