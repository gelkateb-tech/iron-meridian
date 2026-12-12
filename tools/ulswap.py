# Step 1c, part C (owner answer 7, 11 Dec): the redrawn level-1 side pictures (assets/art-src/rd2-<unit>-<doctrine>.webp, else rd-) swapped into the card
# atlases (assets/art/ula-<unit>-pic.webp); every other picture of the atlas is kept as it is there (most of their sources are no longer in assets/art-src).
# The cut is prep-art.py's own (IS-Net for aircraft: ISNET=<isnet-general-use.onnx>). Anti-Air Gun and APC have no card pictures.
# usage: ISNET=<model> python3 -I tools/ulswap.py <repo> <out art dir> <out table dir>   (then copy the -pic.webp files and the tables in; the scene atlases do not change)
import sys, os, json, importlib.util, tempfile
import numpy as np
from PIL import Image
R, OUT, MAN = sys.argv[1:4]; CHECK = len(sys.argv) > 4   # (a 4th argument: only compare the cut of three existing sources with their atlas pictures)
def load(name, path, argv=None):
    if argv: sys.argv = argv
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
argv0 = list(sys.argv)
PA = load('prepart', f'{R}/tools/prep-art.py', ['prep-art.py', f'{R}/assets/art-src', tempfile.mkdtemp(), 'nothing'])
UA = load('ulatlas', f'{R}/tools/ulatlas.py'); sys.argv = argv0
SRC = f'{R}/assets/art-src'
def cut(f, unit):
    im = Image.open(f)
    pale = unit in PA.PALE_UNITS; kw = dict(sd=34, sch=8, grad=4, dark=45) if pale else {}
    c = PA.ul_net_cut(f) if pale else None
    if c is None: c = PA.ul_cut(im, **kw)
    c = c.crop(c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); c.thumbnail((512, 512), Image.LANCZOS); return c
def cells(unit):
    M = json.load(open(f'{SRC}/ul-atlas/{unit}.json')); pics = {}
    for kind in ('pic', 'scene'):
        if kind not in M: continue
        A = Image.open(f'{R}/assets/art/ula-{unit}-{kind}.webp').convert('RGBA' if kind == 'pic' else 'RGB')
        for k, (x, y, w, h) in M[kind][2].items(): pics[f'ul-{unit}-{k}'] = A.crop((x, y, x + w, y + h))
    return pics
if CHECK:   # the cut of an existing source next to the atlas's own picture
    for u, g in [('awacs', 'nato'), ('spec', 'nato'), ('jam', 'east')]:
        f = f'{SRC}/ul-{u}-{g}-1-side.webp'
        if not os.path.exists(f): print('no source', f); continue
        a = cut(f, u); b = cells(u)[f'ul-{u}-{g}-1-side']
        print(u, g, a.size, b.size, end=' ')
        if a.size == b.size: d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)); print('rgb diff %.2f alpha diff %.2f' % (d[..., :3].mean(), d[..., 3].mean()))
        else: print('size differs')
    sys.exit()
names = sorted({f[3:-5] if f.startswith('rd-') else f[4:-5] for f in os.listdir(SRC) if (f.startswith('rd-') or f.startswith('rd2-')) and f.endswith('.webp') and f.count('-') == 2})
by = {}
for n in names:
    u, g = n.split('-')
    if not os.path.exists(f'{SRC}/ul-atlas/{u}.json') or u in ('maa', 'apc'): print('no card', n); continue
    p = f'{SRC}/rd2-{n}.webp' if os.path.exists(f'{SRC}/rd2-{n}.webp') else f'{SRC}/rd-{n}.webp'
    by.setdefault(u, []).append((g, p))
MIRROR = {'bomb-east', 'mpa-nato', 'jam-nato'}   # drawn facing lower left; every card picture faces lower right
os.makedirs(OUT, exist_ok=True)
for u, L in sorted(by.items()):
    pics = cells(u)
    for g, p in L:
        k = f'ul-{u}-{g}-1-side'; assert k in pics, k
        pics[k] = cut(p, u)
        if n_ := f'{u}-{g}' in MIRROR: pics[k] = pics[k].transpose(Image.FLIP_LEFT_RIGHT)
        pics[k].save(f'{OUT}/new-{u}-{g}.png'); print('swap', k, '<-', os.path.basename(p), pics[k].size)
    UA.pack_unit(u, pics, OUT, MAN)
