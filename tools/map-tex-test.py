"""Step 1b map texture test, options (a) and (c), in the exact frames of today's map shots (tools/zoom-probe.js, local noon).

(a) BLENDER FROM PUBLIC-DOMAIN DATA: NOAA ETOPO 2022 elevation (15" crops near the place, 60" world elsewhere) and Natural Earth I land
    colours, put into the game's own projection (x linear in longitude, y by its Miller formula) for the frame of a shot; snow above the
    snow line of that latitude (less on steep slopes), bare rock on steep high slopes; then lit in Blender (tools/map-tex-blender.py:
    the relief as a real surface, the sun from the top left with cast shadows, some sky light).
(c) MIX: (a), plus the Gemini ground swatches (tools/map-tex-gemini.py c-*) laid over it in world space, each where the land's own colour
    is closest to the swatch's (jungle only in the tropics, tundra only in the far north), as fine detail: the swatch's light and shade,
    and a little of its colour. One swatch tile covers SW_KM kilometres of ground, the same at every zoom.

The data folder (made by the helper session, mapdata/README.md: <area>-elev15s.png, <area>-ne1.png, world-elev60s-5400.png,
world-ne1-5400.jpg) is untrusted input: run this with python3 -I.

usage: python3 -I tools/map-tex-test.py <data folder> [area ...]      (areas: ankara amazon caucasus)
Output: .shots-zoom/tex/<area>-<level>-{today,a,c}.png and the comparison sheets .shots-zoom/tex/sheet-<area>.jpg
"""
import importlib.util, json, math, os, subprocess, sys, time
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('mtg', os.path.join(ROOT, 'tools', 'map-tex-gemini.py')); MG = importlib.util.module_from_spec(spec); spec.loader.exec_module(MG)
OUT = os.path.join(ROOT, '.shots-zoom', 'tex'); GEM = MG.OUT
BPY = os.environ.get('BPY_PYTHON', '/tmp/claude-0/s/103950331379/scratchpad/bvenv/bin/python')   # (a Python with the bpy module)
MG.LEVELS.update({'near': 146.8, 'max': 240})
LEVELS = ['far', 'mid', 'near', 'max']
# the game's projection (world.js, read from the page): world x, y in map units
P = dict(OX=11.464101615137753, OY=12, W=600, H=313, HS=4, SQ3=1.7320508075688772, YMAX=1.7549439565266582, YMIN=-1.0955570454051287, lon0=-169)
N = 1024; SW_KM = 48

def lonlat(wx, wy):
    lon = P['lon0'] + ((wx - P['OX'])/(P['HS']*P['SQ3']) + 0.5)/P['W']*360
    m = P['YMAX'] - (wy - P['OY'])/((P['H'] - 1)*P['HS']*1.5)*(P['YMAX'] - P['YMIN'])
    lat = (np.arctan(np.exp(m/1.25)) - math.pi/4)/0.4*180/math.pi
    return lon, lat

def frame(area, lvl):
    """lon, lat of every output pixel of the guide square of this shot (the same square tools/map-tex-gemini.py crops), and its css px size"""
    _, r = MG.shot(area, lvl); s = 0.75*r['mapH']; u0, v0 = r['mapW']/2 - s/2, r['mapH']/2 - s/2
    g = (np.arange(N) + 0.5)/N*s; U, V = np.meshgrid(u0 + g, v0 + g)
    lon, lat = lonlat((U - r['x'])/r['s'], (V - r['y'])/r['s']); return lon, lat, r

def bilinear(img, fx, fy):
    """img (h, w[, c]) sampled at fractional pixel coordinates (centres at i + 0.5), edges clamped"""
    h, w = img.shape[:2]; x = np.clip(fx - 0.5, 0, w - 1.001); y = np.clip(fy - 0.5, 0, h - 1.001); x0 = x.astype(int); y0 = y.astype(int); dx = x - x0; dy = y - y0
    if img.ndim == 3: dx = dx[..., None]; dy = dy[..., None]
    return (img[y0, x0]*(1 - dx)*(1 - dy) + img[y0, x0 + 1]*dx*(1 - dy) + img[y0 + 1, x0]*(1 - dx)*dy + img[y0 + 1, x0 + 1]*dx*dy)

def box_down(img, k):
    """area average by k (>= 1, real): an anti-aliased copy for sampling at a coarser pixel"""
    if k <= 1.05: return img
    h, w = img.shape[:2]; sz = (max(2, round(w/k)), max(2, round(h/k)))
    if img.ndim == 2: return np.asarray(Image.fromarray(img.astype(np.float32)).resize(sz, Image.BOX), dtype=np.float32)
    return np.stack([np.asarray(Image.fromarray(img[..., i].astype(np.float32)).resize(sz, Image.BOX)) for i in range(img.shape[2])], -1).astype(np.float32)

