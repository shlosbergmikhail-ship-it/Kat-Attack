# Fernseher mit Katzenohren-Antenne freistellen: fernseher.py <Bild.png> <Ziel.webp>   Quelle: docs/bilder/figuren/fernseher.jpg
# Der Bildschirm wird durchsichtig (nur die Lichtflecken bleiben), dahinter liegt im Spiel ein Bild aus dem Film
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); weiss = a.min(2) > 236; l, n = N.label(weiss); g = N.sum(weiss, l, range(n + 1))
m = N.binary_erosion(~np.isin(l, [k for k in range(1, n + 1) if g[k] > 60])); lab, n = N.label(m); m = lab == 1 + np.argmax(N.sum(m, lab, range(1, n + 1)))
al = N.gaussian_filter(m.astype(float), .8)
r, gg, b = a[..., 0], a[..., 1], a[..., 2]; grau = (b > r - 6) & (a.sum(2) > 170) & m; l, n = N.label(N.binary_opening(grau, iterations=2)); s = N.binary_fill_holes(l == 1 + np.argmax(N.sum(grau, l, range(1, n + 1))))
s = N.binary_dilation(s, iterations=3); hell = a.sum(2) > 330; glanz = N.gaussian_filter((s & hell).astype(float), 2) * .55; w = N.gaussian_filter(s.astype(float), 1)
A = al * (1 - w) + glanz * w; C = a * (1 - w[..., None]) + np.array([255, 255, 250]) * w[..., None]
i = Image.fromarray(np.dstack([C, A * 255]).round().clip(0, 255).astype('uint8'), 'RGBA'); ys, xs = np.where(m); k = (xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3); W, H = k[2] - k[0], k[3] - k[1]
y, x = np.where(s); print('Bildschirm in %:', [round(100 * v, 1) for v in ((x.min() - k[0]) / W, (y.min() - k[1]) / H, (x.max() - x.min()) / W, (y.max() - y.min()) / H)], 'Seiten', W, H)
i = i.crop(k); i.resize((round(620 * W / H * 1.0), 620), Image.LANCZOS).save(sys.argv[2], quality=88, method=6)
