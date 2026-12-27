#!/bin/bash
set -eu
for pair in 'ember bob-ember-warden-v2 Emberhorn' 'aster bob-astral-mage Asteria' 'gale bob-gale-archer Qingling' 'moon bob-eclipse Shiyue' 'raid bob-moonfall-v4 Moonfall-12';do
 read -r key dir file <<< "$pair"
 ffmpeg -nostdin -loglevel error -threads 2 -y -i "episodes/$dir/deliver/$file.mp4" -vf 'scale=960:-2' -c:v libx264 -crf 23 -preset veryfast -threads 3 -c:a aac -b:a 96k -movflags +faststart "docs/clips/$key.mp4"
done
