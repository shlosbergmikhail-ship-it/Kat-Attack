# D – Technikprüfung Kat-Attack: Architektur, Speicherstand, Schachregeln, Tests, Bedienbarkeit

Stand: Commit 5dd7957 (main), Prüfkopie `D:\TempSchach2\Kat-Attack-pruefkopie` (nur gelesen) · 2026-12-04 · Prüfer: Agent D
Alle Messwerte stammen aus eigenen Skripten in `D:\TempSchach2\werkzeug\agent-d\` (Aufruf `node <skript>.js`, Protokolle `*.log` im selben Ordner).
Lesehilfe: **B** = Beobachtung (durch Lauf oder Fundstelle belegt) · **S** = Schlussfolgerung · **F** = offene Frage. „Codelektüre" heißt: gelesen, nicht ausgeführt.
Prioritäten: P0 Blocker im Normalbetrieb · P1 vor dem Pilot bzw. vor dem Umbau · P2 wichtig, bald · P3 mittel · P4 Feinschliff · P5 Idee. Aufwand: S ≤ 1 h, M ≤ ½ Tag, L mehr.

## 1. Kurzfazit

1. Der Regelkern `js/chess.js` ist korrekt: Perft stimmt für fünf Referenzstellungen bis Tiefe 4 bzw. 5 in jeder Zahl, 141 gezielte Regelprüfungen ergaben keine Abweichung.
2. Einzige fachliche Eigenheit: dreifache Wiederholung und 50-Züge-Regel beenden die Partie automatisch, während Kapitel 9 „Remis verlangen" lehrt (D-11).
3. Das größte Risiko liegt im Fortschritt: ein localStorage-Schlüssel ohne Schemaversion, ein Profil je Browser, Speichern scheitert stumm, kein Export (D-01 bis D-03).
4. Umsortieren innerhalb eines Kapitels übersteht ein vorhandener Stand (Versuch mit 12 Fällen); aber jede Station hinter einer Kapitelprüfung sperrt das ganze Folgekapitel samt schon gelöster Stationen (D-04).
5. In Kapitel 10 sperrt eine verlorene ganze Partie Finale und Diplom; ein zufällig ziehendes Modellkind gewann 0 von 20 Partien (D-05).
6. Der Lehrer-Zugang ist eine Kindersicherung, kein Schutz: Code im Klartext im öffentlichen Quelltext, zwei Umgehungen ohne Code nachgewiesen (D-06).
7. In 32 von 285 Material-Taktikaufgaben gewinnt laut Projekt-Suche (Tiefe 4) auch ein anderer Zug; das Kind liest dann „Das gewinnt nichts." (D-15).
8. Der Computergegner rechnet im Spiel schnell (Median 37 ms, Maximum 510 ms auf dem Prüfrechner), aber synchron im Oberflächen-Thread (D-12).
9. Die Tests sind grün, laufen aber in keiner CI, sind teils nicht reproduzierbar und prüfen Speicherstand, Freischaltung und Sternevergabe nicht (D-19 bis D-22); das Brett ist nur mit Zeiger oder Finger bedienbar (D-23).
10. Unbedingt erhalten: Regelkern, vorab geprüfte und reproduzierbar erzeugte Aufgabenvorräte, tolerantes Laden des Speicherstands, Verzicht auf jede Fremdressource (Abschnitt 11).

## 2. Architektur und Datenmodell

**B (Aufbau).** Statische Seite ohne Build: `index.html` (48 Zeilen) lädt `style.css` (239 Zeilen) und 36 klassische `<script>`-Dateien in fester Reihenfolge: `chess.js`, `pieces.js`, `board.js`, `content-k1.js` … `content-k10.js`, `story.js`, `kompetenzen.js`, `app.js`, dann `k2-pools.js`, `k2.js`, `falle.js`, `bedroht.js`, `pferdeaepfel.js`, `k3.js`, `koenigsduell.js`, `k4.js`, `k5-daten.js`, `mattbilder.js`, `einkasten.js`, `k5.js`, `notation.js`, `notation-stationen.js`, `fischmarkt.js`, `taktik.js`, `taktik-pools.js`, `taktik-stationen.js`, `remis-stationen.js`, `k10.js`. Keine Module, kein Bundler; die Reihenfolge ist die einzige Abhängigkeitsverwaltung.
**B (Größe).** `js/`: 7020 Zeilen, 571 kB unkomprimiert. Größte Dateien: `app.js` 1220 Zeilen/84 kB, `chess.js` 698/34, `k4.js` 616/40, `k2.js` 501/30, `fischmarkt.js` 354/24. Erzeugte Datendateien (je 2 Zeilen): `taktik-pools.js` 37 kB, `k5-daten.js` 20 kB, `k2-pools.js` 19 kB.
**B (globale Abhängigkeiten).** Inhalte liegen in `window.KAPITEL1..10`, Daten in `window.K2POOLS`, `K5DATEN`, `TAKTIK`, `KOMPETENZ`, `ABZEICHEN`, `TURNIER_ORTE`, `STORY`. `app.js` (eine IIFE) exportiert `window.CatAttack` (`:1218`); Stationsmodule hängen sich mit `CatAttack.TYPES.<typ> = (ctx, st) => …` ein. Regelfunktionen sind globale Funktionen; Top-Level-`const` aus `chess.js` (z. B. `sqName`) sind im Browser keine `window`-Eigenschaften (Falle in `taktik.js`, D-30).
**B (Ablauf einer Station).** `openStation(ci, i, opts)` (`app.js:348-449`) baut Kopfzeile, Sprechzeile, Brett und das Objekt `ctx` (say, hearts, score, timer, tray, overlay, `later`/`wait` mit Gültigkeitsmarke, `finish`) und ruft `TYPES[st.typ](ctx, st)`. `ctx.finish(sterne, text)` (`:402-433`) ruft `setStars` (nur Erhöhung, `:51`) und `logResult` (`:75-83`).

| Datei | Stationstypen (Zeile der Definition); 58 definiert, 56 benutzt |
|---|---|
| `js/app.js` | quiz 654, collect 701, race 735, mower 764, target 825, maze 869, apples 928, pawngame 1025 (ungenutzt), whofish 1046, setup 1101, boss 1161 |
| `js/k2.js` | attacked 155, defended 168, trade 182, values 227, guard 263, safe 326, boss2 369, aim 445 |
| `js/falle.js` · `bedroht.js` · `pferdeaepfel.js` · `k3.js` | falle 67 · bedroht 51 · apples2 53 · minigame 20 |
| `js/k4.js` | attack 224, kingwalk 268, checkquiz 336, givecheck 393, escape 412, special 435, kingduel 515, boss4 596 |
| `js/k5.js` | mattquiz 12 (ungenutzt), flight 53, pattquiz 106, pattfalle 134, boxmate 154, mate 258 |
| `js/notation-stationen.js` | buchstaben 50, aufbau 83, zaehlen 131, zuglesen 190, zugschreiben 245, nachspielen 273 |
| `js/fischmarkt.js` | preise 89, material 169, einkauf 195, markt 227, automat 332 |
| `js/taktik-stationen.js` · `remis-stationen.js` | gabelfeld 16, linienfeld 79, taktik 172 · remisquiz 40, dauerschach 65, alleschach 126 |
| `js/k10.js` | zugwahl 27, quadrat 82, partie 104, diplom 182 |

**B (Umfang, `pools.js`).** 147 Stationen: 112 Pflicht, 35 Bonus, 10 Prüfungen. Je Kapitel (Stationen/Pflicht/Bonus): K1 27/20/7 · K2 19/16/3 · K3 12/7/5 · K4 21/19/2 · K5 26/13/13 · K6 9/8/1 · K7 9/8/1 · K8 9/8/1 · K9 7/7/0 · K10 8/6/2. Nur in K10 steht hinter der Prüfung noch eine Station (`k10-diplom`, Bonus).
**B (Freischaltung, `app.js:53-57`, `:262`, `:268`).** Eine Station ist offen, wenn sie die erste des Kapitels ist, selbst Sterne hat oder die nächste davorstehende Pflichtstation Sterne hat; Bonusstationen sperren nichts. Zusätzlich muss das Kapitel offen sein: Die LETZTE Station des Vorkapitels braucht Sterne (nicht die Prüfung). Testmodus öffnet alles.
**B (Pflicht/Bonus/Prüfung).** Kennzeichen `st.bonus`, `st.boss` in den Inhaltsdateien. Auswertung: Stempel = Prüfungsstation hat Sterne (`:252`, Druckseite `:233`); Kurzfassung für den Trainingsplatz nur für Pflichtstationen ohne Prüfung (`:116-120`); Prüfungen über `examEnd` (`:168-175`); Schlussbild und Stempelmeldung `:420`, `:426`.

**B (Sternevergabe; Codelektüre, nicht je Typ durchgespielt).**

| Verfahren | Stationstypen | Regel |
|---|---|---|
| `quizResult` `app.js:62-66` | quiz, flight, special, zuglesen, gabelfeld, linienfeld, alleschach, zugwahl, quadrat (zählt Aufgaben mit Fehlversuch); whofish, attacked, defended, trade, values, checkquiz, pattquiz, buchstaben, zaehlen, zugschreiben, preise, material, remisquiz (zählt Fehler) | bestanden ab 75 % (aufgerundet); 0 Fehler 3 Sterne, 1 Fehler 2, sonst 1; darunter 0 |
| Zeit | quiz mit Uhr (`k1-brett2`) | Sekunden + 3 je Fehler: ≤ 30 → 3, ≤ 50 → 2, sonst 1 |
| Zugzahl gegen Bestweg | collect, target, attack, aim, kingduel, boxmate | 0 Mehrzüge 3; wenige (je Typ 2–10) 2; sonst 1; Abzug bei vielen Tipps |
| Herzen | mower, maze, guard, safe, falle, givecheck, escape, pattfalle, mate, taktik, dauerschach | kein Herz verloren 3; ≤ 2 verloren 2; sonst 1; gescheitert 1; minus 1 bei mehr als 2–4 Tipps |
| Deckel `pfeilDeckel` `app.js:60` | mower, target, guard, Serien, taktik | Lösungspfeil in einer Aufgabe gebraucht: höchstens 2 Sterne; in mehreren: höchstens 1 |
| Prüfung `examEnd` | boss, boss2, boss4, mate (K5), material (K6), taktik (K7/K8/K10), remisquiz (K9) | alles richtig 3; ein Fehler 2; sonst 0 und bis zu 3 Stationen Nachtraining |
| Partie | apples, apples2, minigame, markt, partie | nur bei Sieg: erster Versuch bzw. Matt 3, sonst 2 |
| Schwellen `st.sterne` | race, Blitz (`k4-blitz1/2`), bedroht | Zähler gegen Schwellen; 0 Sterne möglich |
| Fehlerzahl | setup (≤ 1 / ≤ 4), aufbau (0 / ≤ 2), einkauf (0 / ≤ 2), nachspielen (0 / ≤ 3) | 3 / 2 / sonst 1 |
| eigene Regel | diplom (`k10.js:256-261`): alles 3, ≥ 75 % 2, sonst 0 · automat: nie Sterne | |

## 3. Befundtabelle

Spalte „Ist" = Beobachtung mit Beleg; „Problem/Risiko" = Schlussfolgerung. Kein P0-Befund: im Normalbetrieb kein Absturz und kein Regelfehler gefunden.

| ID | Bereich | Datei:Zeile | Ist (Beleg) | Problem/Risiko | Soll | Prio | Aufw. | Abnahmetest |
|---|---|---|---|---|---|---|---|---|
| D-01 | Speicher | `js/app.js:29`, `:31-44` | Ein Schlüssel `catattack-rohbau-v1`; Felder `stars`, `seen`, `log` (+ `ausgegeben`, `nachtraining`, `trainiert`); kein Versionsfeld, keine Migration (`speicher.log` Abschn. 1) | Jeder Umbau des Datenmodells trifft auf alte Stände ohne Erkennungsmerkmal | `schemaVersion` und Migrationskette, Altstand als Sicherung (Abschn. 6.4) | P1 | M | 5 Alt-Stände (leer, K3-Mitte, K6 mit Fischausgaben, alles geschafft, beschädigt) → gleiche Sterne/Log, Version gesetzt, Sicherung vorhanden |
| D-02 | Speicher | `js/app.js:43` | `store.save` fängt jede Ausnahme stumm. Bei gesperrtem Speicher und bei `QuotaExceededError` läuft die Seite ohne Fehler und ohne Hinweis; nach Neuladen alter Stand (`speicher.log` Abschn. 3) | Kind spielt eine Stunde, Fortschritt ist weg, niemand merkt es (Privatmodus, Schul-PCs mit „Daten beim Beenden löschen") | Beim Start Schreibprobe; bei Fehlschlag dauerhafter, kindgerechter Hinweis | P1 | S | jsdom mit werfendem `setItem`: Hinweis sichtbar |
| D-03 | Speicher/Betrieb | `js/app.js:29`, `:285`, `:337-342` | Ein Profil je Browser, kein Name, kein Export/Import; „Fortschritt löschen" für jedes Kind mit zwei Tipps in 4 s erreichbar, leert auf `{"stars":{}}` (`speicher.log` Abschn. 6) | Mehrere Kinder an einem Gerät überschreiben sich; Gerätewechsel = Neustart; Löschen fremder Stände möglich | Pilot: ein Gerät/Browserprofil je Kind festlegen; Löschen in den Lehrerbereich; danach Profile + Export/Import | P1 | M–L | Zwei Profile auf einem Gerät behalten getrennte Sterne; Export → Import ergibt gleichen Stand |
| D-04 | Freischaltung | `js/app.js:53-57`, `:262`, `:268` | Versuch `umsortieren.log` (Abschn. 6.3): Station hinter der K1-Prüfung (neu oder nie gespielte Bonusstation) → ganz K2 gesperrt, 8 gelöste Stationen nicht mehr spielbar. Prüfung nicht mehr am Kapitelende → K2 öffnet ohne bestandene Prüfung. Umsortieren im Kapitel: nichts Gelöstes wird gesperrt | Eine harmlos wirkende Inhaltsänderung sperrt Kinder aus oder lässt die Prüfung aus | Kapitel über `st.boss` öffnen; zusätzlich offen, sobald im Kapitel schon Sterne liegen. Bis dahin: Prüfung bleibt letzte Station, nichts dahinter | P1 | S | Die 12 Fälle aus `umsortieren.js`: nie „mit Sternen, aber gesperrt", K2 nie ohne K1-Prüfung offen |
| D-05 | K10-Kette | `js/k10.js:104-136`, `js/content-k10.js` (`k10-partie`), `js/app.js:992`, `:1011` | Ohne Sieg in `k10-partie` bleiben `k10-boss` und `k10-diplom` gesperrt (`speicher.log` Abschn. 4). 20 Partien je Modellkind: Zufall 0 Siege, „gierig" 18, „vorsichtig" 17; 32 von 35 Siegen durch Aufgabe des Barons ab +10 (`gegner-partien.log`). Keine Erleichterung nach Niederlagen, kein Zwischenspeichern, nur Damenumwandlung, „Remis" nach 200 Halbzügen | Schwache Kinder erreichen Finale und Diplom nie; eine lange Partie geht bei Stundenende verloren | Freischaltung durch Versuch statt Sieg oder steigender Zufallsanteil je Niederlage (wie `k3.js`); Partie zwischenspeichern; Umwandlungswahl | P1 | M | Simulation: Zufalls-Modellkind schaltet nach höchstens n Versuchen frei; Neuladen mitten in der Partie setzt fort |
| D-06 | Lehrer-Testmodus | `js/app.js:17-26`, `:308-315`, `:1218` | Code als Klartext in `js/app.js:17` (einzige Fundstelle, `lehrercode-fundstellen.js`); zwei Umgehungen ohne Code nachgewiesen (Abschn. 7) | Jedes Kind mit „Seitenquelltext" schaltet alles frei; die Doku nennt es „abgesichert" | Hash statt Klartext, Code aus der Adresse entfernen, `progress`/`store` nicht exportieren; ehrlich als Kindersicherung dokumentieren | P2 | S–M | Suche nach dem Code im ausgelieferten Quelltext: 0 Treffer; Merker allein öffnet nichts |
| D-07 | Wiederholung | `js/app.js:80` | Stufe steigt bei jedem Ergebnis ≥ 2 Sterne ohne Rücksicht auf den Abstand: sechs Durchgänge in sechs Minuten → Stufen 1, 2, 3, 4, 5, 5 → 32 Tage Pause (`speicher.log` Abschn. 5) | Mehrfaches Spielen am selben Tag „beweist" Langzeitbehalten; Station verschwindet einen Monat | Stufe nur erhöhen, wenn die Station fällig war (oder ≥ 12 h seit `last`) | P2 | S | Test mit gestellter Uhr: 6 Läufe in 6 min → Stufe ≤ 1 |
| D-08 | Wiederholung | `js/app.js:116-133` | 147 Stationen, 131 mit Kompetenz, 90 trainierbar. Zwölf Pflichtstationen werden nie wiederholt: alle sechs aus K3 (`k3-bauern3`, `k3-dame2`, `k3-dame5`, `k3-tuerme`, `k3-armee`, `k3-mini`), `k5-seekadett`, `k6-markt1`, `k6-markt2`, `k10-damenmatt`, `k10-turmmatt`, `k10-partie`. Alt-Stände mit Sternen ohne `log`: nie etwas fällig | Mini-Partien und Grundmatts (Dame, Turm) sind Kernfertigkeiten ohne Wiederholung | Kurzfassungen ergänzen oder Ausnahme dokumentieren; bei Migration fehlende Log-Einträge anlegen | P3 | M | Liste „Pflicht ohne Kurzfassung" ist leer oder begründet |
| D-09 | Speicher-Robustheit | `js/app.js:31-40`, `:77-78`, `:50` | `pruefeStand` prüft nur die oberste Ebene. Log-Eintrag als Zahl oder Text → `logResult` wirft `Cannot create property 'n' on number '5'`; `ausgegeben:"12"` → `fischAusgeben(1)` speichert `"121"` (`speicher.log` Abschn. 2) | Nur bei beschädigtem Stand, dann aber endet keine Station mehr sauber (Fehler nach `setStars`, Abschlussfenster fehlt) | Einträge von `log`/`seen`/`nachtraining` einzeln prüfen, Zahlen erzwingen | P3 | S | Die Fehlstände aus `speicher.js` laufen ohne Ausnahme |
| D-10 | Geschichte | `js/app.js:294` | „Geschichte ansehen" prüft die letzte Station statt der Prüfung: K10 nach bestandenem Finale ohne Diplom zeigt 3 von 8 Bildern (`speicher.log` Abschn. 4) | Schlussbild fehlt in der Rückschau | Prüfung per `st.boss` suchen | P3 | S | Stand mit `k10-boss`, ohne `k10-diplom`: 8 Bilder |
| D-11 | Remisregeln | `js/chess.js:263-265`, `js/content-k9.js` (`k9-regeln`) | Dreifache Wiederholung endet genau beim 3. Auftreten, 50 Züge bei `half >= 100` automatisch; K9 fragt „Darf man dann Remis verlangen?". Tote Stellung nur über Material; blockierte Bauernketten werden nicht erkannt (`regeln.log`) | Kleiner Widerspruch Text ↔ Verhalten (FIDE: automatisch erst bei 5-fach/75 Zügen) | Satz ergänzen („Am Bildschirm endet die Partie dann von selbst") oder Knopf „Remis verlangen" | P4 | S | Textprüfung K9; Regeltest bleibt grün |
| D-12 | Computergegner | `js/chess.js:350-367`, `js/app.js:1015-1019`, `js/taktik-stationen.js:202`, `:258` | Suche synchron im Hauptthread, kein Worker, kein Zeitlimit. Prüfrechner: Stufe 1/2 11–314 ms, Stufe 3 bis 3034 ms (`gegner-zeit.log`); 1591 Baron-Züge: Median 37 ms, p95 171 ms, max 510 ms (`gegner-partien.log`) | Auf langsamen Schulgeräten friert die Oberfläche spürbar ein (Faktor unbekannt, F4) | Auf Zielgeräten messen; Zeitbudget mit Abbruch oder Web Worker; Stufe 3 erst nach Messung nutzen | P2 | M | Messprotokoll Zielgerät: längster Zug < 1 s |
| D-13 | Computergegner | `js/chess.js:330-367` | Stufe 1 und 2 rechnen gleich tief (2 Halbzüge + Ruhesuche), Unterschied nur Auswahlspanne; Stufe 3 wird nirgends aufgerufen; Suche kennt außer Patt keine Remisregel | Stufenname täuscht mehr Abstufung vor, als es gibt | Dokumentieren; Stärke weiter über den Zufallsanteil steuern | P4 | S | – |
| D-14 | Reproduzierbarkeit | `js/app.js:6`, `js/k10.js:147-175` | `const rnd = Math.random`, kein Startwert einstellbar; mit festem Startwert ist die Engine deterministisch (`gegner-determinismus.log`) | Fehlermeldungen aus der Klasse lassen sich nicht nachstellen | Zentraler Zufallsgenerator, im Testmodus `?seed=` | P3 | S | Zwei Läufe mit gleichem Startwert: gleiche Aufgaben, gleiche Gegnerzüge |
| D-15 | Taktikaufgaben | `js/taktik-stationen.js:235`, `:237`, `:247`; `js/taktik.js:104-115`; `js/k10.js:240` | Es zählt nur die hinterlegte Lösung. Bei Tiefe 2 ist sie überall der einzige Gewinnzug (`pools-schnell.log`). Bei Tiefe 4 gewinnt in 32 von 285 Materialaufgaben ein weiterer Zug ≥ 2 Fische, in 28 davon mindestens so viel wie die Lösung (`pools-tief.log`, Abschn. 8). Rückmeldung dann „Das gewinnt nichts." oder „Zwei Angriffe, aber der Baron kann sich wehren" | Ein Kind, das einen langsameren (oder stärkeren) Gewinnweg findet, bekommt eine sachlich falsche Rückmeldung und verliert ein Herz; in Prüfungen zählt es als Fehler | Vorräte bei Tiefe 4 nachfiltern oder Rückmeldung ändern („Das gewinnt auch, aber es geht sofort") | P2 | M | `pools.js` Tiefe 4: 0 Aufgaben mit weiterem Gewinnzug, oder eigener Rückmeldetext belegt |
| D-16 | Generatoren | `js/k4.js:308`, `js/k10.js:207`, `:218`, `:222`, `js/remis-stationen.js` (`stellung`, `gen`) | Codelektüre: Liefert ein Generator `null`, vergibt `kingwalk` 3 Sterne ohne Aufgabe; die anderen Stellen würden eine Ausnahme werfen. Im Lauf nicht ausgelöst | Seltener Hänger oder geschenkte Sterne | `null` abfangen, feste Reserveaufgabe | P3 | S | Generator künstlich auf `null`: Station zeigt Reserveaufgabe |
| D-17 | Rückbau Fischkonto | `js/app.js:47-50`, `:253`, `:404-409`, `:443`, `:1218`; `js/fischmarkt.js:302-351`; `js/content-k6.js` (`k6-automaten`); `style.css:205`, `:218-222`; `tests/durchspiel.js:205-211` | Fischkonto ist abgeleitet (Sterne vorhandener Stationen minus `ausgegeben`); `k6-automaten` bekommt nie Sterne, K6 zeigt deshalb „8 von 9 Stationen" (`speicher.log` Abschn. 4); entfernte Station senkt das Konto (105 → 102, `umsortieren.log` Fall H) | Rückbau berührt 5 Dateien und einen Test; `ausgegeben` bleibt in Alt-Ständen | Fundstellen als Checkliste abarbeiten, `ausgegeben` in der Migration ablegen | P2 | M | Suche nach `fischKonto`/`automat` im Rahmen: 0 Treffer; K6 zeigt „8 von 8" |
| D-18 | Stempel → Orden/Pokal | `js/app.js:233`, `:252-253`, `:420`, `:426`; `js/kompetenzen.js` (`TURNIER_ORTE`); `tests/rauchtest.js:30` | Zehn Stempel = zehn Prüfungen mit Sternen, der zehnte kommt aus der Taktikprüfung `k10-boss`; Rauchtest verlangt genau 10 `.stamp` | Pokal darf nicht aus der alten Taktikprüfung entstehen (Masterkonzept §11) | Orden 1–9 ableiten, Pokal nur aus dem Finalstatus (Abschn. 6.4) | P2 | M | Alt-Stand „alles geschafft" → 9 Orden, kein Pokal ohne Finalnachweis |
| D-19 | Tests/CI | `package.json`, kein `.github/` | Keine CI; `npm test` (11 Dateien) und Browser-Tests (388 s) laufen nur von Hand | Rückschritte fallen erst in der Klasse auf | GitHub-Action: `npm ci`, `npm test`, Rauchtest bei jedem Push | P2 | S | Roter Lauf bei absichtlich gebrochenem Test |
| D-20 | Tests | `tests/test-mattbilder.js`, `test-koenigsduell.js`, `test-fritz-fertig.js`, `test-k10.js`, `durchspiel.js` | Nutzen `Math.random` ohne Startwert; `durchspiel.js` wartet in Echtzeit und überspringt je nach Zufall eine Prüfung | Nicht wiederholbar, auf langsamen Rechnern wackelig | Startwert aus `hilfen.js` überall, Startwert im Protokoll ausgeben | P3 | S | Zwei Läufe liefern identische Protokolle |
| D-21 | Tests | `tests/test-fable-funde.js:83` | Fehlt jsdom, wird der Browser-Teil stumm übersprungen, Exitcode 0 | Grün ohne Prüfung | Ausdrücklich scheitern oder „ÜBERSPRUNGEN" zählen | P3 | S | Lauf ohne jsdom endet mit Exitcode ≠ 0 |
| D-22 | Testlücken | `tests/` | Nicht geprüft: Speichern/Laden, Freischaltung, Sternefunktionen, Wiederholungsplan, Lehrer-Schranke, Perft tiefer als 3 (Start) bzw. 2 (Kiwipete) | Genau die Teile, die der Umbau anfasst, sind ungesichert | Tests aus Abschn. 9 übernehmen | P2 | M | Neue Tests laufen in `npm test` |
| D-23 | Bedienung | `js/board.js` (ganz) | Eingabe nur über Pointer-Ereignisse; Figuren sind `<div>` mit `aria-label`, ohne Rolle und `tabindex` | Kein Spielen mit Tastatur, Schalter oder Screenreader | Felder fokussierbar (Pfeiltasten, Enter), Zugansage über `aria-live` | P3 | L | Eine Station nur mit Tastatur lösbar |
| D-24 | Bedienung | `js/app.js:136-143`, `:393-401` | Fenster (Popup, Overlay) ohne `role="dialog"`, ohne Fokusverlagerung, ohne Esc | Tastatur- und Screenreader-Nutzer bleiben hinter dem Fenster | `role="dialog"`, `aria-modal`, Fokus auf den Hauptknopf | P3 | S–M | Nach Stationsende liegt der Fokus auf „Weiter" |
| D-25 | Vorlesen | `js/app.js:179-190`, `:208`, `:354`, `:444` | Vorlese-Knopf in Geschichtenbildern und an der Sprechzeile; nicht im Einführungsfenster und nicht in Abschlussfenstern. Stimme wird aus `getVoices()` gelesen, ohne `voiceschanged` | Gerade die längeren Erklärungen werden leseschwachen Kindern nicht vorgelesen; in Chrome kann beim ersten Klick die deutsche Stimme fehlen | Knopf in die Fenster; Stimmen nachladen | P2 | S | Einführungsfenster hat Vorlese-Knopf; erste Ansage ist deutsch |
| D-26 | Bewegung | `style.css:94-95`, `:107` | `prefers-reduced-motion` schaltet Figurenbewegung und Puls ab, das Brett-Wackeln nicht | Wackeln trotz Systemeinstellung | `.board.shake` in die Regel aufnehmen | P4 | S | Mit „weniger Bewegung": kein Wackeln |
| D-27 | Farbe/Kontrast | `style.css:3-11`, `:35`, `:51`, `:71-77`, `:108`, `:239` | Gerechnet (`kontrast.log`, Abschn. 10): Zugpunkte 1,87/1,68:1, Auswahl 1,09/1,31:1, grüne Sprechzeile 3,65:1, Sterne 2,38:1; Richtig/Falsch, `m-wache` nur über Farbe (Grün gegen Rot 1,33:1 Helligkeit) | Auf blassen Beamern und bei Rot-Grün-Schwäche schlecht zu erkennen | Kräftigere Punkte und Auswahlrahmen, Zusatzzeichen ✓/✗ (wie bei der Lupe `:133-137`), dunkleres Grün | P3 | S–M | `kontrast.js`: Markierungen ≥ 3:1, Text ≥ 4,5:1; Graustufen-Foto unterscheidbar |
| D-28 | Brettgröße | `style.css:66`, `:225-237` | Brett `min(96vw, 62vh, 560px)`; Querformat-Regel erst ab 900 px Breite. Gerechnet: Handy 375×667 → 45-px-Felder; Handy quer 667×375 → 29 px; Tablet 768×1024 → 70 px; 1024×768 quer → 77 px; Laptop 1366×650 → 71 px. Brettlose Stationen im Querformat nutzen `:has()` (`:235-236`) | Kleine Geräte im Querformat: Felder unter 44 px; ohne `:has()` (ältere Browser) bleibt dort die Zweispaltigkeit | Querformat unter 900 px eigens regeln oder Hochformat empfehlen | P3 | S | Feldgröße ≥ 44 px bei 667×375 |
| D-29 | Wartbarkeit | `js/app.js` (1220 Z.), `js/taktik.js:57-65`, `js/k4.js:135`, `:155-161`, `js/app.js:1025`, `js/k5.js:12` | Speicher, Startseite, Rahmen und 11 Stationstypen in einer Datei; eigene Angriffslogik in `taktik.js` neben `chess.js`; toter Code (`TYPES.pawngame`, `TYPES.mattquiz`, `KURZ.diplom`, `KURZ.mattquiz`, Zweig `k4.js:135`) | Der Umbau am Speicher trifft eine Datei, die alles enthält | `app.js` in Speicher, Startseite, Rahmen, Typen teilen; toten Code löschen | P3 | L | Rauchtest und Durchspiel bleiben grün |
| D-30 | Werkzeuge | `tools/gen-k5.js:4`, `tools/auswahl.js:8-15`, `tools/sfcheck.js:5`, `js/taktik.js:150`, `:177`, `:199`, `:232` | `gen-k5.js` verlangt `aufgaben.json`; `daten/` enthält nur `kern.json`. `auswahl.js` (erzeugt `kern.json`) braucht zusätzlich `sf.json` und `pruef.txt`; `sfcheck.js` braucht das npm-Paket `stockfish`, das nicht in `package.json` steht. `taktik.js`-Generatoren nutzen `C.sqName` (nur in Node vorhanden) | `js/k5-daten.js` und `daten/kern.json` sind aus dem Repo allein nicht neu erzeugbar | Eingaben ablegen (soweit rechtlich möglich) oder Werkzeuge als „historisch" kennzeichnen | P2 | M | `npm run gen:*` erzeugt bytegleiche Dateien |
| D-31 | Rechte (nur Risiko) | `README.md` (Abschnitt Rechte), `js/k5-daten.js`, `daten/kern.json`, `js/pieces.js:1` | 131 Aufgaben mit Quelle „Iwaschtschenko" werden ausgeliefert; `kern.json` enthält 360 Kern- und 121 verworfene Buchaufgaben (Iwaschtschenko 236, Kostrow 105, Chanukow 19); Figuren cburnett (GPLv2+/CC BY-SA 3.0); keine LICENSE-Datei; Repo laut README öffentlich | Urheber- und Lizenzfragen sind offen; keine rechtliche Bewertung durch mich | Klärung durch die Schule vor dem Pilot; `kern.json` gegebenenfalls nicht öffentlich | P1 | – | Schriftliche Klärung liegt vor |
| D-32 | FEN-Eingabe | `js/chess.js:11-53` | `parseFEN` weist 13 Fehlformen ab, nimmt aber unmögliche Stellungen an (zwei Könige einer Farbe, Rochaderecht ohne Turm); `positionProblems` meldet Könige/Bauern/Schach, nicht Rochaderechte; eine Rochade wird trotzdem nie falsch erzeugt (`regeln.log`) | Nur für neue Inhalte relevant | `positionProblems` um Rochaderechte ergänzen | P4 | S | Regeltest für Phantomrechte |
| D-33 | Doku | `docs/pruefungen/fable-umsetzung.md` (S1, S11), `js/kompetenzen.js` (Kommentar zu `TURNIER_ORTE`), `tests/test-regeln.js:62` | „Erledigt"-Vermerke stimmen nur teilweise (S11 Testmodus, S1 Prüfung nur oberste Ebene); veraltete Kommentare; zwei Abzeichen heißen „Mattmeister" | Nachfolger verlässt sich auf Aussagen, die nicht tragen | Vermerke berichtigen | P4 | S | – |

## 4. Schachlogik `js/chess.js`

**B (Perft).** `node perft.js` (0,9 s; Tiefen bis 4 bzw. 3) und `node perft.js --tief --kategorien` (34,0 s). Soll = Referenzwerte des Chess Programming Wiki (aus dem Gedächtnis, nicht online nachgeschlagen). Ist = Soll in jeder Zelle. Protokolle `perft-pflicht.log`, `perft-tief-kategorien.log`.

| Stellung (FEN) | T1 | T2 | T3 | T4 | T5 | Ergebnis | Zeit tiefste Stufe |
|---|---|---|---|---|---|---|---|
| Grundstellung | 20 | 400 | 8 902 | 197 281 | 4 865 609 | stimmt | 4,6 s |
| „Kiwipete" `r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -` | 48 | 2 039 | 97 862 | 4 085 603 | – | stimmt | 4,2 s |
| Position 3 `8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -` | 14 | 191 | 2 812 | 43 238 | 674 624 | stimmt | 0,7 s |
| Position 4 `r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -` | 6 | 264 | 9 467 | 422 333 | – | stimmt | 0,5 s |
| Position 5 `rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8` | 44 | 1 486 | 62 379 | 2 103 487 | – | stimmt | 2,3 s |

Auch die Zähler Schlagzüge / en passant / Rochaden / Umwandlungen / Schachs / Matts stimmen mit den Referenztabellen überein (Grundstellung T3–T5, Kiwipete T1–T4, Position 3 T1–T5, Position 4 T1–T4; z. B. Kiwipete T4: 757 163 / 1 929 / 128 013 / 15 172 / 25 523 / 43). Gegenprobe durch vollständiges Aufzählen bei Tiefe 3: gleich für alle fünf Stellungen.

**B (gezielte Regeln).** `node regeln.js`: 141 OK, 0 Abweichungen (`regeln.log`). Der Erstlauf hatte 5 Abweichungen; alle fünf waren Fehler in meinen eigenen Erwartungen, nicht in der Engine (`regeln-erstlauf-mit-eigenen-testfehlern.log`).

| Regel | Geprüft | Ergebnis |
|---|---|---|
| Rochade | im/durch/ins Schach verboten (beide Farben), b1/b8 angegriffen erlaubt, angegriffener Turm erlaubt, besetzte Felder, Rechte nach König-/Turmzug, Turm geschlagen, Phantomrechte | stimmt |
| en passant | nur sofort, Fesselung auf Reihe (beide Farben), Linie, Diagonale, Schlagen des schachgebenden Bauern, FEN-Feld, Schalter `noEp` | stimmt |
| Umwandlung | D/T/L/S, mit Schlagen, beide Farben; Turm statt Dame vermeidet Patt | stimmt |
| Matt, Patt, Doppelschach, Fesselung | je mehrere Stellungen | stimmt |
| Dreifache Wiederholung | Ende genau beim 3. Auftreten; Rochaderechte und e.p.-Möglichkeit zählen zur Stellung | stimmt, aber automatisch (D-11) |
| 50 Züge | Ende bei 100 Halbzügen, Matt hat Vorrang | stimmt, aber automatisch (D-11) |
| Ungenügendes Material | Remis bei K–K, K+L–K, K+S–K, alle Läufer auf einer Feldfarbe; kein Remis bei L gegen L ungleichfarbig, S gegen S, L gegen S, zwei Springer, blockierten Bauernketten | stimmt (Blockade nicht erkannt: zulässig, D-11) |
| FEN | 8 Hin-und-zurück-Proben, 13 Fehlformen abgewiesen; 300 Zufallspartien mit Startwert (46 644 Stellungen, darin 145 Rochaden, 57 e.p., 277 Umwandlungen): gleiche Zuglisten nach `toFEN` → `parseFEN` | stimmt |
| Stationen ohne König | Varianten `army`/`pawns` ohne Absturz; dort keine 50-Züge-/Wiederholungsregel | stimmt |

**B (Hinweise ohne Fehlercharakter).** `toFEN` schreibt das e.p.-Feld nach jedem Doppelschritt. `gameStatus` ohne `variant` meldet auf einem königslosen Brett mit einzelnem Springer Remis wegen Material; Stationen ohne König müssen `variant` setzen (K3 tut es). 12 der 49 FEN in den Inhaltsdateien sind königslos (alle K3).

## 5. Computergegner

**B (Aufbau, Codelektüre).** Negamax mit Alpha-Beta und Ruhesuche (`chess.js:316-344`), Tiefe 2 für Stufe 1 und 2, Tiefe 3 für Stufe 3; gewählt wird zufällig unter Zügen innerhalb einer Spanne (250 / 60 / 15 Punkte). `randomShare` spielt mit dieser Wahrscheinlichkeit einen Zufallszug, ein Matt in 1 aber immer. Aufrufe: Gegner Stufe 1 (`app.js:1016`), Tipp Stufe 2 (`k3.js:82`, `fischmarkt.js:314`); Stufe 3 nirgends.

**B (Zeit je Zug in ms, Prüfrechner, kleinster–größter von 5 Läufen, `gegner-zeit.log`).**

| Stellung | Stufe 1 | Stufe 2 | Stufe 3 |
|---|---|---|---|
| Grundstellung | 11–47 | 11–13 | 123–148 |
| Kiwipete | 249–314 | 243–252 | 1141–1202 |
| Mittelspiel B aus `tests/test-computer.js` | 221–251 | 227–251 | 2977–3034 |
| Italienisch, 36 Züge möglich | 107–128 | 105–110 | 1862–1978 |
| Turmendspiel | 9–12 | – | 39–41 |

K3-Mini-Partien (ohne Könige): 1–16 ms. In 60 simulierten K10-Partien (1591 Baron-Züge): Mittel 54 ms, Median 37 ms, p95 171 ms, Maximum 510 ms; 926 Züge unter 50 ms, 1 Zug über 400 ms. Dabei lief ein zweiter Rechenlauf; die Werte sind eher zu hoch als zu niedrig.
**B (Determinismus, `gegner-determinismus.log`).** Gleicher Startwert → gleiche 30 Halbzüge; anderer Startwert → andere Partie. Im Spiel (`Math.random`) ergaben 40 Aufrufe aus der Grundstellung 16 verschiedene erste Züge (Stufe 1).
**B (Stärke in K10, `gegner-partien.log`).** Einstellungen wie `k10-partie` (Stufe 1, 30 % Zufallszüge, Aufgabe ab 10 Punkten Rückstand, Abbruch nach 200 Halbzügen, Kind hat Weiß, Umwandlung nur Dame), je 20 Partien mit Startwert. Zieht zufällig: 0 Siege, 20-mal matt gesetzt, im Mittel 69 Halbzüge. „Gierig" (Matt in 1, sonst wertvollster Schlag, sonst Zufall): 18 Siege (17 Aufgabe, 1 Matt), 2 verloren, 43 Halbzüge. „Vorsichtig" (schlägt nur sicher, stellt nichts ein): 17 Siege (15 Aufgabe, 2 Matt), 3 verloren, 48 Halbzüge.

**S.** Wer Material zählt und nichts einstellt, schlägt den Baron meist; gewonnen wird fast immer durch die Aufgaberegel, kaum durch Matt. Wer planlos zieht, gewinnt nie. Modellkinder sind keine Kinder; die Zahlen ersetzen keine Erprobung.

## 6. Speicherstand

### 6.1 Form (B, `speicher.log` Abschn. 1)
`localStorage["catattack-rohbau-v1"]` = JSON mit `stars {kennung: 1..3}`, `seen {kapitel-szene}` (gesehene Geschichtenbilder, 30 bei vollem Stand), `log {kennung: {n, stufe, last, stars, best, faellig}}`, wahlweise `ausgegeben` (Fische), `nachtraining {kennung: anzahl}`, `trainiert`. Zweiter Schlüssel `catattack-lehrer`. Stempel, Abzeichen und Fischkonto werden abgeleitet, nicht gespeichert. Voller Stand: 147 Stationen, 16 569 Zeichen.

### 6.2 Prüfung beim Laden (B, `speicher.log` Abschn. 2 und 3)
- `pruefeStand` (`app.js:31-40`): Sterne auf 1..3 gezwungen; `log`, `seen`, `nachtraining` verworfen, wenn kein Objekt; `ausgegeben` verworfen, wenn nicht ≥ 0; unbekannte Felder bleiben. Bei allen geprüften Fehlständen erscheint die Startseite.
- Unbekannte künftige Felder (`schemaVersion`, `avatar`, `final`, `diplomaPractice`) überleben Laden und Speichern mit dem heutigen Code; ein Zurückrollen auf die alte Version zerstört sie also nicht.
- Lücken: Einträge innerhalb von `log` werden nicht geprüft (D-09); kein Hinweis bei fehlgeschlagenem Schreiben (D-02).
- Wiederholung: erstes Ergebnis → Stufe 0, fällig nach 1 Tag; Abstände 1, 2, 4, 8, 16, 32 Tage; 1 Stern → Stufe 0 und „Zuletzt schwierig"; Plan höchstens 5 Übungen, eine je Kompetenzfeld, älteste zuerst; Training zählt im Log, gibt aber keine Sterne (`speicher.log` Abschn. 5).

### 6.3 Umsortierte, neue und entfernte Stationen (B, `umsortieren.js`, `umsortieren.log`)
Die Prüfkopie blieb unverändert; die Kapitellisten wurden beim Laden in jsdom im Speicher umgebaut. Ausgangsstand: K1 ganz gelöst, in K2 die ersten 8 von 19 Stationen. In allen 12 Fällen 0 Skriptfehler, die gespeicherten Sterne blieben unverändert.

| Fall | Umbau | Ergebnis |
|---|---|---|
| A | nichts (Kontrolle) | K2: 9 offen, „nächste" = `k2-sicher` |
| B | zwei gelöste K2-Stationen vertauscht | unverändert |
| C | ungelöste Pflichtstation `k2-vorsicht1` von Platz 12 auf Platz 3 | sofort offen und als „nächste" markiert; `k2-sicher` bleibt offen; nichts Gelöstes gesperrt |
| D | neue Pflichtstation (neue Kennung) auf Platz 3 | wie C |
| E | neue Pflichtstation direkt vor der aktuellen Station | `k2-sicher` gesperrt, bis die neue gelöst ist |
| F | neue Pflichtstation hinter der K1-Prüfung | ganz K2 gesperrt: 0 offen, 8 Stationen mit Sternen nicht mehr spielbar |
| G | nie gespielte Bonusstation `k1-brett2` hinter die K1-Prüfung verschoben | wie F (Kontrolle ohne Umbau: 9 offen) |
| H | gelöste K1-Station entfernt | kein Fehler; Sterne bleiben als toter Eintrag im Speicher; Fischkonto 105 → 102 |
| I | K1-Prüfung auf Platz 1 verschoben, Prüfung nicht bestanden | K2 öffnet ohne bestandene Prüfung (Kontrolle: K2 geschlossen) |
| J | gelöste K2-Station nach K1 verschoben | Sterne wandern mit, nichts gesperrt |

**S (für den Pilot).** Kennungen behalten, Reihenfolge im Kapitel ändern: gefahrlos; das Kind sieht höchstens eine neue „nächste" Station weiter vorn. Zwei Regeln bis D-04 behoben ist: (1) Die Prüfung bleibt die letzte Station jedes Kapitels, nichts dahinter. (2) Kennungen nie umbenennen; eine umbenannte Station wirkt wie „entfernt + neu", die Sterne sind für das Kind weg. Entfernte Stationen hinterlassen tote Einträge, die nicht stören.

### 6.4 Was beim Umbau erhalten bleiben muss, und Migrationsskizze (S)
Erhalten: `stars` (Grundlage von Freischaltung und Orden), `log` (Bestwert, Stufe, Fälligkeit), `seen` (sonst laufen alle Geschichten erneut), `nachtraining`, `trainiert`.

| Umbau | Heutige Kopplung | Risiko | Regel für die Migration |
|---|---|---|---|
| Fischkonto/Automaten weg | D-17 | `ausgegeben` verwaist; K6-Zähler | `ausgegeben` nicht mehr lesen, zur Nachvollziehbarkeit unter `alt` ablegen |
| 10 Stempel → 9 Orden + Pokal | D-18 | zehnter Stempel stammt aus der Taktikprüfung | Orden 1–9 = Sterne von `k1-boss` … `k9-boss` (ableiten, nicht speichern); aus `k10-boss` nie einen Pokal machen |
| Finalstatus | `k10-partie` vergibt Sterne nur bei Sieg (`k10.js:126`) | alter Sieg unter anderen Bedingungen | `final.attempted = true`, wenn ein Log-Eintrag `k10-partie` existiert; `final.won` nur, wenn das Konzept den alten Sieg anerkennt (F2) |
| Diplomstatus | Sterne von `k10-diplom` | – | `diplomaPractice.best = stars["k10-diplom"]` |
| Avatar | – | – | neues Feld, Vorgabe leer |

Ablauf (ohne Umsetzung): (1) Altschlüssel lesen; fehlt er, neuer Stand mit `schemaVersion: 2`. (2) Rohtext einmalig unter eigenem Sicherungsschlüssel ablegen, nie überschreiben. (3) Tief prüfen (D-09). (4) `stars`, `log`, `seen`, `nachtraining`, `trainiert` unverändert übernehmen. (5) Tabelle `alteKennung → neueKennung` anwenden, falls Stationen umbenannt werden. (6) Für Stationen mit Sternen ohne Log einen Log-Eintrag anlegen (fällig sofort). (7) Neue Felder nach obiger Tabelle. (8) Unter neuem Schlüssel schreiben, Altschlüssel stehen lassen. (9) Migration ist wiederholbar und hat eigene Tests mit festen Alt-Ständen.

## 7. Lehrer-Testmodus

**B (`speicher.log` Abschn. 6; `js/app.js:17-26`, `:281-284`, `:308-327`).**
- Der Code steht als Klartext-Zeichenkette in `js/app.js:17`; im Repo keine weitere Fundstelle. Geprüft wird im Browser durch Vergleich (kleingeschrieben, ohne Rand-Leerzeichen). Kein Hash, kein Server.
- `?test` ohne Code: Eingabefeld, nichts frei. Falscher Code: kein Testmodus. `?test=CODE`: Testmodus, Merker `catattack-lehrer=1` wird gesetzt, der Code bleibt in der Adresszeile (also in Verlauf und Lesezeichen); `app.js:311` schreibt ihn in einem Rückfallzweig selbst in die Adresse.
- Zwei Wege führen ohne Kenntnis des Codes zum selben Ergebnis (alles offen, 10 Stempel). Die einzelnen Schritte stehen nur in der lokalen Übergabe an die Lehrkraft, nicht in dieser Kopie im Repository.
- Der Merker allein (ohne `?test`) ändert nichts; `?alles-faellig` wirkt ohne Code, ist aber harmlos. Im Testmodus: alles offen, Knopf „✓" beendet eine Station mit 3 Sternen, Kurzwege auf der Startseite.

**S.** Ohne Server lässt sich das nicht schützen; wer den Quelltext lesen kann, kommt hinein. Billig und sinnvoll: nur einen SHA-256-Wert hinterlegen (`crypto.subtle`), den Code nach der Prüfung mit `history.replaceState` aus der Adresse nehmen, `progress` und `store` nicht exportieren, in README und Handreichung „Kindersicherung" schreiben. Sterne taugen damit nicht als Leistungsnachweis.

## 8. Aufgabenvorräte (`pools.js`; `pools-schnell.log` 3 s, `pools-tief.log` 54 s)

- **B** `window.TAKTIK`: 387 Aufgaben in 16 Vorräten (Gabel 140, Spieß 55, Fesselung 55, Abzug 35, Matt in 2 50, Matt in 1 40, Dauerschach 12). 0 unzulässige Lösungen, 0 Stellungsfehler, 0 Doppelte, 0 Umwandlungslösungen; Matt in 1 eindeutig; Matt in 2 eindeutig und ohne Matt in 1; bei Tiefe 2 kein zweiter Gewinnzug; Spiegelung für Schwarz (K9) fehlerfrei. Felder nur `fen, loesung, gewinn, motiv, figur`: keine Kennung, keine Schwierigkeit, keine Quelle.
- **B** Tiefe 4 (mit der Projektfunktion `T.gewinn`, nicht mit fremder Engine): In 32 Materialaufgaben gewinnt ein weiterer Zug ≥ 2 Fische: Damengabel 12 von 25, Turmgabel 4 von 15, Läuferfesselung 2 von 25, Turmfesselung 6 von 20, Damenfesselung 4 von 10, Abzug 4 von 35. In 28 davon mindestens so viel wie die Lösung, in 4 laut Suche mehr (z. B. `8/8/2P5/8/8/2R5/k2n3K/8 w`: Lösung Tc2+ 3 Fische, Bauernzug c7 höher bewertet). Beispiel für viele Nebenwege: `3Q4/1K6/8/8/8/8/n6k/8 w`, Lösung Dd2+, 23 weitere Züge gewinnen den Springer laut Suche ebenfalls, nur nicht sofort. Alle 32 stehen in `pools-tief.log`.
- **S** Die Vorräte sind im Sinn „einziger sofortiger Gewinn" sauber. Die Werte bei Tiefe 4 sind ein Hinweis, kein Beweis (Suchhorizont). Betroffen ist vor allem die Damengabel (D-15).
- **B** `window.K5DATEN`: 131 Mattaufgaben (Pfad 3 × 15, Bonus 86), alle mit Quelle „Iwaschtschenko"; jede Lösung setzt matt, die Listen aller Mattzüge stimmen; 2 Aufgaben mit mehreren Matts, 5 Lösungen mit Umwandlung.
- **B** `window.K2POOLS`: 158 Aufgaben ohne Könige, erster Lösungszug in Variante `army` zulässig. `node tools/gen-k2.js` (Startwert 12345) erzeugte eine bytegleiche Datei (18 615 Bytes; Ausgabe in meinen Ordner umgeleitet).
- **B** Inhaltsdateien: 49 FEN, alle lesbar, 0 Stellungsfehler; 49 hinterlegte Züge zulässig. `daten/kern.json` (24 Stationen, 360 Kernaufgaben, 121 verworfene, 496 Bonus-Schlüssel) wird von `index.html` nicht geladen.
- **B** `tools/gen-taktik.js` (Startwert 20261203) nicht nachgerechnet; fehlende Eingaben der übrigen Werkzeuge siehe D-30.

## 9. Testsuite

**B.** 15 Dateien, 1148 Zeilen. Vom Hauptprüfer ausgeführt und grün; ich habe sie nicht wiederholt.

| Datei | prüft | reproduzierbar |
|---|---|---|
| `chess.test.js` (7 Tests) | Perft Start T1–3, Kiwipete T1–2, FEN, Matt/Patt, Matt in 1, Generatoren | ja (Startwert 42) |
| `test-regeln.js` (43) | Rochade, e.p., Umwandlung, Patt, Material, 50 Züge, Wiederholung, FEN-Fehler | ja |
| `test-minispiele.js`, `test-notation.js`, `test-fischmarkt.js`, `test-taktik.js` | Varianten, Notation, Preise/Material, alle 16 Taktik-Vorräte neu berechnet (Tiefe 2) | ja |
| `test-fable-funde.js` | frühere Funde, 7 Fehlstände im Speicher (jsdom) | ja; überspringt ohne jsdom stumm (D-21) |
| `test-mattbilder.js`, `test-koenigsduell.js`, `test-fritz-fertig.js`, `test-k10.js` | Mattbilder, Königsduell, K10-Generatoren | nein (`Math.random`) |
| `test-computer.js` | Bericht über Gegnerstärke und Zeit | keine Zusicherungen, nicht in `npm test` |
| `rauchtest.js` (244 OK) | jede Station öffnet, Kurzmodus, 10 Stempel | ja; `file://` ohne echten Speicher |
| `durchspiel.js` (59 OK, 388 s) | echte Klicks durch ausgewählte Stationen | nein (Echtzeit-Wartezeiten, Zufall) |

