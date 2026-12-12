"""Packs the v85 city texture tiles (assets/art-src/ba-c85*.png, docs/CITY-TEXTURES-V85.md) into ONE sheet and a rectangle map (no API call).

  python3 -I tools/build-c85-atlas.py      ->  assets/art/c85-atlas.webp (lossy webp q90 with alpha) and assets/art/c85-atlas.json

Layout (sheet 1536 x 2304): the 36 wall tiles (c85f-*) at 256 px, 6 per row, rows 0-5 (y 0-1535); the 15 roof tiles (c85r-*) at 128 px,
12 per row, y 1536-1791; the 3 cranes (c85crane-*) cut out of their grey background, each fitted (aspect kept, centred) into a 512 px cell, y 1792-2303; the cut-out is tools/c85-cutout.py (the luffing crane's long shadow is cleared by hand).
Order inside each group: the names sorted. The JSON maps each name to [x, y, w, h] on the sheet. Round 2 (12 Dec): a tile that
tools/c85-prep.py has cut to its exact repeat (assets/art-src/c85-prep/<name>.png) is taken from there; the others are only shrunk (Lanczos).
Prints the C85_CUT table for index.html from the cuts' notes (assets/art-src/c85-prep.json).
"""
import os, sys, json, glob, importlib.util
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'art-src'); OUT = os.path.join(ROOT, 'assets', 'art')
spec = importlib.util.spec_from_file_location('genart', os.path.join(ROOT, 'tools', 'gen-art.py')); g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g)
names = lambda pre: sorted(os.path.basename(p)[3:-4] for p in glob.glob(os.path.join(SRC, f'ba-{pre}-*.png')) if os.path.basename(p).count('.') == 1)
W, H = 1536, 2304
spec2 = importlib.util.spec_from_file_location('c85cut', os.path.join(ROOT, 'tools', 'c85-cutout.py')); cc = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(cc)
sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rects = {}
def put(n, size, x, y, cut=False):
    if cut:   # a crane: grey background made transparent, fitted into the cell (aspect kept, centred)
        im = cc.cut(os.path.join(SRC, f'ba-{n}.png'), n.endswith('luff')); s = size / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        ox, oy = x + (size - im.width) // 2, y + (size - im.height) // 2; sheet.alpha_composite(im, (ox, oy)); rects[n] = [ox, oy, im.width, im.height]
    else:
        pp = os.path.join(SRC, 'c85-prep', f'{n}.png')   # (round 2: the tile cut to its exact repeat by tools/c85-prep.py, where there is one)
        im = Image.open(pp if os.path.exists(pp) else os.path.join(SRC, f'ba-{n}.png')).convert('RGB')
        sheet.paste(im.resize((size, size), Image.LANCZOS).convert('RGBA'), (x, y)); rects[n] = [x, y, size, size]
for i, n in enumerate(names('c85f')): put(n, 256, (i % 6) * 256, (i // 6) * 256)
for i, n in enumerate(names('c85r')): put(n, 128, (i % 12) * 128, 1536 + (i // 12) * 128)
for i, n in enumerate(names('c85crane')): put(n, 512, i * 512, 1792, cut=True)
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, 'c85-atlas.webp'), 'WEBP', quality=90, method=6)
json.dump({'sheet': 'c85-atlas.webp', 'w': W, 'h': H, 'tiles': rects}, open(os.path.join(OUT, 'c85-atlas.json'), 'w'), sort_keys=True, separators=(',', ':'))
print(len(rects), 'tiles;', os.path.getsize(os.path.join(OUT, 'c85-atlas.webp')), 'bytes')
# the C85_CUT table for index.html (how each wall tile is laid), from tools/c85-prep.py's notes
pj = os.path.join(SRC, 'c85-prep.json'); P = json.load(open(pj)) if os.path.exists(pj) else {}
cut = {n[3:]: P[n]['lay'] for n in names('c85f') if n in P}
if cut: print('const C85_CUT = {' + ', '.join(f"'{k}':[{', '.join(str(v) for v in cut[k])}]" for k in sorted(cut)) + '};')
