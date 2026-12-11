"""How the game lays each v85 wall tile (index.html C85_CUT; docs/CITY-TEXTURES-V85.md): no new art, a picture of what the code does.
For each Gemini wall picture: the picture as it came (left), with the part the game repeats marked (yellow: the band of whole storeys;
cyan: the ground floor drawn once at a wall's foot), and a wall of 6 storeys by 8 bays built from it as the game builds one (right).
Brightness as in the game (the brightest channel of each tile's middle colour to 248). usage: python3 -I tools/c85-tile-cuts.py <out.jpg>
"""
import sys, os, json, re
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = json.load(open(os.path.join(ROOT, 'assets', 'art', 'c85-atlas.json')))['tiles']
IM = Image.open(os.path.join(ROOT, 'assets', 'art', 'c85-atlas.webp')).convert('RGB')
src = open(os.path.join(ROOT, 'index.html')).read()
m = re.search(r"const C85_CUT = (\{.*?\});", src, re.S)
CUT = {k: [int(v) for v in vs.split(',')] for k, vs in re.findall(r"'([\w-]+)':\[([\d, ]+)\]", m.group(1))}


def norm(t):
    sm = t.resize((64, 64)); md = [sorted(sm.getchannel(c).tobytes())[64*32] for c in range(3)]; k = 248/max(40, *md)
    return t.point(lambda v: min(255, int(v*k)))


cw, chh, cols = 530, 300, 3
names = sorted(CUT)
S = Image.new('RGB', (cols*cw, ((len(names) + cols - 1)//cols)*chh), (30, 30, 30)); d = ImageDraw.Draw(S)
for i, nm in enumerate(names):
    x, y, w, h = A['c85' + nm]; t = norm(IM.crop((x, y, x + w, y + h))); B, y0, y1, st, g0 = CUT[nm]
    ox, oy = (i % cols)*cw + 8, (i//cols)*chh + 22
    th = t.resize((128, 128)); S.paste(th, (ox, oy + 40)); k = 0.5
    d.rectangle((ox, oy + 40 + y0*k, ox + 127, oy + 40 + y1*k - 1), outline=(255, 220, 0))
    if g0: d.rectangle((ox, oy + 40 + g0*k, ox + 127, oy + 40 + 127), outline=(0, 230, 255))
    WS, WB, ps, pb = 6, 8, 40, 45; Wd = Image.new('RGB', (WB*pb, WS*ps)); band = t.crop((0, y0, 256, y1)).resize((B*pb, st*ps)); gnd = t.crop((0, g0, 256, 256)).resize((B*pb, ps)) if g0 else None
    top = WS*ps
    if gnd:
        for c in range(0, WB, B): Wd.paste(gnd, (c*pb, top - ps))
        top -= ps
    yy = top
    while yy > 0:
        yy -= st*ps
        for c in range(0, WB, B): Wd.paste(band, (c*pb, yy))
    Wd = Wd.resize((360, 270)); S.paste(Wd, (ox + 140, oy))
    note = ('ground floor once, then %d storey(s) above it repeated' % st) if g0 else ('%d storeys x %d bays, repeated whole' % (st, B) if (y0, y1) == (0, 256) else 'rows %d-%d repeated' % (y0, y1))
    d.text((ox, oy - 16), nm + '  ' + note, fill=(240, 240, 240))
S.save(sys.argv[1] if len(sys.argv) > 1 else 'c85-cuts.jpg', quality=86); print(S.size)
