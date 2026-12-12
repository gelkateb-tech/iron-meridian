"""Cuts the angled building pictures (assets/art-src/ba-*.png: 1024x1024, an angled view from above on a plain light grey
background) out of their background for the map and the city panel.

  python3 -I tools/cutout-angled.py assets/art-src assets/art [names...] [--embed]   (names: e.g. ba-airbase-3; default: every ba-*.png;
  --embed writes the metadata table into index.html as BNMETA). The game's run:
  python3 -I tools/cutout-angled.py assets/art-src assets/art --meta=tools/bn-meta.json --embed

Method (per picture, at the full 1024 px):
- background: a quadratic colour surface fitted to the pixels reached by a flood fill from the picture's border through
  pixels close to the border colour (refitted once against the first fit), so the soft vignette of each render is followed
- ground = background + cast shadow + lit ground: a second flood fill from the border through pixels that are either the
  background colour, a darker, neutral or blue (the renders' shadows are lit by the sky: the deeper the bluer), smooth copy
  of it, or the flat ground a building lights up a little (warmer, slightly brighter). Everything else is the
  building. Thin dark lines (the HQs' empty flagpoles, fences, antennas: darker than their 9 px median by a margin) always
  count as building, so the flood never eats them
- pockets: ground-coloured areas the border flood cannot reach (an empty courtyard inside a fence, the ground inside a trench
  line, partly in shadow) are background too when they are flat and hold the background colour; paved yards (textured or
  tinted) and a building's own shaded walls (shadow-coloured all over, no background in them) stay
- edges: the building's border pixels get a soft alpha from where they lie between the ground colour behind them and the
  nearest solid building colour (closed-form matting) and are un-mixed from that ground colour, so no grey fringe or halo
  is left on a dark, green or sand map
- cast shadow: kept as a translucent dark layer (its darkness from the ratio to the background, capped at SHADOW_MAX) so it
  reads as the building's own shadow on any ground; the light grey ground itself becomes fully transparent
- crop tight to everything visible (alpha > 3%), scaled down in premultiplied colour, saved as
  assets/art/bn-<key>-<level>.webp (long side MAP_PX: the map at 2x, and the city panel) and its metadata line
Metadata (tools/bn-meta.json with --meta=tools/bn-meta.json, else <out>/bn-meta.json; also embedded in index.html as BNMETA by --embed): per picture its size, the ground
anchor (the footprint centre, fractions of the cut-out), the HQ flagpole tops and (Naval Yard) the side its piers face.
"""
import sys, os, json, glob, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = [a for a in sys.argv[3:] if not a.startswith('--')]
MAP_PX = int(next((a[5:] for a in sys.argv if a.startswith('--px=')), 256))   # long side of the cut-out (map at 2x screens, city panel cards); --px=768 for the three construction pictures (12 Dec: sharper)
SHADOW_MAX = 0.5      # darkest a kept cast shadow gets (alpha of its dark layer)
SHADOW_RGB = np.array([14, 18, 28], np.float32)   # the shadows' colour (the renders' shadows are slightly blue)
# file name -> (key, level) of the game: keys as in the game's BUILD (air, rec, yard, fort, hq) plus hospital (not a game building yet)
KEYS = {'missile-silo':'silo', 'arms-industry':'arms', 'fortifications-map':'fort', 'army-hq':'fac', 'construction':'build', 'airbase':'air', 'recruiting-office':'rec', 'naval-yard':'yard', 'fortifications':'fort', 'hospital':'hospital'}
# all buildings in the Army Base look, step 1 (2026-12-04, docs/ALL-BUILDINGS-PLAN-OWNER-2026-12-03.md): ba-ab-<name>-1.png, cut as <name>-1 (the 'ab-' dropped:
# ba-ab-airbase-1 -> bn-air-1, ba-ab-hq-western-1 -> bn-hq-western); their own names: the city Bunker's map view, the Naval Yard turned (its pier to
# the upper right: bn-yardu-N, the coasts facing up the map) and the four countryside buildings (province rule: bn-fortp, bn-fhosp, bn-local, bn-merc)
KEYS.update({'bunker':'fort', 'naval-yard-up':'yardu', 'bunker-prov':'fortp', 'field-hospital':'fhosp', 'local-industry':'local', 'merc-outpost':'merc'})
# (merc: the Mercenary Outpost's first pictures, the walled compound of Gemini batch d, ba-v2-merc-1..3 with --v2, branch merc-build. Replaced in
# the game by the Army Base look's outpost above (ba-ab-merc-outpost-N, owner's plan of 2026-12-03: "redone here"), so --v2 skips them (REPLACED);
# its FLOOR_MARKS stay so tools/prep-merc.py and a re-cut still give the old pictures exactly)
KEYS['merc'] = 'merc'
# The Army Base (key 'fac') is the one-building HQ since 2026-12-03 (owner: "army base use B"): bn-fac-N come from ba-army-hq-N.png.
# The older Army Base pictures stay on file but are no longer cut: the tent camp (ba-army-base-N.png, not in KEYS) and, with --v2,
# ba-v2-army-base-N.webp (REPLACED). Pictures not named ba-<KEYS name>-<level> (e.g. the test variations ba-army-single-b) are skipped.
REPLACED = ('army-base', 'merc')
# pictures whose soft, colourless (grey to sky-blue) cast shadow, sharp edge included, is cut by colour (see cut): without it the shadow's
# pale edge stayed as an opaque grey-blue fringe along the building on a green map
SHADOW_LINE, SHADOW_LINE_TOL, SHADOW_LINE_DEEP, SHADOW_LINE_GREY, SHADOW_LINE_BG = ("army-hq-", "ab-bunker-", "ab-hospital-", "ab-hq-latin-america-", "ab-recruiting-office-", "ab-missile-silo-", "ab-merc-outpost-", "ab-naval-yard-1", "ab-hq-africa-", "ab-hq-east-asia-", "ab-hq-eastern-europe-", "ab-hq-middle-east-", "ab-hq-south-asia-", "ab-hq-western-"), 0.035, 0.25, 0.03, 20   # (DEEP: the darkest shadow taken, as a fraction of the background)
# hand-marked boxes (source px: x0, y0, x1, y1) of building parts as pale and colourless as the ground or its shadow: there only the plain
# background is ground. (The marks of the old level 5, 2026-12-03, went with its picture on 2026-12-04.) army-hq-5 (2026-12-04): the white
# radar dome on the main roof, whose shaded side is shadow-grey
KEEP = {'army-hq-5': [(540, 266, 636, 362)]}
# (all buildings, step 1: a list of points is an outline instead of a box. ab-hospital-1, ab-bunker-1 and ab-hq-latin-america-1: their pale walls in shade
# are the colour of a cast shadow and went see-through in holes; the outline follows the building's silhouette a few px inside, off its cast shadow)
KEEP['ab-hospital-1'] = [[(238, 416), (378, 199), (838, 376), (836, 597), (712, 715), (546, 660), (387, 582), (240, 563)],
    [(182, 690), (250, 580), (318, 602), (316, 680), (240, 740), (178, 712)], [(302, 690), (386, 586), (508, 612), (504, 688), (440, 740)], (300, 700, 321, 772), (426, 742, 447, 818)]   # (the building, the ambulance, the canopy and its two pillars)
