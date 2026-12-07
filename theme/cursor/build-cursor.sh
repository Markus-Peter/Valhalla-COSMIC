#!/usr/bin/bash
# Builds the Valhalla-Cursor theme: Bibata Modern shapes (GPL-3.0), recoloured
# to our gradient body with a pale edge, rendered with rsvg-convert and packed
# into XCursors with clickgen's ctgen (Bibata's own build config).
# Usage: build-cursor.sh <out-icons-dir>
set -euxo pipefail
OUT=$1
HERE=$(cd "$(dirname "$0")" && pwd)
W=$(mktemp -d)
git clone --depth 1 --branch v2.0.7 https://github.com/ful1e5/Bibata_Cursor "${W}/bibata" \
  || git clone --depth 1 https://github.com/ful1e5/Bibata_Cursor "${W}/bibata"
python3 "${HERE}/recolor.py" "${W}/bibata/svg/modern" "${W}/svg"
mkdir -p "${W}/bitmaps"
find "${W}/svg" -name '*.svg' | while read -r f; do
    rsvg-convert -w 256 -h 256 "${f}" -o "${W}/bitmaps/$(basename "${f}" .svg).png"
done
cd "${W}/bibata"
ctgen configs/normal/x.build.toml -p x11 -d "${W}/bitmaps" -n Valhalla-Cursor \
  -c "Valhalla COSMIC cursor (Bibata Modern shapes, recoloured)" -o "${W}/themes"
mkdir -p "${OUT}"
cp -a "${W}/themes/Valhalla-Cursor" "${OUT}/"
cp LICENSE "${OUT}/Valhalla-Cursor/LICENSE"
test -e "${OUT}/Valhalla-Cursor/cursors/left_ptr"
test -e "${OUT}/Valhalla-Cursor/cursors/default"
