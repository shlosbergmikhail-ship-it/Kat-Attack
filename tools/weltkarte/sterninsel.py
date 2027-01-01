# Zierde der Sterninsel (Mikes Kritik 1.1.): neuer Nebelwald, Wege, Blumen, Strand. Wird von katzmattdu.py aufs Bild gerechnet.
# Alle Maße in Bildpunkten der Vorlage (1600 × 900). Braucht rsvg-convert.
import random, math, subprocess, io, numpy as np
from PIL import Image
U='#4A2810'  # Kontur wie bei den gemalten Häusern
def rechnen(s,k=2):
    r=subprocess.run(['rsvg-convert','-w',str(1600*k),'-h',str(900*k)],input=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">{s}</svg>'.encode(),capture_output=True,check=True).stdout
    return np.array(Image.open(io.BytesIO(r)).convert('RGBA').resize((1600,900),Image.LANCZOS)).astype(np.float32)
def auf(a,s,maske=None):
    b=rechnen(s); al=b[...,3:]/255; al=al if maske is None else al*maske[...,None]; return a*(1-al)+b[...,:3]*al
p=lambda P:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in P)+'Z'
def tanne(x,y,h,d='#1F4A44',l='#35705E',u=U):  # Fuß bei (x,y)
    w=h*.33; T=[(0,-h),(.42,-.66),(.3,-.66),(.72,-.4),(.55,-.4),(1,-.13)]; R=[(x+a*w if i else x,y+(b*h if i else b)) for i,(a,b) in enumerate(T)]; L=[(2*x-a,b) for a,b in R]; m=[(x+w*.1,y-h*.06)]
    return f'<rect x="{x-h*.045}" y="{y-h*.14}" width="{h*.09}" height="{h*.14}" fill="#6B4023" stroke="{u}" stroke-width="2.4"/><path d="{p(R+m+L[::-1][:-1])}" fill="{l}" stroke="{u}" stroke-width="3" stroke-linejoin="round"/><path d="{p([(x,y-h+2)]+[(a+1.5,b) for a,b in L[1:]]+[(x-w*.12,y-h*.07),(x-w*.1,y-h*.4)])}" fill="{d}"/>'
def busch(x,y,g=1,farbe=('#56701B','#7E9423')):
    return f'<g transform="translate({x} {y}) scale({g})"><path d="M-22 0L-25 -12L-15 -24L2 -28L18 -20L25 -8L22 0Z" fill="{farbe[1]}" stroke="{U}" stroke-width="{2.6/g:.2f}" stroke-linejoin="round"/><path d="M-22 0L-25 -12L-15 -24L-6 -14L-2 0Z" fill="{farbe[0]}"/></g>'
def stein(x,y,g=1): return f'<g transform="translate({x} {y}) scale({g})"><path d="M-14 0L-16 -8L-7 -16L6 -15L15 -6L14 0Z" fill="#D9B589" stroke="{U}" stroke-width="{2.2/g:.2f}" stroke-linejoin="round"/><path d="M-14 0L-16 -8L-7 -16L-3 -7L-5 0Z" fill="#A48763"/></g>'
def blumen(x,y,n,f,z):
    r=random.Random(z); s=''
    for _ in range(n):
        a,b=x+r.uniform(-20,20),y+r.uniform(-9,9); s+=f'<path d="M{a} {b}v6" stroke="#5E7420" stroke-width="2"/><circle cx="{a:.1f}" cy="{b:.1f}" r="3.700" fill="{r.choice(f)}" stroke="{U}" stroke-width="1.100"/><circle cx="{a:.1f}" cy="{b:.1f}" r="1.200" fill="#FFF3B8"/>'
    return s
halm=lambda x,y:f'<path d="M{x-5} {y}l-3 -8M{x} {y}v-11M{x+5} {y}l3 -8" stroke="#83891F" stroke-width="2.600" stroke-linecap="round" fill="none"/>'
def weg(P,z,b=15):  # Trittsteine auf hellem Sand, wie das Pflaster der Hafenstadt
    r=random.Random(z); K=[]; Q=[P[0]]+P+[P[-1]]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,40,endpoint=False):
            K.append(tuple(.5*((2*Q[i][j])+(Q[i+1][j]-Q[i-1][j])*t+(2*Q[i-1][j]-5*Q[i][j]+4*Q[i+1][j]-Q[i+2][j])*t*t+(3*Q[i][j]-Q[i-1][j]-3*Q[i+1][j]+Q[i+2][j])*t**3) for j in(0,1)))
    d='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in K); s=f'<path d="{d}" fill="none" stroke="#8C7B2C" stroke-width="{2*b+5}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="#D8BF83" stroke-width="{2*b}" stroke-linecap="round" stroke-linejoin="round"/>'
    l=0; vor=K[0]; k=0
    for q in K:
        l+=math.dist(vor,q); vor=q
        if l>15: l=0; k+=1; x=q[0]+(6 if k%2 else -6)+r.uniform(-2,2); y=q[1]+(-3 if k%2 else 3); s+=f'<path transform="translate({x:.1f} {y:.1f}) rotate({r.uniform(-14,14):.0f})" d="M-9 -2L-4 -6L5 -6L9 -1L6 5L-5 5Z" fill="{r.choice(["#E9D7A8","#DFC995","#F0E0B6"])}" stroke="#A98F58" stroke-width="1.500" stroke-linejoin="round"/>'
    return s
