# Trainer Tatze sportlich, vor Magenta statt Grün wegen des neongelben Stirnbands (Scenario, 29.12.2026): freistellen und in alle Bilder setzen
# Vorlagen: docs/bilder/figuren/tatze-sport-*.jpg. Aufruf im Spielordner: python3 tools/tatze-sport/einbau.py <Ordner mit den alten Bildern, Stand 18c21b2>
import sys, cv2, numpy as np
ALT=sys.argv[1]+'/'; F='docs/bilder/figuren/'
def frei(n):
    B=cv2.imread(F+f'tatze-sport-{n}.jpg').astype(np.float32); h,w=B.shape[:2]; y,x=np.mgrid[0:h,0:w]; x=x/w-.5; y=y/h-.5
    M=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1); key=np.minimum(B[...,0],B[...,2])-B[...,1]; r=np.zeros((h,w),bool); r[:20]=r[-20:]=True; r[:,:20]=r[:,-20:]=True
    nah=np.abs(B-np.median(B[r],0)).sum(-1)<50; bg=np.dstack([M@np.linalg.lstsq(M[nah],B[nah][:,c],rcond=None)[0] for c in range(3)]).astype(np.float32); kb=np.minimum(bg[...,0],bg[...,2])-bg[...,1]
    a=1-np.clip((key-25)/(kb-25-kb*.12),0,1); a=np.where(a<.06,0,a)
    dunkel=(B.sum(-1)<bg.sum(-1)*.97)&(key>kb*.45)&(y>.36); a[dunkel]=0   # Bodenschatten auf dem Grün
    k,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); fig=1+st[1:,4].argmax(); a*=cv2.dilate((l==fig).astype(np.uint8),np.ones((5,5)))
    C=np.clip((B-bg*(1-a[...,None]))/np.maximum(a[...,None],.05),0,255)
    a=np.minimum(a,cv2.GaussianBlur(cv2.erode(a.astype(np.float32),np.ones((5,5))),(0,0),1))   # 2 Pixel schmaler: rosa Saum weg
    rand=cv2.erode((a>.9).astype(np.uint8),np.ones((13,13)))==0; zu=np.maximum(np.minimum(C[...,0],C[...,2])-C[...,1],0)*rand; C[...,0]-=zu; C[...,2]-=zu*.5   # Magenta-Saum
    return np.dstack([C*a[...,None],a]).astype(np.float32)
def setze(H,K,k,px,py,ton=(1,1,1),anker=None):
    ys,xs=np.where(K[...,3]>.5); ax,ay=anker or ((xs.min()+xs.max())/2,ys.max()); G=cv2.GaussianBlur(K,(0,0),max(.01,.32/k)) if k<.6 else K
    o=cv2.warpAffine(G,np.float32([[k,0,px-ax*k],[0,k,py-ay*k]]),(H.shape[1],H.shape[0]),flags=cv2.INTER_LINEAR); o[...,:3]*=np.array(ton[::-1],np.float32); return o
def drauf(H,o):
    if H.shape[2]==3: return H*(1-o[...,3:])+o[...,:3]
    A=o[...,3:]+H[...,3:]*(1-o[...,3:]); return np.dstack([(o[...,:3]+H[...,:3]*H[...,3:]*(1-o[...,3:]))/np.maximum(A,1e-4),A])
