# Fischteich hochkant: der gemalte Korb kleiner und tiefer (Johannes 28.12.2026), damit weder Fische noch Kätzchen Brett und Knöpfe verdecken -> bilder/spiel-hafen.webp
# Korb ausschneiden, Stegbretter dahinter zeilenweise von links und rechts ergänzen, Korb mit K verkleinert auf BODEN setzen. Gleiche Werte in js/dorf.js (ORT.hafen).
import cv2, numpy as np
K,BODEN,MX=.70,1318,408
A=cv2.imread('docs/bilder/kulissen/hafen-original.jpg'); H,W=A.shape[:2]
m=np.full((H,W),2,np.uint8); m[:]=0; m[966:1296,226:592]=3; e=np.zeros((H,W),np.uint8); cv2.ellipse(e,(408,1076),(158,84),0,0,360,1,-1); cv2.fillPoly(e,[np.int32([[262,1110],[552,1110],[520,1255],[470,1276],[350,1276],[298,1250]])],1); m[e==1]=1
b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(A,m,None,b,f,6,cv2.GC_INIT_WITH_MASK); M=((m==1)|(m==3)).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(M); M=(l==1+np.argmax(s[1:,4])).astype(np.uint8); M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((9,9))); M=cv2.morphologyEx(M,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
B=A.astype(np.float32).copy(); E=np.ones((H,W),np.uint8); E[:1072]=0; cv2.ellipse(E,(408,1074),(176,100),0,180,360,1,-1); N=M*E; D=cv2.dilate(M,np.ones((19,19))); M=N
rng=np.random.default_rng(3); maser=cv2.resize(rng.normal(0,1,(H//2,14)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); maser=cv2.GaussianBlur(maser,(0,0),1.1); x=np.arange(W)
rand=lambda y:np.where(D[y])[0]
F=np.zeros((H,W,3),np.float32)
for y in range(H):   # Farbe der Bretterzeile direkt links vom Korb, dazu Maserung
    r=rand(y)
    if len(r): F[y]=A[y,max(213,r[0]-34):r[0]-1].astype(np.float32).mean(0)*(1+.022*maser[y])[:,None]
w=cv2.GaussianBlur(cv2.dilate(D,np.ones((9,9))).astype(np.float32),(0,0),4)[...,None]; w=np.where((F.sum(2)>0)[...,None],np.clip(w*1.6,0,1),0); w=np.maximum(w,D[...,None]*(F.sum(2)>0)[...,None]); B=A*(1-w)+F*w
ys,xs=np.where(M); y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7; a=cv2.GaussianBlur(cv2.erode(M,np.ones((3,3))).astype(np.float32),(0,0),.9)[y0:y1,x0:x1]; c=A[y0:y1,x0:x1].astype(np.float32)
g=(int((x1-x0)*K),int((y1-y0)*K)); q=cv2.resize(np.dstack([c*a[...,None],a]),g,interpolation=cv2.INTER_AREA); X=int(MX-(408-x0)*K); Y=BODEN-g[1]
S=np.zeros((H,W),np.float32); cv2.ellipse(S,(MX+10,BODEN-24),(int(g[0]*.42),int(30*K)+8),0,0,360,.62,-1); B*=1-cv2.GaussianBlur(S,(0,0),9)[...,None]
T=B[Y:BODEN,X:X+g[0]]; T[:]=T*(1-q[...,3:])+q[...,:3]
cv2.imwrite('bilder/spiel-hafen.webp',B.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
print('Umrechnung: x =',round(X-x0*K,1),'+',K,'* x, y =',round(Y-y0*K,1),'+',K,'* y; Korb oben',Y); cv2.imwrite('/tmp/m.png',np.hstack([A[900:1400],cv2.cvtColor(M*255,cv2.COLOR_GRAY2BGR)[900:1400],B[900:1400].clip(0,255).astype(np.uint8)]))
