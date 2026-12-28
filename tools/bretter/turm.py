# Mattturm von oben (28.12.2026) -> bilder/brett-turm.webp (Wendeltreppe mit vier Laternen), bilder/brett-dielen.webp (alte Dielen, liegt durchsichtig über den Feldern),
# bilder/turm-insel.webp (Hintergrund aus Scenario). Maße: Turm außen W, Treppe T breit, Laternen ragen U über; js/turmkarte.js rechnet mit denselben Werten.
import cv2, numpy as np
rng=np.random.default_rng(5); W,T,U,ST=1200,82,34,8; N=W+2*U; Z=2; M=N*Z
def P(p): return np.round(np.array(p)*Z*16).astype(np.int32)
def poly(A,p,f): cv2.fillPoly(A,[P(p)],tuple(float(x) for x in f),cv2.LINE_AA,4)
def netz(h,w,n):   # leicht facettierter Stein
    p=np.stack([rng.uniform(0,w,n),rng.uniform(0,h,n)],1); y,x=np.mgrid[0:h,0:w].astype(np.float32); b=np.full((h,w),1e9,np.float32); k=np.zeros((h,w),np.float32); v=rng.uniform(-1,1,n)
    for i in range(n): d=(x-p[i,0])**2+(y-p[i,1])**2; m=d<b; b[m]=d[m]; k[m]=v[i]
    return k
A=np.zeros((M,M,4),np.float32); o=U; L=(W-2*T)/ST; col=lambda t:(np.array([196,180,176])*(1-t)+np.array([104,82,72])*t)   # BGR: oben helles Grau, unten Nachtblau
def seite(s,a,b,x0,x1):  # Rechteck entlang der Seite s (im Uhrzeigersinn): a..b in Laufrichtung, x0..x1 von innen nach außen
    i,A0=o+T,o+W-T
    return {0:[(A0+x0,i+a),(A0+x0,i+b),(A0+x1,i+b),(A0+x1,i+a)],1:[(A0-a,A0+x0),(A0-b,A0+x0),(A0-b,A0+x1),(A0-a,A0+x1)],2:[(i-x0,A0-a),(i-x0,A0-b),(i-x1,A0-b),(i-x1,A0-a)],3:[(i+a,i-x0),(i+b,i-x0),(i+b,i-x1),(i+a,i-x1)]}[s]
ecke=[(o+W-T,o),(o+W-T,o+W-T),(o,o+W-T),(o,o)]; ges=4*ST+3
def absatz(k,t):
    x,y=ecke[k]; c=col(t); poly(A,[(x,y),(x+T,y),(x+T,y+T),(x,y+T)],[*c,1])
n=0
for s in range(4):
    if s: absatz(s,n/ges); n+=1
    for i in range(ST):
        c=col(n/ges)*rng.uniform(.96,1.04); a=i*L; poly(A,seite(s,a,a+L,0,T),[*c,1])
        poly(A,seite(s,a,a+13,0,T),[*(c*.62),1]); poly(A,seite(s,a+13,a+22,0,T),[*(c*.84),1])      # Schatten der höheren Stufe
        poly(A,seite(s,a+L-9,a+L,0,T),[*np.minimum(c*1.2,250),1]); poly(A,seite(s,a+L-2.5,a+L,0,T),[*(c*.45),1])  # helle Kante
        q=rng.uniform(.35,.65)*T; poly(A,seite(s,a+13,a+L-9,q,q+2),[*(c*.8),1]); poly(A,seite(s,a+13,a+L-9,T-9,T),[*(c*.78),1]); n+=1
