# Hafenbilder aus Scenario Starter (27.12.): Schiff, Seepferdchen, Seeigel, Ring, Brettrahmen, Pfosten
import sys,re,cv2,numpy as np; sys.path.insert(0,'/home/claude/ka/kick'); import cut
from PIL import Image,ImageDraw
OUT='/home/claude/kat-arena/bilder/'
def bb(im,t=60): return im.crop(im.getchannel('A').point(lambda v:255*(v>t)).getbbox())
def teil(im,n):  # n-tes Einzelteil von links nach rechts
    a=np.array(im); m=cv2.dilate((a[...,3]>60).astype(np.uint8),np.ones((9,9))); k,l,s,c=cv2.connectedComponentsWithStats(m); g=sorted([i for i in range(1,k) if s[i,4]>3000],key=lambda i:s[i,0]); a[l!=g[n],3]=0; return bb(Image.fromarray(a))
def hoch(im,h): return im.resize((max(1,round(im.width*h/im.height)),round(h)),Image.LANCZOS)
def breit(im,b): return im.resize((round(b),round(im.height*b/im.width)),Image.LANCZOS)
sich=lambda im,n,q=90: im.save(OUT+n+'.webp',quality=q,method=6)
if __name__=='__main__':
    # --- Schiff
    leer=lambda: Image.new('RGBA',(830,650)); R=cut.frei('fHy2uYCY.png',False); f=R.width/740
    P=[(-5,-5),(200,-5),(200,50),(676,50),(676,66),(690,80),(620,101),(520,119),(370,130),(250,128),(188,117),(206,95),(192,42),(163,65),(0,51)]
    m=Image.new('L',(R.width*2,R.height*2)); ImageDraw.Draw(m).polygon([(x*f*2,y*f*2) for x,y in P],fill=255); m=np.array(m.resize(R.size,Image.LANCZOS)); A=np.array(R); hi,vo=A.copy(),A.copy(); hi[...,3]=np.minimum(A[...,3],np.where(m>0,255,0)); vo[...,3]=np.minimum(A[...,3],255-m)
    S=795/R.width; Y0=641-round(R.height*S)
    def rumpf(x): o=leer(); o.alpha_composite(breit(Image.fromarray(x),795),(15,Y0)); return o
    HI,VO=rumpf(hi),rumpf(vo); sich(HI,'schiff-innen'); sich(VO,'schiff-rumpf')
    T=cut.frei('NcPphK9w.png',False); t=np.array(T); h,w=t.shape[:2]
    def ecke(x0,y0,x1,y1): return bb(T.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))))
    segel,rad,mast,kiste=ecke(0,0,.47,.47),ecke(.5,0,1,.47),ecke(0,.47,.47,1),ecke(.5,.47,1,1); print('Teile',segel.size,rad.size,mast.size,kiste.size)
    s=np.array(segel); br=(s[...,3]>60).sum(1); j=np.where(br>segel.width*.5)[0]; segel=segel.crop((0,j[0]-1,segel.width,j[-1]+2)); segel=breit(segel,290); o=leer(); o.alpha_composite(segel,(405-145,84)); sich(o,'schiff-segel')
    FUSS=474; M=hoch(mast,FUSS-16); ma=np.array(M); sp=np.where((ma[...,3]>60).sum(0)>M.height*.6)[0]; mx=(sp[0]+sp[-1])//2; o=leer(); o.alpha_composite(M,(405-mx,16)); sich(o,'schiff-mast-3'); st=M.crop((sp[0]-1,M.height-300,sp[-1]+2,M.height))
    for n,y in ((1,332),(2,182)):
        z=st.crop((0,300-min(300,FUSS-y),st.width,300)); q=Image.new('RGBA',(st.width,FUSS-y))
        q.alpha_composite(z,(0,q.height-z.height)); 
        if q.height>z.height: q.alpha_composite(st.crop((0,0,st.width,q.height-z.height)),(0,0))
        d=ImageDraw.Draw(q); d.rounded_rectangle((0,0,q.width-1,16),7,fill=None,outline=(58,30,16,255),width=4); d.rectangle((4,9,q.width-5,18),fill=q.getpixel((q.width//2,30))); o=leer(); o.alpha_composite(q,(405-st.width//2,y)); sich(o,f'schiff-mast-{n}')
    rd=rad.resize((156,156),Image.LANCZOS); ra=np.array(rd); yy,xx=np.mgrid[0:156,0:156]; r=np.hypot(xx-77.5,yy-77.5)/78
    for n,g in ((1,(r<.755)&(r>.535)),(2,r<.755),(3,r<9)): q=ra.copy(); q[...,3]=np.where(g,q[...,3],0); o=leer(); o.alpha_composite(Image.fromarray(q),(30,Y0-96)); sich(o,f'schiff-rad-{n}')
    KA=cut.frei('fq8CVgfX.png',False); stapel=teil(KA,2); KI=bb(stapel.crop((int(stapel.width*.16),0,int(stapel.width*.84),int(stapel.height*.44)))); KI.save('/tmp/ki.png')
    v=np.array(VO)[...,3]/255.
    for n in (1,2,3):
        o=leer(); k0=breit(KI,124); o.alpha_composite(k0,(570,452-k0.height))
        if n>=2: k9=breit(KI,112); o.alpha_composite(k9,(578,452-k0.height-k9.height+30))
        if n==3: k2=breit(kiste,112); o.alpha_composite(k2,(664,452-k2.height))
        a=np.array(o); a[...,3]=(a[...,3]*(1-v)).astype(np.uint8); sich(Image.fromarray(a),f'schiff-kiste-{n}')
    # --- Pfosten
    p=teil(cut.frei('eR5jZJuW.png',False),1); p.thumbnail((200,200)); print('Pfosten',p.size); sich(p,'hafen-pfosten',92)
    # --- Rettungsring in zwei Hälften
    r=bb(cut.frei('ppuMtDc4.png',True)).resize((260,149),Image.LANCZOS); a=np.array(r); mi=66
    for n,s_ in (('ring-hinten',slice(mi,None)),('ring-vorn',slice(0,mi))): q=a.copy(); q[s_,:,3]=0; sich(Image.fromarray(q),n)
    # --- Brettrahmen: Rand 74 von 1000, Ecken und Kanten in richtiger Größe
    b=Image.open('4qA8mqLJ.png').convert('RGB'); a=np.array(b).astype(int); mg=(np.minimum(a[...,0],a[...,2])-a[...,1])>70; ys,xs=np.where(mg); x0,x1,y0,y1=[int(v) for v in (np.percentile(xs,.4),np.percentile(xs,99.6),np.percentile(ys,.4),np.percentile(ys,99.6))]; x0-=7; y0-=7; x1+=8; y1+=8
    B=Image.new('RGBA',(1000,1000)); c=74; L=852
    def st(box,g): return b.crop(box).resize(g,Image.LANCZOS)
    for (bx,po) in (((0,0,x0,y0),(0,0)),((x1,0,1024,y0),(926,0)),((0,y1,x0,1024),(0,926)),((x1,y1,1024,1024),(926,926))): B.paste(st(bx,(74,74)),po)
    for bx,g,po,sp in (((x0,0,x1,y0),(426,74),(74,0),0),((x0,y1,x1,1024),(426,74),(74,926),0),((0,y0,x0,y1),(74,426),(0,74),1),((x1,y0,1024,y1),(74,426),(926,74),1)):
        e=st(bx,g); B.paste(e,po); B.paste(e.transpose(Image.FLIP_TOP_BOTTOM if sp else Image.FLIP_LEFT_RIGHT),(po[0],po[1]+426) if sp else (po[0]+426,po[1]))
    sich(B,'brett-hafen',88)
    # --- Seepferdchen und Seeigel mit dem bisherigen Skript
    q=open('/home/claude/ka/see/cut.py').read().replace("/home/claude/kat-attack/bilder/",OUT).replace("'pferd.png'","'EpQwWjE6.png'").replace("'igel.png'","'rh3xpqJh.png'").replace("'v.png'","'/tmp/v.png'"); exec(q,{})
    g=Image.open(OUT+'seeigel.webp').convert('RGBA'); a=np.array(g); hv=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV); l=(hv[...,0]>115)&(hv[...,0]<160)&(hv[...,1]>40); hv[...,0]=np.where(l,11,hv[...,0]); hv[...,1]=np.where(l,np.clip(hv[...,1].astype(int)*1.75,0,235),hv[...,1]); hv[...,2]=np.where(l,np.clip(hv[...,2].astype(int)*1.1,0,255),hv[...,2]); a[...,:3]=cv2.cvtColor(hv,cv2.COLOR_HSV2RGB); sich(Image.fromarray(a),'seeigel-orange')
    # Schau
    Z=Image.new('RGB',(1800,1150),(95,165,215)); D=ImageDraw.Draw(Z)
    for i,(M_,S_,Q,N_,) in enumerate(((1,1,1,1),(2,1,2,2),(3,3,3,3))):
        o=leer(); o.alpha_composite(HI)
        L_=([f'schiff-mast-{M_}'] if M_ else [])+(['schiff-segel'] if S_==3 else [])+([f'schiff-rad-{Q}'] if Q else [])
        for n in L_: o.alpha_composite(Image.open(OUT+n+'.webp').convert('RGBA'))
        fl=breit(Image.open(OUT+'flosse-pfeife.webp').convert('RGBA'),191); o.alpha_composite(fl,(195,325)) ; x=.495
        for j,mn in enumerate(('turm','laeufer','dame','springer','bauer')): mm=hoch(Image.open(OUT+f'matrose-{mn}.webp').convert('RGBA'),143); o.alpha_composite(mm,(round(830*(.495,.555,.61,.66,.38)[j]),328)) if i==2 else None
        o.alpha_composite(VO); 
        if N_: o.alpha_composite(Image.open(OUT+f'schiff-kiste-{N_}.webp').convert('RGBA'))
        t_=breit(o,590); Z.paste(t_,(i*600,0),t_)
    x=10
    for n in ('hafen-pfosten','ring-hinten','ring-vorn','seepferd-weiss','seepferd-schwarz','seeigel','seeigel-orange','karte-seepferdchen'): im=Image.open(OUT+n+'.webp').convert('RGBA'); Z.paste(im,(x,480),im); x+=im.width+12
    im=Image.open(OUT+'brett-hafen.webp').convert('RGBA').resize((340,340)); Z.paste(im,(10,800),im); im=Image.open(OUT+'brett-hafen.webp').convert('RGBA').crop((0,0,600,330)); Z.paste(im,(380,800),im); Z.save('/tmp/t.png')
