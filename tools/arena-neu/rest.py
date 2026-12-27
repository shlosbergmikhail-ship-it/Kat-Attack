# Arena und Landkarte aus Scenario Starter (27.12.): Tore, Podest, Schachrasen, drei Orte
import sys,cv2,numpy as np; sys.path[:0]=['/home/claude/ka/kick','/home/claude/ka/hneu']; import cut
from teile import bb,hoch,breit,sich
from PIL import Image,ImageDraw,ImageFilter
R='/home/claude/kat-arena/'
def gross(im):
    a=np.array(im); n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype(np.uint8)); keep=l==1+st[1:,4].argmax(); a[...,3]=np.where(cv2.dilate(keep.astype(np.uint8),np.ones((3,3)))>0,a[...,3],0); return bb(Image.fromarray(a))
# --- Tor: Schein der Laterne neu malen, weil er im Bild mit dem Magenta vermischt ist
q=Image.open('iETr68sR.png').convert('RGB'); a=np.array(q); f=1024/456
im=cut.frei('iETr68sR.png',False)
T=np.array(im); H,W=T.shape[:2]; PL=[(618,82),(636,82),(655,95),(668,114),(681,119),(684,136),(698,151),(698,161),(689,166),(695,195),(688,224),(699,234),(697,249),(664,256),(630,250),(622,238),(634,222),(626,195),(634,166),(625,158),(628,148),(643,135),(645,118),(636,102)]
pm=Image.new('L',(W*4,H*4)); ImageDraw.Draw(pm).polygon([(x*1.0095*4,y*1.0095*4) for x,y in PL],fill=255); pm=np.array(pm.resize((W,H),Image.LANCZOS))>110; aus=~pm; aus[:,:654]=False; aus[335:]=False
t_=T.astype(int); aus|=(t_[...,2]>t_[...,1]-8)&(t_[...,0]>t_[...,1]+35)&(np.arange(W)[None,:]>652)&(np.arange(H)[:,None]<335)
rosa=(T[...,3]<150); rosa[:,:535]=False; rosa[:,600:]=False; rosa[260:]=False; T[rosa,3]=0
yy,xx=np.mgrid[0:H,0:W]; r=np.hypot(xx-668,(yy-192)); G=np.clip(1-r/118,0,1)**1.5*190
kern=(~aus)&(xx>=650)&(yy<330); T=T.astype(np.float32); T[aus]=0; T[aus,:3]=(255,206,96); T[...,3]=np.where(aus,G,T[...,3]); T=T.clip(0,255).astype(np.uint8)
TOR=Image.fromarray(T); TOR.save('tor-roh.png'); sich(breit(TOR,560),'karte-katzenkick')
t=Image.open(R+'docs/bilder/figuren/tatze-lacht.png').convert('RGBA'); t=bb(t); print('Tatze',t.size)
M=TOR.transpose(Image.FLIP_LEFT_RIGHT); t=hoch(t,400); X,Y=494,512
sh=Image.new('RGBA',M.size); ImageDraw.Draw(sh).ellipse((X-8,Y-20,X+100,Y+8),fill=(80,44,16,120)); M.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5))); M.alpha_composite(t,(X-t.width//2,Y-t.height)); M.save('torwart.png'); sich(breit(M,560),'karte-torwart')
# --- Podest
p=cut.frei('ysHkLFBL.png',False); p=breit(bb(p),420); sich(p,'karte-podest'); print('podest',p.size)
# --- Orte
S=Image.new('RGBA',(1200,420))
for i,n in enumerate(('hYKfHyu2','bYGdyguw','5n5u2UiW')):
    b=gross(cut.frei(n+'.png',False)); k=min(384/b.width,416/b.height); b=b.resize((round(b.width*k),round(b.height*k)),Image.LANCZOS); S.alpha_composite(b,(i*400+(400-b.width)//2,418-b.height)); print(n,b.size)
sich(S,'karte-orte')
# --- Schachrasen: gemalter Rasen, acht mal acht Felder hell und dunkel gemäht
g=np.array(gross(cut.frei('sBRRdJpp.png',False)).resize((1040,1040),Image.LANCZOS)).astype(np.float32); C,al=g[...,:3],g[...,3]/255
N=1040; r0=34; feld=(N-2*r0)/8; yy,xx=np.mgrid[0:N,0:N].astype(np.float32); rng=np.random.default_rng(4); fl=lambda s,a:(lambda z:z/z.std()*a)(cv2.GaussianBlur(rng.normal(0,1,(N,N)).astype(np.float32),(0,0),s))
u=np.clip((xx+fl(3,2)-r0)/feld,0,7.999).astype(int); v=np.clip((yy+fl(3,2)-r0)/feld,0,7.999).astype(int); m=((u+v)%2==0).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),2)[...,None]
C=C-cv2.GaussianBlur(C*al[...,None],(0,0),60)/np.maximum(cv2.GaussianBlur(al,(0,0),60),.05)[...,None]+C.reshape(-1,3)[al.ravel()>.9].mean(0); hell,dkl=C*1.10+np.array([14,8,6]),C*.86; C=(hell*m+dkl*(1-m)).clip(0,255)
A=cv2.imread(R+'bilder/arena-karte.webp').astype(np.float32); H,W=A.shape[:2]; X0,Y0,X1,Y1=360,212,720,548
z=lambda x:cv2.resize(x,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA); c=np.zeros((H,W,3),np.float32); w=np.zeros((H,W),np.float32); c[Y0:Y1,X0:X1]=z(C*al[...,None])[...,::-1]; w[Y0:Y1,X0:X1]=z(al)
sch=cv2.GaussianBlur(np.roll(w,(4,3),(0,1)),(0,0),4)*.28; O=A*(1-sch[...,None]*(1-w[...,None])); O=O*(1-w[...,None])+c; cv2.imwrite(R+'bilder/arena-schachrasen.webp',O.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
