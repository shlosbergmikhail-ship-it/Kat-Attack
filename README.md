# Cat-Attack 🐱♟

Kostenloses Schach-Lernprogramm für die eigenen Schachklassen (5. und 6. Klasse, Bayern).
Die Kinder lernen spielerisch und im eigenen Tempo; der Lehrer liefert Struktur, Hinweise, Live-Schach und Turniere.
Ziel am Ende: Taktikaufgaben mit 3 Halbzügen Tiefe lösen, die gängigen Mattbilder kennen, ganze Partien spielen.

## Stand (1.12.2026)

- ✅ Schach-Logik, Computergegner und Generatoren (`js/chess.js`), Prüfrunde 2 umgesetzt, alle Tests grün
- ✅ **Rohbau Kapitel 1–5** spielbar (Brett und Figuren, Schlagen und Beschützen, Mini-Partien, Schach, Matt in 1)
- ✅ Geschichte mit Szenen für Kapitel 1–5 (`js/story.js`), Grafikliste fertig
- ✅ Prüfung Kapitel 1–4 durch ChatGPT, Befunde umgesetzt
- ✅ Didaktische Prüfung Kapitel 1–5 (1.12.2026) umgesetzt: neue Prüfungen, Miras Trainingsplatz, Mattbilder, Turnierpass, Abzeichen
- ✅ Stil gefunden („einfacher, kräftiger Comic“), Scenario-Produktionstest am 30.11.2026
- ⏳ Prüfung Kapitel 5 und Geschichte, Test auf Schul-PCs und Tablets
- ⏳ Grafikproduktion mit Scenario (Dezember 2026 – Januar 2027)
- ⏳ Kapitel 6–10, Testversion bis April 2027, Test mit Schülern Mai – Juni 2027, Start September 2027

## Rohbau starten

**Online:** https://shlosbergmikhail-ship-it.github.io/Kat-Attack/ (GitHub Pages, wird nach jedem Push auf `main` neu gebaut)

Lokal: `index.html` im Browser öffnen, am einfachsten über einen kleinen Webserver:

```
python3 -m http.server
```

und dann http://localhost:8000 aufrufen. Ohne Zusatz wird freigespielt wie bei den Kindern (`?kind` geht weiterhin).
Mit `?alles-faellig` sind alle Wiederholungen sofort fällig (zum Testen von Miras Trainingsplatz).

**Testmodus (nur für Lehrkräfte):** `index.html?test` fragt einmal je Gerät nach dem Lehrer-Code (den kennt der Lehrer; alternativ `?test=CODE`). Dann sind alle Stationen offen, die Startseite zeigt Abkürzungen (alles geschafft, Kapitel 1–2 geschafft, Wiederholungen fällig, alle Szenen ansehen), und in jeder Station markiert ein Knopf ✓ die Station als geschafft.
Der Fortschritt liegt nur im Browser (localStorage).

## Ordner

