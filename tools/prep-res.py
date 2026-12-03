# Resource pictures: assets/art-src/res-*.png (white background) -> assets/art/res-<name>.webp (64 px) and @2x.webp (128 px), transparent, trimmed, centred.
# Run: python3 -I tools/prep-res.py [name ...]   (needs Pillow, numpy, scipy; names limit the run, e.g. electronics)
# electronics comes from the owner's icon-electronics.png (a wide chip on light grey, 2026-11-13): it is cut out the same way but kept WIDE
# (64 px / 128 px tall, width from its shape) so it stands as tall as the other icons; the page shows it with img.ri.wide (width auto).
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=ROOT+'/assets/art-src/'
names=['money','oil','iron','electronics','materials','rare-materials','manpower','storage','gold','gold-b']
if len(sys.argv)>1: names=[n for n in names if n in sys.argv[1:]]
SRC={'electronics':'icon-electronics.png', 'iron':'icon-iron.png', 'money':'icon-cash.png', 'oil':'icon-oil.png'}   # owner's newer pictures (else res-<name>.png)
# gold (owner 2026-12-02, "a Gemini icon similar in style to the iron icon"; made 2026-12-03 from icon-iron.png): two candidates on light grey.
# res-gold is the pick (the coin stack), res-gold-b the other (an ingot with a coin); only the test switch ?gold=1|2 shows them so far.
SRC.update({'gold':'icon-gold-coins.png', 'gold-b':'icon-gold-ingot.png'})
WIDE={'electronics', 'iron', 'money', 'oil', 'gold', 'gold-b'}   # kept as wide as their shape when wider than tall
TH={'electronics':130, 'money':130, 'oil':130, 'gold':130, 'gold-b':130}   # light grey background (not white): a lower threshold, also drops the soft drop shadow
# the gold candidates' cast shadow (redo round of 3 December: on the dark bar it showed as a light grey crescent under the ingot): grey ground
# (colourless: max - min channel at most this) reached from the background goes with it, whatever its lightness; the gold itself is never grey
SHADOW={'gold':16, 'gold-b':16}
# C14 painted sets (owner 2026-12-02/03; gen-art RES_SETS): icon-<set>-<name>.png on light grey with a dark outline -> res-<name>.<set>.webp
# (64 px, @2x 128 px), e.g. res-oil.g2.webp; only the test switch ?opt14=g1|g2|g3 shows them. Run: python3 -I tools/prep-res.py g1 g2 g3
# gold in Style 2 (owner 3 December: "c14 go with style 2 (glossy)" then "make a new gold icon matching my decision"): icon-g2-gold-coins and
# icon-g2-gold-ingot -> res-gold.g2 and res-gold-b.g2 (shown by ?opt14=g2&gold=1|2). Run: python3 -I tools/prep-res.py gold.g2 gold-b.g2
SRC.update({'gold.g2':'icon-g2-gold-coins.png', 'gold-b.g2':'icon-g2-gold-ingot.png'}); WIDE.update({'gold.g2','gold-b.g2'}); TH.update({'gold.g2':130,'gold-b.g2':130})
if any(x in ('gold.g2','gold-b.g2') for x in sys.argv[1:]): names=[x for x in ('gold.g2','gold-b.g2') if x in sys.argv[1:]]
# gold, its own shape (owner 3 December: "it can't be told from iron by colour alone ... give it its own shape at phone size"): three Style 2
# candidates -> res-gold-up.g2 (one upright bar), res-gold-x.g2 (a 2x2 stack), res-gold-st.g2 (one stamped slab); ?opt14=g2&gold=3|4|5
GOLD_NEW={'gold-up.g2':'icon-g2-gold-upright.png','gold-x.g2':'icon-g2-gold-crossed.png','gold-st.g2':'icon-g2-gold-stamped.png'}
SRC.update(GOLD_NEW); WIDE.update(GOLD_NEW); TH.update({k:130 for k in GOLD_NEW})
if any(x in GOLD_NEW for x in sys.argv[1:]): names=[x for x in GOLD_NEW if x in sys.argv[1:]]
SETS=('g1','g2','g3'); SET_RES=('money','oil','materials','iron','electronics','rare-materials','manpower')
if any(x in SETS for x in sys.argv[1:]): names=[f'{r}.{g}' for g in SETS if g in sys.argv[1:] for r in SET_RES]
for g in SETS:
    for r in SET_RES: SRC[f'{r}.{g}']=f'icon-{g}-{r}.png'; WIDE.add(f'{r}.{g}'); TH[f'{r}.{g}']=130
