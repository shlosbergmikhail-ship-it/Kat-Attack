# Vier Bilder für den Anfang von Kapitel 6 (Fischmarkt): k6-start-1, -2, -kruemel, -3 (Johannes 27.12.)
# Aufruf: python3 tools/markt-szenen/szenen.py <Zielordner>   (Vorlagen in docs/bilder/figuren; braucht cairosvg, opencv)
import os,sys,io,re,json,base64,numpy as np,cv2,cairosvg
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); F=os.path.join(R,'docs/bilder/figuren/'); B=os.path.join(R,'bilder/')
ZIEL=sys.argv[1] if len(sys.argv)>1 else B; W,H=1280,960
def frei(im,tol=20,innen=False,boden=None):  # einfarbiger, leicht verlaufender Grund samt weichem Schatten weg (gleicher Farbton, nur dunkler)
    im=im.convert('RGB').resize((im.width*2,im.height*2),Image.LANCZOS); a=np.array(im).astype(float); g=np.median(np.r_[a[:8].reshape(-1,3),a[:,:8].reshape(-1,3)],0)
    s=(a*g).sum(2)/(g*g).sum(); d=np.sqrt(((a-s[...,None]*g)**2).sum(2))+np.clip(.62-s,0,1)*400+np.clip(s-1.06,0,1)*300
    if boden: y0=int(a.shape[0]*boden); d[y0:]=np.where((s[y0:]>.5)&(a[y0:].min(2)>95),np.minimum(d[y0:],np.clip(d[y0:]-32,0,None)),d[y0:])
    l,n=nd.label(d<tol); rand=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]); weg=np.isin(l,rand[rand>0])
    if innen: gr=np.bincount(l.ravel()); weg|=(l>0)&(gr[l]>60)
    kern=nd.binary_erosion(weg,iterations=2); nah=nd.binary_dilation(weg,iterations=3); al=np.where(kern,0,np.where(nah,np.clip((d-tol*.5)/(tol*1.6),0,1),1)); al=cv2.GaussianBlur((nd.grey_erosion(al,size=(3,3))).astype(np.float32),(0,0),1.0)
    l,_=nd.label(al>.3); c=np.bincount(l.ravel()); c[0]=0; al=al*nd.binary_dilation(l==c.argmax(),iterations=2)
    fest=nd.binary_erosion(al>.98,iterations=2); ix=nd.distance_transform_edt(~fest,return_distances=False,return_indices=True); nahe=nd.distance_transform_edt(~fest)<7; C=np.where((nahe&~fest)[...,None],a[ix[0],ix[1]],a)
    o=Image.fromarray(np.dstack([C,al*255]).clip(0,255).astype(np.uint8)); return o.crop(o.getchannel('A').point(lambda v:255*(v>60)).getbbox())
def hin(Z,im,x,boden,h,schatten=.75):  # Figur mit den Füßen auf „boden“, Mitte bei x, dazu weicher Schatten
    im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS); S=Image.new('L',Z.size,0); w=im.width*schatten/2; ImageDraw.Draw(S).ellipse((x-w,boden-26,x+w,boden+22),fill=120); S=S.filter(ImageFilter.GaussianBlur(11))
    Z.paste(Image.new('RGB',Z.size,(45,24,30)),(0,0),S); Z.paste(im,(round(x-im.width/2),boden-h+6),im)
