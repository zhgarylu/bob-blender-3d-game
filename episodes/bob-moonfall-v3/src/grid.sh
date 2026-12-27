#!/bin/bash
set -eu
mkdir -p work/grid
node src/demo.cjs grid
ffmpeg -y -v error -framerate 1 -pattern_type glob -i 'work/grid/*.jpg' -vf 'scale=300:169,tile=6x8' -q:v 2 -frames:v 2 qa/grid%d.jpg
