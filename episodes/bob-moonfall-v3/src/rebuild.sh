#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p deliver qa work
if [ -d work/frames ] && [ -n "$(ls -A work/frames)" ]; then
 mv work/frames "work/previous-$(date +%Y%m%d%H%M%S)"
fi
mkdir -p work/frames
python3.12 src/score.py
node src/check.cjs >qa/check_hits.log
python3.12 src/sound.py
ffmpeg -v error -y -i work/mix.wav -ar 48000 -c:a aac -b:a 160k work/mix.m4a
node src/export.cjs >qa/export.log
node src/build.cjs
if [ -f ../../.agents/skills/code-animation-video-workflow/scripts/animlint.mjs ];then
 node ../../.agents/skills/code-animation-video-workflow/scripts/animlint.mjs deliver/Moonfall.html >qa/static.txt
fi
bash src/record.sh >qa/render.log 2>&1
node src/stats.cjs
bash src/stills.sh
bash src/sample.sh
bash src/preview.sh
python3.12 src/package.py
shasum -a 256 -c SHA256SUMS
