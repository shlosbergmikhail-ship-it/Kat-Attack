# Auf den Stationssteinen „… und Hindernisse“ stehen dieselben Kartons wie auf dem Brett statt der Holzkisten. Quelle ist der Stand davor aus Git.
import cv2, numpy as np, subprocess
MITTE = [(119, 56), (68, 76), (165.5, 76), (194, 109), (44, 118), (164.5, 156.5), (49, 173.5)]
VORN = {  # linker Rand der Figur vor dem letzten Karton
  'turm': [(53, 136), (54, 150), (60, 164), (57, 200)], 'laeufer': [(75, 134), (69, 143), (62, 163), (56, 186), (58, 202)],
  'dame': [(51, 143), (57, 156), (61, 172), (66, 178), (64, 204)], 'koenig': [(68, 136), (62, 148), (64, 162), (66, 176), (63, 204)]}
K = cv2.imread('bilder/ding-karton.webp', cv2.IMREAD_UNCHANGED)
for n in VORN:
    p = f'bilder/station-{n}-kisten.webp'; roh = subprocess.run(['git', 'show', 'e26dfe1:' + p], capture_output=True).stdout
    im = cv2.imdecode(np.frombuffer(roh, np.uint8), cv2.IMREAD_UNCHANGED).astype(np.float32); f = im.shape[1] / 240; alt = im.copy(); g = int(53 * f); k = cv2.resize(K, (g, g), interpolation=cv2.INTER_AREA).astype(np.float32)
    for i, (x, y) in enumerate(MITTE):
        X, Y = max(0, int(x * f - g / 2)), int(y * f - g / 2); z = im[Y:Y + g, X:X + g]; a = k[..., 3:] / 255; o = a + z[..., 3:] / 255 * (1 - a)
        z[..., :3] = (k[..., :3] * a + z[..., :3] * z[..., 3:] / 255 * (1 - a)) / np.maximum(o, 1e-3); z[..., 3:] = o * 255
    m = np.zeros(im.shape[:2], np.uint8); poly = VORN[n] + [(100, 210), (100, 130)]; cv2.fillPoly(m, [np.int32(np.array(poly) * f)], 255, cv2.LINE_AA); m = m[..., None] / 255.
    im = im * (1 - m) + alt * m; cv2.imwrite(p, np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); print(n)
