import cv2, numpy as np
exec(open('kopf.py').read().split("# gelber Hintergrund")[0].replace("(357,345),(345,352),(318,356),(290,352),(262,348),(235,338),(212,328),(190,316),(172,300),(163,280),(161,255)","(358,366),(320,372),(285,368),(250,362),(222,348),(196,334),(172,318),(158,285),(158,255)"))
hsv=cv2.cvtColor(W,cv2.COLOR_BGR2HSV); G=cv2.cvtColor(W,cv2.COLOR_BGR2GRAY)
flood=W.copy(); fm=np.zeros((W.shape[0]+2,W.shape[1]+2),np.uint8)
for s in ((5,5),(5,700),(600,60),(1000,600),(640,250)): cv2.floodFill(flood,fm,s,(0,0,0),(5,5,5),(5,5,5),4|cv2.FLOODFILL_MASK_ONLY|(255<<8))
m[fm[1:-1,1:-1]>0]=0
unten=np.zeros_like(m,bool); unten[int(235*F):]=True
tuch=(W[...,0].astype(int)-W[...,2]>8)&(G<110)&unten; tuch=cv2.morphologyEx(tuch.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25)))>0   # Sternentuch samt Sternen
tuch&=np.arange(W.shape[0])[:,None]>int(262*F)
m[tuch]=0
stab=(hsv[...,0]<20)&(hsv[...,1]>110)&(hsv[...,2]<200); stab[:, :int(352*F)]=False; m[cv2.dilate(stab.astype(np.uint8),np.ones((3,3)))>0]=0
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))); n,l,st,_=cv2.connectedComponentsWithStats((m>0).astype(np.uint8)); m=np.where(l==1+st[1:,4].argmax(),255,0).astype(np.uint8)
m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),1.1); x0,y0,w,h=cv2.boundingRect((m>40).astype(np.uint8)); K=np.dstack([W,m])[y0:y0+h,x0:x0+w].astype(np.float32); print('kopf',K.shape)
# --- Posenbogen doppelt so groß, blauen Grund freistellen
Z=2; B=cv2.resize(P,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC); hb=cv2.cvtColor(B,cv2.COLOR_BGR2HSV)
def ueber(ziel,al,bild,bal): a=bal[...,None]; return ziel*(1-a)+bild*a, al+(1-al)*bal
def lege(K,s,x,y,form,w=0):
    M=np.float32([[s,0,x],[0,s,y]])
    if w: R=cv2.getRotationMatrix2D((K.shape[1]/2,K.shape[0]/2),w,s); R[:,2]+=[x+(s-1)*K.shape[1]/2,y+(s-1)*K.shape[0]/2]; M=R
    pm=K.copy(); pm[...,:3]*=pm[...,3:]/255; o=cv2.warpAffine(pm,M,(form[1],form[0]),flags=cv2.INTER_AREA if s<.6 else cv2.INTER_LINEAR); a=o[...,3:]/255; return np.where(a>.003,o[...,:3]/np.maximum(a,.003),0),a[...,0]
k=lambda X,Y:(X/1.8*Z,(Y/1.8+200)*Z)   # Koordinaten der Ansicht posen3.png -> Arbeitsbild
def braun(): return ((hb[...,0]>4)&(hb[...,0]<24)&(hb[...,1]>85))
out=B.astype(np.float32).copy(); weg=np.zeros(B.shape[:2],np.uint8)
koepfe=np.zeros(B.shape[:2])
def tausch(alt,stabx,s,X,Y,w=0):
    """alt: Vieleck um den alten Kopf, stabx: Streifen des Stabs (bleibt vorn), s/X/Y/w: Lage des neuen Kopfes"""
    global out
    A=np.zeros(B.shape[:2],np.uint8); cv2.fillPoly(A,[np.array([k(*p) for p in alt]).astype(int)],255)
    S=np.zeros_like(A); cv2.fillPoly(S,[np.array([k(*p) for p in stabx]).astype(int)],255); S=cv2.GaussianBlur(S,(0,0),1)/255.
    f=lege(K,s*Z/1.8,*k(X,Y),B.shape[:2],w); vorher=out.copy()
    grund=np.array([232,193,128],np.float32); out[(A>0)]=grund; yy=np.arange(B.shape[0])[:,None]; out[(A>0)&(yy>k(0,290)[1])]=np.array([72,40,30],np.float32); weg[(A>0)]=255; weg[(A>0)&(yy>k(0,290)[1])]=0; global koepfe; koepfe=np.maximum(koepfe,np.maximum(A/255.,f[1]))
    out=out*(1-f[1][...,None])+f[0]*f[1][...,None]; out=out*(1-S[...,None])+vorher*S[...,None]
    weg[f[1]>.5]=0; weg[S>.5]=0
