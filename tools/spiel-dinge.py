"""Gemalte Dinge und Kulissen für die kleinen Spiele in Kapitel 1 (25.12.2026): Fisch, Kiste, Ziel, Staub, Mopp, Kekse, Stroh aus
docs/bilder/figuren/spiel-dinge.jpg, dazu sechs neue Kulissen und fünf alte noch einmal fürs Querformat. Aufruf: python3 tools/spiel-dinge.py"""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stationsbilder as S  # wechselt in den Projektordner
B = S.frei_eng('docs/bilder/figuren/spiel-dinge.jpg')
def raus(n, *k, g=176):
    i = S.teil(B, *k); f = Image.new('RGBA', (max(i.size),) * 2); f.paste(i, ((f.width - i.width) // 2, (f.height - i.height) // 2)); f.resize((g, g), Image.LANCZOS).save(f'bilder/ding-{n}.webp', quality=88, method=6); print(n, i.size)
raus('fisch', 50, 55, 285, 285); raus('kiste', 300, 65, 510, 285); raus('ziel', 515, 70, 728, 285); raus('staub', 735, 65, 890, 295) if 0 else raus('staub', 738, 70, 962, 292); raus('mopp', 40, 365, 310, 640); raus('keks', 322, 415, 496, 605); raus('keks-hell', 498, 395, 698, 615); raus('stroh', 712, 375, 972, 632)
for n in ('lorenbahn', 'seilbahn', 'karussell', 'schneckengarten', 'dorfplatz', 'pruefung', 'hafen-quer', 'keller-quer', 'stall-quer', 'putz-quer', 'baeckerei-quer'): Image.open(f'docs/bilder/figuren/kulisse-{n}.jpg').convert('RGB').save(f'bilder/spiel-{n}.webp', quality=82, method=6)
