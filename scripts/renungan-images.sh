#!/usr/bin/env bash
# Renders the demo renungan images (db/seeds/images/*.svg) to public/uploads/*.jpg, which is gitignored.
# Needs Google Chrome (ImageMagick's own SVG renderer drops gradients) and ImageMagick.
set -euo pipefail

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
WIDTH=1200
HEIGHT=675
JPEG_QUALITY=85

cd "$(dirname "$0")/.."
mkdir -p public/uploads
work_dir="$(mktemp -d "${TMPDIR:-/tmp}/renungan-images.XXXXXX")"
trap 'rm -rf "$work_dir"' EXIT

for svg in db/seeds/images/*.svg; do
  name="$(basename "${svg%.svg}")"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$work_dir/profile" \
    --window-size="$WIDTH,$HEIGHT" --screenshot="$work_dir/$name.png" "file://$PWD/$svg" >/dev/null 2>&1
  magick "$work_dir/$name.png" -quality "$JPEG_QUALITY" "public/uploads/$name.jpg"
  echo "public/uploads/$name.jpg"
done
