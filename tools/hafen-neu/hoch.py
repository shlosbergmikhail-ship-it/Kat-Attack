# Hohe Hafenkarte für Handy und Tablet hochkant (Johannes 27.12.): Wasser, Ufer, Stege und Trittsteine als ein Bild. Alles aus vorhandenen Starter-Bildern, keine neuen Credits.
# Wer in js/katzendorf.js die Maße von HAFEN_LANG ändert, muss dieses Bild neu bauen. Das Bild ist oben und unten je randY (120) höher als die Karte. Einheiten: Kartenpunkte, Z = Bildpunkte je Kartenpunkt, X0 = Rand links vom 600 breiten Kern
# Seit 27.12. drei Reihen statt fünf (Mike: neun Boote). Aufruf: python3 tools/hafen-neu/hoch.py
import os,cv2,numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
Z=2; X0=260; BW,HH=1120,1070; R=[210,380,558]; KAI=830; LI,RE=26,574
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','bilder',''); W,H=BW*Z,HH*Z
o=np.array(Image.open(B+'hafen-bucht.webp').convert('RGB')); f=np.float32
# --- Wasser: ruhige Fläche der bisherigen Karte, zweimal übereinander mit weichem Übergang
L=1600; n=H-L; q=cv2.resize(o[330:1512,0:1160],(W,L),interpolation=cv2.INTER_CUBIC).astype(f); u=q[:,::-1][L-n-300:]; w=np.zeros((H,W,3),f); w[:L]=q; t=np.linspace(0,1,300)[:,None,None]
w[L-300:L]=w[L-300:L]*(1-t)+u[:300]*t; w[L:]=u[300:]
# --- Ufer
ys=np.arange(H); S=PchipInterpolator(np.array([-20,92,152,202,242,350,430,500,562,628,700,775,900,1040]),np.array([400,432,478,540,604,634,626,592,562,566,612,640,646,632]))(ys/Z)+4*np.sin(ys/Z/23.)
xx=np.arange(W)[None,:]; d=(xx/Z-X0)-S[:,None]          # Abstand vom Ufer in Kartenpunkten (rechts positiv)
g=np.array([1.5*np.sin(y/Z/5.)+3*np.sin(y/Z/17.+1) for y in ys]); G=d-46-g[:,None]-8*np.sin(ys/Z/60.)[:,None]
def misch(farbe,m): 
    global w; w=w*(1-m[...,None])+np.array(farbe,f)*m[...,None]
stu=lambda v,b=.5: np.clip(v/b+.5,0,1).astype(f)
misch((150,205,240),stu(d+9)*(.55)); misch((122,190,232),stu(d+5)*.6)
misch((178,132,92),stu(d+1.6)); misch((243,210,166),stu(d)); misch((236,197,150),stu(d-3)*stu(14-d,6)*.55)
misch((92,122,58),stu(G+1.4)); misch((166,196,112),stu(G)); misch((150,182,98),stu(G-60,40)*.5)
rng=np.random.default_rng(4); w=np.ascontiguousarray(w)
def strich(p,c,b): cv2.polylines(w,[np.round(np.array(p)*Z*16).astype(np.int32)],False,c,b,cv2.LINE_AA,4)
for y in list(range(40,HH,58)):  # helle Wellenstriche am Ufer
    a=np.arange(y,min(y+26+rng.integers(0,20),HH-1),3); v=11+rng.integers(0,12); strich([(X0+S[int(k*Z)]-v-3*np.sin((k-y)/9),k) for k in a],(170,214,245),3)
for _ in range(90):  # Grasbüschel
    y=rng.uniform(8,HH-10); x=S[int(y*Z)]+64+rng.uniform(0,300)
    if x<BW-X0-6: [strich([(X0+x+k*3,y),(X0+x+k*4.2,y-6-(k==0)*2)],(96,128,60),2) for k in (-1,0,1)]
