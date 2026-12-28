# Schlosshof als Brettrahmen des Königshofs (Scenario, 28.12.2026) -> bilder/brett-hof.webp, dazu die Fanfare -> bilder/fanfare.webp
# Mauer aus einem Stück mit zwei Zinnen (hof-mauer), Türme aus hof-tuerme. Maße: Rahmen außen 1200, Mauer HR, Türme ragen U über; in spiele.css: --hr = 5 % der Brettbreite
import sys, cv2, numpy as np
sys.path.insert(0,'tools/hof-neu'); import einbau_teile as T
F='docs/bilder/figuren/bretter/'; W,HR,U,PD=1200,60,34,112; N=W+2*U
def magenta(B): k=np.minimum(B[...,0],B[...,2])-B[...,1]; return 1-np.clip((k-12)/40,0,1)
A=cv2.imread(F+'hof-mauer.jpg').astype(np.float32); s=A[87:190,424:564]; a=magenta(s)*(np.arange(103)<24)[:,None]+(np.arange(103)>=24)[:,None]; s=np.dstack([s*a[...,None],a]); k=cv2.resize(s,(80,HR),interpolation=cv2.INTER_AREA); S=np.hstack([k]*15)
S[-1:,:,:3]*=.55; S[-2:-1,:,:3]*=.8
R=np.zeros((N,N,4),np.float32); yy,xx=np.mgrid[0:HR,0:W]; geh=((xx>=yy)&(xx<W-yy)).astype(np.float32)[...,None]
for i in range(4):
    X=np.zeros((N,N,4),np.float32); X[U:U+HR,U:U+W]=S*geh*np.float32([(1,.95,.9,.97)[i]]*3+[1]); X=np.rot90(X,-i); R=X+R*(1-X[...,3:])
C=cv2.imread(F+'hof-tuerme.jpg').astype(np.float32); M=U+22
def turm(cx,cy):
    r=112; P=C[cy-r:cy+r,cx-r:cx+r]; y,x=np.mgrid[-r:r,-r:r]; m=np.clip(107.5-np.hypot(x,y),0,1)*np.where(np.hypot(x,y)>98,magenta(P),1); g=int(round(2*r*PD/214)); return cv2.resize(np.dstack([P*m[...,None],m]).astype(np.float32),(g,g),interpolation=cv2.INTER_AREA)
E=[(171,171,M,M),(851,172,N-M,M),(169,834,M,N-M),(849,836,N-M,N-M)]; sch=np.zeros((N,N),np.float32)
for _,_,x,y in E: cv2.circle(sch,(x+5,y+9),PD//2,1,-1)
R[...,:3]*=1-.42*cv2.GaussianBlur(sch,(0,0),6)[...,None]
for cx,cy,x,y in E:
    Q=turm(cx,cy); g=Q.shape[0]; X0,Y0=x-g//2,y-g//2; Z=np.zeros((N,N,4),np.float32); a0,b0=max(0,X0),max(0,Y0); a1,b1=min(N,X0+g),min(N,Y0+g); Z[b0:b1,a0:a1]=Q[b0-Y0:b1-Y0,a0-X0:a1-X0]; R=Z+R*(1-Z[...,3:])
O=np.dstack([R[...,:3]/np.maximum(R[...,3:],1e-3),R[...,3]*255]).clip(0,255).round().astype(np.uint8); cv2.imwrite('bilder/brett-hof.webp',O,[cv2.IMWRITE_WEBP_QUALITY,90])
K=T.frei('bretter/hof-fanfare'); g=K[...,1]-np.maximum(K[...,0],K[...,2]); gr=cv2.dilate(((g>9)&(K[...,3]>.5)).astype(np.uint8),np.ones((3,3))); K*=(1-cv2.GaussianBlur(gr.astype(np.float32),(0,0),.8))[...,None]   # Grün in den Windungen der Trompete
ys,xs=np.where(K[...,3]>.4); k=300/(ys.max()-ys.min()); b=int((xs.max()-xs.min())*k)+6; T.webp('fanfare',T.ebene(K,b,306,[[k,0,3-xs.min()*k],[0,k,3-ys.min()*k]]),90); print(b)
