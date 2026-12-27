#!/bin/bash
set -eu
node src/demo.cjs outline
ffmpeg -v error -threads 2 -pattern_type glob -i 'work/outline/*.jpg' -vf 'scale=224:126,tile=9x10' -q:v 2 -y -frames:v 1 qa/outline.jpg
