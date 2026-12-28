# ausgeben.py <Werkstatt> <Spielordner>: schreibt die freigestellten Kätzchen (Nr. 204–214) als Spielbilder
# Kennungen bleiben wie bei den alten Kätzchen (Spielstände, Ausrufe in story.js), dazu kommen weiss und plauder
import sys,os,imagequant
from PIL import Image
W,S=sys.argv[1:3]; B=S+'/bilder/'
WER=dict(rot=('w','T1'),grau=('g','G1'),sw=('s','S1'),creme=('n','S3'),weiss=('a','N4'),plauder=('p','O3')); g=0
NUR=sys.argv[3:]  # z. B. „tanz“ oder „png“: nur diese Bilder
def ab(im,n,q=84):
    global g
    if NUR and not any(n.startswith(x) for x in NUR): return
    im.save(B+n,quality=q,method=6); g+=os.path.getsize(B+n)
for i,(o,p) in WER.items():
    s=Image.open(f'{W}/probe-{p}.png').convert('RGBA'); imagequant.quantize_pil_image(s,dithering_level=1.0,max_colors=256).save(B+f'kaetzchen-{i}.png',optimize=True); g+=os.path.getsize(B+f'kaetzchen-{i}.png')
    r=s.crop(s.getbbox()); ab(r.resize((round(r.width*180/r.height),180),Image.LANCZOS),f'rang-{i}.webp')
    for h in 'jubelt winkt staunt rennt fisch baron schnuppert tatzt troestet denkt mutig lacht duck ab flug land hinten hinaus'.split():
        ab(Image.open(f'{W}/ausw/{o}/fertig/{o}-{h}.png').convert('RGBA'),f'kz-{i}-{h}.webp')
    for h in('lang','rolle'):
        im=Image.open(f'{W}/ausw/{o}/fertig/{o}-{h}.png').convert('RGBA')
        if h=='lang': z=Image.new('RGBA',(720,482)); z.paste(im,(0,0)); im=z
        ab(im,f'kaetzchen-{i}-{h}.webp')
# Tanzstreifen für die Disco: acht Figuren, a und b eigene Tanzhaltungen, m = macht Mut, j = jubelt, Strich = gespiegelt, die achte springt
TANZ=dict(rot="a a' m m' a b a' j",grau="a a' b b' m a a' j",sw="a a' b b' a m a' j",creme="a a' b b' a m' b j",weiss="a a' b b' a b' a' j",plauder="a b a' b' a b b' j")
for i,(o,_) in WER.items():
    z=Image.new('RGBA',(315*8,330))
    for k,t in enumerate(TANZ[i].split()):
        im=Image.open(f"{W}/ausw/{o}/fertig/{o}-{dict(a='ta',b='tb',m='mutig',j='jubelt')[t[0]]}.png").convert('RGBA'); bb=im.getbbox(); im=im.crop(bb)
        if "'" in t: im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        f=min(.6,309/im.width,(305 if t=='j' else 322)/im.height); im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS); z.paste(im,(315*k+(315-im.width)//2,330-im.height-(22 if t=='j' else 4)))
    ab(z,f'tanz-{i}.webp',82)
print(round(g/1e6,2),'MB')
