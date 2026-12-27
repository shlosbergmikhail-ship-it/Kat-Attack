# Kapitän Flosse neu (Scenario Starter, 27.12.): freistellen, Farben, Pfeife und Seifenblasen (selbst gezeichnet)
import sys,math,numpy as np,cv2; sys.path[:0]=['/home/claude/ka/kick','/home/claude/ka/kneu','/home/claude/ka/hneu']
import cut, cairocffi as cairo
from PIL import Image
im=cut.frei('r3cP5KLe.png',True); a=np.array(im).astype(np.float32); n,l,s,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype(np.uint8)); keep=cv2.dilate((l==1+s[1:,4].argmax()).astype(np.uint8),np.ones((3,3)))>0; a[~keep,3]=0
hsv=cv2.cvtColor(a[...,:3].clip(0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); H,S,V=[hsv[...,k] for k in range(3)]; h,w=H.shape; yy=np.mgrid[0:h,0:w][0]/h
g_=lambda m,s=1.2:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
bart=g_(((H>12)&(H<34)&(V>70)&(yy>.132)&(yy<.33)&(S<225))|((H>12)&(H<34)&(S<125)&(V>120)&(yy<.62))); S=S*(1-.50*bart); V=np.minimum(255,V*(1+.07*bart))  # Bart und Mütze heller, weniger gelb
hose=g_((H>5)&(H<24)&(S>110)&(yy>.605)); gold=g_((H>15)&(V>170)&(S>150)&(yy>.605)&(yy<.72),2); hose=hose*(1-np.clip(gold*1.5,0,1)); V=V*(1-.14*hose); H=H-3*hose       # Hose und Stiefel rotbraun wie bisher
c=cv2.cvtColor(np.dstack([H,S,V]).clip(0,255).astype(np.uint8),cv2.COLOR_HSV2RGB); c=c.astype(np.float32); d=g_((V<105)&(S<150)&((H>60)|(S<60))&(yy>.27)); c[...,2]*=1+.16*d; c[...,0]*=1-.05*d; c[...,1]*=1-.06*d; c=c.clip(0,255).astype(np.uint8); F=Image.fromarray(np.dstack([c,a[...,3].clip(0,255).astype(np.uint8)])); print('Figur',F.size)
def flaeche(W,H): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); return s,cairo.Context(s)
def bild(s): W,H=s.get_width(),s.get_height(); b=np.ndarray((H,W,4),np.uint8,bytes(s.get_data()),0,(s.get_stride(),4,1)).astype(np.float32); al=np.maximum(b[...,3:],1)/255; return Image.fromarray(np.dstack([(b[...,2::-1]/al).clip(0,255),b[...,3]]).astype(np.uint8))
def pfeife(x,y,g=1.0):  # x,y = Mundwinkel im Bild der Figur
    s,k=flaeche(F.width+260,F.height+200); k.translate(x+260,y+200); k.scale(g,g); k.set_line_cap(1); k.set_line_join(1)
    def stiel(): k.move_to(70,-4); k.curve_to(10,2,-10,58,-72,66); k.curve_to(-120,70,-140,40,-140,10)
    for b,f in ((30,(.36,.17,.07)),(23,(.72,.38,.15)),(9,(.90,.56,.27))):
        stiel(); k.set_source_rgb(*f); k.set_line_width(b); k.stroke()
    k.move_to(-196,-52); k.curve_to(-196,40,-172,56,-140,56); k.curve_to(-108,56,-92,30,-90,-46); k.close_path(); p=cairo.LinearGradient(-196,0,-90,0); p.add_color_stop_rgb(0,.86,.50,.22); p.add_color_stop_rgb(.45,.74,.38,.15); p.add_color_stop_rgb(1,.47,.22,.09); k.set_source(p); k.fill_preserve(); k.set_source_rgb(.36,.17,.07); k.set_line_width(4); k.stroke()
    k.save(); k.translate(-143,-50); k.scale(1,.30); k.arc(0,0,58,0,7); k.restore(); k.set_source_rgb(.70,.17,.13); k.fill_preserve(); k.set_source_rgb(.36,.12,.07); k.set_line_width(5); k.stroke()
    k.save(); k.translate(-143,-51); k.scale(1,.28); k.arc(0,0,40,0,7); k.restore(); k.set_source_rgb(.36,.08,.07); k.fill(); return bild(s)
def blase(k,x,y,r,dick=.10):
    p=cairo.RadialGradient(x-r*.2,y-r*.2,r*.2,x,y,r); p.add_color_stop_rgba(0,1,1,1,.05); p.add_color_stop_rgba(.72,.80,.90,1,.14); p.add_color_stop_rgba(1,.70,.72,1,.50); k.arc(x,y,r,0,7); k.set_source(p); k.fill()
    for i in range(48):
        t=i/48; q=[.5+.5*math.cos(2*math.pi*(t*2+o)) for o in (0,.33,.66)]; k.arc(x,y,r*.94,2*math.pi*t,2*math.pi*(t+.024)); k.set_source_rgba(.55+.45*q[0],.55+.40*q[1],.75+.25*q[2],.85); k.set_line_width(r*dick); k.stroke()
    k.save(); k.translate(x-r*.42,y-r*.45); k.rotate(-.7); k.scale(1,.55); k.arc(0,0,r*.24,0,7); k.restore(); k.set_source_rgba(1,1,1,.95); k.fill(); k.arc(x+r*.45,y+r*.5,r*.08,0,7); k.set_source_rgba(1,1,1,.8); k.fill()
def blasen(W,H,L):
    s,k=flaeche(W,H); [blase(k,*q) for q in L]; return bild(s)
MUND=(120,352)
G=Image.new('RGBA',(F.width+260,F.height+200)); G.alpha_composite(F,(260,200)); G.alpha_composite(pfeife(*MUND,.66))
bx,by=260+MUND[0]-94,200+MUND[1]-60
MIT=G.copy(); MIT.alpha_composite(blasen(G.width,G.height,[(bx+4,by-22,27),(bx-62,by-84,42),(bx+20,by-128,25),(bx-108,by-190,56),(bx+4,by-232,36),(bx-168,by-300,28),(bx-74,by-330,48)]))
if __name__=='__main__':
    F.save('flosse.png'); G.save('flosse-pfeife.png'); MIT.save('flosse-blasen.png')
    z=Image.new('RGB',(1500,900),(200,210,220)); x=0
    for m in (F,G,MIT): q=m.copy(); q.thumbnail((490,880)); z.paste(q,(x,0),q); x+=500
    z.save('/tmp/f.png')
