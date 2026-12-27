#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
dist="${BOB_DIST:-$PWD/tools/bob/dist}"
(cd "$dist" && shasum -a 256 -c SHA256SUMS)
docker run --rm --platform linux/amd64 --pull never --network none --read-only --cap-drop ALL --security-opt no-new-privileges --user "$(id -u):$(id -g)" --memory 3g --cpus 4 -v "$dist:/tools:ro" -v "$PWD/work:/work" -w /work --entrypoint /tools/bob-linux-x86_64 alpine:3.21 "$@"
