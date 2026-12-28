# Turmwächterin Wolke neu im Stil von Mira, Krümel und Baron (Scenario, 28.12.2026): freistellen, spiegeln (Stab rechts) und in ihre fünf Szenen setzen
# Vorlagen: docs/bilder/figuren/wolke-neu-*.jpg. Aufruf im Spielordner: python3 tools/wolke-neu/einbau.py <Ordner mit den alten Szenen, Stand 18c21b2>
import sys, cv2, numpy as np
sys.path.insert(0,'tools/hof-neu'); import einbau_teile as T
F='docs/bilder/figuren/'; ALT=sys.argv[1]+'/'; L=lambda n:cv2.imread(ALT+n+'.webp').astype(np.float32)
# Szene: Pose, Hintergrund (Bild, Maßstab, x, y), Kasten der alten Figur, Füße x/y, Größe, Farbton, Laterne brennt
SZ={'k5-start-3':('traurig',('turm-innen',.938,0,0),(205,140,610,705),455,692,.47,(.95,.985,1),0),
    'k5-baron-2':('zeigt',('turm-innen',1.151,-218.67,.23),(205,185,585,705),455,692,.45,(.95,.985,1),0),
    'k5-dank':('strahlt',('turm-oben',.938,.06,-.23),(170,80,690,712),455,692,.47,(.95,.97,.99),1),
    'k5t-dank':('strahlt',('turm-tuer',1.308,-379.66,-284.87),(190,95,668,712),440,692,.47,(.92,.95,.99),1),
    'k5b-ende-1':('ruhig',('turm-leuchtet',.938,0,0),(230,150,640,712),455,692,.47,(.93,.94,.95),1)}
def grund(n,bg,kasten):
    S=L(n); h,s,x,y=bg; P=cv2.warpAffine(cv2.imread(F+h+'.jpg'),np.float32([[s,0,x],[0,s,y]]),(960,720),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    x0,y0,x1,y1=kasten; m=np.zeros((720,960),np.float32); m[y0:y1,x0:x1]=1; fr=(1-cv2.dilate(m,np.ones((9,9))))[...,None]; w=lambda B:cv2.GaussianBlur(B,(0,0),38); g=w(np.dstack([fr]*3))+2e-3; t=((w(S*fr)/g+3)/(w(P*fr)/g+3)).clip(.5,1.9)
    Q=(P*t).clip(0,255)
    if n=='k5-dank': K=L('k5-ende-kruemel'); yy,xx=np.mgrid[:720,:960].astype(np.float32); kl=lambda v:np.clip(v,0,1); o=np.maximum(kl((258-yy)/10),kl((xx-478)/8)*kl((530-yy)/14))[...,None]; Q=Q*(1-o)+K*o   # derselbe beleuchtete Himmel, Krümel verdeckt dort oben und rechts nichts
    a=cv2.GaussianBlur(m,(0,0),9)[...,None]; return S*(1-a)+Q*a
if __name__=='__main__':
    K={n:T.frei('wolke-neu-'+n,.01)[:,::-1].copy() for n in('ruhig','traurig','zeigt','strahlt')}; aus=[]
    for n,(p,bg,ka,x,y,k,ton,licht) in SZ.items():
        H=T.schatten(grund(n,bg,ka),x+15,y-10,150); M=[[k,0,x-486*k],[0,k,y-1254*k]]; H=T.lege(H,K[p]*np.float32([*ton,1]),M)
        if licht:
            lx,ly=x+(842-486)*k,y+(405-1254)*k; yy,xx=np.mgrid[:720,:960]; r=np.hypot(xx-lx,yy-ly); g=(np.exp(-(r/30)**2)*.4+np.exp(-(r/90)**2)*.28)[...,None]*np.array([110,205,255]); H=255-(255-H.clip(0,255))*(255-g)/255
        T.webp(n,H); aus.append(H.astype(np.float32))
    R=K['ruhig'].copy(); R[:,750:]=0; H=T.lege(np.full((768,768,3),(222,239,250),np.float32),R,[[1.32,0,384-487*1.32],[0,1.32,18-135*1.32]]); cv2.imwrite('bilder/kopf-wolke.png',cv2.resize(H,(192,192),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8))
    aus.append(np.hstack([cv2.resize(H,(720,720)),np.zeros((720,240,3),np.float32)])); cv2.imwrite('/tmp/wolke.png',np.vstack([np.hstack(aus[:3]),np.hstack(aus[3:])]).clip(0,255).astype(np.uint8))
