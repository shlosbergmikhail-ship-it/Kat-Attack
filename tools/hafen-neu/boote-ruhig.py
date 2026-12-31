# Neun ruhige Boote für den Mäusehafen (Mike 27.12.: „momentan wirkt es überladen“): eine weiße Figur je Boot, ohne Knall, fliegenden Bauern und Sternchen. Nur das erste Boot zeigt, was Schlagen heißt: Der geschlagene Bauer schwimmt im Rettungsring.
# Seit 31.12. blauer Rumpf mit cremefarbenem Streifen für alle acht Lernboote, damit sie sich von den Stegen abheben (Mike). Reling und Innenraum bleiben Holz, das Prüfungsboot bleibt holzfarben mit Rot.
# Alles aus vorhandenen Vorlagen in docs/bilder/figuren, keine Credits. Aufruf: python3 tools/hafen-neu/boote-ruhig.py [eins|ring|pur]   danach BOOT_H und BOOT_Y in js/katzendorf.js übernehmen
import os, sys, cv2, numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); F=D+'docs/bilder/figuren/'; B=D+'bilder/'; ART=sys.argv[1] if len(sys.argv)>1 else 'eins'; ZIEL=sys.argv[2] if len(sys.argv)>2 else B+'hafen-boote.webp'
def frei(im): # Magenta entfernen: Deckkraft aus dem Abstand zum Grund, Farbsaum entgiften
    a=np.array(im.convert('RGB')).astype(np.float32); r,g,b=[a[...,k] for k in range(3)]; m=np.minimum(r,b)-g; al=1-np.clip((m-25)/70,0,1); n,l,s,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); k=1+np.argmax(s[1:,4]); al*=cv2.dilate((l==k).astype(np.uint8),np.ones((3,3)))
    x=np.maximum(m,0)*(m>6); a[...,0]-=x; a[...,2]-=x; o=np.dstack([a.clip(0,255),al*255]).astype(np.uint8); y,z=np.where(al>.3); return Image.fromarray(o[y.min():y.max()+1,z.min():z.max()+1])
