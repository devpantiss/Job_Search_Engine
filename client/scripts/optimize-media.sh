#!/bin/bash
# Makes web versions of the real photos and the hero videos. Needs ffmpeg.
# Photos: assets-src/photos/*.jpg -> public/media/photos/<name>-800.jpg and -1600.jpg
set -e
cd "$(dirname "$0")/.."
out=public/media/photos
mkdir -p "$out"
for src in assets-src/photos/*.jpg; do
  name=$(basename "$src" .jpg)
  for w in 800 1600; do
    ffmpeg -loglevel error -y -i "$src" -vf "scale='min($w,iw)':-2" -q:v 5 "$out/$name-$w.jpg"
  done
done
# Videos: small H.264, no sound, fast start. Originals stay in git history.
v=public/media/video
mkdir -p "$v"
if [ -f assets-src/video/world_globe.mp4 ]; then
  ffmpeg -loglevel error -y -i assets-src/video/world_globe.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 30 -preset slow -movflags +faststart "$v/globe.mp4"
  ffmpeg -loglevel error -y -ss 2 -i assets-src/video/world_globe.mp4 -frames:v 1 -vf scale=1600:-2 -q:v 5 "$v/globe-poster.jpg"
fi
if [ -f assets-src/video/workers.mp4 ]; then
  ffmpeg -loglevel error -y -i assets-src/video/workers.mp4 -t 5.8 -an -vf scale=1280:-2 -c:v libx264 -crf 27 -preset slow -movflags +faststart "$v/workers.mp4"
  ffmpeg -loglevel error -y -i assets-src/video/workers.mp4 -frames:v 1 -vf scale=1600:-2 -q:v 5 "$v/workers-poster.jpg"
fi
if [ -f assets-src/video/employer.mp4 ]; then
  # Only the steel-pour opening; later shots show shipping-line brands.
  ffmpeg -loglevel error -y -i assets-src/video/employer.mp4 -t 5.6 -an -c:v libx264 -crf 25 -preset slow -movflags +faststart "$v/employer.mp4"
  ffmpeg -loglevel error -y -ss 1 -i assets-src/video/employer.mp4 -frames:v 1 -q:v 4 "$v/employer-poster.jpg"
fi
