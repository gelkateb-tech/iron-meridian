"""Full world texture (Step 1b): the page grid, which pages are needed, and which get the mountain add-on.

Pages are 512 px squares on one world grid (origin X0, Y0 in map units), each level's page a quarter of the coarser one's:
  r 1.25, 2.5, 5 (texels a map unit; the 1' data): every page that touches the game's land (tools/map-world-mask.js, grown by a margin)
  r 10, 20 (the mountain add-on, 15" data): the land with more than RELIEF m of relief (highest minus lowest land, 1' data, within a
  WIN-minute square, about 24 km: 12-13% of the land by map area, as measured for the owner's "about 17 MB"), faded out over FEATHER map units
  past its edge (the add-on's alpha, .shots-zoom/world/addon.png, 2 px a map unit); the r 20 pages that hold any of it, the r 10 over them.
usage: python3 -I tools/map-world-plan.py <npy data folder>      Out: .shots-zoom/world/plan.json; prints the counts, the add-on's share
of the land and the 15" tiles to download.
"""
import json, math, os, sys
import numpy as np
from scipy import ndimage as nd
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); WD = os.path.join(ROOT, '.shots-zoom', 'world')
P = dict(OX=11.464101615137753, OY=12, W=600, H=313, HS=4, SQ3=1.7320508075688772, YMAX=1.7549439565266582, YMIN=-1.0955570454051287, lon0=-169)
PX = 512; X0, Y0 = -51.2, -51.2; LEVELS = [1.25, 2.5, 5, 10, 20]; RELIEF = float(os.environ.get('RELIEF', 800)); WIN = int(os.environ.get('WIN', 13)); FEATHER = float(os.environ.get('FEATHER', 1.0)); AK = 2

def lonlat(wx, wy):
    lon = P['lon0'] + ((wx - P['OX'])/(P['HS']*P['SQ3']) + 0.5)/P['W']*360
    m = P['YMAX'] - (wy - P['OY'])/((P['H'] - 1)*P['HS']*1.5)*(P['YMAX'] - P['YMIN'])
    return lon, (np.arctan(np.exp(m/1.25)) - math.pi/4)/0.4*180/math.pi

def addon_mask(E, WW, WH, M, K):
    """the add-on's alpha in map units (AK px a unit): core = land with more than RELIEF m of relief within WIN', grown and faded by FEATHER"""
    e = np.asarray(E[0:150*60, :]).astype(np.float32); land = e > 0   # (rows 90N..60S: the map spans 78N..56S)
    mx = nd.maximum_filter(np.where(land, e, -1e4), size=WIN); mn = nd.minimum_filter(np.where(land, e, 1e5), size=WIN)
    core = nd.binary_opening((mx - mn > RELIEF) & land, np.ones((5, 5), bool)); del mx, mn, e   # (specks under about 9 km dropped)
    w, h = math.ceil(WW*AK), math.ceil(WH*AK); gx = (np.arange(w) + 0.5)/AK; gy = (np.arange(h) + 0.5)/AK
    lon, _ = lonlat(gx, np.zeros(1)); _, lat = lonlat(np.zeros(1), gy)
    ci = np.clip(((lon + 180) % 360*60).astype(int), 0, 21599); ri = np.clip(((90 - lat)*60).astype(int), 0, core.shape[0] - 1)
    a = core[ri[:, None], ci[None, :]].astype(np.float32)
    ml = np.asarray(Image.fromarray(M.astype(np.uint8)*255).resize((w, h), Image.BOX)) > 0   # (the game's land)
    a = a*ml; core_share = float(a.sum()/ml.sum())
    a = np.clip(2*nd.uniform_filter(a, size=int(2*FEATHER*AK) | 1), 0, 1)*ml   # (faded over FEATHER across the core's edge: whole at it, none FEATHER outside)
    return a, core_share, float((a > 0).sum()/ml.sum()), float(a.sum()/ml.sum())

def main(D):
    mj = json.load(open(os.path.join(WD, 'landmask.json'))); K = mj['K']; WW, WH = mj['W'], mj['H']
    M = np.asarray(Image.open(os.path.join(WD, 'landmask.png')).convert('L')) > 127
    E = np.load(os.path.join(D, 'elev60.npy'), mmap_mode='r')
    out = {'PX': PX, 'X0': X0, 'Y0': Y0, 'W': WW, 'H': WH, 'levels': {}}
    nx = math.ceil((WW + 51.2 - X0)/(PX/1.25)); ny = math.ceil((WH + 51.2 - Y0)/(PX/1.25))
    def land_in(x0, y0, x1, y1, grow):
        a, b = max(0, int((x0 - grow)*K)), min(M.shape[1], int(math.ceil((x1 + grow)*K))); c, d = max(0, int((y0 - grow)*K)), min(M.shape[0], int(math.ceil((y1 + grow)*K)))
        return a < b and c < d and M[c:d, a:b].any(), (M[max(0, int(y0*K)):max(0, int(y1*K)), max(0, int(x0*K)):max(0, int(x1*K))].sum()/K/K if x1 > 0 and y1 > 0 else 0)
    landA = M.sum()/K/K
    AM, cs, fs, ws = addon_mask(E, WW, WH, M, K); Image.fromarray((AM*255 + 0.5).astype(np.uint8)).save(os.path.join(WD, 'addon.png')); out['addon'] = dict(core=cs, feathered=fs, alpha=ws, relief=RELIEF, win=WIN, feather=FEATHER, AK=AK)
    print('add-on share of land: core %.3f, with feather %.3f (alpha-weighted %.3f)' % (cs, fs, ws), flush=True)
    for r in LEVELS:
        S = PX/r; rows = []
        for j in range(round(ny*r/1.25)):
            for i in range(round(nx*r/1.25)):
                x0, y0 = X0 + i*S, Y0 + j*S; ok, la = land_in(x0, y0, x0 + S, y0 + S, 2)
                if not ok: continue
                if r >= 10:
                    if r == 10: continue   # (r 10: over every chosen r 20 page)
                    a0, a1, b0, b1 = max(0, int(y0*AK)), max(0, int((y0 + S)*AK)), max(0, int(x0*AK)), max(0, int((x0 + S)*AK))
                    if not (AM[a0:a1, b0:b1] > 0).any(): continue
                rows.append([i, j, round(la, 1)])
        out['levels'][str(r)] = rows
    r20 = out['levels']['20']; s10 = sorted({(i//2, j//2) for i, j, _ in r20}); out['levels']['10'] = [[i, j, 0] for i, j in s10]
    tiles = set()
    for i, j, _ in r20:
        S = PX/20; x0, y0 = X0 + i*S - 10, Y0 + j*S - 10; lon, lat = lonlat(np.array([x0, x0 + S + 20]), np.array([y0, y0 + S + 20]))
        for lo0 in np.arange(math.floor(lon[0]/15)*15, lon[1], 15):
            lo = (lo0 + 180) % 360 - 180
            for la in np.arange(math.floor(lat[1]/15)*15, lat[0], 15):
                n = la + 15; tiles.add(f"{'N' if n >= 0 else 'S'}{abs(int(n)):02d}{'E' if lo >= 0 else 'W'}{abs(int(lo)):03d}")
    out['tiles15'] = sorted(tiles); out['relief'] = RELIEF
    json.dump(out, open(os.path.join(WD, 'plan.json'), 'w'))
    for r in LEVELS: print('r', r, 'pages', len(out['levels'][str(r)]))
    print('15" tiles', len(tiles))

if __name__ == '__main__': main(sys.argv[1])
