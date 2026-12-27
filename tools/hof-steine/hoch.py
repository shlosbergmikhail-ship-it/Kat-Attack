# Hoher Schlosshof für Handy und Tablet hochkant (Johannes 27.12.): Mauern und Pflaster werden stückweise wiederholt statt gestreckt, die Nähte sucht das Skript selbst. Keine neuen Credits.
# Wer in js/katzendorf.js die Maße von HOF_LANG ändert (HH, aus), muss das Bild neu bauen. Schmale Schirme zeigen die linke und die rechte Hälfte zusammengeschoben (halb).
# Seit 27.12. abends kürzer und gespiegelt (Mike: am Handy ohne Scrollen, das Tor links wie auf den breiten Karten). Aufruf: python3 tools/hof-steine/hoch.py 1080 690
import os,sys,cv2,numpy as np
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','bilder/'); HH,AUS=int(sys.argv[1]),int(sys.argv[2]); Z=1.5
o=cv2.resize(cv2.imread(B+'hof-karte.webp'),None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC).astype(np.float32); q=lambda v:round(v*Z)
def naht(oben,unten,mitte): # günstigster waagrechter Schnitt durch den überlappenden Streifen
    k=((oben-unten)**2).sum(2); k=cv2.blur(k,(5,5)); h,w=k.shape; D=k.copy()
    for x in range(1,w):
        p=np.pad(D[:,x-1],1,constant_values=1e12); D[:,x]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    y=np.zeros(w,int); y[-1]=D[:,-1].argmin()
    for x in range(w-2,-1,-1):
        a=max(0,y[x+1]-1); y[x]=a+D[a:y[x+1]+2,x].argmin()
    m=1/(1+np.exp(-(np.arange(h)[:,None]-y[None])/2.)); return (oben*(1-m[...,None])+unten*m[...,None]),D[:,-1].min()/w
U=3; OL=18; q3=lambda v:q(v)//U  # gerechnet wird in Schritten von 3 Bildpunkten (2 Kartenpunkte), OL = Überlappung (36 Kartenpunkte)
def bau(bild,oben,unten,fuellen,mauer,quellen): # oben/unten = feste Blöcke (Zeilen im Bild, Kartenpunkte), dazwischen so viele Stücke, dass genau `fuellen` Kartenpunkte dazukommen
    k=cv2.resize(bild[:,mauer],None,fx=1/U,fy=1/U,interpolation=cv2.INTER_AREA); n=len(k); P=[r for a,b in quellen for r in range(q3(a),q3(b))]; ok=np.zeros(n+1,bool); ok[P]=1
    e0,s1,N=q3(oben),q3(unten),q3(fuellen); eig=(k.reshape(n,-1)); C=np.full((n+1,n+1),1e9)
    for e in range(OL,n+1):
        for t in range(0,n-OL): C[e,t]=((eig[e-OL:e]-eig[t:t+OL])**2).mean() if (ok[min(e-1,n)] or e==e0) and (ok[t] or t==s1) else 1e9
    F=np.full((N+1,n+1),1e12); F[0,e0]=0; V={}  # F[T,e]: T Zeilen neu gefüllt, letztes Stück endet im Bild bei e
    rng=np.random.default_rng(3)
    for T in range(N+1):
        for t in range(n-OL):
            if not ok[t]: continue
            c=F[T]+C[:,t]; e=int(c.argmin()); g=c[e]
            if g>1e8: continue
            for z in range(t+2*OL+4,n+1):
                if not ok[t:z].all(): break
                T2=T+z-t-OL
                if T2>N: break
                v=g+30+rng.random()*25
                if v<F[T2,z]: F[T2,z]=v; V[T2,z]=(T,e,t)
    c=F[N]+C[:,s1]; e=int(c.argmin()); print('Güte',c[e]); kette=[]; T=N
    while (T,e) in V: T0,e2,t=V[T,e]; kette.append((t,e)); T,e=T0,e2
    r=bild[:e0*U]
    for t,z in kette[::-1]+[(s1,None)]:
        st=bild[t*U:None if z is None else z*U]; m,_=naht(r[-OL*U:],st[:OL*U],None); r=np.concatenate([r[:-OL*U],m,st[OL*U:]])
    print(len(kette),'Stücke',[(round(t*U/Z),round(z*U/Z)) for t,z in kette[::-1]]); return r
