# Gemalter Steg für die Hafenkarte (Scenario asset_zcZGP5…): Stück entzerren, Reihen und Verbindungen zusammensetzen
import cv2,numpy as np,sys
from PIL import Image
sys.path.insert(0,'/home/claude/ka/kick'); import cut
BR=48; Z=2; W,H=1080*Z,756*Z; R=[214-64,372-64,526-64]; LI,RE,KAI=34,848,668
im=cut.frei('/home/claude/ka/hneu/g2wMXLM1.png',False); a=np.array(im).astype(np.float32); r,g,b=[a[...,k] for k in range(3)]; a[(np.minimum(r,b)>g+10),3]=0
h,w=a.shape[:2]; vz=((a[...,3]>120).mean(1)<.5); vz=int(np.where(vz[h//2:])[0][0]+h//2); print('h',h,'Deck bis',vz); h,w=a.shape[:2]; al=a[...,3]>120
def kante(y): x=np.where(al[int(y)])[0]; return x.min(),x.max()
# Bretterfläche (Trapez) auf ein Rechteck ziehen; Balken oben und unten kommen gerade mit
oben,unten=22,vz-22; (l0,r0),(l1,r1)=kante(oben+14),kante(unten-14); print('Kanten',l0,r0,l1,r1,h)
T=lambda y:( l0+(l1-l0)*(y-oben)/(unten-oben), r0+(r1-r0)*(y-oben)/(unten-oben))
p0,p1=T(0),T(h); L=1360; M=cv2.getPerspectiveTransform(np.float32([[p0[0]+42,0],[p0[1]-42,0],[p1[1]-42,h],[p1[0]+42,h]]),np.float32([[0,0],[L,0],[L,h],[0,h]]))
pm=a.copy(); pm[...,:3]*=pm[...,3:]/255; s=cv2.warpPerspective(pm,M,(L,h),flags=cv2.INTER_CUBIC).clip(0,255)
k=(BR*Z)/ float(vz); S=cv2.resize(s,(round(L*k),round(h*k)),interpolation=cv2.INTER_AREA); sh,sw=S.shape[:2]; print('Streifen',S.shape)
deckh=BR*Z   # Höhe ohne Pfähle
def lang(n,start=0):  # Streifen beliebiger Länge, jedes zweite Stück gespiegelt
    t=[]; j=0
    while sum(x.shape[1] for x in t)<n+start: t.append(S if j%2==0 else S[:,::-1]); j+=1
    return np.concatenate(t,1)[:,start:start+n]
O=np.zeros((H+80,W,4),np.float32)
def leg(Q,x,y):
    x,y=int(x),int(y); hh,ww=Q.shape[:2]; X0,Y0=max(0,x),max(0,y); X1,Y1=min(W,x+ww),min(O.shape[0],y+hh); q=Q[Y0-y:Y1-y,X0-x:X1-x]; o=O[Y0:Y1,X0:X1]; o[:]=q+o*(1-q[...,3:]/255)
def ende(Q,links=True,rechts=True):  # Abschlussbrett an offenen Enden
    Q=Q.copy(); f=(58,30,18); 
    for an,xa in ((links,0),(rechts,Q.shape[1]-9)):
        if an: Q[2:deckh-4,xa:xa+9]=(*f,255); Q[5:deckh-7,xa+3:xa+6]=(176,112,62,255)
    return Q
def waag(x0,x1,y,st=0,**e): leg(ende(lang((x1-x0)*Z,st),**e),x0*Z,(y-BR/2)*Z)
def senk(x,y0,y1,st=300):
    q=lang((y1-y0)*Z,st)[:deckh].copy(); q=np.rot90(q).copy(); leg(q,(x-BR/2)*Z,y0*Z)
B2=BR//2
waag(LI-B2,RE+B2,R[0],rechts=True); senk(RE,R[0]+B2,R[1]-B2+3); waag(LI-B2,RE+B2,R[1],210); senk(LI,R[1]+B2,R[2]-B2+3,120); waag(LI-B2,975,R[2],420,links=True,rechts=False); senk(LI,R[2]+B2,KAI-22,560)
# Kai für Flosses Schiff: breiter Steg, darauf Kran, Kisten, Laterne und Poller (Scenario asset_awTXR6…)
O=O[:H]; A=O[...,3]/255
# Schatten und helle Wasserringe
sch=cv2.GaussianBlur(np.roll(np.roll(A,14,0),6,1),(0,0),7)*.42; rand=cv2.GaussianBlur(cv2.dilate((A>.5).astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),2.2)*.0
F=np.zeros_like(O); F[...,3]=sch*255; F[...,0]=18*sch; F[...,1]=70*sch; F[...,2]=118*sch
F=O+F*(1-A[...,None]); al=F[...,3:]; o=np.where(al>0,F[...,:3]/np.maximum(al,1)*255,0); out=np.dstack([o,al]).clip(0,255).astype(np.uint8)
Image.fromarray(out).save('/home/claude/kat-arena/bilder/hafen-steg.webp',quality=88,method=6)
B=Image.open('/home/claude/kat-arena/bilder/hafen-bucht.webp').convert('RGBA').resize((W,H)); B.alpha_composite(Image.fromarray(out)); B.convert('RGB').resize((1440,1008)).save('/home/claude/ka/kick/z.png')

# Kai als eigenes Bild: liegt auf der Karte vor Flosses Schiff
O=np.zeros((H+80,W,4),np.float32)
kb=60; q=lang(400*Z,150); f=kb*Z/deckh; q=cv2.resize(q[:],(400*Z,round(sh*f)),interpolation=cv2.INTER_AREA); dk=deckh; deckh=kb*Z; q=ende(q); deckh=dk; leg(q,6*Z,(KAI-kb//2)*Z)
sys.path.insert(0,'/home/claude/ka/hneu'); import teile
KA=cut.frei('/home/claude/ka/hneu/fq8CVgfX.png',False)
def teil(P,hoehe,x,unten,um=False):
    t=np.array(teile.teil(KA,P)).astype(np.float32); t[...,:3]*=t[...,3:]/255
    k=hoehe*Z/t.shape[0]; t=cv2.resize(t,(round(t.shape[1]*k),round(hoehe*Z)),interpolation=cv2.INTER_AREA)
    t=t[:,::-1] if um else t
    sh=np.zeros((14*Z,t.shape[1]+16,4),np.float32); cv2.ellipse(sh,(sh.shape[1]//2,7*Z),(t.shape[1]//2,5*Z),0,0,360,(20,10,4,95),-1); leg(sh,x*Z-8,(unten-9)*Z); leg(t,x*Z,unten*Z-t.shape[0])
teil(1,62,60,KAI-6); teil(0,104,254,KAI+6,True); teil(2,60,330,KAI+8); teil(3,30,198,KAI+22)
O=O[:H]; A=O[...,3]/255
# Schatten und helle Wasserringe
sch=cv2.GaussianBlur(np.roll(np.roll(A,14,0),6,1),(0,0),7)*.42; rand=cv2.GaussianBlur(cv2.dilate((A>.5).astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),2.2)*.0
F=np.zeros_like(O); F[...,3]=sch*255; F[...,0]=18*sch; F[...,1]=70*sch; F[...,2]=118*sch
F=O+F*(1-A[...,None]); al=F[...,3:]; o=np.where(al>0,F[...,:3]/np.maximum(al,1)*255,0); out=np.dstack([o,al]).clip(0,255).astype(np.uint8)
out=out[555*Z:725*Z,0:420*Z]; Image.fromarray(out).save('/home/claude/kat-arena/bilder/hafen-kai.webp',quality=90,method=6)
