# Gemeinsame Handgriffe für die neuen Figuren: vor Grün freistellen, einsetzen, Bodenschatten, speichern
import cv2, numpy as np
F='docs/bilder/figuren/'
def frei(n,teil=1):   # teil: Mindestgröße weiterer loser Teile im Verhältnis zur Figur
    B=cv2.imread(F+n+'.jpg').astype(np.float32); h,w=B.shape[:2]; y,x=np.mgrid[0:h,0:w]; x=x/w-.5; y=y/h-.5
    M=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1); key=B[...,1]-np.maximum(B[...,0],B[...,2]); r=np.zeros((h,w),bool); r[:20]=r[-20:]=True; r[:,:20]=r[:,-20:]=True
    nah=np.abs(B-np.median(B[r],0)).sum(-1)<50; bg=np.dstack([M@np.linalg.lstsq(M[nah],B[nah][:,c],rcond=None)[0] for c in range(3)]).astype(np.float32); kb=bg[...,1]-np.maximum(bg[...,0],bg[...,2])
    # Hintergrund: grüne Flächen, die mit dem Rand verbunden sind, dazu größere grüne Löcher; Türkis und grüne Augen in der Figur bleiben ganz deckend
    gr=(key>kb*.5)&(B[...,1]-B[...,0]>kb*.8); k,l,st,_=cv2.connectedComponentsWithStats(gr.astype(np.uint8),connectivity=4); rand=np.unique(l[r]); aus=np.isin(l,[i for i in range(1,k) if i in rand or (st[i,4]>60 and np.median(np.abs(B-bg).sum(-1)[l==i])<45)])
    nahe=cv2.dilate(aus.astype(np.uint8),np.ones((7,7)))>0
    a=1-np.clip((key-4)/(kb-4-kb*.12),0,1); a=np.where(a<.06,0,a); a[(B.sum(-1)<bg.sum(-1)*.97)&(key>kb*.4)&(y>.3)]=0; a=np.where(nahe,a,1)
    k,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); ok=[i for i in range(1,k) if st[i,4]>teil*st[1:,4].max()-1]; a=a*cv2.dilate(np.isin(l,ok).astype(np.uint8),np.ones((5,5)))
    C=np.clip((B-bg*(1-a[...,None]))/np.maximum(a[...,None],.05),0,255); C[...,1]=np.where(nahe,np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])+2),C[...,1])
    s=nahe&(C[...,2]>C[...,0]+45); C[...,1]=np.where(s,np.minimum(C[...,1],C[...,2]*.86),C[...,1])
    return np.dstack([C*a[...,None],a]).astype(np.float32)
def lege(H,K,M):   # H: Bild (3 Kanäle) oder vormultiplizierte Ebene (4 Kanäle)
    k=abs(M[0][0]); G=cv2.GaussianBlur(K,(0,0),.32/k) if k<.6 else K; o=cv2.warpAffine(G,np.float32(M),(H.shape[1],H.shape[0])); z=H.shape[2]; return H*(1-o[...,3:])+o[...,:z]
def fuss(K):
    ys,xs=np.where(K[...,3]>.5); u=ys.max(); t=xs[ys>u-.1*(u-ys.min())]; return (t.min()+t.max())/2,u
def schatten(H,x,y,b): s=np.zeros(H.shape[:2],np.float32); cv2.ellipse(s,(x,y),(b,int(b*.13)),0,0,360,1,-1); return H*(1-.38*cv2.GaussianBlur(s,(0,0),b*.07))[...,None]
webp=lambda n,B,q=86:cv2.imwrite(f'bilder/{n}.webp',B.clip(0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def ebene(K,b,h,M): Z=lege(np.zeros((h,b,4),np.float32),K,M); a=Z[...,3:]; return np.dstack([Z[...,:3]/np.maximum(a,1e-3),a*255])
