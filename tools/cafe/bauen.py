# Schachcafé (28.12.2026): python3 tools/cafe/bauen.py  (im Spielordner)
# -> bilder/cafe-kr-<miene>.webp (Krümel gegenüber), cafe-holz.webp (Tischplatte, kachelt), cafe-tasse.webp, cafe-kuchen.webp, cafe-raum.webp, brett-cafe.webp
import cv2, numpy as np
Q='docs/bilder/figuren/cafe/'; B='bilder/'
def webp(n,a,q=88): cv2.imwrite(B+n+'.webp',a.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
# ---- Krümel: grüner Grund weg, Tischkante weg; alle Mienen haben denselben Ausschnitt, damit sie sich ohne Ruckeln ablösen
X0,X1,Y0,Y1=150,1000,24,872; KANTE=828
def frei(f):
    A=cv2.imread(f).astype(np.float32); g=A[...,1]-np.maximum(A[...,0],A[...,2]); V=A.max(2); e=g/np.maximum(V,30); e0=np.median(e[:20])
    a=1-np.minimum(np.clip((e/e0-.30)/.38,0,1),np.clip((g-10)/22,0,1)); H,W=a.shape
    voll=(a>.5).astype(np.uint8); dick=cv2.dilate(cv2.erode(voll,np.ones((13,1),np.uint8)),np.ones((15,3),np.uint8)); s=slice(KANTE-16,KANTE+18); a[s]*=dick[s]   # der dünne Strich der Tischkante
    n,l,st,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8)); gross=1+np.argmax(st[1:,4]); keep=np.zeros((H,W),np.uint8)
    for i in range(1,n):
        if i==gross or (st[i,4]>25 and st[i,1]<KANTE-60): keep|=(l==i).astype(np.uint8)   # Schnurrhaare dürfen lose sein
    a*=cv2.dilate(keep,np.ones((3,3),np.uint8)); A[...,1]=np.minimum(A[...,1],np.maximum(A[...,0],A[...,2])+2)
    innen=cv2.erode((a>.95).astype(np.uint8),np.ones((3,3))); d,lab=cv2.distanceTransformWithLabels(1-innen,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(innen>0); T=np.zeros((lab.max()+1,2),int); T[lab[ys,xs]]=np.stack([ys,xs],1); b=(innen==0)&(d<4)&(a>.02); q=T[lab[b]]; A[b]=A[q[:,0],q[:,1]]
    return np.dstack([A,a*255])[Y0:Y1,X0:X1]
def klein(K,k):
    p=K.copy(); p[...,:3]*=p[...,3:]/255; p=cv2.resize(p,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); p[...,:3]/=np.maximum(p[...,3:]/255,1e-3); return p
for n in ('ruhig','denkt','freut','schreck','matt'): webp('cafe-kr-'+n,klein(frei(Q+'kruemel-'+n+'.jpg'),.64))
# ---- Tischplatte: sauberer Streifen, nach unten gespiegelt (kachelt senkrecht), Tasse und Kuchen einzeln
T=cv2.imread(Q+'tisch.jpg'); h,w=T.shape[:2]; st=T[int(.39*h):int(.63*h)].astype(np.float32); st=cv2.GaussianBlur(st,(0,0),.6)*[1.22,1.3,1.27]+[6,12,16]; webp('cafe-holz',np.vstack([st,st[::-1]]),82)
def teil(n,x0,y0,x1,y1,gr):
    C=T[y0:y1,x0:x1]; m=np.full(C.shape[:2],cv2.GC_BGD,np.uint8); hh,ww=m.shape; cv2.ellipse(m,(ww//2,hh//2),(int(ww*.485),int(hh*.485)),0,0,360,cv2.GC_PR_BGD,-1)
    hell=C.min(2)>95; m[hell&(m!=0)]=cv2.GC_PR_FGD; cv2.ellipse(m,(ww//2,hh//2),(int(ww*.36),int(hh*.36)),0,0,360,cv2.GC_FGD,-1)
    cv2.grabCut(C,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); a=((m==1)|(m==3)).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9))); _,l,s,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(s[1:,4])).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((15,15)))
    a=cv2.GaussianBlur(a*255.,(0,0),1.6); a=((a-90)*1.7).clip(0,255); webp(n,klein(np.dstack([C.astype(np.float32),a]),gr/ww))
