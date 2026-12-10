"""Step 1b map texture test, the Gemini parts (owner 2026-12-09 22:25: "spend about $1.60 of Gemini to test options (b) and (c)").

(b) PAINTED TILES: today's map at three zooms over each test area (tools/zoom-probe.js shots, local noon), each repainted by Gemini as
    realistic ground with every label, line and marker taken out. The close zoom is painted as two neighbouring halves on their own,
    to show the seam two separately painted tiles make.
(c) GROUND SWATCHES: about 10 top-down ground pictures in one look, to be blended by land type over the real-relief base of (a)
    (tools/map-tex-mix.py) at the close zooms.

Every call goes through tools/gen-art.py's own request code and is logged in assets/art-src/gen-art-log.jsonl (its --cost sums it).
The API key is never read, printed or stored: the session's network proxy adds it. One try per picture, never an automatic retry.

usage: python3 -I tools/map-tex-gemini.py --list | --print <name> | <name> ... | all-b | all-c
Output: .shots-zoom/tex/gem/<name>.png (not committed; the chosen ones are shown to the owner as JPGs on the shots branch).
"""
import importlib.util, io, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('genart', os.path.join(ROOT, 'tools', 'gen-art.py')); GA = importlib.util.module_from_spec(spec); spec.loader.exec_module(GA)
OUT = os.path.join(ROOT, '.shots-zoom', 'tex', 'gem'); os.makedirs(OUT, exist_ok=True); SH = os.path.join(ROOT, '.shots-zoom')

# the three zooms of (b): far (a region), mid (a province), close (a few hexes); the desktop shot whose hexPx is nearest
LEVELS = {'far': 12.6, 'mid': 33.6, 'close': 89.9}
AREAS = {'ankara': 'ankara-noon', 'amazon': 'amazon', 'caucasus': 'caucasus'}   # (the shot folder of each area; all at local noon)
LOOK = {'ankara': 'central Anatolia around Ankara: dry steppe plateau, wheat fields, bare brown hills, a few river valleys with green fields',
        'amazon': 'the Amazon rainforest near Manaus: unbroken dense tropical canopy, wide brown and black rivers, river islands, flooded forest',
        'caucasus': 'the Greater Caucasus around Mount Elbrus: high ridges with snow and glaciers on the peaks and north faces, deep green valleys, alpine meadows'}

B_TEXT = ("The attached picture is a screenshot of a strategy game's world map, seen straight down, over {look}. Repaint it as the ground "
    "alone, as a realistic top-down satellite-style picture at local noon with soft light from the top left: keep exactly the same "
    "coastlines, rivers, lakes and the same places of mountains, forest, farmland and desert as the screenshot, at the same scale and framing. "
    "Take out EVERYTHING that is not ground: all text and names, country and province borders, outlines, roads, dotted lines, icons, "
    "markers, flags, units, city symbols, buttons and clouds. Where they covered the ground, continue the ground underneath naturally. "
    "Natural colours as seen from orbit, slightly richer than a real photo (a game map), no haze, no vignette, no frame, no text, "
    "no north arrow, no scale bar.")

SWATCH = {   # (c): one ground type each, all in one look
    'forest': 'temperate mixed forest: a dense canopy of individual round tree crowns in varied greens, a few small clearings',
    'jungle': 'tropical rainforest canopy: dense, bumpy, cauliflower-like tree crowns in deep and bright greens, a few taller emergent crowns with their own small shadows, no gaps to the ground',
    'farmland': 'farmland: a patchwork of rectangular fields in greens, yellows and light browns, thin hedgerows and field tracks between them',
    'steppe': 'dry steppe: short yellow-green and tan grass with faint dry gullies and scattered darker shrubs',
    'desert': 'sand desert: pale orange sand with soft wind ripples and a few low dunes, light from the top left',
    'rock': 'bare mountain rock: grey-brown rocky slopes with scree, ridges and gullies, light from the top left',
    'snow': 'snow-covered high mountains: white snow and glacier ice with blue-grey shadows in the hollows, dark rock showing on the sharpest ridges',
    'tundra': 'tundra: low mossy ground in olive, rust and grey-green, many small pale lakes and ponds',
    'marsh': 'marshland: wet green and brown reed beds with winding dark water channels and small pools',
    'urban': 'the edge of a town: small house roofs, gardens and short streets thinning out into fields',
}
C_TEXT = ("A seamless, tileable ground texture seen straight down from high above (orthographic, no horizon, no perspective), covering "
    "about two kilometres: {what}. Realistic satellite-photo detail with slightly rich game-map colours, even soft light from the top left "
    "over the whole picture, no cloud shadows, no haze, no vignette. The pattern is spread evenly over the whole square with no single "
    "feature in the middle, and its left and right edges, and its top and bottom edges, continue into each other. No text, no frame.")

