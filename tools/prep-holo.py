"""The profile's turning hologram (docs/ICONS-1210.md): makes assets/art/lb-holo.webp, a full 360-degree longitude x latitude strip (2048 x 512) of the
hologram globe that is already painted in assets/art/menu-background.webp (no API call, no new art from outside). The page (lbHolo in index.html)
projects the strip back onto a disc exactly over the picture's globe and turns it slowly: 4 degrees a second, a whole turn in 90 s.
 - The FRONT (the picture's own globe, unwrapped: orthographic, +-90 degrees) is kept as it is within +-68 degrees of the middle, so the globe at rest is
   the picture (the outer 7 percent of the disc's radius is faded out by the page anyway); beyond that it blends into
 - the REST OF THE WORLD, generated here in the picture's hologram style from the game's own earth (assets/art/earth-day.webp, the globe texture made from the
   game's world): the same coast, put where the picture's globe has its continents (fitted: the longitude facing us, a latitude shift and a stretch), drawn with
   the colours sampled from the picture: its dark teal sea with its rings, the teal-cyan land with its bright dots, the orange coast lines and their glow.
usage: python3 -I tools/prep-holo.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CX, CY, R = 979.0, 449.0, 205.0      # the globe in the picture: centre and the radius of the disc that turns (px of the 1920 x 1072 picture)
TW, TH = 2048, 512
KEEPS = ((62.0, 90.0), (28.0, 70.0))   # the picture's own pixels up to +-KEEP degrees from the middle, the generated world from +-FADE: strip 0 keeps most of the picture (the globe at rest),
# strip 1 keeps only its calm middle (the picture's stretched edge would smear when it turns to the middle): the page uses strip 0 at rest and fades to strip 1 over the first 45 degrees of the turn and back over the last 20
pic = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'art', 'menu-background.webp')).convert('RGB')).astype(np.float32)
H, W, _ = pic.shape
lon = ((np.arange(TW) + 0.5) / TW * 360.0 - 180.0)          # degrees, 0 = facing us
lat = 90.0 - (np.arange(TH) + 0.5) / TH * 180.0
LON, LAT = np.meshgrid(lon, lat)
# ---- the picture's front, unwrapped (valid within +-90 degrees)
sl, bl = np.radians(LON), np.radians(LAT)
X = CX + R * np.cos(bl) * np.sin(sl); Y = CY - R * np.sin(bl)
x0 = np.clip(np.floor(X).astype(int), 0, W - 2); y0 = np.clip(np.floor(Y).astype(int), 0, H - 2); fx = (X - x0)[..., None]; fy = (Y - y0)[..., None]
P = (pic[y0, x0] * (1 - fx) * (1 - fy) + pic[y0, x0 + 1] * fx * (1 - fy) + pic[y0 + 1, x0] * (1 - fx) * fy + pic[y0 + 1, x0 + 1] * fx * fy)
front = np.abs(LON) <= 60
# ---- the game's earth: a land mask in earth coordinates
earth = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'art', 'earth-day.webp')).convert('L').resize((2048, 1024), Image.LANCZOS)).astype(np.float32)
earth = ndi.gaussian_filter(earth, 0.8)
LAND = np.clip((earth - 52) / 22, 0, 1)
def geo(l0, dlat, sx, sy):
    """strip coordinates -> earth texture coordinates (pixels), for the earth turned so that longitude l0 faces us, with a latitude shift and a stretch"""
    gl = l0 + LON / sx; gb = (LAT - dlat) / sy
    gl = (gl + 180.0) % 360.0 - 180.0; gb = np.clip(gb, -89.9, 89.9)
    return (gl + 180.0) / 360.0 * 2048 - 0.5, (90.0 - gb) / 180.0 * 1024 - 0.5
def land_in_strip(p):
    ex, ey = geo(*p); return ndi.map_coordinates(LAND, [ey, ex], order=1, mode='wrap')
# ---- fit: the strip's land edges against the picture's orange coast lines
orange = np.clip((P[..., 0] - P[..., 2] - 30) / 90, 0, 1) * np.clip((P[..., 0] - 110) / 80, 0, 1)
orange = ndi.gaussian_filter(orange, 3.0) * front
def score(p):
    m = land_in_strip(p); g = np.hypot(*np.gradient(ndi.gaussian_filter(m, 3.0)))
    return float((g * orange).sum() / (g[front].sum() + 1e-6))
rng = np.random.default_rng(3)
best, bs = (-80.0, 0.0, 1.0, 1.0), -1.0
for l0 in range(-110, -40, 5):
    for dlat in (-10, 0, 10, 20):
        for sx in (0.9, 1.1, 1.3):
            for sy in (0.9, 1.1, 1.3):
                s = score((l0, dlat, sx, sy))
                if s > bs: bs, best = s, (float(l0), float(dlat), sx, sy)
cur, step = list(best), np.array([4.0, 4.0, 0.06, 0.06])
for it in range(120):
    i = rng.integers(0, 4); c = list(cur); c[i] += rng.normal() * step[i]
    s = score(c)
    if s > bs: bs, cur = s, c
    if it % 40 == 39: step *= 0.6
FIT = tuple(cur); print('fit', [round(v, 2) for v in FIT], 'score', round(bs, 4))
# ---- the generated world in the picture's colours
Lm = land_in_strip(FIT)
dist_in = ndi.distance_transform_edt(Lm > 0.5); dist_out = ndi.distance_transform_edt(Lm <= 0.5); sd = np.where(Lm > 0.5, dist_in, -dist_out)   # signed distance to the coast, strip pixels
lum = P.mean(-1); isor = (P[..., 0] - P[..., 2] > 45) & (lum > 120); strong = (P[..., 0] - P[..., 2] > 85) & (lum > 110)
sea_row = np.zeros((TH, 3), np.float32)
for r in range(TH):
    v = P[r, front[r]]; l = lum[r, front[r]]; sea_row[r] = np.median(v[l <= np.percentile(l, 55)], 0)
sea_row = ndi.gaussian_filter1d(sea_row, 3, axis=0)
Lfit = ndi.binary_erosion(Lm > 0.9, iterations=4); fl = front & ~isor & Lfit & (lum < 150)
land_col = np.median(P[fl], 0); land_sd = P[fl].std(0)
coast_col = P[front & strong].mean(0)
print('colours: land', land_col.round(), 'coast', coast_col.round(), 'sea middle', sea_row[TH // 2].round())
rg = np.random.default_rng(7)
Lsm = ndi.gaussian_filter(Lm, 1.2)
G = sea_row[:, None, :] * np.ones((1, TW, 1), np.float32)
G += Lsm[..., None] * (land_col[None, None, :] - sea_row[:, None, :]) * 0.85                                       # the land's teal-cyan lift over the sea
noise = ndi.gaussian_filter(rg.normal(size=(TH, TW)), 0.7); noise /= noise.std()
G += (Lsm * noise)[..., None] * (land_sd * 0.4)                                                            # the land's fine speckle
dots = (rg.random((TH, TW)) < 0.03) & (Lm > 0.5); G += ndi.gaussian_filter(dots.astype(np.float32), 0.6)[..., None] * 2.2 * (land_col * 0.9)   # bright dots on the land
core = np.exp(-(sd / 2.4) ** 2); glow = np.exp(-np.abs(sd) / 9.0) * (sd < 0) * 0.25 + np.exp(-np.abs(sd) / 7.0) * (sd >= 0) * 0.5
G += core[..., None] * (coast_col * 0.95)[None, None, :] + glow[..., None] * (coast_col * 0.35)[None, None, :]    # the orange coast and its glow
G = np.clip(G, 0, 255)
# ---- blend: the picture's front in the middle, the generated world around it (the same everywhere else)
a = np.abs(LON); strips = []
for KEEP, FADE in KEEPS:
    t = np.clip((FADE - a) / (FADE - KEEP), 0, 1); w = (t * t * (3 - 2 * t))[..., None]; strips.append(P * w + G * (1 - w))
out = np.concatenate(strips, 0)   # 2048 x 1024: strip 0 on top, strip 1 below
p = os.path.join(ROOT, 'assets', 'art', 'lb-holo.webp')
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(p, 'WEBP', quality=80, method=6)
print(os.path.relpath(p, ROOT), os.path.getsize(p) // 1024, 'KB')
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((1024, 512)).save('/tmp/claude-0/s/103950331379/scratchpad/sh/strip.png')
