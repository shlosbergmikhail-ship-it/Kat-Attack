# Gemalte Steine im Königshof (Johannes 27.12.): zwölf Bilder untereinander in bilder/hof-steine.webp. Gibt Höhen und Lagen für js/katzendorf.js (HOF_H, HOF_Y) aus.
# Aufruf: python3 tools/hof-steine/steine.py
import os,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); V=os.path.join(R,'docs/bilder/figuren/'); SOCKEL,W=300,392
lade=lambda n: np.array(Image.open(V+f'hof-steine-{n}.jpg').convert('RGB'))
a,b,b2,c1,c2,c3,d1,d2=[lade(n) for n in ('a','b','b2','c1','c2','c3','d1','d2')]
def frei(x):
    x=x.astype(float); r,g,bl=x[...,0],x[...,1],x[...,2]; m=g-np.maximum(r,bl); M=np.median(m[:30]); q=m/M
    l,n=nd.label(q>.5); rand=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]); aussen=np.isin(l,rand[rand>0]); loch=nd.binary_opening(q>.8,iterations=1); weg=aussen|loch
    nah=nd.binary_dilation(weg,iterations=4); al=np.where(nah,1-np.clip((q-.12)/.5,0,1),1); al[weg]=0
    C=x.copy(); C[...,1]=np.where(nah,np.minimum(g,np.maximum(r,bl)+3),g)
    glas=(~nah)&(m>12); C[...,2]=np.where(glas,np.minimum(255,bl+m*.95),C[...,2]) # Lupenglas: hellblau statt grün
    return np.dstack([C,al*255]).clip(0,255).astype(np.uint8)
def teile(o): # zusammenhängende Dinge eines Entwurfs, größte zuerst
    l,n=nd.label(o[...,3]>110); g=nd.sum(o[...,3]>110,l,range(1,n+1)); return l,[i+1 for i in np.argsort(-np.array(g))]
def stueck(img,k,extra=0): # k-tes Drittel; nur das größte Ding (Schwebendes fällt weg), extra = zweites Ding um so viel tiefer gesetzt
    h,w=img.shape[:2]; o=frei(img[:,k*w//3:(k+1)*w//3]); l,T=teile(o)
    if extra: T=T[:2]; T.sort(key=lambda i:-np.where(l==i)[0].mean()) # unten steht der Sockel
    g=nd.binary_dilation(l==T[0],iterations=2); s=o.copy(); s[~g,3]=0; im=Image.fromarray(s)
    ys,xs=np.where(l==T[0]); u=ys.max(); br=[np.ptp(np.where(l[y]==T[0])[0]) for y in range(u-70,u-8)]; j=u-70+int(np.argmax(br)); z=np.where(l[j]==T[0])[0]; sx,sb=(z[0]+z[-1])/2,np.ptp(z)
    if extra: t=o.copy(); t[~nd.binary_dilation(l==T[1],iterations=2),3]=0; im.alpha_composite(Image.fromarray(t),(0,0)) if extra<0 else im.alpha_composite(Image.fromarray(np.roll(np.roll(t,extra,0),26,1)))
    f=SOCKEL/sb; im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS); y0,y1=[int(v) for v in (lambda q:(q.min(),q.max()))(np.where(np.array(im)[...,3]>60)[0])]
    H=y1-y0+7; Z=Image.new('RGBA',(W,H)); X=round(W/2-sx*f); A=im.crop((0,y0-3,im.width,y1+4)); Z.paste(A,(X,0)); return Z
# Stein 8: Der schwarze Turm trägt ein Kreuz, das wird übermalt
e=Image.fromarray(c2); d=ImageDraw.Draw(e); ox=1024-20; f=512/500
P=lambda x,y:(ox+x*1.024,60+y*1.018)
d.rectangle([P(80,198),P(134,233)],fill=tuple(int(v) for v in c2[90,1040])); d.polygon([P(96,246),P(96,236),P(117,236),P(117,246)],fill=(46,42,46),outline=(24,10,8)); c2=np.array(e)
L=[stueck(a,0),stueck(a,1),stueck(a,2),stueck(b,0),stueck(b2,1,62),stueck(b,2),stueck(c1,0),stueck(c3,1),stueck(c2,2),stueck(d1,0),stueck(d1,1),stueck(d2,2)]
G=sum(x.height for x in L); Z=Image.new('RGBA',(W,G)); y=0; H,Y=[],[]
for x in L: Z.paste(x,(0,y)); H.append(round(x.height/W,4)); Y.append(round(y/(G-x.height)*100,3)); y+=x.height
Z.save(os.path.join(R,'bilder/hof-steine.webp'),quality=88,method=6); print('HOF_H =',H); print('HOF_Y =',Y)
S=Image.new('RGB',(6*W,2*480),(205,190,165))
for i,x in enumerate(L): S.paste(x,(i%6*W,(i//6+1)*480-x.height),x)
S.resize((1500,612)).save('/tmp/hs.png')
