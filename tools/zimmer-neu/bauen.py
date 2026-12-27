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
h = cv2.imread(D + 'zimmer-fensterplatz-hoch.jpg'); hf = frei(h)
# Das Kissen rückt nach rechts, weil links jetzt der Schrank an der Wand steht (er verdeckt die alte Stelle)
km = np.full(h.shape[:2], cv2.GC_BGD, np.uint8); kp = np.array([(134, 627), (170, 628), (225, 622), (262, 613), (270, 650), (296, 733), (240, 744), (172, 758), (155, 715)], np.int32); ki = np.zeros_like(km); cv2.fillPoly(ki, [kp], 1)
km[cv2.dilate(ki, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD; km[ki > 0] = cv2.GC_PR_FGD; km[cv2.erode(ki, np.ones((13, 13), np.uint8)) > 0] = cv2.GC_FGD
cv2.grabCut(h.copy(), km, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); ka = np.where((km == 1) | (km == 3), 255, 0).astype(np.uint8); ka = cv2.GaussianBlur(cv2.morphologyEx(ka, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), (3, 3), 0)
KX, KY = 112, 4; y0, y1, x0, x1 = 600, 770, 120, 306; al = (ka[y0:y1, x0:x1] / 255.)[..., None]; ziel = hf[y0 + KY:y1 + KY, x0 + KX:x1 + KX].astype(float)
ziel[..., :3] = h[y0:y1, x0:x1] * al + ziel[..., :3] * (1 - al); ziel[..., 3:] = 255 * al + ziel[..., 3:] * (1 - al); hf[y0 + KY:y1 + KY, x0 + KX:x1 + KX] = ziel.astype(np.uint8)
speichern('zimmer-hoch', hf)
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
# Der alte Schrank, einzeln (links im Zimmer)
a = cv2.imread(D + 'zimmer.png')[..., :3]
def stueck(x0, y0, x1, y1, poly):
    t = a[y0:y1, x0:x1].copy(); m = np.full(t.shape[:2], cv2.GC_BGD, np.uint8); p = np.array(poly, np.int32) - [x0, y0]
    innen = np.zeros_like(m); cv2.fillPoly(innen, [p], 1); m[cv2.dilate(innen, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_PR_BGD; m[innen > 0] = cv2.GC_PR_FGD; m[cv2.erode(innen, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_FGD
    cv2.grabCut(t, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    k = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8); k = cv2.GaussianBlur(cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), (3, 3), 0)
    return np.dstack([t, k])
schrank = stueck(0, 244, 216, 820, [(6, 284), (108, 268), (150, 254), (180, 264), (206, 300), (202, 312), (196, 330), (198, 756), (188, 764), (182, 744), (120, 794), (114, 808), (104, 790), (30, 772), (18, 784), (12, 744), (18, 324), (4, 308)])
speichern('zimmer-schrank', cv2.resize(schrank, (324, 768), interpolation=cv2.INTER_CUBIC), 88)
def moebel(datei, x0=0, y0=0, x1=None, y1=None):
    m = cv2.imread(D + datei)[y0:y1, x0:x1]; b, g, r = [m[..., i].astype(int) for i in range(3)]
    rosa = ((np.minimum(r, b) - g) > 60).astype(np.uint8); n, marken = cv2.connectedComponents(rosa); aussen = (marken == marken[2, 2]).astype(np.uint8) * 255
    aussen = cv2.dilate(aussen, np.ones((3, 3), np.uint8)); band = cv2.dilate(aussen, np.ones((5, 5), np.uint8)); m = m.copy(); m[(band > 0) & ((np.minimum(r, b) - g) > 12)] = (14, 34, 66)
    return np.dstack([m, 255 - cv2.GaussianBlur(aussen, (3, 3), 0)])
baum = moebel('zimmer-katzenbaum.jpg'); ohr = np.zeros(baum.shape[:2], np.uint8)  # ohne Katzenohren am Häuschen
for p in ([(300, 1180), (426, 1180), (426, 1236), (330, 1316), (300, 1330)], [(604, 1180), (722, 1180), (722, 1330), (694, 1312), (604, 1240)]): cv2.fillPoly(ohr, [np.array(p, np.int32)], 255)
baum[..., 3] = np.minimum(baum[..., 3], 255 - cv2.GaussianBlur(ohr, (3, 3), 0)); speichern('zimmer-baum', cv2.resize(baum[138:1692, 150:790], (320, 777), interpolation=cv2.INTER_AREA), 86)
d = cv2.imread(D + 'stationen-dinge.jpg'); print('Dinge', d.shape); H, W = d.shape[:2]
brett = moebel('stationen-dinge.jpg', int(W * .655), int(H * .54), int(W * .955), int(H * .945)); k = np.argwhere(brett[..., 3] > 40); (y0, x0), (y1, x1) = k.min(0), k.max(0) + 1; brett = brett[y0:y1, x0:x1]; print('Brett', brett.shape)
speichern('zimmer-brett', cv2.resize(brett, (240, round(240 * brett.shape[0] / brett.shape[1])), interpolation=cv2.INTER_AREA), 88)
