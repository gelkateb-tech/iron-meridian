#!/usr/bin/env python3
"""Tripo test: builds the owner's strips, sheets and the in-game sheets from the frames tools/tripo-render.js wrote.
   python3 -I tools/tripo-pack.py <workdir>
Out (tripo-out/show/):
  game/tri-tank(-hi).webp, game/tri-sol-<doctrine>(-hi).webp, game/tri.js   the ?tripo=1 test's sheets (8 columns; cell = direction*frames + frame)
  strips/<name>-<zoom>.webp (animated, loops) and strips/<name>-<zoom>-sheet.webp (the frames side by side), both with transparency
  contact-sheet.jpg   every strip at both map sizes (the smaller one also 2x), on a grass-coloured ground
Map sizes (device px per metre at dpr 2, from index.html: tmScale = view.s*4.2*TMG[t][1]/TMG[t][0]): the models appear from view.s ~11.5
('near', view.s 12) to the closest zoom ('close', view.s 20). Tank 10.3 / 17.1 px a metre; soldier 23.5 / 39.2 px a metre."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
WORK = sys.argv[1]
OUT = os.path.join(ROOT, 'tripo-out', 'show'); GAME = os.path.join(OUT, 'game'); STR = os.path.join(OUT, 'strips')
for d in (GAME, STR): os.makedirs(d, exist_ok=True)
DOCS = ['china', 'east', 'europe', 'export', 'nato']
SIZES = {'tank': {'near': 10.3, 'close': 17.1}, 'sol': {'near': 23.5, 'close': 39.2}}
COLS = 8

def frames(job):
    d = os.path.join(WORK, job); m = json.load(open(os.path.join(d, 'meta.json')))
    return m, [Image.open(os.path.join(d, 'f%03d.png' % i)).convert('RGBA') for i in range(m['n'])]

def union_box(ims, thr=6, pad=3):
    x0 = y0 = 10**9; x1 = y1 = -1
    for im in ims:
        b = im.getchannel('A').point(lambda v: 255 if v > thr else 0).getbbox()
        if b: x0, y0, x1, y1 = min(x0, b[0]), min(y0, b[1]), max(x1, b[2]), max(y1, b[3])
    W, H = ims[0].size
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(W, x1 + pad), min(H, y1 + pad)
    x0 -= x0 % 2; y0 -= y0 % 2; w = x1 - x0; h = y1 - y0; w += w % 2; h += h % 2
    return x0, y0, w, h

def game_sheet(name, job):
    m, ims = frames(job); x0, y0, w, h = union_box(ims); n = len(ims); rows = -(-n // COLS)
    hi = Image.new('RGBA', (w * COLS, h * rows)); bb = []
    for i, im in enumerate(ims):
        c = im.crop((x0, y0, x0 + w, y0 + h)); hi.paste(c, ((i % COLS) * w, (i // COLS) * h))
        b = c.getchannel('A').point(lambda v: 255 if v > 170 else 0).getbbox() or (0, 0, w, h); bb.append(list(b))
    mid = hi.resize((hi.width // 2, hi.height // 2), Image.LANCZOS)
    hi.save(os.path.join(GAME, name + '-hi.webp'), quality=88, method=6); mid.save(os.path.join(GAME, name + '.webp'), quality=90, method=6)
    return {'w': w, 'h': h, 'ox': round(m['ox'] - x0, 2), 'oy': round(m['oy'] - y0, 2), 'ppm': m['ppm'], 'air': False, 'sea': False, 'bb': bb,
            'dirs': m['dirs'], 'frames': m['frames'], 'cols': COLS, 'groups': m['groups']}

def scaled(ims, k):
    x0, y0, w, h = union_box(ims)
    return [im.crop((x0, y0, x0 + w, y0 + h)).resize((max(2, round(w * k)), max(2, round(h * k))), Image.LANCZOS) for im in ims]

def strip(name, ims, ms):
    ims[0].save(os.path.join(STR, name + '.webp'), save_all=True, append_images=ims[1:], duration=ms, loop=0, lossless=True)
    w, h = ims[0].size; sh = Image.new('RGBA', (w * len(ims), h))
    for i, im in enumerate(ims): sh.paste(im, (i * w, 0))
    sh.save(os.path.join(STR, name + '-sheet.webp'), lossless=True)
    return sh

meta = {}
strips = []   # (label, sheet image)
# the soldiers: one sheet per doctrine; owner strips from direction 1 of 8 (towards the bottom right, like the card pictures)
for doc in DOCS:
    job = 'sol-' + doc
    if not os.path.exists(os.path.join(WORK, job, 'meta.json')): print('missing', job); continue
    meta['tri-sol-' + doc] = game_sheet('tri-sol-' + doc, job)
    m, ims = frames(job); F = m['frames']; d = 1
    for g, (a, n) in m['groups'].items():
        seq = ims[d * F + a: d * F + a + n]
        for z, ppm in SIZES['sol'].items():
            sh = strip(f'soldiers-{g}-{doc}-{z}', scaled(seq, ppm / m['ppm']), 125 if g == 'walk' else 110)
            strips.append((f'soldiers {g}, {doc}, {z} ({ppm} px/m)', sh))
if os.path.exists(os.path.join(WORK, 'tank', 'meta.json')): meta['tri-tank'] = game_sheet('tri-tank', 'tank')
if os.path.exists(os.path.join(WORK, 'tank-strips', 'meta.json')):
    m, ims = frames('tank-strips')
    for g, (a, n) in m['groups'].items():
        seq = ims[a:a + n]
        for z, ppm in SIZES['tank'].items():
            sh = strip(f'tank-{g}-{z}', scaled(seq, ppm / m['ppm']), {'drive': 120, 'turn': 160, 'fire': 90}[g])
            strips.append((f'tank {g}, {z} ({ppm} px/m)', sh))
with open(os.path.join(GAME, 'tri.js'), 'w') as f:
    f.write('// The Tripo test sheets (tools/tripo-pack.py): read by index.html with ?tripo=1 only.\nwindow.TRIPO_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')

# the contact sheet: a grid on a grass ground (the map's land tone), each cell a strip at map size with its name; the tank rows also 2x
GROUND = (104, 112, 74, 255)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); big_font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except Exception: font = big_font = ImageFont.load_default()
S = dict(strips)
def cell(label, im, scale=1):
    if scale != 1: im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    c = Image.new('RGBA', (im.width + 24, im.height + 40), GROUND); ImageDraw.Draw(c).text((12, 6), label, fill=(245, 245, 235, 255), font=font); c.alpha_composite(im, (12, 34)); return c
def row(cells):
    r = Image.new('RGBA', (sum(c.width for c in cells), max(c.height for c in cells)), GROUND); x = 0
    for c in cells: r.alpha_composite(c, (x, 0)); x += c.width
    return r
rows = []
title = lambda t: (lambda im: (ImageDraw.Draw(im).text((12, 8), t, fill=(255, 230, 160, 255), font=big_font), im)[1])(Image.new('RGBA', (3900, 44), GROUND))
rows.append(title('Tripo test: tank (Europe look) and rifle squad (one soldier drawn 3 times, 5 doctrine colours). Map camera and light; transparent in the files.'))
for g in ['drive', 'turn', 'fire']:
    k = [l for l in S if l.startswith('tank ' + g)]
    if k: rows.append(row([cell(l, S[l]) for l in k] + ([cell(k[0].replace('near', 'near, 2x'), S[k[0]], 2)] if g != 'turn' else [])))
for doc in DOCS:
    k = [l for l in S if l.startswith('soldiers ') and (', ' + doc + ',') in l]
    k.sort(key=lambda l: ('close' in l, 'fire' in l))
    if k: rows.append(row([cell(l, S[l]) for l in k]))
CW = max(r.width for r in rows); CH = sum(r.height for r in rows)
cs = Image.new('RGBA', (CW, CH), GROUND); y = 0
for r in rows: cs.alpha_composite(r, (0, y)); y += r.height
cs = cs.convert('RGB')
if cs.width > 4000: cs = cs.resize((4000, round(cs.height * 4000 / cs.width)), Image.LANCZOS)
cs.save(os.path.join(OUT, 'contact-sheet.jpg'), quality=88)
print('sheets', list(meta), 'strips', len(strips), 'contact', cs.size)