def readme_bounds(D):
    """file -> (north, south, west, east), from the table in the data folder's README.md"""
    B = {}
    for ln in open(os.path.join(D, 'README.md')):
        f = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(f) >= 7 and f[0].endswith(('.png', '.jpg')):
            try: B[f[0]] = tuple(float(x.replace('−', '-')) for x in f[3:7])
            except ValueError: pass
    return B

class Src:
    """the data at three sizes: the 15" crop (4 degrees round the place), the 1' crop (24 degrees, when there), the 4' world copy"""
    def __init__(self, D, area):
        rd = lambda f: Image.open(os.path.join(D, f)).convert('RGB') if 'ne1' in f else Image.open(os.path.join(D, f))
        B = readme_bounds(D); self.tiers = []
        fine = () if os.environ.get('SHIP1M') else ((f'{area}-elev15s.png', f'{area}-ne1.png'),)   # (SHIP1M=1: leave out the 15" crop)
        for e, c in fine + ((f'{area}-elev60s-24.png', f'{area}-ne1-24.png'), ('world-elev60s-5400.png', 'world-ne1-5400.jpg')):
            if not os.path.exists(os.path.join(D, e)): continue
            bb = B.get(e, (90, -90, -180, 180)); cb = B.get(c, bb)
            self.tiers.append((np.asarray(rd(e)).astype(np.float32) - 11000, bb, np.asarray(rd(c)).astype(np.float32)/255, cb, e))

    def sample(self, lon, lat, mpp):
        """elevation (m) and colour (sRGB 0..1) at every pixel, from the finest tier the whole frame lies inside"""
        for E, eb, C, cb, name in self.tiers:
            n, s_, w, e = eb
            if lat.max() < n and lat.min() > s_ and lon.min() > w and lon.max() < e: break
        self.used = name; cl = math.cos(math.radians(float(np.mean(lat))))
        def at(img, bb):
            n, s_, w, e = bb; im = box_down(img, mpp/((e - w)/img.shape[1]*111320*cl)); h, wd = im.shape[:2]
            return bilinear(im, (lon - w)/(e - w)*wd, (n - lat)/(n - s_)*h)
        h = at(E, eb); n_, s2, w_, e_ = eb; up = ((e_ - w_)/E.shape[1]*111320*cl)/mpp   # (output pixels per data pixel)
        if up > 2:   # (stretched heights shade in flat facets: smooth them over about one data pixel)
            h = blur(h, max(1, round(up*0.3)))
        return h, at(C, cb)

def blur(a, r):
    """three box blurs of radius r (about a Gaussian), edges held"""
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r)] if False else [((r + 1, r) if k == ax else (0, 0)) for k in range(2)], mode='edge'); c = np.cumsum(p, ax, dtype=np.float64)
            a = ((np.take(c, range(2*r + 1, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - 2*r - 1), ax))/(2*r + 1)).astype(np.float32)
    return a

def srgb2lin(c): return np.where(c <= 0.04045, c/12.92, ((c + 0.055)/1.055)**2.4)

SEA = np.array([0.16, 0.30, 0.42])   # (close to today's map sea, sRGB)
ROCK = np.array([0.47, 0.43, 0.38]); SNOW = np.array([0.93, 0.95, 0.98])
# Natural Earth I paints each kind of land its own pale atlas colour (measured on its world copy at known places) and water pure white.
# Each class: its Natural Earth colour, the natural colour it gets here (sRGB, from orbit at noon), and the ground swatch of (c).
CLASSES = [  # name, NE1 colour, natural colour, swatch
    ('jungle', (0.666, 0.790, 0.685), (0.15, 0.26, 0.11), 'jungle'), ('taiga', (0.667, 0.766, 0.661), (0.16, 0.23, 0.13), 'forest'),
    ('forest', (0.782, 0.842, 0.698), (0.23, 0.30, 0.16), 'forest'), ('farm', (0.865, 0.893, 0.735), (0.40, 0.42, 0.25), 'farmland'),
    ('farm2', (0.931, 0.934, 0.756), (0.46, 0.45, 0.28), 'farmland'), ('steppe', (0.893, 0.847, 0.739), (0.56, 0.52, 0.37), 'steppe'),
    ('dry', (0.924, 0.897, 0.774), (0.60, 0.54, 0.40), 'steppe'), ('desert', (0.951, 0.906, 0.842), (0.80, 0.66, 0.47), 'desert'),
    ('tundra', (0.883, 0.883, 0.845), (0.44, 0.43, 0.34), 'tundra'), ('ice', (0.906, 0.933, 0.973), (0.93, 0.95, 0.98), 'snow'),
    ('alpine', (0.890, 0.891, 0.904), (0.55, 0.50, 0.43), 'rock'), ('marsh', (0.765, 0.821, 0.723), (0.29, 0.33, 0.21), 'marsh'),
    ('savanna', (0.892, 0.908, 0.754), (0.50, 0.47, 0.30), 'steppe')]
