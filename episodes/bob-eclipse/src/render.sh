#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
for task in film clean controls poster; do node src/demo.cjs "$task"; done
cp qa/portrait.jpg deliver/Shiyue.jpg
cp qa/catch.jpg deliver/Shiyue-Catch.jpg
cp qa/impact.jpg deliver/Shiyue-Hunt.jpg
bash src/encode.sh >qa/codec.txt
