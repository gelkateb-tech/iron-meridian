"""Cuts a v85 crane picture (assets/art-src/ba-c85crane-*.png) out of its plain light grey background: cut(path, tight=False) returns an RGBA image.
Background and soft shadow joined to the border are cleared, and so are large grey pockets inside the jib and wires; thin or small pieces stay. tight=True (the luffing
crane, whose white lattice is close to the background grey) clears only close-to-grey pixels and its long shadow.
"""
import numpy as np, sys
from PIL import Image
from scipy import ndimage as ndi
def cut(path,tight=False):
    im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(np.float32); h,w,_=a.shape
    border=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]); bg=np.median(border,0)
    d=np.sqrt(((a-bg)**2).sum(-1)); chroma=a.max(-1)-a.min(-1); luma=a.mean(-1)
    bgl=(d<26)|((chroma<20)&(luma>bg.mean()-75)&(luma<bg.mean()+10)&(a[...,2]>=a[...,0]-4))   # bg, soft shadow (neutral or bluish, darker)
    if tight:
        sh=((chroma<20)&(luma>bg.mean()-75)&(luma<bg.mean()+10)&(a[...,2]>=a[...,0]-4)); sh[:int(h*0.86)]=False; sh[:, :int(w*0.52)]=False; bgl=(d<11)|ndi.binary_opening(sh,iterations=2)
    strict=ndi.binary_opening(d<14,iterations=1)
    bgl=ndi.binary_opening(bgl,iterations=1)
    lab,n=ndi.label(bgl); sizes=ndi.sum(bgl,lab,range(1,n+1))
    touch=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
    kill=np.zeros(n+1,bool)
    for i,s in enumerate(sizes,1):
        if i in touch: kill[i]=True
    m=kill[lab]&bgl
    l3,n3=ndi.label(strict&~m); s3=ndi.sum(strict&~m,l3,range(1,n3+1)); k3=np.zeros(n3+1,bool); k3[1:]=s3>600; m=m|k3[l3]
    m=ndi.binary_dilation(m,iterations=1)&bgl|m
    alpha=np.where(m,0.0,1.0); alpha=ndi.gaussian_filter(alpha,0.7)
    # drop tiny stray specks
    sol=alpha>0.5; l2,n2=ndi.label(ndi.binary_dilation(sol,iterations=3)); s2=ndi.sum(sol,l2,range(1,n2+1))
    keep=np.zeros(n2+1,bool); keep[1:]=s2>150; alpha=alpha*keep[l2]
    out=np.dstack([a,alpha*255]).astype(np.uint8)
    ys,xs=np.nonzero(alpha>0.05); pad=8
    c = Image.fromarray(out,'RGBA').crop((max(xs.min()-pad,0),max(ys.min()-pad,0),min(xs.max()+pad,w),min(ys.max()+pad,h)))
    if tight:   # the luffing crane's long cast shadow right of its base (the crane itself ends at 0.52 of this crop's width): cleared, then cropped again
        b = np.asarray(c).copy(); b[int(c.height * 0.6):, int(c.width * 0.52):, 3] = 0
        ys, xs = np.nonzero(b[..., 3] > 12); c = Image.fromarray(b, 'RGBA').crop((max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, c.width), min(ys.max() + pad, c.height)))
    return c
if __name__=='__main__':
    for n in ('tower','luff','mobile'):
        c=cut(f'assets/art-src/ba-c85crane-{n}.png',n=='luff'); bg=Image.new('RGB',c.size,(110,150,110)); bg.paste(c,mask=c.split()[3]); bg.save(f'/tmp/claude-0/s/103950331379/scratchpad/cc-{n}.png'); print(n,c.size)
