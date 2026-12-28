# Königshof neu im Stil von Mira, Krümel und Baron (Scenario, 28.12.2026): Königin, Palastwache und die zwei Könige freistellen und alle Szenen neu zusammensetzen
# Vorlagen: docs/bilder/figuren/hof-neu-*.jpg, Saal thronsaal.jpg; Baron und Krümel bleiben (baron-beugt, kr-stramm, kr-verlegen). Aufruf im Spielordner: python3 tools/hof-neu/einbau.py <Ordner mit der alten Szene k4-ende-versprechen, Stand 18c21b2>
import sys, cv2, numpy as np
from einbau_teile import F, frei, fuss, lege, schatten, webp, ebene
def steht(H,K,k,px,py,sb,sp=False,ton=(.95,.98,1)):   # Füße bei px/py, Schatten sb breit
    if sp: K=K[:,::-1]
    ax,ay=fuss(K); s=np.zeros(H.shape[:2],np.float32); cv2.ellipse(s,(int(px),int(py-3)),(int(sb),max(5,int(sb*.13))),0,0,360,1,-1); H=H*(1-.38*cv2.GaussianBlur(s,(0,0),max(2,sb*.07)))[...,None]
    return lege(H,K*np.float32([*ton,1]),[[k,0,px-ax*k],[0,k,py-ay*k]])
def alt(n):
    B=cv2.imread(F+n+'.png',-1).astype(np.float32); a=B[...,3:]/255; return np.dstack([B[...,:3]*a,a])
if __name__=='__main__':
    P=cv2.warpAffine(cv2.imread(F+'thronsaal.jpg'),np.float32([[.9375,0,0],[0,.9375,0]]),(960,720),flags=cv2.INTER_AREA).astype(np.float32)
    Q={n:frei('hof-neu-koenigin-'+n) for n in('winkt','empfang','stopp','zeigt','orden','beugt')}; W=frei('hof-neu-wache-stramm'); R=frei('hof-neu-wache-ratlos'); KK=frei('hof-neu-koenige',.4)
    w=lambda H,K,x,y,sp,k=.232:steht(H,K,k,x,y,46*k/.232,sp); S={}
    S['k4-start-1']=steht(w(w(P,R,160,505,0),R,800,505,1),Q['empfang'],.47,474,700,135)
    S['k4-start-3']=steht(w(w(P,R,92,505,0),R,872,505,1),KK,.55,482,682,195)
    S['k4-start-4']=steht(steht(P,KK,.36,706,566,125),Q['stopp'],.47,300,700,135)
    H=w(w(P,R,92,500,0),R,232,500,0); H=steht(H,Q['winkt'],.385,770,625,110); S['k4-baron-1']=lege(schatten(H,405,690,185),alt('baron-beugt'),[[.6507,0,72.68],[0,.6507,160.47]])
    S['k4-baron-2']=steht(w(w(w(P,R,88,515,0),R,204,515,0),R,320,515,0),Q['zeigt'],.47,668,700,135)
    S['k4-dank']=steht(w(w(w(w(P,W,96,505,0),W,240,505,0),W,730,505,1),W,872,505,1),Q['orden'],.47,474,700,135)
    S['k4-ende-kruemel']=lege(schatten(w(w(P,W,140,585,0,.268),W,830,585,1,.268),488,688,100),alt('kr-stramm'),[[.4614,0,248.2],[0,.4614,179.1]])
    A=cv2.imread(sys.argv[1]+'/k4-ende-versprechen.webp').astype(np.float32); d=(np.abs(A-P).max(2)>15).astype(np.uint8); d[:400]=0; d[:,360:]=0; l,st=cv2.connectedComponentsWithStats(cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((5,5))))[1:3]
    m=(l==1+st[1:,4].argmax()).astype(np.uint8); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1)[...,None]; H=steht(w(P,W,842,500,1),Q['beugt'],.47,610,700,150); S['k4-ende-versprechen']=H*(1-m)+A*m   # Krümel aus der bisherigen Szene
    S['k4-start-kruemel']=lege(schatten(w(P,R,772,512,1),478,688,100),alt('kr-verlegen'),[[.4627,0,252.2],[0,.4627,188]])
    for n,H in S.items(): webp(n,H)
    # Kopfbild, Brustbild für die Drei-Sterne-Karte, kleine Wachen
    st=Q['winkt']; ys,xs=np.where(st[...,3]>.5); ko=st.copy(); ko[:,:290]=0; H=lege(np.full((768,768,3),(222,239,250),np.float32),ko,[[1.5,0,384-478*1.5],[0,1.5,30-ys.min()*1.5]]); cv2.imwrite('bilder/kopf-koenigin.png',cv2.resize(H,(192,192),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8))
    B=ebene(st,460,421,[[.68,0,-85],[0,.68,4-ys.min()*.68]]); webp('koenigin-winkt',B); kl=[]
    for n,K in(('wache-stramm',W),('wache-ratlos',R)):
        ys,xs=np.where(K[...,3]>.5); k=188/(ys.max()-ys.min()); b=int((xs.max()-xs.min())*k)+4; E=ebene(K,b,190,[[k,0,2-xs.min()*k],[0,k,1-ys.min()*k]]); webp(n,E,90); kl.append(E); print(n,b)
    f=lambda E:E[...,:3]*(E[...,3:]/255)+np.float32([190,215,200])*(1-E[...,3:]/255); L=list(S.values()); z=[np.hstack(L[i:i+3]) for i in(0,3,6)]; u=np.zeros((720,2880,3),np.float32); u[:]=(190,215,200)
    u[:576,:576]=cv2.resize(H,(576,576)); e=cv2.resize(f(B),None,fx=1.5,fy=1.5); u[:e.shape[0],620:620+e.shape[1]]=e; x=1400
    for E in kl: e=cv2.resize(f(E),None,fx=3,fy=3); u[:570,x:x+e.shape[1]]=e; x+=e.shape[1]+40
    cv2.imwrite('/tmp/hof.png',np.vstack(z+[u]).clip(0,255).astype(np.uint8))