S=Image.open(F+'stationen-figuren-gold.jpg'); BOOT=frei(Image.open(F+'hafen2-ruderboot.jpg')); FIG={}
for i,n in enumerate('RBQKNP'): FIG[n]=frei(S.crop((i%3*341+20,i//3*340+4,i%3*341+321,i//3*340+(334 if i<3 else 336))))
def gold(im): # Gold wird Holzbraun wie bei den Figuren auf dem Brett
    a=np.array(im).astype(np.float32); hs=cv2.cvtColor(np.array(im)[...,:3],cv2.COLOR_RGB2HSV).astype(np.float32); m=(np.clip((hs[...,1]-95)/60,0,1)*np.clip((hs[...,2]-95)/50,0,1)*((hs[...,0]>8)&(hs[...,0]<32)))[...,None]; h=(hs[...,2]/255)[...,None]; w=np.clip((h-.93)/.07,0,1)*(1-np.clip(hs[...,1:2]/190,0,1)); a[...,:3]=a[...,:3]*(1-m)+(np.array((150,98,62),np.float32)*h**1.7*(1-w)+np.array((255,236,200),np.float32)*w)*m; return Image.fromarray(a.clip(0,255).astype(np.uint8))
def dunkel(im): a=np.array(im).astype(np.float32); L=(a[...,:3].mean(-1,keepdims=True)/255); a[...,:3]=np.array((132,86,58),np.float32)*L**1.5+np.array((40,22,14),np.float32)*(1-L); return Image.fromarray(a.clip(0,255).astype(np.uint8))
BLAU=(44,98,164); CREME=(255,240,206) # Rumpf und Streifen, Helligkeit und Linien kommen aus der Vorlage
# Unterkante der Reling in hafen2-ruderboot.jpg: Nur was darunter liegt, wird blau
KANTE=[(118,352),(150,366),(200,385),(260,402),(330,418),(420,433),(520,444),(620,449),(720,446),(800,439),(880,427),(960,410),(1030,389),(1075,371),(1100,358)]
def rumpf(gr,x0,y0,k=1): # weiche Maske des Rumpfs für die Vorlage, verschoben und vergrößert
    m=np.zeros(gr,np.uint8); cv2.fillPoly(m,[np.round((np.array(KANTE+[(1110,560),(118,560)],float)-[x0,y0])*k).astype(int)],255); return cv2.GaussianBlur(m,(0,0),.8).astype(np.float32)[...,None]/255
def blau(im,x0,y0):
    a=np.array(im).astype(np.float32); c=a[...,:3]; r,g,b=[c[...,k] for k in range(3)]; ma=rumpf(a.shape[:2],x0,y0); sat=((r-b)/np.maximum(r,1))[...,None]
    ma=ma*np.clip((sat-.3)/.2,0,1) # der graue Eisenring bleibt grau
    st=np.clip((r-np.maximum(g,b)*1.9-40)/40,0,1)[...,None]; L=(r/232)[...,None].clip(0,1.12); dunkel_=np.clip((r-60)/70,0,1)[...,None] # dunkle Linien bleiben
    neu=np.array(BLAU,np.float32)*L**1.35*(1-st)+np.array(CREME,np.float32)*L.clip(0,1)*st; neu=c*(1-dunkel_)+neu*dunkel_; a[...,:3]=c*(1-ma)+neu*ma; return Image.fromarray(a.clip(0,255).astype(np.uint8))
VORLAGE=np.array(Image.open(F+'hafen2-ruderboot.jpg').convert('RGB')).astype(int); _y,_x=np.where(np.minimum(VORLAGE[...,0],VORLAGE[...,2])-VORLAGE[...,1]<60); _y,_x=_y[(_x>100)&(_x<1150)],_x[(_x>100)&(_x<1150)]; ECKE=(int(_x.min()),int(_y.min())); BOOT=blau(BOOT,*ECKE)
def lichtboot(im): # Boot 8 liegt nur fertig zusammengesetzt vor: Der blaue Rumpf kommt aus derselben Vorlage, die Strahlen werden blasser, damit Gelb dem nächsten Boot gehört
    a=np.array(im).astype(np.float32); h,w=a.shape[:2]; r,g,b=[a[...,k] for k in range(3)]
    k=(w-17)/BOOT.width; q=skal(BOOT,w=w-17); y0=round(LICHT_Y); v=np.zeros_like(a); t=np.array(q).astype(np.float32); n=min(h-y0,t.shape[0]); v[y0:y0+n,17:17+t.shape[1]]=t[:n]
    m=np.zeros((h,w,1),np.float32); mm=rumpf(t.shape[:2],*ECKE,k); m[y0:y0+n,17:17+t.shape[1]]=mm[:n]; m*=v[...,3:]/255; a[...,:3]=a[...,:3]*(1-m)+v[...,:3]*m
    strahl=np.zeros((h,w),np.uint8); strahl[160:262,:256]=strahl[160:262,400:]=255; strahl[:88]=255; gelb=((r-b>55)&(strahl>0))[...,None]*.62; a[...,:3]=a[...,:3]*(1-gelb)+np.array((255,250,228),np.float32)*gelb; return Image.fromarray(a.clip(0,255).astype(np.uint8))
LICHT_Y=310
W=820; BW=800; OB=400
def skal(im,w=None,h=None): k=w/im.width if w else h/im.height; return im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
def boot(teile): # teile: [Figur, x von -1 bis 1, Höhe, Einsinken]
    r=skal(BOOT,BW); a=np.array(r); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; al=a[...,3]>0; u=np.where(al.any(0),h-1-al[::-1].argmax(0),0); a[...,3]=(a[...,3]*np.clip((h-20+5*np.sin(xx/w*22)-yy)/5,0,1)).astype(np.uint8); r=Image.fromarray(a)
    t=(xx/w-.488)/.485; rand=h*(.115+.385*np.sqrt(np.clip(1-t*t,0,1))**1.25); v=a.copy(); v[...,3]=np.where(yy>=rand,v[...,3],0)
    o=Image.new('RGBA',(W,OB+h)); x0=(W-BW)//2; o.alpha_composite(r,(x0,OB))
    for f,x,ho,tief in teile:
        g=skal(f,h=ho); sch=Image.new('RGBA',o.size); cv=np.array(sch); cv2.ellipse(cv,(round(x0+BW*.488+x*330),OB+tief-6),(round(g.width*.56),15),0,0,360,(60,28,10,110),-1,cv2.LINE_AA); o.alpha_composite(Image.fromarray(cv)); o.alpha_composite(g,(round(x0+BW*.488+x*330-g.width/2),OB+tief-g.height))
    o.alpha_composite(Image.fromarray(v),(x0,OB)); return o
def ring(o,x,y,b=250): # der geschlagene Bauer schwimmt im Rettungsring, wie im Hafenbecken unter dem Brett
    p=dunkel(FIG['P']); hi,vo=[skal(Image.open(B+f'ring-{n}.webp').convert('RGBA'),b) for n in ('hinten','vorn')]; p=skal(p,h=round(b*.98)); q=Image.new('RGBA',(b,round(b*1.3))); ry=q.height-hi.height-8; q.alpha_composite(hi,(0,ry)); q.alpha_composite(p.crop((0,0,p.width,round(p.height*.86))),((b-p.width)//2,ry+round(hi.height*.72)-round(p.height*.86))); q.alpha_composite(vo,(0,ry)); q=q.rotate(8,Image.BICUBIC,expand=True)
    n=Image.new('RGBA',(o.width,max(o.height,y+q.height))); n.alpha_composite(o); n.alpha_composite(q,(x,y)); return n
FIG={n:gold(f) for n,f in FIG.items()}; dk=dunkel(FIG['P']); T=[]
for n,(f,h) in enumerate((('P',370),('R',440),('B',462),('Q',472),('K',485),('N',400),('P',400))):
    o=boot([(FIG[f],0,h,112)])
    if ART=='ring' or ART=='eins' and n==0: o=ring(o,0,OB-120)
    T.append(o)
def play(o): # ▶ am ersten Boot: hier gibt es die Vorführung
    alt=Image.open(D+'docs/bilder/figuren/hafen-play.png').convert('RGBA'); n=Image.new('RGBA',(o.width,o.height+60)); n.alpha_composite(o); alt=skal(alt,190); n.alpha_composite(alt,((o.width-190)//2,n.height-190)); return n
if os.path.exists(F+'hafen-play.png'): T[0]=play(T[0])
for n in ('lichtboot','pruefungsboot'): im=Image.open(F+f'hafen-{n}.png').convert('RGBA'); T.append(lichtboot(im) if n=='lichtboot' else im) # Figur und Segelboot mit Orden bleiben, wie sie waren
aus=[]
for i,o in enumerate(T):
    if i<7: y=np.where((np.array(o)[...,3]>60).any(1))[0]; o=o.crop((0,y.min(),o.width,y.max()+1)); o=skal(o,655)
    aus.append(o)
gh=sum(o.height for o in aus); S=Image.new('RGBA',(655,gh)); y=0; SE=[]; PO=[]
for o in aus: S.paste(o,((655-o.width)//2,y)); SE.append(round(o.height/655,4)); PO.append(round(y/(gh-o.height)*100,3)); y+=o.height
S.save(ZIEL,quality=88,method=6); print(S.size,os.path.getsize(ZIEL)); print('BOOT_H =',SE); print('BOOT_Y =',PO)
