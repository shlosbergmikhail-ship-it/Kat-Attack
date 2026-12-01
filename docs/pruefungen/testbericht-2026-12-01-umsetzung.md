# Testbericht vom 1.12.2026 (iPad Air, Safari, Kapitel 1–5) – Umsetzung

Getestet von einer Kollegin über GitHub Pages, etwa 4 Stunden. Gesamturteil: „zu 90 % richtig gut“, Kapitel 3 am stärksten, Kapitel 5 zu lang und zu schwer.

## Fehler

| Befund | Umsetzung |
|---|---|
| iPad zoomt bei schnellem Tippen | `touch-action: manipulation` für die ganze Seite (das Brett hatte schon `none`) |
| Kapitel 4, Station 1: Figur abwählbar, zieht aber trotzdem | Bei nur einer ziehbaren Figur bleibt die Markierung stehen |
| Armee 3 „nicht gewinnbar“ | Alle 10 Aufgaben haben eine geprüfte Lösung; Sackgassen nach einem Fehlzug werden noch nicht gemeldet (offen) |
| Rochade wird abgefragt, ohne erklärt zu sein | offen: Erklärung vor der Rochade-Station (kommt mit Kapitel 10, siehe CURRICULUM-ABGLEICH.md) |
| Regel „Könige nie nebeneinander“ fehlt | neue Gruppe „Die Könige treffen sich nie“ in Kapitel 4 (Könige auf Abstand, Königsduell, Nutze den Fehler!) |
| Tipps stimmen vereinzelt nicht | ohne Beispiel nicht nachvollziehbar (offen) |

## Entscheidungen und Umsetzung

| Punkt | Umsetzung |
|---|---|
| Herzen verwirrend | In Übungen drei Versuche (🐾🐾🐾) pro Aufgabe, bei jeder neuen Aufgabe wieder voll; danach zeigt Mira die Lösung, und dieselbe Aufgabe kommt gleich noch einmal. Blitz-Runden: 9 Leben wie eine Katze. Prüfungen: der erste Zug zählt. |
| Kapitel 5 zu lang, zu schwer, „nur noch probiert“ | 20 → 11 Pflichtstationen: „Matt, Patt oder nur Schach?“ als eine Station; Grundreihen-, Treppen- und Kussmatt mit je 3 Aufgaben und einer Vorführung vorweg; ersticktes Matt und Leichtfiguren-Matt als Bonus; nur Schachpfad 1 Pflicht, Pfad 2 und 3 als „Schachpfad für Starke“ |
| „Wo kann der König hin?“ zu einfach | Der König steht jetzt im Schach, und mindestens ein freies Nachbarfeld ist angegriffen |
| Mattbilder vorher zeigen | Vorführung: Beispiel, Mattzug als Pfeil, Erklärung, „Jetzt du!“ |
| Bauer: Fische und Mäuse verwirrend | „Bauer fängt schräg“ ist jetzt ein Rasenmäher (jeder Zug fängt eine Maus); Umwandlung nur mit Fischen. Der Bauer bleibt die letzte Figur (wie bei Fritz & Fertig). |
| Erst Turm, dann Feldnamen? | ja, gewollt (schneller erster Erfolg) |
| Stempel: Kompetenzen zeigen; Abzeichen: Voraussetzungen zeigen | Stempel und Abzeichen antippbar; dazu Druckseite „Das kann ich schon“ |
| Geschichte ausbauen, Figuren vorstellen, eine Katze pro Kapitel | Mira als frühere dreifache Turniersiegerin, der Baron gewinnt seit ihrem Rückzug und fürchtet Neulinge. Pro Ort eine Katze, der der Baron Ärger gemacht hat (Bäckerin Brezel, Kapitän Flosse, Trainerin Tatze, Königin Samtpfote, Turmwächterin Wolke); ihr Dank ist der Stempel. Grafikliste jetzt 48 Bilder, erzeugt aus story.js. |
| Kapitel 2 mehr Geschichte, Beispiele vorweg | teilweise (Kapitän Flosse); Vorführungen für Kapitel 2 offen |

## Noch offen (Ideen aus dem Test)

- Namen eingeben, der in den Gesprächen vorkommt
- Texte selbst einsprechen (Vorlesen ist schon da)
- Wollknäuel oder Laserpunkt statt Zielscheibe
- „Fehler in der Aufstellung finden“
- Kapitel 2: „In Sicherheit“ in Wegziehen und Dazwischenstellen aufteilen; „Wer ist beschützt?“ immer mit echter Bedrohung; Wertetabelle vor der Wertefrage; Einführungsfenster wie in Kapitel 3
- Kapitel 4, Station 2: nach einem Fehler nur die Figur zeigen, die einen erwischt
- Armee 3: Sackgasse sofort melden
