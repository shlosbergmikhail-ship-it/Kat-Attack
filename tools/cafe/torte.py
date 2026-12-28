# python3 tools/cafe/torte.py (im Spielordner) -> bilder/brett-cafe.webp. Tortenrand für das Café-Brett: Sahnetupfen, Erdbeeren, Beeren und Schokoröllchen einzeln aus dem Entwurf geholt und gleichmäßig verteilt
import cv2,numpy as np,sys
def rahmen(quelle,ziel):
    B=cv2.imread(quelle).astype(np.float32); W,U=1200,30; N=W+2*U; k=.76*2; G=N*2; k0=k  # doppelt groß rechnen, dann verkleinern
    hsv=cv2.cvtColor(B.astype(np.uint8),cv2.COLOR_BGR2HSV); H,Sa,V=[hsv[...,i].astype(int) for i in range(3)]
    def sprite(x0,y0,x1,y1,m,weich=.8,gr=1.):
        m=m[y0:y1,x0:x1].astype(np.float32); a=cv2.GaussianBlur(m,(0,0),weich)[...,None]; s=np.dstack([B[y0:y1,x0:x1]*a,a*255]); return cv2.resize(s,None,fx=k*gr,fy=k*gr,interpolation=cv2.INTER_CUBIC).clip(0,255)
    def ell(cx,cy,rx,ry): m=np.zeros(B.shape[:2],np.uint8); cv2.ellipse(m,(cx,cy),(rx,ry),0,0,360,1,-1); return m
    def farbe(box,bed,d=7):
        x0,y0,x1,y1=box; m=np.zeros(B.shape[:2],np.uint8); m[y0:y1,x0:x1]=bed[y0:y1,x0:x1]; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8)); _,l,s,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(s[1:,4])).astype(np.uint8); return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(d,d)))
    rot=((H<6)|(H>172))&(Sa>150)&(V>120); gruen=(H>28)&(H<75)&(Sa>110)
    tupf=sprite(455,112,560,242,ell(507,177,45,57)); tupf[...,1]=np.minimum(tupf[...,1],np.maximum(tupf[...,0],tupf[...,2])); beere=sprite(330,150,385,205,ell(357,178,20,20)); braun=(V<150)&(Sa>90)&(H<18)
    stab=sprite(405,130,460,212,farbe((408,132,458,210),braun,5)); beer=farbe((108,100,258,252),rot|gruen,7); erd=sprite(100,95,262,256,beer); erdk=sprite(100,95,262,256,beer,gr=.66)
    Z=np.zeros((G,G,4),np.float32)
    def auf(m,cx,cy,dreh=0,schatten=0):
        if dreh: h,w=m.shape[:2]; r=int(np.hypot(h,w))+2; M=cv2.getRotationMatrix2D((w/2,h/2),dreh,1); M[:,2]+=(r-np.array([w,h]))/2; m=cv2.warpAffine(m,M,(r,r),flags=cv2.INTER_LINEAR)
        h,w=m.shape[:2]; x,y=int(round(cx-w/2)),int(round(cy-h/2)); X0,Y0=max(0,x),max(0,y); X1,Y1=min(G,x+w),min(G,y+h); m=m[Y0-y:Y1-y,X0-x:X1-x]
        if schatten: a=cv2.GaussianBlur(m[...,3],(0,0),5)*.4/255; a=np.roll(a,7,0)[...,None]; Z[Y0:Y1,X0:X1,:3]*=1-a
        a=m[...,3:]/255; Z[Y0:Y1,X0:X1]=m+Z[Y0:Y1,X0:X1]*(1-a)
    # Schokoglasur: welliger Rand, innen bis kurz unter die Sahne
    n=720; t=np.linspace(0,1,n,endpoint=False); o=2*U; w=2*W; seite=lambda ph:o-4+7*np.sin(t*2*np.pi*3+ph)+4*np.sin(t*2*np.pi*7+ph*2.3)*1
    fen=np.minimum(1,np.minimum(t,1-t)*14); P=[]
    for s in range(4):
        q=np.stack([o+w*t,o+(seite(s*1.7)-o)*fen],1); c=G/2; a=s*np.pi/2; R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]]); P.append((q-c)@R+c)
    P=np.concatenate(P); I=o+int(127*k); poly=lambda p:[np.round(p*16).astype(np.int32)]; M=np.zeros((G,G),np.uint8); cv2.fillPoly(M,poly(P),255,cv2.LINE_AA,4); M=cv2.GaussianBlur(M,(0,0),9); M=((M.astype(np.float32)-100)*6).clip(0,255); M[I:G-I,I:G-I]=0
    d=cv2.distanceTransform((M>128).astype(np.uint8),cv2.DIST_L2,5); aussen=np.zeros((G,G),np.uint8); aussen[:]=(M>128); aussen[I:G-I,I:G-I]=1; d=cv2.distanceTransform(cv2.copyMakeBorder(aussen,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1]
    c0=np.array([22,44,92.]); f=np.ones((G,G),np.float32); yy,xx=np.mgrid[0:G,0:G]/G; licht=np.clip(1.12-.35*(xx+yy)/2,.8,1.15); f*=licht; col=c0[None,None]*f[...,None]; glanz=np.exp(-((d-17)/4.5)**2)*(licht>.93)*.55; col+=glanz[...,None]*np.array([60,92,125]); col[d<6]=[14,22,40]; Z[...,:3]=col*(M[...,None]/255); Z[...,3]=M
    a0=o+(185-107)*k; n=18; st=(G-2*a0)/n; mitte=o+76*k
    deko={3:'b',5:'s',7:'bb',9:'e',11:'bb',13:'s',15:'b'}
    global_=[]
    for s in range(4):
        for i in range(n+1):
            u=a0+i*st; x,y={0:(u,mitte),1:(G-mitte,u),2:(G-u,G-mitte),3:(mitte,G-u)}[s]; global_.append((s,i,x,y))
    for s,i,x,y in global_:
        if i<n: auf(tupf,x,y,-90*s+(i*0))
    for s,i,x,y in global_:
        e=deko.get(i) if i<n else None
        if e=='b': auf(beere,x,y,0,1)
        if e=='s': auf(stab,x,y,(i*37+s*50)%180-40,1)
        if e=='bb': auf(beere,x-14,y-9,0,1); auf(beere,x+16,y+10,0,1)
        if e=='e' and s in (1,2,3): auf(erdk,x,y,{1:-20,2:-45,3:20}[s],1)
        if i==0: auf(erd,x+(6 if s in (0,3) else -6),y+(6 if s<2 else -6),-90*s,1)
    Z=cv2.resize(Z,(N,N),interpolation=cv2.INTER_AREA).clip(0,255); Z[...,:3]=np.where(Z[...,3:]>0,Z[...,:3]*255/np.maximum(Z[...,3:],1),0); cv2.imwrite(ziel,Z.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
if __name__=='__main__': rahmen('docs/bilder/figuren/cafe/torte.jpg','bilder/brett-cafe.webp')
