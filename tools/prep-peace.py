"""Peace icon options 1210: turns the cut-outs made by tools/gen-art.py (assets/art-src/lb-pe-<dove|hand|flag>.png) into
assets/art/peace-opt-<dove|hand|flag>.webp, trimmed and set on the same 52 x 58 canvas as the side buttons, at 416 x 464 px (sharp at 2x; the page shrinks it). No API call.
usage: python3 -I tools/prep-peace.py"""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'assets', 'art-src'); DST = os.path.join(ROOT, 'assets', 'art')
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
def onto(im, ratio, margin):
    w, h = im.size; W = max(w, h * ratio) * (1 + 2 * margin); H = W / ratio; c = Image.new('RGBA', (round(W), round(H)), (0, 0, 0, 0)); c.paste(im, ((c.width - w) // 2, (c.height - h) // 2)); return c
for n in ('dove', 'hand', 'flag'):
    a = onto(trim(Image.open(os.path.join(SRC, f'lb-pe-{n}.png')).convert('RGBA')), 52 / 58, 0.012)
    for suf, w in (('', 416),):
        h = round(w * a.height / a.width); p = os.path.join(DST, f'peace-opt-{n}{suf}.webp'); a.resize((w, h), Image.LANCZOS).save(p, 'WEBP', quality=90, method=6); print(os.path.relpath(p, ROOT), w, h, os.path.getsize(p) // 1024, 'KB')
