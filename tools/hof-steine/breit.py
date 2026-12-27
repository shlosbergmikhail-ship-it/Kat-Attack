# Breiter Schlosshof für Laptop und Tablet quer (Mike 27.12.): Türme, Banner, Hecken und Mauern werden gespiegelt wiederholt, in der Mitte bleibt das Burgtor. Alles aus dem vorhandenen Bild, keine Credits.
# Aufruf: python3 tools/hof-steine/breit.py   Wer in js/katzendorf.js die Maße von HOF_BREIT ändert (LW, HH, rand, scheiben), muss das Bild neu bauen
import os, cv2, numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); LW,HH,RX=1800,540,20; SCHEIBEN=200,340; K=HH/756; Z=1.35; f=np.float32
o=np.array(Image.open(D+'/docs/bilder/figuren/hof-karte.jpg').convert('RGB').resize((2160,1512),Image.LANCZOS)).astype(f); W=(LW+2*RX)/K; Wp,H=round((LW+2*RX)*Z),round(HH*Z)
def spalten(st): # Stationen in alten Einheiten bis zur Mitte, danach gespiegelt
    k=np.concatenate([np.arange(a,b,.5 if b>a else -.5) for a,b in zip(st,st[1:])]); k=np.concatenate([k,k[::-1]]); print('Dehnung',round(W/(len(k)/2),3)); return np.interp(np.linspace(0,len(k)-1,Wp),np.arange(len(k)),k).astype(f)
def halb(st): k=spalten(st); return cv2.remap(o,np.repeat(k[None]*2,H,0),np.repeat((np.arange(H)/Z/K*2).astype(f)[:,None],Wp,1),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
O=halb([0,425,216,425,216,545]); U=halb([0,430,222,430,222,540])
t=np.clip((np.arange(H)/Z-316)/60,0,1)[:,None,None]; A=O*(1-t)+U*t
# Pflaster: die gespiegelten Fugen in der Mitte werden weicher, damit man die Wiederholung nicht sieht
x=np.arange(Wp)/Z; y=np.arange(H)/Z; m=(np.clip((x-150)/90,0,1)*np.clip((LW+2*RX-150-x)/90,0,1))[None]*(np.clip((y-135)/30,0,1)*np.clip((456-y)/30,0,1))[:,None]
kl=cv2.resize(A,None,fx=.2,fy=.2,interpolation=cv2.INTER_AREA); g=cv2.resize(cv2.GaussianBlur(kl,(0,0),sigmaX=45,sigmaY=9),(Wp,H),interpolation=cv2.INTER_CUBIC); ruhe=np.zeros((H,1,1),f)
for r in SCHEIBEN: ruhe=np.maximum(ruhe,np.clip(1.6-np.abs(np.arange(H)/Z-r)/14,0,1)[:,None,None]) # dort wird auf hohen Fenstern gedehnt: glatt, sonst gibt es Streifen
fein=A-cv2.GaussianBlur(A,(0,0),14); A=A*(1-m[...,None])+(g+fein*(.55*(1-ruhe)))*m[...,None]
# Tor zum Mattturm links in der Mitte: das alte Tor rechts, gespiegelt
y0,y1,x0=640,936,1930; tor=o[y0:y1,x0:][:,::-1]; tor=cv2.resize(tor,None,fx=K*Z/2,fy=K*Z/2,interpolation=cv2.INTER_AREA); h,b=tor.shape[:2]; v=lambda n,r:np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/r,0,1); m=v(h,8)[:,None]*np.clip((b-1-np.arange(b))/10,0,1)[None]; Y=round(HH/2*Z-h/2)
A[Y:Y+h,:b]=A[Y:Y+h,:b]*(1-m[...,None])+tor*m[...,None]
im=Image.fromarray(A.clip(0,255).astype(np.uint8)); p=D+'/bilder/hof-breit.webp'; im.save(p,quality=84,method=6); print(im.size,os.path.getsize(p)); im.save('/tmp/hb1.png')
