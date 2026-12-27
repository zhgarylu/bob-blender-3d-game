#!/bin/bash
set -eu
ffmpeg -v error -y -framerate 30 -i work/frames/%04d.jpg -i work/mix.m4a -c:a copy -vf 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p' -c:v libx264 -crf 16 -preset veryfast -threads 4 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart deliver/Moonfall.mp4
ffprobe -v error -show_entries stream=width,height,codec_name,nb_frames,r_frame_rate,duration,channels,sample_rate -of json deliver/Moonfall.mp4 >qa/codec.json
ffmpeg -hide_banner -xerror -i deliver/Moonfall.mp4 -vf "blackdetect=d=0.1,freezedetect=n=-55dB:d=0.4,metadata=print:file=qa/frames.txt,select='not(mod(n,15))',scale=300:169,tile=5x9" -q:v 2 -af volumedetect -f null - 2>qa/check.txt
ffmpeg -v error -y -i deliver/Moonfall.mp4 -vf "select='not(mod(n,15))',scale=300:169,tile=5x9" -fps_mode passthrough -q:v 2 -frames:v 2 qa/final%d.jpg
