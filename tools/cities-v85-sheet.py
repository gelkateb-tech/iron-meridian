"""The three-way city sheets (owner 11 Dec 01:06 point 6): for each place and device, rows = zooms (opening, mid hex 146.8, close hex 240,
and a detail of the close zoom: 2x on desktop, the phone's own pixels on the phone), columns = the looks (v88 today | v85 plain | v85 + Gemini textures), from the shots of
tools/cities-v85-shots.js. JPG, 1600 px wide at most.
usage: python3 -I tools/cities-v85-sheet.py <raw-dir> <out-dir> [tag:label ...]
"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

RAW, OUT = sys.argv[1], sys.argv[2]
COLS = [a.split(':', 1) for a in sys.argv[3:]] or [['v88', 'v88 today (picture cities)'], ['v85', 'v85 plain (code-built)'], ['gem', 'v85 + Gemini textures']]
os.makedirs(OUT, exist_ok=True)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except Exception: F = f2 = ImageFont.load_default()
for place in ['ankara', 'istanbul', 'brussels']:
    for dev in ['desk', 'phone']:
        rows = [('open', 'opening zoom'), ('hex146.8', 'mid zoom (hex 146.8)'), ('hex240', 'close zoom (hex 240)')] + [('hex240d', 'close zoom, detail 2x' if dev == 'desk' else "close zoom, detail (the phone's own pixels)")]
        cw = 520; cells = []
        for key, lab in rows:
            row = []
            for tag, _ in COLS:
                fn = os.path.join(RAW, f'{tag}-{place}-{dev}-{key.rstrip("d")}.png')
                if not os.path.exists(fn): row.append(None); continue
                im = Image.open(fn).convert('RGB'); W, H = im.size
                if dev == 'desk':
                    box = (130, 125, 1130, 775) if key != 'hex240d' else (430, 300, 830, 560)
                else:
                    box = (0, int(H*0.17), W, int(H*0.17) + W) if key != 'hex240d' else (W//4, H//2 - W//4, 3*W//4, H//2 + W//4)
                im = im.crop(box); im = im.resize((cw, round(cw*im.size[1]/im.size[0])), Image.LANCZOS); row.append(im)
            cells.append((lab, row))
        rh = [max((c.size[1] for c in r if c), default=200) for _, r in cells]
        top = 70; S = Image.new('RGB', (len(COLS)*(cw + 8) + 8, top + sum(h + 34 for h in rh) + 8), (24, 26, 28)); d = ImageDraw.Draw(S)
        d.text((10, 8), f'{place.title()}, {"desktop 1600x900" if dev == "desk" else "iPhone 13"}: cities three ways (same game, local noon, each town at its own level)', font=F, fill=(240, 240, 240))
        for j, (_, lab) in enumerate(COLS): d.text((8 + j*(cw + 8), 40), lab, font=f2, fill=(255, 214, 120))
        y = top
        for (lab, row), h in zip(cells, rh):
            d.text((10, y + 6), lab, font=f2, fill=(200, 220, 230)); y += 30
            for j, c in enumerate(row):
                if c: S.paste(c, (8 + j*(cw + 8), y))
                else: d.rectangle((8 + j*(cw + 8), y, 8 + j*(cw + 8) + cw, y + h), outline=(90, 90, 90)); d.text((20 + j*(cw + 8), y + 20), 'missing', font=f2, fill=(200, 90, 90))
            y += h + 4
        S.save(os.path.join(OUT, f'cities-3way-{place}-{dev}.jpg'), quality=86); print(place, dev, S.size)