# (the three redos, 2026-12-04: ab-field-hospital-1's white ambulance is paler than the ground and went see-through in patches, in step 1 too;
# the outline follows its body a few px inside, off its shadow. Its white square: KEEP_ALL below)
KEEP['ab-field-hospital-1'] = [[(428, 755), (452, 714), (518, 704), (650, 733), (648, 798), (612, 836), (568, 838), (450, 790)]]   # (the ambulance)
# hand-marked outlines (source px polygons) lying wholly inside a building, with no ground in them at all: nothing there is ground, not even
# the plain background colour. ab-field-hospital-1: the white square behind the cross, whose shaded half is exactly the background grey
KEEP_ALL = {'ab-field-hospital-1': [[(438, 406), (517, 318), (618, 412), (546, 503)]]}
KEEP['ab-bunker-1'] = [[(452, 196), (826, 346), (885, 430), (889, 580), (586, 792), (398, 750), (274, 682), (132, 575), (146, 455), (170, 396)]]   # (its shaded grey concrete wall)
KEEP['ab-hq-latin-america-1'] = [[(140, 326), (300, 151), (422, 203), (388, 238), (470, 268), (535, 203), (613, 284), (696, 324), (692, 378), (840, 390),
    (965, 444), (962, 628), (808, 785), (688, 740), (686, 690), (578, 662), (560, 690), (508, 707), (340, 639), (342, 611), (370, 592), (370, 530), (262, 554), (140, 494)]]
