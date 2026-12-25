# Merkliste (Stand 24.12.2026)

## Übernommen am 24.12.2026 (PR 127)
Zweig `kaetzchen-k2-k4`, voller Testlauf mit 60 Dateien ohne Fehler.
- [x] Das gewählte Kätzchen spielt in Kapitel 2 bis 4 mit (33 Bilder, Ausrufe je Rasse)
- [x] Gemalte Geschenke im Schrank, gemalter Steg, Licht und Schatten fürs Kätzchen
- [x] „Zum Thron!“: drei Szenenbilder (von der Prüfseite übernommen) mit Kätzchen
- [x] Elf gemalte Orden in Silber und Gold, gemalter Pokal
- [x] Gesichter für Wolke, Makrele, Pirouette, Komet und Moos (zweite Fassung, jede mit eigener Gestalt); ganze Figuren liegen in `docs/bilder/figuren/`
- [x] Kapitel 5 Mattturm: alle zehn Szenenbilder mit Kätzchen (Vorlagen `turm-*.jpg`, `wolke-posen.jpg`, `baron-turm.jpg`)
- [x] Schachcafé: alle fünf Szenenbilder mit Kätzchen (Vorlagen `cafe-innen.jpg`, `kruemel-cafe.jpg`)
- [x] Lange Treppe (6) und Abschluss des Mattturms (3): Szenenbilder mit Kätzchen (Vorlagen `turm-treppe.jpg`, `turm-tuer.jpg`, `turm-leuchtet.jpg`, `kruemel-treppe.jpg`)

## Karte Kapitel 1 (übernommen, PR 129)

- [ ] Dorfkarte Kapitel 1 responsiv: hochkant, quer und Laptop, größere Steine, kein Wischen (`js/katzendorf.js` FORMATE/GEO_K1, `tools/karten-boden.py`), freie Flächen als Terrassen-Relief (Lehrkraft 24.12. aus drei Fassungen gewählt; `tools/karten-relief.py`). Die gemalten Kleinigkeiten liegen als Vorlage in `docs/bilder/figuren/deko-1.jpg` und `deko-2.jpg`

## Pilot Übergänge (Zweig `uebergaenge`, nur Prüfseite)

- `js/buehne.js`: Karte → Brett → Stufen auf demselben Brett → Ergebniskarte → Karte; läuft im ganzen Mäusehafen außer der Prüfung (`AN`). Konzept: https://claude.ai/artifact/5WoUYTqeXEFxZzkXPvAjgK
- Regeln (Lehrkraft 25.12.): Figuren gleiten nur bei richtigen Zügen, sonst schrumpfen und neu aufspringen (gilt im ganzen Spiel, `js/board.js`). Automatisch weiter nur, wenn es nichts zu lesen gibt; nach einem Stern Merksatz mit Weiter-Pfeil. Erst Sterne, dann Kätzchen
- `FEST` in `js/buehne.js`: Feier je Kapitel (Mäusehafen Seifenblasen; Konfetti, Kronen, Turmspitzen, Dampf, Sternschnuppen, Glühwürmchen liegen bereit)
- Sprache: `js/stimme.js` (feste ID je Sprechblase, Marken, Dauer aus der Aufnahme). Drehbuch „Der Turm schlägt“: https://claude.ai/artifact/5f9tVgF51GD2iXtF8QjsLo. Noch keine Aufnahmen; die übrigen Texte sind noch nicht auf gesprochene Sprache umgestellt
- Offen: Freigabe der Lehrkraft, Test auf einem echten Schul-iPad, danach Katzendorf, Arena und Königshof

## Karten, noch offen
- [ ] Mäusehafen, Katzenarena und Königshof ebenso responsiv machen (dort muss man auf dem Handy noch wischen, Steine zu klein)

## Grafik, noch offen
- [ ] Es fehlen noch 85 Szenenbilder; als Nächstes das Damenschloss (`k5d`, 9 Bilder), dann der Fischmarkt (`k6`)
- [ ] Monokel des Barons ist noch die alte Zeichnung

## Kleinigkeiten
- [ ] Auf der Prüfseite, aber noch nicht in `main` (vom Kollegen, seit PR 128 erledigt): gemalte Kartensteine für Wischmopp, Disco, Ziel und Rennen (`karte-putz`, `karte-disco`, `karte-ziel`, `karte-renn`)
- [ ] Ausrufe des Kätzchens werden noch nicht vorgelesen
- [ ] Disco-Musik auf einem echten Gerät anhören
- [ ] Begrüßung, Bild 3 (`pro-3`): Kätzchen fehlt dort aus Platzgründen
