import cv2, numpy as np
V='/home/claude/kat-arena/docs/bilder/figuren/'
W=cv2.imread(V+'wolke.jpg'); P=cv2.imread(V+'wolke-posen.jpg'); F=1024/527
# --- Wolkes Kopf ausschneiden (Koordinaten im 527er Bild)
poly=np.array([(166,234),(150,222),(134,185),(133,148),(150,146),(182,152),(210,164),(232,150),(255,148),(290,160),(302,150),(325,136),(343,133),(349,150),(347,180),(341,205),(356,232),(362,250),(362,300),(357,345),(345,352),(318,356),(290,352),(262,348),(235,338),(212,328),(190,316),(172,300),(163,280),(161,255)],float)*F
m=np.zeros(W.shape[:2],np.uint8); cv2.fillPoly(m,[poly.astype(int)],255)
# gelber Hintergrund und Stab raus
gc=np.where(m>0,cv2.GC_PR_FGD,cv2.GC_BGD).astype(np.uint8); hsv=cv2.cvtColor(W,cv2.COLOR_BGR2HSV)
bg=W[40:60,20:200].reshape(-1,3).mean(0); d=np.abs(W.astype(float)-bg).max(2)
flood=W.copy(); fm=np.zeros((W.shape[0]+2,W.shape[1]+2),np.uint8)
for s in ((5,5),(5,700),(600,60),(1000,600),(640,250)): cv2.floodFill(flood,fm,s,(0,0,0),(5,5,5),(5,5,5),4|cv2.FLOODFILL_MASK_ONLY|(255<<8))
aussen=fm[1:-1,1:-1]>0
m[aussen]=0
stab=(hsv[...,0]<20)&(hsv[...,1]>110)&(hsv[...,2]<200); stab[:, :int(352*F)]=False; m[cv2.dilate(stab.astype(np.uint8),np.ones((3,3)))>0]=0
n,l,st,_=cv2.connectedComponentsWithStats((m>0).astype(np.uint8)); m=np.where(l==1+st[1:,4].argmax(),255,0).astype(np.uint8)
m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),1.2)
x,y,w,h=cv2.boundingRect((m>40).astype(np.uint8)); K=np.dstack([W,m])[y:y+h,x:x+w]; cv2.imwrite('kopf.png',K); print(K.shape,(x,y))
z=np.full((h,w,3),(200,120,60),float); a=K[...,3:]/255; z=z*(1-a)+K[...,:3]*a; cv2.imwrite('kopf-schau.png',z)
cv2.imwrite('posen3.png',cv2.resize(P[200:480],None,fx=1.8,fy=1.8))
