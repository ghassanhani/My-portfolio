#!/usr/bin/env bash
# Encodes the films for /photography/film: upright, H.264, 1920 px wide, under 24 MB
# (Cloudflare Pages refuses files over 25 MB), with sound, faststart, and a poster frame.
#   tools/photos/encode-films.sh <in.mp4> <out-id> [extra video filter, e.g. a crop]
set -euo pipefail
in="$1"; id="$2"; extra="${3:-}"
here="$(cd "$(dirname "$0")" && pwd)"; out="$here/../../photography/assets/video"; mkdir -p "$out"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
# Budget 23 MB total, 128 kbit/s for audio, capped at 8 Mbit/s for video.
vk=$(python3 -c "print(min(8000, int(23*8*1024/$dur - 140)))")
# The phone saved these sideways with no rotation flag, so turn them upright.
vf="transpose=2${extra:+,$extra},scale=1920:-2:flags=lanczos,format=yuv420p"
log="$(mktemp -d)/pass"
ffmpeg -v error -y -i "$in" -vf "$vf" -c:v libx264 -preset slow -b:v ${vk}k -pass 1 -passlogfile "$log" -an -f mp4 /dev/null
ffmpeg -v error -y -i "$in" -vf "$vf" -c:v libx264 -preset slow -b:v ${vk}k -maxrate $((vk*3/2))k -bufsize $((vk*2))k -pass 2 -passlogfile "$log" \
  -c:a aac -b:a 128k -movflags +faststart -map_metadata -1 "$out/$id.mp4"
ffmpeg -v error -y -ss "$(python3 -c "print($dur*0.35)")" -i "$out/$id.mp4" -frames:v 1 -q:v 3 "$out/$id-poster.jpg"
echo "$id: $(du -h "$out/$id.mp4" | cut -f1) at ${vk}k, $(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$out/$id.mp4")"