**S (Lücken).** Speichern und Laden über ein Neuladen hinweg, Freischaltung, Sternefunktionen, `logResult`/`trainingsplan`, Lehrer-Schranke, Zuordnung Station ↔ Kompetenz ↔ Abzeichen, Zulässigkeit aller Inhalts-FEN, Perft in der Tiefe, Umwandlung in `playGame`, Verhalten bei geänderter Stationsliste.

**Vorschläge (Vorlagen liegen in meinem Ordner):**
1. Perft Tiefe 4 für fünf Stellungen als Pflichttest (zusammen etwa 8 s; `perft.js`).
2. Speicher-Rundlauf mit jsdom und nachgebautem `localStorage`: spielen, neu laden, Stand gleich (`speicher.js`).
3. Freischaltkette als Tabelle: für jeden Stand „bis Station X" genau die erwarteten offenen Stationen; dazu die 12 Umbaufälle (`umsortieren.js`).
4. Sterne: `quizResult`, `pfeilDeckel`, `examEnd` mit Grenzwerten (74 %/75 %, n−1, n).
5. Wiederholung mit gestellter Uhr: Stufenfolge, Fälligkeit, höchstens 5 Übungen, eine je Kompetenzfeld.
6. Fehlstände tief (Log-Eintrag als Zahl, Text, Liste) und werfender Speicher mit erwartetem Hinweis.
7. Inhaltsprüfung: jede FEN lesbar, jeder hinterlegte Zug zulässig, jede Kennung einmalig, jede Kompetenz/jedes Abzeichen zeigt auf vorhandene Stationen; Taktikvorräte zusätzlich bei Tiefe 4 (`pools.js`).
8. Migrationstest mit festen Alt-Ständen, sobald es die Migration gibt.