names=[n for n in names if '.' not in n or os.path.exists(src+SRC[n])]   # (a set made only in part: the icons there so far)
MINPART={f'{r}.{g}':300 for g in SETS for r in SET_RES}   # the painted sets keep small separate parts (a sparkle) down to this many pixels
out={}
for n in names:
    im=Image.open(src+SRC.get(n,f'res-{n}.png')).convert('RGB'); a=np.asarray(im).astype(np.float32)
    mn=a.min(axis=2)
    if n=='iron':   # grey ingots on light grey: the background is found by its smoothness (edge-aware flood from the border), not by its colour
        Ls=ndi.gaussian_filter(a.mean(axis=2),1.2); gm=np.hypot(ndi.sobel(Ls,0),ndi.sobel(Ls,1))
        bgc=(gm<24)&(a.max(axis=2)-mn<=16)&(mn>=110)
    else: bgc = (mn>=TH[n]) & (a.max(axis=2)-mn<=14) if n in TH else mn>=236
    lab,_=ndi.label(bgc)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge))
    if n in SHADOW:
        l4,_=ndi.label(bg|(a.max(axis=2)-mn<=SHADOW[n])); bg=np.isin(l4,list(set(np.unique(l4[bg]))-{0}))
    obj=~bg
    # fill small holes inside object? keep (handle interior holes like handle) -- background reachable only from edge
    if n=='iron': obj=ndi.binary_opening(obj,iterations=2); l3,k3=ndi.label(obj); obj=ndi.binary_fill_holes(l3==(np.argmax(ndi.sum(obj,l3,range(1,k3+1)))+1))
    if n=='manpower':
        l3,k3=ndi.label(mn>=238)
        for i in range(1,k3+1):
            m=l3==i
            if m.sum()>800: obj=obj&~ndi.binary_dilation(m,iterations=1)
    obj=ndi.binary_opening(obj,iterations=1)
    # keep largest component
    l2,k=ndi.label(obj); 
    if k>1:
        sizes=ndi.sum(obj,l2,range(1,k+1)); keep=[i+1 for i,s in enumerate(sizes) if s>MINPART.get(n,2000)]; obj=np.isin(l2,keep)
    er=ndi.binary_erosion(obj,iterations=1)
    alpha=ndi.gaussian_filter(er.astype(np.float32),0.9)
    # colour bleed: replace colours of pixels not deep inside by nearest deep-inside colour
    deep=ndi.binary_erosion(obj,iterations=3)
    idx=ndi.distance_transform_edt(~deep,return_distances=False,return_indices=True)
    rgb=a[idx[0],idx[1]]
    rgb=np.where(deep[...,None],a,rgb)
    out[n]=np.dstack([rgb,alpha*255]).astype(np.uint8)
    print(n,obj.mean())

for n,a in out.items():
    im=Image.fromarray(a,'RGBA'); bb=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox()
    im=im.crop(bb); w,h=im.size
    if n in WIDE and w>h*1.05:   # as tall as the others (the same 5% margin of its height), as wide as its shape
        pad=round(h*0.05); cw,ch=w+2*pad,h+2*pad
    else:
        side=max(w,h); pad=round(side*0.05); cw=ch=side+2*pad
    c=Image.new('RGBA',(cw,ch),(0,0,0,0)); c.paste(im,((cw-w)//2,(ch-h)//2))
    for px,suf in((64,''),(128,'@2x')):
        r=c.convert('RGBa').resize((round(px*cw/ch),px),Image.LANCZOS).convert('RGBA')
        r.save(f'{ROOT}/assets/art/res-{n}{suf}.webp','WEBP',quality=88,method=6)
    if cw!=ch: print(f'{n}: wide {round(128*cw/ch)}/128')
