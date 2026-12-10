"""Step 1b, the full world texture: the owner's pick (2026-12-10 01:41: "the warmer game look (c), with the mountain add-on at the close
zooms"; 03:29: "Keep the mountain add-on (about 17 MB)") made for the whole world, the same way as the test areas (tools/map-tex-pages.py).

Every level is cut into 512 px pages on one world grid (tools/map-world-plan.py: which pages, the add-on's footprint). The pages are made a
region (4 x 4 pages) at a time, each region with an apron of PAD texels on every side, and only the region's middle is kept, so every
step that looks at neighbours (the Blender light and its cast shadows, the painted grade, the water fill) sees the same ground on both sides
of a page edge: no seams between pages or regions. Per region:
- the data into the game's projection: r 1.25, 2.5, 5 from the 1' data (ETOPO 2022 60s and Natural Earth I), area-averaged by 4, 2, 1;
  r 10, 20 (the mountain add-on) from the 15" data (ETOPO 2022 15s tiles), by 2, 1, with Natural Earth I's 1' colours
- way (c): natural colours, snow line, bare rock (tools/map-tex-test.py albedo_a), the Gemini ground swatches in world space (albedo_c),
  with the ground size of each texel row (a texel covers less ground toward the poles), not one size for the whole picture
- Blender light (tools/map-tex-blender.py) in tiles of TILE px with a MARG px overlap; a tile with no needed texel near it is not rendered
- the warm game grade 'g' (tools/map-tex-grade.py), with its paper mottle laid in world space: the same coarse pattern at every level,
  each finer level adding one finer octave (zooming in only adds detail)
- the water filled from the land next to it (the game draws all water and clips the pages to its own land)
- the add-on pages carry the add-on's alpha (its footprint, faded at the edge); the 1' pages are opaque

usage: python3 -I tools/map-world-pages.py <npy folder> <15" tile folder> <r> [--regions i,j;i,j...] [--jobs n]
  (npy folder: elev60.npy, ne1.npy from the downloads; run with python3 -I: the downloads are untrusted input)
Out: .shots-zoom/world/pages/<r>/<i>_<j>.webp, a line per region in .shots-zoom/world/pages/<r>/log.jsonl
"""
import importlib.util, json, math, os, sys, time, glob
import numpy as np
import cv2
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def mod(name, f):
    sp = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'tools', f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
MT = mod('mtt', 'map-tex-test.py'); GR = mod('mtg2', 'map-tex-grade.py'); MP = mod('mtp', 'map-tex-pages.py')
DEV = os.environ.get('MTX_DEV_SWATCHES')   # (a folder of stand-in swatches, to test the pipeline only: its pages go to pages-dev/, never shipped)
MT.GEM = DEV or os.path.join(ROOT, 'assets', 'maptex-src', 'swatches')   # (the 10 Gemini ground swatches of way (c), kept as sources)
P = MT.P; WD = os.path.join(ROOT, '.shots-zoom', 'world'); PLAN = json.load(open(os.path.join(WD, 'plan.json')))
PX, X0, Y0 = PLAN['PX'], PLAN['X0'], PLAN['Y0']; B = 4; PAD = 160; TILE, MARG = 1024, 96
UNIT_DEG = 360/(P['W']*P['HS']*P['SQ3'])   # (degrees of longitude a map unit)

def lon_of(wx): return P['lon0'] + ((wx - P['OX'])/(P['HS']*P['SQ3']) + 0.5)/P['W']*360
def lat_of(wy):
    m = P['YMAX'] - (wy - P['OY'])/((P['H'] - 1)*P['HS']*1.5)*(P['YMAX'] - P['YMIN']); return (np.arctan(np.exp(m/1.25)) - math.pi/4)/0.4*180/math.pi

