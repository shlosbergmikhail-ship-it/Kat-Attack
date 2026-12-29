# Taubenblauer Karton (Lehrkraft 28./29.12.): Hindernis auf dem Brett (ding-karton) und Kiste im Zimmer (zu, offen hinten, offen vorn). Aufruf im Spielordner.
import cv2, numpy as np
Q, B = 'docs/bilder/figuren/', 'bilder/'
def frei(datei):
    im = cv2.imread(Q + datei); f = im.astype(int); rosa = (np.minimum(f[..., 0], f[..., 2]) - f[..., 1]) > 45
    m = (~rosa).astype(np.uint8); n, L, S, _ = cv2.connectedComponentsWithStats(m); m = (L == 1 + S[1:, 4].argmax()).astype(np.uint8)
    k = cv2.floodFill(m.copy(), np.zeros((1026, 1026), np.uint8), (0, 0), 2)[1]; m[(k == 0)] = 1  # Löcher füllen
    m = cv2.erode(m, np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur(m * 255, (3, 3), 0)
    h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32); t = (h[..., 0] > 65) & (h[..., 0] < 105) & (h[..., 1] > 40); h[t, 0] += 5; h[t, 1] = np.minimum(255, h[t, 1] * 1.28 + 12)  # blauer und kräftiger, damit er weder Brett noch Sessel gleicht
    h[t, 0] = 106; h[t, 1] *= .5; h[t, 2] *= .86  # Lehrkraft 29.12.: „Die türkisen Dinger machen es etwas kaputt“ → ruhiges Taubenblau
    saum = (np.minimum(f[..., 0], f[..., 2]) - f[..., 1]) > 8; im2 = cv2.cvtColor(np.clip(h, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR); im2[saum] = (12, 26, 46)
    return np.dstack([im2, a])
def speichern(n, im, b, q=88): h = round(im.shape[0] * b / im.shape[1]); cv2.imwrite(B + n + '.webp', cv2.resize(im, (b, h), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, b, h)
zu, offen = frei('karton-zu.jpg'), frei('karton-offen.jpg')
ys, xs = np.where(zu[..., 3] > 128); print('zu', xs.min(), xs.max(), ys.min(), ys.max()); ys2, xs2 = np.where(offen[..., 3] > 128); print('offen', xs2.min(), xs2.max(), ys2.min(), ys2.max())
c = (xs.min() + xs.max()) // 2; m = (ys.min() + ys.max()) // 2; r = 424; br = zu[m - r - 14:m + r + 14, c - r - 14:c + r + 14].copy(); A = br[..., 3].copy(); dick = cv2.dilate(A, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23))); a_ = A[..., None] / 255.  # auf dem kleinen Feld: kräftigere Kontur
br[..., :3] = (br[..., :3] * a_ + np.array((12, 26, 46)) * (1 - a_)).astype(np.uint8); br[..., 3] = dick; speichern('ding-karton', br, 240)
x0, y0, x1, y1 = 52, 84, 974, 954
speichern('karton-zu', zu[y0:y1, x0:x1], 560); speichern('karton-hinten', offen[y0:y1, x0:x1], 560)
v = offen.copy(); maske = np.zeros(v.shape[:2], np.uint8); cv2.fillPoly(maske, [np.int32([[0, 480], [60, 478], [194, 403], [620, 522], [806, 399], [974, 450], [974, 1023], [0, 1023]])], 255); v[..., 3] = np.minimum(v[..., 3], maske); speichern('karton-vorn', v[y0:y1, x0:x1], 560)