def webp(n,B,q=88): cv2.imwrite(f'bilder/{n}',B.clip(0,255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def rgba(H): return np.dstack([H[...,:3],H[...,3]*255])
# --- leere Arena mit dem richtigen Brett (8 x 8 Felder)
P=cv2.warpAffine(cv2.imread(F+'arena-leer.jpg'),np.float32([[.93754,0,-.057],[0,.93754,.001]]),(960,720),flags=cv2.INTER_AREA).astype(np.float32)
def brett(P):
    S=4; A=np.float32([[400.4,478.2],[551.2,478.2],[618.3,560],[323,560]]); R=np.float32([[391,475.5],[557,475.5],[643.5,570],[294.5,570]]); g=cv2.resize(P[460:580,280:660],None,fx=S,fy=S); T=lambda p:((np.float32(p)-[280,460])*S).round().astype(np.int32)
    cv2.fillPoly(g,[T(R)],(36,64,104)); M=cv2.getPerspectiveTransform(np.float32([[0,0],[8,0],[8,8],[0,8]]),A)
    for i in range(8):
        for j in range(8): cv2.fillPoly(g,[T(cv2.perspectiveTransform(np.float32([[[j,i],[j+1,i],[j+1,i+1],[j,i+1]]]),M)[0])],(150,206,236) if (i+j)%2==0 else (45,82,125),cv2.LINE_AA)
    P=P.copy(); P[460:580,280:660]=cv2.resize(g,(380,120),interpolation=cv2.INTER_AREA); return P
P=brett(P)
# Szene: Pose, Füße x/y, Größe, Bereich der alten Figur (x0, x1), Schatten
SZ={'k3-start-3':('ratlos',500,690,.455,300,960,1),'k3-start-4':('lacht',630,690,.455,440,960,1),'k3-baron-2':('koenig',490,690,.455,300,960,1),'k3-dank':('orden',500,665,.475,295,668,0)}
if __name__=='__main__':
    aus=[]
    for n,(pose,px,py,k,x0,x1,steht) in SZ.items():
        S=cv2.imread(ALT+n+'.webp').astype(np.float32); d=(np.abs(S-P).max(2)>16).astype(np.uint8); d[:,:x0]=0; d[:,x1:]=0; d[:330,:330]*=n!='k3-start-3'; d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((3,3))); m=cv2.dilate(d,np.ones((9,9)))
        l=cv2.connectedComponents(m)[1]; c=np.bincount(l[l>0]).argmax(); m=(l==c).astype(np.float32); m[640:,x0-10:x1]=1   # samt altem Bodenschatten
        am=cv2.GaussianBlur(m,(0,0),2)[...,None]; H=S*(1-am)+P*am
        K=frei(pose); sch=np.zeros((720,960),np.float32); cv2.ellipse(sch,(px-15,py-4 if steht else 688),(150 if steht else 95,17 if steht else 12),0,0,360,1,-1); H*=1-.36*cv2.GaussianBlur(sch,(0,0),8)[...,None]
        Z=drauf(H,setze(H,K,k,px,py,(1,.97,.92))); webp(n+'.webp',Z,86); aus.append(Z)
    st=frei('steht'); la=frei('lacht'); kg=frei('koenig')
    # Kopfbild 192 x 192, Brustbilder für Arena und Tor, kleine Figur auf der Torkarte
    H=np.full((768,768,3),(222,239,250),np.float32); Z=drauf(H,setze(H,st,1.45,384,560,anker=(545,455))); Z=cv2.resize(Z,(192,192),interpolation=cv2.INTER_AREA); cv2.imwrite('bilder/kopf-tatze.png',Z.clip(0,255).astype(np.uint8)); aus.append(cv2.resize(Z,(720,720)).astype(np.float32))
    def brust(K,b,h,k,x,y): Z=drauf(np.zeros((h,b,4),np.float32),setze(np.zeros((h,b,4)),K,k,x,y,anker=(545,70))); l=cv2.connectedComponents((Z[...,3]>.02).astype(np.uint8))[1]; Z[...,3]*=l==l[h//2+20,x]; return rgba(Z)   # ohne abgeschnittenen Schwanz
    J=brust(st,349,460,.54,209,6); T=brust(la,260,238,.37,152,3); webp('tatze-jubelt.webp',J); webp('torwart-tatze.webp',T)
    kt=cv2.imread(ALT+'karte-katzenkick.webp',-1)[:,::-1].astype(np.float32); kt[...,3]/=255; h,b=kt.shape[:2]; print('Torkarte',kt.shape)
    sch=np.zeros((h,b),np.float32); cv2.ellipse(sch,(370,373),(46,9),0,0,360,1,-1); sch=cv2.GaussianBlur(sch,(0,0),4)[...,None]*.45; kt[...,:3]=kt[...,:3]*(1-sch*(kt[...,3:]>.5))
    KT=rgba(drauf(kt,setze(kt,la,.225,372,378))); webp('karte-torwart.webp',KT)
    q=lambda Z,h=720:cv2.resize((Z[...,:3]*(Z[...,3:]/255)+np.array([190,215,200])*(1-Z[...,3:]/255)) if Z.shape[2]==4 else Z,None,fx=h/Z.shape[0],fy=h/Z.shape[0])
    r1=np.hstack(aus[:2]+[q(J)]); r2=np.hstack(aus[2:4]+[aus[4]]); w=max(r1.shape[1],r2.shape[1]); f=lambda r:np.pad(r,((0,0),(0,w-r.shape[1]),(0,0))); r3=np.hstack([q(T),q(KT),q(cv2.imread(ALT+'karte-torwart.webp',-1).astype(np.float32))]); w=max(w,r3.shape[1]); cv2.imwrite('/tmp/tatze.png',np.vstack([f(r1),f(r2),f(r3)]).clip(0,255).astype(np.uint8))
