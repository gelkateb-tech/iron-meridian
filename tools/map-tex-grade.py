"""Step 1b: the game look of texture way (c) (owner 2026-12-09 23:45: "same real mountains and coastlines, but colours graded warmer, a bit
more saturated and softer, slightly painted, like CoN's map ... Colour work only, no Gemini").

A grade of the finished (c) pictures (tools/map-tex-test.py), nothing redrawn:
- painted: a Kuwahara filter (each pixel takes the mean colour of the calmest of the four squares around it), so fine detail turns into
  small flat brush patches while edges, ridges and coasts stay crisp
- softer: shadows lifted and local contrast eased (a fifth of a wide blur mixed back in)
- warmer and a bit more saturated: red up, blue down, saturation +15%
- a faint low-frequency mottle (+-4% light), like a painted map's paper
The extra 'cool' grade ('k'): the same painting and softening, but CoN's own palette as seen in the owner's pictures: land pulled toward a
dark teal-green, deserts toward olive, darker overall, a stronger mottle.

usage: python3 -I tools/map-tex-grade.py [area ...]      (reads and writes .shots-zoom/tex/<area>-<level>-c.png -> -g.png, -k.png)
"""
import os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = os.path.join(ROOT, '.shots-zoom', 'tex')

def boxmean(a, r):
    """mean over the (2r+1) square round each pixel, edges held (a: h x w or h x w x c)"""
    pad = [(r + 1, r), (r + 1, r)] + [(0, 0)]*(a.ndim - 2); p = np.pad(a, pad, mode='edge').astype(np.float64)
    c = p.cumsum(0).cumsum(1); k = 2*r + 1
    return ((c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k])/(k*k)).astype(np.float32)

def kuwahara(img, r):
    """the mean colour of the calmest (least varied in light) of the four (r+1) squares that touch each pixel"""
    L = img @ np.array([0.299, 0.587, 0.114], np.float32); h, w = L.shape
    m = boxmean(img, r//2 if r > 1 else 1); mL = boxmean(L, r//2 if r > 1 else 1); v = boxmean(L*L, r//2 if r > 1 else 1) - mL*mL
    o = (r + 1)//2; best = None; out = np.zeros_like(img)
    for dy in (-o, o):
        for dx in (-o, o):
            vs = np.roll(np.roll(v, dy, 0), dx, 1); ms = np.roll(np.roll(m, dy, 0), dx, 1)
            if best is None: best = vs; out[:] = ms
            else: k = vs < best; best = np.where(k, vs, best); out[k] = ms[k]
    return out

def mottle(h, w, seed, amp):
    rng = np.random.default_rng(seed); n = np.zeros((h, w), np.float32)
    for s, a in ((96, 1.0), (40, 0.6), (16, 0.35)):
        g = rng.standard_normal((h//s + 2, w//s + 2)).astype(np.float32)
        n += a*np.asarray(Image.fromarray(g).resize((w + s, h + s), Image.BICUBIC))[:h, :w]
    return 1 + amp*n/np.abs(n).max()

def sat(c, k):
    L = (c @ np.array([0.299, 0.587, 0.114], np.float32))[..., None]; return L + (c - L)*k

def grade(c, cool, seed):
    p = kuwahara(c, 3)*0.7 + boxmean(c, 1)*0.3                              # painted (a third of the softened picture kept: no square patches)
    p = p*0.8 + boxmean(p, 24)*0.2                                          # softer: local contrast eased
    p = p**0.9                                                              # shadows lifted
    if not cool:
        p = p*np.array([1.04, 1.01, 0.93], np.float32); p = sat(p, 1.15); p = p*mottle(*p.shape[:2], seed, 0.04)[..., None]
    else:
        L = (p @ np.array([0.299, 0.587, 0.114], np.float32))[..., None]
        teal = np.array([0.22, 0.36, 0.33], np.float32)*(0.55 + 1.1*L)       # land toward CoN's dark teal-green, keeping its light and shade
        p = p*0.45 + teal*0.55; p = sat(p, 1.05)*0.86; p = p*mottle(*p.shape[:2], seed, 0.07)[..., None]
    sea = np.clip(((c[..., 2] - c[..., 0]) - 0.12)/0.08, 0, 1)[..., None]   # (the test's sea colour: the game draws its own sea, so it is left as it was)
    return np.clip(p*(1 - sea) + c*sea, 0, 1)

if __name__ == '__main__':
    areas = sys.argv[1:] or ['ankara', 'amazon', 'caucasus']
    for i, a in enumerate(areas):
        for j, lv in enumerate(['far', 'mid', 'near', 'max']):
            src = os.path.join(T, f'{a}-{lv}-c.png'); c = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255
            for tag, cool in (('g', False), ('k', True)):
                Image.fromarray((grade(c, cool, 7 + 10*i + j)*255 + 0.5).astype(np.uint8)).save(os.path.join(T, f'{a}-{lv}-{tag}.png'))
            print(a, lv, flush=True)