PI=json.loads(re.search(r'PIECE_IMG=(\{.*?\});',open(os.path.join(R,'js/pieces.js')).read(),re.S)[1])
def stein(k,h): return Image.open(io.BytesIO(cairosvg.svg2png(base64.b64decode(PI[k].split(',')[1]),output_width=h,output_height=h))).convert('RGBA')
FI=Image.open(B+'ding-fisch.webp').convert('RGBA')
def fisch(w): return FI.resize((w,round(w*FI.height/FI.width)),Image.LANCZOS)
def tafel(w,h,reihen,kreuz=False,f=2):  # Schiefertafel im Holzrahmen: Figur, daneben so viele Fische, wie sie kostet
    T=Image.new('RGBA',(w*f,h*f)); D=ImageDraw.Draw(T); r=16*f; b=20*f
    D.rounded_rectangle((2*f,2*f,w*f-2*f,h*f-2*f),r,fill=(150,92,44),outline=(47,22,8),width=4*f); D.line((8*f,9*f,w*f-8*f,9*f),fill=(196,132,70),width=4*f); D.line((9*f,8*f,9*f,h*f-8*f),fill=(196,132,70),width=4*f)
    D.rounded_rectangle((b,b,w*f-b,h*f-b),8*f,fill=(38,66,64),outline=(47,22,8),width=4*f); n=len(reihen); zh=(h*f-2*b-12*f)/n; p=int(min(zh*.94,w*f*.27))
    for i,(k,z) in enumerate(reihen):
        y=b+6*f+zh*(i+.5); s=stein(k,p); T.alpha_composite(s,(int(b+8*f),int(y-p/2))); x0=b+p+22*f; br=w*f-b-14*f-x0; e5=min(5,max(3,max(m for _,m in reihen))) if n>1 else 1
        if i: D.line((b+16*f,y-zh/2,w*f-b-16*f,y-zh/2),fill=(96,124,118),width=2*f)
        q=[z] if z<=5 else [5,z-5]; bw=br/e5; g=int(min(bw*.98,zh*(.86 if len(q)==1 else .47)*FI.width/FI.height)); fi=fisch(g)
        for j,m in enumerate(q):
            for e in range(m): T.alpha_composite(fi,(int(x0+bw*(e+.5)-g/2),int(y+(j-(len(q)-1)/2)*zh*.46-fi.height/2)))
    if kreuz:
        for w0,c in ((15,(120,20,20)),(10,(226,62,50))):
            D.line((w*f*.44,h*f*.18,w*f*.88,h*f*.82),fill=c,width=w0*f); D.line((w*f*.88,h*f*.18,w*f*.44,h*f*.82),fill=c,width=w0*f)
    return T.resize((w,h),Image.LANCZOS)
def grund(n): return Image.open(F+n).convert('RGB').resize((W,H),Image.LANCZOS)
def fertig(Z,n): Z=Z.resize((960,720),Image.LANCZOS); Z.save(os.path.join(ZIEL,n+'.webp'),quality=88,method=6); return Z
def pfosten(D,x,y0,y1,b=22):
    D.rectangle((x-b/2,y0,x+b/2,y1),fill=(133,80,38),outline=(47,22,8),width=4)
if __name__=='__main__':
    mira=frei(Image.open(F+'mira-zeigt.jpg'),24,boden=.83); kr=Image.open(F+'kruemel-treppe.jpg').convert('RGB').crop((672,60,1024,771)); kr=np.array(frei(kr,22,innen=True)); m=kr[...,2].astype(int)>kr[...,0].astype(int)+14; kr[m,1]=kr[m,2]=kr[m,0]; kr=Image.fromarray(kr) # Blau zwischen den Fingern
    Z=grund('markt-fischmarkt.jpg'); hin(Z,Image.open(F+'mira-willkommen.png'),690,925,640,.45); fertig(Z,'k6-start-1')
    Z=grund('markt-stand-leer.jpg'); t=tafel(290,190,[('P',1)],True); Z.paste(t,(95,372),t); hin(Z,Image.open(F+'makrele-ratlos.png'),900,925,690,.8); fertig(Z,'k6-start-2')
    G=Image.open(F+'markt-fischmarkt.jpg').convert('RGB'); w,h=G.size; Z=G.crop((int(w*.34),int(h*.31),int(w*.98),int(h*.95))).resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6)); hin(Z,kr,600,915,690,.6); fertig(Z,'k6-start-kruemel')
    Z=grund('markt-fischmarkt.jpg').filter(ImageFilter.GaussianBlur(1.6)); D=ImageDraw.Draw(Z); S=Image.new('L',Z.size,0); ImageDraw.Draw(S).ellipse((90,880,560,945),fill=120); Z.paste(Image.new('RGB',Z.size,(45,24,30)),(0,0),S.filter(ImageFilter.GaussianBlur(11)))
    pfosten(D,140,700,915); pfosten(D,510,700,915); t=tafel(540,740,[('P',1),('N',3),('B',3),('R',5),('Q',9)]); Z.paste(t,(55,90),t); hin(Z,mira,872,925,740,.55); fertig(Z,'k6-start-3')
