# Weltkarte „Katzenstadt“ (Vorlage: Prototyp Katzmattdu, 31.12.2026): bilder/stadt.webp (Kapitel 1 bis 8 groß), bilder/stadt-welt.webp (alle drei Inseln),
# bilder/stadt-meer-links/-rechts.webp (Meer neben der Karte), bilder/insel-pokal.webp (Schimmer im Nebel, aus insel-orte.webp)
import numpy as np
from PIL import Image
from scipy import ndimage as N
Q='docs/bilder/kulissen/'; a=np.asarray(Image.open(Q+'katzenstadt.jpg').convert('RGB')).astype(float); b=np.asarray(Image.open(Q+'katzenstadt-inseln.jpg').convert('RGB')).astype(float); H,W=a.shape[:2]
def sp(x,p,q=84): Image.fromarray(x.clip(0,255).round().astype('uint8')).save(p,quality=q,method=6)
sp(a,'bilder/stadt.webp')
# Meer aus dem ruhigen Streifen unten rechts, gespiegelt gekachelt und auf die Farbe am Kartenrand gebracht
S=b[846:938,1090:1660]; S=S-N.gaussian_filter(S,(40,60,0)); T=np.concatenate([S,S[:,::-1]],1); T=np.concatenate([T,T[::-1]],0); T=np.tile(T,(8,4,1))
grund=lambda x:np.median(x.reshape(-1,3),0)
Y,X=np.mgrid[:H,:W].astype(float)
# Weltansicht: linke Insel durch Meer ersetzen, dort steht die Stadt verkleinert
f=grund(b[850:938,1100:1650]); meer=T[:H,:W]+f; m=np.clip((X-1040)/34,0,1)[...,None]; O=meer*(1-m)+b*m
s=.625; w,h=round(W*s),round(H*s); ox,oy=6,178; st=np.asarray(Image.fromarray(a.astype('uint8')).resize((w,h),Image.LANCZOS)).astype(float)
yy,xx=np.mgrid[:h,:w]; r=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy)); blau=(st[...,2]>st[...,0]+45)&(st[...,1]>st[...,0]+20); land=N.binary_dilation(N.binary_fill_holes(N.binary_opening(~blau,iterations=2)),iterations=7)
al=np.clip(r/46,0,1); al=np.maximum(al,N.gaussian_filter(land.astype(float),3)*np.clip(r/3,0,1)); al=np.where(land,al,al*np.clip(1.25-N.distance_transform_edt(~land)/70,0,1)); al=N.gaussian_filter(al,1.5)[...,None]
O[oy:oy+h,ox:ox+w]=O[oy:oy+h,ox:ox+w]*(1-al)+st*al; sp(O,'bilder/stadt-welt.webp')
# Seitenmeer: innen weich auslaufend über den Kartenrand
for name,rand in (('links',a[:,:26]),('rechts',a[:,-26:])):
    blau=(rand[...,2]>rand[...,0]+60); c=np.median(rand[blau],0); M=T[:H,:640]+c; Image.fromarray(M.clip(0,255).astype('uint8')).save(f'bilder/stadt-meer-{name}.webp',quality=72,method=6)
o=Image.open('bilder/insel-orte.webp').convert('RGBA'); z=o.width//6; n=16; p=o.crop((n%6*z,n//6*z,n%6*z+z,n//6*z+z)); p.resize((240,240),Image.LANCZOS).save('bilder/insel-pokal.webp',quality=88,method=6)
