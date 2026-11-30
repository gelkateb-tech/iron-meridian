#!/usr/bin/env python3
"""Owner notes 2026-11-30, item C11: options for the aircraft and the artillery badge icon (original art, drawn in code).

Same method as tools/icons.py (simple shapes merged with shapely into one solid path in a 32 x 32 box), but drawn bolder:
fewer and larger parts, thick barrels and wings, so the icon reads at badge size (about 15 css px on the white tag and on
the far-zoom square), the clarity of the reference badges, never their drawings.

  python3 tools/icons-opt.py --write    replaces the block between the UICON-OPT markers in index.html

The page uses them only behind a URL switch: ?opt11=a|b|c|d (aircraft and artillery together), or ?opt11air= / ?opt11art=
to mix. Without the switch nothing changes.
"""
import importlib.util, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('icons', os.path.join(HERE, 'icons.py'))
ic = importlib.util.module_from_spec(spec); spec.loader.exec_module(ic)
from shapely.geometry import Polygon
from shapely import affinity
P, C, R, RR, L, U, sym, rot, mv, sc, track, fit, path_d = ic.P, ic.C, ic.R, ic.RR, ic.L, ic.U, ic.sym, ic.rot, ic.mv, ic.sc, ic.track, ic.fit, ic.path_d

O = {}

# ---------------- aircraft (plan view unless said) ----------------
def fighter_half(fus=2.6, wing_tip=(30.6, 20.2), wing_root=(16, 9.0), tail=True):
    """half a bold fighter seen from above, nose up at y 0.6: a fat fuselage, a big swept wing, a large tailplane"""
    w = fus
    body = Polygon([(16, 0.6), (16 + w*0.55, 4.2), (16 + w, 9.0), (16 + w, 27.0), (16 + w*0.6, 30.6), (16, 30.6)])
    wing = Polygon([(16 + w - 0.2, 9.4), (wing_tip[0], wing_tip[1]), (wing_tip[0], wing_tip[1] + 3.2), (16 + w - 0.2, 20.4)])
    tp = Polygon([(16 + w - 0.2, 23.0), (25.2, 28.0), (25.2, 30.8), (16 + w - 0.2, 29.6)]) if tail else None
    return U(body, wing, tp) if tail else U(body, wing)

def _air_a():   # A: a bold swept-wing fighter seen from above, turned so its nose points to the upper right (as a plane in flight on a badge)
    g = sym(fighter_half(3.1))
    return rot(g, 45)

def _air_b():   # B: the same bold fighter, nose straight up (today's orientation, much heavier shapes, no bombs)
    return sym(fighter_half(2.9))

def _air_c():   # C: a jet seen from the side, nose to the right, climbing: long body, swept fin, a triangular wing under it
    body = Polygon([(1.6, 17.4), (4.0, 15.4), (22.0, 14.0), (27.4, 14.6), (31.0, 16.4), (27.2, 18.0), (21.0, 18.8), (4.0, 19.6), (1.6, 19.2)])
    fin = Polygon([(2.6, 16.0), (4.0, 7.2), (6.8, 7.2), (10.0, 15.2)])
    wing = Polygon([(9.8, 18.8), (18.8, 17.8), (13.0, 25.0), (9.0, 25.0)])
    canopy = Polygon([(20.4, 14.4), (22.4, 11.8), (25.6, 12.4), (27.6, 14.8)])
    tp = Polygon([(1.8, 18.4), (6.6, 18.4), (4.2, 22.0), (1.8, 22.0)])
    g = U(body, fin, wing, canopy, tp)
    return rot(g, -18)

def _air_d():   # D: a delta-wing jet from above, nose to the upper right, with two short speed streaks behind it
    half = U(Polygon([(16, 0.8), (17.6, 4.6), (18.6, 9.0), (18.6, 26.6), (17.4, 29.6), (16, 29.6)]),
             Polygon([(18.4, 10.4), (29.8, 25.4), (29.8, 27.6), (18.4, 27.6)]),
             Polygon([(18.2, 6.6), (22.4, 9.4), (22.4, 10.8), (18.2, 10.4)]))
    g = sc(sym(half), 0.86, 16, 13)
    streaks = U(L([(11.8, 29.0), (11.8, 32.6)], 2.2), L([(16, 30.0), (16, 34.4)], 2.2), L([(20.2, 29.0), (20.2, 32.6)], 2.2))
    g = U(g, streaks)
    return rot(g, 45)

# ---------------- artillery (side view, facing right) ----------------
def _art_a():   # A: today's self-propelled gun drawn heavy: thick tracks with three big wheels, a tall turret, a thick barrel with a muzzle brake
    t = track(1.6, 25.0, 21.6, 29.4, 3, 0.46)
    hull = Polygon([(0.6, 21.8), (2.2, 18.2), (24.6, 18.2), (27.0, 21.8)])
    tur = Polygon([(2.0, 18.4), (2.0, 10.6), (4.0, 8.8), (15.4, 8.8), (18.6, 12.0), (18.6, 18.4)])
    gun = L([(13.8, 13.0), (28.6, 3.6)], 3.0, 'flat')
    muz = L([(26.6, 4.9), (30.6, 2.3)], 4.6, 'flat')
    return U(t, hull, tur, gun, muz)

