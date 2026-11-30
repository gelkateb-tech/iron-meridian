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
    W = max(len(items)*(S + 8) + 8, int(F(18, True).getlength(title)) + 20); im = Image.new('RGB', (W, S + 70), (20, 24, 28)); d = ImageDraw.Draw(im); d.text((8, 6), title, font=F(18, True), fill=(255, 214, 102))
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
r2 = row("Today's side pictures (research tree): shot lower than the city camera, blue-grey ground plate: not stand-ins", [(f'{g} look 1', cell('tank', f'{g}-1-side')) for g in G] + [('nato look 3', cell('tank', 'nato-3-side'))])
m = Image.open('assets/units/m-tank-hi.webp').convert('RGBA'); cw, chh = m.width//4, m.height//4
hd = [(0, 'E'), (2, 'SE'), (4, 'S'), (6, 'SW'), (8, 'W'), (10, 'NW'), (12, 'N'), (14, 'NE')]
r3 = row('The 3D tank at the city camera (47 degrees): stand-in for A (8 headings), B (E, mirrored) and C (16)', [(n, m.crop(((d % 4)*cw, (d//4)*chh, (d % 4 + 1)*cw, (d//4 + 1)*chh))) for d, n in hd], S=150)
hd5 = [(0, 'E'), (2, 'SE'), (4, 'S'), (14, 'NE'), (12, 'N')]
r4 = row('A needs 5 new painted views per look (W, SW, NW are mirrors): 15 looks x 5 = 75 pictures. B needs only E: 15', [(n + ' (to paint)', m.crop(((d % 4)*cw, (d//4)*chh, (d % 4 + 1)*cw, (d//4 + 1)*chh))) for d, n in hd5], S=150)
stack([r1, r3, r4, r2], 'c9-pictures.jpg', 'C9 tanks: what exists today and what each option would need (cut-outs on plain green)')
old = [('in flight today: Strike Fighter (u-strike-fighter)', 'u-strike-fighter'), ('Interceptor (u-jet)', 'u-jet'), ('Air Sup. Fighter (u-air-superiority)', 'u-air-superiority')]
r5 = row('In flight today: one old picture per type for every nation (V3)', [(l.split(' (')[0][:26], Image.open(f'{A}/{n}.webp').convert('RGBA')) for l, n in old], S=200)
r6 = row('On the ground today (and option A in flight): the group-and-level pictures', [(f'{u} nato 1', cell(u, 'nato-1-top')) for u in ('jet', 'int', 'asf')] + [('jet east 2', cell('jet', 'east-2-top')), ('asf china 3', cell('asf', 'china-3-top'))], S=200)
r7 = row('Stand-in for option B: the side pictures (never turn, only mirrored: a plane flying north still points sideways)', [(f'{u} nato 1', cell(u, 'nato-1-side')) for u in ('jet', 'int', 'asf')] + [('jet east 2', cell('jet', 'east-2-side')), ('asf china 3', cell('asf', 'china-3-side'))], S=200)
stack([r5, r6, r7], 'c10-pictures.jpg', 'C10 jets: the pictures behind each option')
