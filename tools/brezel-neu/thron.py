# „Zum Thron“, Szene 2 und 3: Baron und Mira im gefalteten Stil (Scenario, 28.12.2026). Vorlagen docs/bilder/figuren/thron-neu-*.jpg. Aufruf im Spielordner: python3 tools/brezel-neu/thron.py
import sys, cv2, numpy as np
sys.path.insert(0,'tools/hof-neu'); import einbau_teile as T
F='docs/bilder/figuren/'
def weich(m,s): return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)[...,None]
B=cv2.imread(F+'thron-neu-baron.jpg').astype(np.float32); y,x=np.mgrid[0:B.shape[0],0:B.shape[1]]   # brauner Flicken hinten am Frack: Hosenbeige
fl=(x>820)&(x<1020)&(y>520)&(y<680)&(B[...,2]>70)&(B[...,2]<190)&(B[...,1]>22)&(B[...,1]<95)&(B[...,1]>B[...,0]*1.05); fl=cv2.morphologyEx(fl.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9))); w=weich(cv2.dilate(fl,np.ones((5,5))),1.5); l=B.mean(-1,keepdims=True)/60; B=B*(1-w)+np.float32([178,206,230])*l.clip(.95,1.05)*w
gl=np.hypot((x-365)/27,(y-374)/44)<1; gn=B[...,1]-np.maximum(B[...,0],B[...,2]); w=weich((gl&(gn>8)),1.2); B=B*(1-w)+(B.mean(-1,keepdims=True)*.55+np.float32([105,112,112]))*w   # Glas des Monokels
gn=B[...,1]-np.maximum(B[...,0],B[...,2]); w=weich((gn>14)&(gn<100)&(y>700),1)*(gn>8)[...,None]; B=B*(1-w)+np.median(B[:60],(0,1))*w   # Schatten auf dem Grün
cv2.imwrite(F+'thron-neu-baron2.jpg',B.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96])
M=cv2.imread(F+'thron-neu-mira.jpg').astype(np.float32); y,x=np.mgrid[0:M.shape[0],0:M.shape[1]]; b,g,r=[M[...,i] for i in range(3)]
um=((g<140)&(g>r*1.35)&(g>b*1.05)&(y>470)).astype(np.float32); u=weich(um,.8)[...,0]; M[...,0]=b*(1-u)+np.maximum(b,g*.98)*u   # Umhang: Miras Blaugrün
ba=((r>150)&(g<95)&(b<100)&(((np.hypot(x-568,y-383)<48))|((np.hypot(x-378,y-402)<42)&(y>400)))).astype(np.float32); w=weich(ba,2.5)*.55; M=M*(1-w)+np.float32([52,48,60])*w   # Bäckchen zarter
cv2.imwrite(F+'thron-neu-mira2.jpg',M.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96])
R=lambda n:cv2.resize(cv2.imread(F+n),(960,720),interpolation=cv2.INTER_AREA).astype(np.float32)
K=T.frei('thron-neu-baron2',.01); k=.445; H=T.schatten(R('thron-neu-raum2.jpg'),560,352,225); Z2=T.lege(H,K*np.float32([.9,.95,1,1]),[[k,0,452-427*k],[0,k,356-877*k]]); T.webp('k1-thron-2',Z2)
H=R('thron-neu-raum3.jpg'); s=np.zeros((720,960),np.float32); cv2.ellipse(s,(474,650),(160,36),0,0,360,1,-1); H*=1-cv2.GaussianBlur(s,(0,0),4)[...,None]*np.float32([.48,.5,.52]); H=T.schatten(H,742,668,120)
K=T.frei('thron-neu-mira2',.01); k=.43; Z3=T.lege(H,K*np.float32([.92,.96,1,1]),[[k,0,738-500*k],[0,k,672-1288*k]]); T.webp('k1-thron-3',Z3); cv2.imwrite('/tmp/thron.png',np.hstack([Z2,Z3]).clip(0,255).astype(np.uint8))