# Fell heller und weniger gelb, passend zu den Körpern
g=K[...,:3]/255; hell=g.max(2,keepdims=True); satt=(hell-g.min(2,keepdims=True)); mix=np.clip((hell-.45)/.3,0,1)*np.clip((.34-satt)/.12,0,1)
fell=np.clip(g*np.array([1.115,1.055,1.03]),0,1)**.93; K[...,:3]=(g*(1-mix)+fell*mix)*255
FROH=K.copy()
# Traurig: Lächeln wegnehmen, Mundwinkel nach unten
T=K[...,:3].clip(0,255).astype(np.uint8); mm=np.zeros(T.shape[:2],np.uint8)
MUND=np.array([(284,322),(300,336),(325,342),(350,338),(368,322),(376,302),(384,318),(396,326),(410,322),(416,312)]); cv2.polylines(mm,[MUND],False,255,15); cv2.ellipse(mm,(396,310),(24,20),0,0,360,255,-1); mm[:293]=0
T=cv2.inpaint(T,mm,9,cv2.INPAINT_TELEA); T4=cv2.resize(T,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)
def bogen(p,d):
    p=np.array(p,float); t=np.linspace(0,1,60)[:,None]; q=(1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]; cv2.polylines(T4,[(q*4).astype(int)],False,(28,36,58),d,cv2.LINE_AA)
bogen([(376,292),(376,300),(376,308),(377,315)],11); bogen([(322,352),(336,322),(360,314),(377,315)],13); bogen([(377,315),(392,314),(404,320),(412,338)],13)
TRAURIG=K.copy(); TRAURIG[...,:3]=cv2.resize(T4,(T.shape[1],T.shape[0]),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    K=TRAURIG
    tausch([(160,60),(200,60),(270,95),(320,72),(400,92),(450,42),(476,50),(474,120),(462,170),(488,250),(478,395),(380,392),(290,384),(225,335),(192,280),(196,210),(170,160)],
           [(486,0),(536,0),(546,90),(520,180),(500,300),(500,504),(466,504),(468,300),(488,170)],.80,136,44,-2)
    K=FROH
    tausch([(708,100),(800,112),(870,92),(950,108),(985,55),(1026,80),(1022,150),(1075,205),(1060,300),(1048,372),(1000,372),(965,384),(900,374),(850,345),(800,300),(778,262),(775,235),(735,215),(712,160)],
           [(1066,0),(1112,0),(1118,90),(1100,170),(1092,300),(1090,504),(1050,504),(1052,300),(1064,180)],.80,712,42,-4)
    tausch([(1325,65),(1420,72),(1500,80),(1575,105),(1640,55),(1660,70),(1650,200),(1640,340),(1600,372),(1500,380),(1420,355),(1365,322),(1352,300),(1312,262),(1350,215),(1335,130)],
           [(1636,0),(1682,0),(1688,60),(1680,150),(1660,230),(1662,504),(1622,504),(1622,250),(1640,150)],.775,1303,58,2)
    np.savez_compressed('neu.npz',out=out.astype(np.float32),weg=weg,koepfe=koepfe.astype(np.float32))
    cv2.imwrite('neu.png',out.clip(0,255).astype(np.uint8)); cv2.imwrite('neu-schau.png',cv2.resize(out[400:960].clip(0,255).astype(np.uint8),None,fx=.9,fy=.9))
