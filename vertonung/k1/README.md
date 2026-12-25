# Kat-Attack · Vertonung für Kapitel 1

**Für Claude**  
Lies zuerst [INTEGRATION.md](INTEGRATION.md), [sprechbuch.csv](sprechbuch.csv), [rollen.json](rollen.json) und [verweise.json](verweise.json). Alle Dateien stehen hier entpackt bereit. Die CSV nutzt UTF-8 mit BOM und Semikolon. Die [Hörprobe](Hoerprobe.html) funktioniert lokal nach dem Download.

**Für die lokale Vertonung**  
[Komplettpaket herunterladen](Kat-Attack-Kapitel-1-Qwen.zip?raw=1), entpacken und [START.md](START.md) lesen. Zuerst die vier Hauptrollen und den Test mit zwölf Zeilen ausprobieren. Das Paket enthält die Werkzeuge und Texte. Die WAV-Dateien entstehen erst auf dem Zielrechner. Der Ablauf wurde mit Testdaten geprüft. Die GPU-Ausführung und die Stimmen sind noch zu testen.

## Übergabe für die Prüfseite

1. Im Branch `redaktion/katzendorf-sprechtexte` enthält der Commit `74de3d204bbb22055c341080e7cd23ee693b261d` die überarbeiteten Spieltexte und die Anpassung für kurze Einführungskarten. Die Basis ist `50aa068ea0f5c5554e9da1c02834b866446fa074`. Vergleiche die Änderungen mit der aktuellen Prüfseite. Übernimm sie gezielt und erhalte neuere Arbeiten an Animation, Sprache und Navigation.
2. Übernimm das Schema aus Kapitel 1 für den Mäusehafen. Behalte vorhandene IDs und ordne abweichende IDs über Verweise zu. Neue IDs sollen unabhängig von Zeilennummern und Textänderungen bleiben. Die vorhandenen Dateinamen aus Kapitel 1 sind eingefroren. Verwende Kapitelpräfixe für neue IDs. Im Sprechbuch sind die Werte der Spalte probe die Reihenfolge des Hörtests.
3. Erfasse emotionale Anweisungen in regie. Sende beim Sprechen nur sprechtext als Wortlaut. Die Referenzstimme im Base-Modus nutzt keine separate Regieanweisung. Unter [dynamisch.csv](dynamisch.csv) stehen technische Codeausdrücke zur Prüfung, die nicht eingesprochen werden dürfen.
4. Übernimm nur freigegebene Aufnahmen. Teste zunächst auf der Prüfseite. Bei fehlenden Clips muss das Spiel mit lesbarem Text weiterlaufen. Die öffentliche Spielversion bleibt unverändert.

Der Ordner enthält 390 eindeutige Sprechtexte, darunter 100 Kernclips. Die ZIP ist ein Standbild dieser Übergabe. Für spätere Änderungen gilt die entpackte CSV. Nach Textänderungen die HTML-Ansicht mit `python pult.py` aktualisieren und die Paketversion beim erneuten Verteilen neu packen.
