#!/bin/bash
set -eu
for p in 'arrows 944' 'end 1296' 'mirage 1074' 'opening 45';do
 read -r n t <<< "$p"
 ffmpeg -v error -y -threads 2 -framerate 30 -start_number "$t" -i work/frames/%04d.jpg -vf "select='not(mod(n,8))',scale=324:182,tile=4x4" -frames:v 1 -q:v 2 "qa/$n.jpg"
done
