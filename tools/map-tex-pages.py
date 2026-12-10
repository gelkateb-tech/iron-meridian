"""Step 1b: the owner's pick (2026-12-10 01:41: "the warmer game look (c), with the mountain add-on at the close zooms") as in-game texture
pages for the test areas (Ankara, the Amazon, the Caucasus).

Each area gets five pictures, one a sharpness level, each a world-space rectangle in the game's own projection:
- r 1.25, 2.5, 5 texels a map unit, from the 1' data (the shippable world data), over the 24-degree crop
- r 10, 20, from the 15" data (the mountain add-on), over the 4-degree crop round the place
Each level is made exactly like the approved sheets: the data into the projection, way (c) (tools/map-tex-test.py: natural colours, snow
line, bare rock, the Gemini ground swatches in world space), lit in Blender with the relief raised as for that level's ground size
(tools/map-tex-blender.py; in tiles with an overlap, so shadows cross the tile edges), then the warm game grade (tools/map-tex-grade.py 'g').
The water is then filled with the nearest land colour: the game draws all water itself (its own coast, lakes and rivers), and the page
is drawn clipped to the game's land, so the land always meets the game's sea. The outer edge fades out (alpha), so a test area blends into
today's ground.

usage: python3 -I tools/map-tex-pages.py <data folder> [area ...]
Output: assets/maptex/<area>-<r>.webp and the table for index.html (MTX_PAGES) printed and written to .shots-zoom/tex/pages.json
"""
import importlib.util, json, math, os, sys, time
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def mod(name, f):
    sp = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'tools', f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
MT = mod('mtt', 'map-tex-test.py'); GR = mod('mtg2', 'map-tex-grade.py')
P = MT.P; OUT = os.path.join(ROOT, 'assets', 'maptex'); TMP = os.path.join(ROOT, '.shots-zoom', 'tex', 'pages')
LEVELS = [(1.25, '24'), (2.5, '24'), (5, '24'), (10, '15'), (20, '15')]
TILE, MARG = 1024, 64

def miller(lat): return 1.25*np.log(np.tan(np.pi/4 + 0.4*np.radians(lat)))
def wx_of(lon): return P['OX'] + ((lon - P['lon0'])/360*P['W'] - 0.5)*P['HS']*P['SQ3']
def wy_of(lat): return P['OY'] + (P['YMAX'] - miller(lat))/(P['YMAX'] - P['YMIN'])*(P['H'] - 1)*P['HS']*1.5

def rect(bb, inset):
    """the world rectangle (whole map units) inside a data crop (north, south, west, east), inset by `inset` degrees"""
    n, s, w, e = bb; n -= inset; s += inset; w += inset; e -= inset
    return math.ceil(float(wx_of(w))), math.ceil(float(wy_of(n))), math.floor(float(wx_of(e))), math.floor(float(wy_of(s)))

def render_tiled(h, alb, mpp, path):
    """MT.render in tiles of at most TILE px with a MARG px overlap (shadows and light cross the joins), put back together"""
    H, Wd = h.shape; out = np.zeros((H, Wd, 3), np.float32)
    ys = list(range(0, H, TILE)); xs = list(range(0, Wd, TILE))
    for y0 in ys:
        for x0 in xs:
            a0, b0 = max(0, y0 - MARG), max(0, x0 - MARG); a1, b1 = min(H, y0 + TILE + MARG), min(Wd, x0 + TILE + MARG)
            tp = path[:-4] + f'-t{y0}-{x0}.png'; MT.render(h[a0:a1, b0:b1], alb[a0:a1, b0:b1], mpp, tp)
            t = np.asarray(Image.open(tp).convert('RGB')).astype(np.float32)/255; os.remove(tp)
            out[y0:min(H, y0 + TILE), x0:min(Wd, x0 + TILE)] = t[y0 - a0:y0 - a0 + min(TILE, H - y0), x0 - b0:x0 - b0 + min(TILE, Wd - x0)]
    return out

def up(a, h, w):
    """a (h2 x w2 [x c]) smoothly enlarged to h x w (bilinear, centres aligned)"""
    if a.ndim == 2: return np.asarray(Image.fromarray(a.astype(np.float32)).resize((w, h), Image.BILINEAR))
    return np.stack([up(a[..., i], h, w) for i in range(a.shape[2])], -1)

