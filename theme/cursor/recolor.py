#!/usr/bin/env python3
"""Recolour Bibata Modern SVGs into the palette (theme/palette.json):
gradient body (icons.main -> icons.end), cursor.edge outline, cursor.detail marks."""
import json, os, sys, pathlib, re
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
pal = json.loads((pathlib.Path(__file__).resolve().parent.parent / 'palette.json').read_text())
main, end = pal['icons']['main'], pal['icons']['end']
edge, detail = pal['cursor']['edge'], pal['cursor']['detail']
GRAD = ('<defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1">'
        f'<stop stop-color="{main}"/><stop offset="1" stop-color="{end}"/></linearGradient></defs>')
# os.walk with followlinks: Bibata's animated cursors are symlinked folders
files = [pathlib.Path(d) / n for d, _, ns in os.walk(src, followlinks=True) for n in ns if n.endswith('.svg')]
for f in files:
    s = f.read_text()
    s = re.sub(r'#00FF00', 'url(#vg)', s, flags=re.I)
    s = re.sub(r'#0000FF', edge, s, flags=re.I)
    s = re.sub(r'#FF0000', detail, s, flags=re.I)
    s = re.sub(r'(<svg[^>]*>)', r'\1' + GRAD, s, count=1)
    o = out / f.relative_to(src)
    o.parent.mkdir(parents=True, exist_ok=True)
    o.write_text(s)
print(f"recoloured {len(files)} cursor images")