# hand-marked boxes (source px) in a cast shadow where every cool (sky-lit) pixel of shadow darkness is ground, whatever its tint: the deepest
# blue of the Recruiting Office 2-5 shadows (and the people's small shadows) was a little too blue for SHADOW_LINE and stayed as pale specks on the
# map (owner 2026-12-04: "Clean the pale specks on the Recruiting Office cut-outs"). Each box is drawn round one speck, a few px wide, off the
# people and vehicles (two boxes cover faint seam lines in the background); only cool or plain grey pixels in it change (the olive
# vehicles and sand walls are neither)
SHADOW_BOX = {
    'ab-merc-outpost-2': [(931, 645, 946, 658)], 'ab-merc-outpost-3': [(1001, 670, 1018, 692)],   # (round 3: a pickup's shadow bits)
    'ab-recruiting-office-2': [(969, 520, 978, 696), (947, 567, 963, 583), (935, 579, 969, 612), (933, 597, 973, 679), (931, 607, 947, 625), (919, 637, 931, 649), (923, 642, 951, 676), (909, 657, 923, 675), (929, 672, 951, 689), (907, 673, 921, 687), (901, 682, 917, 697), (909, 683, 925, 699), (941, 688, 958, 705), (915, 693, 927, 707), (923, 699, 945, 727), (885, 704, 899, 717), (907, 715, 929, 735), (903, 729, 915, 747), (386, 735, 406, 747), (851, 735, 863, 750), (382, 741, 397, 753), (357, 759, 381, 776), (862, 766, 880, 775), (328, 781, 351, 796), (303, 809, 321, 820), (260, 837, 283, 850), (226, 863, 249, 875), (813, 914, 829, 928)],
    'ab-recruiting-office-3': [(924, 493, 931, 529), (913, 495, 927, 515), (910, 527, 927, 547), (879, 531, 895, 547), (924, 537, 931, 589), (883, 557, 915, 587), (881, 577, 928, 685), (923, 586, 931, 685), (884, 591, 909, 607), (399, 712, 417, 724), (920, 722, 931, 741), (898, 726, 928, 841), (374, 734, 394, 744), (346, 754, 367, 766), (320, 779, 341, 790), (923, 793, 931, 836), (284, 805, 306, 819), (879, 812, 900, 835), (253, 828, 276, 839), (866, 835, 891, 857), (860, 845, 875, 862), (800, 846, 866, 902)],
    'ab-recruiting-office-4': [(1003, 586, 1019, 599), (988, 604, 1002, 615), (971, 621, 986, 633), (955, 641, 968, 652), (408, 692, 427, 703), (385, 711, 406, 724), (899, 711, 917, 737), (361, 730, 382, 743), (889, 739, 905, 755), (875, 749, 912, 795), (333, 752, 358, 764), (907, 753, 922, 765), (305, 775, 327, 786), (861, 777, 879, 800), (278, 796, 300, 809), (829, 807, 843, 825), (791, 833, 807, 857)],
    'ab-recruiting-office-5': [(969, 375, 978, 452), (896, 588, 944, 632), (967, 350, 977, 379), (955, 578, 969, 589), (939, 595, 954, 606), (924, 610, 938, 623), (909, 627, 923, 638), (416, 674, 436, 687), (373, 708, 395, 724), (354, 727, 374, 738), (857, 735, 876, 751), (847, 740, 861, 753), (325, 748, 346, 760), (839, 754, 852, 771), (301, 767, 321, 780), (763, 803, 779, 817)],
}
# hand-marked outlines (source px polygons) where only the SHADOW_LINE rule is off: the older shadow rules still apply, and the outline
# follows the wall's foot, so the cast shadow on the ground beside it stays ground
KEEP_WALL = {}
# cast shadows reaching further from the building than the other levels' (source px: full strength out to reach - fade, gone at reach).
# army-hq-3: the four-storey block's long shadow (about 195 px, the others' 80-100) more than doubled the picture's width beside the
# building, so the picture was drawn larger than level IV and V's while its building was no wider than level II's
# army-hq-5 (2026-12-04): the tall flag's soft shadow lies apart on the ground at the right edge of the picture and widened it by about 70 px
SHADOW_REACH = {'army-hq-3': (100, 45), 'army-hq-5': (90, 40)}
BRIDGE = ('hq-', 'hospital-', 'recruiting-office-', 'fortifications-', 'ab-airbase-', 'ab-arms-industry-', 'ab-local-industry-', 'ab-naval-yard-up-', 'ab-field-hospital-')   # pictures whose cast shadows' sharp edges are crossed (see cut)
# all buildings, step 2 (levels 2-5, 2026-12-04): each level is its level below (countryside: level 1) shrunk in the middle of the 1024 px frame
# (gen-art AB_GROWS), and Gemini kept it in place, so a level 1 hand mark still fits a higher level scaled by the same shrink about the centre
# (_grown: the product of the shrinks from level 1). Marks for the parts each level adds are listed after it.
def _grown(marks, s):
    g = lambda x, y: (round(512 + s*(x - 512)), round(512 + s*(y - 512)))
    return [[g(*q) for q in m] if isinstance(m, list) else g(*m[:2]) + g(*m[2:]) for m in marks]
