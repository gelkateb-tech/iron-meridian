"""How large a unit's side view may be drawn so its picture stays INSIDE a research diamond (owner 2026-12-02, C16: "Keep every picture inside its box").
For every side view (-side) in the unit look atlases (assets/art-src/ul-atlas/<unit>.json, assets/art/ula-<unit>-pic.webp) it measures the picture's own shape
(pixels with alpha >= 40) from the cell's centre: q = the largest |dx| + |dy| of a shape pixel, as a share of the cell's width. A picture drawn w px wide and centred on
a diamond of half-diagonal R stays inside it when w * q <= R. The page reads the table as UL_FIT (index.html, the line this tool rewrites) and caps each research picture's
width by it (.rk-cut, --q).
usage:  python3 -I tools/rk-fit.py            (rewrites the UL_FIT line of index.html)"""
import os, json, glob, math, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'assets', 'art-src', 'ul-atlas', '*.json'))):
    u = os.path.basename(f)[:-5]; T = json.load(open(f))
    if 'pic' not in T: continue
    A = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'art', f'ula-{u}-pic.webp')).convert('RGBA'))
    for k, (x, y, w, h) in sorted(T['pic'][2].items()):
        if not k.endswith('-side'): continue
        a = A[y:y + h, x:x + w, 3]; ys, xs = np.nonzero(a >= 40)
        if not len(xs): continue
        d = np.abs(xs + .5 - w/2) + np.abs(ys + .5 - h/2)
        out.setdefault(u, {})[k[:-5]] = math.ceil(float(d.max())/w*1000)/1000
line = 'const UL_FIT = ' + json.dumps(out, separators=(',', ':')) + ';   // (tools/rk-fit.py: each side view\'s shape, the largest |dx| + |dy| from its centre as a share of its width)'
p = os.path.join(ROOT, 'index.html'); s = open(p, encoding='utf-8').read()
s2, n = re.subn(r'^const UL_FIT = .*$', lambda m: line, s, count=1, flags=re.M)
if not n: raise SystemExit('no UL_FIT line in index.html')
open(p, 'w', encoding='utf-8').write(s2); print(sum(len(v) for v in out.values()), 'pictures,', len(line), 'bytes')
