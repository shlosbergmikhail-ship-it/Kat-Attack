# 14 Boote für den Mäusehafen aus Scenario-Bildern (26.12.): Ruderboot asset_VUk6…, Segelboot, Pfosten und Spritzer asset_hoUh…
src=open('/home/claude/ka/kick/boote3o.py').read(); T1,T2,T3=src[:src.index("def boot(")],src[src.index("def im_boot("):src.index("def pruefung(")],src[src.index("Z={1:"):src.index("G={}")]
exec(T1); HF='/home/claude/ka/hafenprobe/bilder/'
def sauber(f,box=None):
    im=Image.open(f'/home/claude/ka/kick/{f}.png').convert('RGB'); g_=im.getpixel((6,6))
    if box: c=im.crop(box); im=Image.new('RGB',(c.width,c.height+60),g_); im.paste(c,(0,60))
    im.save('/tmp/t.png'); a=np.array(cut.frei('/tmp/t.png',False)); r,g,b=[a[...,k].astype(int) for k in range(3)]; a[(np.minimum(r,b)>g+12)&(a[...,3]>0),3]=0
    al=a[...,3]; n,l,s,_=cv2.connectedComponentsWithStats((al>70).astype(np.uint8)); 
    for t in range(1,n):
        if s[t,4]<40: al[l==t]=0
    im=Image.fromarray(a); return im.crop(im.getchannel('A').point(lambda v:255*(v>70)).getbbox())
import sys; sys.path.insert(0,'/home/claude/ka/hneu'); import teile; N='/home/claude/ka/hneu/'; BOOT=teile.bb(cut.frei(N+'JPAE23SV.png',False)); SEGEL=teile.teil(cut.frei(N+'eR5jZJuW.png',False),0); print(BOOT.size,SEGEL.size); SPR=BOOT
FT={'rot':None,'blau':(46,110,190),'gruen':(40,150,124),'gelb':(244,182,50)}
def farbe(im,f):
    if not FT[f]: return im
    a=np.array(im).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.clip((r-np.maximum(g,b)*1.9-40)/40,0,1)*(a[...,3]>0); L=(r/235)[...,None]; a[...,:3]=a[...,:3]*(1-m[...,None])+np.array(FT[f],np.float32)*np.clip(L,0,1.1)*m[...,None]; return Image.fromarray(a.clip(0,255).astype(np.uint8))
def wasser(im,tief=20):  # der unterste Rand taucht ein
    a=np.array(im).astype(np.float32); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; al=a[...,3]>0; u=np.where(al.any(0),h-1-al[::-1].argmax(0),0); li=h-tief+5*np.sin(x/w*22); f=np.clip((li-y)/5,0,1); a[...,3]*=np.maximum(f,.0); return Image.fromarray(a.clip(0,255).astype(np.uint8))
def boot(f):
    im=wasser(farbe(BOOT,f)); w=800; q=w/BOOT.width; im=im.resize((w,round(BOOT.height*q)),Image.LANCZOS); W,H=BW+120,OB+BH; hi=Image.new('RGBA',(W,H)); vo=Image.new('RGBA',(W,H))
    x0=round(CX-w*.488); y0=round(CY+8-im.height*.50); a=np.array(im); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; t=(xx/a.shape[1]-.488)/.485; fr=im.height*(.115+.385*np.sqrt(np.clip(1-t*t,0,1))**1.25)
    v=a.copy(); v[...,3]=np.where(yy>=fr,v[...,3],0); hi.alpha_composite(im,(x0,y0)); vo.alpha_composite(Image.fromarray(v),(x0,y0)); return hi,vo
def platsch(o,x,y,b): im=SPR.resize((round(b*1.2),round(b*1.2*SPR.height/SPR.width)),Image.LANCZOS); o.alpha_composite(im,(max(0,round(CX+x*330-im.width/2)),max(0,round(CY+y*110-im.height+14))))
exec(T2)
def pruefung(hi,vo):
    o=Image.new('RGBA',hi.size); w=640; im=wasser(SEGEL,8); im=im.resize((w,round(SEGEL.height*w/SEGEL.width)),Image.LANCZOS); x0=round(CX-w*.47); y0=round(CY+160-im.height); o.alpha_composite(im,(x0,max(0,y0))); print('Segel',im.size,y0)
    a=np.array(im); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; t=(xx/a.shape[1]-.455)/.455; fr=im.height*(.755+.055*np.sqrt(np.clip(1-t*t,0,1))); v=a.copy(); v[...,3]=np.where(yy>=fr,v[...,3],0)
    im_boot(o,'P',-.42,225,0,tief=62); im_boot(o,'N',.40,255,0,tief=62); o.alpha_composite(Image.fromarray(v),(x0,max(0,y0))); m=Image.open(BI+'../docs/bilder/orden/orden-k2.webp').convert('RGBA'); m=m.crop(m.getbbox()); m=m.resize((round(215*m.width/m.height),215),Image.LANCZOS); o.alpha_composite(m,(round(CX-235),round(CY-345))); return o
exec(T3)
G={}
for n,(f,g) in sorted(Z.items()):
    hi,vo=boot(f); o=g(hi,vo); bb=o.getchannel('A').point(lambda v:255*(v>60)).getbbox(); L=max(CX-bb[0],bb[2]-CX); o=o.crop((round(CX-L),bb[1],round(CX+L),bb[3])); k=640/800; o=o.resize((round(o.width*k),round(o.height*k)),Image.LANCZOS); o.save(f'/home/claude/ka/hneu/b-{n}.png'); G[n]=o.size
print(G)
z=Image.new('RGB',(1540,960),(126,190,232))
for i in range(14): a=Image.open(f'/home/claude/ka/hneu/b-{i+1}.png'); a.thumbnail((300,300)); z.paste(a,(i%5*307+4+(300-a.width)//2,i//5*315+305-a.height),a)
z.save('/home/claude/ka/kick/hafen.png')
# alle Boote in einem Bild untereinander (Breite BB)
T=[Image.open(f'/home/claude/ka/hneu/b-{i}.png') for i in range(1,15)]; BB=max(t.width for t in T[:13]); print('Breite',BB)
gh=sum(t.height for t in T); S=Image.new('RGBA',(BB,gh)); y=0; SE=[]; PO=[]
for t in T: S.paste(t,((BB-t.width)//2,y)); SE.append(round(t.height/BB,4)); PO.append(round(y/(gh-t.height)*100,3)); y+=t.height
S.save('/home/claude/kat-arena/bilder/hafen-boote.webp',quality=88,method=6); print(S.size,SE,PO)
