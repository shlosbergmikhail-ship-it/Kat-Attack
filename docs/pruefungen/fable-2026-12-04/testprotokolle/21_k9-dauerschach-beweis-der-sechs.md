<!-- Befehl je Stellung: node tools/pruefung/pruefe-kandidat.js "" "<FEN> w - - 0 1" 10 · ausgeführt am 5. Dezember 2026 im Pilot-Zweig (js/chess.js und js/taktik-pools.js sind dort gegenüber main 5dd7957 unverändert) · eigene Suche mit den Regeln des Spiels, keine fremde Engine -->
# Dauerschach-Vorrat von Kapitel 9: Gegenprobe mit dem Beweisskript

Zweck: Der Teilbericht B meldet sechs der zwölf Vorratsstellungen als bewiesenes Dauerschach (Nr. 2, 3, 4, 5, 8, 12). Hier ist geprüft, ob mein eigenes, anders gebautes Skript `pruefe-kandidat.js` für dieselben Stellungen einen geschlossenen Plan findet: eine endliche Menge von Stellungen, in der Weiß immer ein Schach hat, nach dem jede schwarze Antwort wieder in die Menge führt. Zum Vergleich läuft Stellung 1 mit, die als widerlegt gilt.

| Nr. | Stellung (Weiß am Zug) | Ergebnis von Schritt 3 „Ewiges Schach“ | Größe des Plans | Laufzeit |
|---|---|---|---|---|
| 2 | `8/6kp/6pp/8/4Q3/4P1P1/3n1K2/q1r5` | BEWIESEN | 4 Stellungen | 40 s |
| 3 | `8/6kp/5pp1/8/6Q1/3bP3/5K2/1rq5` | BEWIESEN | 21 Stellungen | 10 s |
| 4 | `8/6kp/6pp/8/7Q/8/2r3PP/qb5K` | BEWIESEN | 4 Stellungen | nach 150 s beendet (siehe unten) |
| 5 | `8/7k/4Q1pp/8/8/3b3P/7K/r1q5` | BEWIESEN | 5 Stellungen | 15 s |
| 8 | `8/6pk/7p/3Q4/8/3P4/2qbK3/2r5` | BEWIESEN | 9 Stellungen | 6 s |
| 12 | `8/6pk/7p/8/5Q2/6P1/3b3K/r1q5` | BEWIESEN | 9 Stellungen | 17 s |
| 1 | `6k1/5pp1/3Q4/8/8/8/rqr2P1P/6K1` | NICHT bewiesen (kein geschlossener Plan mit höchstens 10 Zügen Tiefe) | – | 37 s |

Anmerkungen:

- Die Größe des Plans weicht bei Nr. 3, 5, 8 und 12 von den Zahlen des Teilberichts B ab (dort 16, 3, 13, 11). Das ist kein Widerspruch: Beide Verfahren suchen irgendeinen geschlossenen Plan, nicht den kleinsten.
- Bei Nr. 4 habe ich den Lauf nach 150 Sekunden beendet. Bis dahin war Schritt 3 mit dem Ergebnis BEWIESEN ausgegeben; die Schritte 4 (Matt nur mit Schachgeboten) und 5 (erste Schachgebote einzeln) waren noch nicht fertig. Für diese Stellung ist hier also nur das Dauerschach belegt. Nach dem Teilbericht B kann in Nr. 2 und Nr. 4 nach einem schwachen Zug des Barons ein Matt entstehen.
- „NICHT bewiesen“ bei Nr. 1 ist für sich keine Widerlegung. Die Widerlegung (Weiß kann höchstens 9 Schachgebote erzwingen) steht in den Protokollen 15 und 15b.
- Die übrigen Stellungen (Nr. 6, 7, 9, 10, 11) sind in diesem Lauf nicht geprüft.

Schluss: Die sechs Stellungen Nr. 2, 3, 4, 5, 8 und 12 sind mit zwei unabhängig gebauten Rechnungen als Dauerschach bewiesen. Sie eignen sich als sofortiger Ersatzvorrat (Befund B-01).