## 10. Bedienbarkeit und Barrierefreiheit (Tablet, Schul-PC)

- **B Tastatur:** Knöpfe sind echte `<button>`; das Brett ist nicht erreichbar (D-23). Keine eigene Fokusregel in `style.css`, aber auch kein `outline: none`; die Standardrahmen des Browsers bleiben.
- **B Finger:** Brett mit `touch-action: none`, Tippen-Tippen oder Ziehen (Schwelle 8 px), Pointer-Ereignisse für Maus, Finger, Stift. Bedienflächen: Stationsknopf 96 × 92 px, Knöpfe ≥ 48 px, Ablage 54 px, Vorlesen/Zurück 44 px. Feldgrößen: D-28.
- **B Schrift:** Sprechzeile 18 px; Stationsknöpfe 13 px; Stempeltext 13 px, unter 420 px Breite 11 px; Koordinaten mindestens 11 px.
- **B ARIA:** `lang="de"`; Sprechzeile `aria-live="polite"`; Zurück und Vorlesen mit `aria-label`; gesperrte Stationen `aria-disabled`; Geschichtenbilder mit leerem `alt` und Platzhalter, wenn die Datei fehlt (`app.js:193-217`).
- **B Bilder und Netz:** `bilder/` enthält nur `LIESMICH.md`; alle Geschichtenbilder erscheinen als Platzhalter, jede Szene löst eine vergebliche Bildanfrage aus. Keine Fremdadresse, kein `fetch`, kein Worker, kein Service Worker, keine Cookies; Figuren als eingebettete Daten in `js/pieces.js`. Ohne Netz läuft die Seite nur aus dem Browser-Zwischenspeicher.
- **B Vorlesen:** Web Speech API mit Abfrage, ob vorhanden; `de-DE`, Tempo 0,95 (D-25). **B Bewegung:** D-26.

