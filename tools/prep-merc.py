"""The Mercenary Outpost's build-menu cards (docs/MERCENARIES.md 7; Gemini batch d of 3 December 2026): assets/art/b-mercenary-outpost-<n>.webp,
320 x 320 RGBA like the other b-* cards, made from the same Gemini picture as the map picture bn-merc-<n> (assets/art-src/ba-v2-merc-<n>.webp),
so both cost nothing more. The background is cut away exactly as for the map picture (tools/cutout-angled.py's cut: the grey goes, the
outpost's own soft shadow stays as a see-through dark layer), then the cut-out is fitted, centred, into the square with a small margin.
(The same method as the Local Industry's cards on the art-gemini-1203 branch.)

  python3 -I tools/prep-merc.py [assets/art-src] [assets/art] [--old]
Since the merge into dev-1209 (9 December 2026) the cards are cut from the outpost in the Army Base look (all buildings step 2,
assets/art-src/ba-ab-merc-outpost-<n>.png, the same pictures as the map's bn-merc-<n>; the owner's plan of 3 December: the outpost is "redone
here"). --old makes them from the first pictures, the walled compound of Gemini batch d (ba-v2-merc-<n>.webp), as on branch merc-build.
The map pictures first: python3 -I tools/cutout-angled.py assets/art-src assets/art ba-v2-merc-1 ba-v2-merc-2 ba-v2-merc-3 --v2 --meta=tools/bn-meta.json --embed
then python3 -I tools/bn-foot.py assets/art --embed (the game's BNMETA and BNFOOT tables).
"""
import sys, os, importlib.util
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if len(ARGS) > 0 else os.path.join(HERE, '..', 'assets', 'art-src')
OUT = ARGS[1] if len(ARGS) > 1 else os.path.join(HERE, '..', 'assets', 'art')
CARD, MARGIN = 320, 0.04   # the card's side (px, as b-arms-industry-*) and its empty margin (fraction of the side)

def cutter():
    """tools/cutout-angled.py's cut(), loaded as a module (its SRC and OUT come from argv at import: given here, nothing is written)"""
    a0 = sys.argv; sys.argv = ['cutout-angled.py', SRC, OUT]
    try:
        spec = importlib.util.spec_from_file_location('cutout_angled', os.path.join(HERE, 'cutout-angled.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    finally: sys.argv = a0
    return m.cut

def main():
    cut = cutter()
    old = '--old' in sys.argv
    for n in (1, 2, 3):
        f = os.path.join(SRC, f'ba-v2-merc-{n}.webp' if old else f'ba-ab-merc-outpost-{n}.png')
        if not os.path.exists(f): print('missing', f); continue
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        rgba = cut(a, f'merc-{n}' if old else f'ab-merc-outpost-{n}')[0]
        al = rgba[..., 3]; ys, xs = np.nonzero(al > 8)
        crop = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        inner = round(CARD*(1 - 2*MARGIN)); sc = inner/max(crop.shape[:2])
        W, H = max(1, round(crop.shape[1]*sc)), max(1, round(crop.shape[0]*sc))
        im = Image.fromarray(crop.round().astype(np.uint8), 'RGBA').convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
        card = Image.new('RGBA', (CARD, CARD), (0, 0, 0, 0)); card.paste(im, ((CARD - W)//2, (CARD - H)//2))
        dst = os.path.join(OUT, f'b-mercenary-outpost-{n}.webp'); card.save(dst, 'WEBP', quality=88, method=6, alpha_quality=100)
        print(os.path.relpath(dst), card.size, f'{os.path.getsize(dst)//1024} KB')

if __name__ == '__main__':
    main()
