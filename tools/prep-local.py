"""The Local Industry's build-menu cards (D18; Gemini batch of 3 December 2026): assets/art/b-local-industry-<n>.webp, 320 x 320 RGBA like
the other b-* cards, made from the same Gemini picture as the map picture bn-local-<n> (assets/art-src/ba-v2-local-industry-<n>.webp), so
both cost nothing more. The background is cut away exactly as for the map picture (tools/cutout-angled.py's cut: the grey goes, the
building's own soft shadow stays as a see-through dark layer), then the cut-out is fitted, centred, into the square with a small margin.

  python3 -I tools/prep-local.py [assets/art-src] [assets/art] [--embed]
The map pictures first: python3 -I tools/cutout-angled.py assets/art-src assets/art ba-v2-local-industry-1 ba-v2-local-industry-2 ba-v2-local-industry-3
--v2 --meta=tools/bn-meta.json (no --embed: the game does not show them yet). --embed then writes their metadata and footprints (tools/bn-meta.json,
tools/bn-foot.py) into index.html's ?li=1 test switch as LI_META and LI_FOOT, so the game's BNMETA and BNFOOT tables stay as they are.
"""
import sys, os, re, json, importlib.util
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = ARGS[0] if len(ARGS) > 0 else os.path.join(HERE, '..', 'assets', 'art-src')
OUT = ARGS[1] if len(ARGS) > 1 else os.path.join(HERE, '..', 'assets', 'art')
CARD, MARGIN = 320, 0.04   # the card's side (px, as b-arms-industry-*) and its empty margin (fraction of the side)

def cutter():
    """tools/cutout-angled.py's cut(), loaded as a module (its SRC and OUT come from argv at import: given here, nothing is written)"""
    return load('cutout-angled.py', 'cutout_angled', ['cutout-angled.py', SRC, OUT]).cut

def load(fn, name, argv=None):
    a0 = sys.argv
    if argv: sys.argv = argv
    try:
        spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, fn)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    finally: sys.argv = a0
    return m

def embed():
    """LI_META and LI_FOOT (the bn-local-* rows of tools/bn-meta.json and their tools/bn-foot.py footprints) into index.html's test switch"""
    meta = json.load(open(os.path.join(HERE, 'bn-meta.json'))); foot = load('bn-foot.py', 'bn_foot').foot
    M = {k: v for k, v in sorted(meta.items()) if k.startswith('bn-local-')}
    F = {k: foot(os.path.join(OUT, k + '.webp')) for k in M}
    line = 'const LI_META = ' + json.dumps(M, separators=(',', ':')) + ', LI_FOOT = ' + json.dumps(F, separators=(',', ':')) + ';'
    page = os.path.join(HERE, '..', 'index.html'); src = open(page, encoding='utf8').read()
    src, n = re.subn(r'^const LI_META = \{.*\};$', lambda m: line, src, count=1, flags=re.M)
    if n != 1: sys.exit('LI_META line not found in index.html')
    open(page, 'w', encoding='utf8').write(src); print('LI_META, LI_FOOT embedded:', ', '.join(M))

def main():
    if '--embed' in sys.argv: embed(); return
    cut = cutter()
    for n in (1, 2, 3):
        f = os.path.join(SRC, f'ba-v2-local-industry-{n}.webp')
        if not os.path.exists(f): print('missing', f); continue
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        rgba = cut(a, f'local-industry-{n}')[0]
        al = rgba[..., 3]; ys, xs = np.nonzero(al > 8)
        crop = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        inner = round(CARD*(1 - 2*MARGIN)); sc = inner/max(crop.shape[:2])
        W, H = max(1, round(crop.shape[1]*sc)), max(1, round(crop.shape[0]*sc))
        im = Image.fromarray(crop.round().astype(np.uint8), 'RGBA').convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
        card = Image.new('RGBA', (CARD, CARD), (0, 0, 0, 0)); card.paste(im, ((CARD - W)//2, (CARD - H)//2))
        dst = os.path.join(OUT, f'b-local-industry-{n}.webp'); card.save(dst, 'WEBP', quality=88, method=6, alpha_quality=100)
        print(os.path.relpath(dst), card.size, f'{os.path.getsize(dst)//1024} KB')

if __name__ == '__main__':
    main()
