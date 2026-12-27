# Kapitän Flosse wie im Hafenfilm V17: vier Szenen in Kapitel 2, Gesicht und das Bild mit den Seifenblasen (Johannes 27.12.)
# Aufruf: python3 tools/flosse-film/bauen.py <Zielordner>   (braucht cairocffi)
import os,sys,math,numpy as np,cairocffi as cairo
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); F=os.path.join(R,'docs/bilder/figuren/'); B=os.path.join(R,'bilder/'); ZIEL=sys.argv[1] if len(sys.argv)>1 else B
def frei(n):  # grüner Grund und Schatten weg, Abendlicht wie im Film: etwas wärmer und dunkler
    a=np.array(Image.open(F+n+'.jpg').convert('RGB')).astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; m=g-np.maximum(r,b); M=np.median(m[:40]); al=1-np.clip((m-8)/(M*.6),0,1)
    C=a.copy(); C[...,1]=np.minimum(g,np.maximum(r,b)+1); l,_=nd.label(al>.4); c=np.bincount(l.ravel()); c[0]=0; al*=nd.binary_dilation(l==c.argmax(),iterations=2)
    C=C*[.985,.945,.885]; o=Image.fromarray(np.dstack([C,al*255]).clip(0,255).astype(np.uint8)); y,x=np.where(al>.4); return o.crop((x.min(),y.min(),x.max()+1,y.max()+1))
def blase(k,x,y,r):
    p=cairo.RadialGradient(x-r*.2,y-r*.2,r*.2,x,y,r); p.add_color_stop_rgba(0,1,1,1,.05); p.add_color_stop_rgba(.72,.80,.90,1,.14); p.add_color_stop_rgba(1,.70,.72,1,.50); k.arc(x,y,r,0,7); k.set_source(p); k.fill()
    for i in range(48):
        t=i/48; q=[.5+.5*math.cos(2*math.pi*(t*2+o)) for o in (0,.33,.66)]; k.arc(x,y,r*.94,2*math.pi*t,2*math.pi*(t+.024)); k.set_source_rgba(.55+.45*q[0],.55+.40*q[1],.75+.25*q[2],.85); k.set_line_width(r*.10); k.stroke()
    k.save(); k.translate(x-r*.42,y-r*.45); k.rotate(-.7); k.scale(1,.55); k.arc(0,0,r*.24,0,7); k.restore(); k.set_source_rgba(1,1,1,.95); k.fill(); k.arc(x+r*.45,y+r*.5,r*.08,0,7); k.set_source_rgba(1,1,1,.8); k.fill()
def blasen(W,H,L):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); k=cairo.Context(s); [blase(k,*q) for q in L]; b=np.ndarray((H,W,4),np.uint8,bytes(s.get_data())).astype(float); al=np.maximum(b[...,3:],1)/255; return Image.fromarray(np.dstack([(b[...,2::-1]/al).clip(0,255),b[...,3]]).astype(np.uint8))
def hin(Z,im,x,fuss,h,schatten=True):  # Mitte bei x, Füße auf „fuss“, Höhe h
    im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    if schatten: s=Image.new('L',Z.size,0); ImageDraw.Draw(s).ellipse((x-.33*im.width,fuss-22,x+.36*im.width,fuss+14),fill=125); Z.paste(Image.new('RGB',Z.size,(40,16,6)),(0,0),s.filter(ImageFilter.GaussianBlur(9)))
    Z.paste(im,(round(x-im.width/2),fuss-h+4),im)
def raus(Z,n): Z.convert('RGB').save(os.path.join(ZIEL,n+'.webp'),quality=88,method=6)
if __name__=='__main__':
    mole=Image.open(B+'spiel-mole.webp').convert('RGB').resize((960,720),Image.LANCZOS)
    Z=Image.open(F+'hafen-leer-boot-1.jpg').convert('RGB'); hin(Z,frei('flosse-film-ruft').transpose(Image.FLIP_LEFT_RIGHT),735,905,760,False); raus(Z,'k2-start-3')
    alt=Image.open(F+'k2-kruemel-rennt.jpg').convert('RGB'); Z=mole.copy(); a,m=np.array(alt).astype(float),np.array(mole).astype(float); d=nd.binary_opening(np.abs(a-m).max(2)>14,iterations=1); l,_=nd.label(nd.binary_closing(d,iterations=3)); c=np.bincount(l.ravel()); c[0]=0; k=nd.binary_fill_holes(l==c.argmax()); k=nd.binary_dilation(k,iterations=1); km=Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
    fl=frei('flosse-film-lacht'); hin(Z,fl,545,702,475); Z.paste(alt,(0,0),km); raus(Z,'k2-start-4')
    Z=Image.open(F+'hafen-leer-boot-2.jpg').convert('RGB'); hin(Z,frei('flosse-film-zeigt'),205,915,770,False); raus(Z,'k2-baron-2')
    Z=mole.copy(); hin(Z,frei('flosse-film-orden'),500,690,570); raus(Z,'k2-dank')
    f=frei('flosse-film-pfeife'); w=f.width; K=Image.new('RGBA',(w+60,1500)); K.alpha_composite(f,(0,260)); px,py=int(w*.93),260+int(f.height*.345)
    K.alpha_composite(blasen(K.width,1500,[(px+4,py-26,22),(px-34,py-78,34),(px+26,py-112,20),(px-6,py-172,46),(px-66,py-206,26),(px+20,py-250,30),(px-50,py-292,38)])); K.save('/tmp/fp.png'); u=K.crop((0,170,K.width,170+round(K.width*331/460))); u.resize((460,331),Image.LANCZOS).save(os.path.join(ZIEL,'flosse-pfeife.webp'),quality=92,method=6)
    g=Image.new('RGBA',(640,640),(251,240,223,255)); s=f.crop((0,0,int(w*.84),int(f.height*.45))); s=s.resize((round(s.width*1.13),round(s.height*1.13)),Image.LANCZOS); x0=max(0,int(w*.47*1.13-320)); s=s.crop((x0,0,min(s.width,x0+640),min(s.height,612))); g.alpha_composite(s,(0,28)); g.convert('RGB').resize((256,256),Image.LANCZOS).save(os.path.join(ZIEL,'kopf-flosse.png'),optimize=True)
