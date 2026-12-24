# Zerlegt die gemalten Böden (bilder/land-*.webp, 1000 × 756) für die Formate hoch und flach der Dorfkarte (js/katzendorf.js):
# land-<name>-boden.webp = nur der leere Boden (darf gestreckt werden), land-<name>-haus.webp = das Gebäude, weich ausgeschnitten.
from PIL import Image, ImageFilter, ImageDraw
import os
B = os.path.join(os.path.dirname(__file__), '..', 'bilder')
L = {'turm': ((300, 60, 880, 330), (575, 375, 1000, 756)), 'laeufer': ((20, 60, 540, 520), (530, 330, 1000, 756)), 'dame': ((480, 60, 1000, 740), (45, 370, 510, 756)),
     'koenig': ((100, 330, 960, 700), (340, 0, 870, 325)), 'springer': ((520, 60, 980, 700), (30, 340, 500, 745)), 'bauer': ((40, 60, 960, 370), (380, 350, 1000, 756)), 'dorfplatz': ((60, 60, 640, 740), (610, 330, 1000, 756))}
for name, (boden, haus) in L.items():
    im = Image.open(f'{B}/land-{name}.webp').convert('RGB'); k = im.width / 1000
    c = lambda r: im.crop([round(v * k) for v in r])
    c(boden).resize((800, 640), Image.LANCZOS).save(f'{B}/land-{name}-boden.webp', quality=82)
    p = c(haus); e = 36; m = Image.new('L', p.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((e, 4 if haus[1] == 0 else e, p.width - e, p.height - e), e, fill=255)
    p.putalpha(m.filter(ImageFilter.GaussianBlur(e * .42))); p.save(f'{B}/land-{name}-haus.webp', quality=86)
    print(name, p.size)
