# Schneidet die Vorhänge aus den Zimmerbildern, damit sie im Wind wehen (js/fenster.js, wind()). Aufruf im Spielordner: python3 tools/zimmer-neu/vorhang.py
# Der Stoff wird vom Saatpunkt aus gefüllt, seine dunkle Kontur kommt dazu. Kissen und Decke liegen davor und bleiben ausgespart.
import cv2, numpy as np
TEILE = {  # Ausschnitt x0, y0, x1, y1 (gleich in js/fenster.js) und Saatpunkte
  'hoch': [((186, 252, 330, 699), [(225, 300), (290, 300), (215, 380), (225, 600), (250, 600), (262, 660), (230, 514)]), ((692, 252, 842, 699), [(730, 290), (780, 300), (800, 300), (765, 600), (800, 600), (790, 514)])],
  'breit': [((282, 66, 392, 372), [(300, 100), (320, 100), (350, 100), (368, 100), (305, 320), (320, 320), (330, 350), (310, 283)]), ((704, 66, 818, 428), [(725, 100), (745, 100), (780, 100), (765, 330), (790, 330), (780, 285)])],
}
for n, teile in TEILE.items():
    im = cv2.imread(f'bilder/zimmer-{n}.webp', cv2.IMREAD_UNCHANGED); f = im[..., :3].astype(int)
    hell = ((f.min(2) > 95) & (f.max(2) > 175) & (im[..., 3] > 200)).astype(np.uint8); bahn = []
    for (x0, y0, x1, y1), saat in teile:
        k = hell[y0:y1, x0:x1].copy(); m = np.zeros((k.shape[0] + 2, k.shape[1] + 2), np.uint8)
        for x, y in saat:
            for d in range(8):
                if k[y - y0, x - x0 + d] == 1: cv2.floodFill(k, m, (x - x0 + d, y - y0), 2, 0, 0, 4); break
        k = (k == 2).astype(np.uint8) * 255; k = cv2.morphologyEx(cv2.copyMakeBorder(k, 12, 12, 12, 12, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        k = cv2.dilate(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))[12:-12, 12:-12]; k = cv2.GaussianBlur(k, (3, 3), 0)
        b = im[y0:y1, x0:x1].copy(); b[..., 3] = np.minimum(k, b[..., 3]); bahn.append(b)
    H = max(b.shape[0] for b in bahn); bahn = [cv2.copyMakeBorder(b, 0, H - b.shape[0], 0, 0, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)) for b in bahn]
    aus = np.hstack(bahn); cv2.imwrite(f'bilder/zimmer-vorhang-{n}.webp', aus, [cv2.IMWRITE_WEBP_QUALITY, 88]); print(n, aus.shape)
