# Hafen ohne Flosse für k2-start-3 und k2-baron-2: saubere Kulisse (hafen-wasser-a/b) dort, wo vorher Flosse und Blasen waren; Boot kommt wieder davor
# Aufruf: python3 tools/flosse-film/hafen.py <alt-1> <alt-2>   (die beiden Szenen, aus denen Flosse schon herausgenommen ist)
import sys,os,cv2,numpy as np
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','docs/bilder/figuren/'); S=cv2.SIFT_create(6000); lies=lambda p:cv2.imread(p,cv2.IMREAD_UNCHANGED)
def lage(f,al,z):
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); k,d=S.detectAndCompute(g,al); K,D=S.detectAndCompute(cv2.cvtColor(z,cv2.COLOR_BGR2GRAY),None); m=[a for a,b in cv2.BFMatcher().knnMatch(d,D,k=2) if a.distance<.75*b.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([k[a.queryIdx].pt for a in m]),np.float32([K[a.trainIdx].pt for a in m]),ransacReprojThreshold=3); return (int(i.sum()) if i is not None else 0),M
yy,xx=np.mgrid[0:720,0:960]
for alt,ziel,weg in ((sys.argv[1],'hafen-leer-boot-1',xx>470),(sys.argv[2],'hafen-leer-boot-2',xx<390)):
    z=lies(alt)[...,:3]; best=max((( *lage(q,None,z),q) for n in 'ab' for q in (lies(F+f'hafen-wasser-{n}.jpg'),)),key=lambda t:t[0]); print(ziel,'Kulisse',best[0],best[1].round(3).tolist())
    c=cv2.warpAffine(best[2],best[1],(960,720),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(float); B=lies(F+'matrosen-boot.png'); bb=max(((*lage(np.ascontiguousarray(q[...,:3]),q[...,3].copy(),z),q) for q in (B,B[:,::-1].copy())),key=lambda t:t[0]); print('Boot',bb[0])
    q=bb[2].astype(float); a=q[...,3:]/255; P=cv2.warpAffine(q[...,:3]*a,bb[1],(960,720),flags=cv2.INTER_AREA); A=cv2.warpAffine(a,bb[1],(960,720),flags=cv2.INTER_AREA)[...,None]
    ys,xs=np.where(A[...,0]>.5); bug=ys.max()-30; w=weg.astype(np.float32); w[(yy>bug)&(xx>xs.min()-45)&(xx<xs.max()+45)]=0; w=cv2.GaussianBlur(w,(0,0),6)[...,None]*1.0
    o=z*(1-w)+c*w; h=cv2.dilate((w[...,0]>.01).astype(np.uint8),np.ones((3,3)))[...,None]; o=np.where(h>0,o*(1-A)+P,o); cv2.imwrite(F+ziel+'.jpg',o.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95])