**B (Kontraste, gerechnet nach WCAG aus den Farben in `style.css`, `kontrast.log`; keine Messung am Bildschirm).**

| Paar | Kontrast (helles / dunkles Feld bzw. Seitengrund / Weiß) | Richtwert |
|---|---|---|
| helles gegen dunkles Feld (`#e4e4e4` / `#a8a8a8`) | 1,87:1 | – |
| Zugpunkt | 1,87 / 1,68 | 3:1 nicht erreicht |
| ausgewähltes Feld gegen nicht ausgewähltes | 1,09 / 1,31 (Unterschied fast nur über den Gelbton) | 3:1 nicht erreicht |
| Tipp-Feld | 1,64 / 1,30 | 3:1 nicht erreicht |
| Gefahr-Punkt `m-danger` | 3,51 / 2,11 | auf dunklem Feld nicht |
| Pferdeapfel, Füllung `#8a6236` | 4,26 / 2,28; Umrisslinie `#333` auf dunklem Feld rund 5,3 (von Hand gerechnet) | Füllung auf dunklem Feld nicht, Umriss ja |
| Koordinaten | 5,72 / 4,37 | 4,5:1 auf dunklem Feld knapp nicht |
| Sprechzeile grün `#2f8f46` | 3,65 / 4,09 | 4,5:1 nicht erreicht |
| Sprechzeile rot `#c0392b`; Nebentext `#666` | 4,86 / 5,44; 5,13 / 5,74 | erreicht |
| Sterne gold `#d4a017` | 2,12 / 2,38 | 3:1 nicht erreicht |
| Grün gegen Rot (nur Helligkeit) | 1,33 | Unterscheidung allein über den Farbton |

