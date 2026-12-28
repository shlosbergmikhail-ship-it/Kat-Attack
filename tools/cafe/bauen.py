# Schachcafé (28.12.2026): python3 tools/cafe/bauen.py  (im Spielordner)
# -> bilder/cafe-kr-<miene>.webp (Krümel gegenüber), cafe-holz.webp (Tischplatte, kachelt), cafe-tasse.webp, cafe-kuchen.webp, cafe-raum.webp. Der Tortenrand kommt aus torte.py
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
