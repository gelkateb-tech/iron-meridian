"""The city look's 36 building pictures (assets/art/cb-<kind>.webp) packed into one sheet, assets/art/cb-atlas.webp, so the Dev Build stays
under its file limit (the host takes at most 511 files a version; tools/build.js stops at 500). Lossless: each picture's pixels are copied
as they are (decoded once from its own file) and the sheet is saved as lossless WebP, so the game draws exactly the same pixels as before.
The single pictures stay in assets/art as the sources (tools/build.js leaves them out of the builds).

usage: python3 -I tools/cb-atlas.py            writes the sheet and prints CB_ATLAS for index.html ({kind:[x, y, w, h]})
       python3 -I tools/cb-atlas.py --check    checks the sheet against the single pictures, pixel for pixel
"""
import glob, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'assets', 'art')
OUT = os.path.join(ART, 'cb-atlas.webp')
GAP = 2   # clear pixels between the pictures (no bleed when a picture is cut out of the sheet)


def pictures():
    fs = sorted(f for f in glob.glob(os.path.join(ART, 'cb-*.webp')) if not f.endswith('cb-atlas.webp'))
    return [(os.path.basename(f)[3:-5], Image.open(f).convert('RGBA')) for f in fs]


def layout(P):
    # rows of up to 6, each picture in a cell of the largest size (256 x 256)
    cw = max(im.width for _, im in P) + GAP
    ch = max(im.height for _, im in P) + GAP
    cols = 6
    rows = (len(P) + cols - 1)//cols
    return cols*cw, rows*ch, {k: [(i % cols)*cw, (i//cols)*ch, im.width, im.height] for i, (k, im) in enumerate(P)}


def main():
    P = pictures()
    W, H, at = layout(P)
    if '--check' in sys.argv:
        sheet = Image.open(OUT).convert('RGBA')
        bad = [k for k, im in P if sheet.crop((at[k][0], at[k][1], at[k][0] + at[k][2], at[k][1] + at[k][3])).tobytes() != im.tobytes()]
        print('pictures', len(P), 'different', bad or 'none')
        sys.exit(1 if bad else 0)
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k, im in P:
        sheet.paste(im, (at[k][0], at[k][1]))
    sheet.save(OUT, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    print('wrote', os.path.relpath(OUT, ROOT), W, 'x', H, round(os.path.getsize(OUT)/1e6, 2), 'MB')
    print('const CB_ATLAS = ' + json.dumps(at, separators=(',', ':')) + ';')


main()
