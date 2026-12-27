import numpy as np
from scipy import ndimage as nd
from PIL import Image
OUT='/home/claude/kat-attack/bilder/'
def frei(f,gruen):
    a=np.array(Image.open(f).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=(g-np.maximum(r,b)) if gruen else (np.minimum(r,b)-g); bg=np.median(a[:40].reshape(-1,3),0); M=np.median(m[:40])
    k=np.clip(m/(M*.92),0,1); k[k<.12]=0; al=1-k
    C=(a-bg*k[...,None])/np.maximum(al,.08)[...,None]; C=C.clip(0,255)
    if gruen: nah=nd.binary_dilation(k>.5,iterations=4); C[...,1]=np.where(nah,np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])),C[...,1])
    else:
        nah=nd.binary_dilation(k>.5,iterations=4); z=np.maximum(0,np.minimum(C[...,0],C[...,2])-C[...,1])*nah; C[...,0]-=z; C[...,2]-=z
    l,_=nd.label(al>.3); c=np.bincount(l.ravel()); c[0]=0; gut=np.isin(l,np.where(c>60)[0]); al=al*nd.binary_dilation(gut,iterations=2)
    y,x=np.where(al>.3); o=np.dstack([C,al*255]).clip(0,255).astype(np.uint8); return Image.fromarray(o[y.min():y.max()+1,x.min():x.max()+1])