# the marks of the parts each level adds (source px of that level's picture); a level's marks = the level below's, scaled, plus its own
_AB_NEW = {
    'ab-hospital-2': [[(704, 532), (858, 460), (930, 502), (928, 560), (830, 698), (810, 742), (704, 704)],   # (the new right wing,
        [(506, 796), (530, 760), (556, 730), (615, 704), (653, 719), (653, 764), (620, 794), (560, 826), (516, 820)]],   # the second ambulance)
    'ab-bunker-2': [[(672, 172), (722, 152), (830, 162), (893, 240), (898, 318), (830, 398), (752, 408), (684, 300)]],   # (the second block)
    'ab-hospital-3': [[(272, 352), (388, 174), (800, 326), (802, 396), (884, 428), (884, 568), (790, 732), (700, 700), (560, 688), (500, 640), (400, 576),
        (272, 568)]],   # (the whole building, now a storey taller: its pale walls in shade went see-through in spots)
    'ab-hospital-4': [[(560, 330), (650, 250), (745, 102), (890, 154), (888, 350), (880, 440), (858, 648), (800, 702), (700, 698), (600, 620)],   # (the ward block,
        [(507, 768), (530, 730), (560, 702), (610, 674), (638, 690), (638, 730), (610, 758), (560, 792), (517, 788)]],   # the second ambulance again)
    'ab-hospital-5': [[(824, 640), (860, 628), (898, 650), (898, 740), (860, 758), (824, 740)],   # (the generator house,
        [(507, 760), (526, 726), (560, 702), (600, 682), (626, 692), (628, 726), (600, 754), (550, 778), (512, 776)]],   # the second ambulance again)
    'ab-arms-industry-4': [[(186, 390), (215, 357), (260, 355), (268, 305), (300, 282), (345, 285), (352, 227), (385, 207), (428, 215), (430, 280),
        (300, 470), (275, 545), (240, 558), (190, 545)]],   # (the three pale storage tanks)
    'ab-missile-silo-4': [(644, 188, 750, 300)],   # (the white radar dome)
    'ab-naval-yard-4': [[(705, 240), (745, 222), (830, 250), (880, 290), (960, 370), (995, 435), (965, 445), (900, 425), (820, 370), (740, 310),
        (705, 280)]],   # (the grey frigate, which the shadow rule took for shadow)
    'ab-field-hospital-3': [[(634, 782), (652, 752), (700, 744), (798, 762), (806, 800), (778, 838), (700, 838), (642, 814)]],   # (the second ambulance)
}
for _b, _s in (('ab-hospital-', 0.94), ('ab-bunker-', 0.95), ('ab-arms-industry-', 0.9), ('ab-missile-silo-', 0.94), ('ab-naval-yard-', 0.98)):
    for _lv in (2, 3, 4, 5):   # city: each level an edit of the level below, shrunk by _s
        _m = _grown(KEEP.get(f'{_b}{_lv - 1}', []), _s) + _AB_NEW.get(f'{_b}{_lv}', [])
        if _m: KEEP[f'{_b}{_lv}'] = _m
for _lv, _s in ((2, 0.9), (3, 0.82)):   # countryside: each level an edit of level 1, shrunk by _s
    KEEP[f'ab-field-hospital-{_lv}'] = _grown(KEEP['ab-field-hospital-1'], _s) + _AB_NEW.get(f'ab-field-hospital-{_lv}', [])
    KEEP_ALL[f'ab-field-hospital-{_lv}'] = _grown(KEEP_ALL['ab-field-hospital-1'], _s)
KEEP_ALL['ab-hospital-5'] = [[(410, 440), (510, 452), (510, 592), (410, 582)]]   # (a part of the front wall in shade, exactly the background grey)
SHADOW_LINE += ('ab-naval-yard-2', 'ab-naval-yard-3', 'ab-naval-yard-4', 'ab-naval-yard-5')   # (as ab-naval-yard-1; the turned yard keeps BRIDGE only: with this rule its pale roofs and boats went see-through)
# hand corrections of the ground anchor (fractions of the cut-out), applied after the automatic one: (dx, dy)
ANCHOR_FIX = {}
# pictures rendered on a slab of ground with cut sides (a diorama base): the sides' height in source px. The cut-out drops them (and the
# slab's own cast shadow under them): in each column everything lower than the building's lowest pixel minus that height goes, the new
# front edge of the ground fading out over SLAB_FADE px, so the site sits flat on the map like a patch of dug earth
# a courtyard of the background colour whose share of clean background is a little under the usual 0.85 (its many small shadows): this picture's own floor
# (the Mercenary Outpost III's yard: 0.84)
POCKET_FBG = {'merc-3': 0.8}
# hand-marked floor areas (boxes x0, y0, x1, y1 in source px) where a cast shadow's soft edge, and the shadowed floor itself, were kept as a pale grey
# part of the building: the steep penumbra is not "smooth" to the shadow test, so it did not join the ground, and at the closest zoom it showed as a
# light grey rim along the outer wall, round the pickup and as floor patches under the vehicle shelter and by the vans (the owner's fix round of
# 4 December 2026, no new picture). Inside a box, building pixels that are floor-coloured (neutral grey, between deep shadow and the background) and
# free of fine texture (FLOOR_HF: the gabion mesh, the vehicles and the containers have it; a shadow's ramp has none), and that touch the ground,
# become ground, so they turn into the translucent dark shadow layer or vanish like the rest of the floor
FLOOR_MARKS = {
    'merc-1': [(150, 280, 265, 745), (875, 225, 990, 845), (560, 560, 840, 730), (480, 290, 545, 350), (755, 300, 825, 425), (400, 765, 620, 815)],
    'merc-2': [(175, 300, 235, 745), (200, 340, 435, 445), (875, 225, 990, 845), (560, 560, 840, 730), (390, 470, 430, 545), (800, 500, 850, 560), (400, 765, 620, 815)],
    'merc-3': [(195, 500, 240, 740), (205, 400, 480, 570), (470, 470, 665, 590), (875, 225, 990, 845), (820, 560, 860, 745), (400, 765, 620, 815)]}
