#!/usr/bin/env python3
"""Find where the map's look jumps during a zoom (Step 1b). Reads tools/zoom-probe.js's output: .shots-zoom/<tag>/<dev>.json and its PNGs.
Each step's picture is enlarged about the map's centre by the zoom between it and the next step, so the two show the same ground; their median
difference (centre part only, away from the screen's panels) is a step's "jump". A smooth zoom keeps it low and even; a switch shows as a spike.
   python3 -I tools/zoom-switch.py <tag> [desk|phone]      -> a table, and .shots-zoom/<tag>/<dev>-jumps.json
"""
import sys, json, os
import numpy as np
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.shots-zoom')
tag = sys.argv[1]; devs = sys.argv[2:] or ['desk', 'phone']
for dev in devs:
    jf = os.path.join(root, tag, dev + '.json')
    if not os.path.exists(jf): continue
    rows = json.load(open(jf)); out = []
    # where the map's view origin sits on the page (the canvas need not start at the page's top left): fitted once on a middle pair
    def fit(a, b):
        A = np.asarray(Image.open(os.path.join(root, tag, a['file'])).convert('L'), np.float32); B = np.asarray(Image.open(os.path.join(root, tag, b['file'])).convert('L'), np.float32)
        k, f, best = a['dpr'], b['s']/a['s'], None
        XX, YY = np.meshgrid(np.arange(a['mapW']*0.2, a['mapW']*0.8, 5), np.arange(a['mapH']*0.25, a['mapH']*0.75, 5))
        for ox in range(-200, 201, 4):
            for oy in range(-200, 201, 4):
                ax = a['x'] + (XX - ox - b['x'])/f + ox; ay = a['y'] + (YY - oy - b['y'])/f + oy
                va = A[(ay*k).astype(int).clip(0, A.shape[0] - 1), (ax*k).astype(int).clip(0, A.shape[1] - 1)]; vb = B[(YY*k).astype(int).clip(0, B.shape[0] - 1), (XX*k).astype(int).clip(0, B.shape[1] - 1)]
                d = float(np.mean(np.abs(va - vb)))
                if best is None or d < best[0]: best = (d, ox, oy)
        return best[1], best[2]
    m = len(rows)*2//3; OXY = fit(rows[m], rows[m + 1]); print(dev, 'view origin on the page (css px):', OXY)
    for a, b in zip(rows, rows[1:]):
        A = Image.open(os.path.join(root, tag, a['file'])).convert('RGB'); B = Image.open(os.path.join(root, tag, b['file'])).convert('RGB')
        k = a['dpr']; f = b['s']/a['s']; w, h = A.size
        # the next frame's centre half (css box X0..X1, Y0..Y1 round the map's centre) is the same ground as this box of this frame
        mx, my = a['mapW']/2 + OXY[0], a['mapH']/2 + OXY[1]; X0, X1, Y0, Y1 = mx - w/k/4, mx + w/k/4, my - h/k/4, my + h/k/4
        to_a = lambda X, Y: (a['x'] + (X - OXY[0] - b['x'])/f + OXY[0], a['y'] + (Y - OXY[1] - b['y'])/f + OXY[1])
        (ax0, ay0), (ax1, ay1) = to_a(X0, Y0), to_a(X1, Y1)
        crop = A.crop(tuple(int(round(v*k)) for v in (ax0, ay0, ax1, ay1))).resize((int(round((X1 - X0)*k)), int(round((Y1 - Y0)*k))), Image.BICUBIC)
        ref = B.crop(tuple(int(round(v*k)) for v in (X0, Y0, X1, Y1))).resize(crop.size)
        D = np.abs(np.asarray(crop, np.float32) - np.asarray(ref, np.float32)).mean(axis=2); d = float(np.median(D)); d75 = float(np.percentile(D, 75))   # (the median: labels and markers, the same size on screen at every zoom, cover too little of it to move it)
        ch_ = [k2 for k2 in ('dtBucket', 'far', 'lod', 'coast', 'cbl') if a.get(k2) != b.get(k2)]
        if (a['dtAlpha'] < 0.02) != (b['dtAlpha'] < 0.02) or (a['dtAlpha'] < 0.98) != (b['dtAlpha'] < 0.98): ch_.append('dtFade')
        out.append({'from': a['i'], 'to': b['i'], 's0': round(a['s'], 3), 's1': round(b['s'], 3), 'hex0': round(a['hexPx'], 1), 'hex1': round(b['hexPx'], 1), 'jump': round(d, 2), 'p75': round(d75, 2), 'changes': ch_})
    js = [o['jump'] for o in out]; med = float(np.median(js))
    print(f'{dev}: median jump {med:.2f}')
    for o in out:
        flag = ' <<' if o['jump'] > 1.6*med else ''
        print(f"  {o['from']:2d}->{o['to']:2d}  s {o['s0']:6.3f}->{o['s1']:6.3f}  hex {o['hex0']:6.1f}->{o['hex1']:6.1f}  jump {o['jump']:5.2f} p75 {o['p75']:5.2f}{flag}  {','.join(o['changes'])}")
    json.dump(out, open(os.path.join(root, tag, dev + '-jumps.json'), 'w'), indent=1)