Abgeschwächte Elemente: gesperrte Stationsknöpfe `opacity .45` (Titel in 13 px bei rund 2,7:1, von Hand gerechnet), Abzeichen `.35`, gesperrte Knöpfe `.4`.

## 11. Gut – erhalten

- Regelkern mit Varianten ohne König, `parseFEN`-Prüfung und `positionProblems`; unveränderliche Zustände mit Vorgängerkette.
- Module laufen in Browser und Node; dadurch sind Regeln und Vorräte ohne Browser prüfbar.
- Vorräte werden vorab erzeugt, sind mit Startwert reproduzierbar (K2 bytegleich nachgewiesen) und werden vom Test neu nachgerechnet.
- Tolerantes Laden: jeder geprüfte Fehlstand führt zur Startseite; unbekannte Felder bleiben erhalten.
- Sterne hängen an Kennungen und werden nie schlechter; eigene Sterne halten eine Station offen; das Log trennt Bestwert und letzten Wert.
- Gültigkeitsmarken in `ctx.later`/`ctx.wait`: verspätete Zeitgeber alter Stationen greifen nicht in neue ein.
- Prüfungen mit Nachtraining statt bloßem „durchgefallen"; K3 senkt die Gegnerstärke nach Niederlagen.
- Keine Fremdressourcen, kleiner Speicherstand (16,6 kB voll), Druckseite ohne gespeicherte Namen.
- Vorlese-Knopf mit sauberer Erkennung, Platzhalter für fehlende Bilder, große Bedienflächen.

