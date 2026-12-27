# Fensterplatz im Zimmer (27.12.2026): zwei Raumbilder mit freigestelltem Fenster, dazu Schrank und Regal aus dem alten Zimmer
import cv2, numpy as np
D, B = 'docs/bilder/figuren/', 'bilder/'
def frei(im):  # Magenta → durchsichtig, Saum entfärben
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    m = ((np.minimum(r, b) - g) > 70).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    weit = cv2.dilate(m, np.ones((5, 5), np.uint8))
    a = 255 - cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), np.uint8)), (3, 3), 0)
    aus = im.copy(); saum = (weit > 0) & ((np.minimum(r, b) - g) > 12); aus[saum] = (18, 40, 74)
    return np.dstack([aus, a])
def speichern(n, im, q=84): cv2.imwrite(B + n + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q])
# hoch: 1024 × 1360
h = cv2.imread(D + 'zimmer-fensterplatz-hoch.jpg'); speichern('zimmer-hoch', frei(h))
# breit: Mittelpfosten weg, Boden nach vorn verlängern (Fluchtpunkt), Fenster und Bank um 70 Punkte breiter
w = cv2.imread(D + 'zimmer-fensterplatz-breit.jpg'); H, W = w.shape[:2]
w[101:402, 496:528] = w[250, 440]
for z in list(range(84, 106)) + list(range(390, 424)): w[z, 478:636] = w[z, 470]  # Rahmen oben und unten durchgehend
w[106:390, 632:642] = w[250, 440]
# Der halbe Teppich verschwindet: Dielen in den Fluchtpunkt weiterzeichnen, dann kommt der runde Teppich aus dem Hochformat
VP = (511, 270); maske = np.zeros((H, W), np.uint8); cv2.ellipse(maske, (494, 690), (274, 97), 0, 0, 360, 255, -1)
boden = w.copy()
for z in range(588, H): boden[z] = (w[z, 100:200].mean(0) + w[z, 830:930].mean(0)) / 2
for k in range(-6, 7): cv2.line(boden, (int(511 + k * 45), 588), (int(511 + k * 45 * (H + 60 - VP[1]) / (588 - VP[1])), H + 60), (22, 52, 92), 2, cv2.LINE_AA)
m3 = cv2.GaussianBlur(maske, (7, 7), 0)[..., None] / 255.; m3[:589] = 0; w = (boden * m3 + w * (1 - m3)).astype(np.uint8)
Z, VY, CX = 772, 270, 494
Y, X = np.mgrid[0:Z, 0:W].astype(np.float32); ys = np.where(Y < H - 1, Y, 2 * (H - 1) - Y); f = (ys - VY) / np.maximum(Y - VY, 1)
w = cv2.remap(w, np.where(Y < H - 1, X, CX + (X - CX) * f).astype(np.float32), ys.astype(np.float32), cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
N = W + 70; x = np.arange(N, dtype=np.float32); qx = np.interp(x, [0, 376, 636 + 70, N - 1], [0, 376, 636, W - 1]).astype(np.float32)
w = cv2.remap(w, np.tile(qx, (Z, 1)), np.tile(np.arange(Z, dtype=np.float32)[:, None], (1, N)), cv2.INTER_CUBIC)
tm = np.zeros(h.shape[:2], np.uint8); cv2.ellipse(tm, (508, 1136), (403, 169), 0, 0, 360, 255, -1)
tep = h[960:1312, 98:918]; tm = tm[960:1312, 98:918]; g = (680, 168); tep = cv2.resize(tep, g, interpolation=cv2.INTER_AREA); tm = cv2.resize(tm, g, interpolation=cv2.INTER_AREA)
tx, ty = 536 - g[0] // 2, 597; sch = np.zeros((Z, N), np.uint8); cv2.ellipse(sch, (536, ty + 90), (346, 84), 0, 0, 360, 110, -1); sch = cv2.GaussianBlur(sch, (13, 13), 0)[..., None] / 255.
w = (w * (1 - sch) + np.array([18, 44, 84]) * sch).astype(np.uint8); al = (tm / 255.)[..., None]; w[ty:ty + g[1], tx:tx + g[0]] = (tep * al + w[ty:ty + g[1], tx:tx + g[0]] * (1 - al)).astype(np.uint8)
speichern('zimmer-breit', frei(w[:766]))
# Möbel: ein Streifen mit Schrank (0…224) und Regal (224…520), Höhe 576
a = cv2.imread(D + 'zimmer.png')[..., :3]; s = cv2.imread(D + 'zimmer-sofa.jpg'); a = a.copy(); a[:684, 690:1000] = s[:684, 690:1000]
a[676:704, 742:784] = a[676:704, 790:832]  # Rest der Spielmaus
def stueck(x0, y0, x1, y1, poly):
    t = a[y0:y1, x0:x1]; m = np.full(t.shape[:2], cv2.GC_BGD, np.uint8); p = np.array(poly, np.int32) - [x0, y0]
    innen = np.zeros_like(m); cv2.fillPoly(innen, [p], 1); m[cv2.dilate(innen, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD; m[innen > 0] = cv2.GC_PR_FGD; m[cv2.erode(innen, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_FGD
    cv2.grabCut(t, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    k = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8); k = cv2.GaussianBlur(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), (3, 3), 0)
    return np.dstack([t, k])
schrank = stueck(0, 244, 216, 820, [(6, 284), (108, 268), (150, 254), (180, 264), (206, 300), (202, 312), (196, 330), (198, 756), (188, 764), (182, 744), (120, 794), (114, 808), (104, 790), (30, 772), (18, 784), (12, 744), (18, 324), (4, 308)])
regal = stueck(696, 272, 992, 784, [(708, 302), (728, 286), (982, 286), (986, 300), (978, 312), (976, 770), (960, 770), (948, 752), (752, 756), (744, 770), (718, 770), (718, 316), (708, 312)])
st = np.zeros((576, 520, 4), np.uint8); st[:, :216] = schrank; st[64:, 224:520] = regal; speichern('zimmer-moebel', st, 88)
