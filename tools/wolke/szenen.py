# Wolkes Originalgesicht (docs/bilder/figuren/wolke.jpg) auf die Posen in wolke-posen.jpg setzen und in die vier Szenen einbauen (28.12.2026, ohne Credits).
# Reihenfolge: posen.py, dann szenen.py. szenen.py braucht die ALTEN Szenenbilder (Stand c5d3be3) und die Lage der Hintergründe (*-M.npy, per SIFT ermittelt).
import cv2, numpy as np
A='/home/claude/kat-arena/bilder/'; Z=np.load('neu.npz'); neu,weg,kop=Z['out'],Z['weg'],Z['koepfe']
alt=cv2.resize(cv2.imread('/home/claude/kat-arena/docs/bilder/figuren/wolke-posen.jpg'),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
lab=np.abs(cv2.GaussianBlur(alt,(0,0),1).astype(int)-[232,193,128]).max(2)>34; lab=cv2.morphologyEx(lab.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))); fig=cv2.dilate(lab,np.ones((9,9)))
weg0=weg.copy(); weg=weg*fig
hsva=cv2.cvtColor(alt,cv2.COLOR_BGR2HSV)
BOX={'k5-start-3':(60,900,620,1350),'k5-baron-2':(700,900,1270,1350),'k5-dank':(1390,900,1960,1350),'k5t-dank':(1390,900,1960,1350)}   # Körper im Bogen (doppelte Größe)
KBX={'k5-start-3':(100,430,620,900),'k5-baron-2':(700,430,1262,900),'k5-dank':(1400,430,1870,900),'k5t-dank':(1400,430,1870,900)}
for n,(a,b,c,d) in BOX.items():
    S=cv2.imread(A+n+'.webp'); best=(-1,)
    t0=alt[b:d,a:c]; blau=(np.abs(t0.astype(int)-[232,193,128]).max(2)>45).astype(np.uint8)*255
    for s in np.arange(.28,.62,.004):
        t=cv2.resize(t0,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); m=cv2.resize(blau,(t.shape[1],t.shape[0]),interpolation=cv2.INTER_NEAREST)
        if t.shape[0]>S.shape[0]: break
        r=cv2.matchTemplate(S,t,cv2.TM_CCORR_NORMED,mask=m); r[~np.isfinite(r)]=0; v,_,_2,p=None,None,None,None; _,v,_,p=cv2.minMaxLoc(r)
        if v>best[0]: best=(v,s,p)
    v,s,p=best; M=np.float32([[s,0,p[0]-a*s],[0,s,p[1]-b*s]]); print(n,round(v,4),round(s,3),p)
    # feiner ausrichten
    wa=cv2.warpAffine(alt,M,(960,720),flags=cv2.INTER_AREA); km=np.zeros((720,960),np.uint8); wb=cv2.warpAffine(cv2.erode(blau,np.ones((9,9))),np.float32([[s,0,p[0]],[0,s,p[1]]]),(960,720))
    X=wa[wb>200].astype(float)/255; Y=S[wb>200].astype(float)/255; D=np.c_[X,np.ones(len(X))]; C,*_=np.linalg.lstsq(D,Y,rcond=None); print('  Restfehler',np.abs(D@C-Y).mean().round(4))
    q=lambda B: cv2.warpAffine(B,M,(960,720),flags=cv2.INTER_AREA)
    e,f,g,h=KBX[n]; nur=np.zeros(neu.shape[:2],np.float32); nur[f:h,e:g]=1
    kn=np.where((weg0>0)&(weg==0),0,kop); K=q((kn*nur).astype(np.float32)); G=q((weg/255.*nur).astype(np.float32)); N=q(neu)/255; N=(np.dstack([N,np.ones(N.shape[:2])])@C).clip(0,1)*255
    G8=(cv2.dilate((G>.05).astype(np.uint8),np.ones((5,5)))*255); kopfneu=np.clip(K-G,0,1)
    PL={'k5-start-3':'turm-innen','k5-baron-2':'turm-innen','k5-dank':'turm-oben','k5t-dank':'turm-tuer'}[n]
    P=cv2.warpAffine(cv2.imread('/home/claude/kat-arena/docs/bilder/figuren/'+PL+'.jpg'),np.load(n+'-M.npy'),(960,720),flags=cv2.INTER_AREA).astype(np.float32)
    figur=q((fig>0).astype(np.float32)); frei=(cv2.dilate((figur>.02).astype(np.uint8),np.ones((9,9)))==0).astype(np.float32)[...,None]
    w=lambda B: cv2.GaussianBlur(B,(0,0),14); f3=w(np.dstack([frei]*3))+1e-3; ton=(w(S*frei)/f3+4)/(w(P*frei)/f3+4); P=(P*ton).clip(0,255)
    Gw=cv2.GaussianBlur((cv2.dilate((G>.02).astype(np.uint8),np.ones((9,9)))*(frei[...,0]*0+1)).astype(np.float32),(0,0),1.2)
    stabm=q(((hsva[...,0]>4)&(hsva[...,0]<24)&(hsva[...,1]>85)&(alt.sum(2)<560)).astype(np.float32)); schutz=cv2.dilate((stabm>.4).astype(np.uint8),np.ones((3,3)))
    schutz[:]=np.where(G>.5,0,schutz); arm=(figur>.5)&(G<.02)&(K<.02); Gw=np.where((schutz>0)|arm,0,Gw)[...,None]
    H=S*(1-Gw)+P*Gw
    o=H*(1-kopfneu[...,None])+N*kopfneu[...,None]; o=o.clip(0,255).astype(np.uint8); cv2.imwrite(n+'.png',o)
L=[np.vstack([cv2.imread(A+n+'.webp')[250:510,260:620],cv2.imread(n+'.png')[250:510,260:620]]) for n in BOX]; cv2.imwrite('szenen.png',cv2.resize(np.hstack(L),None,fx=1.6,fy=1.6))
