# Inselkarte: Bilder aus dem Paket "Katzmandu-Inselwiesen" fürs Spiel bauen (Bogen 6x3, Zellen 400 px)
import numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage as N
S='/home/claude/inselwiesen-IXrk/Inselwiesen/'; O='/home/claude/kat-arena/bilder/'; T='/home/claude/ka/insel/'
def klein(i,g):
    a=np.asarray(i.convert('RGBA')).astype(float); a[...,:3]*=a[...,3:]/255
    k=np.stack([np.asarray(Image.fromarray(a[...,c].astype('float32'),'F').resize(g,Image.LANCZOS)) for c in range(4)],-1)
    k[...,3]=k[...,3].clip(0,255); k[...,:3]=np.where(k[...,3:]>0,k[...,:3]/np.maximum(k[...,3:],1e-3)*255,0).clip(0,255); return Image.fromarray(k.round().astype('uint8'),'RGBA')
def frei(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); weiss=a.min(2)>232
    l,n=N.label(weiss); r=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}; gr=N.sum(weiss,l,range(n+1))
    x=np.isin(l,list(r)); m=N.binary_fill_holes(~x)
    # weiße Löcher zwischen Geländern ebenfalls öffnen, die Laterne (oben) nicht
    for k in range(1,n+1):
        if k not in r and gr[k]>25:
            yy,_=np.where(l==k)
            if yy.mean()>330: m[l==k]=False
    m=N.binary_erosion(m,iterations=1); lab,n=N.label(m); m=lab==1+np.argmax(N.sum(m,lab,range(1,n+1)))
    al=N.gaussian_filter(m.astype(float),.8)*255
    im=Image.fromarray(np.dstack([a,al]).round().clip(0,255).astype('uint8'),'RGBA'); ys,xs=np.where(m); return im.crop((xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3))
def sauber(i): # Reste der Nachbarzelle am Rand entfernen
    a=np.asarray(i).copy(); l,n=N.label(a[...,3]>12); g=N.sum(a[...,3]>12,l,range(n+1))
    for k in range(1,n+1):
        y,x=np.where(l==k)
        if g[k]<9000 and (y.min()<4 or x.min()<4 or y.max()>763 or x.max()>763): a[l==k]=0
    return Image.fromarray(a,'RGBA')
q=lambda n,s,z:sauber(Image.open(S+n+'.png').convert('RGBA').crop((s*768,z*768,s*768+768,z*768+768)))
m=Image.open(S+'Fischmarkt.png').convert('RGBA'); w=m.width//2
turm=frei(T+'t2.png'); turm=Image.merge('RGBA',[*ImageEnhance.Color(ImageEnhance.Brightness(turm.convert('RGB')).enhance(1.12)).enhance(1.12).split(),turm.split()[3]])
f=768/turm.height; tz=Image.new('RGBA',(768,768)); tk=klein(turm,(round(turm.width*f),768)); tz.paste(tk,((768-tk.width)//2,0)); print('turm',turm.size)
L=[q('Dorf',0,0),q('Dorf',1,0),q('Dorf',0,1),q('Dorf',1,1),q('Kueste',0,0),tz,
   q('Kueste',0,1),m.crop((0,0,w,m.height)),m.crop((w,0,2*w,m.height)),q('Stern',0,0),q('Stern',1,0),q('Stern',0,1),
   q('Stern',1,1),q('Turnier',0,0),q('Turnier',1,0),q('Turnier',0,1),Image.open(S+'Pokal.png').convert('RGBA')]
B=Image.new('RGBA',(2400,1200))
for i,x in enumerate(L):
    if i==16: k=klein(x,(400,round(400*x.height/x.width))) if x.width>=400 else x
    else: k=klein(x,(400,400))
    B.paste(k,(i%6*400,i//6*400))
B.save(O+'insel-orte.webp',quality=84,method=6)
Image.open(T+'grund.png').convert('RGB').crop((0,0,2048,1152)).save(O+'insel.webp',quality=80,method=6)
for i in range(3): klein(Image.open(T+f'nebel{i}.png').crop((0,0,2048,1152)),(1024,576)).save(O+f'insel-nebel{i+1}.webp',quality=70,method=6)


# --- Gelände und Nebel aus der Kartenprobe rendern (vorher ausführen) ---
# # Grundbild der Insel aus der Kartenprobe rendern: Gelände + Feldraster + Lichtungen + Büsche, ohne Wege, Orte, Nebel
# from playwright.sync_api import sync_playwright
# u='file:///home/claude/inselwiesen-IXrk/Inselwiesen/Katzmandu-Inselwiesen.html'
# o='/home/claude/ka/insel/'
# with sync_playwright() as p:
#     b=p.chromium.launch(); g=b.new_page(viewport={'width':1672,'height':1100},device_scale_factor=2048/1672)
#     g.goto(u); g.wait_for_timeout(1500)
#     g.add_style_tag(content='.frame{max-width:none!important}header,#changes,.msg,.mapnav,#demo,footer,#choices,#story{display:none!important}.map{border-radius:0!important;box-shadow:none!important}#places,#cat,#goalGlow,#sea,#effects{display:none!important}.land{background-image:url(file:///home/claude/inselwiesen-IXrk/Inselwiesen/Inselwiesen.png)!important}')
#     g.evaluate("$('cells').innerHTML=meadowCache"); g.evaluate("document.getElementById('mist').style.display='none'"); g.wait_for_timeout(1500)
#     print(g.locator('#land').bounding_box()); g.locator('#land').screenshot(path=o+'grund.png')
#     # Nebelbänke einzeln, durchsichtig
#     g.evaluate("document.getElementById('mist').style.cssText='display:block;mask-image:none;-webkit-mask-image:none'")
#     g.add_style_tag(content='html,body,.map,.land{background:transparent!important}#cells,.sprig{display:none!important}')
#     for i in range(3):
#         g.evaluate(f"document.querySelectorAll('.bank').forEach((x,j)=>x.style.display=j==={i}?'':'none')"); g.wait_for_timeout(200)
#         g.locator('#land').screenshot(path=o+f'nebel{i}.png',omit_background=True)

# --- Nebel (breiter, 30.12.) ---
# # Nebelbänke mit Platz nach rechts (1972 statt 1672 breit) neu rendern
# from playwright.sync_api import sync_playwright
# from PIL import Image
# with sync_playwright() as p:
#     b=p.chromium.launch(); g=b.new_page(viewport={'width':1972,'height':941}); g.goto('file:///home/claude/inselwiesen-IXrk/Inselwiesen/Katzmandu-Inselwiesen.html'); g.wait_for_timeout(1200)
#     g.evaluate("""()=>{const m=document.getElementById('mist').cloneNode(true);document.body.innerHTML='';document.head.querySelectorAll('style').forEach(s=>s.remove());document.documentElement.style.background='transparent';document.body.style.cssText='margin:0;background:transparent';m.setAttribute('viewBox','0 0 1972 941');m.style.cssText='display:block;width:1972px;height:941px';document.body.appendChild(m)}""")
#     for i in range(3):
#         g.evaluate(f"document.querySelectorAll('.bank').forEach((x,j)=>x.style.display=j==={i}?'':'none')"); g.screenshot(path=f'/tmp/nb{i}.png',omit_background=True)
#         im=Image.open(f'/tmp/nb{i}.png').convert('RGBA'); im.resize((1208,576),Image.LANCZOS).save(f'/home/claude/kat-arena/bilder/insel-nebel{i+1}.webp',quality=70,method=6)
