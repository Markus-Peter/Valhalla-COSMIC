#!/usr/bin/env python3
"""Recolour Bibata Modern SVGs into the Valhalla palette: gradient body, pale edge, dark details."""
import sys, pathlib, re
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
GRAD = ('<defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1">'
        '<stop stop-color="#4c6ef5"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>')
for f in src.rglob('*.svg'):
    s = f.read_text()
    s = re.sub(r'#00FF00', 'url(#vg)', s, flags=re.I)
    s = re.sub(r'#0000FF', '#eef0ff', s, flags=re.I)
    s = re.sub(r'#FF0000', '#1b1f2e', s, flags=re.I)
    s = re.sub(r'(<svg[^>]*>)', r'\1' + GRAD, s, count=1)
    o = out / f.relative_to(src)
    o.parent.mkdir(parents=True, exist_ok=True)
    o.write_text(s)
