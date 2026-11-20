# Cat-Attack 🐱♟

Kostenloses Schach-Lernprogramm für die eigenen Schachklassen (5. und 6. Klasse).
Die Kinder lernen die Grundlagen (Ziehen, Schlagen, Mini-Partien) spielerisch und selbstständig;
im Unterricht bleibt Zeit für echtes Schach. Ziel ist die Brücke zur SchachUniversität.

## Dokumente

| Datei | Inhalt |
| --- | --- |
| [docs/KONZEPT-VOLLSTAENDIG.md](docs/KONZEPT-VOLLSTAENDIG.md) | Das vollständige Konzept (Lernpfad, Stationsarten, Katzenwelt, Bildschirme, Grafik, Lehrerbereich, Datenschutz, Zeitplan, offene Punkte) |
| [docs/KONZEPT.md](docs/KONZEPT.md) | Kurzfassung der Kernentscheidungen |
| [docs/CHESSMATEC-ANALYSE.md](docs/CHESSMATEC-ANALYSE.md) | Strukturanalyse des Vorbilds ChessMatec/ChessWorld |
| [docs/SCENARIO-STILTEST.md](docs/SCENARIO-STILTEST.md) | Stilentscheidung, Prompts, Scenario-Preise und Werkzeuge |

Die Arbeitsfassung des Konzepts liegt auf claude.ai: https://claude.ai/artifact/CFAV56q35h5CXcuc5J8Bdu.
Die Datei hier ist ein Export vom 20.11.2026 und wird bei größeren Änderungen aktualisiert.

## Für die Durchsicht

Am meisten hilft ein kritischer Blick auf:
- **Lernpfad und Selbstlernen (Kapitel 1–3):** Können 10-Jährige sich Ziehen und Schlagen damit wirklich ohne Lehrkraft beibringen?
- **Offene Punkte** am Ende des Konzepts
- **Zeitplan:** Ist Testversion Mai 2027 / Start September 2027 realistisch?
- **`src/chess.js`:** Korrektheit der Regeln und Generatoren, Architektur für die spätere Web-App

## Stand

- ✅ Schach-Logik und alle Aufgaben-Generatoren (`src/chess.js`), getestet
- ⏳ Prototyp Kapitel 1: Turm (Dezember 2026)
- ✅ Stil gefunden: „einfacher, kräftiger Comic“ (Scenario-Test vom 21.11.2026)
- ⏳ Stil-Modell trainieren und Grafik erzeugen (Dezember 2026 – Januar 2027)
- ⏳ Testversion (Januar – April 2027), Test mit Schülern (Mai – Juni 2027), Start September 2027

## Ordner

| Ordner | Inhalt |
| --- | --- |
| `src/` | Programmcode. `chess.js` = Schachregeln, Computergegner, Generatoren |
| `tests/` | automatische Tests |
| `docs/` | Konzept und Notizen |
| `index.html` | Startseite (wird später zum Prototyp) |

## Was `src/chess.js` kann

- **Schachregeln:** alle Züge inkl. Rochade, en passant, Umwandlung; Schach, Matt, Patt, Remis
- **Computergegner:** 3 Stärken (`bestMove(stellung, 1|2|3)`)
- **Partien ohne König:** Bauernkampf und Armee gegen Armee
- **Sammelspiele:** Fische, Mäuse, Hunde (`soloMoves`, `soloOptimal`)
- **Generatoren:** Rasenmäher, Zielfeld-Rennen, dunkles Labyrinth, Ziel angreifen, Schach geben, Matt in 1, aus dem Schach heraus
- **Pferdeäpfel:** Springer-Spiel mit Computergegner

Die Datei läuft ohne Abhängigkeiten im Browser (`<script src="src/chess.js">`) und in Node.

## Tests

Node.js 18 oder neuer:

```
npm test
```

## Datenschutz

Keine Namen auf dem Server, Anmeldung nur mit Klassencode (z. B. `5B-08`). Details im Konzept.
