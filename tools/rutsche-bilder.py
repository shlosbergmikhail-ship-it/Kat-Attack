"""Bauernrutsche (26.12.2026): Rutsche, Heuhaufen, Kulisse Burghof und Karten-Turm aus docs/bilder/figuren. Aufruf: python3 tools/rutsche-bilder.py"""
import os, sys, cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stationsbilder as S  # wechselt in den Projektordner
def frei(datei, tol):
    a = cv2.imread(datei); h, w = a.shape[:2]; m = np.zeros((h + 2, w + 2), np.uint8); t = (tol,) * 3
    for p in [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)]: cv2.floodFill(a.copy(), m, p, (0,) * 3, t, t, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    bg = m[1:-1, 1:-1]; hg = np.median(a[bg > 0], axis=0); nah = (np.abs(a.astype(int) - hg).max(2) < 14).astype(np.uint8); k, L, s, _ = cv2.connectedComponentsWithStats(nah, connectivity=4)
    for i in range(1, k):
        if s[i, 4] > 700: bg[L == i] = 255
    fg = cv2.erode(np.where(bg > 0, 0, 255).astype(np.uint8), np.ones((3, 3), np.uint8)); return np.dstack([a[..., ::-1], cv2.GaussianBlur(fg, (3, 3), 0)])
B = frei('docs/bilder/figuren/rutsche-dinge.jpg', 5)
S.teil(B, 100, 40, 630, 400).resize((420, 280), Image.LANCZOS).save('bilder/rutsche.webp', quality=88, method=6)
k, L, st, _ = cv2.connectedComponentsWithStats((B[..., 3] > 30).astype(np.uint8)); H = B.copy(); H[L != L[600, 520], 3] = 0  # nur der Haufen, ohne lose Halme
h = S.teil(H, 160, 395, 875, 735); h.resize((360, round(360 * h.height / h.width)), Image.LANCZOS).save('bilder/rutsche-heu.webp', quality=86, method=6)
k = S.teil(frei('docs/bilder/figuren/karte-rutsche.jpg', 3), 90, 20, 930, 820); f = Image.new('RGBA', (600, 514)); k.thumbnail((600, 440), Image.LANCZOS); f.paste(k, ((600 - k.width) // 2, 0)); f.save('bilder/karte-rutsche.webp', quality=88, method=6)
Image.open('docs/bilder/figuren/kulisse-burghof.jpg').convert('RGB').save('bilder/spiel-burghof.webp', quality=82, method=6)
