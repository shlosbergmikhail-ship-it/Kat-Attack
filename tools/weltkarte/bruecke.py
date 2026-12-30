# Bogenbrücke zwischen Mattturm und Schachcafé freistellen: bruecke.py <Bild.png> <Ziel.webp>   Quelle: docs/bilder/figuren/insel-bruecke.jpg
import sys, numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage as N
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); weiss = (a.min(2) > 226) & (a.max(2) - a.min(2) < 16); l, n = N.label(weiss); g = N.sum(weiss, l, range(n + 1))
m = ~np.isin(l, [k for k in range(1, n + 1) if g[k] > 14]); m = N.binary_erosion(m); lab, n = N.label(m); m = lab == 1 + np.argmax(N.sum(m, lab, range(1, n + 1)))
al = N.gaussian_filter(m.astype(float), .8) * 255; b = Image.fromarray(np.dstack([a, al]).round().clip(0, 255).astype('uint8'), 'RGBA'); rgb = ImageEnhance.Brightness(b.convert('RGB')).enhance(1.1); b = Image.merge('RGBA', [*rgb.split(), b.split()[3]])
S = .24; W, H = b.size # senkrecht scheren: Pfosten bleiben gerade, die Brücke wird steiler und passt in die Bucht
b = b.transform((W, H + int(S * W)), Image.AFFINE, (1, 0, 0, -S, 1, 0), Image.BICUBIC); b = b.crop(b.getchannel('A').getbbox()); b = b.resize((520, round(520 * b.height / b.width * 1.29)), Image.LANCZOS)
b.save(sys.argv[2], quality=88, method=6); print(b.size)
