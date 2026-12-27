#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python src/finish.py >work/blender.log 2>&1 || { tail -25 work/blender.log;exit 1; }
grep -E 'START|EVAL|BOUNDS|GEO|ACTION|WARNING|ERROR|Saved|finished' work/blender.log | tail -22
