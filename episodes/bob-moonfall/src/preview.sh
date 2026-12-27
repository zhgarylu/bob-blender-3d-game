#!/bin/bash
set -eu
ffmpeg -nostdin -v error -y -threads 3 -i deliver/Moonfall.mp4 -vf 'scale=1280:720:flags=lanczos' -c:v h264_videotoolbox -b:v 5200k -c:a copy -movflags +faststart deliver/Preview.mp4 || ffmpeg -nostdin -v error -y -threads 3 -i deliver/Moonfall.mp4 -vf scale=1280:720 -c:v libx264 -preset veryfast -crf 22 -threads 3 -c:a copy -movflags +faststart deliver/Preview.mp4
ffprobe -v error -show_entries stream=width,height,codec_name,nb_frames,r_frame_rate,duration -of json deliver/Preview.mp4 >qa/preview.json
ffmpeg -v error -xerror -threads 3 -i deliver/Preview.mp4 -f null -
