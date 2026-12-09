"""Research icon atlases: the 103 research pictures assets/art/ri-<key>.webp (256x256, RGB) packed into a few lossless webp sheets, so the game ships 4 files instead of
103 (the artifact host holds at most 511 files per version; tools/build.js fails a build of more than 500).
  assets/art/ria-cat.webp   the 9 category pictures (ri-cat-*)
  assets/art/ria-unit.webp  the unit unlock pictures (ri-u_*)
  assets/art/ria-up1.webp, ria-up2.webp   every other research picture (upgrades, missile lines, tech), split in two by name
  assets/art-src/ri-atlas.json   where every picture sits: {"<sheet>": [W, H, {"<key>": [x, y], ...}]} (every picture is 256x256)
The sheets are LOSSLESS (webp lossless), so every pixel is the decoded pixel of the single file: nothing the page shows changes. Layout as in tools/ulatlas.py: each picture in a
288 px slot, 8 slots across, with a 16 px margin that repeats its own edge pixels, so no scale or filter mixes a neighbour in. The single files stay in assets/art (the source
of these sheets; tools/build.js leaves them out of the builds). ri-u_int (the Interceptor, which left the game) is not packed, as in the builds.
The page cuts a picture out of its sheet by the table (RI_MAN in index.html, written by tools/ul-manifest.js: tools/build.js and tools/mkpage.sh).
usage: python3 -I tools/riatlas.py   (run from the repository root again whenever an ri-*.webp is added or changed; tools/build.js fails when a file is missing from the table)
"""
import os, re, json, glob, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ART, MAN = os.path.join(ROOT, 'assets', 'art'), os.path.join(ROOT, 'assets', 'art-src', 'ri-atlas.json')
GONE = {'u_int'}
PIC, PAD, COLS = 256, 16, 8
SLOT = PIC + 2*PAD

def sheets(keys):
    cat = [k for k in keys if k.startswith('cat-')]; uni = [k for k in keys if k.startswith('u_')]
    up = [k for k in keys if k not in cat and k not in uni]; h = (len(up) + 1)//2
    return {'ria-cat': cat, 'ria-unit': uni, 'ria-up1': up[:h], 'ria-up2': up[h:]}

def main():
    keys = sorted(re.match(r'ri-(.+)\.webp$', os.path.basename(f)).group(1) for f in glob.glob(os.path.join(ART, 'ri-*.webp')))
    keys = [k for k in keys if k not in GONE]; man = {}
    for name, ks in sheets(keys).items():
        if not ks: continue
        rows = (len(ks) + COLS - 1)//COLS; cols = min(COLS, len(ks)); W, H = cols*SLOT, rows*SLOT
        A = np.zeros((H, W, 3), np.uint8); cells = {}
        for i, k in enumerate(ks):
            im = Image.open(os.path.join(ART, f'ri-{k}.webp')).convert('RGB')
            if im.size != (PIC, PIC): sys.exit(f'ri-{k}.webp is {im.size}, expected {PIC}x{PIC}')
            x, y = i % COLS*SLOT, i//COLS*SLOT
            A[y:y + SLOT, x:x + SLOT] = np.pad(np.asarray(im), ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
            cells[k] = [x + PAD, y + PAD]
        f = os.path.join(ART, name + '.webp'); Image.fromarray(A, 'RGB').save(f, 'WEBP', lossless=True, quality=100, method=6)
        man[name] = [W, H, cells]; print(f'{name}: {len(ks)} pictures, {W}x{H}, {os.path.getsize(f)//1024} KB')
    os.makedirs(os.path.dirname(MAN), exist_ok=True)
    with open(MAN, 'w') as fh: json.dump(man, fh, separators=(',', ':'), sort_keys=True)

main()
