"""Step 1b, the full world texture: packs the world's pages (tools/map-world-pages.py) into a few files for the game.

Each level's pages (512 px WebP each) are laid one after another in a pack file, west to east (so a pack split in two is a western and
an eastern half), at most MAXB (14 MiB) a file (the artifact host takes binary files up to 15 MB); the table of each pack (grid column, row and
byte length of every page, in order) goes into index.html as MTX_W, between its /*MTXW*/ markers. The game fetches each page on its own
(a byte range of its pack) and decodes it on its own. The packs are named .webp (a standard web type the host serves; the page reads
them as bytes, never as one picture).

usage: python3 -I tools/map-world-pack.py [pages folder]      (default .shots-zoom/world/pages)
Out: assets/maptex/w<r>[-<k>].webp, index.html's MTX_W; prints each level's pages, bytes and files
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'maptex'); MAXB = 14*1024*1024
PLAN = json.load(open(os.path.join(ROOT, '.shots-zoom', 'world', 'plan.json')))

def main(src):
    os.makedirs(OUT, exist_ok=True)
    for f in glob.glob(os.path.join(OUT, 'w*.webp')): os.remove(f)
    L = []; tot = 0
    for r in (1.25, 2.5, 5, 10, 20):
        d = os.path.join(src, str(r)); pages = []
        for f in glob.glob(os.path.join(d, '*.webp')):
            i, j = (int(v) for v in os.path.basename(f)[:-5].split('_')); pages.append((i, j, f))
        pages.sort(); packs = [[]]; size = 0
        for p in pages:
            n = os.path.getsize(p[2])
            if size + n > MAXB and packs[-1]: packs.append([]); size = 0
            packs[-1].append(p); size += n
        files, idx = [], []
        for k, pk in enumerate(packs):
            fn = f"w{str(r).replace('.', '_')}{'-' + str(k + 1) if len(packs) > 1 else ''}.webp"; files.append(fn); row = []
            with open(os.path.join(OUT, fn), 'wb') as o:
                for i, j, f in pk:
                    b = open(f, 'rb').read(); o.write(b); row += [i, j, len(b)]
            idx.append(row)
        lb = sum(os.path.getsize(os.path.join(OUT, f)) for f in files); tot += lb
        print(f'r {r}: {len(pages)} pages, {lb/1e6:.2f} MB, {len(files)} file(s) {files}')
        L.append([r, files, idx])
    W = {'X0': PLAN['X0'], 'Y0': PLAN['Y0'], 'PX': PLAN['PX'], 'L': L}
    p = os.path.join(ROOT, 'index.html'); s = open(p).read()
    s2, n = re.subn(r'/\*MTXW\*/.*?/\*MTXW\*/', lambda m: '/*MTXW*/' + json.dumps(W, separators=(',', ':')) + '/*MTXW*/', s, count=1, flags=re.S)
    assert n == 1, 'no /*MTXW*/ markers in index.html'
    open(p, 'w').write(s2); print(f'total {tot/1e6:.2f} MB; table {len(json.dumps(W, separators=(",", ":")))/1e3:.0f} KB in index.html')

if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '.shots-zoom', 'world', 'pages'))
