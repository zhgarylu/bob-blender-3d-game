#!/bin/bash
set -eu
mkdir -p work qa deliver
for seed in "$@";do
 export MATCH=$seed
 node src/match.mjs
 if [ -d "work/frames$seed" ]; then mv "work/frames$seed" "work/previous-$seed-$(date +%s)"; fi
 python3.12 src/capture.py
 bash src/encode.sh
done