teil('cafe-tasse',*[int(v) for v in (.012*w,.675*h,.37*w,.94*h)],300)
teil('cafe-kuchen',*[int(v) for v in (.638*w,.68*h,1.0*w,.985*h)],320)
# ---- Raum hinter Krümel (aus der Geschichte), etwas weicher
R=cv2.imread('docs/bilder/figuren/cafe-innen.jpg'); webp('cafe-raum',cv2.GaussianBlur(R,(0,0),1.1),82)
# ---- Brettrahmen: Nussbaum mit Messinglinie, in den Ecken Milchkaffee von oben
rng=np.random.default_rng(3); W,RB,U,Z=1200,66,30,3; N=W+2*U; F=np.zeros((N*Z,N*Z,4),np.float32); P=lambda p:np.round(np.array(p,float)*Z*16).astype(np.int32); o=U
def poly(p,c): cv2.fillPoly(F,[P(p)],(*[float(v) for v in c],1.),cv2.LINE_AA,4)
holz=np.array([38,58,98.]); i0,i1=o+RB,o+W-RB; seiten=[[(o,o),(o+W,o),(i1,i0),(i0,i0)],[(o+W,o),(o+W,o+W),(i1,i1),(i1,i0)],[(o+W,o+W),(o,o+W),(i0,i1),(i1,i1)],[(o,o+W),(o,o),(i0,i0),(i0,i1)]]
for s,(p,l) in enumerate(zip(seiten,(1.24,.92,.76,1.08))):
    poly(p,holz*l); a,b,c,d=map(np.array,p)
    for _ in range(26):  # Maserung und feine Falze
        t=rng.uniform(.03,.8); L=rng.uniform(.06,.2); v=rng.uniform(.08,.92); e=lambda u,vv:(a+(b-a)*u)*(1-vv)+(d+(c-d)*u)*vv; poly([e(t,v),e(t+L*.5,v+.025),e(t+L,v),e(t+L*.5,v-.012)],holz*l*rng.choice([.84,.9,1.1]))
    for v0,v1,m in ((0,.07,1.32),(.93,1,.6)): e=lambda u,vv:(a+(b-a)*u)*(1-vv)+(d+(c-d)*u)*vv; poly([e(0,v0),e(1,v0),e(1,v1),e(0,v1)],holz*l*m)
    for v0,v1,c2 in ((.60,.72,np.array([70,150,205])*(.75+.25*l)),(.60,.635,np.array([150,215,245]))): e=lambda u,vv:(a+(b-a)*u)*(1-vv)+(d+(c-d)*u)*vv; poly([e(0,v0),e(1,v0),e(1,v1),e(0,v1)],c2)
R=cv2.resize(F,(N,N),interpolation=cv2.INTER_AREA); R[i0:i1,i0:i1]=0
rd=np.zeros((N,N),np.uint8); cv2.rectangle(rd,(o+1,o+1),(o+W-2,o+W-2),255,4); cv2.rectangle(rd,(i0-2,i0-2),(i1+1,i1+1),255,3); R[...,:3]*=1-.62*(rd/255.)[...,None]
def tasse(x,y,dreh):
    r=60; k=5; g=2*r*k; q=np.zeros((g,g,4),np.float32); c=g/2; ng=lambda rr,n,d=0,dx=0,dy=0:[(c+dx*k+rr*k*np.cos(d+j*2*np.pi/n),c+dy*k+rr*k*np.sin(d+j*2*np.pi/n)) for j in range(n)]; f=lambda p,cc:cv2.fillPoly(q,[np.round(np.array(p)).astype(np.int32)],(*cc,1.),cv2.LINE_AA)
    f(ng(58,12),(46,44,60)); a,b=ng(55,12),ng(43,12)
    for j in range(12): h=.86+.14*np.cos((j+.5)*np.pi/6+np.pi*.75); f([a[j],a[(j+1)%12],b[(j+1)%12],b[j]],(222*h,238*h,248*h))
    f(ng(43,12),(196,214,228)); f(ng(39,12),(70,72,92)); a,b=ng(37,12),ng(29,12)
    for j in range(12): h=.9+.12*np.cos((j+.5)*np.pi/6+np.pi*.75); f([a[j],a[(j+1)%12],b[(j+1)%12],b[j]],(236*h,247*h,253*h))
    f(ng(29,12),(52,82,128)); f(ng(26,12,.2),(78,122,176))
    S=lambda dx,dy,rx,ry,cc:cv2.ellipse(q,(int(c+dx*k),int(c+dy*k)),(int(rx*k),int(ry*k)),0,0,360,(*cc,1.),-1,cv2.LINE_AA); sch=(214,236,250); S(0,6,9.5,8,sch); [S(dx,dy,4.2,5,sch) for dx,dy in ((-12.5,-2),(-4.6,-9),(4.6,-9),(12.5,-2))]  # Pfote aus Milchschaum
    q=cv2.resize(q,(2*r,2*r),interpolation=cv2.INTER_AREA); X,Y=x-r,y-r; a0,b0=max(0,X),max(0,Y); a1,b1=min(N,X+2*r),min(N,Y+2*r); q=q[b0-Y:b1-Y,a0-X:a1-X]; al=q[...,3:]; V=R[b0:b1,a0:a1]; V[...,:3]=V[...,:3]*(1-al)+q[...,:3]; V[...,3:]=np.maximum(V[...,3:],al)
E=[(o+30,o+30),(o+W-30,o+30),(o+W-30,o+W-30),(o+30,o+W-30)]; sh=np.zeros((N,N),np.float32); [cv2.circle(sh,(x+3,y+7),58,1,-1) for x,y in E]; R[...,:3]*=1-.45*cv2.GaussianBlur(sh,(0,0),6)[...,None]
for x,y in E: tasse(x,y,0)
R[...,3]*=255; webp('brett-cafe',R,90); print('Rahmen',N,'Innen',i0,i1)