FLOOR_HF = 0.012
SLAB = {'construction-1': 62}
SLAB_FADE = 14

def unslab(rgba, obj, t):
    h, w = obj.shape
    ys = np.where(obj.any(0), h - 1 - np.argmax(obj[::-1], 0), -1).astype(np.float32)   # each column's lowest building pixel (-1: none)
    has = ys >= 0
    low = ndi.median_filter(np.where(has, ys, 0), 15)
    cutl = np.where(has, low - t, -1)[None, :]
    yy = np.arange(h, dtype=np.float32)[:, None]
    keep = np.clip((cutl - yy)/SLAB_FADE, 0, 1)
    rgba = rgba.copy(); rgba[..., 3] *= keep
    return rgba, obj & (keep > 0.5)

# hand corrections of single flagpole tops [x, y, pole length] (fractions), by picture and pole index: where the pole's top meets
# the building behind it the detector runs on up the building's edge (east-asia pole 7 reached into the stairs)
FLAG_FIX = {}   # (bn-hq-east-asia's fix of pole 7 went with its old picture, 2026-12-04)

def flood_from_border(m):
    lab, n = ndi.label(m)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    return np.isin(lab, edge[edge > 0])

def fit_bg(a, mask):
    h, w, _ = a.shape; ys, xs = np.nonzero(mask)
    if len(xs) > 60000: k = np.linspace(0, len(xs) - 1, 60000).astype(int); ys, xs = ys[k], xs[k]
    X = np.stack([np.ones_like(xs), xs/w, ys/h, (xs/w)**2, (ys/h)**2, xs*ys/(w*h)], 1).astype(np.float64)
    gy, gx = np.mgrid[0:h, 0:w]; Gm = np.stack([np.ones_like(gx), gx/w, gy/h, (gx/w)**2, (gy/h)**2, gx*gy/(w*h)], -1).reshape(-1, 6)
    out = np.zeros_like(a)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(X, a[ys, xs, c].astype(np.float64), rcond=None); out[..., c] = (Gm @ coef).reshape(h, w)
    return out

def local_std(x, n):
    m = ndi.uniform_filter(x, n); m2 = ndi.uniform_filter(x*x, n); return np.sqrt(np.maximum(0, m2 - m*m))

