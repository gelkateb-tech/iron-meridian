"""Cuts the city look's building pictures (assets/art-src/ba-v2-city-<type>.png: one ordinary building at the level pictures' camera,
on plain light grey, its cast shadow to the lower right) out of their background, for the map: assets/art/cb-<type>.webp.

  python3 -I tools/cutout-city.py assets/art-src assets/art [types...]      (default: every ba-v2-city-*.png; prints the CB_META table)

tools/cutout-angled.py is tuned to the warm (olive, sand) military buildings: on these grey and white buildings it ate the walls in shade.
Here, one building on one background:
- background: the pixels joined to the picture's border that are flat and near the border's colour, then a quadratic colour surface fitted
  to them (the render's soft vignette)
- cast shadow: the flat, colourless pixels darker than the background (k, their brightness over the background's) whose brightness is
  the shadow's own (the commonest dark k beside the background), joined to the background; grown pixel by pixel while the brightness
  stays close (a wall in shade meets its shadow at a darker contact line, and has windows or panels: not flat)
- everything else is the building, holes of background colour inside it included (white walls stay)
- the shadow kept as a dark translucent layer (alpha 1 - k, at most SHADOW_MAX); the background transparent; the building's edge pixels
  given an alpha by how far they are from the ground behind them, and un-mixed from it (no grey fringe on a green or sand map)
- crop to what is visible, scale the long side to MAP_PX; the ground anchor (the footprint's centre) as tools/cutout-angled.py finds it;
  l, r: the building's own left and right edges (no shadow), the size the map fits to a lot
"""
import sys, os, glob, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi

MAP_PX = 256
SHADOW_MAX = 0.55
SHADOW_RGB = np.array([14, 18, 28], np.float32)

def local_std(x, n):
    m = ndi.uniform_filter(x, n); return np.sqrt(np.maximum(ndi.uniform_filter(x*x, n) - m*m, 0))

