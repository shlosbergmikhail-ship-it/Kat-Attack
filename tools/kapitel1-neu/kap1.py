# Kapitel 1, Matrosen und Fischdiebe aus Scenario Starter (27.12.)
import sys,cv2,numpy as np; sys.path[:0]=['/home/claude/ka/kick','/home/claude/ka/hneu']; import cut
from teile import bb,hoch,breit,sich
from PIL import Image,ImageDraw,ImageFilter
def saum(im,gruen,al0=60):  # Bodenschatten in Hintergrundfarbe und halbdurchsichtige Reste weg
    a=np.array(im); r,g,b=[a[...,k].astype(int) for k in range(3)]; al=a[...,3]; f=(g>np.maximum(r,b)+14) if gruen else ((r>g+14)&(b>g+14)&(np.abs(r-b)<90)); weg=(al<235)&f; a[weg,3]=0
    n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>al0).astype(np.uint8)); klein=np.isin(l,[i for i in range(1,n) if st[i,4]<90]); a[klein,3]=0; a[l==0,3]=np.minimum(a[l==0,3],np.where(cv2.dilate((l>0).astype(np.uint8),np.ones((3,3)))[l==0]>0,255,0)); return bb(Image.fromarray(a))
def hol(f,gruen=False): return saum(cut.frei(f+'.png',gruen),gruen)
def auf(im,W,H,name=None,q=90):
    k=min(W/im.width,H/im.height); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); o=Image.new('RGBA',(W,H)); o.alpha_composite(im,((W-im.width)//2,H-im.height)); 
    if name: sich(o,name,q)
    return o
def kante(x,lo,hi):  # an Schnittstellen zwischen zwei Mäusen den Umriss am Ohr nachziehen
    h,w=x.shape[:2]
    for y in range(h):
        z=np.where(x[y,:,3]>120)[0]
        if not len(z): continue
        for s,g,r in ((z[0],lo[y],1),(z[-1],hi[y],-1)):
            if abs(s-g)<=1.5:
                for k in range(4): x[y,s+r*k,:3]=(62,36,14)
    return x
if __name__=='__main__':
    for f,g,n,W,H in (('iFDbw1r3',0,'karte-backhaus',560,635),('dWz4rxTN',0,'karte-lorenbahn',600,477),('C79c8SBU',0,'karte-seilbahn',600,607),('6RPJfia6',1,'karte-karussell',600,822),('kSFjJPZS',0,'karte-erdbeben',600,456),('R5hxkeNm',0,'karte-putz',300,226),('xRrG5LDb',1,'karte-disco',300,226),('wXQLY8F6',0,'karte-ziel',300,226),('mjxUR68m',0,'karte-renn',300,226),('YzYqbS7Z',0,'karte-hecke',320,237)):
        i=hol(f,bool(g)); print(n,i.size); auf(i,W,H,n)
    # Teller: drei Kreise in einer Reihe
    t=hol('39gXyoMb',True); a=np.array(t); n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype(np.uint8)); ks=sorted([i for i in range(1,n) if st[i,4]>5000],key=lambda i:st[i,0]); print('Teller',len(ks)); o=Image.new('RGBA',(540,180)); P=[]
    for j,i in enumerate(ks): x=a.copy(); x[l!=i,3]=0; p=bb(Image.fromarray(x)).resize((176,176),Image.LANCZOS); P.append(p); o.alpha_composite(p,(j*180+2,2))
    sich(o,'teller')
    T=hol('EVVTxA1V',True); auf(T,220,220,'thron')
    S=3; o=Image.new('RGBA',(305*S,247*S)); d=ImageDraw.Draw(o)
    for r,c in ((0,(58,30,16)),(3,(232,176,60)),(10,(58,30,16)),(12,(196,62,48)),(26,(168,44,38)),(28,(196,62,48))): d.ellipse(((4+r)*S,(160+r*.55)*S,(301-r)*S,(245-r*.55)*S),fill=c+(255,))
    o=o.resize((305,247),Image.LANCZOS); th=hoch(T,218); o.alpha_composite(th,((305-th.width)//2,5)); o.alpha_composite(P[0].resize((78,78),Image.LANCZOS),(0,28)); o.alpha_composite(P[2].resize((78,78),Image.LANCZOS),(227,50)); sich(o,'karte-thron')
    # Hecke bei Nacht: dieselbe Hecke, kühl umgefärbt, mit kleinen Laternen
    h=np.array(auf(hol('YzYqbS7Z'),960,678)).astype(np.float32); c=h[...,:3]; L=(c@np.array([.3,.59,.11]))/255; gr=c[...,1]>np.maximum(c[...,0],c[...,2])+12; rot=(c[...,0]>150)&(c[...,1]<110); ziel=np.where(gr[...,None],np.array([26,96,104])*(L[...,None]*1.55),np.array([120,88,190])*(L[...,None]*.98)); ziel=np.where(rot[...,None],c*.9,ziel); dk=L<.2; ziel=np.where(dk[...,None],np.array([18,22,40]),ziel)
    N=Image.fromarray(np.dstack([ziel.clip(0,255),h[...,3]]).astype(np.uint8)); al=N.getchannel('A')
    for x,y in ((170,300),(300,105),(660,105),(790,300),(250,520),(710,520)):
        g=Image.new('RGBA',N.size); ImageDraw.Draw(g).ellipse((x-75,y-75,x+75,y+75),fill=(255,196,84,150)); g=g.filter(ImageFilter.GaussianBlur(26)); g.putalpha(Image.fromarray(np.minimum(np.array(g.getchannel('A')),np.array(al)))); N.alpha_composite(g); d=ImageDraw.Draw(N); d.rounded_rectangle((x-15,y-26,x+15,y+18),6,fill=(255,214,104,255),outline=(44,24,14,255),width=5); d.polygon([(x-22,y-24),(x,y-46),(x+22,y-24)],fill=(92,54,30,255),outline=(44,24,14,255)); d.rectangle((x-19,y+15,x+19,y+23),fill=(92,54,30,255),outline=(44,24,14,255)); d.ellipse((x-6,y-10,x+6,y+9),fill=(255,250,214,255))
    sich(N.resize((320,226),Image.LANCZOS),'karte-hecke-nacht')
    # Matrosen und Diebe
    m=hol('ZHo4EoxB',True); a=np.array(m); f=1008/1500; yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; X=xx/f; oben=yy/f<205; g=[np.where(oben,p,q) for p,q in ((-9,-9),(329,319),(614,626),(897,900),(1175,1172))]
    for j,n in enumerate(('turm','laeufer','dame','springer')):
        x=a.copy(); x[(X<g[j])|(X>=g[j+1]),3]=0; k,l,st,_=cv2.connectedComponentsWithStats((x[...,3]>60).astype(np.uint8)); x[l!=1+st[1:,4].argmax(),3]=0; x=kante(x,g[j][:,0]*f,g[j+1][:,0]*f); sich(hoch(bb(Image.fromarray(x)),330),'matrose-'+n)
    m=hol('xhfcwaUX',True).crop((740,0,984,393)); x=np.array(m); yy,xx=np.mgrid[0:x.shape[0],0:x.shape[1]]; x[xx*3<np.where(yy*3<300,97,113),3]=0; k,l,st,_=cv2.connectedComponentsWithStats((x[...,3]>60).astype(np.uint8)); x[l!=1+st[1:,4].argmax(),3]=0; sich(hoch(bb(Image.fromarray(x)),330),'matrose-bauer')
    m=hol('Mfvgewmq',True); sich(hoch(bb(m.crop((0,0,440,m.height))),330),'dieb-schleicht'); sich(hoch(bb(m.crop((440,0,m.width,m.height))),330),'dieb-ertappt')
