#!/bin/bash
set -eu
# Both samples are taken at skill frame 59.
old=../bob-moonfall/work/frames/0800.jpg
if [ -f "$old" ];then
 ffmpeg -v error -y -i "$old" -i work/frames/1003.jpg -filter_complex '[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack=2' -q:v 2 -frames:v 1 deliver/Compare.jpg
fi
