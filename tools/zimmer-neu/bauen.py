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
# Möbel von vorn (Schrank 0…446, Regal 446…842, Höhe 584): Magenta nur vom Rand her entfernen, damit die bunten Kleider bleiben
def moebel(datei):
    m = cv2.imread(D + datei); b, g, r = [m[..., i].astype(int) for i in range(3)]
    rosa = ((np.minimum(r, b) - g) > 60).astype(np.uint8); n, marken = cv2.connectedComponents(rosa); aussen = (marken == marken[2, 2]).astype(np.uint8) * 255
    aussen = cv2.dilate(aussen, np.ones((3, 3), np.uint8)); band = cv2.dilate(aussen, np.ones((5, 5), np.uint8)); m[(band > 0) & ((np.minimum(r, b) - g) > 12)] = (14, 34, 66)
    return np.dstack([m, 255 - cv2.GaussianBlur(aussen, (3, 3), 0)])
m = moebel('zimmer-schrank-regal.jpg'); st = np.zeros((584, 842, 4), np.uint8); st[:, :446] = m[60:644, 65:511]; st[:, 446:] = m[60:644, 554:950]; speichern('zimmer-moebel', st, 88)
baum = moebel('zimmer-katzenbaum.jpg')[138:1692, 150:790]; speichern('zimmer-baum', cv2.resize(baum, (320, 777), interpolation=cv2.INTER_AREA), 86)
