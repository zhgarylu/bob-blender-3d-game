#!/bin/bash
set -eu
mkdir -p work/frames qa
node src/demo.cjs film
bash src/encode.sh
node src/demo.cjs ui