## 12. Offene Fragen

- F1: Wie viele Kinder teilen sich im Pilot ein Gerät, und löschen die Schulgeräte Browserdaten beim Abmelden? Davon hängt ab, wie schwer D-02/D-03 wiegen.
- F2: Gilt ein alter Sieg in `k10-partie` als gewonnenes Finale im neuen Modell (`final.won`)?
- F3: Soll die Partie in K10 Voraussetzung für Finale und Diplom bleiben? Wenn ja, mit welcher Erleichterung?
- F4: Wie schnell sind die Zielgeräte gegenüber dem Prüfrechner (D-12)?
- F5: Ist die automatische Remis-Erkennung gewollt (D-11)? Sollen langsamere Gewinnwege in Taktikaufgaben als falsch gelten (D-15)?
- F6: Wo liegen `aufgaben.json`, `sf.json` und `pruef.txt`, und sollen die Datendateien neu erzeugbar sein (D-30)? F7: Rechte an den Buchaufgaben und Lizenzpflichten der Figuren (D-31).

## 13. Ausgeführt

Alles in `D:\TempSchach2\werkzeug\agent-d\`: `stationen.js`; `lehrercode-fundstellen.js` (gibt nur Fundstellen aus); `perft.js` (zwei Läufe); `regeln.js` (Erstlauf mit 5 eigenen Testfehlern, dann 141/0); `speicher.js` (71 OK, 2 Abweichungen = D-09); `gegner.js zeit`, `determinismus`, `partien 20`; `pools.js --schnell` und `pools.js` (Tiefe 4); `umsortieren.js` (12 Fälle); `kontrast.js`; `node tools/gen-k2.js` mit Ausgabe nach `gen/`. In der Prüfkopie einmal `git status --porcelain` (0 Zeilen). Keine Datei der Prüfkopie geändert, nichts installiert, der Klon `D:\TempSchach2\Kat-Attack` nur als Quelle für jsdom benutzt.

## 14. Nicht geprüft

- `npm test`, `npm run test:browser`, `npm run test:computer` nicht wiederholt (Protokolle des Hauptprüfers übernommen).
- Kein echter Browser, kein Tablet, kein Schul-PC: Bedienung, Schrift-, Feld- und Kontrastwerte stammen aus Codelektüre und Rechnung; Vorlesen wurde nicht gehört; jsdom rechnet kein Layout.
- Rechenzeiten nur auf dem Prüfrechner, teils unter Parallellast.
- Sternevergabe je Stationstyp nur gelesen, nicht durchgespielt (Ausnahme: Abschlussweg über den Testknopf).
- Taktik-Nebenlösungen nur mit der Suche des Projekts bei Tiefe 4, nicht mit einer fremden Engine; Buchaufgaben (K5) nur auf Matt und Zulässigkeit, nicht gegen die Bücher.
- `tools/gen-taktik.js` nicht nachgerechnet; Generatoren der K7–K10-Stationen nicht auf `null` gestresst; Perft-Referenzwerte aus dem Gedächtnis, nicht online gegengeprüft.
- Umsortier-Versuch nur für K1/K2 und einen Ausgangsstand; Trainingsplatz und Druckseite dabei nicht eigens ausgewertet.
- Keine rechtliche Bewertung; keine Prüfung der Schachdidaktik (Aufgabe des Hauptprüfers).