PROTO = np.array([c[1] for c in CLASSES]); NAT = np.array([c[2] for c in CLASSES]); IICE = [c[0] for c in CLASSES].index('ice')

def slope_deg(h, mpp):
    gy, gx = np.gradient(h, mpp); return np.degrees(np.arctan(np.hypot(gx, gy)))

def classify(c, pen=None):
    """soft weights of each class at every pixel, from the Natural Earth colour (the nearest atlas colours win; pen: extra distance a class)"""
    d = np.sum((c[..., None, :] - PROTO)**2, -1)
    if pen is not None: d = d + pen
    w = np.exp(-(d - d.min(-1, keepdims=True))/0.0006); return w/w.sum(-1, keepdims=True)

def albedo_a(h, c, lat, mpp):
    sl = slope_deg(h, mpp); ne = np.clip((c.min(-1) - 0.975)/0.02, 0, 1)   # (Natural Earth's water is pure white; its salt flats only nearly)
    # the sea's edge from the elevation (smooth; Natural Earth's own coast is simplified into steps), near Natural Earth water only (not
    # every low plain); lakes above sea level from Natural Earth
    def grow(m, km):
        for _ in range(max(1, round(km*1000/mpp))): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
        return m
    near = grow(ne > 0.5, 6*mpp/1000 if mpp < 1000 else 6); far_ = grow(ne > 0.5, 25)   # (sea floor counts within 25 km of Natural Earth water: not the dry depressions)
    wet = np.maximum.reduce([np.clip((-25 - h)/10, 0, 1)*far_, np.clip((2 - h)/6, 0, 1)*near, ne*np.clip((h - 2)/10, 0, 1)]); water = wet > 0.5   # (sea floor, shore, lakes)
    ice = np.clip((h - 1500)/800, 0, 1) + np.clip((np.abs(lat) - 60)/5, 0, 1)   # (white ice only high up or far north: bright salt flats are desert)
    pen = np.zeros(c.shape[:2] + (len(CLASSES),), np.float32); pen[..., IICE] = (1 - np.clip(ice, 0, 1))*0.05; w = classify(c, pen)
    nat = w @ NAT + 1.2*(c - w @ PROTO)   # (the class colours, keeping Natural Earth's own small variations)
    nat = nat*(1 - wet[..., None]) + SEA*wet[..., None]
    line = np.interp(np.abs(lat), [0, 25, 35, 43, 50, 60, 70], [4900, 5200, 4000, 3100, 2500, 1300, 600])   # (snow line, m: highest in the dry subtropics)
    snow = np.clip((h - line)/500 + 0.5, 0, 1)*np.clip((55 - sl)/15, 0, 1)
    rock = np.clip((h - 1400)/1200, 0, 1)*np.clip((sl - 16)/14, 0, 1)*(1 - snow)
    a = nat*(1 - rock[..., None]) + ROCK*rock[..., None]; a = a*(1 - snow[..., None]) + SNOW*snow[..., None]
    return np.clip(a, 0, 1), water, snow, rock, w

