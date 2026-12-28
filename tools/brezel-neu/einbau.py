# Oma Brezel neu im Stil von Mira, Krümel und Baron (Scenario, 28.12.2026): freistellen, zarte Bäckchen aufmalen, in alle Szenen setzen
# Vorlagen: docs/bilder/figuren/brezel-neu-*.jpg, Dorfplatz katzendorf-leer.jpg, Thronzimmer neu-thron-raum.jpg. Aufruf im Spielordner: python3 tools/brezel-neu/einbau.py
import sys, cv2, numpy as np
sys.path.insert(0,'tools/hof-neu'); import einbau_teile as T
F='docs/bilder/figuren/'
def wangen():   # Nudelholz-Vorlage hat zu kräftiges Rosa: die Wangen aus der deckungsgleichen Korb-Vorlage übernehmen -> brezel-neu-holz2.jpg
    A=cv2.imread(F+'brezel-neu-holz.jpg').astype(np.float32); B=cv2.imread(F+'brezel-neu-korb.jpg').astype(np.float32); g=lambda X:cv2.cvtColor(X.astype(np.uint8),cv2.COLOR_BGR2GRAY)[120:480,250:720]
    M=np.eye(2,3,dtype=np.float32); M=cv2.findTransformECC(g(A),g(B),M,cv2.MOTION_TRANSLATION,(3,200,1e-7),None,5)[1]; print('Versatz',M[:,2]); B=cv2.warpAffine(B,M,(1024,1360),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    y,x=np.mgrid[0:1360,0:1024]; r,gn,b=A[...,2],A[...,1],A[...,0]; z=(r-gn>30)&(gn>95)&(b>75)&(r-b<150)&(y>420)&(y<690)&(np.abs(x-478)>75)&(x>195)&(x<800); k,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))))
    m=np.zeros(z.shape,np.uint8)
    for i in np.argsort(-st[1:,4])[:2]+1: m|=cv2.fillConvexPoly(np.zeros(z.shape,np.uint8),cv2.convexHull(np.argwhere(l==i)[:,::-1].astype(np.int32)),1)
    w=cv2.GaussianBlur(cv2.dilate(m,np.ones((21,21))).astype(np.float32),(0,0),4)[...,None]; cv2.imwrite(F+'brezel-neu-holz2.jpg',(A*(1-w)+B*w).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95])
def backen(K):
    a=K[...,3:]; C=K[...,:3]/np.maximum(a,1e-3); b,g,r=C[...,0],C[...,1],C[...,2]
    creme=cv2.GaussianBlur(((r>205)&(g>180)&(r-b>16)&(r-g<45)).astype(np.float32),(0,0),1.5)
    for cx,cy in((318,512),(640,505)):
        ecke=np.zeros(r.shape,np.float32); p=[(cx+58*np.cos(t),cy+44*np.sin(t)) for t in np.arange(8)*np.pi/4+.3]; cv2.fillPoly(ecke,[np.int32(p)],1,cv2.LINE_AA); w=(cv2.GaussianBlur(ecke,(0,0),4)*creme*.42)[...,None]; C=C*(1-w)+C*np.float32([.70,.70,.98])*w
    return np.dstack([C*a,a]).astype(np.float32)
SZ={'k1-start-3':('schreck',(1.1999,.15,-143.92),580,694,.5),'k1-baron-2':('korb',(1.2902,-245.03,-270.82),590,694,.5),'k1-dank':('orden',(1.1162,-89.2,-111.59),500,694,.5),'k1-kekse-1':('traurig',(1.2244,.13,-220.33),590,694,.5),'k1-kekse-3':('holz',(1.0667,-42.61,-64.03),640,694,.5)}
if __name__=='__main__':
    wangen(); K={n:backen(T.frei('brezel-neu-'+('holz2' if n=='holz' else n),.01)) for n in('schreck','korb','orden','traurig','holz','haube')}; D=cv2.imread(F+'katzendorf-leer.jpg'); aus=[]
    def fuesse(H,k,x,y,g,ton): return T.lege(T.schatten(H,int(x+8),int(y-7),int(330*g)),k*np.float32([*ton,1]),[[g,0,x-512*g],[0,g,y-1302*g]])
    for n,(p,(m,mx,my),x,y,g) in SZ.items():
        H=cv2.warpAffine(D,np.float32([[m,0,mx],[0,m,my]]),(960,720),flags=cv2.INTER_AREA).astype(np.float32); H=fuesse(H,K[p],x,y,g,(.96,.985,1)); T.webp(n,H); aus.append(H)
    R=cv2.resize(cv2.imread(F+'neu-thron-raum.jpg'),(960,720),interpolation=cv2.INTER_AREA).astype(np.float32); H=fuesse(R,K['haube'],690,672,.4,(.9,.95,1)); T.webp('k1-thron-1',H); aus.append(H)
    H=T.lege(np.full((768,768,3),(222,239,250),np.float32),K['orden']*(np.mgrid[0:1360,0:1024][0]<742)[...,None],[[1.1,0,384-466*1.1],[0,1.1,768-742*1.1]]); cv2.imwrite('bilder/kopf-brezel.png',cv2.resize(H,(192,192),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8))
    aus.append(np.hstack([cv2.resize(H,(720,720)),np.zeros((720,240,3))])); z=np.zeros((720,960,3)); cv2.imwrite('/tmp/brezel.png',np.vstack([np.hstack(aus[:3]),np.hstack(aus[3:6]),np.hstack([aus[6],z,z])]).clip(0,255).astype(np.uint8))
