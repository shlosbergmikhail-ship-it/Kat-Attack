# Turm 2 bekommt das Erdgeschoss mit Tür von Turm 3; Lampe aus, Dach grau wie in den Szenenbildern
import numpy as np,cv2
a=cv2.imread('/home/claude/ka/turm/g/MXEcGxZo.png').astype(np.float32); b=cv2.imread('/home/claude/ka/turm/g/ZJaC4B4S.png').astype(np.float32); s=740/750.; q=2341/1024.; h0=4096/q
Xa=lambda v:150+v/s; Ya=lambda v:1330+v/s
la,ra=Xa(72),Xa(641); lb,rb=Xa(845-750),Xa(1366-750); k=(ra-la)/(rb-lb); ca,cb=(la+ra)/2,(lb+rb)/2
# Kante des Holzbodens: außen / Mitte
ya=lambda x: Ya(228)-(Ya(228)-Ya(204))*((x-ca)/((ra-la)/2))**2
yb=lambda x: Ya(81)-(Ya(81)-Ya(73))*((x-cb)/((rb-lb)/2))**2
unten=int((h0-Ya(81))*k); H=int((int(Ya(228))+unten)*q); W=2341
xx,yy=np.meshgrid(np.arange(W,dtype=np.float32)/q,np.arange(H,dtype=np.float32)/q); sx=cb+(xx-ca)/k; xk=np.clip(xx,la-6,ra+6); d=np.maximum(yy-ya(xk),-400); sy=yb(np.clip(sx,lb-5,rb+5))+d/k; ausw=(xx<la-8)|(xx>ra+8); sy=np.where(ausw&(sy<1440),1440-np.abs(1440-sy)*.35,sy)
B=cv2.remap(b,(sx*q).astype(np.float32),(sy*q).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
A=np.zeros((H,W,3),np.float32); A[:4096]=a; A[4096:]=a[-1]
innen=(xx>la-4)&(xx<ra+4); m=(yy>ya(xk)).astype(np.float32); aus=np.clip((yy-(ya(np.full_like(xx,la))-90))/90,0,1); m=np.where(innen,m,aus); m=cv2.GaussianBlur(m,(0,0),1.6)[...,None]
o=A*(1-m)+B*m
hsv=cv2.cvtColor(o.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); h,sa,v=[hsv[...,i] for i in range(3)]
rot=((h<9)|(h>170))&(sa>120)&(yy<330)|((h<12)|(h>160))&(sa>70)&(yy<200); rot=cv2.GaussianBlur(cv2.dilate(rot.astype(np.uint8),np.ones((7,7))).astype(np.float32),(0,0),2); hsv[...,0]=np.where(rot>.3,112,h); hsv[...,1]=sa*(1-rot)+42*rot; hsv[...,2]=v*(1-.35*rot)
glas=(yy>140)&(yy<308)&(xx>395)&(xx<630)&(v>95)&(((h>70)&(h<108)&(sa>18))|(v>215)); glas=cv2.GaussianBlur(cv2.morphologyEx(glas.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((11,11))).astype(np.float32),(0,0),2.4)
hsv[...,0]=np.where(glas>.3,108,hsv[...,0]); hsv[...,1]=hsv[...,1]*(1-glas)+110*glas; hsv[...,2]=hsv[...,2]*(1-glas)+(26+hsv[...,2]*.27)*glas
o=cv2.cvtColor(hsv.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR); cv2.imwrite('/home/claude/ka/turm/turm-gross.png',o); print(o.shape)
