#!/usr/bin/env python3
"""Tripo test: builds the owner's strips, sheets and the in-game sheets from the frames tools/tripo-render.js wrote.
   python3 -I tools/tripo-pack.py <workdir>
Out: assets/units-tri/tri-<type>-<doctrine>(-b|-c|-d)(-hi).webp and assets/units-tri/tri.js   the game's Tripo unit sheets (8 columns; cell = direction*frames + frame)
(tripo-out/show/):
  strips/<name>-<zoom>.webp (animated, loops) and strips/<name>-<zoom>-sheet.webp (the frames side by side), both with transparency
  contact-sheet.jpg   every strip at both map sizes (the smaller one also 2x), on a grass-coloured ground
Map sizes (device px per metre at dpr 2, from index.html: tmScale = view.s*4.2*TMG[t][1]/TMG[t][0]): the models appear from view.s ~11.5
('near', view.s 12) to the closest zoom ('close', view.s 20). Tank 10.3 / 17.1 px a metre; soldier 23.5 / 39.2 px a metre."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
WORK = sys.argv[1]
OUT = os.path.join(ROOT, 'tripo-out', 'show'); GAME = os.path.join(ROOT, 'assets', 'units-tri'); STR = os.path.join(OUT, 'strips')
for d in (GAME, STR): os.makedirs(d, exist_ok=True)
DOCS = ['china', 'east', 'europe', 'export', 'nato']
SIZES = {'tank': {'near': 10.3, 'close': 17.1}, 'sol': {'near': 23.5, 'close': 39.2},
         # the Frigate: the game draws ships at the model scale of TMG.frig (7.4 m model, 1.25), 1.655 times a tank's px per metre
         'frig': {'near': 17.0, 'close': 28.3},
         # the fighter in flight: never smaller than parked, at most 2.4 times today's flight picture: about 35 css px long zoomed out, 115 close in
         'jet': {'far': 4.4, 'close': 13.9}}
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
    return {'w': w, 'h': h, 'ox': round(m['ox'] - x0, 2), 'oy': round(m['oy'] - y0, 2), 'ppm': m['ppm'], 'air': name == 'tri-jet', 'sea': name == 'tri-frig', 'bb': bb,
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
strips = []
# PACK_ONLY=job,job: rebuild only those models' ladders, keeping every other entry of the existing tri.js (no strips, no contact sheet)
ONLY = [j for j in os.environ.get('PACK_ONLY', '').split(',') if j]
if ONLY:
    src = open(os.path.join(GAME, 'tri.js')).read(); meta = json.loads(src[src.index('{'):src.rindex('}') + 1])   # (label, sheet image)
# the soldiers: one sheet per doctrine; owner strips from direction 1 of 8 (towards the bottom right, like the card pictures)
for doc in ([] if ONLY else DOCS):
    job = 'sol-' + doc
    if not os.path.exists(os.path.join(WORK, job, 'meta.json')): print('missing', job); continue
    pass   # (its game sheets: the ladder, below)
    m, ims = frames(job); F = m['frames']; d = 1
    for g, (a, n) in m['groups'].items():
        seq = ims[d * F + a: d * F + a + n]
        for z, ppm in SIZES['sol'].items():
            sh = strip(f'soldiers-{g}-{doc}-{z}', scaled(seq, ppm / m['ppm']), 125 if g == 'walk' else 110)
            strips.append((f'soldiers {g}, {doc}, {z} ({ppm} px/m)', sh))
# the tank, one sheet per doctrine camouflage; the strips: every doctrine driving, and Europe also turning and firing
for doc in ([] if ONLY else DOCS):
    pass   # (its game sheets: the ladder, below)
    if not os.path.exists(os.path.join(WORK, 'tank-strips-' + doc, 'meta.json')): continue
    m, ims = frames('tank-strips-' + doc)
    for g, (a, n) in m['groups'].items():
        if doc != 'europe' and g != 'drive': continue
        seq = ims[a:a + n]
        for z, ppm in SIZES['tank'].items():
            sh = strip(f'tank-{g}-{doc}-{z}', scaled(seq, ppm / m['ppm']), {'drive': 120, 'turn': 160, 'fire': 90}[g])
            strips.append((f'tank {g}, {doc}, {z} ({ppm} px/m)', sh))
# THE SHARP METHOD (owner 2026-12-10: "Keep that render method for every model"): a model rendered big and supersampled, then a ladder of sheet
# pairs (a big sheet and its half) made by Lanczos from the full render and lightly sharpened, so the game always draws it at 70-100% of a sheet's
# own size. LADDERS: job -> (game name, the big sheets' px a metre); each pair is name, name-b, name-c, name-d. The game reads the ladder from the
# base sheet's meta ('ladder': [[sheet, level, px a metre], ...], biggest first).
# (part C, owner 2026-12-11 16:48: "Render the ships' in-game pictures at a higher resolution, so they stay sharp at the closest zoom"): every ship has a new top
# rung at SEA_HI times the old top (rendered at that px a metre), full size only (SEA_FULL: no half sheet, the old top covers that size); the old rungs stay
SEA_HI = 1.5
LADDERS = {'jet': ('tri-jet', [22, 15.5, 5.5, 3.9]), 'jet-hd': ('tri-jet-hd', [22, 15.5, 5.5, 3.9]), 'frig': ('tri-frig', [54.4 * SEA_HI, 54.4, 38.5, 13.6, 9.6])}
# (round 5, 2026-12-10: every model on the ladder: the squads, each doctrine's tank, the transport)
for _d in DOCS: LADDERS['sol-' + _d] = ('tri-sol-' + _d, [64, 45, 16, 11.3]); LADDERS['tank-' + _d] = ('tri-tank-' + _d, [30, 21, 7.5, 5.3])
LADDERS['apc-europe'] = ('tri-apc-europe', [45, 32, 11.2, 8])
# (round 7, the roster in HD: each ground type's ladder is the tank's, scaled to its own top px a metre (tripo-render.js r7ppm), so it draws as sharp)
R7G = {'ifv': (8, 0.86), 'art': (10, 1), 'mlrs': (8, 0.86), 'sam': (9.6, 0.92), 'maa': (9.6, 0.92), 'jam': (5.2, 0.62)}   # (part C: the anti-air guns, the jammers)
for _t, (_L, _sh) in R7G.items():
    _p = 30 * _sh * 9.8 / _L
    for _d in DOCS: LADDERS[f'{_t}-{_d}'] = (f'tri-{_t}-{_d}', [round(_p * f, 2) for f in (1, 0.7, 0.25, 0.1767)])
# the contract vehicles (as the game's 'hmv', 5.2 m, 0.62 of a tank), the aircraft (the fighter's ladder scaled) and the ships (the frigate's)
for _t in ('mgrd', 'mmad', 'mdrn'): LADDERS[f'{_t}-merc'] = (f'tri-{_t}-merc', [round(30 * 0.62 * 9.8 / 5.2 * f, 2) for f in (1, 0.7, 0.25, 0.1767)])
R7A = {'jet': (16.5, 0.86), 'asf': (19.5, 0.98), 'heli': (17, 0.82), 'drone': (10.6, 0.66), 'sdrone': (10, 0.68), 'swarm': (8, 0.62), 'bomb': (46, 1.45), 'awacs': (46, 1.4), 'mpa': (36, 1.2), 'stealth': (21, 0.62)}; R7S = {'frig': (7.4, 1.25), 'sub': (8.6, 1.15), 'crui': (8.8, 1.4), 'carr': (11, 1.7)}   # (part B1: the drones, the cruiser and the carrier)
for _d in DOCS:
    for _t, (_L, _sh) in R7A.items():
        if (_t, _d) != ('jet', 'europe'): LADDERS[f'{_t}-{_d}'] = (f'tri-{_t}-{_d}', [round(22 * _sh * 16.5 / (0.86 * _L) * f, 2) for f in (1, 15.5 / 22, 5.5 / 22, 3.9 / 22)])
    for _t, (_L, _sh) in R7S.items():
        if (_t, _d) != ('frig', 'europe'): LADDERS[f'{_t}-{_d}'] = (f'tri-{_t}-{_d}', [round(54.4 * _sh * 7.4 / (1.25 * _L) * f, 2) for f in (SEA_HI, 1, 38.5 / 54.4, 13.6 / 54.4, 9.6 / 54.4)])
# (part B2: the pose-B soldiers, one sheet for every nation, on the soldiers' ladder: the Contract Riflemen, the game's 'mcr')
LADDERS['mcr-merc'] = ('tri-mcr-merc', [64, 45, 16, 11.3])
# (part C: the other three pose-B soldiers in the doctrines' colours, the other doctrines' transports, and the civil ships: a new top full-size rung as the
# warships', 42 px a metre over a 12 m model (tripo-render.js CIV))
for _k in ('spec', 'para', 'mar'):
    for _d in DOCS: LADDERS[f'{_k}-{_d}'] = (f'tri-{_k}-{_d}', [64, 45, 16, 11.3])
for _d in ('nato', 'east', 'china', 'export'): LADDERS[f'apc-{_d}'] = (f'tri-apc-{_d}', [45, 32, 11.2, 8])
CIV = ('cargo-a', 'cargo-b', 'tanker-a', 'tanker-b')
for _c in CIV: LADDERS[_c] = (f'tri-{_c}', [round(42 * f, 2) for f in (1, 1 / SEA_HI, 0.7075 / SEA_HI, 0.25 / SEA_HI, 0.1765 / SEA_HI)])
AIR_JOBS = {j for j in LADDERS if j.split('-')[0] in R7A}; SEA_JOBS = {j for j in LADDERS if j.split('-')[0] in R7S or j in CIV}
def sharpen(im, amt):
    a = im.getchannel('A'); rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=0.8, percent=amt, threshold=1)); out = rgb.convert('RGBA'); out.putalpha(a); return out
def ladder_sheet(name, job, ppm, air, sea, half=True):
    m, ims = frames(job); k = ppm / m['ppm']; x0, y0, w0, h0 = union_box(ims); n = len(ims)
    w, h = max(2, round(w0 * k)), max(2, round(h0 * k)); w += w % 2; h += h % 2; rows = -(-n // COLS)
    hi = Image.new('RGBA', (w * COLS, h * rows)); mid = Image.new('RGBA', (w // 2 * COLS, h // 2 * rows)); bb = []
    for i, im in enumerate(ims):
        src = im.crop((x0, y0, x0 + w0, y0 + h0)); c = sharpen(src.resize((w, h), Image.LANCZOS), 60); hi.paste(c, ((i % COLS) * w, (i // COLS) * h))
        mid.paste(sharpen(src.resize((w // 2, h // 2), Image.LANCZOS), 70), ((i % COLS) * (w // 2), (i // COLS) * (h // 2)))
        b = c.getchannel('A').point(lambda v: 255 if v > 170 else 0).getbbox() or (0, 0, w, h); bb.append(list(b))
    hi.save(os.path.join(GAME, name + '-hi.webp'), quality=90, method=6)
    if half: mid.save(os.path.join(GAME, name + '.webp'), quality=92, method=6)
    return {'w': w, 'h': h, 'ox': round((m['ox'] - x0) * k, 2), 'oy': round((m['oy'] - y0) * k, 2), 'ppm': ppm, 'air': air, 'sea': sea, 'bb': bb,
            'dirs': m['dirs'], 'frames': m['frames'], 'cols': COLS, 'groups': m['groups']}
for job, (base, ppms) in LADDERS.items():
    if ONLY and job not in ONLY: continue
    if not os.path.exists(os.path.join(WORK, job, 'meta.json')): continue
    names = [base] + [base + '-' + c for c in 'bcde'][:len(ppms) - 1]; rungs = []
    for i, (nm, ppm) in enumerate(zip(names, ppms)):
        full = job in SEA_JOBS and i == 0 and len(ppms) == 5   # (a ship's new top rung: full size only)
        meta[nm] = ladder_sheet(nm, job, ppm, job in AIR_JOBS, job in SEA_JOBS, not full); rungs += [[nm, 1, ppm]] + ([] if full else [[nm, 0, ppm / 2]])
    meta[base]['ladder'] = sorted(rungs, key=lambda r: -r[2])
for job, key, ms in (() if ONLY else (('jet-strips', 'jet', {'turn': 70, 'bank': 120}), ('frig-strips', 'frig', {'turn': 160, 'fire': 110}))):
    if not os.path.exists(os.path.join(WORK, job, 'meta.json')): continue
    m, ims = frames(job)
    for g, (a, n) in m['groups'].items():
        for z, ppm in SIZES[key].items():
            label = {'jet': 'fighter', 'frig': 'frigate'}[key]
            sh = strip(f'{label}-{g}-{z}', scaled(ims[a:a + n], ppm / m['ppm']), ms[g])
            strips.append((f'{label} {g}, {z} ({ppm} px/m)', sh))
with open(os.path.join(GAME, 'tri.js'), 'w') as f:
    f.write('// The Tripo unit sheets (tools/tripo-pack.py): read by index.html (the default; ?tripo=0 shows the earlier units).\nwindow.TRIPO_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')

if ONLY: print('packed only', ONLY, 'sheets', len(meta)); sys.exit(0)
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
rows.append(title('Tripo test round 2: tank in 5 doctrine camouflages, fighter, frigate, rifle squads in 5 base colours. Map camera and light; transparent in the files.'))
for g in ['drive', 'turn', 'fire']:
    k = [l for l in S if l.startswith('tank ' + g) and (g == 'drive' or ', europe,' in l)]
    if g == 'drive': k = [l for l in k if 'near' in l] + [l for l in k if 'close' in l and ', europe,' in l]
    if k: rows.append(row([cell(l, S[l]) for l in k]))
for pre in ['fighter turn', 'fighter bank', 'frigate turn', 'frigate fire']:
    k = [l for l in S if l.startswith(pre)]
    if k: rows.append(row([cell(l, S[l]) for l in k] + ([cell(k[0].replace('far', 'far, 2x'), S[k[0]], 2)] if pre.startswith('fighter') else [])))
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