def shot(area, lvl):
    d = os.path.join(SH, AREAS[area]); rows = json.load(open(os.path.join(d, 'desk.json')))
    i = min(range(len(rows)), key=lambda k: abs(rows[k]['hexPx'] - LEVELS[lvl])); return os.path.join(d, f'desk-{i:02d}.png'), rows[i]

def guide(area, lvl, half=None):
    """a square of the desktop shot centred on the place (the probe puts it in the middle of the map area, which starts 96 css px down and
    ends at the side panel), 75% of the map's height, clear of the buttons and the mini-map; as a 1024 px PNG. half: 'l'/'r', the left or
    right 60% of that square (two neighbouring tiles sharing a 20% overlap in the middle)"""
    from PIL import Image
    p, r = shot(area, lvl); im = Image.open(p).convert('RGB'); k = im.size[0]/1440; cx, cy = r['mapW']/2*k, (96 + r['mapH']/2)*k; s = 0.75*r['mapH']*k
    x0, y0 = cx - s/2, cy - s/2
    if half: w = 0.6*s; x0 = x0 if half == 'l' else x0 + s - w; y0 += (s - w)/2; s = w
    im = im.crop(tuple(round(v) for v in (x0, y0, x0 + s, y0 + s))).resize((1024, 1024), Image.LANCZOS)
    g = os.path.join(OUT, f'guide-{area}-{lvl}{"-" + half if half else ""}.png'); im.save(g); return g, r['hexPx']

def names():
    b = [f'b-{a}-{l}' for a in AREAS for l in ('far', 'mid')] + [f'b-{a}-close-{h}' for a in AREAS for h in 'lr']
    return b, [f'c-{k}' for k in SWATCH]

def request(name):
    if name.startswith('b-'):
        _, area, lvl, *h = name.split('-'); g, hp = guide(area, lvl, h[0] if h else None)
        return {'contents': [{'parts': [{'text': B_TEXT.format(look=LOOK[area])}, GA.image_part(g)]}],
                'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '1:1', 'imageSize': '1K'}}}, f'{os.path.relpath(g, ROOT)} (hexPx {hp:.1f})'
    k = name[2:]
    return {'contents': [{'parts': [{'text': C_TEXT.format(what=SWATCH[k])}]}],
            'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '1:1', 'imageSize': '1K'}}}, None

def run(name):
    import base64
    from PIL import Image
    body, ref = request(name); out = os.path.join(OUT, name + '.png')
    if os.path.exists(out): print(f'{name}: already made ({os.path.relpath(out, ROOT)}), skipped (one try per picture)'); return
    r = GA.call('POST', f'models/{GA.MODEL}:generateContent', body); u = r.get('usageMetadata', {})
    usd = (u.get('candidatesTokenCount', 0) + u.get('thoughtsTokenCount', 0))*GA.OUT_USD + u.get('promptTokenCount', 0)*GA.IN_USD
    data = next((base64.b64decode(p['inlineData']['data']) for c in r.get('candidates', []) for p in c.get('content', {}).get('parts', []) if 'inlineData' in p and not p.get('thought')), None)
    if data: Image.open(io.BytesIO(data)).convert('RGB').save(out)
    with open(GA.LOG, 'a') as f: f.write(json.dumps({'name': 'map-tex-' + name, 'file': data and os.path.relpath(out, ROOT), 'batch': False, 'usd_est': round(usd, 4), 'ref': ref,
        'tokens': {k: u.get(k) for k in ('promptTokenCount', 'candidatesTokenCount', 'thoughtsTokenCount')}}) + '\n')
    print(f'{name}: {"saved " + os.path.relpath(out, ROOT) if data else "NO PICTURE " + str([c.get("finishReason") for c in r.get("candidates", [])])}  (~${usd:.4f})', flush=True)

if __name__ == '__main__':
    a = sys.argv[1:]; B, C = names()
    if not a or a[0] in ('-h', '--help'): print(__doc__); sys.exit()
    if a[0] == '--list': print('\n'.join(B + C)); sys.exit()
    if a[0] == '--print':
        for n in a[1:]: body, ref = request(n); print(f'--- {n}  (attached: {ref})\n{body["contents"][0]["parts"][0]["text"]}\n')
        sys.exit()
    todo = [n for x in a for n in (B if x == 'all-b' else C if x == 'all-c' else [x])]
    print(f'{len(todo)} pictures, about ${0.068*len(todo):.2f}', flush=True)
    for n in todo: run(n)
    print(GA.cost_line())
