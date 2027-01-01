# Gemalte Katzenlaterne für Katzmattdu (Johannes 1.1.2027): Magenta freistellen, zuschneiden, verkleinern. Aufruf im Projektordner.
import numpy as np
from PIL import Image
a = np.array(Image.open('docs/bilder/figuren/katzmattdu-laterne.jpg').convert('RGB')).astype(float)
m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; hg = np.median(m[:30]); bg = np.median(a[:30].reshape(-1, 3), 0)
al = 1 - np.clip((m - hg * .16) / (hg * .55), 0, 1)
c = np.where(al[..., None] > .02, (a - bg * (1 - al[..., None])) / np.maximum(al[..., None], .02), 0).clip(0, 255)
ex = np.maximum(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0) * (al < .98); c[..., 0] -= ex; c[..., 2] -= ex; al[al < .08] = 0
im = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype('uint8'))
im = im.crop(im.split()[3].point(lambda v: 255 if v > 60 else 0).getbbox())
im.convert('RGBa').resize((round(im.width * 312 / im.height), 312), Image.LANCZOS).convert('RGBA').save('bilder/katzmattdu-laterne.webp', quality=88, method=6)
