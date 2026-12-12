"""Cuts each v85 city texture picture (assets/art-src/ba-c85f-*.png, ba-c85r-*.png) into its exact repeat (round 2, docs/CITY-TEXTURES-V85.md
"Round 2"; no API call). Gemini's walls are regular but rarely tile at the square's edges (a cut parapet, a half window, a storey too many), so
the repeat is measured in the picture itself and cut out whole:

- a wall of storeys and bays (all but houses and shops): the storey height and bay width are found from the picture's own rhythm (the
  autocorrelation of its rows' and columns' brightness), and a block of exactly 2 storeys by 2 bays is cut from its middle, its edges in the
  light wall between the window rows and between the windows (so a wall's foot is a floor line, not a cut window); the block repeats with no
  seam because it is exactly one rhythm long each way. Laid as 2 storeys by 2 bays (C85_CUT [2, 0, 256, 2, 0]).
- a house or a shop (two storeys, the ground floor in the bottom half): the line between the storeys is found near the middle; the upper storey
  (or, where more than one storey is drawn above the ground floor, GF_MULTI, the one just above it, by the upper part's rhythm) becomes the band that repeats (top half of the tile, its top and bottom edges blended into each other over a few rows so it repeats with no
  seam), the ground floor the bottom half, drawn once at a wall's foot (C85_CUT [bays, 0, 128, 1, 128]: houses 2 bays, shops 4 window bays).
  The left and right edges are blended into each other over a narrow strip.
- a wall whose storey is too tall to measure (the warehouse wall: two storeys in the picture) is used whole, its edges blended, laid as asked.
- a roof: its rhythm (rows of tiles, sheets, joints, a grid of tanks) is found both ways and a whole number of repeats cut from the middle; a roof
  with no clear rhythm keeps the whole picture, made seamless by blending it with itself shifted by half (only its edges change).

  python3 -I tools/c85-prep.py [name ...]   ->  assets/art-src/c85-prep/<name>.png (walls 256 px, roofs 128 px) and assets/art-src/c85-prep.json
                                              (each tile's source picture, rhythm found, cut and how it is laid)
The source of each name is its newest picture (ba-<name>.vN.png with the highest N, else ba-<name>.png) unless PICK names another.
"""
import os, sys, glob, json, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'art-src'); OUT = os.path.join(SRC, 'c85-prep')
PICK = {}   # name -> source file name in assets/art-src (when the newest is not the one chosen)
SKIP = {'c85r-all-skylight'}   # not used by the game
GF_MULTI = {'c85f-west-shop'}   # houses and shops drawn with more than one storey above the ground floor (seen on the pictures)


def newest(name):
    if name in PICK: return os.path.join(SRC, PICK[name])
    vs = [(int(m.group(1)), p) for p in glob.glob(os.path.join(SRC, f'ba-{name}.v*.png')) for m in [re.search(r'\.v(\d+)\.png$', p)] if m]
    return max(vs)[1] if vs else os.path.join(SRC, f'ba-{name}.png')


