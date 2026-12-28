# Mattturm-Karte (Kapitel 5, Johannes 27.12.): Turm von vorne mit 22 gezählten Holzstufen und Luken in den Böden
# Aufruf: python3 grundbild.py (setzt die beiden vergrößerten Scenario-Bilder zusammen), dann python3 turm.py <turm-gross.png>
# Koordinaten sind Kartenpunkte (1024 breit); dieselben Zahlen stehen in js/turmkarte.js (LAEUFE)
import sys,os,numpy as np,cv2,cairocffi as c
from PIL import Image
q=2341/1024.; T=cv2.imread(sys.argv[1]); I=lambda v:int(round(v*q)); ZIEL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../bilder/')
roh=T.copy()
def luke(x0,x1,y0,y1,quelle,balken,hell=(.52,.86)):  # Loch im Holzboden: Mauer von darunter hineinkopieren, Balkenenden als Rahmen
    h=I(y1)-I(y0); u=roh[I(quelle):I(quelle)+h,I(x0):I(x1)]*np.linspace(*hell,h)[:,None,None]; n=I(12); z=T[I(y0):I(y0)+h,I(x0):I(x1)].astype(np.float32); a=np.ones((h,1,1),np.float32); a[-n:,0,0]=np.linspace(1,0,n); T[I(y0):I(y0)+h,I(x0):I(x1)]=(u*a+z*(1-a)).astype(np.uint8)
    for x in (x0-3,x1-3): cv2.rectangle(T,(I(x),I(y0)-2),(I(x+6),I(balken)),(24,40,66),-1); cv2.rectangle(T,(I(x),I(y0)-2),(I(x+6),I(balken)),(16,14,22),4)
luke(500,640,1213,1263,1264,1247)
luke(358,512,957,1006,1006,986)
luke(560,668,682,728,740,712)
def ebene(): s=c.ImageSurface(c.FORMAT_ARGB32,T.shape[1],T.shape[0]); g=c.Context(s); g.scale(q,q); g.set_line_join(1); g.set_line_cap(1); return s,g
def F(g,h,a=1): g.set_source_rgba(*(int(h[i:i+2],16)/255 for i in (0,2,4)),a)
s,g=ebene()
# dunkle Luke in der Decke unter der Laterne
g.move_to(392,486); g.line_to(470,486); g.line_to(462,468); g.line_to(400,468); g.close_path(); F(g,'0E0B12'); g.fill_preserve(); F(g,'17121A'); g.set_line_width(4); g.stroke()
def lauf(x0,y0,n,h,dr,nr,B0):  # Holztreppe: Pfosten + Geländer hinten, schräge Wange, dicke Trittbretter mit Nummer
    X=lambda k:x0+dr*B0*k; Y=lambda k:y0-h*k
    def form(pts,f,lw=2.4):
        g.move_to(*pts[0]); [g.line_to(*p) for p in pts[1:]]; g.close_path(); F(g,f); g.fill_preserve(); F(g,'1C100A'); g.set_line_width(lw); g.stroke()
    # Setzbretter (dunkel, hinter den Tritten)
    for k in range(n): a,b=sorted((X(k),X(k+1))); form([(a+3,Y(k+1)+14),(b-3,Y(k+1)+14),(b-3,Y(k)+ (0 if k==0 else 6)),(a+3,Y(k)+(0 if k==0 else 6))],'5A3419',1.8)
    # Wange: schräger Balken unter den Tritten
    W=[(X(.1),y0),(X(n)-dr*2,Y(n)+7),(X(n)-dr*2,Y(n)+58),(X(1.08),y0)]
    form(W,'8A5429',3)
    g.save(); g.move_to(*W[0]); [g.line_to(*p) for p in W[1:]]; g.close_path(); g.clip(); F(g,'B57940'); g.set_line_width(5); g.move_to(X(0),y0+13); g.line_to(X(n),Y(n)+13); g.stroke()
    F(g,'5E3517',.8); g.set_line_width(1.5)
    for d in (27,40): g.move_to(X(0),y0+d); g.line_to(X(n),Y(n)+d); g.set_dash([60,14,26,10],d*7); g.stroke()
    g.set_dash([]); g.restore()
    for k in range(n):
        if nr+k in (1,7,12,18): continue  # hier ist der gemalte Levelstein selbst die Stufe (bilder/turm-steine.webp)
        a,b=X(k)-dr*6,X(k+1)+dr*1; y=Y(k+1); l,w=min(a,b),abs(b-a)
        form([(l+4,y-8),(l+w-4,y-8),(l+w,y),(l,y)],'E0AC6B',2.2); form([(l,y),(l+w,y),(l+w,y+23),(l,y+23)],'BF8246',2.2)
        F(g,'8A5429',.9); g.set_line_width(1.3)
        for u,v,z in ((3,10,5),(w-10,w-3,16),(3,9,17),(w-9,w-3,7)): g.move_to(l+u,y+z); g.line_to(l+v,y+z); g.stroke()
        g.select_font_face('DejaVu Sans',c.FONT_SLANT_NORMAL,c.FONT_WEIGHT_BOLD); g.set_font_size(20); t=str(nr+k); e=g.text_extents(t); m=l+w/2
        for d,f in ((1,'E3B27A'),(0,'2B170B')): g.move_to(m-e[0]-e[2]/2,y+19+d*.9); F(g,f); g.show_text(t)
# Fuß (x, y), Stufen, Höhe, Richtung, erste Nummer, Breite einer Stufe; von oben nach unten gezeichnet
for L in [(628,692,5,42,-1,18,45),(395,967,6,46,1,12,45),(603,1222,5,51.5,-1,7,48),(352,1541,6,53,1,1,48)]: lauf(*L)
b=np.ndarray((T.shape[0],T.shape[1],4),np.uint8,bytes(s.get_data())).astype(np.float32); al=b[...,3:]/255; T=T*(1-al)+b[...,:3]
W=2048; H=round(T.shape[0]*W/T.shape[1]); f=W/1024; o=cv2.resize(T.clip(0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA); r=cv2.resize(roh,(W,H),interpolation=cv2.INTER_AREA)
# Himmel und Meer als nahtlose Kachel (390 Punkte breit): Bildrand links, gespiegelt; unten geht das Meer weiter
n=int(195*f); K=r[:,:n].copy(); a,b2=int(1665*f),int(1450*f); rest=H-a; m=r[b2:a,:n]; K[a:]=np.concatenate([m[::-1],m,m[::-1]])[:rest]
Kachel=np.concatenate([K,K[:,::-1]],1); cv2.imwrite('/tmp/turm-himmel.png',cv2.resize(Kachel,(620,round(H*620/(2*n))),interpolation=cv2.INTER_AREA))
# Die Seitenränder macht turm.css weich (.tk-turm), damit das Bild in die Kachel übergeht
Image.fromarray(o[...,::-1]).save(ZIEL+'turm.webp',quality=80,method=6); Image.open('/tmp/turm-himmel.png').save(ZIEL+'turm-himmel.webp',quality=74,method=6)
print(W,H,[os.path.getsize(ZIEL+n)//1024 for n in ('turm.webp','turm-himmel.webp')])
