# Cat-Attack – Prüfauftrag, Runde 2

Stand: 24.11.2026

## Worum es geht

Du hast am 23.11.2026 das Konzept für **Cat-Attack** geprüft, ein kostenloses Schach-Lernprogramm für die Schachklassen eines Lehrers (5. und 6. Klasse). Dein Bericht liegt bei (`06_Pruefbericht_Runde_1.pdf`). Damals hattest du nur eine Zusammenfassung. Das vollständige Konzept und den Code konntest du nicht sehen.

Diesmal bekommst du alles. Seit deiner Prüfung wurde viel entschieden. Bitte prüfe **den neuen Stand**, nicht noch einmal das ganze Konzept von vorn. Konzentriere dich auf die Fragen unten.

## Anlagen

| Datei | Inhalt |
| --- | --- |
| `01_Cat-Attack_Konzept.pdf` | das vollständige, aktualisierte Konzept (20 Seiten) |
| `02_chess.js` | Schachregeln, Computergegner, Mini-Spiele und Aufgaben-Generatoren |
| `03_rules.js`, `03_perft.js` | der Regelteil aus chess.js und der Perft-Test dazu |
| `04_import-pfad.js` | liest die Aufgaben des Lichess-Schachpfads ein und prüft jede Lösung |
| `05_Schachpfad_LIESMICH.md` | Aufbau des Schachpfads: 64 Stationen, Quellen, Regeln für die Kinder |
| `05_Schachpfad_Beispiel_*.pgn` | zwei Stationen als Stichprobe (Matt in 1 und Matt in 2) |
| `05_Import_Protokoll.txt` | Ergebnis des Imports über alle 2.931 Aufgaben |
| `06_Pruefbericht_Runde_1.pdf` | dein Bericht vom 23.11.2026 |

Ausführen: `node 03_perft.js` (dauert etwa 15 Sekunden) und `node 04_import-pfad.js <pgn-dateien> > aufgaben.json`. Beide brauchen `03_rules.js` im selben Ordner unter dem Namen `rules.js`.

## Was sich seit deiner Prüfung geändert hat

**Neue Fakten zum Rahmen**

- Bayern. Klassen bis 30 Kinder.
- Schach hat 45 Minuten pro Woche, erteilt als 90 Minuten alle zwei Wochen. Das sind etwa 19 Termine im Jahr.
- Cat-Attack ist eine **Ergänzung**, nicht an die Termine gebunden: freies Tempo, keine Fristen, kein Pflichtpensum. Der Lehrer liefert Struktur, Hinweise, Überprüfung, Live-Schach, Turniere und Förderung.
- **Programmiert wird von Claude.** Der Lehrer entscheidet und testet, wann er Zeit hat. Knapp ist also nicht die Programmierzeit, sondern die Zeit des Lehrers für Entscheidungen, Tests, Grafiken und Gespräche mit der Schule.
- Start im September 2027 nur mit der neuen Klasse 5. Klasse 6 wird im Schuljahr 2027/28 gebaut und ab 2028/29 gebraucht. Es gibt keine Eile.

**Das Ziel ist geklärt.** „3 Züge Tiefe“ heißt **3 Halbzüge** (ich – Gegner – ich), also Matt in 2 oder eine zweizügige Kombination. Grundlage ist der Schachpfad des Lehrers: Dort haben 55 % der Lösungen 3 Halbzüge, 26 % einen und 17 % fünf oder mehr.

**Der Lichess-Schachpfad ist die Aufgabenquelle.** Der Lehrer hat auf Lichess einen Pfad aus 64 Stationen mit 2.931 Aufgaben gebaut. Die Aufgaben stammen aus drei russischen Aufgabenbüchern (Iwaschtschenko 1988, Kostrow 2013/14 in sechs Bänden, Chanukow 2011). Entschieden ist:

- Die Stationen 01–24 (Matt in 1, Material gewinnen, Doppelangriff, Fesselung, Matt in 2) kommen in Klasse 5 ins Programm.
- Die Stationen 25–45 (Remis retten, Kombinationen) kommen in Klasse 6.
- Die Stationen 46–64 („Für Starke“) bleiben als Förderung auf Lichess.
- Das Urheberrecht klärt die Schule. Jede Aufgabe trägt deshalb ein Quellenfeld und lässt sich notfalls abschalten. **Bitte nicht rechtlich bewerten.**

**Damit wurden deine 22 fehlenden Kapitel ersetzt** durch 10 Kapitel in Klasse 5 (eines pro Ort im Katzenland) und einen Block für Klasse 6. Die Tabelle steht im Konzept unter „Lernpfad“.

**Der Code ist geprüft.**

- Der Perft-Test stimmt in allen sechs Standardstellungen exakt (Grundstellung bis Tiefe 5, Kiwipete bis Tiefe 4, Positionen 3–6).
- Noch offen: die dreifache Stellungswiederholung und das Remis bei Läufer gegen Läufer gleicher Farbe.
- Der Import fand zwei Fehler im Schachpfad (Iwaschtschenko Nr. 33 und Nr. 64) und rund 70 Matt-in-2-Aufgaben, deren Hauptlinie nicht im Matt endet (meist ist nur der Schlüsselzug notiert).

