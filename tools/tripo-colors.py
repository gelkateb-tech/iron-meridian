#!/usr/bin/env python3
"""Uniform colours of the five doctrines, sampled from our own infantry side pictures
(assets/art-src/ul-inf-<doctrine>-1-side.webp): the soldier's body below the helmet, without the
grey background, skin, the dark rifle and the deep shadows; three camo tones (dark, mid, light) by k-means.
Writes tripo-out/show/doctrine-colors.json."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'tripo-out', 'show'); os.makedirs(OUT, exist_ok=True)
res = {}
for d in ['china', 'east', 'europe', 'export', 'nato']:
    im = np.asarray(Image.open(os.path.join(ROOT, f'assets/art-src/ul-inf-{d}-1-side.webp')).convert('RGB')).astype(float)
    H, W, _ = im.shape
    bg = np.median(np.concatenate([im[:20].reshape(-1, 3), im[-20:].reshape(-1, 3)]), axis=0)
    fg = Image.fromarray(((np.abs(im - bg).sum(2) > 60)*255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))   # the soldier, edges eaten away
    fg = np.asarray(fg)[int(H*0.2):int(H*0.85)].reshape(-1) > 0
    p = im[int(H*0.2):int(H*0.85)].reshape(-1, 3)
    mx, mn = p.max(1), p.min(1); sat = (mx - mn)/np.maximum(mx, 1); lum = p @ [0.299, 0.587, 0.114]
    keep = fg & (lum > 40) & (lum < 215) & (sat > 0.07)
    skin = (p[:, 0] > p[:, 1] + 18) & (p[:, 1] > p[:, 2] + 8) & (sat > 0.22) & (lum > 95)
    q = p[keep & ~skin]
    rng = np.random.default_rng(1); c = q[rng.choice(len(q), 3, replace=False)]
    for _ in range(30):
        lab = np.argmin(((q[:, None] - c[None])**2).sum(2), 1)
        c = np.array([q[lab == k].mean(0) if (lab == k).any() else c[k] for k in range(3)])
    share = [float((lab == k).mean()) for k in range(3)]
    o = np.argsort(c @ [0.299, 0.587, 0.114])
    res[d] = {'tones': ['#%02x%02x%02x' % tuple(int(round(v)) for v in c[k]) for k in o], 'share': [round(share[k], 3) for k in o]}
    print(d, res[d])
json.dump(res, open(os.path.join(OUT, 'doctrine-colors.json'), 'w'), indent=1)
