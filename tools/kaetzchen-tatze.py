"""Schnuppern und Tatzen (Lehrkraft 26.12.): schneidet aus docs/bilder/figuren/kaetzchen-<rasse>-tatze.jpg zwei Haltungen aus.
Beide schauen nach rechts und haben denselben Maßstab; die Füße stehen unten, die Hüfte liegt an derselben Stelle."""
import cv2, numpy as np, os
from PIL import Image
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
for n in ['rot', 'grau', 'sw', 'creme']:
    im = cv2.imread(f'{W}/docs/bilder/figuren/kaetzchen-{n}-tatze.jpg'); h, w = im.shape[:2]
    m = np.zeros((h + 2, w + 2), np.uint8); t = (5,) * 3
    for p in [(3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4), (w // 2, 5)]:
        cv2.floodFill(im.copy(), m, p, (0, 0, 0), t, t, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    bg = m[1:-1, 1:-1]; hg = np.median(im[bg > 0], axis=0); nah = np.abs(im.astype(int) - hg).max(axis=2) < 34
    fg = np.where((bg > 0) | nah & (cv2.dilate(bg, np.ones((5, 5))) > 0), 0, 255).astype(np.uint8)
    # eingeschlossener Hintergrund (zwischen Schwanz und Körper, Beinen) und lose Reste
    k, L, S, _ = cv2.connectedComponentsWithStats((nah & (fg > 0)).astype(np.uint8), connectivity=4)
    for i in range(1, k):
        if S[i, 4] > 60 and np.abs(im[L == i].mean(axis=0) - hg).max() < 12: fg[L == i] = 0
    k, L, S, _ = cv2.connectedComponentsWithStats(fg); fg[~np.isin(L, [i for i in range(1, k) if S[i, 4] > 9000])] = 0
    fg = cv2.erode(fg, np.ones((2, 2), np.uint8)); a = cv2.GaussianBlur(fg, (3, 3), 0)
    rgba = np.dstack([im[..., ::-1], a]); s = w / 1024
    for name, x0, sp in [('schnuppert', 14, False), ('tatzt', 554, True)]:
        c = rgba[int(136 * s):int(606 * s), int(x0 * s):int((x0 + 450) * s)]
        if sp: c = c[:, ::-1]
        Image.fromarray(c).resize((288, 301), Image.LANCZOS).save(f'{W}/bilder/kz-{n}-{name}.webp', quality=88, method=6)
