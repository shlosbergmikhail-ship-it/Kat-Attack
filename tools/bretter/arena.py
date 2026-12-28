# Boxring als Brettrahmen der Katzenarena (Idee von Mike, Scenario 28.12.2026) -> bilder/brett-arena.webp
# Aus der Vorlage werden Seile und Eckpolster geholt und genau quadratisch zusammengesetzt. Maße im Bild: Rahmen außen 1200, Rahmendicke HR, Polster ragen U über; in spiele.css: --hr = 4.5 % der Brettbreite
import cv2, numpy as np
A=cv2.imread('docs/bilder/figuren/bretter/arena-boxring.jpg').astype(np.float32); W,HR,U,PD=1200,54,28,104; N=W+2*U
s=A[:,300:620]; teile=[s[85:94],s[100:116],s[131:151],s[152:171],s[172:192][...,::-1]*np.float32([.86,2.1,1.1]),s[196:212]]   # Goldkante, Holz, rotes, weißes, blaues Seil, Holz innen
S=np.vstack(teile); S=cv2.resize(S,(W,HR),interpolation=cv2.INTER_AREA)
R=np.zeros((N,N,4),np.float32); yy,xx=np.mgrid[0:HR,0:W]; geh=(xx>=yy)&(xx<W-yy)   # Gehrung
for k in range(4):
    T=np.zeros((N,N,4),np.float32); T[U:U+HR,U:U+W,:3]=S*(1,.97,.94,.97)[k]; T[U:U+HR,U:U+W,3]=geh; T=np.rot90(T,-k); m=T[...,3:]; R=R*(1-m)+T*m; R[...,3]=np.maximum(R[...,3],m[...,0])
def polster(cx,cy,rmax):
    r=118; P=A[cy-r:cy+r,cx-r:cx+r]; y,x=np.mgrid[-r:r,-r:r]; d=np.hypot(x,y); m=np.full(d.shape,cv2.GC_PR_BGD,np.uint8); m[d<rmax-4]=cv2.GC_PR_FGD; m[d<88]=cv2.GC_FGD; m[d>rmax]=cv2.GC_BGD
    cv2.grabCut(P.astype(np.uint8),m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); f=((m==1)|(m==3)).astype(np.uint8); h=cv2.convexHull(np.argwhere(f>0)[:,::-1].astype(np.int32)); f=cv2.fillConvexPoly(np.zeros_like(f),h,1); f=cv2.erode(f,np.ones((3,3)))
    f=cv2.GaussianBlur(f.astype(np.float32),(0,0),1); g=int(round(2*r*PD/204)); Q=cv2.resize(np.dstack([P*f[...,None],f]),(g,g),interpolation=cv2.INTER_AREA); return Q
M=U+24; ecken=[(180,182,M,M,109),(843,182,N-M,M,109),(178,848,M,N-M,109),(843,848,N-M,N-M,100)]
R[...,:3]*=R[...,3:]
sch=np.zeros((N,N),np.float32)
for _,_,x,y,_ in ecken: cv2.circle(sch,(int(x+3),int(y+7)),PD//2,1,-1)
R[...,:3]*=1-.45*cv2.GaussianBlur(sch,(0,0),5)[...,None]
for cx,cy,x,y,rm in ecken:
    Q=polster(cx,cy,rm); g=Q.shape[0]; X,Y=x-g//2,y-g//2; Q0=np.zeros((N,N,4),np.float32); x0,y0=max(0,X),max(0,Y); x1,y1=min(N,X+g),min(N,Y+g); Q0[y0:y1,x0:x1]=Q[y0-Y:y1-Y,x0-X:x1-X]; R=Q0+R*(1-Q0[...,3:])
R[...,:3]/=np.maximum(R[...,3:],1e-3); R[...,3]*=255; O=R.clip(0,255).round().astype(np.uint8); cv2.imwrite('bilder/brett-arena.webp',O,[cv2.IMWRITE_WEBP_QUALITY,90])
a=O[...,3:]/255.; cv2.imwrite('/tmp/ringrahmen.png',(O[...,:3]*a+np.array([120,170,205])*(1-a)).astype(np.uint8))
