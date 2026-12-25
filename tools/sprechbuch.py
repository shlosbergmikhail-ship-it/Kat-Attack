"""Sprechbücher (vertonung/*/sprechbuch.csv, verweise.json) -> js/sprechbuch.js. Aufruf: python tools/sprechbuch.py"""
import csv, glob, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
buch, verweise = {}, {}
for f in sorted(glob.glob('vertonung/*/sprechbuch.csv')):
    for r in csv.DictReader(open(f, encoding='utf-8-sig', newline=''), delimiter=';'):
        assert re.fullmatch('[a-z0-9-]+', r['id']) and r['id'] not in buch, 'ID doppelt oder ungültig: ' + r['id']
        assert r['datei'] == r['id'] + '.wav' and r['sprechtext'].strip(), r['id']
        buch[r['id']] = [r['rolle'], r['anzeige'].replace('{hallo}', 'Hallo! ')]
    for v in glob.glob(os.path.dirname(f) + '/verweise*.json'): verweise.update(json.load(open(v, encoding='utf-8')))
assert set(verweise.values()) <= set(buch), 'Verweis ins Leere'
with open('js/sprechbuch.js', 'w', encoding='utf-8') as o:
    o.write('// Erzeugt mit tools/sprechbuch.py aus vertonung/*/sprechbuch.csv, nicht von Hand ändern. ID: [Rolle, angezeigter Text]\nwindow.SPRECHBUCH = {\n')
    o.write(',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in buch.items()))
    o.write('\n};\nwindow.SPRECHVERWEISE = ' + json.dumps(verweise) + ';\n')
print(len(buch), 'Sprechblasen,', len(verweise), 'Verweise')