W=o.shape[1]; X=q(620); lo,ro=o[:,:q(660)],o[:,W-X:]
# links: oben fest bis 300, unten fest ab 560. Neue Höhe = 300 + gefüllt + (756 - 560) - Überlappung
L=bau(lo,300,560,HH-756+260+36-0,slice(0,q(150)),[(230,600)])
# rechts: das Tor (Mitte 380) kommt auf die Höhe AUS
R1=bau(ro,268,300,AUS-380+300-268+36,slice(X-q(80),X),[(478,606)])
R1=R1[:len(R1)-(len(ro)-q(500))]; ro2=np.concatenate([R1,ro[q(500):]]); v=len(R1)/Z-500  # ab hier zählen die Zeilen um v verschoben
R=bau(ro2,500+v,590+v,HH-756-v+90+36,slice(X-q(125),X),[(478+v,606+v)])
# rechts nur die Mauer aus der Wiederholung; das Pflaster davor ist das linke, gespiegelt und versetzt, damit es sich nicht sichtbar wiederholt
k=X-q(1080-1000); y0,y1=q(262),q(AUS-92); fl=L[:, q(112):q(112)+k][:, ::-1]; v0=q(105); G=q(44)
z=fl[y0+v0:y1+v0].copy(); R=R.copy()
if z.shape[1]<k: raise SystemExit('Pflaster zu schmal')
al=R[:,:k].copy(); z[:G],_=naht(al[y0:y0+G],z[:G],None); z[-G:],_=naht(z[-G:],al[y1-G:y1],None); w=np.clip((k-np.arange(k))/q(9),0,1)[None,:,None]; R[y0:y1,:k]=z*w+al[y0:y1]*(1-w)
# Büsche und Rosen als einzelne Pflanzen an die lange rechte Mauer
bx,by=slice(X-q(1080-930),X-q(1080-1002)),slice(q(170),q(334)); u=ro[by,bx]; hs=cv2.cvtColor(u.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV); m=(((hs[...,0]>30)&(hs[...,0]<90)&(hs[...,1]>75))|(((hs[...,0]<9)|(hs[...,0]>170))&(hs[...,1]>130))).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+st[1:,4].argmax()).astype(np.uint8); m=cv2.dilate(m,np.ones((5,5),np.uint8)); m[:q(3)]=0; m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1)[...,None]
for i,yy in enumerate([450,830,2000,AUS-210]):
    if yy>AUS-180 and i<3: continue
    Y=q(yy); sch=np.roll(np.roll(m,q(7),0),-q(6),1); sch=cv2.GaussianBlur(sch[...,0],(0,0),q(4))[...,None]*.28; a=R[Y:Y+u.shape[0],bx]; a=a*(1-sch); R[Y:Y+u.shape[0],bx]=a*(1-m)+u*m
print(L.shape,R.shape,q(HH)); h=max(len(L),len(R)); auf=lambda b:np.concatenate([b,np.repeat(b[-1:],h-len(b),0)]); O=np.zeros((h,W,3),np.float32); O[:,:X]=auf(L)[:,:X]; t=np.clip((np.arange(W)-q(480))/q(120),0,1)[None,:,None]; F=np.zeros_like(O); F[:,W-X:]=auf(R); O=O*(1-t)+F*t
O=cv2.resize(O.clip(0,255).astype(np.uint8),(q(1080),q(HH)),interpolation=cv2.INTER_AREA); O=O[:,::-1]; cv2.imwrite(B+'hof-hoch.webp',O,[cv2.IMWRITE_WEBP_QUALITY,84])
cv2.imwrite('/tmp/hh.png',cv2.resize(O,None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA))
