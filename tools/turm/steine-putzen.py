# 4a ohne Sterne, 2a: Dame mit Kugel statt Kreuz
import cv2,glob,numpy as np,cairocffi as c
def cr(im):
    h,w=im.shape[:2]; d=np.dstack([im,np.full((h,w),255,np.uint8)]).copy(); s=c.ImageSurface(c.FORMAT_RGB24,w,h,d,w*4); g=c.Context(s); g.set_line_cap(1); g.set_line_join(1); return d,g
F=lambda g,h:g.set_source_rgb(*(int(h[i:i+2],16)/255 for i in (0,2,4)))
a=cv2.imread(glob.glob('DLbMkGr*.png')[0]); m=np.zeros(a.shape[:2],np.uint8)
P=[np.array([(390,646),(436,674),(422,740),(350,740),(343,672)]),np.array([(639,642),(688,674),(678,740),(606,740),(592,676)])]
for p in P: cv2.fillPoly(m,[p],255)
d,g=cr(a)
# Stoff: oben dunkler, unten heller, rechts etwas heller
for x0,x1,o,u in ((342,440,'24243C','32344F'),(588,690,'363A56','383B58')):
    p=c.LinearGradient(0,650,0,738); p.add_color_stop_rgb(0,*(int(o[i:i+2],16)/255 for i in (0,2,4))); p.add_color_stop_rgb(1,*(int(u[i:i+2],16)/255 for i in (0,2,4))); g.rectangle(x0,646,x1-x0,92); g.set_source(p); g.fill()
b=d[...,:3].copy(); w=cv2.GaussianBlur(m,(0,0),2.5).astype(np.float32)[...,None]/255; a2=(a*(1-w)+b*w).astype(np.uint8)
d,g=cr(a2)
[(g.move_to(*map(float,p[0])),[g.line_to(*map(float,v)) for v in p[1:]],g.close_path()) for p in P]; g.clip()
for sp in (0,1): # Fuß der Laterne links und rechts neu
    g.save()
    if sp: g.translate(1024+2,0); g.scale(-1,1)
    g.rectangle(395,640,56,100); g.clip()
    def aussen(): g.move_to(403,630); g.line_to(403,686); g.curve_to(410,700,428,709,452,714)
    aussen(); g.line_to(460,714); g.line_to(460,630); g.close_path(); F(g,'9A6420'); g.fill()
    g.move_to(403,676); g.curve_to(410,688,428,695,452,699); g.line_to(452,714); g.curve_to(428,709,410,700,403,686); g.close_path(); F(g,'B87A24'); g.fill()
    F(g,'24110A'); g.set_line_width(6); g.move_to(403,673); g.curve_to(410,686,428,693,452,698); g.stroke()
    g.set_line_width(8); aussen(); g.stroke(); g.restore()
cv2.imwrite('4a.png',d[...,:3])
q=cv2.imread(glob.glob('1KBHN*.png')[0]); gr=q[190,300].tolist(); [cv2.rectangle(q,(x0,180),(x1,y1),gr,-1) for x0,x1,y1 in ((322,390,222),(326,340,231),(371,384,231))]; d,g=cr(q)
g.arc(355,226,20,0,7); F(g,'24110A'); g.fill(); g.arc(355,226,13.5,0,7); F(g,'FBE3A8'); g.fill(); g.arc(351,222,5,0,7); F(g,'FFF4D2'); g.fill(); cv2.imwrite('2a.png',d[...,:3])
z=np.hstack([cv2.resize(d[...,:3][150:350,230:480],(750,600)),cv2.resize(cv2.imread('4a.png')[560:800,200:820],(1550,600)) ]); cv2.imwrite('/tmp/a.png',z)