def fill(img, hole):
    """holes filled smoothly from the nearest known pixels (push-pull: averaged down a pyramid, filled back up with smooth enlarging)"""
    known = (~hole).astype(np.float32); levels = []; a = img*known[..., None]; k = known
    while min(k.shape) > 2:
        levels.append((a, k)); h, w = k.shape; h2, w2 = (h + 1)//2, (w + 1)//2
        pa = np.zeros((h2*2, w2*2, 3), np.float32); pk = np.zeros((h2*2, w2*2), np.float32); pa[:h, :w] = a; pk[:h, :w] = k
        a = pa.reshape(h2, 2, w2, 2, 3).sum((1, 3)); k = pk.reshape(h2, 2, w2, 2).sum((1, 3))
        nz = k > 0; a[nz] /= k[nz][:, None]; k = np.minimum(k, 1); a *= k[..., None]
    cur = a/np.maximum(k, 1e-6)[..., None]
    for a, k in reversed(levels):
        h, w = k.shape; u = up(cur, h, w); c = a/np.maximum(k, 1e-6)[..., None]
        cur = c*k[..., None] + u*(1 - k[..., None])
    return np.where(hole[..., None], cur, img)

def grow(m, n):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m

def page(src, area, r, tier, bb):
    t0 = time.time(); x0, y0, x1, y1 = rect(bb, 0.6 if tier == '24' else 0.08)
    w, h = round((x1 - x0)*r), round((y1 - y0)*r)
    gx = x0 + (np.arange(w) + 0.5)/r; gy = y0 + (np.arange(h) + 0.5)/r; WX, WY = np.meshgrid(gx, gy); lon, lat = MT.lonlat(WX, WY)
    mpp = (1/r)*360/(P['W']*P['HS']*P['SQ3'])*111320*math.cos(math.radians(float(lat.mean())))   # (metres of ground per texel, east-west)
    hgt, col = src.sample(lon, lat, mpp); a, water, snow, rock, wts = MT.albedo_a(hgt, col, lat, mpp); cc = MT.albedo_c(a, lon, lat, mpp, water, snow, rock, wts)
    lit = render_tiled(hgt, cc, mpp, os.path.join(TMP, f'{area}-{r}.png'))
    g = GR.grade(lit, False, 7 + int(r*4))
    g = fill(g, grow(water, 2))                                              # (the game draws every water itself: the water and its shore
                                                                             #  texels are filled from the land next to them)
    # the outer edge fades out over 12% of the shorter side (a smooth step), so the test area blends into today's ground
    fe = max(4, round(0.12*min(w, h))); ex = np.minimum(np.arange(w), np.arange(w)[::-1]) + 0.5; ey = np.minimum(np.arange(h), np.arange(h)[::-1]) + 0.5
    al = np.minimum(np.clip(ex/fe, 0, 1)[None, :], np.clip(ey/fe, 0, 1)[:, None]); al = al*al*(3 - 2*al)
    rgba = np.concatenate([np.clip(g, 0, 1), al[..., None]], -1)
    os.makedirs(OUT, exist_ok=True); fn = f'{area}-{str(r).replace(".", "_")}.webp'
    Image.fromarray((rgba*255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(OUT, fn), 'WEBP', quality=82, method=6)
    row = dict(f=fn, a=area, r=r, x=x0, y=y0, w=x1 - x0, h=y1 - y0, px=[w, h], m_per_px=round(mpp), data=src.used, bytes=os.path.getsize(os.path.join(OUT, fn)), sec=round(time.time() - t0))
    print(row, flush=True); return row

def run(D, areas):
    B = MT.readme_bounds(D); os.makedirs(TMP, exist_ok=True); rows = []
    jf = os.path.join(ROOT, '.shots-zoom', 'tex', 'pages.json'); old = json.load(open(jf)) if os.path.exists(jf) else []
    for area in areas:
        src = MT.Src(D, area)
        for r, tier in LEVELS:
            bb = B[f'{area}-elev60s-24.png' if tier == '24' else f'{area}-elev15s.png']; rows.append(page(src, area, r, tier, bb))
    rows = [o for o in old if o['a'] not in areas] + rows; json.dump(rows, open(jf, 'w'), indent=1)
    print('const MTX_PAGES = [' + ', '.join(f"['{o['a']}', {o['r']}, {o['x']}, {o['y']}, {o['w']}, {o['h']}]" for o in rows) + '];')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit()
    run(a[0], a[1:] or ['ankara', 'amazon', 'caucasus'])
