#!/bin/bash
set -eu
# Stack with a hairline divider. Keep the top game's sound for intelligibility.
ffmpeg -v error -y -threads 2 -i deliver/Moonfall-12.mp4 -threads 2 -i deliver/Moonfall-17.mp4 -filter_complex '[0:v]scale=1088:612,pad=1088:618:0:0:color=0xad8b55[top];[1:v]scale=1088:612[bottom];[top][bottom]vstack=inputs=2:shortest=1[comparison]' -map '[comparison]' -map 0:a -c:a copy -c:v libx264 -threads 3 -crf 20 -preset veryfast -movflags +faststart deliver/Compare.mp4
ffmpeg -v error -xerror -threads 3 -i deliver/Compare.mp4 -f null -
