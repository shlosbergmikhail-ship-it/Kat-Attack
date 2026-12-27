# Drei Szenen vor "Zum Thron!" aus Scenario Starter (27.12.)
import numpy as np,cv2
from PIL import Image
O='/home/claude/kat-arena/bilder/k1-thron-'
def raus(im,n): im.resize((960,720),Image.LANCZOS).save(f'{O}{n}.webp',quality=86,method=6)
raus(Image.open('vTKGyUtV.png').convert('RGB'),1); raus(Image.open('jfzxaRi5.png').convert('RGB'),2)
a=np.array(Image.open('ESkYQyNm.png').convert('RGB')).astype(np.float32); L=a.mean(2); z=np.zeros(L.shape,np.uint8); z[705:830,360:750]=1
m=((L<62)&(z>0)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m); m=(l==1+s[1:,4].argmax()).astype(np.uint8)
k=cv2.convexHull(np.argwhere(m>0)[:,::-1].astype(np.int32)); (cx,cy),(w,h),r=cv2.fitEllipse(k); print(cx,cy,w,h,r)
e=np.zeros(L.shape,np.uint8); cv2.ellipse(e,((cx,cy),(w+10,h+10),r),255,-1); boden=cv2.inpaint(a.astype(np.uint8),e,5,cv2.INPAINT_TELEA).astype(np.float32); boden=np.where(e[...,None]>0,cv2.GaussianBlur(boden,(0,0),45),a)
w_=cv2.GaussianBlur((e/255.).astype(np.float32),(0,0),5)[...,None]; a=boden*(1-w_*np.array([.52,.5,.48])); raus(Image.fromarray(a.clip(0,255).astype(np.uint8)),3)
