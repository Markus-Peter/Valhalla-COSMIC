#!/usr/bin/bash
# Builds one cursor theme per palette (theme/palettes/*.json, name from its
# "cursor_theme"): Bibata Modern shapes (GPL-3.0), recoloured to the palette's
# gradient body and edge, rendered with rsvg-convert and packed into XCursors
# with clickgen's ctgen (Bibata's own build config).
# Usage: build-cursor.sh <out-icons-dir>
set -euxo pipefail
OUT=$1
HERE=$(cd "$(dirname "$0")" && pwd)
W=$(mktemp -d)
git clone --depth 1 --branch v2.0.7 https://github.com/ful1e5/Bibata_Cursor "${W}/bibata" \
  || git clone --depth 1 https://github.com/ful1e5/Bibata_Cursor "${W}/bibata"
mkdir -p "${OUT}"
for pal in "${HERE}"/../palettes/*.json; do
    name=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["cursor_theme"])' "${pal}")
    rm -rf "${W}/svg" "${W}/bitmaps" "${W}/themes"
    python3 "${HERE}/recolor.py" "${W}/bibata/svg/modern" "${W}/svg" "${pal}"
    mkdir -p "${W}/bitmaps"
    find "${W}/svg" -name '*.svg' -print0 | xargs -0 -P "$(nproc)" -I{} sh -c \
        'rsvg-convert -w 256 -h 256 "$1" -o "$2/$(basename "$1" .svg).png"' _ {} "${W}/bitmaps"
    (cd "${W}/bibata" && ctgen configs/normal/x.build.toml -p x11 -d "${W}/bitmaps" -n "${name}" \
        -c "Valhalla cursor ${name} (Bibata Modern shapes, recoloured)" -o "${W}/themes")
    cp -a "${W}/themes/${name}" "${OUT}/"
    cp "${W}/bibata/LICENSE" "${OUT}/${name}/LICENSE"
    test -e "${OUT}/${name}/cursors/left_ptr"
    test -e "${OUT}/${name}/cursors/watch"
done
ls "${OUT}"
