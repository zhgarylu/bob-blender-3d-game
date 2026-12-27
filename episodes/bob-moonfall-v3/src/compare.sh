#!/bin/bash
set -eu
# First impact of Tempest, original and new camera.
old=../bob-moonfall-v2/work/frames/1003.jpg
if [ -f "$old" ];then
 ffmpeg -v error -y -i "$old" -i work/frames/0664.jpg -filter_complex '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack=2' -q:v 2 -frames:v 1 deliver/Compare.jpg
fi
