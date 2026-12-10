"""Step 1b, the full world texture: which regions of each level the snow line's floor (tools/map-world-pages.py snow_floor) changes, so
only those are made again. A 1' cell can change when its height is within reach of the old line (over line - 300 m) and the floor is above
the old line; a page is redone when any such cell (grown 0.2 degree) falls in it.

usage: python3 -I tools/map-world-snowfix.py <npy folder>      (prints, per level, the regions as --regions takes them)
"""
import importlib.util, sys, numpy as np, cv2
sp = importlib.util.spec_from_file_location('mw', __file__.replace('map-world-snowfix.py', 'map-world-pages.py')); mw = importlib.util.module_from_spec(sp)
argv = sys.argv; sys.argv = ['x']; sp.loader.exec_module(mw); sys.argv = argv
if len(sys.argv) < 2: print(__doc__); sys.exit()
D = sys.argv[1]; e = np.load(D + '/elev60.npy', mmap_mode='r')
r0, r1 = int((90 - 50)*60), int((90 + 50)*60)   # (the floor is nil from 50 degrees)
lat = 90 - (np.arange(r0, r1) + 0.5)/60; lon = -180 + (np.arange(21600) + 0.5)/60
h = np.asarray(e[r0:r1], np.float32)
line = np.interp(np.abs(lat), [0, 25, 35, 43, 50, 60, 70], [4900, 5200, 4000, 3100, 2500, 1300, 600]).astype(np.float32)[:, None]
M = np.zeros(h.shape, np.uint8)
for k in range(0, len(lat), 600):
    fl = mw.snow_floor(D, lon, lat[k:k + 600]); M[k:k + 600] = ((h[k:k + 600] > line[k:k + 600] - 300) & (fl > line[k:k + 600])).astype(np.uint8)
M = cv2.dilate(M, np.ones((25, 25), np.uint8)) > 0
print('cells that can change:', int(M.sum()))
for r, lv in mw.PLAN['levels'].items():
    regs = set()
    for i, j, _ in lv:
        x0 = mw.X0 + i*mw.PX/float(r); y0 = mw.Y0 + j*mw.PX/float(r); x1 = x0 + mw.PX/float(r); y1 = y0 + mw.PX/float(r)
        lo0, lo1 = mw.lon_of(x0), mw.lon_of(x1); la1, la0 = mw.lat_of(y0), mw.lat_of(y1)
        if la0 > 50 or la1 < -50: continue
        a, b = max(0, int((90 - la1)*60) - r0), min(M.shape[0], int((90 - la0)*60) + 1 - r0)
        c0, c1 = int((lo0 + 180)*60) % 21600, int((lo1 + 180)*60) % 21600
        sub = M[a:b, c0:c1 + 1] if c1 >= c0 else np.concatenate([M[a:b, c0:], M[a:b, :c1 + 1]], 1)
        if b > a and sub.any(): regs.add((i//mw.B, j//mw.B))
    print(r, len(regs), ';'.join(f'{x},{y}' for x, y in sorted(regs)))