def cut(a, name):
    h, w, _ = a.shape
    brd = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    m0 = np.median(brd, 0)
    near = (np.abs(a - m0).max(-1) < 16) & (a.max(-1) - a.min(-1) < 10)
    bg = fit_bg(a, ndi.binary_erosion(flood_from_border(near), iterations=3))
    d = np.abs(a - bg).max(-1)
    bg = fit_bg(a, ndi.binary_erosion(flood_from_border(d < 7), iterations=2))
    d = np.abs(a - bg).max(-1)
    lw = np.array([0.299, 0.587, 0.114], np.float32)
    k = (a @ lw)/np.maximum(1, bg @ lw)
    r = a/np.maximum(1, bg)
    blue = r[..., 2] - r[..., 0]; mid = np.abs(r[..., 1] - (r[..., 0] + r[..., 2])/2)
    neutral = (blue > -0.025) & (blue < 0.09) & (mid < 0.03)
    neutral |= (blue >= 0.09) & (blue < 0.2) & (mid < 0.035) & (k > 0.4) & (k < 0.8)   # (a deep cast shadow, lit by the sky alone, is clearly blue)
    smooth = local_std(k, 5) < 0.03
    thin = (k < ndi.median_filter(k, 9) - 0.07) | (k > ndi.median_filter(k, 9) + 0.07)   # lines (poles, wires, fences): building
    bgish = (d < 7) & ~thin
    shadowish = (k < 0.99) & (k > 0.28) & neutral & smooth & ~thin
    # the ground next to a building is lit a little by it (warmer, a touch brighter): still ground where it is flat
    lit = (k > 0.93) & (k < 1.06) & (blue > -0.09) & (blue < 0.06) & (mid < 0.035) & (local_std(k, 5) < 0.015) & ~thin
    # the edge of a cast shadow can be sharp (not smooth): crossed where it is the sky-blue mix of background and shadow (a shaded wall,
    # lit by the warm ground, is not blue). Not in the Airbase and Naval Yard pictures: their blue-grey hangars and sheds are the
    # colour of a shadow (their shadows are soft and need no bridge)
    bridge = (blue >= 0.03) & (blue < 0.2) & (mid < 0.025) & (k > 0.45) & (k < 0.99) & ~thin
    if not name.startswith(BRIDGE): bridge[:] = False
    # SHADOW_LINE pictures (olive, sand and khaki buildings: every material is warm or green): the colourless cast shadow, sharp edges and
    # the dark contact shadows under walls and vehicles included, is ground wherever it is cool (blue >= green >= red, as the sky lights a
    # shadow) and only a little coloured, the darker the more, or plain grey (soft shadow edges beside the warm props: the bounce light
    # takes the blue out of them)
    sline = np.zeros_like(bridge)
    if name.startswith(SHADOW_LINE):
        spread = r.max(-1) - r.min(-1)
        cool = (r[..., 2] >= r[..., 1] - 0.012) & (r[..., 1] >= r[..., 0] - 0.012)
        sline = ((cool & (spread < SHADOW_LINE_TOL + 0.3*(1 - k)) & (k > SHADOW_LINE_DEEP)) | ((spread < SHADOW_LINE_GREY) & (k > 0.55))) & (k < 0.99) & ~thin
        sline |= (d < SHADOW_LINE_BG) & (spread < 0.07) & ~thin   # and a looser background: the ground lit warm by the props next to it
    for kp in KEEP.get(name, ()):   # hand-marked parts that look like the ground (a white radar dome): only plain background there
        if isinstance(kp, list):   # an outline (source px points)
            pm = Image.new('L', (w, h), 0); ImageDraw.Draw(pm).polygon(kp, fill=1); km = np.asarray(pm, bool)
            for m in (shadowish, lit, bridge, sline): m &= ~km
            bgish &= ~km | (d < 2.5); continue
        x0, y0, x1, y1 = kp
        for m in (shadowish, lit, bridge, sline): m[y0:y1, x0:x1] = False
        bgish[y0:y1, x0:x1] &= d[y0:y1, x0:x1] < 2.5
    if SHADOW_BOX.get(name):   # hand-marked shadow specks: cool pixels of shadow darkness there are ground
        cool2 = (r[..., 2] >= r[..., 1] - 0.012) & (r[..., 1] >= r[..., 0] - 0.012)
        for x0, y0, x1, y1 in SHADOW_BOX[name]:
            sline[y0:y1, x0:x1] |= ((cool2 | (r.max(-1) - r.min(-1) < 0.08)) & (k > 0.3) & (k < 0.99))[y0:y1, x0:x1]   # (cool, or plain grey: the people's small shadows; no thin-line test: a small dark shadow counts as a line)
    for poly in KEEP_WALL.get(name, ()):
        pm = Image.new('L', (w, h), 0); ImageDraw.Draw(pm).polygon(poly, fill=1); sline &= ~np.asarray(pm, bool)
    ground = flood_from_border(bgish | shadowish | lit | bridge | sline)
    # pockets: closed areas of the background colour (an empty courtyard): background when large, flat and close to it
    lab, n = ndi.label((bgish | shadowish | lit | sline) & ~ground)
    pocket = np.zeros_like(ground)
    if n:
        idx = np.arange(1, n + 1)
        area = ndi.sum(np.ones_like(d), lab, idx); dm = ndi.labeled_comprehension(d, lab, idx, np.median, np.float32, 0); sd = ndi.labeled_comprehension(local_std(a @ lw, 3), lab, idx, np.median, np.float32, 0)
        frac_bg = ndi.mean((bgish | lit).astype(np.float32), lab, idx)
        fs = ndi.mean(shadowish.astype(np.float32), lab, idx)
        # the background colour, or the background partly in the shadow of the walls round it (a courtyard of a trench line); a building's
        # own shaded wall is shadow-coloured all over (no background colour in it) and stays
        good = idx[(area >= 40) & (sd < 3.0) & (((dm < 6) & (frac_bg > POCKET_FBG.get(name, 0.85))) | ((frac_bg >= 0.25) & (fs >= 0.4) & (dm < 40)))]
        if os.environ.get('CUTDBG'):
            for i in np.argsort(-area)[:10]: print(name, int(area[i]), 'dm', round(float(dm[i]), 1), 'sd', round(float(sd[i]), 2), 'fbg', round(float(frac_bg[i]), 2), 'fs', round(float(fs[i]), 2), idx[i] in good)
        pocket = np.isin(lab, good)
    ground |= pocket
    for poly in KEEP_ALL.get(name, ()):   # hand-marked parts wholly inside a building: no ground there at all
        pm = Image.new('L', (w, h), 0); ImageDraw.Draw(pm).polygon(poly, fill=1); ground &= ~np.asarray(pm, bool)
    if name in FLOOR_MARKS:   # the hand-marked floor areas (see FLOOR_MARKS)
        box = np.zeros_like(ground)
        for x0, y0, x1, y1 in FLOOR_MARKS[name]: box[y0:y1, x0:x1] = True
        hf = local_std(k - ndi.gaussian_filter(k, 2.0), 5)
        fl = box & ~ground & (blue > -0.025) & (blue < 0.12) & (mid < 0.03) & (k > 0.3) & (k < 0.99) & (hf < FLOOR_HF) & ~thin
        lab, n = ndi.label(fl | ground); keep = np.unique(lab[ground]); ground |= fl & np.isin(lab, keep[keep > 0])
    obj = ~ground
    # ragged low-contrast fringes (where a building fades into its lit ground): opened away; thin lines are kept
    weak = obj & (d < 14) & ~thin
    obj &= ~(weak & ~ndi.binary_opening(obj, np.ones((3, 3)), iterations=2))
    # drop specks of building far from the rest (render noise); keep thin lines (poles) of some length
    lab, n = ndi.label(obj, np.ones((3, 3)))
    if n:
        area = ndi.sum(np.ones_like(d), lab, np.arange(1, n + 1))
        obj = np.isin(lab, np.arange(1, n + 1)[area >= 24])
    ground = ~obj
    # ground colour behind each pixel: the background times the shadow ratio of the nearest clean ground pixel
    far = ground & ~ndi.binary_dilation(obj, iterations=2)
    if not far.any(): far = ground
    _, (iy, ix) = ndi.distance_transform_edt(~far, return_indices=True)
    kg = np.where(far, k, k[iy, ix]); kg = np.clip(kg, 0.2, 1.05)
    B = bg*kg[..., None]
    # solid building colour nearest to each edge pixel
    core = ndi.binary_erosion(obj, iterations=2)
    if not core.any(): core = obj
    _, (cy, cx) = ndi.distance_transform_edt(~core, return_indices=True)
    Fg = a[cy, cx]
    edge = obj & ndi.binary_dilation(ground, iterations=1)
    fb = Fg - B; den = (fb*fb).sum(-1)
    al = np.where(den > 120, ((a - B)*fb).sum(-1)/np.maximum(den, 1), 1.0)
    al = np.clip(al, 0, 1)
    al = np.where(thin & edge, np.maximum(al, 0.85), al)   # a thin line is all edge: keep it solid
    alpha = np.where(obj, np.where(edge, al, 1.0), 0.0).astype(np.float32)
    # the ground pixels just outside the edge that still carry some building colour (anti-aliasing): a little alpha too
    out1 = ground & ndi.binary_dilation(obj, iterations=1)
    al1 = np.clip(((a - B)*fb).sum(-1)/np.maximum(den, 1), 0, 0.6)
    alpha = np.where(out1 & (den > 120) & (d > 4), al1, alpha)
    C = B + (a - B)/np.maximum(alpha, 1e-3)[..., None]
    C = np.where((alpha > 0.02)[..., None], np.clip(C, 0, 255), a)
    if name.startswith(SHADOW_LINE):   # edge pixels over a dark, blue contact shadow un-mix to pale specks: they take the nearest solid colour
        C = np.where(((edge | out1) & (alpha < 0.95))[..., None], Fg, C)
    # cast shadow: a dark translucent layer where the ground is darker than the background
    s = np.clip((0.985 - k)*1.05, 0, SHADOW_MAX)*ground
    s = ndi.gaussian_filter(s, 0.8)*ground
    if name in SHADOW_REACH:   # a long cast shadow fades out with the distance from the building
        reach, fade = SHADOW_REACH[name]
        s = s*np.clip((reach - ndi.distance_transform_edt(~obj))/fade, 0, 1)
    s = np.where(s < 0.035, 0, s)
    A = alpha + s*(1 - alpha)
    rgb = (C*alpha[..., None] + SHADOW_RGB*(s*(1 - alpha))[..., None])/np.maximum(A, 1e-4)[..., None]
    return np.dstack([np.clip(rgb, 0, 255), np.clip(A, 0, 1)*255]).astype(np.float32), obj, thin, k