WEGE=lambda:weg([(338,452),(372,492),(352,540),(412,590),(462,650),(430,722),(330,758),(290,752)],1)+weg([(462,650),(520,712),(575,742)],2)+weg([(856,440),(838,486),(868,520),(900,545)],3)+weg([(575,742),(640,722),(720,716),(792,722),(835,700)],4)
def wald():
    hb='#3F6470','#5D8690'  # hintere Reihe, im Dunst
    s='<path d="M652 716Q646 690 690 676Q720 612 800 604Q900 584 968 628Q1004 660 990 700Q960 742 860 744Q700 756 652 716Z" fill="#7C8A2C"/><path d="M690 712Q690 682 740 670Q830 640 930 660Q976 680 962 708Q930 732 850 734Q720 740 690 712Z" fill="#5E7330"/>'
    for x,y,h in((742,640,118),(790,628,150),(880,626,156),(932,640,122),(836,618,132)): s+=tanne(x,y,h,*hb,'#31505C')
    s+=tanne(724,684,112)+tanne(950,684,116)
    s+=f'<path d="M768 706L760 640L772 590L764 512L806 552L836 544L866 552L908 512L900 590L912 640L904 706Z" fill="#35705E" stroke="{U}" stroke-width="3.400" stroke-linejoin="round"/><path d="M768 706L760 640L772 590L764 512L806 552L800 600L790 640L794 706Z" fill="#1F4A44"/><path d="M773 530L779 576L798 557Z" fill="#7FA36B"/><path d="M899 530L893 576L874 557Z" fill="#A5C07C"/><path d="M806 552L836 544L866 552L852 578L836 570L820 578Z" fill="#4B8A6C"/>'
    s+=f'<path d="M802 712V662Q804 622 836 618Q868 622 870 662V712Z" fill="#13222E" stroke="{U}" stroke-width="3.400"/><path d="M802 662Q804 622 836 618Q868 622 870 662" fill="none" stroke="#8A5A32" stroke-width="6"/><path d="M802 662Q804 622 836 618Q868 622 870 662" fill="none" stroke="{U}" stroke-width="1.600" transform="translate(0 4)"/>'
    s+=tanne(766,724,92)+tanne(916,726,98)+tanne(698,712,74)+tanne(972,708,80)
    for x,y,w,o in((742,720,62,.72),(914,728,70,.72),(836,736,92,.6),(690,706,36,.5),(978,704,34,.5)): s+=f'<path d="M{x-w} {y}q4 -11 {w*.4:.0f} -10q{w*.3:.0f} -14 {w*.66:.0f} -4q{w*.4:.0f} -7 {w*.6:.0f} 5q{w*.3:.0f} 0 {w*.34:.0f} 9q-4 9 {-w*.6:.0f} 7h{-w*.9:.0f}q{-w*.44:.0f} 3 {-w*.5:.0f} -7Z" fill="#EEF0E2" fill-opacity="{o}"/>'
    return s
