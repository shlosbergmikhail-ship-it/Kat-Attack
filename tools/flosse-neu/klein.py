from PIL import Image
B='/home/claude/kat-arena/'
P=Image.open('flosse-pfeife.png'); P.crop((56,196,946,836)).resize((460,331),Image.LANCZOS).save(B+'bilder/flosse-pfeife.webp',quality=92,method=6)
F=Image.open('flosse.png'); k=Image.new('RGBA',(560,560),(251,240,223,255)); k.alpha_composite(F.crop((0,0,560,535)),(8,25)); k.convert('RGB').resize((256,256),Image.LANCZOS).save(B+'bilder/kopf-flosse.png',optimize=True)
def vorlage(f,n):  # gleiche Größe wie bisher: 1024 x 1365
    m=Image.open(f); m.thumbnail((980,1320)); o=Image.new('RGBA',(1024,1365)); o.alpha_composite(m,((1024-m.width)//2,1345-m.height)); o.save(B+'docs/bilder/figuren/'+n)
vorlage('flosse.png','flosse.png'); vorlage('flosse-blasen.png','flosse-pfeife.png')
