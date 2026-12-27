#!/bin/bash
set -eu
mkdir -p work/frames qa
python3.12 src/capture.py
node src/demo.cjs ui >qa/player.log
bash src/encode.sh