def poles(thin, ground, k):
    """the HQ flagpoles: long vertical thin dark runs standing on open ground; returns [(x, top y, length)] (source px)"""
    t = ndi.binary_closing(thin & (k < 0.92), np.ones((5, 1)))
    h, w = t.shape
    gl = np.zeros_like(ground); gr = np.zeros_like(ground); gl[:, 5:] = ground[:, :-5]; gr[:, :-5] = ground[:, 5:]
    runs = []
    for x in range(w):
        col = t[:, x]; y = 0
        while y < h:
            if not col[y]: y += 1; continue
            y0 = y
            while y < h and col[y]: y += 1
            if y - y0 >= 40 and (gl[y0:y, x] & gr[y0:y, x]).mean() > 0.7: runs.append((x, y0, y - y0))   # (open ground on both sides: a building's edge with its shadow beside it is not a pole; 2026-12-04)
    runs.sort(); out = []
    for x, y0, n in runs:
        if out and x - out[-1][3] <= 3 and abs(y0 - out[-1][1]) < 30:
            o = out[-1]; o[0].append(x); o[1] = min(o[1], y0); o[2] = max(o[2], n); o[3] = x
        else: out.append([[x], y0, n, x])
    out = [(float(np.mean(o[0])), float(o[1]), o[2]) for o in out]
    if out:   # the flagpoles are all one length: a building edge caught as a line is not
        top = max(o[2] for o in out); med = float(np.median([o[2] for o in out if o[2] >= 0.5*top])); out = [o for o in out if abs(o[2] - med) <= 0.15*med]   # (the median of the long runs: short bits by the poles' feet do not set it)
    return out

