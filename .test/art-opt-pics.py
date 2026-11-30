# Picture sheets for the art options C9 and C10 (owner notes 2026-11-30): python3 .test/art-opt-pics.py <outdir>
# C9: today's straight-down tank pictures next to the angled side pictures that stand in for options A/B, and the 3D model's headings (option C)
# C10: the pictures shown in flight today (old single V3 pictures) next to the group-and-level pictures used on the ground (unit-look atlases)
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); A = 'assets/art'
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
BG = (96, 120, 84)
def cell(unit, name):
    j = json.load(open(f'assets/art-src/ul-atlas/{unit}.json'))['pic']; x, y, w, h = j[2][name]
    return Image.open(f'{A}/ula-{unit}-pic.webp').convert('RGBA').crop((x, y, x + w, y + h))
def fit(im, S):
    im = im.copy(); im.thumbnail((S, S), Image.LANCZOS); c = Image.new('RGBA', (S, S), BG + (255,)); c.alpha_composite(im, ((S - im.width)//2, (S - im.height)//2)); return c.convert('RGB')
def row(title, items, S=180):
    W = max(len(items)*(S + 8) + 8, 10*len(title) + 20); im = Image.new('RGB', (W, S + 70), (20, 24, 28)); d = ImageDraw.Draw(im); d.text((8, 6), title, font=F(18, True), fill=(255, 214, 102))
    for i, (lab, pic) in enumerate(items):
        im.paste(fit(pic, S), (8 + i*(S + 8), 32)); d.text((8 + i*(S + 8), S + 38), lab, font=F(14), fill=(230, 230, 230))
    return im
def stack(rows, name, head):
    W = max(r.width for r in rows); H = sum(r.height for r in rows) + 40; S = Image.new('RGB', (W, H), (12, 16, 20)); d = ImageDraw.Draw(S); d.text((8, 8), head, font=F(22, True), fill=(240, 240, 240)); y = 40
    for r in rows: S.paste(r, (0, y)); y += r.height
    if S.width > 1600: S = S.resize((1600, round(S.height*1600/S.width)), Image.LANCZOS)
    S.save(os.path.join(OUT, name), quality=88); print(name, S.size)
G = ['nato', 'east', 'china', 'europe', 'export']
r1 = row('Today on the map: straight-down picture, turned to the heading (ART-4)', [(f'{g} look 1', cell('tank', f'{g}-1-top')) for g in G] + [('nato look 3', cell('tank', 'nato-3-top'))])
r2 = row('Stand-in for options A and B: the angled side picture that already exists (research tree)', [(f'{g} look 1', cell('tank', f'{g}-1-side')) for g in G] + [('nato look 3', cell('tank', 'nato-3-side'))])
m = Image.open('assets/units/m-tank-hi.webp').convert('RGBA'); cw, chh = m.width//4, m.height//4
hd = [(0, 'E'), (2, 'SE'), (4, 'S'), (6, 'SW'), (8, 'W'), (10, 'NW'), (12, 'N'), (14, 'NE')]
r3 = row('Option C (and the heading guide for A): the 3D model at the map camera, 8 of its 16 headings', [(n, m.crop(((d % 4)*cw, (d//4)*chh, (d % 4 + 1)*cw, (d//4 + 1)*chh))) for d, n in hd], S=150)
side = cell('tank', 'nato-1-side')
r4 = row('Option A with 4 headings + mirroring (stand-in: side picture and its mirror; the two missing angles marked)', [('SE (have)', side), ('SW (mirror)', side.transpose(Image.FLIP_LEFT_RIGHT)), ('NE (to make)', Image.new('RGBA', (10, 10))), ('NW (mirror of NE)', Image.new('RGBA', (10, 10)))])
d = ImageDraw.Draw(r4)
for i in (2, 3): d.text((8 + i*188 + 40, 110), 'to make', font=F(18, True), fill=(255, 255, 255))
stack([r1, r2, r3, r4], 'c9-pictures.jpg', 'C9 tanks: the pictures behind each option (cut-outs on plain green)')
old = [('in flight today: Strike Fighter (u-strike-fighter)', 'u-strike-fighter'), ('Interceptor (u-jet)', 'u-jet'), ('Air Sup. Fighter (u-air-superiority)', 'u-air-superiority')]
r5 = row('In flight today: one old picture per type for every nation (V3)', [(l.split(' (')[0][:26], Image.open(f'{A}/{n}.webp').convert('RGBA')) for l, n in old], S=200)
r6 = row('On the ground today (and option A in flight): the group-and-level pictures', [(f'{u} nato 1', cell(u, 'nato-1-top')) for u in ('jet', 'int', 'asf')] + [('jet east 2', cell('jet', 'east-2-top')), ('asf china 3', cell('asf', 'china-3-top'))], S=200)
r7 = row('Stand-in for option B (angled, never turns): the side pictures', [(f'{u} nato 1', cell(u, 'nato-1-side')) for u in ('jet', 'int', 'asf')] + [('jet east 2', cell('jet', 'east-2-side')), ('asf china 3', cell('asf', 'china-3-side'))], S=200)
stack([r5, r6, r7], 'c10-pictures.jpg', 'C10 jets: the pictures behind each option')
