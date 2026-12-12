"""Icons 1211: turns the cut-outs made by tools/gen-art.py (assets/art-src/lb-em-*.png emblems, lb-dp-*.png and lb-pe-dove.png relation icons) into game-ready
candidates in assets/art-src/cand-icons-1211/ (not assets/art: the build is at its file limit; nothing is wired in until the owner picks).
Framed pictures (emblems, relation -f): trimmed and set on the side buttons' 52 x 58 canvas, 416 x 464 px (sharp at 2x). Bold unframed (relation -b): trimmed and
set on a square canvas, 256 x 256 px. Transparent webp and png. No API call.
usage: python3 -I tools/prep-icons-1211.py"""
import os, glob
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'assets', 'art-src'); DST = os.path.join(SRC, 'cand-icons-1211')
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
def onto(im, ratio, margin):
    w, h = im.size; W = max(w, h * ratio) * (1 + 2 * margin); H = W / ratio; c = Image.new('RGBA', (round(W), round(H)), (0, 0, 0, 0)); c.paste(im, ((c.width - w) // 2, (c.height - h) // 2)); return c
os.makedirs(DST, exist_ok=True)
jobs = [(f, 'em-' + os.path.basename(f)[6:-4], 'f') for f in sorted(glob.glob(os.path.join(SRC, 'lb-em-*.png'))) if not f.endswith('.grey.png')]
jobs += [(f, 'dp-' + os.path.basename(f)[6:-4], os.path.basename(f)[-5]) for f in sorted(glob.glob(os.path.join(SRC, 'lb-dp-*.png'))) if not f.endswith('.grey.png')]
jobs += [(os.path.join(SRC, 'lb-pe-dove.png'), 'dp-peace-f', 'f')]
for f, n, k in jobs:
    a = trim(Image.open(f).convert('RGBA'))
    if k == 'f': a = onto(a, 52 / 58, 0.012).resize((416, 464), Image.LANCZOS)
    else: a = onto(a, 1, 0.04).resize((256, 256), Image.LANCZOS)
    a.save(os.path.join(DST, n + '.webp'), 'WEBP', quality=90, method=6); a.save(os.path.join(DST, n + '.png'), optimize=True); print(n, a.size)
