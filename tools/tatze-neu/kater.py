# Trainer Tatze (29.12.2026, Johannes): aus der Katze wird ein Kater. Rosa Wangen und Wimpernspitzen weg, Augenbrauen kräftiger.
# Ändert nur das Gesicht in den fertigen Bildern. Aufruf im Spielordner, einmal: python3 tools/tatze-neu/kater.py
import sys, os, cv2, numpy as np
sys.argv=['x','.']; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import einbau as E
F=E.F
# Wimpernspitzen (x0, x1, y0, y1) und je ein Punkt in den Augenbrauen
D={'steht':[(380,397,280,306),(579,594,276,300),(430,247),(530,244)],'koenig':[(381,399,280,308),(581,597,278,302),(432,247),(531,245)],
   'orden':[(382,400,280,304),(584,600,276,300),(437,247),(536,243)],'lacht':[(388,398,288,308),(574,584,288,308),(432,246),(531,243)],
   'ratlos':[(380,396,292,312),(583,599,288,308)]}
def neu(n):
    B=cv2.imread(F+f'tatze-neu-{n}.jpg'); G=B.astype(np.float32); b,g,r=G[...,0],G[...,1],G[...,2]
    # Wangen: rosa Fläche mit Deckkraft a über dem Fell; a und die Farbe aus den Rändern bestimmen und herausrechnen
    m=((r-g>62)&(g-b<42)&(r>170)).astype(np.uint8); w=np.zeros_like(m); w[318:380,365:416]=1; w[318:380,560:622]=1; m&=w
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))),cv2.MORPH_CLOSE,np.ones((9,9)))
    # Wange neu füllen: oberhalb der Fellkante mit dem Orange, unterhalb mit dem hellen Fell ringsum
    yy,xx=np.mgrid[0:B.shape[0],0:B.shape[1]]; gr=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))); gr[(B.sum(-1)<300)|((g>r+10))]=0; ring=(cv2.dilate(gr,np.ones((23,23)))>0)&(gr==0)
    ruhe=cv2.morphologyEx(B,cv2.MORPH_OPEN,np.ones((7,7))).astype(np.float32); hell=np.clip((G-ruhe).min(-1),0,90)   # Schnurrhaare
    ok=ring&(hell<14)&(G.sum(-1)>360)&(g<r+8)&(r-g<105)&~((r-g>38)&(g-b<62)); H=G.copy()
    for x0,x1,(ax,ay),(bx,by) in ((360,430,(-18,-20),(34,18)),(555,630,(-50,8),(24,-22))):
        t=(gr>0)&(xx>=x0)&(xx<x1); cy,cx=yy[t].mean(),xx[t].mean(); ax+=cx;bx+=cx;ay+=cy;by+=cy
        ob=(xx-ax)*(by-ay)-(yy-ay)*(bx-ax)>0
        for seite in (ob,~ob):
            z=t&seite; q=ok&seite&(xx>=x0-16)&(xx<x1+16)
            if not z.any() or q.sum()<8: continue
            qy,qx=np.where(q); fa=ruhe[qy,qx]; med=np.median(fa,0); gut=np.abs(fa-med).sum(1)<70; qy,qx,fa=qy[gut],qx[gut],fa[gut]
            zy,zx=np.where(z); w=1/(((zy[:,None]-qy)**2+(zx[:,None]-qx)**2)+60.); H[zy,zx]=(w@fa)/w.sum(1,keepdims=True)
    H=np.where(gr[...,None]>0,cv2.GaussianBlur(H,(0,0),.8),H); H+=np.where(hell>16,hell,0)[...,None]*(gr[...,None]>0)*.9
    a=cv2.GaussianBlur(gr.astype(np.float32),(0,0),1)[...,None]; G=G*(1-a)+H*a
    # Wimpernspitzen
    d=(G.sum(-1)<330).astype(np.uint8); t=np.zeros_like(d)
    for x0,x1,y0,y1 in D[n][:2]: t[y0:y1,x0:x1]=d[y0:y1,x0:x1]
    G=cv2.inpaint(G.clip(0,255).astype(np.uint8),cv2.dilate(t,np.ones((5,5))),4,cv2.INPAINT_TELEA).astype(np.float32)
    # Brauen kräftiger
    for x,y in D[n][2:]:
        l=cv2.connectedComponents(d)[1]; i=l[y-3:y+4,x-3:x+4].max()
        br=(l==i).astype(np.uint8); f=np.percentile(B[cv2.erode(br,np.ones((5,5)))>0],20,axis=0) if br.sum()>60 else None
        assert f is not None and br.sum()<1500,(n,x,y,br.sum())
        q=cv2.GaussianBlur(cv2.dilate(br,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,7))).astype(np.float32),(0,0),.8)[...,None]; G=G*(1-q)+f*q
    dm=(np.abs(G-B).max(-1)>5).astype(np.uint8); dm[:225]=0; dm[385:]=0
    return G,cv2.GaussianBlur(cv2.dilate(dm,np.ones((5,5))).astype(np.float32),(0,0),1.2)
def flicken(n):
    G,m=neu(n); K=E.frei(n); a=K[...,3]*m; return np.dstack([G*a[...,None],a]).astype(np.float32),K
def mitte(K): ys,xs=np.where(K[...,3]>.5); return ((xs.min()+xs.max())/2,ys.max())
def lies(n):
    I=cv2.imread('bilder/'+n,-1).astype(np.float32)
    if I.shape[2]==4: I[...,3]/=255
    return I
if __name__=='__main__':
    for n,(pose,px,py,k,*_) in E.SZ.items():
        P,K=flicken(pose); H=lies(n+'.webp'); E.webp(n+'.webp',E.drauf(H,E.setze(H,P,k,px,py,(1,.97,.92),anker=mitte(K))),90)
    st,_=flicken('steht'); la,_=flicken('lacht')
    o=cv2.resize(E.setze(np.zeros((768,768,3)),st,1.45,384,560,anker=(545,455)),(192,192),interpolation=cv2.INTER_AREA)
    cv2.imwrite('bilder/kopf-tatze.png',E.drauf(lies('kopf-tatze.png'),o).clip(0,255).round().astype(np.uint8))
    for n,P,k,x,y in (('tatze-jubelt.webp',st,.56,215,6),('torwart-tatze.webp',la,.37,152,3)):
        H=lies(n); E.webp(n,E.rgba(E.drauf(H,E.setze(H,P,k,x,y,anker=(545,70)))),90)
    H=lies('karte-torwart.webp'); K=E.frei('lacht'); E.webp('karte-torwart.webp',E.rgba(E.drauf(H,E.setze(H,la,.225,372,378,anker=mitte(K)))),90)