for _ in range(24): y=rng.uniform(10,HH-10); x=S[int(y*Z)]+rng.uniform(16,34); cv2.ellipse(w,(int((X0+x)*Z),int(y*Z)),(6,4),0,0,360,(214,170,124),2,cv2.LINE_AA)
# --- Leuchtturm, Häuser, Kisten: aus der breiten Karte ausschneiden (Boden rundherum wegfluten)
def ding(x0,y0,x1,y1):
    p=o[y0:y1,x0:x1].copy(); h,b=p.shape[:2]; hs=cv2.cvtColor(p,cv2.COLOR_RGB2HSV).astype(int); boden=((hs[...,0]>26)&(hs[...,0]<50)&(hs[...,1]<150)&(hs[...,2]>120)|(hs[...,0]>=9)&(hs[...,0]<26)&(hs[...,1]<122)&(hs[...,2]>150)|(hs[...,0]>90)&(hs[...,0]<120)&(hs[...,1]>60)&(hs[...,2]>120)).astype(np.uint8)
    boden=cv2.morphologyEx(boden,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(boden,connectivity=4); rand=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1] if x1<2160 else l[0]]))-{0}
    m=1-np.isin(l,list(rand)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(m); m=np.isin(l,[i for i in range(1,n) if s[i,4]>5000 and min(s[i,2],s[i,3])>30]).astype(f)
    m[:6]=0; m[-6:]=0; m[:,:6]=0  # keine Schnittkanten
    if x1<2160: m[:,-6:]=0
    return p.astype(f),cv2.GaussianBlur(m,(0,0),.9)
def setz(D,x,y,k):  # x,y = linke obere Ecke im Kern, k = Größe
    p,m=D; h,b=p.shape[:2]; p,m=[cv2.resize(v,(round(b*k),round(h*k)),interpolation=cv2.INTER_AREA) for v in (p,m)]; X,Y=round((X0+x)*Z),round(y*Z); h=min(m.shape[0],H-Y); b=min(m.shape[1],W-X); p,m=p[:h,:b],m[:h,:b]
    sch=np.zeros_like(m); sch[8:,7:]=m[:-8,:-7]; sch=cv2.GaussianBlur(sch,(0,0),4)*.25; z=w[Y:Y+h,X:X+b]; z[:]=z*(1-sch[...,None]); z[:]=z*(1-m[...,None])+p*m[...,None]
setz(ding(1850,24,2035,362),522,54,.80); setz(ding(1725,370,2160,815),642.5,300,1); setz(ding(1895,815,2160,1215),727.5,590,1)
# --- Stege: gleiche Streifen wie in steg.py
st=np.array(Image.open(B+'hafen-steg.webp').convert('RGBA')).astype(f); y0=(214-64-24)*2; S0=st[y0:y0+118,60:1600].copy(); al=np.clip((S0[...,3]-150)/90,0,1); S0[...,3]=al*255; S0[...,:3]*=al[...,None]; DH=96; O=np.zeros((H,W,4),f)
def lang(n,start=0):
    t=[]; j=0
    while sum(x.shape[1] for x in t)<n+start: t.append(S0 if j%2==0 else S0[:,::-1]); j+=1
    return np.concatenate(t,1)[:,start:start+n].copy()
def leg(Q,x,y): x,y=int((x+X0)*Z),int(y*Z); hh,ww=Q.shape[:2]; z=O[y:y+hh,x:x+ww]; z[:]=Q+z*(1-Q[...,3:]/255)
def waag(x0,x1,y,start=0,l=True,r=True):
    Q=lang((x1-x0)*Z,start)
    for an,xa in ((l,0),(r,Q.shape[1]-9)):
        if an: Q[2:DH-4,xa:xa+9]=(58,30,18,255); Q[5:DH-7,xa+3:xa+6]=(176,112,62,255)
    leg(Q,x0,y-24)
def senk(x,y0,y1,start=300): leg(np.rot90(lang((y1-y0)*Z,start)[:DH]).copy(),x-24,y0)
for i,y in enumerate(R): waag(LI-24,RE+24 if i<2 else 470,y,(0,210,420)[i])
senk(LI,R[2]+24,KAI-22,560)
O=O[:H]; # --- Hängebrücken wie auf der breiten Karte (Mike 27.12.: „Die Boote sind wieder gefangen“): Zeichenfunktionen aus breit.py, darunter fährt je ein leeres Boot hinaus
q=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'breit.py')).read(); RX,RY=X0,0; exec(q[q.index("rng=np.random.default_rng(8)"):q.index("A=O[...,3]/255; sch=")])
LEER=np.array(Image.open(B+'../docs/bilder/figuren/hafen-boot-leer.png').convert('RGBA')).astype(f); LEER[...,:3]*=LEER[...,3:]/255
def leer(x,y,br=112,um=False):
    global w
    k=br*Z/LEER.shape[1]; t=cv2.resize(LEER,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); t=t[:,::-1] if um else t; X,Y=round((X0+x)*Z),round(y*Z); v=w[Y:Y+t.shape[0],X:X+t.shape[1]]; v[:]=v*(1-t[...,3:]/255)+t[...,:3]; w=np.ascontiguousarray(w)
    for a,b_,n in ((12,.24*br,30),(.45*br,.27*br,28),(.72*br,.2*br,22)): cv2.polylines(w,[PF([(x+a+e,y+b_+1.6*np.sin(e/5.)) for e in range(0,n+1,2)])],False,(196,228,248),3,cv2.LINE_AA,4)
A=O[...,3]/255; sch=cv2.GaussianBlur(np.roll(np.roll(A,14,0),6,1),(0,0),7)*.42
leer(538,304); leer(-52,478,um=True); w=w*(1-sch[...,None])+np.array((18,70,118),f)*sch[...,None]; w=w*(1-A[...,None])+O[...,:3]
w=np.ascontiguousarray(w.clip(0,255).astype(np.uint8)); bruecke_senk(570,R[0]+29,R[1]-27); bruecke_senk(30,R[1]+29,R[2]-27); bruecke_waag(468,592,R[2]); w=np.ascontiguousarray(w.astype(f))
# --- Trittsteine vom Kai zur Insel
T=np.array(Image.open(B+'hafen-trittsteine.webp').convert('RGBA')); n,l,s,_=cv2.connectedComponentsWithStats((T[...,3]>60).astype(np.uint8)); st=sorted([i for i in range(1,n) if s[i,4]>2000],key=lambda i:s[i,0]); print('Steine',len(st))
for i,(x,y) in zip(st,((500,664),(516,700),(500,736))):
    a,b,c,e,_=s[i]; t=T[b:b+e,a:a+c].astype(f); t=cv2.resize(t,(38*Z,round(38*Z*e/c)),interpolation=cv2.INTER_AREA); m=t[...,3:]/255; Y,X=y*Z-t.shape[0]//2,(X0+x)*Z-t.shape[1]//2; v=w[Y:Y+t.shape[0],X:X+t.shape[1]]; v[:]=v*(1-m)+t[...,:3]*m
im=Image.fromarray(w.clip(0,255).astype(np.uint8)); im.resize((round(BW*1.8),round(HH*1.8)),Image.LANCZOS).save(B+'hafen-hoch.webp',quality=84,method=6); im.resize((BW,HH)).save('/tmp/hh.png')