# ---- the data, on fixed world grids (every region samples the same grid: no seam from resampling) ----
class World1m:
    """the 1' world (ETOPO 2022 60s, Natural Earth I), area-averaged by f (1, 2, 4) on the world grid, rows 90N down, columns 180W east"""
    def __init__(self, D, f):
        e = np.load(os.path.join(D, 'elev60.npy'), mmap_mode='r'); c = np.load(os.path.join(D, 'ne1.npy'), mmap_mode='r'); self.f = f
        if f == 1: self.E = np.asarray(e, np.float32); self.C = np.asarray(c)
        else:
            self.E = np.asarray(e, np.float32).reshape(10800//f, f, 21600//f, f).mean((1, 3), dtype=np.float32)
            self.C = np.stack([np.asarray(c[..., k]).reshape(10800//f, f, 21600//f, f).mean((1, 3), dtype=np.float32) for k in range(3)], -1)
        self.d = f/60   # (degrees a pixel)
    def sample(self, lon, lat):
        return bil_e(self.E, lon, lat, -180, 90, self.d, True), bil_e(self.C, lon, lat, -180, 90, self.d, True)/255

class Ne1:
    """Natural Earth I at 1' (the add-on's colours, as in the test areas)"""
    def __init__(self, D): self.C = np.load(os.path.join(D, 'ne1.npy'), mmap_mode='r')
    def sample(self, lon, lat): return bil_e(self.C, lon, lat, -180, 90, 1/60, True)/255

class Etopo15:
    """the 15" tiles (ETOPO 2022 15s, 15 x 15 degrees, 3600 px, named by their north-west corner), area-averaged by f (1 or 2) per tile"""
    def __init__(self, T, f): self.T, self.f, self.cache = T, f, {}
    def tile(self, lo, la_n):
        lo = (lo + 180) % 360 - 180; k = (lo, la_n)
        if k not in self.cache:
            fn = os.path.join(self.T, f"ETOPO_2022_v1_15s_{'N' if la_n >= 0 else 'S'}{abs(la_n):02d}{'E' if lo >= 0 else 'W'}{abs(lo):03d}_surface.tif")
            if not os.path.exists(fn): self.cache[k] = None
            else:
                import tifffile
                a = tifffile.imread(fn).astype(np.float32); assert a.shape == (3600, 3600), fn
                if self.f > 1: a = a.reshape(3600//self.f, self.f, 3600//self.f, self.f).mean((1, 3), dtype=np.float32)
                self.cache[k] = a
            if len(self.cache) > 12: self.cache.pop(next(iter(self.cache)))
        return self.cache[k]
    def sample(self, lon, lat, fallback):
        """a mosaic of the tiles round the region (1-px rims from the neighbours), sampled; where a tile is missing, the 1' world"""
        n = 3600//self.f; d = 15/n
        lo0, lo1 = math.floor(lon.min()/15)*15, math.floor(lon.max()/15)*15; la0, la1 = math.floor(lat.min()/15)*15 + 15, math.floor(lat.max()/15)*15 + 15
        cols, rows = (lo1 - lo0)//15 + 1, (la1 - la0)//15 + 1; M = np.full((rows*n, cols*n), np.nan, np.float32)
        for a in range(rows):
            for b in range(cols):
                t = self.tile(lo0 + 15*b, la1 - 15*a)
                if t is not None: M[a*n:(a + 1)*n, b*n:(b + 1)*n] = t
        v = bil_e(M, lon, lat, lo0, la1, d, False)
        if np.isnan(v).any():
            fb = fallback(); v = np.where(np.isnan(v), fb, v)
        return v

def bil_e(img, lon, lat, w, n, d, wrap):
    """img (rows from latitude n down, columns from longitude w east, d degrees a pixel; pixel centres at +0.5) sampled bilinearly at
    lon (columns, 1-D) x lat (rows, 1-D): separable, so only the rows and columns in use are read"""
    fx = ((lon - w) % 360 if wrap else lon - w)/d - 0.5; fy = (n - lat)/d - 0.5
    x0 = np.floor(fx).astype(int); y0 = np.clip(np.floor(fy).astype(int), 0, img.shape[0] - 2); dx = (fx - x0).astype(np.float32); dy = np.clip(fy - y0, 0, 1).astype(np.float32)
    x1 = x0 + 1
    if wrap: x0 %= img.shape[1]; x1 %= img.shape[1]
    else: x0 = np.clip(x0, 0, img.shape[1] - 1); x1 = np.clip(x1, 0, img.shape[1] - 1)
    ys = np.unique(np.concatenate([y0, y0 + 1])); yi = {v: i for i, v in enumerate(ys)}
    sub = np.asarray(img[ys[0]:ys[-1] + 1])[ys - ys[0]] if len(ys) else None   # (the rows in use)
    a = sub[:, x0].astype(np.float32); b = sub[:, x1].astype(np.float32)
    ex = (lambda v: v[None, :, None]) if img.ndim == 3 else (lambda v: v[None, :])
    rowv = a*(1 - ex(dx)) + b*ex(dx)
    r0 = rowv[[yi[v] for v in y0]]; r1 = rowv[[yi[v] for v in y0 + 1]]
    ey = (lambda v: v[:, None, None]) if img.ndim == 3 else (lambda v: v[:, None])
    return r0*(1 - ey(dy)) + r1*ey(dy)

# ---- way (c), with each texel row's own ground size ----
# Two fixes found on the whole world (not visible in the test areas): one swatch tile laid again and again over a wide even ground (the
# Greenland ice, the Amazon canopy at r 5) shows as a regular pattern, stripes or a grid of dots. So a swatch copy whose tile spans under
# SWQ[1] texels at the equator fades to its own mean colour (none of its detail left at SWQ[0] texels: the far levels, the second, smaller
# copy; measured at the equator, so a level fades the same at every latitude: near the poles a tile spans more texels), and the
# tiles' placement is shifted smoothly in world space, WARP[0] of a tile over WARP[1] tiles, so the repeats no longer line up.
SWQ = tuple(float(v) for v in os.environ.get('MTX_SWQ', '6,30').split(','))
WARP = tuple(float(v) for v in os.environ.get('MTX_WARP', '0.35,4').split(','))
def slope_rows(h, mpp_r):
    gy, gx = np.gradient(h); return np.degrees(np.arctan(np.hypot(gx, gy)/mpp_r))

def classify(c, pen):
    """tools/map-tex-test.py classify, in single precision"""
    d = np.zeros(c.shape[:2] + (len(MT.CLASSES),), np.float32); P = MT.PROTO.astype(np.float32)
    for k in range(len(MT.CLASSES)): d[..., k] = np.sum((c - P[k])**2, -1)
    d += pen; d -= d.min(-1, keepdims=True); w = np.exp(d*np.float32(-1/0.0006)); return w/w.sum(-1, keepdims=True)

# A third fix found on the whole world: the snow line is one curve by latitude (from the test areas), which put the whole Tibetan plateau
# (4500-5000 m, 30-36 N) and most of the Pamir under snow; there the real snow line is 5500-6000 m (dry, high ground all round). So in low
# and middle latitudes the line is at least the ground's mean height round about (1.25 degree box, sea counted as 0) + SNOW_LIFT: a high
# plateau stays brown and only its ranges are white; the Himalaya's south face, the Alps, the Caucasus, the Andes keep their snow as before
# (their surroundings are low), and from 40 to 50 degrees the lift fades out (Greenland's ice, Scandinavia, Alaska as before). The mean
# height is one fixed world grid (0.25 degree), the same for every level and region: no seam.
SNOW_LIFT = float(os.environ.get('MTX_SNOW_LIFT', '600'))
_HM = {}
def hmean_grid(D):
    fn = os.path.join(WD, 'hmean025.npy')
    if 'g' not in _HM:
        if not os.path.exists(fn):
            e = np.load(os.path.join(D, 'elev60.npy'), mmap_mode='r'); g = np.zeros((720, 1440), np.float32)
            for k in range(0, 720, 60): g[k:k + 60] = np.maximum(np.asarray(e[k*15:(k + 60)*15], np.float32), 0).reshape(60, 15, 1440, 15).mean((1, 3))
            g = cv2.blur(np.pad(g, ((0, 0), (8, 8)), mode='wrap'), (5, 5), borderType=cv2.BORDER_REFLECT)[:, 8:-8]
            np.save(fn, g)
        _HM['g'] = np.load(fn)
    return _HM['g']
def snow_floor(D, lon, lat):
    """the snow line's floor (m) on the lon x lat grid: the ground's mean height round about + SNOW_LIFT, faded out from 40 to 50 degrees"""
    hm = bil_e(hmean_grid(D), lon, lat, -180, 90, 0.25, True)
    return (hm + SNOW_LIFT)*np.clip((50 - np.abs(lat))/10, 0, 1)[:, None] - 1e4*(np.abs(lat) >= 50)[:, None]

def albedo_a(h, c, lat, mpp_r, mpp_c, floor=None):
    """tools/map-tex-test.py albedo_a, the slopes with each row's ground size (mpp_r: rows x 1), the water's reach with the region's (mpp_c);
    floor: the snow line's floor (snow_floor)"""
    sl = slope_rows(h, mpp_r); ne = np.clip((c.min(-1) - 0.975)/0.02, 0, 1)
    def grow(m, km):
        for _ in range(max(1, round(km*1000/mpp_c))): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
        return m
    near = grow(ne > 0.5, 6*mpp_c/1000 if mpp_c < 1000 else 6); far_ = grow(ne > 0.5, 25)
    wet = np.maximum.reduce([np.clip((-25 - h)/10, 0, 1)*far_, np.clip((2 - h)/6, 0, 1)*near, ne*np.clip((h - 2)/10, 0, 1)]); water = wet > 0.5
    ice = np.clip((h - 1500)/800, 0, 1) + np.clip((np.abs(lat) - 60)/5, 0, 1)
    pen = np.zeros(c.shape[:2] + (len(MT.CLASSES),), np.float32); pen[..., MT.IICE] = (1 - np.clip(ice, 0, 1))*0.05; w = classify(c.astype(np.float32), pen)
    nat = w @ MT.NAT + 1.2*(c - w @ MT.PROTO)
    nat = nat*(1 - wet[..., None]) + MT.SEA*wet[..., None]
    line = np.interp(np.abs(lat), [0, 25, 35, 43, 50, 60, 70], [4900, 5200, 4000, 3100, 2500, 1300, 600])
    if floor is not None: line = np.maximum(line, floor)
    snow = np.clip((h - line)/500 + 0.5, 0, 1)*np.clip((55 - sl)/15, 0, 1)
    rock = np.clip((h - 1400)/1200, 0, 1)*np.clip((sl - 16)/14, 0, 1)*(1 - snow)
    a = nat*(1 - rock[..., None]) + MT.ROCK*rock[..., None]; a = a*(1 - snow[..., None]) + MT.SNOW*snow[..., None]
    return np.clip(a, 0, 1).astype(np.float32), water, snow.astype(np.float32), rock.astype(np.float32), w.astype(np.float32)

def albedo_c(a, lon, lat, mpp_r, water, snow, rock, w, r):
    """tools/map-tex-test.py albedo_c in world space; the swatch's pre-shrink (anti-aliasing) by each row's ground size, between the two
    nearest half-octave sizes"""
    S = MT.swatches(); km = MT.SW_KM*1000; kpx = (mpp_r[:, 0]/(km/1024)).astype(np.float64)
    LON, LAT = lon[None, :], lat[:, None]
    X = (LON*111.32*np.cos(np.radians(LAT)))*1000/km; Y = np.broadcast_to((-LAT*110.57)*1000/km, X.shape)
    if WARP[0] > 0:   # (the tiles' long-range regularity broken: their placement shifted smoothly, WARP[0] of a tile over WARP[1] tiles)
        X, Y = X + WARP[0]*warp_noise(X/WARP[1], Y/WARP[1], 11), Y + WARP[0]*warp_noise(X/WARP[1], Y/WARP[1], 12)
    X2, Y2 = (X*0.799 - Y*0.602)/0.37 + 0.31, (X*0.602 + Y*0.799)/0.37 + 0.67
    ws = {}
    for i, cl in enumerate(MT.CLASSES): ws[cl[3]] = ws.get(cl[3], 0) + w[..., i]
    veg = (1 - snow)*(1 - rock); ws = {k: v*veg for k, v in ws.items()}; ws['rock'] = ws.get('rock', 0) + rock; ws['snow'] = ws.get('snow', 0) + snow
    L = np.log2(np.maximum(kpx, 1e-6))*2; l0 = np.floor(L); fr = (L - l0).astype(np.float32)
    det = np.zeros_like(a); col = np.zeros_like(a); tot = np.zeros(a.shape[:2], np.float32)
    BD = {}
    neq = 1024*(km/1024)/((1/r)*UNIT_DEG*111320)   # (a swatch tile's width in texels at the equator: the level's own measure, the same at every latitude)
    def samp(t, k, XX, YY, sc):   # (MT.bilinear on the swatch, wrapped at its edges: OpenCV's remap, the same sampling)
        key = (id(t), k)
        if key not in BD: BD[key] = np.ascontiguousarray(MT.box_down(t, k), np.float32)
        tt = BD[key]; h, wd = tt.shape[:2]
        v = cv2.remap(tt, ((XX % 1)*wd).astype(np.float32), ((YY % 1)*h).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        q = min(1.0, max(0.0, (neq*sc - SWQ[0])/(SWQ[1] - SWQ[0])))   # (a tile only a few texels across repeats as a regular pattern,
        return v if q >= 1 else q*v + (1 - q)*tt.reshape(-1, 3).mean(0)   #  moire ripples over a wide even ground: it fades to its mean)
    for k, wk in ws.items():
        if float(np.max(wk)) < 1e-4: continue
        t, mean = S[k]; smp = np.zeros_like(a)
        for lv in np.unique(np.concatenate([l0, l0 + 1])):
            rw = np.where(l0 == lv, 1 - fr, 0) + np.where(l0 + 1 == lv, fr, 0); rs = np.nonzero(rw > 0)[0]
            if not len(rs): continue
            kk = 2**(lv/2); s1 = 0.5*samp(t, kk, X[rs], Y[rs], 1) + 0.5*samp(t, kk/0.37, X2[rs], Y2[rs], 0.37)
            smp[rs] += rw[rs][:, None, None]*s1
        det += wk[..., None]*smp/np.maximum(mean, 0.02); col += wk[..., None]*smp; tot += wk
    det /= np.maximum(tot, 1e-6)[..., None]; col /= np.maximum(tot, 1e-6)[..., None]
    out = a*0.8*np.clip(det, 0.45, 1.7) + col*0.2
    out[water] = a[water]; return np.clip(out, 0, 1).astype(np.float32)

# ---- the grade's paper mottle, in world space ----
OCT = [76.8, 32, 12.8, 6.4, 3.2, 1.6, 0.8]   # (the octaves' lattice spacing in map units: at r 1.25 the test's own three, 96, 40 and 16
#  texels; each finer level adds the next one, again 16 of its texels: r 2.5 four octaves, r 5 five, r 10 six, r 20 seven)
OCT_W = (0.35, 0.6, 1.0)   # (the weight of a level's finest octave, the next, and every coarser one: each level shows the test's own mix,
#  1, 0.6, 0.35, at its own scale; a coarser octave is the same pattern at every level, so zooming in only adds detail)
MOT_STD = 0.261/0.81/math.sqrt(1 + 0.6**2 + 0.35**2)   # (the test normalised its mottle by its peak over a 1024 px picture: a standard
#  deviation of 0.261 of the peak, measured over 33 seeds; a cubic-interpolated unit lattice has a deviation of about 0.81)
def hashn(ix, iy, o):
    """a fixed normal random number for each lattice point (ix, iy) of octave o"""
    h = (ix.astype(np.uint64)*np.uint64(0x9E3779B97F4A7C15) ^ iy.astype(np.uint64)*np.uint64(0xC2B2AE3D27D4EB4F) ^ np.uint64((o*0x165667B19E3779F9 + 0x27D4EB2F165667C5) % 2**64))
    for s, m in ((33, 0xFF51AFD7ED558CCD), (33, 0xC4CEB9FE1A85EC53)): h = (h ^ (h >> np.uint64(s)))*np.uint64(m)
    h ^= h >> np.uint64(33)
    u1 = ((h >> np.uint64(11)).astype(np.float64) + 0.5)/2.0**53; u2 = (((h*np.uint64(0x9E3779B97F4A7C15)) >> np.uint64(11)).astype(np.float64) + 0.5)/2.0**53
    return (np.sqrt(-2*np.log(u1))*np.cos(2*math.pi*u2)).astype(np.float32)

def cubic_w(t):
    """cubic convolution weights (a = -0.5, as PIL's bicubic) for the 4 lattice points round t in [0, 1)"""
    a = -0.5; t = t.astype(np.float32); d = [1 + t, t, 1 - t, 2 - t]
    k = lambda x: np.where(x <= 1, (a + 2)*x**3 - (a + 3)*x**2 + 1, a*x**3 - 5*a*x**2 + 8*a*x - 4*a)
    return [k(x) for x in d]

def mottle_world(wx, wy, r, amp=0.04):
    """1 + amp x the world's mottle at these map coordinates (wx columns, wy rows), with the octaves a level of r texels a unit shows
    (spacing at least 16 texels); the same deviation as the test's (its peak +-amp over a 1024 px picture)"""
    n = np.zeros((len(wy), len(wx)), np.float32); kf = max(k for k, sp in enumerate(OCT) if sp*r >= 15.9)
    for o, sp in enumerate(OCT):
        if o > kf: continue
        a = OCT_W[min(kf - o, 2)]
        fx = wx/sp; fy = wy/sp; ix = np.floor(fx).astype(np.int64); iy = np.floor(fy).astype(np.int64); wxs = cubic_w(fx - ix); wys = cubic_w(fy - iy)
        gx = np.arange(ix.min() - 1, ix.max() + 3); gy = np.arange(iy.min() - 1, iy.max() + 3); G = hashn(gx[None, :], gy[:, None], o)   # (lattice values)
        rowi = np.zeros((len(gy), len(wx)), np.float32)
        for k in range(4): rowi += G[:, ix - gx[0] - 1 + k]*wxs[k][None, :]
        col = np.zeros((len(wy), len(wx)), np.float32)
        for k in range(4): col += rowi[iy - gy[0] - 1 + k]*wys[k][:, None]
        n += a*col
    return 1 + amp*n*MOT_STD

def warp_noise(u, v, o):
    """smooth value noise (cubic, unit lattice) at u, v (2-D arrays), about -1..1, the same everywhere in the world"""
    iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); wu = cubic_w(u - iu); wv = cubic_w(v - iv); out = np.zeros(u.shape, np.float32)
    for a in range(4):
        for b in range(4): out += hashn(iu - 1 + a, iv - 1 + b, o)*wu[a]*wv[b]
    return out*0.6

def grade(c, mot):
    """tools/map-tex-grade.py grade 'g' (the warm game look), the mottle given (world space)"""
    p = GR.kuwahara(c, 3)*0.7 + GR.boxmean(c, 1)*0.3
    p = p*0.8 + GR.boxmean(p, 24)*0.2
    p = p**0.9
    p = p*np.array([1.04, 1.01, 0.93], np.float32); p = GR.sat(p, 1.15); p = p*mot[..., None]
    sea = np.clip(((c[..., 2] - c[..., 0]) - 0.12)/0.08, 0, 1)[..., None]
    return np.clip(p*(1 - sea) + c*sea, 0, 1)

# ---- Blender, tiles ----
def render(hp, alb, need, path):
    """MT.render's Blender light over the region in tiles of TILE px (MARG px overlap), heights already in texels (exaggerated); a tile
    is rendered only if a needed texel lies within 40 px of it. Returns the light and the mask of what was rendered"""
    H, Wd = hp.shape; out = np.zeros((H, Wd, 3), np.float32); done = np.zeros((H, Wd), bool)
    for y0 in range(0, H, TILE):
        for x0 in range(0, Wd, TILE):
            if not need[max(0, y0 - 40):y0 + TILE + 40, max(0, x0 - 40):x0 + TILE + 40].any(): continue
            a0, b0 = max(0, y0 - MARG), max(0, x0 - MARG); a1, b1 = min(H, y0 + TILE + MARG), min(Wd, x0 + TILE + MARG)
            tmp = path + f'-t{y0}-{x0}'; np.savez(tmp + '.npz', h=hp[a0:a1, b0:b1], alb=MT.srgb2lin(alb[a0:a1, b0:b1]).astype(np.float32))
            import subprocess
            rr = subprocess.run([MT.BPY, '-I', os.path.join(ROOT, 'tools', 'map-tex-blender.py'), tmp + '.npz', tmp + '.png'], capture_output=True, text=True)
            os.remove(tmp + '.npz')
            if rr.returncode: raise SystemExit(rr.stdout[-1500:] + rr.stderr[-1500:])
            t = np.asarray(Image.open(tmp + '.png').convert('RGB')).astype(np.float32)/255; os.remove(tmp + '.png')
            ys, xs = slice(y0, min(H, y0 + TILE)), slice(x0, min(Wd, x0 + TILE))
            out[ys, xs] = t[y0 - a0:y0 - a0 + (ys.stop - y0), x0 - b0:x0 - b0 + (xs.stop - x0)]; done[ys, xs] = True
    return out, done

# ---- the game's land and the add-on's footprint, in map units ----
_LM = {}
def land_at(wx, wy):
    """the game's land (any coast detail level, tools/map-world-mask.js) at these map coordinates, nearest"""
    if 'm' not in _LM:
        j = json.load(open(os.path.join(WD, 'landmask.json'))); _LM['K'] = j['K']; _LM['m'] = np.asarray(Image.open(os.path.join(WD, 'landmask.png')).convert('L')) > 127
    K, M = _LM['K'], _LM['m']; xi = np.clip((wx*K).astype(int), 0, M.shape[1] - 1); yi = np.clip((wy*K).astype(int), 0, M.shape[0] - 1)
    out = M[yi[:, None], xi[None, :]]; out &= ((wx >= 0) & (wx*K < M.shape[1]))[None, :]; out &= ((wy >= 0) & (wy*K < M.shape[0]))[:, None]; return out

_AM = {}
def addon_at(wx, wy):
    """the add-on's alpha (tools/map-world-plan.py addon.png, AK px a unit), bilinear"""
    if 'a' not in _AM: _AM['a'] = np.asarray(Image.open(os.path.join(WD, 'addon.png')), np.float32)/255; _AM['k'] = PLAN['addon']['AK']
    A, k = _AM['a'], _AM['k']
    return MT.bilinear(A, np.broadcast_to(wx[None, :]*k, (len(wy), len(wx))), np.broadcast_to(wy[:, None]*k, (len(wy), len(wx))))*(
        (wx >= 0)[None, :] & (wy >= 0)[:, None] & (wx*k < A.shape[1])[None, :] & (wy*k < A.shape[0])[:, None])

def grow(m, n):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m

# ---- a region ----
def region(r, bi, bj, srcs, out_dir):
    t0 = time.time(); pages = {(i, j) for i, j, _ in PLAN['levels'][str(r)] if i//B == bi and j//B == bj}
    if not pages: return None
    tx = np.arange(bi*B*PX - PAD, (bi + 1)*B*PX + PAD); ty = np.arange(bj*B*PX - PAD, (bj + 1)*B*PX + PAD)
    wx = X0 + (tx + 0.5)/r; wy = Y0 + (ty + 0.5)/r; lon = lon_of(wx); lat = lat_of(wy)
    mpp_r = ((1/r)*UNIT_DEG*111320*np.cos(np.radians(lat)))[:, None].astype(np.float32); mpp_c = float(np.median(mpp_r))
    # what is needed: texels of the region's pages on the game's land (grown 2 texels; for the add-on: inside its footprint)
    inpg = np.zeros((len(ty), len(tx)), bool)
    for i, j in pages:
        inpg[PAD + (j - bj*B)*PX:PAD + (j - bj*B + 1)*PX, PAD + (i - bi*B)*PX:PAD + (i - bi*B + 1)*PX] = True
    need = grow(land_at(wx, wy), 2) & inpg; AL = None
    if r >= 10: AL = addon_at(wx, wy); need &= AL > 0
    if not need.any(): return None
    # only the needed texels' box and an apron of PAD round it is made (the rest of the region is more than PAD from anything shown)
    rs, cs = np.nonzero(need.any(1))[0], np.nonzero(need.any(0))[0]; R0, R1, C0, C1 = max(0, rs[0] - PAD), min(len(ty), rs[-1] + PAD + 1), max(0, cs[0] - PAD), min(len(tx), cs[-1] + PAD + 1)
    full = (len(ty), len(tx)); wx, wy, lon, lat, mpp_r, needC = wx[C0:C1], wy[R0:R1], lon[C0:C1], lat[R0:R1], mpp_r[R0:R1], need[R0:R1, C0:C1]
    # the data
    if r <= 5: hgt, col = srcs['w'].sample(lon, lat)
    else:
        col = srcs['ne'].sample(lon, lat); hgt = srcs['e15'].sample(lon, lat, lambda: srcs['w1'].sample(lon, lat)[0])
    a, water, snow, rock, wts = albedo_a(hgt, col, LAT2(lat, len(lon)), mpp_r, mpp_c, snow_floor(srcs['D'], lon, lat))
    cc = albedo_c(a, lon, lat, mpp_r, water, snow, rock, wts, r)
    ex = np.maximum(1.5, 2.4*np.sqrt(mpp_r/100)); hp = (np.maximum(hgt, 0)/mpp_r*ex).astype(np.float32)
    lit, done = render(hp, cc, needC, os.path.join(out_dir, f'tmp-{bi}-{bj}'))
    g = grade(lit, mottle_world(wx, wy, r))
    g = MP.fill(g, grow(water, 2) | ~done)
    g = np.pad(g, ((R0, full[0] - R1), (C0, full[1] - C1), (0, 0)), mode='edge'); done = np.pad(done, ((R0, full[0] - R1), (C0, full[1] - C1)))   # (back to the whole region: the edges held)
    alpha = np.ones(g.shape[:2], np.float32) if AL is None else AL
    jobs = []
    for i, j in sorted(pages):
        y, x = PAD + (j - bj*B)*PX, PAD + (i - bi*B)*PX
        if not need[y:y + PX, x:x + PX].any(): continue
        rgba = np.concatenate([np.clip(g[y:y + PX, x:x + PX], 0, 1), alpha[y:y + PX, x:x + PX, None]], -1)
        im = Image.fromarray((rgba*255 + 0.5).astype(np.uint8), 'RGBA'); jobs.append((os.path.join(out_dir, f'{i}_{j}.webp'), im if AL is not None else im.convert('RGB')))
    def save(fj): fj[1].save(fj[0], 'WEBP', quality=82, method=6); return os.path.getsize(fj[0])
    with ThreadPoolExecutor(4) as ex: sizes = list(ex.map(save, jobs))
    row = dict(r=r, region=[bi, bj], pages=len(sizes), bytes=sum(sizes), rendered=round(float(done.mean()), 3), sec=round(time.time() - t0))
    with open(os.path.join(out_dir, 'log.jsonl'), 'a') as f: f.write(json.dumps(row) + '\n')
    print(row, flush=True); return row

def LAT2(lat, w): return np.broadcast_to(lat[:, None], (len(lat), w))

def sources(D, T, r):
    if r <= 5: return {'w': World1m(D, {1.25: 4, 2.5: 2, 5: 1}[r]), 'D': D}
    w1 = {}
    class Lazy:
        def sample(self, lon, lat):
            if 'w' not in w1: w1['w'] = World1m(D, 1)
            return w1['w'].sample(lon, lat)
    return {'ne': Ne1(D), 'e15': Etopo15(T, {10: 2, 20: 1}[r]), 'w1': Lazy(), 'D': D}

def regions_of(r): return sorted({(i//B, j//B) for i, j, _ in PLAN['levels'][str(r)]})

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 3: print(__doc__); sys.exit()
    D, T, r = a[0], a[1], float(a[2]); r = int(r) if r == int(r) else r
    out_dir = os.path.join(WD, 'pages-dev' if DEV else 'pages', str(r)); os.makedirs(out_dir, exist_ok=True)
    regs = regions_of(r)
    if '--regions' in a: regs = [tuple(int(v) for v in s.split(',')) for s in a[a.index('--regions') + 1].split(';')]
    if '--part' in a: k, n = (int(v) for v in a[a.index('--part') + 1].split('/')); regs = regs[k::n]   # (--part k/n: every n-th region from k, for parallel runs)
    if '--skip-done' in a:
        done = set()
        for f in glob.glob(os.path.join(out_dir, 'log.jsonl')):
            for ln in open(f): done.add(tuple(json.loads(ln)['region']))
        regs = [g for g in regs if g not in done]
    srcs = sources(D, T, r); print(f'r {r}: {len(regs)} regions', flush=True)
    for bi, bj in regs: region(r, bi, bj, srcs, out_dir)
