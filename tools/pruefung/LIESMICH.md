# Messskripte der unabhängigen Prüfung (Dezember 2026)

Diese Skripte gehören **nicht** zum Spiel und werden von `index.html` nicht geladen. Sie rechnen nach, ob das,
was eine Station behauptet, auf dem Brett auch stimmt. Alle laufen mit Node (ab Version 18) und benutzen die
Regeln des Spiels (`js/chess.js`) – **keine fremde Schach-Engine**. Was „bewiesen“ heißt, steht jeweils dabei;
alles andere ist eine Suche mit begrenzter Tiefe.

Ohne Angabe prüfen die Skripte den Stand, in dem sie liegen (dieses Repository). Als erstes Argument kann ein
anderer Ordner mit dem Spiel angegeben werden, zum Beispiel eine Kopie des Hauptstands.

| Skript | Frage | Aufruf (aus dem Hauptordner) |
|---|---|---|
| `pruefe-k5-pools.js` | Sind alle Mattaufgaben von Kapitel 5 eindeutig? Welche brauchen Regeln, die erst später kommen (Fesselung, Doppelschach, Abzug, Umwandlung, en passant)? | `node tools/pruefung/pruefe-k5-pools.js` |
| `pruefe-k7-gabelfeld.js` | Gabel-Einstieg des Hauptstands: Wie oft gewinnt die verlangte Gabel nichts? | `node tools/pruefung/pruefe-k7-gabelfeld.js <Ordner> 3000` |
| `pruefe-k7-gabelfeld-pilot.js` | Dasselbe für den neuen Erzeuger `Taktik.genGabelfeld` | `node tools/pruefung/pruefe-k7-gabelfeld-pilot.js "" 3000` |
| `pruefe-k8-linienfeld.js` | Spieß- und Fesselungs-Einstieg von Kapitel 8: Gewinnt der Zug, stimmt der Lehrsatz? | `node tools/pruefung/pruefe-k8-linienfeld.js "" 3000` |
| `pruefe-taktik-pools.js` | Feste Taktikaufgaben: Hält der Gewinn bei tieferer Rechnung? Passt die Lösung zum Motiv? | `node tools/pruefung/pruefe-taktik-pools.js` |
| `pruefe-pool-schlagzuege.js` | Wie oft gibt die Lösung Schach, wie oft schlägt sie nur eine hängende Figur? | `node tools/pruefung/pruefe-pool-schlagzuege.js` |
| `pruefe-dauerschach.js` | Dauerschach-Vorrat von Kapitel 9: Wie viele Schachgebote kann Weiß wirklich erzwingen? | `node tools/pruefung/pruefe-dauerschach.js "" 75 14` |
| `pruefe-kandidat.js` | Prüft eine vorgeschlagene Stellung für ein Remis durch Dauerschach (Beweis durch geschlossenen Plan) | `node tools/pruefung/pruefe-kandidat.js "" "<FEN>" 10` |
| `pruefe-kandidat-station.js` | Wie würde die vorhandene Station „Rette dich mit Dauerschach“ eine vorgeschlagene Stellung behandeln (Vorratskriterium, Matt in 1 oder 2, angenommene Schachgebote entlang einer Zugfolge)? | `node tools/pruefung/pruefe-kandidat-station.js "" "<FEN>" "h4g5 g8h8 g5f6 h8g8"` |
| `pruefe-fesselung-zieht.js` | Fesselungs-Vorräte von Kapitel 8: Kann eine an den König gefesselte Figur trotzdem ziehen? | `node tools/pruefung/pruefe-fesselung-zieht.js` |
| `pruefe-screenshots.js` | Rechnet die Stellungen aus den Bildern der Lehrkraft nach (`screenshots.json`) | `node tools/pruefung/pruefe-screenshots.js` |

Hilfsdateien: `lade.js` lädt die Spielmodule in Node, `material.js` ist eine eigene Materialsuche (rechnet auch
Stellungen ohne Könige richtig), `mattanalyse.js` untersucht Mattstellungen (Fluchtfelder, Decker, Sonderregeln).

Grenzen: Die Materialsuche rechnet 4 bis 6 Halbzüge tief und kennt keine Stellungsbewertung. Ein Ergebnis
„Gewinn hält nicht“ heißt: Innerhalb dieser Tiefe findet der Gegner eine Antwort, nach der nichts gewonnen ist.
Zweifelsfälle bitte am Brett oder mit einer Schach-Engine nachsehen.
