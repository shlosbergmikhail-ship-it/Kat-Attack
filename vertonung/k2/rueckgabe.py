"""Erstellt nur die lokale ZIP für die Erprobung, ohne Upload."""
from studio import *
from zipfile import ZipFile, ZIP_STORED
v,rows=load()
files=[P('Hoerprobe.html'),P('START.md'),P('rollen.json')]
for role in v:
    if role!='katze':files.extend(P('casting')/(role+'-'+str(i)+'.wav') for i in [1,2,3])
for r in rows:
    if r['probe']:files.append(P('wav')/r['datei'])
for p in files:
    check(p.is_file(),'Fehlt noch: '+str(p))
    if p.suffix=='.wav':info(p)
target=P('Maeusehafen-Hoertest.zip')
with ZipFile(target.with_suffix('.tmp'),'w',ZIP_STORED) as z:
    for p in files:z.write(p,p.as_posix())
target.with_suffix('.tmp').replace(target)
print(target, 'enthält 12 Stimmproben und 12 Dialogzeilen. Bitte Auswahl der Rollen dazuschreiben.')
