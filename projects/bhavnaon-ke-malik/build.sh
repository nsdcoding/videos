#!/bin/bash
# Render the video in parallel chunks, add the narration, and split into parts under a size limit.
# usage: ./build.sh [start] [end] [jobs] [out]      (defaults: whole video, 3 jobs, out/bhavnaon_ke_malik_1080p.mp4)
set -e
cd "$(dirname "$0")"
END_DEFAULT=$(python3 -c "import json;t=json.load(open('render/timing.json'));print(round(t[-1]['end']+4+0.6+5,2))")
S=${1:-0}; E=${2:-$END_DEFAULT}; J=${3:-3}; OUT=${4:-out/bhavnaon_ke_malik_1080p.mp4}
mkdir -p out/chunks
CH=60
pids=(); list=out/chunks/list.txt; : > $list
i=0; t=$S
while python3 -c "import sys; sys.exit(0 if $t < $E else 1)"; do
  t2=$(python3 -c "print(min($t+$CH,$E))")
  f=out/chunks/c$(printf %03d $i).mp4
  echo "file '$(basename $f)'" >> $list
  if [ ! -s $f ]; then
    while [ $(jobs -rp | wc -l) -ge $J ]; do sleep 2; done
    (cd render && node render.js video $t $t2 ../$f.tmp.mp4 30 2>&1 | grep -v "status of 404" ; mv ../$f.tmp.mp4 ../$f) &
  fi
  t=$t2; i=$((i+1))
done
wait
ffmpeg -y -loglevel error -f concat -safe 0 -i $list -c copy out/silent.mp4
DELAY=$(python3 -c "print(int((4.0+$S*0)*1000))")
ffmpeg -y -loglevel error -i out/silent.mp4 -i narration.mp3 \
  -filter_complex "[1:a]adelay=${DELAY}|${DELAY},apad[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest $OUT
ls -la $OUT
