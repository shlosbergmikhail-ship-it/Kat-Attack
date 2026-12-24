# Schneidet die gemalte Deko der Dorfkarte aus (docs/bilder/figuren/deko-1.jpg, deko-2.jpg) -> bilder/deko-<name>.webp
import cv2, numpy as np, os
W = os.path.join(os.path.dirname(__file__), '..'); N = [['mohn', 'margeriten', 'busch', 'fass', 'baum', 'steine', 'korb', 'stumpf', 'lavendel', 'gras', 'mauer', 'blumen'],
     ['geranien', 'laterne', 'rosen', 'brunnen', 'heu', 'sonnen', 'kuerbis', 'karre', 'zaun', 'fahne', 'kisten', 'kugel']]
for b, namen in enumerate(N):
    im = cv2.imread(f'{W}/docs/bilder/figuren/deko-{b+1}.jpg'); H, B = im.shape[:2]
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(float); bg = np.median(np.r_[lab[:12].reshape(-1, 3), lab[-12:].reshape(-1, 3)], 0)
    d = np.sqrt((((lab - bg) * [.6, 1, 1]) ** 2).sum(2)); n, l, s, _ = cv2.connectedComponentsWithStats((d < 13).astype(np.uint8), connectivity=4)
    weg = np.isin(l, [i for i in range(1, n) if s[i, 4] > 45]).astype(np.uint8)
    for i, name in enumerate(namen):
        x0, x1, y0, y1 = max(0, i % 4 * B // 4 - 22), min(B, (i % 4 + 1) * B // 4 + 22), i // 4 * H // 3, (i // 4 + 1) * H // 3
        p = im[y0:y1, x0:x1].astype(np.float32); v = 1 - weg[y0:y1, x0:x1]
        n2, l2, s2, _ = cv2.connectedComponentsWithStats(v); v = np.isin(l2, [j for j in range(1, n2) if s2[j, 4] > 60 and (s2[j, 4] == s2[1:, 4].max() or (s2[j, 0] > 1 and s2[j, 0] + s2[j, 2] < v.shape[1] - 1))]).astype(np.uint8)
        a = cv2.GaussianBlur(cv2.erode(v, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8); a = np.clip((a - .15) / .8, 0, 1)
        if name == 'laterne':  # blauen Lichthof weg
            hof = (p[..., 0] > p[..., 2] - 4) & (p.mean(2) > 150); a = np.where(hof, 0, a)
        e = (a < .98) & (a > 0); p[..., 0] = np.where(e, np.minimum(p[..., 0], np.maximum(p[..., 1], p[..., 2]) + 4), p[..., 0])
        yy, xx = np.where(a > .4); s_ = np.s_[max(0, yy.min() - 2):yy.max() + 3, max(0, xx.min() - 2):xx.max() + 3]
        o = np.dstack([p, a * 255])[s_].astype(np.uint8); cv2.imwrite(f'{W}/bilder/deko-{name}.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 88]); print(f"{name}: {o.shape[1] / o.shape[0]:.2f},", end=' ')