## Umgang mit deinen 27 Punkten

| Nr. | Dein Punkt | Umgang |
| --- | --- | --- |
| 1 | „Drei Züge“ definieren | übernommen: 3 Halbzüge; der Abschlusstest steht noch aus |
| 2 | Aufwand am falschen Ende | gelöst: durch den Schachpfad und weil Claude programmiert; schlanke Testversion übernommen |
| 3 | Weg zur ganzen Partie | übernommen: Partie-Leiter ab Kapitel 3, Kapitel 10 „Die ganze Partie“ |
| 4 | Figurenwerte, hängende Figuren | Figurenwerte standen schon im Konzept; „Was hängt?“ ist ergänzt, Material gewinnen kommt aus Schachpfad 04–06 |
| 5 | Taktik-Leiter | übernommen, über die Reihenfolge des Schachpfads |
| 6 | Mattbilder mit Namen | übernommen: Kapitel 5 und Mattbilder II in Klasse 6 |
| 7 | Klassencode erratbar | übernommen: zufällige Nummer plus geheimes Wortpaar |
| 8 | Datenschutz | übernommen: Bayern, Art. 85 BayEUG oder Einwilligung, Gespräch vor Weihnachten |
| 9 | Freischalten durch Lehrer, Pflicht in Unterrichtszeit | **abgewandelt:** freie Ergänzung ohne Fristen; feste Reihenfolge, Schnelltest zum Überspringen |
| 10 | Test mit echten Anfängern | übernommen |
| 11 | Kapitel 1 kürzen | übernommen |
| 12 | Wiederholen | übernommen: Aufwärm-Mix |
| 13 | Herzen entschärfen | übernommen |
| 14 | Zeitdruck, automatische Tipps | übernommen |
| 15 | Patt-Regel | übernommen |
| 16 | Selbstlernen ohne Sackgassen | übernommen; **gesprochene Sätze nicht nötig**, alle Kinder können gut Deutsch |
| 17 | echtes Brett | übernommen |
| 18 | 8×8-Brett | bestätigt |
| 19 | Lerntempi, Rolle des Lehrers | Rolle festgelegt; Endlos-Modus kommt später |
| 20 | Schulgeräte | übernommen: in Klasse 5 Schul-PCs, iPads erst ab Klasse 6 |
| 21 | Lichess-Datenbank | Hauptquelle ist jetzt der Schachpfad; die Datenbank dient als Ersatz und für den Endlos-Modus |
| 22 | Code prüfen, Pflege | Perft bestanden; Pflege übernommen |
| 23 | Barrierefreiheit | übernommen |
| 24 | Stil der Katze | übernommen: vorher Sechstklässlern zeigen |
| 25 | Notation | Feldnamen früh; sonst noch nicht entschieden |
| 26 | Diplom oder Turnier | offen |
| 27 | Ende einer Sitzung | übernommen |

## Deine Prüffragen

1. **Trägt der Lernweg?** Passt die Reihenfolge der 10 Kapitel in Klasse 5? Ist der Übergang von den eigenen Kapiteln 1–4 zu den Buchaufgaben ab Kapitel 5 zu steil? Sollte „Die ganze Partie“ früher kommen?
2. **Freies Tempo:** Wie hält das Programm 30 Kinder über zwei Jahre bei der Stange, ohne Fristen und mit Unterricht nur alle zwei Wochen? Was braucht der Lehrer in der Übersicht, um seine Rolle (Hinweise, Förderung, Turniere) gut auszufüllen?
3. **Testversion Mai 2027:** Stimmt der Umfang im Konzept unter „Ausbaustufen und Zeitplan“? Was fehlt dort, und was ist zu viel?
4. **Aufgaben aus den Büchern:** Sieh dir die Stichprobe und das Import-Protokoll an. Welche Risiken siehst du für Kinder, die allein üben? Zum Beispiel 751 Lösungen, die Stockfish ergänzt hat, Aufgaben mit nur dem Schlüsselzug, Stationen mit 35 bis 55 Aufgaben. Wie sollte das Programm damit umgehen?
5. **Code:** Prüf `02_chess.js` und `04_import-pfad.js` auf Fehler, besonders die Sonderfälle aus deinem Anhang (Rochade, en passant, Umwandlung, Partien ohne König). Was muss vor dem Bau der Oberfläche noch passieren?
6. **Abschlusstest:** Schlag einen konkreten Test für die drei Ziele vor, passend zum Schachpfad.
7. **Blinde Flecken:** Was übersehen wir noch?

## Form des Berichts

- Deutsch, einfache Sprache, kurze Sätze.
- Höchstens etwa 8 Seiten, also deutlich kürzer als beim ersten Mal.
- Gliederung: Gesamteinschätzung in wenigen Sätzen, dann je Prüffrage die Antwort, dann eine Liste „Muss vor Mai geändert werden“.
- Wo du von unseren Entscheidungen abweichen würdest, sag es klar und begründe es. Wo du zustimmst, reicht ein Satz.
