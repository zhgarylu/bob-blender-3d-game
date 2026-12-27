#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p deliver work qa
node src/verify.mjs
node src/build.cjs
if [ -f ../../.agents/skills/code-animation-video-workflow/scripts/animlint.mjs ];then
 node ../../.agents/skills/code-animation-video-workflow/scripts/animlint.mjs deliver/Moonfall.html >qa/static.txt
fi
bash src/film.sh 12 17 >qa/final-render.log 2>&1
MATCH=12 node src/demo.cjs ui >qa/player.log 2>&1
python3.12 src/angles.py 12 17
python3.12 src/audit.py
bash src/compare.sh
python3.12 src/pack.py
shasum -a 256 -c SHA256SUMS
