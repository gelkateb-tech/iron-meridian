"""Step 1b, the full world texture: in-game shots at the four test zooms (hex 12, 31, 146.8, 240), desktop (1440 x 900) and phone (iPhone 14
Pro), at local noon, for each place, by tools/zoom-probe.js; then one JPG sheet per place and device (at most 1600 px wide).

usage: python3 -I tools/map-world-shots.py <out folder> [name ...]      (bash tools/mkpage.sh first; names from PLACES; --q tex=0 for today's ground)
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLACES = {   # name: (lat, lon, extra zoom-probe args)
    'ankara': (39.93, 32.86, []), 'amazon': (-3.10, -60.02, []), 'caucasus': (43.35, 42.44, ['--war', 'Russia']), 'sahara': (24.5, 9.5, []),
    'himalaya': (27.99, 86.93, []), 'siberia-arctic': (72.6, 127.0, []), 'us-midwest': (41.9, -93.4, []), 'southeast-asia': (17.5, 102.5, []),
    'australia': (-25.3, 131.0, []),
    # page-seam close-ups: a corner of the r 5 regions, so the region edges (and page edges) of every level cross at the screen's middle
    # (marked by two short red ticks left and right of it, clear of the ground under the corner)
    'seam-mountains': (33.3222, 109.6523, []), 'seam-plains': (33.3222, -103.1822, [])}
HEX = [12, 31, 146.8, 240]

def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()

def sheet(src, dk, title, out):
    rows = json.load(open(os.path.join(src, dk + '.json'))); ims = [Image.open(os.path.join(src, r['file'])).convert('RGB') for r in rows]
    if dk == 'desk': cw, ch, cols = 800, 500, 2
    else: cw, ch, cols = 400, round(400*ims[0].size[1]/ims[0].size[0]), 4
    nr = (len(ims) + cols - 1)//cols; S = Image.new('RGB', (cw*cols, 36 + ch*nr), (20, 24, 28)); d = ImageDraw.Draw(S); d.text((10, 8), title, fill=(235, 235, 235), font=font(20))
    for k, (im, r) in enumerate(zip(ims, rows)):
        x, y = (k % cols)*cw, 36 + (k//cols)*ch; S.paste(im.resize((cw, ch), Image.LANCZOS), (x, y))
        d.rectangle((x + 6, y + 6, x + 150, y + 32), fill=(0, 0, 0)); d.text((x + 12, y + 9), f"hex {r['hexPx']:.0f}", fill=(255, 255, 255), font=font(18))
        if 'seam' in title:   # (the corner: the place is in the middle of the map area)
            k = cw/im.size[0]*im.size[0]/(1440 if dk == 'desk' else 393); mx, my = x + (r.get('mapLeft', 0) + r['mapW']/2)*k, y + (r.get('mapTop', 0) + r['mapH']/2)*k
            for sx in (-1, 1): d.line((mx + sx*6, my, mx + sx*16, my), fill=(255, 0, 0), width=2)
    S.save(out, quality=86)

def main(out, names, extra):
    os.makedirs(out, exist_ok=True)
    for n in names:
        lat, lon, ex = PLACES[n] if n in PLACES else (*[float(v) for v in n.split('@')[1].split(',')], []); tag = 'mw-' + n.split('@')[0] + ('-today' if 'tex=0' in ' '.join(extra) else '')
        cmd = ['node', os.path.join(ROOT, 'tools', 'zoom-probe.js'), tag, '--at', f'{lat},{lon}', '--hex', ','.join(map(str, HEX)), '--noon'] + ex + extra
        r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
        if r.returncode: print(n, 'FAILED', r.stdout[-800:], r.stderr[-800:], flush=True); continue
        src = os.path.join(ROOT, '.shots-zoom', tag)
        for dk in ('desk', 'phone'):
            sheet(src, dk, f"{n.split('@')[0]} ({lat:.2f}, {lon:.2f}), {'desktop 1440x900' if dk == 'desk' else 'iPhone 14 Pro'}, local noon{' - today' if 'today' in tag else ''}", os.path.join(out, f"{tag[3:]}-{dk}.jpg"))
        print(n, 'ok', flush=True)

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit()
    extra = []
    if '--q' in a: i = a.index('--q'); extra = ['--q', a[i + 1]]; a = a[:i] + a[i + 2:]
    main(a[0], a[1:] or list(PLACES), extra)
