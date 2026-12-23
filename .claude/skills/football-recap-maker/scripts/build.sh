#!/bin/bash
# build.sh CLIP.json LIBS OUT  — after voice.py: full render, mix, encode. Writes OUT/full.mp4 and OUT/novoice.mp4
set -e; D=$(cd "$(dirname "$0")" && pwd); C=$1; L=$2; O=$3
rm -rf "$O/fr"; node "$D/render.js" "$C" "$O/timing.json" "$L" "$O/fr" | tail -1
python3 "$D/mix.py" "$O/fr/events.json" "$O/voice.wav" "$O"
ffmpeg -loglevel error -y -framerate 30 -i "$O/fr/f%05d.jpg" -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p "$O/v.mp4"
for k in full:full bed:novoice; do ffmpeg -loglevel error -y -i "$O/v.mp4" -i "$O/${k%:*}.wav" -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$O/${k#*:}.mp4"; done
ffmpeg -loglevel error -y -framerate 30 -i "$O/fr/f%05d.jpg" -vf "select='not(mod(n,20))',scale=150:-1,tile=14x4" -frames:v 1 -vsync 0 "$O/check.jpg"
rm -rf "$O/fr" "$O/v.mp4"; ls -la "$O"/*.mp4
