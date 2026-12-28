# Wolkes drei Posen (docs/bilder/figuren/wolke-*.jpg, Scenario 28.12.2026) in die vier Szenen setzen -> bilder/k5-start-3, k5-baron-2, k5-dank, k5t-dank
# Aufruf im Spielordner: python3 tools/wolke/einbau.py <Ordner mit den alten Szenen, Stand c5d3be3>
import sys, cv2, numpy as np
ALT=sys.argv[1]; F='docs/bilder/figuren/'
def frei(n):
    B=cv2.imread(F+n+'.jpg'); h,w=B.shape[:2]; G=cv2.bilateralFilter(B,7,20,5); hs=cv2.cvtColor(G,cv2.COLOR_BGR2HSV); fm=np.zeros((h+2,w+2),np.uint8)
    for s in ((3,3),(w-4,3),(3,h-4),(w-4,h-4),(w//2,h-6),(w-4,h//2)): cv2.floodFill(G.copy(),fm,s,(0,0,0),(4,4,4),(4,4,4),4|cv2.FLOODFILL_MASK_ONLY|(255<<8))
    weg=fm[1:-1,1:-1]>0; weg|=(hs[...,0]>33)&(hs[...,0]<80)&(hs[...,1]>70)
    if n=='wolke-strahlt': X=np.zeros((h,w),bool); X[100:420,690:1000]=True; weg|=X&(hs[...,0]>=25)&(hs[...,1]>90)&(hs[...,2]>170)   # Lichtschein auf dem Grün
    m=(~weg).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
    if n=='wolke-strahlt': o5=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7))); m[290:520,745:800]=o5[290:520,745:800]; m[200:420,770:790]=o5[200:420,770:790]   # dünne Reste des Lichtscheins
    k,l,st,_=cv2.connectedComponentsWithStats(m)
    m=np.isin(l,[i for i in range(1,k) if st[i,4]>600]).astype(np.uint8)
    # kleine Löcher in der Figur schließen (Sterne, Glanzpunkte)
    k,l,st,_=cv2.connectedComponentsWithStats(1-m); 
    for i in range(1,k):
        if st[i,4]<120: m[l==i]=1
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))).astype(np.float32),(0,0),1.3); C=B.astype(np.float32); rand=(cv2.erode(m,np.ones((11,11)))==0)
    C[...,1]=np.where(rand,np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])*1.02),C[...,1]); return np.dstack([C*a[...,None],a])
def alte_figur():
    P=cv2.resize(cv2.imread(F+'wolke-posen.jpg'),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); d=np.abs(cv2.GaussianBlur(P,(0,0),1).astype(int)-[232,193,128]).max(2)
    return cv2.dilate((d>24).astype(np.uint8),np.ones((9,9))).astype(np.float32)
FIG=alte_figur()
# Szene: Hintergrund, Lage Hintergrund, alte Figur (Maßstab, Ecke, Streifen im Bogen), neue Pose, Füße x/y, Höhe des Stabs, Helligkeit, Laterne an
SZ={'k5-start-3':('turm-innen',(.938,0,0),(.46,286-60*.46,481-900*.46,0,707),'wolke-traurig',410,686,512,(1,.985,.95),0),
    'k5-baron-2':('turm-innen',(1.151,-218.67,.23),(.42,297-700*.42,504-900*.42,708,1358),'wolke-zeigt',395,688,470,(1,.985,.95),0),
    'k5-dank':('turm-oben',(.938,.06,-.23),(.484,297-1390*.484,468-900*.484,1358,2048),'wolke-strahlt',420,686,525,(1,.98,.93),1),
    'k5t-dank':('turm-tuer',(1.308,-379.66,-284.87),(.484,297-1390*.484,468-900*.484,1358,2048),'wolke-strahlt',420,686,525,(.99,.95,.9),1)}
if __name__=='__main__':
    for n,(hg,(s,x,y),(fs,fx,fy,a,b),pose,px,py,hoch,ton3,licht) in SZ.items():
        S=cv2.imread(f'{ALT}/{n}.webp').astype(np.float32); P=cv2.warpAffine(cv2.imread(F+hg+'.jpg'),np.float32([[s,0,x],[0,s,y]]),(960,720),flags=cv2.INTER_AREA).astype(np.float32)
        nur=FIG.copy(); nur[:,:a]=0; nur[:,b:]=0; alt=cv2.warpAffine(nur,np.float32([[fs,0,fx],[0,fs,fy]]),(960,720)); alt=cv2.dilate((alt>.02).astype(np.uint8),np.ones((7,7))).astype(np.float32)
        fr=(1-cv2.dilate(alt,np.ones((9,9))))[...,None]; w=lambda B:cv2.GaussianBlur(B,(0,0),22); g=w(np.dstack([fr]*3))+1e-3; T=((w(S*fr)/g+4)/(w(P*fr)/g+4)).clip(.4,2.2)
        am=cv2.GaussianBlur(alt,(0,0),2)[...,None]; Q=(P*T).clip(0,255)
        if n=='k5-dank':   # gleicher beleuchteter Hintergrund in Krümels Szene: oberhalb seines Kopfes von dort nehmen
            yy,xx=np.mgrid[:720,:960].astype(np.float32); kl=lambda v:np.clip(v,0,1); o2=np.maximum(kl((258-yy)/10),kl((xx-478)/8)*kl((530-yy)/14))[...,None]   # dort verdeckt Krümel nichts
            S=S*(1-o2)+cv2.imread(f'{ALT}/k5-ende-kruemel.webp')*o2; am=am*(1-o2)
        H=S*(1-am)+Q*am
        K=frei(pose); al=K[...,3]; ys,xs=np.where(al>.5); k=hoch/(ys.max()-ys.min()); mx=(xs.min()+xs.max())/2
        M=np.float32([[k,0,px-mx*k],[0,k,py-ys.max()*k]]); o=cv2.warpAffine(K,M,(960,720),flags=cv2.INTER_AREA)
        sch=np.zeros((720,960),np.float32); cv2.ellipse(sch,(int(px-14),int(py-8)),(118,15),0,0,360,1,-1); H*=1-.34*cv2.GaussianBlur(sch,(0,0),6)[...,None]
        o[...,:3]*=np.array(ton3[::-1],np.float32); Z=H*(1-o[...,3:])+o[...,:3]
        if licht:
            L=M@np.array([835,300,1.]); yy,xx=np.mgrid[:720,:960]; r=np.hypot(xx-L[0],yy-L[1]); gl=(np.exp(-(r/34)**2)*.45+np.exp(-(r/95)**2)*.30)[...,None]*np.array([110,205,255]); Z=255-(255-Z.clip(0,255))*(255-gl.clip(0,255))/255
        cv2.imwrite(f'/tmp/{n}.png',Z.clip(0,255).astype(np.uint8)); cv2.imwrite(f'bilder/{n}.webp',Z.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
    cv2.imwrite('/tmp/ws.png',np.vstack([np.hstack([cv2.imread(f'/tmp/{n}.png') for n in r]) for r in (list(SZ)[:2],list(SZ)[2:])]))
