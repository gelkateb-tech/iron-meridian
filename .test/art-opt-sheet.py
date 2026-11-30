# Labelled comparison sheets for the art options (owner notes 2026-11-30): python3 .test/art-opt-sheet.py <indir> <outdir> <item> <title> <label:caption>...
# Reads <indir>/<item>-<label>-<desk|phone>-<play|close>.png (written by .test/art-opt-mapart.js) and writes JPGs no wider than 1600 px:
#   <item>-desk-<zoom>.jpg     the desktop shots in a 2 x 2 grid, each labelled
#   <item>-detail-<zoom>.jpg   the middle of each desktop shot at full size, side by side
#   <item>-phone-<zoom>.jpg    the phone shots side by side
import sys, os
from PIL import Image, ImageDraw, ImageFont
IN, OUT, ITEM, TITLE = sys.argv[1:5]; OPTS = [a.split(':', 1) for a in sys.argv[5:]]
os.makedirs(OUT, exist_ok=True)
def font(sz, bold=False):
    for f in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F1, F2, FT = font(22, True), font(16), font(26, True)
def panel(im, lab, cap, w):
    im = im.convert('RGB'); h = round(im.height*w/im.width); im = im.resize((w, h), Image.LANCZOS)
    bar = 58; c = Image.new('RGB', (w, h + bar), (24, 30, 36)); c.paste(im, (0, bar)); d = ImageDraw.Draw(c)
    d.text((10, 5), lab, font=F1, fill=(255, 214, 102)); d.text((10, 33), cap[:int(w/8.6)], font=F2, fill=(225, 230, 235)); return c
def sheet(tiles, cols, name, sub):
    w, h = tiles[0].width, max(t.height for t in tiles); rows = (len(tiles) + cols - 1)//cols; top = 44
    S = Image.new('RGB', (w*cols + 6*(cols - 1), top + h*rows + 6*(rows - 1)), (12, 16, 20)); d = ImageDraw.Draw(S)
    d.text((10, 8), f'{TITLE}  ·  {sub}', font=FT, fill=(240, 240, 240))
    for i, t in enumerate(tiles): S.paste(t, ((i % cols)*(w + 6), top + (i//cols)*(h + 6)))
    if S.width > 1600: S = S.resize((1600, round(S.height*1600/S.width)), Image.LANCZOS)
    S.save(os.path.join(OUT, name), quality=86); print(os.path.join(OUT, name), S.size)
for z, zn in (('play', 'play zoom (hexPx 150)'), ('close', 'closest zoom (hexPx 240)')):
    got = [(l, c, os.path.join(IN, f'{ITEM}-{l}-desk-{z}.png')) for l, c in OPTS]; got = [g for g in got if os.path.exists(g[2])]
    if got:
        sheet([panel(Image.open(f), l, c, 797) for l, c, f in got], 2, f'{ITEM}-desk-{z}.jpg', f'desktop 1440x900, {zn}')
        det = []
        for l, c, f in got:
            im = Image.open(f); W, H = im.size; cw, ch = 790, 520; det.append(panel(im.crop((W//2 - cw//2 - 175, H//2 - ch//2 + 20, W//2 + cw//2 - 175, H//2 + ch//2 + 20)), l, c, 790))
        sheet(det, 2, f'{ITEM}-detail-{z}.jpg', f'desktop, the middle of the map at full size, {zn}')
    got = [(l, c, os.path.join(IN, f'{ITEM}-{l}-phone-{z}.png')) for l, c in OPTS]; got = [g for g in got if os.path.exists(g[2])]
    if got: sheet([panel(Image.open(f), l, c, 520) for l, c, f in got], len(got), f'{ITEM}-phone-{z}.jpg', f'iPhone 14 Pro (393x852, 3x), {zn}')
