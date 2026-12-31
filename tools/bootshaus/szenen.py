# Szenenbilder vor Kapitel 7 „Unter dem Mattturm“ (31.12., Text und Bootshaus: Mike): python3 tools/bootshaus/szenen.py  (im Spielordner)
# -> bilder/k5b-start-1..4.webp. Alles aus vorhandenen Vorlagen, keine Credits. Das Kätzchen setzt das Spiel selbst dazu.
import cv2, numpy as np
Q='docs/bilder/figuren/'; B,H=960,720
def frei(datei,x0=None,x1=None): # einfarbiger Grund (grün oder hellblau) weg, Saum entfärben
    A=cv2.imread(Q+datei).astype(np.float32); A=A[:,x0:x1] if x0 is not None else A; b,g,r=[A[...,k] for k in range(3)]
    blau=np.median(b[:12])>np.median(g[:12]); e=(b-r) if blau else g-np.maximum(b,r); e0=np.median(e[:12]); a=1-np.clip((e/e0-(.14 if blau else .32))/.42,0,1)
    if blau: a=np.where(b<105,1,a) # dunkle Teile bleiben ganz
    n,l,s,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); gross=1+np.argmax(s[1:,4]); a=a*cv2.dilate((l==gross).astype(np.uint8),np.ones((5,5),np.uint8))
    if blau: A[...,0]=np.where(a<.98,np.minimum(b,r+6),b)
    else: A[...,1]=np.minimum(g,np.maximum(b,r)+4)
    ys,xs=np.where(a>.5); return np.dstack([A,a*255])[ys.min():ys.max()+1,xs.min():xs.max()+1]
def grund(datei,x,y,b,weich=.6,licht=(1,1,1)): # Ausschnitt 4:3 ab x, y mit Breite b
    im=cv2.imread(Q+datei); h=round(b*.75); t=cv2.resize(im[y:y+h,x:x+b],(B,H),interpolation=cv2.INTER_AREA if b>B else cv2.INTER_CUBIC).astype(np.float32); return cv2.GaussianBlur(t,(0,0),weich)*np.array(licht,np.float32)
def figur(Z,P,hoch,cx,unten,spiegeln=False,licht=(.92,.97,1.02)):
    P=P[:,::-1].copy() if spiegeln else P.copy(); k=hoch/P.shape[0]; P[...,:3]*=P[...,3:]/255; P=cv2.resize(P,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); h,w=P.shape[:2]; x=round(cx-w/2); y=round(unten-h)
    s=np.zeros((H,B),np.float32); cv2.ellipse(s,(round(cx),round(unten-6)),(round(w*.34),round(hoch*.035)),0,0,360,1,-1); s=cv2.GaussianBlur(s,(0,0),9)[...,None]; Z[:]=Z*(1-.42*s)
    X0,X1,Y0,Y1=max(0,x),min(B,x+w),max(0,y),min(H,y+h); T=P[Y0-y:Y1-y,X0-x:X1-x]; a=T[...,3:].clip(0,255)/255; Z[Y0:Y1,X0:X1]=Z[Y0:Y1,X0:X1]*(1-a)+T[...,:3]*np.array(licht,np.float32)
def fertig(n,Z): cv2.imwrite(f'bilder/{n}.webp',Z.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
WINKT=frei('kruemel-cafe.jpg',0,325); RENNT=frei('kruemel-rennt.jpg'); RUFT=frei('flosse-film-ruft.jpg'); ZEIGT=frei('flosse-film-zeigt.jpg'); L=(.9,.93,.95)
Z=grund('turm-innen.jpg',230,150,794,.5); figur(Z,WINKT,400,520,668,licht=(.84,.92,1)); fertig('k5b-start-1',Z)
Z=grund('bootshaus.jpg',330,0,1254,.9,L); figur(Z,RUFT,520,640,700); fertig('k5b-start-2',Z)
Z=grund('bootshaus.jpg',250,0,1254,.9,L); figur(Z,ZEIGT,520,690,700,True); fertig('k5b-start-3',Z)
Z=grund('bootshaus.jpg',418,0,1254,.9,L); figur(Z,RENNT,400,530,690); fertig('k5b-start-4',Z)