def fit_surface(a, m):
    h, w = m.shape; yy, xx = np.mgrid[0:h, 0:w]; X, Y = (xx/w - 0.5), (yy/h - 0.5)
    A = np.stack([np.ones_like(X), X, Y, X*X, Y*Y, X*Y], -1)
    sel = np.nonzero(m.ravel())[0]
    if len(sel) > 200000: sel = sel[:: len(sel)//200000]
    Am = A.reshape(-1, 6)[sel]; out = np.empty_like(a)
    for c in range(3):
        co, *_ = np.linalg.lstsq(Am, a.reshape(-1, 3)[sel, c], rcond=None); out[..., c] = A @ co
    return out

THIN_PX = int(os.environ.get('CB_THIN', 5))

def cut(a):
    h, w, _ = a.shape; lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    flat = local_std(lum, 5) < 2.0
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bc = np.median(edge, 0)
    near = (np.abs(a - bc).max(-1) < 14) & flat
    lab, _ = ndi.label(near); bl = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); bl = bl[bl > 0]
    bgm = np.isin(lab, bl)
    bg = fit_surface(a, bgm)
    for _ in range(2):   # refit against the first fit
        bgm = bgm & (np.abs(a - bg).max(-1) < 8); bg = fit_surface(a, bgm)
    lb = bg @ np.array([0.299, 0.587, 0.114], np.float32); k = lum/np.maximum(lb, 1)
    spread = a.max(-1) - a.min(-1)
    cool = (a[..., 2] >= a[..., 1] - 4) & (a[..., 1] >= a[..., 0] - 4)
    back = bgm | ((np.abs(a - bg).max(-1) < 6) & flat)
    back = ndi.binary_propagation(bgm, mask=back)
    cand = (k < 0.95) & (k > 0.25) & ((cool & (spread < 14 + 60*(1 - k))) | (spread < 10)) & (local_std(lum, 3) < 3.0)   # (a shadow is lit by the sky: the deeper, the bluer)
    # the shadow's own brightness: the biggest flat dark area near the background (its soft edge, a few px wide, between them), its median k
    near_b = ndi.binary_dilation(back, iterations=10)
    lc, nc = ndi.label(cand); ks0, seed = 0.6, np.zeros_like(cand)
    if nc:
        hit = np.unique(lc[near_b & cand]); hit = hit[hit > 0]
        if len(hit):
            sz = ndi.sum(np.ones_like(k), lc, hit); best = hit[int(np.argmax(sz))]
            ks0 = float(np.median(k[lc == best])); seed = (lc == best) & (np.abs(k - ks0) < 0.07)
    if os.environ.get('CBDBG'): print('ks0', round(ks0, 3), 'seed', int(seed.sum()), 'cand', int(cand.sum()))
    sh = ndi.binary_propagation(seed, mask=cand & (np.abs(k - ks0) < 0.12))
    # the soft edge between the shadow and the background: the pixels between them in brightness, beside both
    pen = ~back & ~sh & (k > ks0 - 0.05) & (k < 1.0) & (spread < 14 + 60*(1 - k)) & ndi.binary_dilation(sh, iterations=8) & ndi.binary_dilation(back, iterations=8)
    sh |= pen
    # a patch of shaded wall that matched the shadow's brightness: shadow pixels mostly surrounded by building are building
    for _ in range(2):
        ob = (~back & ~sh).astype(np.float32); sh &= ~((ndi.uniform_filter(ob, 21) > 0.42) & sh)
    ground = back | sh
    # the thin pale line left along the shadow's edge (its penumbra, not flat, or a step in the picture's background): building pixels in strips
    # under 2*THIN_PX px wide beside the shadow
    ys = np.nonzero(sh.any(1))[0]; low = (np.arange(h) >= (ys.min() if len(ys) else h))[:, None]   # (at the shadow's rows and below: never a spire or a mast)
    ob = ~ground; thin_o = ob & ~ndi.binary_opening(ob, iterations=THIN_PX) & ((ndi.binary_dilation(sh, iterations=THIN_PX + 1) & (spread < 30)) | (ndi.binary_dilation(ground, iterations=THIN_PX + 1) & low & (spread < 22)))
    sh |= thin_o; ground |= thin_o
    lo, no = ndi.label(~ground)   # bits apart from the building (left of the shadow's edge): ground; the building is its biggest piece
    if no > 1:
        # (also any thin piece apart from the biggest, under 18 px across at its widest: the pale line a step in the picture's background
        # leaves along a long shadow, as on the tallest towers)
        L = np.arange(1, no + 1); sz = ndi.sum(np.ones_like(k), lo, L); wd = ndi.maximum(ndi.distance_transform_edt(~ground), lo, L)
        mk = ndi.mean(k, lo, L); msp = ndi.mean(spread, lo, L)   # (or a pale grey piece about as bright as the ground: background, not a building)
        big = int(np.argmax(sz)); bad = (sz < 0.03*sz.max()) | (wd < 9) | ((mk > 0.86) & (msp < 25)) | ((wd < 16) & (msp < 20)); bad[big] = False
        if os.environ.get("CBDBG"): print("pieces", [(int(a), round(float(b), 1), round(float(c), 2), round(float(d), 1)) for a, b, c, d in zip(sz, wd, mk, msp)])
        gone = np.isin(lo, L[bad]); sh |= gone & (k < 0.99); ground |= gone
    lab2, n2 = ndi.label(~ground)   # specks of 'building' smaller than a few px out in the ground: ground
    if n2:
        sz = ndi.sum(np.ones((h, w)), lab2, np.arange(1, n2 + 1)); small = np.isin(lab2, np.nonzero(sz < 60)[0] + 1); ground |= small; sh |= small & (k < 0.97)
    obj = ~ground
    # a thin line along the shadow past the building's own sides (columns where the building is under 6% of its fullest column): ground
    cc = obj.sum(0); cols = np.nonzero(cc > 0.06*cc.max())[0]
    if len(cols):
        out = np.ones(w, bool); out[max(0, cols.min() - 3):cols.max() + 4] = False; stray = obj & out[None, :]; obj &= ~stray; ground |= stray; sh |= stray & (k < 0.99)
    # colours: ground shadow as a dark layer, the building solid, its edge un-mixed
    rgba = np.zeros((h, w, 4), np.float32)
    sa = np.clip(1 - k, 0, SHADOW_MAX)*sh
    rgba[..., :3] = SHADOW_RGB; rgba[..., 3] = sa*255
    gcol = np.where(sh[..., None], bg*np.clip(k, 0, 1)[..., None], bg)   # the ground colour behind each pixel
    inner = ndi.binary_erosion(obj, iterations=1); rim = obj & ~inner
    # nearest solid building colour for the rim
    idx = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True) if inner.any() else None
    solid = a[idx[0], idx[1]] if idx is not None else a
    den = np.linalg.norm(solid - gcol, axis=-1); num = np.linalg.norm(a - gcol, axis=-1)
    al = np.where(rim, np.clip(num/np.maximum(den, 1), 0, 1), 1.0)
    al = np.where(rim & (den < 12), 1.0, al)   # (a building colour like the ground: keep it whole)
    un = (a - (1 - al)[..., None]*gcol)/np.maximum(al, 0.05)[..., None]
    col = np.where(rim[..., None], np.clip(un, 0, 255), a)
    # the building over the shadow layer (over a rim pixel the rest of its alpha is the shadow's, where it lies on the shadow)
    A_o = al*obj; A_s = sa*(1 - A_o)
    out_a = A_o + A_s
    rgba[..., :3] = np.where(out_a[..., None] > 0, (col*A_o[..., None] + SHADOW_RGB*A_s[..., None])/np.maximum(out_a, 1e-6)[..., None], SHADOW_RGB)
    rgba[..., 3] = out_a*255
    return rgba, obj

