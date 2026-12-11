"""The point-10 construction sheets from the shots of tools/cons-shots.js: rows = today and the options ?cons=1, 2, 3, g; columns = a new site at 20,
55 and 85 percent and a level going up at 55 percent. JPG, 1600 px wide at most. usage: python3 -I tools/cons-sheet.py <raw-cons-dir> <out-dir>
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
R, OUT = sys.argv[1], sys.argv[2]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
MODES = [('none', 'today (default, no flag)'), ('1', '?cons=1 tower crane'), ('2', '?cons=2 luffing crane'), ('3', '?cons=3 mobile crane'), ('g', '?cons=g Gemini crane')]
def sheet(dev, cols, cw, crop, title, fn):
    cells = []
    for m, lab in MODES:
        row = []
        for kind, pf, _ in cols:
            im = Image.open(os.path.join(R, f'cons-{m}-{dev}-{kind}-{pf}.png')).convert('RGB')
            im = im.crop(crop[kind])
            row.append(im.resize((cw, round(cw*im.size[1]/im.size[0])), Image.LANCZOS))
        cells.append((lab, row))
    ch = cells[0][1][0].size[1]; LW = 190
    S = Image.new('RGB', (LW + len(cols)*(cw + 6) + 6, 70 + len(cells)*(ch + 6) + 6), (24, 26, 28)); d = ImageDraw.Draw(S)
    d.text((10, 8), title, font=F, fill=(240, 240, 240))
    for j, (_, _, lab) in enumerate(cols): d.text((LW + 6 + j*(cw + 6), 44), lab, font=f2, fill=(255, 214, 120))
    for i, (lab, row) in enumerate(cells):
        y = 70 + i*(ch + 6); words = lab.split(' ', 1)
        d.text((10, y + 10), words[0], font=f2, fill=(200, 220, 230))
        if len(words) > 1: d.text((10, y + 32), words[1], font=f2, fill=(200, 220, 230))
        for j, im in enumerate(row): S.paste(im, (LW + 6 + j*(cw + 6), y))
    S.save(os.path.join(OUT, fn), quality=86); print(fn, S.size)
sheet('desk', [('site', '0.2', 'new airfield, 20%'), ('site', '0.55', 'new airfield, 55%'), ('site', '0.85', 'new airfield, 85%'), ('level', '0.55', 'factory level 2 to 3, 55%')],
      340, {'site': (120, 110, 320, 280), 'level': (110, 90, 310, 260)}, 'Point 10: construction options, desktop (hex 240, near Bursa), shown 1.7x', 'cons-options-desk.jpg')
sheet('phone', [('site', '0.2', 'airfield 20%'), ('site', '0.55', 'airfield 55%'), ('site', '0.85', 'airfield 85%'), ('level', '0.55', 'factory level, 55%')],
      340, {'site': (236, 330, 636, 670), 'level': (138, 240, 538, 580)}, "Point 10: construction options, iPhone 13 (hex 240, near Bursa; the phone's pixels)", 'cons-options-phone.jpg')
