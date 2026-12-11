# Puts the stills of .test/fx-examples-rec.js together: one sheet per example and device (the frames over time, side by side, each cut round
# the blast and labelled with its second; at most 1600 px wide, JPG).
#   python3 -I tools/fx-sheets.py <rec out dir> <sheets dir>
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont

src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception: FONT = ImageFont.load_default()
for meta in sorted(glob.glob(os.path.join(src, 'st', '*.json'))):
    M = json.load(open(meta)); phone = M['dev'] == 'phone'; d = M['dsf']
    cw, ch = (390, 520) if phone else (720, 480)                       # the cut, css px round the spot (the spot a little below its middle)
    tw = 260 if phone else 400; per = 6 if phone else 4                  # tile width; tiles a row (<= 1600 px)
    tiles = []
    for f, t in zip(M['stills'], M['at']):
        im = Image.open(f).convert('RGB'); W, H = im.size
        x0 = max(0, min(W - cw*d, int((M['sx'] - cw/2)*d))); y0 = max(0, min(H - ch*d, int((M['sy'] - ch*0.62)*d)))
        im = im.crop((x0, y0, x0 + min(cw*d, W), y0 + min(ch*d, H))); im = im.resize((tw, round(im.height*tw/im.width)), Image.LANCZOS)
        g = ImageDraw.Draw(im); lab = '%.2f s' % t if t < 1 else '%.1f s' % t
        g.rectangle((4, 4, 12 + 11*len(lab), 30), fill=(0, 0, 0)); g.text((8, 7), lab, fill=(255, 255, 255), font=FONT); tiles.append(im)
    rows = [tiles[i:i + per] for i in range(0, len(tiles), per)]; th = tiles[0].height; cap = 34
    sheet = Image.new('RGB', (tw*per, cap + th*len(rows)), (24, 26, 30)); g = ImageDraw.Draw(sheet)
    g.text((8, 8), M['cap'] + ('  (iPhone 13)' if phone else '  (desktop 1600 x 900)'), fill=(235, 235, 235), font=FONT)
    for r, row in enumerate(rows):
        for c, im in enumerate(row): sheet.paste(im, (c*tw, cap + r*th))
    out = os.path.join(dst, '%s-%s.jpg' % (M['name'], M['dev'])); sheet.save(out, quality=86); print(out, sheet.size)