def main():
    SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3:]
    files = sorted(glob.glob(os.path.join(SRC, 'ba-v2-city-*.png')))
    if ONLY: files = [f for f in files if os.path.basename(f)[11:-4] in ONLY]
    meta = {}
    for f in files:
        t = os.path.basename(f)[11:-4]
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        rgba, obj = cut(a); al = rgba[..., 3]
        ys, xs = np.nonzero(al > 8)
        y0, y1, x0, x1 = max(0, ys.min() - 2), min(al.shape[0], ys.max() + 3), max(0, xs.min() - 2), min(al.shape[1], xs.max() + 3)
        crop = rgba[y0:y1, x0:x1]; sc = MAP_PX/max(crop.shape[:2])
        W, H = max(1, round(crop.shape[1]*sc)), max(1, round(crop.shape[0]*sc))
        im = Image.fromarray(crop.round().astype(np.uint8), 'RGBA').convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
        im.save(os.path.join(OUT, f'cb-{t}.webp'), 'WEBP', quality=88, method=6, alpha_quality=100)
        o = obj[y0:y1, x0:x1]; oy, ox = np.nonzero(o)
        low = ndi.maximum(oy, labels=ox + 1, index=np.unique(ox) + 1)
        ay = 0.5*oy.mean() + 0.5*float(np.mean(low))
        cc = o.sum(0); cols = (cc > 0.06*cc.max()).nonzero()[0]   # (the building's own columns: not a stray line along the shadow's edge)
        meta[f'cb-{t}'] = {'w':W, 'h':H, 'ax':round(float(ox.mean())/crop.shape[1], 4), 'ay':round(float(ay)/crop.shape[0], 4),
                           'l':round(float(cols.min())/crop.shape[1], 4), 'r':round(float(cols.max() + 1)/crop.shape[1], 4)}
        print(f'cb-{t}', meta[f'cb-{t}'])
    print('CB_META', json.dumps(meta, separators=(',', ':'), sort_keys=True))

if __name__ == '__main__':
    main()