def tileable(im):
    """a seamless copy: the picture blended with itself shifted by half, the shifted copy showing at the edges"""
    h, w = im.shape[:2]; r = np.roll(np.roll(im, h//2, 0), w//2, 1)
    wy = np.sin(np.linspace(0, math.pi, h))[:, None]; wx = np.sin(np.linspace(0, math.pi, w))[None, :]; m = np.clip((wy*wx)*1.6, 0, 1)[..., None]
    return im*m + r*(1 - m)

SWATCH_CACHE = {}
def swatches():
    if not SWATCH_CACHE:
        for k in set(c[3] for c in CLASSES) | {'rock', 'snow'}:
            im = np.asarray(Image.open(os.path.join(GEM, f'c-{k}.png')).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32)/255
            t = tileable(im); SWATCH_CACHE[k] = (t, t.reshape(-1, 3).mean(0))
    return SWATCH_CACHE

def albedo_c(a, lon, lat, mpp, water, snow, rock, w):
    """(a)'s colours with the detail of each class's ground swatch (its light and shade, and a fifth of its colour), laid in world space"""
    S = swatches(); km = SW_KM*1000; kpx = mpp/(km/1024)   # (swatch pixels per output pixel)
    X = (lon*111.32*np.cos(np.radians(lat)))*1000/km; Y = (-lat*110.57)*1000/km
    ws = {}
    for i, cl in enumerate(CLASSES): ws[cl[3]] = ws.get(cl[3], 0) + w[..., i]
    veg = (1 - snow)*(1 - rock); ws = {k: v*veg for k, v in ws.items()}; ws['rock'] = ws.get('rock', 0) + rock; ws['snow'] = ws.get('snow', 0) + snow
    det = np.zeros_like(a); col = np.zeros_like(a); tot = np.zeros(a.shape[:2], np.float32)
    for k, wk in ws.items():
        t, mean = S[k]; tt = box_down(t, kpx); h, wd = tt.shape[:2]
        tw = np.concatenate([tt, tt[:1]], 0)[:, list(range(wd)) + [0]]
        # laid twice (the second copy 0.37 the size, turned 37 degrees, shifted) and averaged: no repeat shows
        X2, Y2 = (X*0.799 - Y*0.602)/0.37 + 0.31, (X*0.602 + Y*0.799)/0.37 + 0.67
        tt2 = box_down(t, kpx/0.37); h2, w2 = tt2.shape[:2]; tw2 = np.concatenate([tt2, tt2[:1]], 0)[:, list(range(w2)) + [0]]
        smp = 0.5*bilinear(tw, (X % 1)*wd + 0.5, (Y % 1)*h + 0.5) + 0.5*bilinear(tw2, (X2 % 1)*w2 + 0.5, (Y2 % 1)*h2 + 0.5)
        det += wk[..., None]*smp/np.maximum(mean, 0.02); col += wk[..., None]*smp; tot += wk
    det /= np.maximum(tot, 1e-6)[..., None]; col /= np.maximum(tot, 1e-6)[..., None]
    out = a*0.8*np.clip(det, 0.45, 1.7) + col*0.2
    out[water] = a[water]; return np.clip(out, 0, 1)

def render(h, alb, mpp, path):
    """lights the relief in Blender (tools/map-tex-blender.py): heights in output pixels, exaggerated more the farther out the view"""
    ex = max(1.5, 2.4*math.sqrt(mpp/100)); tmp = path[:-4] + '.npz'
    np.savez(tmp, h=(np.maximum(h, 0)/mpp*ex).astype(np.float32), alb=srgb2lin(alb).astype(np.float32))
    r = subprocess.run([BPY, '-I', os.path.join(ROOT, 'tools', 'map-tex-blender.py'), tmp, path], capture_output=True, text=True)
    os.remove(tmp)
    if r.returncode: raise SystemExit(r.stdout[-1500:] + r.stderr[-1500:])

def run(D, area):
    src = Src(D, area); rows = []
    for lvl in LEVELS:
        t0 = time.time(); lon, lat, r = frame(area, lvl); s = 0.75*r['mapH']
        mpp = (lon.max() - lon.min())*111320*math.cos(math.radians(float(lat.mean())))/N   # (metres of ground per output pixel)
        h, c = src.sample(lon, lat, mpp); a, water, snow, rock, w = albedo_a(h, c, lat, mpp); cc = albedo_c(a, lon, lat, mpp, water, snow, rock, w)
        g, _ = MG.guide(area, lvl); Image.open(g).save(os.path.join(OUT, f'{area}-{lvl}-today.png'))
        sfx = '1m' if os.environ.get('SHIP1M') else ''   # (SHIP1M=1: the shippable data only, 1' at best: about 7 MB for the world)
        render(h, a, mpp, os.path.join(OUT, f'{area}-{lvl}-a{sfx}.png')); render(h, cc, mpp, os.path.join(OUT, f'{area}-{lvl}-c{sfx}.png'))
        rows.append(dict(level=lvl, hexPx=round(r['hexPx'], 1), css=round(s), m_per_px=round(mpp), data=src.used, sec=round(time.time() - t0)))
        print(area, rows[-1], flush=True)
    json.dump(rows, open(os.path.join(OUT, f'{area}{"-1m" if os.environ.get("SHIP1M") else ""}.json'), 'w'), indent=1)

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit()
    os.makedirs(OUT, exist_ok=True)
    for ar in (a[1:] or ['ankara', 'amazon', 'caucasus']): run(a[0], ar)
