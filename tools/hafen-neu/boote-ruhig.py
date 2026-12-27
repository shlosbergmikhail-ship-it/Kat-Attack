# Neun ruhige Boote für den Mäusehafen (Mike 27.12.: „momentan wirkt es überladen“): eine weiße Figur je Boot, ohne Knall, fliegenden Bauern und Sternchen. Nur das erste Boot zeigt, was Schlagen heißt: Der geschlagene Bauer schwimmt im Rettungsring.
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
FT={'rot':None,'gruen':(40,150,124),'gelb':(244,182,50)}
def streifen(im,f):
    if not FT[f]: return im
    a=np.array(im).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.clip((r-np.maximum(g,b)*1.9-40)/40,0,1)[...,None]; a[...,:3]=a[...,:3]*(1-m)+np.array(FT[f],np.float32)*(r/235)[...,None].clip(0,1.1)*m; return Image.fromarray(a.clip(0,255).astype(np.uint8))
W=820; BW=800; OB=400
def skal(im,w=None,h=None): k=w/im.width if w else h/im.height; return im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
def boot(farbe,teile): # teile: [Figur, x von -1 bis 1, Höhe, Einsinken]
    r=skal(streifen(BOOT,farbe),BW); a=np.array(r); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; al=a[...,3]>0; u=np.where(al.any(0),h-1-al[::-1].argmax(0),0); a[...,3]=(a[...,3]*np.clip((h-20+5*np.sin(xx/w*22)-yy)/5,0,1)).astype(np.uint8); r=Image.fromarray(a)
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
    o=boot({0:'gruen'}.get(n,'rot'),[(FIG[f],0,h,112)])
    if ART=='ring' or ART=='eins' and n==0: o=ring(o,0,OB-120)
    T.append(o)
def play(o): # ▶ am ersten Boot: hier gibt es die Vorführung
    alt=Image.open(D+'docs/bilder/figuren/hafen-play.png').convert('RGBA'); n=Image.new('RGBA',(o.width,o.height+60)); n.alpha_composite(o); alt=skal(alt,190); n.alpha_composite(alt,((o.width-190)//2,n.height-190)); return n
if os.path.exists(F+'hafen-play.png'): T[0]=play(T[0])
for n in ('lichtboot','pruefungsboot'): T.append(Image.open(F+f'hafen-{n}.png').convert('RGBA')) # Lichtstrahlen und Segelboot mit Orden bleiben, wie sie waren
aus=[]
for i,o in enumerate(T):
    if i<7: y=np.where((np.array(o)[...,3]>60).any(1))[0]; o=o.crop((0,y.min(),o.width,y.max()+1)); o=skal(o,655)
    aus.append(o)
gh=sum(o.height for o in aus); S=Image.new('RGBA',(655,gh)); y=0; SE=[]; PO=[]
for o in aus: S.paste(o,((655-o.width)//2,y)); SE.append(round(o.height/655,4)); PO.append(round(y/(gh-o.height)*100,3)); y+=o.height
S.save(ZIEL,quality=88,method=6); print(S.size,os.path.getsize(ZIEL)); print('BOOT_H =',SE); print('BOOT_Y =',PO)
