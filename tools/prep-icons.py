"""Icons pass 1210 (docs/ICONS-1210.md): turns the cut-outs made by tools/gen-art.py into the game's small pictures in assets/art/ (no API call).
   sb-home, sb-notes, sb-advisor, sb-relations   the four side buttons (lb-sb-*), trimmed and set on a 52 x 58 canvas, 208 x 232 px
   ic-air (+ @2x)                                the aircraft icon of the badge's type tag (lb-ic-air.v2), a trimmed square, 128 px and 256 px
   ic-dug (+ @2x)                                the dug-in shield (lb-ic-dug), trimmed, 96 px and 192 px wide
usage: python3 -I tools/prep-icons.py"""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC = os.path.join(ROOT, 'assets', 'art-src'); DST = os.path.join(ROOT, 'assets', 'art')
def trim(im):
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); return im.crop(bb)
def onto(im, ratio, margin=0.02):
    """the trimmed picture centred on a transparent canvas of the aspect w/h = ratio, with a small margin"""
    w, h = im.size; W = max(w, h * ratio) * (1 + 2 * margin); H = W / ratio; c = Image.new('RGBA', (round(W), round(H)), (0, 0, 0, 0)); c.paste(im, ((c.width - w) // 2, (c.height - h) // 2)); return c
def save(im, name, w):
    h = round(w * im.height / im.width); p = os.path.join(DST, name + '.webp'); im.resize((w, h), Image.LANCZOS).save(p, 'WEBP', quality=90, method=6); print(os.path.relpath(p, ROOT), w, h, os.path.getsize(p) // 1024, 'KB')
for n in ('home', 'notes', 'advisor', 'relations'):
    save(onto(trim(Image.open(os.path.join(SRC, f'lb-sb-{n}.png')).convert('RGBA')), 52 / 58, 0.012), f'sb-{n}', 208)
a = onto(trim(Image.open(os.path.join(SRC, 'lb-ic-air.v2.png')).convert('RGBA')), 1.0, 0.0)
save(a, 'ic-air', 128); save(a, 'ic-air@2x', 256)
d = onto(trim(Image.open(os.path.join(SRC, 'lb-ic-dug.png')).convert('RGBA')), 1 / 1.14, 0.0)
save(d, 'ic-dug', 96); save(d, 'ic-dug@2x', 192)
