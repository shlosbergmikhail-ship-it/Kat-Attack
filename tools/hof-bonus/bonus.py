# Sammelbild der drei Bonuskarten im Königshof: Übungsplatz | Geheimgang | Königsjagd (Johannes 27.12.)
# Aufruf: python3 tools/hof-bonus/bonus.py   (Vorlagen: docs/bilder/figuren/hof-uebungsplatz.jpg, hof-geheimgang.jpg, hof-koenigsjagd.jpg)
import os,numpy as np
from scipy import ndimage as nd
import cairocffi as c
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); V=os.path.join(R,'docs/bilder/figuren/'); B=os.path.join(R,'bilder/')
W,H=340,300
def frei(f):  # grüner Grund weg, grüner Rand entfärbt, gemalte Schatten auf dem Grün fallen mit weg
    a=np.array(Image.open(f).convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]
    m=g-np.maximum(r,b); al=1-np.clip((m-12)/45,0,1); C=a.copy(); C[...,1]=np.minimum(g,np.maximum(r,b)+4)
    l,_=nd.label(al>.4); c=np.bincount(l.ravel()); c[0]=0; al*=nd.binary_dilation(l==c.argmax(),iterations=2)
    y,x=np.where(al>.4); o=np.dstack([C,al*255]).clip(0,255).astype(np.uint8); return Image.fromarray(o[y.min():y.max()+1,x.min():x.max()+1])
def zelle(im):
    f=min((W-8)/im.width,(H-6)/im.height); im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS); z=Image.new('RGBA',(W,H)); z.alpha_composite(im,((W-im.width)//2,H-3-im.height)); return z
def krone(f):  # Scenario malt der Dame ein Kreuz (= König): Kopf übermalen und eine Damenkrone mit fünf Zacken und Kugeln zeichnen
    im=Image.open(f).convert('RGB'); a=np.array(im); q=110*1024/412/880; X0,Y0=90*1024/412,55*1024/412
    sf=c.ImageSurface(c.FORMAT_ARGB32,1024,1024); g=c.Context(sf); g.translate(X0,Y0); g.scale(q,q); g.set_line_join(c.LINE_JOIN_ROUND); g.set_line_cap(c.LINE_CAP_ROUND)
    rgb=lambda h: g.set_source_rgb(*(int(h[i:i+2],16)/255 for i in (0,2,4)))
    gr=a[int(Y0+100*q),int(X0+100*q)]/255; g.set_source_rgb(*gr); g.move_to(60,60); g.line_to(820,60); g.line_to(820,520); g.line_to(700,690); g.line_to(640,700); g.curve_to(560,765,320,765,242,700); g.line_to(180,690); g.line_to(60,520); g.close_path(); g.fill()
    Z=[(112,352),(262,262),(436,226),(610,262),(760,352)]; T=[(232,500),(355,470),(517,470),(640,500)]
    def koerper():
        g.move_to(242,700); g.line_to(*Z[0])
        for t,z in zip(T,Z[1:]): g.line_to(*t); g.line_to(*z)
        g.line_to(640,700); g.curve_to(560,765,320,765,242,700); g.close_path()
    koerper(); rgb('F6E8C6'); g.fill_preserve(); g.save(); g.clip()
    rgb('CDBBA4'); g.move_to(800,300); g.line_to(610,300); g.line_to(625,520); g.curve_to(620,650,560,730,440,748); g.line_to(700,790); g.close_path(); g.fill()
    rgb('FFFDF4'); g.set_line_width(30); g.move_to(268,560); g.line_to(302,665); g.stroke(); g.restore()
    koerper(); rgb('2F1606'); g.set_line_width(26); g.stroke()
    for x,y in Z:
        g.arc(x,y-14,40,0,7); rgb('F6E8C6'); g.fill_preserve(); rgb('2F1606'); g.set_line_width(24); g.stroke(); g.arc(x-11,y-26,9,0,7); rgb('FFFDF4'); g.fill()
    o=np.ndarray((1024,1024,4),np.uint8,sf.get_data()).astype(float); al=o[...,3:]/255; a=(a*(1-al)+o[...,[2,1,0]]).clip(0,255).astype(np.uint8); return Image.fromarray(a)
if __name__=='__main__':
    Z=Image.new('RGBA',(W*3,H)); Z.alpha_composite(zelle(frei(V+'hof-uebungsplatz.jpg')),(0,0)); Z.alpha_composite(zelle(frei(V+'hof-geheimgang.jpg')),(W,0)); krone(V+'hof-koenigsjagd.jpg').save('/tmp/hof-krone.png'); Z.alpha_composite(zelle(frei('/tmp/hof-krone.png')),(W*2,0))
    Z.save(B+'karte-hofbonus.webp',quality=90,method=6); print(Z.size)
