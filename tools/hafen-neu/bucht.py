import cv2,numpy as np
from PIL import Image
o=np.array(Image.open('/home/claude/ka/neu/bucht-K.png').convert('RGB')); h,w=o.shape[:2]; H=cv2.cvtColor(o,cv2.COLOR_RGB2HSV); f=np.float32
m=((H[...,0]>92)&(H[...,0]<118)&(H[...,2]>120)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m); m=(l==1+s[1:,4].argmax()).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(1-m)
K=lambda v:int(v*w/590); bj=np.zeros((h,w),np.uint8)
for x,y in ((377,78),(434,227)): cv2.circle(bj,(K(x),K(y)),K(13),1,-1)   # Bojen weg, dort steht der Steg
o=cv2.inpaint(o,bj,9,cv2.INPAINT_TELEA); klein=[i for i in range(1,n) if s[i,4]<9000]
for i in klein:
    if bj[l==i].mean()>.5: m[l==i]=1
m[bj>0]=1
ziel=np.array([112,180,226],f); ist=o[m>0].mean(0); print('Wasser',ist)
W=(o.astype(f)-ist)*1.15+ziel; a=cv2.GaussianBlur(m.astype(f),(0,0),1.1)[...,None]; R=W*a+o*(1-a)
R=cv2.resize(R.clip(0,255).astype(np.uint8),(2160,1512),interpolation=cv2.INTER_LANCZOS4).astype(f); R=(R+.6*(R-cv2.GaussianBlur(R,(0,0),1.6))).clip(0,255).astype(np.uint8)
Image.fromarray(R).save('/home/claude/kat-arena/bilder/hafen-bucht.webp',quality=86,method=6); Image.fromarray(R).resize((1080,756)).save('/tmp/bu.png')