def _art_b():   # B: a towed field howitzer: one big wheel, a tall gun shield, the trail on the ground, the barrel raised high
    wheel = C(14.0, 23.4, 7.0).difference(C(14.0, 23.4, 2.4))
    trail = L([(12.0, 21.0), (1.8, 29.4)], 3.4, 'round')
    spade = Polygon([(0.2, 27.2), (4.0, 27.2), (4.0, 31.0), (0.2, 31.0)])
    shield = Polygon([(15.8, 8.6), (19.6, 8.6), (21.4, 19.6), (17.6, 19.6)])
    breech = RR(8.2, 13.4, 9.6, 6.2, 1.6)
    gun = L([(9.4, 18.0), (28.8, 4.2)], 3.2, 'flat')
    muz = L([(26.6, 5.8), (31.0, 2.6)], 4.8, 'flat')
    return U(wheel, trail, spade, shield.difference(C(14.0, 23.4, 7.9)), breech, gun, muz)

def _art_c():   # C: a squat self-propelled gun whose barrel runs to the top-right corner (fills the square tag: reads largest)
    t = track(1.0, 21.6, 22.6, 30.6, 3, 0.46)
    hull = Polygon([(0.2, 22.8), (1.6, 19.6), (21.4, 19.6), (23.4, 22.8)])
    tur = Polygon([(1.4, 19.8), (1.4, 13.0), (3.4, 11.2), (12.6, 11.2), (16.2, 15.0), (16.2, 19.8)])
    gun = L([(11.4, 16.6), (28.4, 2.8)], 3.4, 'flat')
    muz = L([(26.2, 4.6), (30.8, 0.8)], 5.0, 'flat')
    return U(t, hull, tur, gun, muz)

def _art_d():   # D: the heavy gun of A firing: a four-point muzzle flash at the end of the barrel (artillery = it fires from afar)
    t = track(1.6, 22.4, 22.6, 30.2, 3, 0.46)
    hull = Polygon([(0.6, 22.8), (2.2, 19.4), (22.0, 19.4), (24.2, 22.8)])
    tur = Polygon([(2.0, 19.6), (2.0, 12.6), (4.0, 10.8), (13.6, 10.8), (16.8, 14.0), (16.8, 19.6)])
    gun = L([(12.6, 15.0), (23.6, 7.8)], 3.0, 'flat')
    flash = Polygon([(25.8, 6.4), (27.2, 0.4), (28.0, 5.0), (31.8, 4.2), (28.6, 7.4), (31.0, 11.6), (26.8, 8.8), (23.4, 11.4)])
    return U(t, hull, tur, gun, sc(flash, 1.0, 27, 6))

O['air_a'] = _air_a(); O['air_b'] = _air_b(); O['air_c'] = _air_c(); O['air_d'] = _air_d()
O['art_a'] = _art_a(); O['art_b'] = _art_b(); O['art_c'] = _art_c(); O['art_d'] = _art_d()

def table():
    return 'const UICON_OPT = {\n' + '\n'.join("  %s:'%s'," % (k, path_d(fit(g, 0.6))) for k, g in O.items()) + '\n};'

if __name__ == '__main__':
    js = table()
    if '--write' in sys.argv:
        fn = os.path.join(HERE, '..', 'index.html')
        src = open(fn, encoding='utf-8').read()
        a, b = '// @UICON-OPT-BEGIN (generated by tools/icons-opt.py --write)\n', '\n// @UICON-OPT-END'
        i, j = src.index(a), src.index(b)
        src = src[:i + len(a)] + js + src[j:]
        open(fn, 'w', encoding='utf-8').write(src)
        print('wrote', len(js), 'chars')
    elif '--svg' in sys.argv:   # a quick preview sheet: every option on the white tag at 3 sizes
        out = sys.argv[sys.argv.index('--svg') + 1]
        cells = []
        for i, (k, g) in enumerate(O.items()):
            d = path_d(fit(g, 0.6))
            for j, s in enumerate((15, 30, 96)):
                x = 10 + i*110; y = 10 + [0, 30, 70][j]
                cells.append(f'<g transform="translate({x},{y})"><rect width="{s+4}" height="{s+4}" rx="3" fill="#fff"/><svg x="2" y="2" width="{s}" height="{s}" viewBox="0 0 32 32"><path fill="#1d2c45" d="{d}"/></svg></g>')
            cells.append(f'<text x="{10 + i*110}" y="190" fill="#fff" font-size="12">{k}</text>')
        open(out, 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="200"><rect width="900" height="200" fill="#4a8a3c"/>' + ''.join(cells) + '</svg>')
    else:
        print(js)
