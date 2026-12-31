# Gehäuse violett färben, Antenne und Knöpfe bleiben golden, der Hocker aus Holz: farbe.py <fernseher.webp (braun)> <Ziel.webp>
import sys, numpy as np
from PIL import Image
from matplotlib.colors import rgb_to_hsv, hsv_to_rgb
from scipy import ndimage as N
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(float) / 255; h = rgb_to_hsv(a[..., :3]); H = a.shape[0]
gold = N.gaussian_filter(((h[..., 0] > .092) & (h[..., 0] < .2) & (h[..., 1] > .35)).astype(float), 1.5) > .5
y = np.arange(H)[:, None] / H; x = np.arange(a.shape[1])[None] / a.shape[1]; gold &= (y < .25) | ((x > .78) & (y > .29) & (y < .64)) # nur Antenne, Lautsprecher und Knopf
m = N.gaussian_filter((((h[..., 0] < .17) | (h[..., 0] > .9)) & (h[..., 1] > .2) & ~gold & (y < .709)).astype(float), .7)[..., None]
q = h.copy(); q[..., 0] = .815; q[..., 1] *= .7; q[..., 2] *= .8
r = np.dstack([a[..., :3] * (1 - m) + hsv_to_rgb(q) * m, a[..., 3]]); Image.fromarray((r * 255).round().astype('uint8'), 'RGBA').save(sys.argv[2], quality=88, method=6)
