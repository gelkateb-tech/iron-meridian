#!/usr/bin/env python3
# Tripo round 7: python3 -I tools/tripo-tone.py <source picture> <untinted render frames...>  prints the tint for tripo-out/r7-fit.json
# the tint that gives a render (untinted, under the map's sun) its source picture's tone: (picture's mean lightness / render's)^1.7
# (1.7 calibrated on the two tints set by eye in round 5: fighter 0.5 (gives 0.46), frigate 2.4 (gives 2.29)). Model pixels: alpha >= 250; picture: pixels
# clearly unlike its flat grey background (lightness or colour), so its soft shadow is left out.
import sys
from PIL import Image
def lum(p): return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]
def render_mean(fs):
    v = []
    for f in fs:
        im = Image.open(f).convert('RGBA'); im.thumbnail((300, 300))
        v += [lum(p) for p in im.get_flattened_data() if p[3] >= 250]
    return sum(v) / len(v)
def pic_mean(f):
    im = Image.open(f).convert('RGB'); im.thumbnail((300, 300)); px = list(im.get_flattened_data()); w, h = im.size
    cs = [im.getpixel(xy) for xy in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3))]; bg = [sum(c[i] for c in cs) / 4 for i in range(3)]; bl = lum(bg)
    v = [lum(p) for p in px if abs(lum(p) - bl) > 40 or max(p) - min(p) > 28]
    return sum(v) / len(v)
pic, rs = sys.argv[1], sys.argv[2:]
a, b = pic_mean(pic), render_mean(rs)
print(f'picture {a:.1f} render {b:.1f} tint {min(2.6, max(0.35, (a / b) ** 1.7)):.2f}')