def zier():
    rot=['#E8503A','#F4F0E0','#FFD25A']; rosa=['#F48FA8','#F4F0E0','#D95F8C']; blau=['#7FA9E0','#F4F0E0','#FFD25A']
    s=blumen(470,304,8,rosa,1)+blumen(660,306,8,rosa,2)+blumen(735,160,7,rosa,3)+blumen(420,118,6,rosa,4)+blumen(126,330,7,rot,5)+blumen(236,520,6,rot,6)+blumen(150,612,6,rot,7)+blumen(966,372,7,blau,8)+blumen(900,500,6,blau,9)+blumen(360,786,6,rot,10)+blumen(1000,690,5,blau,11)
    s+=busch(750,214,.9)+busch(706,148,.7)+busch(970,452,.85)+busch(122,742,.7)+busch(206,790,.75)+busch(392,200,.8)+stein(726,222,.8)+stein(948,462,.9)+stein(414,312,.8)+stein(244,792,.8)+stein(906,786,.9)+stein(140,360,.9)
    s+=''.join(halm(x,y) for x,y in((520,130),(770,196),(690,190),(110,346),(222,548),(160,560),(960,420),(880,470),(900,300+190),(300,800),(760,780),(820,790),(880,764),(980,640)))
    # Wimpelkette am Zirkuszelt, Popcornwagen
    s+=f'<path d="M388 566Q420 612 452 600" fill="none" stroke="{U}" stroke-width="2"/>'+''.join(f'<path d="M{x} {y}l9 3l-7 11Z" fill="{f}" stroke="{U}" stroke-width="1.300" stroke-linejoin="round"/>' for x,y,f in((393,574,'#FFD25A'),(405,588,'#E8503A'),(419,597,'#4E8FA0'),(434,601,'#FFD25A')))+f'<path d="M453 596V664" stroke="{U}" stroke-width="5" stroke-linecap="round"/><path d="M453 597V662" stroke="#B87333" stroke-width="2"/><circle cx="453" cy="594" r="4.500" fill="#FFD25A" stroke="{U}" stroke-width="1.800"/>'
    s+=f'<g stroke="{U}" stroke-width="2.400" stroke-linejoin="round"><path d="M134 726V694H176V726Z" fill="#E8503A"/><path d="M138 694V672H172V694Z" fill="#FFF0B8"/><path d="M130 674L138 656H172L180 674Z" fill="#F4F0E0"/><path d="M143 656L140 674H150L150 656ZM160 656V674H170L167 656Z" fill="#E8503A" stroke-width="1.400"/><path d="M142 690q3 -9 9 -6q5 -8 10 0q7 -2 7 6Z" fill="#FFF9E0" stroke-width="1.600"/><circle cx="145" cy="729" r="8" fill="#FFD25A"/><circle cx="167" cy="729" r="8" fill="#FFD25A"/></g>'
    # Strand: Sonnenschirm mit Ohren, Handtuch, Sandburg mit Katzenohren, Muscheln
    s+=f'<g stroke="{U}" stroke-width="2.400" stroke-linejoin="round"><path d="M436 792L474 782L492 796L452 806Z" fill="#4E8FA0"/><path d="M446 789.500L462 803.500M464 784.500L482 798.500" stroke="#F4F0E0" stroke-width="4"/><g transform="translate(88 -6)"><path d="M428 796L424 740" stroke-width="5"/><path d="M394 752Q396 722 424 718Q452 720 458 748Q450 742 441 748Q432 742 425 749Q416 743 409 750Q401 745 394 752Z" fill="#FFD25A"/><path d="M409 750Q410 730 424 718Q440 728 441 748Q432 742 425 749Q416 743 409 750Z" fill="#F4F0E0"/><path d="M402 731L400 716L412 722ZM438 721L450 714L450 729Z" fill="#FFD25A"/></g></g>'
    s+=f'<g stroke="#8E6230" stroke-width="2.200" stroke-linejoin="round"><path d="M646 790L650 770H690L694 790Z" fill="#E3B06C"/><path d="M652 770V754L655 745L661 752H667L673 745L676 754V770ZM678 772V760L680 754L684 758L688 754L690 760V772Z" fill="#F2C888"/><path d="M660 790V780Q666 772 672 780V790Z" fill="#9C6A34"/></g><path d="M664 745V732" stroke="{U}" stroke-width="2"/><path d="M664 732l11 4l-11 4Z" fill="#E8503A" stroke="{U}" stroke-width="1.300"/>'
    for x,y,f in((556,782,'#FFF0DC'),(544,760,'#F7A58C'),(618,776,'#FFF0DC'),(590,760,'#F7C98C')): s+=f'<path d="M{x-6} {y}Q{x-7} {y-9} {x} {y-9}Q{x+7} {y-9} {x+6} {y}L{x} {y+3}Z" fill="{f}" stroke="{U}" stroke-width="1.500"/><path d="M{x} {y+1}V{y-7}M{x-1} {y+1}L{x-4} {y-6}M{x+1} {y+1}L{x+4} {y-6}" stroke="{U}" stroke-width=".8"/>'
    # Fernrohr und Sternenkarte an der Sternwarte
    s+=f'<g stroke="{U}" stroke-width="2.200" stroke-linejoin="round"><path d="M985 406L976 440M985 406L994 440M985 406V438" stroke-width="3.400"/><path d="M968 410L998 392L1003 400L973 418Z" fill="#F2B33D"/><path d="M996 391L1006 386L1012 397L1003 402Z" fill="#5E8DC0"/></g>'
    return s
def sterninsel(a):
    wiese=np.array((177,163,52),np.float32); H,W=a.shape[:2]; alt=rechnen('<path d="M735 500H905L925 545L985 590L1015 680L985 742L880 765L760 762L640 738L612 712L640 706H735Z" fill="#fff"/>')[...,3]>128
    a=a.copy(); g=a[500:560,735:760]; grund=np.median(a[700:730,520:560].reshape(-1,3),0); hell,dunkel=np.median(a[520:545,650:700].reshape(-1,3),0),np.median(a[520:545,560:600].reshape(-1,3),0)
    gr=(np.abs(a-wiese).max(2)<26)
    weg_=alt&(a[...,2]<228); land=~((a[...,0]>215)&(a[...,2]>110)); a[weg_&land]=grund  # alte Tannen samt Dunst weg
    gr=(np.abs(a-wiese).max(2)<26)|(weg_&land)
    a=auf(a,WEGE(),gr.astype(np.float32)); a=auf(a,zier()); return auf(a,wald())