def main():
    os.makedirs(OUT, exist_ok=True)
    if '--v2' in sys.argv:   # the new-style pictures: ba-v2-<name>-<n>.webp (not *.old/.slab/.green); the bunker's cutaway is bn-fortcut-<n>
        files = sorted(f for f in glob.glob(os.path.join(SRC, 'ba-v2-*.webp')) if os.path.basename(f).count('.') == 1)
        if ONLY: files = [f for f in files if os.path.basename(f)[:-5] in ONLY]
    else:
        files = sorted(glob.glob(os.path.join(SRC, 'ba-*.png')))
        if ONLY: files = [f for f in files if os.path.basename(f)[:-4] in ONLY]
    meta_fn = next((a[7:] for a in sys.argv if a.startswith('--meta=')), os.path.join(OUT, 'bn-meta.json'))
    meta = json.load(open(meta_fn)) if os.path.exists(meta_fn) else {}
    for f in files:
        base = os.path.splitext(os.path.basename(f))[0][3:]   # e.g. airbase-3, hq-western (v2: v2-airbase-3)
        if base.startswith('v2-'): base = base[3:]
        rule = base   # (the name the hand rules know the picture by)
        if base.startswith('ab-'):   # all buildings, step 1: ba-ab-<name>-<level>; an HQ has one picture per style (no level)
            base = base[3:]
            if base.startswith('hq-'): base = base.rsplit('-', 1)[0]
        if base.startswith('hq-'): key, lvl, out_name = 'hq', base[3:], 'bn-' + base
        else:
            nm, lv = base.rsplit('-', 1)
            if nm not in KEYS or not lv.isdigit() or ('--v2' in sys.argv and nm in REPLACED): print('skipped', os.path.basename(f)); continue
            key, lvl = KEYS[nm], int(lv); out_name = f'bn-{key}-{lvl}'
            if nm == 'fortifications' and '--v2' in sys.argv: key, out_name = 'fortcut', f'bn-fortcut-{lvl}'
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
        rgba, obj, thin, k = cut(a, rule)
        if base in SLAB: rgba, obj = unslab(rgba, obj, SLAB[base])
        al = rgba[..., 3]
        ys, xs = np.nonzero(al > 8)
        y0, y1, x0, x1 = max(0, ys.min() - 2), min(al.shape[0], ys.max() + 3), max(0, xs.min() - 2), min(al.shape[1], xs.max() + 3)
        crop = rgba[y0:y1, x0:x1]
        sc = MAP_PX/max(crop.shape[0], crop.shape[1])
        W, H = max(1, round(crop.shape[1]*sc)), max(1, round(crop.shape[0]*sc))
        im = Image.fromarray(crop.round().astype(np.uint8), 'RGBA').convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
        im.save(os.path.join(OUT, out_name + '.webp'), 'WEBP', quality=88, method=6, alpha_quality=100)
        # ground anchor: the footprint centre. The building's pixels (no shadow): x at their centroid; y halfway between their
        # centroid and the mean of each column's lowest pixel (the front edge), which lands on the ground under a tall block
        # and near the centroid of a flat base
        oy, ox = np.nonzero(obj[y0:y1, x0:x1])
        cxm, cym = ox.mean(), oy.mean()
        low = ndi.maximum(oy, labels=ox + 1, index=np.unique(ox) + 1)
        ay = 0.5*cym + 0.5*float(np.mean(low))
        fx, fy = cxm/crop.shape[1], ay/crop.shape[0]
        dx, dy = ANCHOR_FIX.get(out_name, (0, 0))
        e = {'w':W, 'h':H, 'ax':round(float(fx + dx), 4), 'ay':round(float(fy + dy), 4)}
        oh = (obj[y0:y1, x0:x1].any(1).nonzero()[0]); e['top'] = round(float(oh.min())/crop.shape[0], 4)   # top of the building (no shadow)
        if key == 'hq':
            tops = poles(thin, ~obj, k)
            e['flags'] = [[round((x - x0)/crop.shape[1], 4), round((y - y0)/crop.shape[0], 4), round(hh/crop.shape[0], 4)] for x, y, hh in tops]
            for i, v in FLAG_FIX.get(out_name, {}).items():
                if i < len(e['flags']): e['flags'][i] = v
        if key == 'yard': e['piers'] = 'right'   # the renders' piers run to the lower right
        if key == 'yardu': e['piers'] = 'upright'   # the turned Naval Yard: its pier runs to the upper right
        meta[out_name] = e
        print(out_name, W, H, e)
    json.dump(meta, open(meta_fn, 'w'), indent=None, separators=(',', ':'), sort_keys=True)
    if '--embed' in sys.argv:   # the table into index.html (BNMETA), so the map knows each picture's anchor before it loads
        import re
        page = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'index.html'); src = open(page, encoding='utf8').read()
        line = 'const BNMETA = ' + json.dumps(meta, separators=(',', ':'), sort_keys=True) + ';'
        src, n = re.subn(r'^const BNMETA = \{.*\};$', lambda m: line, src, count=1, flags=re.M)
        if n != 1: sys.exit('BNMETA line not found in index.html')
        open(page, 'w', encoding='utf8').write(src); print('BNMETA embedded:', len(meta), 'pictures')

if __name__ == '__main__':
    main()
