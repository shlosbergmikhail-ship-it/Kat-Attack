import numpy as np
from PIL import Image
from scipy import ndimage as N
def frei(pfad, loch=60):
    a=np.array(Image.open(pfad).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    bg=(g-b>26)&(r<=g+5)&(g>95)
    L,n=N.label(bg); gr=N.sum(bg,L,range(n+1)); rand=set(np.unique(np.concatenate([L[0],L[-1],L[:,0],L[:,-1]])))
    m=np.isin(L,[i for i in range(1,n+1) if i in rand or gr[i]>loch]); m=N.binary_dilation(m,iterations=2)
    vor=~m; L,n=N.label(vor); gr=N.sum(vor,L,range(n+1)); vor=np.isin(L,[i for i in range(1,n+1) if gr[i]>250])
    al=N.gaussian_filter(vor.astype(float),.8)
    kante=N.binary_dilation(~vor,iterations=4)&vor; g2=np.where(kante,np.minimum(g,np.maximum(r,b)+2),g)
    return Image.fromarray(np.dstack([r,g2,b,(al*255).astype(int)]).clip(0,255).astype('uint8'),'RGBA')
def eng(m,rand=4):
    x0,y0,x1,y1=m.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); return m.crop((max(0,x0-rand),max(0,y0-rand),min(m.width,x1+rand),min(m.height,y1+rand)))
