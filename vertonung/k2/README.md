# Kat-Attack · Vertonung für Kapitel 2 (Mäusehafen)

Aufgebaut wie [Kapitel 1](../k1/README.md): gleiche Spalten, gleiche Werkzeuge, gleiche Rollen. Neu ist nur **Kapitän Flosse** (`flosse` in [rollen.json](rollen.json)), der auf der Hafenkarte spricht. Noch gibt es keine Aufnahmen.

- [sprechbuch.csv](sprechbuch.csv): 187 Sprechtexte. Der angezeigte Text ist der gesprochene Text. Die zwölf Zeilen mit einer Zahl in der Spalte `probe` sind der Hörtest.
- [verweise.json](verweise.json): gleiche Sätze innerhalb des Hafens. [verweise-kapitel-1.json](verweise-kapitel-1.json): Sätze, die es in Kapitel 1 schon gibt. Dafür wird **nichts neu** aufgenommen.
- [START.md](START.md): Ablauf am KI-Rechner. [INTEGRATION.md](INTEGRATION.md): Einbau ins Spiel.
- [Hoerprobe.html](Hoerprobe.html): zum Lesen und Bewerten, nach dem Herunterladen öffnen.

Nach jeder Textänderung: `python studio.py check`, `python pult.py` und im Hauptordner `python tools/sprechbuch.py`. IDs bleiben immer gleich, auch wenn sich der Text ändert.
