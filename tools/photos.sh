#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"/..
for i in 1 2 3; do
  input="$1/IMG_$((1468+i)).jpeg"
  convert "$input" -auto-orient -colorspace sRGB -resize '1560x1560>' -strip -sampling-factor 4:4:4 -quality 89 -interlace Plane "dist/photo-$i.jpg"
  identify -format '%f %wx%h\n' "dist/photo-$i.jpg"
done
echo 'window.photos = ["photo-1.jpg", "photo-2.jpg", "photo-3.jpg"]' > dist/photos.js