def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def period(prof, lo, hi):
    """the rhythm of a brightness profile: the shortest lag in [lo, hi] whose autocorrelation is near the best; (lag, strength 0..1)"""
    p = prof - prof.mean(); n = len(p); d = (p * p).sum() or 1
    r = np.array([(p[:n - l] * p[l:]).sum() / d * n / (n - l) for l in range(n // 2 + 1)])
    hi = min(hi, len(r) - 2); pk = [l for l in range(max(lo, 2), hi + 1) if r[l] >= r[l - 1] and r[l] >= r[l + 1] and r[l] > 0.15]
    if not pk: return None, 0.0
    best = max(r[l] for l in pk); l = min(l for l in pk if r[l] >= 0.82 * best)
    # sub-pixel: a parabola through the peak
    a, b, c = r[l - 1], r[l], r[l + 1]; dl = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) else 0
    return float(l + max(-0.5, min(0.5, dl))), float(r[l])


def phase(prof, P, centre):
    """where to cut: the brightest stretch of the profile (the light wall between window rows or windows), the one nearest the middle"""
    n = len(prof); w = max(3, int(P * 0.12)); sm = np.convolve(prof, np.ones(w) / w, mode='same')
    i0 = int(np.argmax(sm[int(P * 0.3):int(n - P * 0.3)])) + int(P * 0.3)
    k = round((centre - i0) / P); return float(i0 + k * P)


def wrap_blend(a, axis, band):
    """a made to repeat along axis: its last band px cross-faded into its first ones and dropped (band px shorter); the end then runs on
    into the start with no seam"""
    a = a.astype(np.float32); n = a.shape[axis]; band = max(1, min(band, n // 4))
    t = np.linspace(0, 1, band, dtype=np.float32); t = t * t * (3 - 2 * t); sh = [1] * a.ndim; sh[axis] = band; w = t.reshape(sh)
    sl = lambda s: tuple(s if i == axis else slice(None) for i in range(a.ndim))
    head = a[sl(slice(0, band))] * w + a[sl(slice(n - band, n))] * (1 - w)
    return np.concatenate([head, a[sl(slice(band, n - band))]], axis)


def half_blend(a):
    """a picture with no clear rhythm made seamless both ways: blended with itself shifted by half, the shifted copy only near the edges"""
    a = a.astype(np.float32); h, w = a.shape[:2]; b = np.roll(np.roll(a, h // 2, 0), w // 2, 1)
    y = np.minimum(np.arange(h), h - 1 - np.arange(h)) / (h * 0.18); x = np.minimum(np.arange(w), w - 1 - np.arange(w)) / (w * 0.18)
    m = np.clip(np.minimum(y[:, None], x[None, :]), 0, 1); m = (m * m * (3 - 2 * m))[..., None]
    return a * m + b * (1 - m)


def crop(a, x0, y0, w, h, size):
    """the block [x0, x0 + w) x [y0, y0 + h) (sub-pixel corners) resized to size"""
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im.transform(size, Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BICUBIC)


def prep_wall(name, a):
    L = lum(a); H, W = L.shape; mg = int(H * 0.06)
    Pv, sv = period(L[mg:H - mg, mg:W - mg].mean(1), 90, 520)
    if not Pv:   # (a storey too tall to measure, as the warehouse wall's two storeys: the whole picture, its edges blended, laid as asked)
        st, bays = (2, 4) if name.endswith('-metal') else (4, 4); b = wrap_blend(wrap_blend(a, 0, H // 24), 1, W // 24)
        return crop(b, 0, 0, b.shape[1], b.shape[0], (256, 256)), {'rhythm': [0, round(sh, 2) if (sh := period(L.mean(0), 40, 520)[1]) else 0], 'cut': 'whole, edges blended', 'lay': [bays, 0, 256, st, 0]}
    Ph, sh = period(L[mg:H - mg, mg:W - mg].mean(0), 40, 520)
    bay = Pv * 0.88   # (a bay is 1.5 of length, a storey 1.7 of height)
    if not Ph or not (0.45 * bay <= Ph <= 1.7 * bay):   # (ribs, thin frames: no window bay rhythm) a width of about two bays, whole repeats of what there is
        Ph = (Ph * max(1, round(2 * bay / Ph)) / 2) if Ph and Ph < 0.45 * bay else bay
    y0 = phase(L[:, mg:W - mg].mean(1), Pv, H / 2 - Pv); x0 = phase(L[mg:H - mg].mean(0), Ph, W / 2 - Ph)
    y0 = min(max(y0, 0), H - 2 * Pv); x0 = min(max(x0, 0), W - 2 * Ph)
    return crop(a, x0, y0, 2 * Ph, 2 * Pv, (256, 256)), {'storey_px': round(Pv, 1), 'bay_px': round(Ph, 1), 'rhythm': [round(sv, 2), round(sh, 2)],
            'cut': [round(x0, 1), round(y0, 1), round(2 * Ph, 1), round(2 * Pv, 1)], 'lay': [2, 0, 256, 2, 0]}


def prep_gf(name, a, bays):
    L = lum(a); H, W = L.shape; rows = L.mean(1); g = np.array([abs(rows[max(0, y - 10):y].mean() - rows[y:y + 10].mean()) for y in range(1, H - 1)])
    lo, hi = int(H * 0.42), int(H * 0.6); yb = lo + int(np.argmax(g[lo:hi]))
    Pu, su = period(L[:yb, W // 16:W - W // 16].mean(1), 90, int(yb * 0.75))   # (more than one storey drawn above the ground floor: only the one above it)
    y0 = int(round(yb - Pu)) if name in GF_MULTI and Pu and su >= 0.5 else 0
    up = wrap_blend(a[y0:yb], 0, max(8, (yb - y0) // 12)); gr = a[yb:].astype(np.float32)
    t = np.concatenate([np.asarray(Image.fromarray(np.clip(up, 0, 255).astype(np.uint8)).resize((W, H // 2), Image.LANCZOS), np.float32),
                        np.asarray(Image.fromarray(np.clip(gr, 0, 255).astype(np.uint8)).resize((W, H - H // 2), Image.LANCZOS), np.float32)], 0)
    t = wrap_blend(t, 1, W // 32)
    return Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)).resize((256, 256), Image.LANCZOS), {'storey_line': int(yb), 'band_top': y0, 'lay': [bays, 0, 128, 1, 128]}


def prep_roof(name, a):
    L = lum(a); H, W = L.shape; mg = int(H * 0.05)
    Pv, sv = period(L[mg:H - mg, mg:W - mg].mean(1), 24, 520); Ph, sh = period(L[mg:H - mg, mg:W - mg].mean(0), 24, 520)
    info = {'rhythm': [round(sv, 2), round(sh, 2)], 'period': [Ph and round(Ph, 1), Pv and round(Pv, 1)]}
    if Pv and sv >= 0.3:
        nv = max(1, int((H * 0.9) // Pv)); hgt = nv * Pv; y0 = (H - hgt) / 2
    else: nv, hgt, y0 = 0, H, 0
    if Ph and sh >= 0.3:
        nh = max(1, int((W * 0.9) // Ph)); wid = nh * Ph; x0 = (W - wid) / 2
    else: nh, wid, x0 = 0, W, 0
    b = a.astype(np.float32)
    if not nv and not nh: b = half_blend(b)
    elif not nv: b = wrap_blend(b, 0, H // 10)
    elif not nh: b = wrap_blend(b, 1, W // 10)
    if not nv or not nh:   # (a blended axis keeps its whole length)
        if not nv: y0, hgt = 0, b.shape[0]
        if not nh: x0, wid = 0, b.shape[1]
    info.update(cut=[round(x0, 1), round(y0, 1), round(wid, 1), round(hgt, 1)], repeats=[nh, nv])
    return crop(b, x0, y0, wid, hgt, (128, 128)), info


def main(names):
    os.makedirs(OUT, exist_ok=True); jf = os.path.join(SRC, 'c85-prep.json'); J = json.load(open(jf)) if os.path.exists(jf) else {}
    allN = sorted({os.path.basename(p)[3:].split('.')[0] for p in glob.glob(os.path.join(SRC, 'ba-c85[fr]-*.png'))} - SKIP)
    for n in names or allN:
        src = newest(n); a = np.asarray(Image.open(src).convert('RGB'), np.float32)
        kind = n.split('-')[-1]
        if n.startswith('c85r-'): t, info = prep_roof(n, a)
        elif kind in ('house', 'shop'): t, info = prep_gf(n, a, 2 if kind == 'house' else 4)
        else: t, info = prep_wall(n, a)
        t.save(os.path.join(OUT, n + '.png')); info['src'] = os.path.basename(src); J[n] = info; print(n, json.dumps(info))
    json.dump(J, open(jf, 'w'), indent=1, sort_keys=True)


if __name__ == '__main__': main(sys.argv[1:])
