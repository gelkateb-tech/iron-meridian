"""The sharp shrink for the redone rank insignia (owner, 2026-12-04: "Make them big, then shrink them sharp").
From the 1K cut-out that tools/gen-art.py saves (assets/art-src/rk2-NN.png, transparent) to small, crisp pictures:
  1. trim to the insignia and centre it on a square with a 4 percent margin (the same for every rank, so they line up);
  2. shrink in ONE step with Pillow's Lanczos filter on premultiplied alpha (RGBa), so the dark outline does not bleed a grey halo into
     the transparent edge (Lanczos looks at every source pixel under the new one, which keeps thin bands sharp instead of skipping them);
  3. an unsharp mask on the colour, sized to the picture (radius 0.5 px at 24-32 px, 0.7 px at 48-64 px, 0.9 px above), to win back the
     contrast the shrink spreads out;
  4. a slightly steeper alpha edge (one pixel of soft edge, not two), so the silhouette stays crisp on dark and light;
  5. saved as LOSSLESS webp (lossy webp smears colour at 24 px).
usage: python3 -I tools/rk-shrink.py <cut-out.png> <out dir> [<name>]   -> <name>-<px>.webp for 24 32 48 64 96 and @2x (48 64 96 128 192), and <name>-512.webp
"""
import sys, os
from PIL import Image, ImageFilter

SIZES = (24, 32, 48, 64, 96)

def square(im, margin=0.04):
    im = im.convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); im = im.crop(bb)
    side = round(max(im.size) * (1 + 2 * margin)); sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2)); return sq

def shrink(sq, px):
    r = sq.convert('RGBa').resize((px, px), Image.LANCZOS).convert('RGBA')
    rad, pct = (0.5, 90) if px <= 32 else (0.7, 80) if px <= 64 else (0.9, 70)
    rgb = r.convert('RGB').filter(ImageFilter.UnsharpMask(radius=rad, percent=pct, threshold=2))
    a = r.getchannel('A').point(lambda v: max(0, min(255, round((v - 128) * 1.18 + 128))))
    out = rgb.convert('RGBA'); out.putalpha(a); return out

def main(a):
    if len(a) < 2: print(__doc__); return
    src, out = a[0], a[1]; name = a[2] if len(a) > 2 else os.path.splitext(os.path.basename(src))[0]
    os.makedirs(out, exist_ok=True); sq = square(Image.open(src))
    for px in SIZES:
        for k, suf in ((1, ''), (2, '@2x')):
            p = os.path.join(out, f'{name}-{px}{suf}.webp'); shrink(sq, px * k).save(p, 'WEBP', lossless=True, quality=100, method=6)
    shrink(sq, 512).save(os.path.join(out, f'{name}-512.webp'), 'WEBP', quality=92, method=6)   # (a big one for sheets and the end screens)
    print(f'{name}: {", ".join(str(s) for s in SIZES)} px and @2x in {out}')

if __name__ == '__main__': main(sys.argv[1:])
