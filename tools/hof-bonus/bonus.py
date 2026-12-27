# Sammelbild der drei Bonuskarten im Königshof: Übungsplatz | Geheimgang | Königsjagd (Johannes 27.12.)
# Aufruf: python3 tools/hof-bonus/bonus.py   (Vorlagen: docs/bilder/figuren/hof-uebungsplatz.jpg, hof-geheimgang.jpg)
import os,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); V=os.path.join(R,'docs/bilder/figuren/'); B=os.path.join(R,'bilder/')
W,H=340,300
def frei(f):  # grüner Grund weg, grüner Rand entfärbt, gemalte Schatten auf dem Grün fallen mit weg
    a=np.array(Image.open(f).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=g-np.maximum(r,b); al=1-np.clip((m-12)/45,0,1); C=a.copy(); C[...,1]=np.minimum(g,np.maximum(r,b)+4)
    l,_=nd.label(al>.4); c=np.bincount(l.ravel()); c[0]=0; al*=nd.binary_dilation(l==c.argmax(),iterations=2)
    y,x=np.where(al>.4); o=np.dstack([C,al*255]).clip(0,255).astype(np.uint8); return Image.fromarray(o[y.min():y.max()+1,x.min():x.max()+1])
def zelle(im):
    f=min((W-8)/im.width,(H-6)/im.height); im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS); z=Image.new('RGBA',(W,H)); z.alpha_composite(im,((W-im.width)//2,H-3-im.height)); return z
def jagd():  # vorläufig aus den Spielfiguren gebaut (keine Credits): Dame jagt den König über den lila Hofteppich
    S=3; z=Image.new('RGBA',(W*S,H*S)); d=ImageDraw.Draw(z)
    def oval(x0,y0,x1,y1,f): d.ellipse([v*S for v in (x0,y0,x1,y1)],fill=f)
    oval(6,170,334,296,'#33204F'); oval(11,172,329,288,'#D9A23B'); oval(20,178,320,280,'#6A4696'); oval(34,187,306,271,'#7E57B0')
    for x,y in ((150,205),(176,233),(208,206)): d.line([(x*S,y*S),((x-34)*S,y*S)],fill='#E9DCF7',width=5*S)
    z=z.resize((W,H),Image.LANCZOS)
    def fig(n,g,w,x,y):
        f=Image.open(V+n).convert('RGBA'); f=f.crop(f.getchannel('A').getbbox()); f=f.resize((round(f.width*g/f.height),g),Image.LANCZOS).rotate(w,Image.BICUBIC,expand=True); z.alpha_composite(f,(x,y))
    fig('hof-jagd-dame.png',150,8,16,72); fig('hof-jagd-koenig.png',118,-12,190,96); return z
if __name__=='__main__':
    Z=Image.new('RGBA',(W*3,H)); Z.alpha_composite(zelle(frei(V+'hof-uebungsplatz.jpg')),(0,0)); Z.alpha_composite(zelle(frei(V+'hof-geheimgang.jpg')),(W,0)); Z.alpha_composite(jagd(),(W*2,0))
    Z.save(B+'karte-hofbonus.webp',quality=90,method=6); print(Z.size)
