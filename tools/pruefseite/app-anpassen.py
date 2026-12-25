"""Prüfseite: js/app.js braucht dort zwei Zusätze (Testmodus mit ✓ zum Überspringen, Station für die Notizen).
Beim Aktualisieren der Prüfseite NIE js/app.js direkt aus main nehmen, sondern das Ergebnis dieses Aufrufs:
python3 tools/pruefseite/app-anpassen.py <Zieldatei>"""
import os, sys
s = open(os.path.join(os.path.dirname(__file__), '../../js/app.js'), encoding='utf-8').read()
for alt, neu in [
    ("  const testAngabe = location.search.match(/[?&]test(?:=([^&]*))?/);", "  const testAngabe = (function () { try { return localStorage.getItem('pruef-kindmodus') === '1'; } catch (e) { return false; } })() ? null : ['?test=turnier2027', 'turnier2027']; // Prüfseite: Testmodus an, außer „Wie ein Kind spielen“ ist gewählt"),
    ("app.classList.remove('kd-view', 'wk-view'); app.classList.add('station-view');", "app.classList.remove('kd-view', 'wk-view'); app.classList.add('station-view'); app.dataset.station = st.id; // Prüfseite: Notiz kennt die Station eindeutig")]:
    assert s.count(alt) == 1, 'Stelle nicht gefunden: ' + alt; s = s.replace(alt, neu)
open(sys.argv[1], 'w', encoding='utf-8').write(s)
