"""The profile's turning hologram (docs/ICONS-1210.md): unwraps the hologram globe that is already painted in assets/art/menu-background.webp into a
longitude x latitude strip, assets/art/lb-holo.webp (1024 x 512, no new art, no API call). The page (lbHolo in index.html) projects the strip back
onto a disc exactly over the picture's globe and turns it slowly, so the globe in the picture itself seems to rotate: the strip is one period of 280
degrees, its middle 140 degrees the picture's own pixels (the disc looks like the picture at rest), the rest folded back as a mirror, so the loop closes without a seam.
The globe's place in the 1920 x 1072 picture is HOLO below (the same numbers are in index.html, HOLO_*).
usage: python3 -I tools/prep-holo.py"""
import os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CX, CY, R = 979.0, 449.0, 205.0      # the globe in the picture: centre and the radius of the disc that turns (px of the 1920 x 1072 picture)
TW, TH = 1024, 512
im = np.asarray(Image.open(os.path.join(ROOT, 'assets', 'art', 'menu-background.webp')).convert('RGB')).astype(np.float32)
H, W, _ = im.shape
lon = ((np.arange(TW) + 0.5) / TW * 280.0 - 140.0) * np.pi / 180   # the strip is one period of 280 degrees (-140 .. 140)
lat = np.pi / 2 - (np.arange(TH) + 0.5) / TH * np.pi       # pi/2 .. -pi/2
LON, LAT = np.meshgrid(lon, lat)
# only the front 140 degrees (+-70, short of the sphere's edge, where the picture's rim glow and the stretching would show) are the picture's own pixels;
# beyond +-70 degrees the strip folds back (a mirror), so one period (280 degrees) closes without a seam
a70 = np.radians(70)
src = np.where(np.abs(LON) <= a70, LON, np.sign(LON) * 2 * a70 - LON)
X = CX + R * np.cos(LAT) * np.sin(src)
Y = CY - R * np.sin(LAT)
x0 = np.clip(np.floor(X).astype(int), 0, W - 2); y0 = np.clip(np.floor(Y).astype(int), 0, H - 2)
fx = (X - x0)[..., None]; fy = (Y - y0)[..., None]
out = (im[y0, x0] * (1 - fx) * (1 - fy) + im[y0, x0 + 1] * fx * (1 - fy) + im[y0 + 1, x0] * (1 - fx) * fy + im[y0 + 1, x0 + 1] * fx * fy)
p = os.path.join(ROOT, 'assets', 'art', 'lb-holo.webp')
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(p, 'WEBP', quality=88, method=6)
print(os.path.relpath(p, ROOT), os.path.getsize(p) // 1024, 'KB')
