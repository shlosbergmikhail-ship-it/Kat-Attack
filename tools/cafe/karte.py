# Schachcafé: Mira gegenüber, Tische der Karte, Pfote, Tortenstücke, Raum hochkant. python3 tools/cafe/karte.py (im Spielordner)
import cv2,numpy as np
Q='docs/bilder/figuren/cafe/'; B='bilder/'
def webp(n,a,q=88): cv2.imwrite(B+n+'.webp',a.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
def frei(f,kante=0,tol=9,loch=350):   # Grund nach Farbton: Miras Umhang ist auch grün, aber blauer als der Hintergrund
    A=cv2.imread(Q+f+'.jpg').astype(np.float32); H=cv2.cvtColor(A.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(int); h0=np.median(H[:25,:,0]); s0=np.median(H[:25,:,1]); hh,w=A.shape[:2]
    g=((np.abs(H[...,0]-h0)<tol)&(H[...,1]>s0*.62)&(H[...,2]>40)).astype(np.uint8)
    if kante: s=slice(kante-14,kante+16); fig=cv2.dilate(cv2.erode((1-g),np.ones((13,1),np.uint8)),np.ones((15,3),np.uint8)); g[s]=1-(1-g[s])*fig[s]
    g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(g,connectivity=4); rand=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))
    bg=np.isin(l,[i for i in range(1,n) if i in rand or st[i,4]>loch])
    v=(~bg).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(v); teile=[i for i in range(1,n) if st[i,4]>(4000 if f=='tortenstueck' else st[1:,4].max()*.5)]; v=np.isin(l,teile).astype(np.uint8)
    a=cv2.GaussianBlur(v.astype(np.float32),(0,0),1.1); a=np.clip((a-.45)*2.4,0,1)
    i=cv2.erode(v,np.ones((7,7),np.uint8)); d,lab=cv2.distanceTransformWithLabels(1-i,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(i>0); T=np.zeros((lab.max()+1,2),int); T[lab[ys,xs]]=np.stack([ys,xs],1)
    nah=np.abs(H[...,0]-h0)<tol+4; b=(i==0)&(d<9)&((a<.98)|nah); q=T[lab[b]]; A[b]=A[q[:,0],q[:,1]]
    return np.dstack([A,a*255])
def klein(K,k):
    p=K.astype(np.float32).copy(); p[...,:3]*=p[...,3:]/255; p=cv2.resize(p,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); p[...,:3]/=np.maximum(p[...,3:]/255,1e-3); return p
def knapp(K): y,x=np.where(K[...,3]>60); return K[y.min():y.max()+1,x.min():x.max()+1]
for n in ('ruhig','denkt','freut','schreck','matt'): webp('cafe-mi-'+n,klein(frei('mira-'+n,828,loch=2500)[24:872,150:1000],.64))
for n in ('leer','kruemel','revanche','mira'): m=knapp(frei('tisch-'+n,loch=40 if n!='mira' else 350)); m=klein(m,620/m.shape[0]); print(n,m.shape); webp('cafe-tisch-'+n,m)
m=knapp(frei('pfote')); webp('cafe-pfote',klein(m,160/m.shape[0]))
S=frei('tortenstueck'); n,l,st,_=cv2.connectedComponentsWithStats((S[...,3]>60).astype(np.uint8)); L=sorted([i for i in range(1,n) if st[i,4]>4000],key=lambda i:st[i,0])[:2]
for i,name in zip(L,('ganz','angebissen')):
    x,y,w,h=st[i,:4]; T=S.copy(); T[...,3]*=(cv2.dilate((l==i).astype(np.uint8),np.ones((3,3)))); m=T[y:y+h,x:x+w]; print(name,m.shape); webp('cafe-stueck-'+name,klein(m,230/w))
R=cv2.imread(Q+'raum-hoch.jpg'); R=R.astype(np.float32)   # die zwei hellen Teppiche des Entwurfs mit Dielen aus der Nachbarschaft zudecken
def flicken(x,y,rx,ry,P):
    m=np.zeros(R.shape[:2],np.float32); cv2.ellipse(m,(x,y),(rx,ry),0,0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),7)[...,None]; R[:]=R*(1-m)+P*m
flicken(793,1014,200,96,np.roll(R,-190,0)); flicken(193,1143,146,86,R[:,::-1].copy()); R=R.astype(np.uint8)
def teppich(x,y,rx,ry,c):
    ng=lambda f,n=16:np.array([(x+rx*f*np.cos(j*2*np.pi/n+.1),y+ry*f*np.sin(j*2*np.pi/n+.1)) for j in range(n)]); p=lambda q:[np.round(q*16).astype(np.int32)]
    sh=np.zeros(R.shape[:2],np.uint8); cv2.fillPoly(sh,p(ng(1.03)+[0,9]),255,cv2.LINE_AA,4); R[:]=(R*(1-.35*cv2.GaussianBlur(sh,(0,0),5)[...,None]/255)).astype(np.uint8)
    for f,cc in ((1,(20,32,66)),(.975,c),(.86,(196,226,244)),(.82,tuple(int(v*.86) for v in c))): cv2.fillPoly(R,p(ng(f)),cc,cv2.LINE_AA,4)
    q=ng(.82); 
    for j in range(16): h=.93+.1*np.cos((j+.5)*np.pi/8+2.4); cv2.fillPoly(R,p(np.array([q[j],q[(j+1)%16],(x,y)])),tuple(int(min(255,v*.86*h)) for v in c),cv2.LINE_AA,4)
for x,y,c in ((405,928,(66,72,176)),(765,918,(120,112,52)),(275,1355,(66,72,176)),(765,1355,(120,112,52))): teppich(x,y,178,58,c)
webp('cafe-raum-hoch',R,84)
