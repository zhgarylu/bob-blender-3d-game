#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
/Applications/Blender.app/Contents/MacOS/Blender -b -t 2 --factory-startup --disable-autoexec --python-exit-code 1 --python src/finish.py >work/bake.log 2>&1 || { tail -25 work/bake.log;exit 1; }
grep -E 'START|EVAL|BOUNDS|GEO|ACTION|WARNING|ERROR|Saved|finished' work/bake.log | tail -22
