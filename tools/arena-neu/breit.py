# Breite Arena für Laptop und Tablet quer (Mike 27.12.): Ecken bleiben, dazwischen werden Bande, Wimpel und Büsche gespiegelt wiederholt. Alles aus dem vorhandenen Bild, keine Credits.
# Aufruf: python3 tools/arena-neu/breit.py   Wer in js/katzendorf.js die Maße von ARENA_BREIT ändert (LW, HH, rand, scheiben), muss das Bild neu bauen
import os, cv2, numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); LW,HH,RX=1560,470,20; K=.7; Z=1.45; f=np.float32
o=np.array(Image.open(D+'/docs/bilder/figuren/arena-karte.jpg').convert('RGB').resize((2160,1512),Image.LANCZOS)).astype(f) # 2 Bildpunkte je alter Karteneinheit (1080 x 756)
W=(LW+2*RX)/K # so breit in alten Einheiten
def bande(oben): # Mitte der Holzbande je Spalte (alte Einheiten)
    hs=cv2.cvtColor(o.astype(np.uint8),cv2.COLOR_RGB2HSV); m=(hs[...,0]>5)&(hs[...,0]<14)&(hs[...,1]>130)&(hs[...,2]>90)&(hs[...,2]<225); y0,y1=(50,190) if oben else (1290,1450); q=m[y0:y1].astype(f); s=q.sum(0); y=(q*np.arange(y0,y1)[:,None]).sum(0)/np.maximum(s,1); x=np.arange(2160); g=(s>18)&(x>560)&(x<1600); return np.poly1d(np.polyfit(x[g]/2,y[g]/2,4))
def spalten(L,R): # Folge von Spalten: linke Ecke bis R, gespiegelt zurück bis L, wieder vor … und am Ende die linke Ecke gespiegelt als rechte
    n=max(0,round((W-2*R)/(2*(R-L)))); k=np.concatenate([np.arange(0,R,.5)]+[x for _ in range(n) for x in (np.arange(R,L,-.5),np.arange(L,R,.5))]+[np.arange(R,0,-.5)]); print('Wiederholungen',n,'Dehnung',round(W/(len(k)/2),3)); return np.interp(np.linspace(0,len(k)-1,round((LW+2*RX)*Z)),np.arange(len(k)),k).astype(f)
def halb(oben,L,R):
    c=bande(oben); k=spalten(L,R); y0=c(L); H=round(HH*Z); ys=np.arange(H)/Z; yq=(ys/K if oben else 756-(HH-ys)/K); X=np.repeat(k[None],H,0); vers=np.where(k>=L,c(np.maximum(k,L))-y0,0)*np.clip((k-L)/60,0,1)+np.where(k>=L,0,0)
    weg=np.clip(1-abs(yq-y0)/150,0,1)[:,None]; Y=yq[:,None]+vers[None]*weg; return cv2.remap(o,X*2,(Y*2).astype(f),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
O,U=halb(True,300,700),halb(False,300,700)
H,Wp=O.shape[:2]; t=np.clip((np.arange(H)/Z-200)/70,0,1)[:,None,None]; A=O*(1-t)+U*t
# Sand: innen weich verteilen, damit sich keine Flecken wiederholen
hs=cv2.cvtColor(A.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2HSV); s=((hs[...,2]>205)&(hs[...,1]<135)).astype(np.uint8); s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((9,9))); n,l,st,_=cv2.connectedComponentsWithStats(s); s=(l==1+st[1:,4].argmax()).astype(np.uint8); s=cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((15,15))); w=cv2.erode(s,np.ones((13,13))).astype(f)
kl=lambda b:cv2.resize(b,None,fx=.2,fy=.2,interpolation=cv2.INTER_AREA); g=cv2.GaussianBlur(kl(A*w[...,None]),(0,0),sigmaX=60,sigmaY=5)/np.maximum(cv2.GaussianBlur(kl(w),(0,0),sigmaX=60,sigmaY=5),1e-3)[...,None]; g=cv2.resize(g,(Wp,H),interpolation=cv2.INTER_CUBIC); w=cv2.GaussianBlur(cv2.erode(s,np.ones((31,31))).astype(f),(0,0),9)[...,None]
rng=np.random.default_rng(2); korn=cv2.GaussianBlur(rng.normal(0,1,(H,Wp)).astype(f),(0,0),1.3)*3.2; 
for r in (160,310): korn*=np.clip(np.abs(np.arange(H)/Z-r)/14-.4,0,1)[:,None] # dort wird auf hohen Fenstern gedehnt: glatt, sonst gibt es Streifen
A=A*(1-w)+(g+korn[...,None])*w
# Tor zum Königshof links in der Mitte: das alte Tor rechts, gespiegelt und kleiner
tor=o[500:996,1836:2160][:,::-1]; h_=136; b_=round(h_*324/496); tor=cv2.resize(tor,(round(b_*Z),round(h_*Z)),interpolation=cv2.INTER_AREA)
v=lambda n,r:np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/r,0,1); m=v(tor.shape[0],14)[:,None]*v(tor.shape[1],16)[None]; X0=round(14*Z); Y0=round((HH/2-h_/2)*Z)
A[Y0:Y0+tor.shape[0],X0:X0+tor.shape[1]]=A[Y0:Y0+tor.shape[0],X0:X0+tor.shape[1]]*(1-m[...,None])+tor*m[...,None]
im=Image.fromarray(A.clip(0,255).astype(np.uint8)); im.save(D+'/bilder/arena-breit.webp',quality=84,method=6); print(im.size,os.path.getsize(D+'/bilder/arena-breit.webp')); im.save('/tmp/ab.png')