F=cv2.resize(netz(N//2,N//2,900),(M,M),interpolation=cv2.INTER_LINEAR); A[...,:3]*=(1+.055*F)[...,None]
# Schatten des Turms auf der Treppe: je tiefer die Stufe, desto breiter
S=np.zeros((M,M),np.float32)
for s in range(4):
    t0,t1=s/4,(s+1)/4; b0,b1=6+50*t0,6+50*t1; cv2.fillPoly(S,[P([seite(s,-b0 if s else 0,0,0,b0)[0],seite(s,W-2*T+b1,0,0,b1)[0],seite(s,W-2*T+b1,0,0,b1)[3],seite(s,-b0 if s else 0,0,0,b0)[3]])],.5,cv2.LINE_AA,4)
S=cv2.GaussianBlur(S,(0,0),7*Z); A[...,:3]*=1-S[...,None]
# Ende: Die letzten Stufen laufen unter den obersten Absatz ins Dunkle
D=np.zeros((M,M),np.float32); x1=int((o+W-T)*Z); x0=int(x1-2.3*L*Z); D[int(o*Z):int((o+T)*Z),x0:x1]=np.linspace(0,1,x1-x0)[None,:]**1.3; A[...,:3]=A[...,:3]*(1-.93*D[...,None])+np.float32([30,18,14])*.93*D[...,None]
absatz(0,-.06); x,y=ecke[0]
for a in (0,1): c=col(0); poly(A,[(x,y),(x+7,y),(x+7,y+T),(x,y+T)],[*(c*1.22),1]); poly(A,[(x+7,y+T-9),(x+T,y+T-9),(x+T,y+T),(x+7,y+T)],[*(c*1.18),1])
R=cv2.resize(A,(N,N),interpolation=cv2.INTER_AREA)
i0,i1=o+T,o+W-T; R[i0:i1,i0:i1]=0
B=13   # Mauerkante oben um die Dielen
kr=np.zeros((N,N),np.float32); kr[i0-B:i1+B,i0-B:i1+B]=1; kr[i0:i1,i0:i1]=0
for s in range(4):
    for i in range(16):
        l=(W-2*T+2*B)/16; a=-B+i*l; c=np.array([206,190,184])*rng.uniform(.86,1.04); p=np.array(seite(s,a+1.2,a+l-1.2,-0,B)); q=np.zeros((N,N),np.uint8); cv2.fillPoly(q,[np.round(p*16).astype(np.int32)],255,cv2.LINE_AA,4); m=(q/255.)[...,None]*1.; R[...,:3]=R[...,:3]*(1-m)+c*m; R[...,3:]=np.maximum(R[...,3:],m)
rd=np.zeros((N,N),np.uint8); cv2.rectangle(rd,(i0-B,i0-B),(i1+B-1,i1+B-1),255,2); R[...,:3]*=(1-.6*(rd/255.)*(R[...,3]>0))[...,None]
cv2.rectangle(rd,(0,0),(N,N),0,-1); cv2.rectangle(rd,(o,o),(o+W-1,o+W-1),255,3); R[...,:3]*=(1-.55*rd/255.)[...,None]
# Laternen (aus): dunkler Metallrahmen, mattes Glas. An: Leuchten kommt als eigene Ebene aus CSS
def laterne(x,y):
    r=46; g=(2*r)*4; q=np.zeros((g,g,4),np.float32); c=g/2; k=g/2/r
    ngon=lambda rr,n=8,d=np.pi/8:[(c+rr*k*np.cos(d+j*2*np.pi/n),c+rr*k*np.sin(d+j*2*np.pi/n)) for j in range(n)]
    f=lambda p,cc:cv2.fillPoly(q,[np.round(np.array(p)).astype(np.int32)],cc,cv2.LINE_AA)
    a=ngon(43); b=ngon(33)
    for j in range(8): h=.75+.35*np.cos((j+.5)*np.pi/4+np.pi*.75+np.pi/8); f([a[j],a[(j+1)%8],b[(j+1)%8],b[j]],(62*h,48*h,46*h,1))
    gl=ngon(33)
    for j in range(8): h=.82+.25*np.cos((j+.5)*np.pi/4+np.pi*.75+np.pi/8); f([gl[j],gl[(j+1)%8],(c,c)],(78*h,120*h,158*h,1))
    for j in range(0,8,2): cv2.line(q,tuple(int(v) for v in gl[j]),(int(c),int(c)),(52,40,38,1),14,cv2.LINE_AA)
    f(ngon(11),(70,54,50,1)); f(ngon(6),(140,118,110,1))
    q=cv2.resize(q,(2*r,2*r),interpolation=cv2.INTER_AREA); X,Y=x-r,y-r; al=q[...,3:]; a0,b0=max(0,X),max(0,Y); a1,b1=min(N,X+2*r),min(N,Y+2*r); q=q[b0-Y:b1-Y,a0-X:a1-X]; al=q[...,3:]; V=R[b0:b1,a0:a1]; V[...,:3]=V[...,:3]*(1-al)+q[...,:3]; V[...,3:]=np.maximum(V[...,3:],al)
E=[(o+W-13,o+13),(o+W-13,o+W-13),(o+13,o+W-13),(o+13,o+13)]; sh=np.zeros((N,N),np.float32)
for x,y in E: cv2.circle(sh,(x+4,y+8),46,1,-1)
R[...,:3]*=1-.45*cv2.GaussianBlur(sh,(0,0),6)[...,None]
for x,y in E: laterne(x,y)
cv2.imwrite('bilder/brett-turm.webp',np.dstack([R[...,:3],R[...,3]*255]).clip(0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
# Dielen: 16 Bretter quer, versetzte Stöße, Maserung, Nägel, Astlöcher; nur Schatten und Lichter mit Deckkraft
G=1040; K=2; H=G*K; d=np.zeros((H,H),np.float32); h=np.zeros((H,H),np.float32); b=H//16
def lin(Q,p,w,v): t=np.zeros((H,H),np.uint8); cv2.polylines(t,[np.round(np.array(p)*16).astype(np.int32)],False,255,w,cv2.LINE_AA,4); np.maximum(Q,t/255.*v,out=Q)
ton=np.zeros((H,H),np.float32)
for r in range(16):
    y=r*b; st=[0,*sorted(rng.uniform(.12,.88,1)*H if r%3 else rng.uniform([.1,.6],[.4,.9])*H),H]
    for j in range(len(st)-1):
        x0,x1=int(st[j]),int(st[j+1]); ton[y:y+b,x0:x1]=rng.uniform(-.10,.09)
        for g in range(5):
            yy=y+b*(.16+.17*g)+rng.uniform(-5,5); xs=np.linspace(x0+8,x1-8,40); ph=rng.uniform(0,6); f=rng.uniform(.004,.011); a=rng.uniform(1.5,5); i=slice(*sorted(rng.integers(0,40,2)+np.array([0,1]))) if g%2 else slice(None); pt=np.stack([xs,yy+a*np.sin(xs*f+ph)],1)[i]
            if len(pt)>2: lin(d,pt,2,rng.uniform(.10,.24))
        if rng.random()<.5:
            ax,ay=rng.uniform(x0+60,x1-60) if x1-x0>140 else (x0+x1)/2,y+b*.5
            for q,v in ((15,.16),(9,.28),(4,.5)): t=np.zeros((H,H),np.uint8); cv2.ellipse(t,(int(ax),int(ay)),(int(q*1.7),q),0,0,360,255,2 if q>4 else -1,cv2.LINE_AA); d=np.maximum(d,t/255.*v)
        for nx in (x0+16,x1-16):
            for ny in (y+b*.25,y+b*.75): cv2.circle(d,(int(nx),int(ny)),5,.5,-1,cv2.LINE_AA); cv2.circle(h,(int(nx)-1,int(ny)-2),2,.5,-1,cv2.LINE_AA)
        if j: lin(d,[(x0,y),(x0,y+b)],5,.62); lin(h,[(x0+4,y),(x0+4,y+b)],2,.35)
    lin(d,[(0,y),(H,y)],6,.62); lin(h,[(0,y+5),(H,y+5)],2,.38)
d=np.maximum(d,np.maximum(-ton,0)); h=np.maximum(h,np.maximum(ton,0)*(d<.05)); al=np.maximum(d,h); far=np.where((h>d)[...,None],np.float32([206,232,250]),np.float32([22,34,52]))
O=cv2.resize(np.dstack([far*al[...,None],al]).astype(np.float32),(G,G),interpolation=cv2.INTER_AREA); O=np.dstack([O[...,:3]/np.maximum(O[...,3:],1e-3),O[...,3]*255]).clip(0,255).round().astype(np.uint8); cv2.imwrite('bilder/brett-dielen.webp',O,[cv2.IMWRITE_WEBP_QUALITY,80])
# Insel: Ränder laufen in ein festes Nachtblau aus
I=cv2.imread('docs/bilder/figuren/bretter/turm-insel.jpg').astype(np.float32); s=I.shape[0]; y,x=np.mgrid[0:s,0:s]; r=np.maximum(abs(x-s/2),abs(y-s/2))/(s/2); f=np.clip((r-.80)/.19,0,1)[...,None]; f=f*f*(3-2*f); see=np.median(np.concatenate([I[:20].reshape(-1,3),I[-20:].reshape(-1,3)]),0); print('See #%02X%02X%02X'%tuple(int(v) for v in see[::-1])); cv2.imwrite('bilder/turm-insel.webp',(I*(1-f)+see*f).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
