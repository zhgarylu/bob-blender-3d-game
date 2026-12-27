#!/bin/bash
set -eu
cp work/frames/0016.jpg deliver/Party.jpg
cp work/frames/0715.jpg deliver/Rift.jpg
cp work/frames/0795.jpg deliver/Tempest.jpg
cp work/frames/0959.jpg deliver/Mirage.jpg
cp work/frames/1062.jpg deliver/Gate.jpg
ffmpeg -v error -y -i deliver/Rift.jpg -i deliver/Tempest.jpg -i deliver/Mirage.jpg -i deliver/Gate.jpg -filter_complex '[0:v][1:v][2:v][3:v]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0,scale=1920:1080' -q:v 2 -frames:v 1 deliver/Ultimate.jpg