| Ordner / Datei | Inhalt |
| --- | --- |
| `index.html`, `style.css` | Rohbau (Startseite und Aussehen) |
| `js/chess.js` | Schachregeln, Computergegner, Mini-Spiele, Aufgaben-Generatoren (läuft im Browser und in Node) |
| `js/app.js`, `js/board.js` | Startseite, Stationsrahmen, Hilfesystem, Fortschritt; Brett mit Maus- und Fingerbedienung |
| `js/content-k1.js` … `content-k5.js` | Inhalt der Kapitel: Stationen, Texte, Schwierigkeit |
| `js/k2.js` … `k5.js` | Stationsarten der Kapitel 2–5 |
| `js/k2-pools.js`, `js/k5-daten.js` | erzeugte, geprüfte Aufgaben (nicht von Hand ändern) |
| `js/story.js` | Geschichte: Szenen mit Sprecher, Text und Bildname |
| `js/kompetenzen.js` | Fähigkeiten und Kann-Sätze je Station, Abzeichen, Orte des Turnierpasses |
| `js/mattbilder.js` | Mattbilder erkennen und erzeugen (Grundreihe, Treppe, Kuss, erstickt) |
| `js/koenigsduell.js` | Königsduell: vollständig vorausberechnetes Spiel König gegen König |
| `js/einkasten.js` | Einkasten (Damen- und Turmmatt) mit Kasten-Anzeige und Tipps; Patt-Aufgaben |
| `js/falle.js` | Maus in der Falle: Figuren fangen (Generator und Station) |
| `js/notation.js` | Deutsche Kurznotation lesen und schreiben (Sf3, Lxe5, 0-0, exd6 e.p., d8=S#), Stellungen als Text wie im DSB-Diplom |
| `js/content-k7.js` … `js/content-k10.js` | Kapitel 7 Zirkuswiese (Gabel), 8 Sternwarte (Spieß, Fesselung, Abzug, Matt in 2), 9 Nebelwald (Remis, Schwarz am Zug), 10 Großes Katzenturnier |
| `js/taktik.js`, `js/taktik-pools.js` | Materialsuche, Motive, Matt in 2, Dauerschach; geprüfter Aufgabenvorrat (erzeugt mit `node tools/gen-taktik.js > js/taktik-pools.js`) |
| `js/taktik-stationen.js`, `js/remis-stationen.js`, `js/k10.js` | Stationen der Kapitel 7–10, Probe-Bauerndiplom |
| `js/bedroht.js` | Wer ist bedroht? (Fritz & Fertig): auf Zeit alle bedrohten Figuren antippen |
| `js/content-k6.js`, `js/fischmarkt.js` | Kapitel 6 „Der Fischmarkt“: Figurenwerte, Material zählen, Tausch, Einkaufen, Armee kaufen und gegen den Baron spielen, Spielautomaten (Fischkonto) |
| `js/notation-stationen.js` | Stationen zur Notation: Figurenbuchstaben, Stellung aufbauen, Wie viele Felder?, Züge lesen und schreiben, Partie nachspielen |
| `js/pieces.js` | Figurenbilder (Platzhalter, siehe unten) |
| `bilder/` | Bilder der Geschichte, Dateinamen laut Grafikliste |
| `tools/` | Werkzeuge: Schachpfad-Import, Aufgabenprüfung, Auswahl der Kernaufgaben, Generatoren |
| `daten/kern.json` | ausgewählte Kernaufgaben aus dem Schachpfad (Stationen 01–24) |
| `tests/` | automatische Tests |
| `docs/` | Konzept, Grafikliste, Scenario-Notizen, Prüfberichte |

## Tests

Node.js 18 oder neuer:

```
npm test                 # Regeln, Sonderfälle, Mini-Spiele, Generatoren, Mattbilder
npm install && npm run test:browser   # öffnet jede Station in jsdom (Rauchtest)
npm run test:computer    # Stärke und Rechenzeit des Computergegners (dauert länger)
```

## Werkzeuge (`tools/`)

| Datei | Aufruf |
| --- | --- |
| `import-pfad.js` | `node tools/import-pfad.js <pgn-dateien> > aufgaben.json` – liest den Lichess-Schachpfad ein und prüft jede Lösung |
| `pruefe-aufgaben.js` | `node tools/pruefe-aufgaben.js aufgaben.json > pruef.txt` – sucht, was ein Kind allein stören würde |
| `sfcheck.js` | `node tools/sfcheck.js aufgaben.json > sf.json` – prüft Aufgaben ohne Matt mit Stockfish 10 (`npm install stockfish@10`) |
| `auswahl.js` | im Ordner mit `aufgaben.json`, `sf.json`, `pruef.txt`: `node ../tools/auswahl.js` → `kern.json` |
| `baue-uebersicht.js` | im Ordner `daten/`: `node ../tools/baue-uebersicht.js` → `uebersicht.html` zum Durchsehen |
| `gen-k2.js` | `node tools/gen-k2.js > js/k2-pools.js` (dauert einige Minuten) |
| `grafikliste.js` | `node tools/grafikliste.js > docs/GRAFIKLISTE-GESCHICHTE.md` – Grafikliste aus der Geschichte |
| `gen-k5.js` | `node tools/gen-k5.js daten/kern.json aufgaben.json > js/k5-daten.js` |

`aufgaben.json` (alle 2.931 Aufgaben des Schachpfads) liegt nicht im Repository; sie entsteht mit `import-pfad.js` aus den PGN-Dateien.

## Dokumente

| Datei | Inhalt |
| --- | --- |
| [docs/KONZEPT.md](docs/KONZEPT.md) | Kernentscheidungen (Stand 24.11.2026) |
| [docs/KONZEPT-VOLLSTAENDIG.md](docs/KONZEPT-VOLLSTAENDIG.md) | Export des vollständigen Konzepts vom 20.11.2026; Arbeitsfassung: https://claude.ai/artifact/CFAV56q35h5CXcuc5J8Bdu |
| [docs/GRAFIKLISTE-GESCHICHTE.md](docs/GRAFIKLISTE-GESCHICHTE.md) | alle Bilder der Geschichte mit Dateiname und Motiv (erzeugt mit `node tools/grafikliste.js`) |
| [docs/CURRICULUM-ABGLEICH.md](docs/CURRICULUM-ABGLEICH.md) | Abgleich mit dem DSJ-Curriculum Schach (1. und 2. Lernjahr) |
| [docs/SCENARIO-STILTEST.md](docs/SCENARIO-STILTEST.md) | Stilentscheidung, Prompts |
| [docs/SCENARIO-PRODUKTIONSTEST.md](docs/SCENARIO-PRODUKTIONSTEST.md) | Produktionstest vom 30.11.2026, Tarife, Empfehlung |
| [docs/CHESSMATEC-ANALYSE.md](docs/CHESSMATEC-ANALYSE.md) | Strukturanalyse des Vorbilds ChessMatec/ChessWorld |
| [docs/pruefungen/](docs/pruefungen/) | Prüfauftrag Runde 2, Umsetzung der Code-Befunde, Prüfungen des Rohbaus durch ChatGPT (technisch, didaktisch) mit Umsetzung |

## Rechte und Datenschutz

- Das Repository ist öffentlich (seit 1.12.2026). `daten/kern.json` und `js/k5-daten.js` enthalten Aufgaben aus Büchern (Iwaschtschenko, Kostrow, Chanukow). Das Urheberrecht klärt die Schule; jede Aufgabe trägt ein Quellenfeld und lässt sich abschalten.
- Figuren in `js/pieces.js`: cburnett-Satz von Colin M. L. Burnett (über Lichess), GPLv2+ / CC BY-SA 3.0. Platzhalter bis zum eigenen Stil.
- Keine Namen auf dem Server, Anmeldung nur mit Klassencode. Keine Schülerdaten in dieses Repository.
