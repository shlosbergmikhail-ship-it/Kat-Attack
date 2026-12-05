# Rohbefunde B: Kapitel 6 (Fischmarkt), 9 (Nebelwald), 10 (Katzenturnier), Probe-Bauerndiplom

Stand 04.12.2026 · Prüfkopie `D:\TempSchach2\Kat-Attack-pruefkopie` (Commit 5dd7957, nur gelesen) · eigene Skripte und Logs in `D:\TempSchach2\werkzeug\agent-b\`.
Kennzeichnung in „Ist“: **(Code)** = Codelektüre, kein Test · **(Lauf)** = ausgeführter Prüflauf mit Log · **(Bild)** = Screenshot des Lehrers laut `werkzeug/screenshots.json` · **(DSB)** = am 04.12.2026 abgerufene Quelle.
Lesart der Befundtabelle: „Ist“ = Beobachtung · „Problem“ = Schlussfolgerung · „Soll“ = Vorschlag · offene Fragen stehen in Abschnitt 7.
Prioritäten: P0 fachlich falsch oder Absturz · P1 blockiert den Lernweg oder verletzt eine Kernvorgabe · P2 wichtig · P3 mittel · P4 Feinschliff · P5 Idee. Aufwand: S ≤ 1 h, M ≤ ½ Tag, L mehr.
Modellkinder in den Simulationen (keine echten Kinder): *zufall* zieht zufällig; *gierig* setzt einzügig matt, schlägt sonst das Wertvollste; *vorsichtig* stellt zusätzlich nichts ein (beide aus `tests/test-computer.js`); *umsichtig* = eigenes Modell (zieht außerdem angegriffene Figuren weg).

## 1. Kurzfazit

1. Der Dauerschach-Vorrat in K9 trägt nur zur Hälfte: Von 12 Stellungen sind 6 bewiesene Dauerschachs, 5 nachweislich keine (höchstens 9 bis 13 Schachgebote erzwingbar), 1 blieb offen; die Station erklärt trotzdem nach fünf Schachs „Remis durch Dauerschach“ (B-01, B-03).
2. In Vorratsstellung 4 friert die Station ein, sobald das Kind matt setzt (im jsdom-Lauf nachgestellt, B-05); Erzeuger und Test rechnen dasselbe Kriterium und bestätigen sich selbst (B-02).
3. Das Remis-Quiz und damit die K9-Prüfung verrät die Antwort über das Zugrecht: 300 von 300 Patt-Aufgaben haben Schwarz am Zug, alle anderen Weiß (B-09).
4. K6: Alle vier Lehrer-Anmerkungen lassen sich am Code festmachen; eine Feldfarben-Sperre für Läufer gibt es nicht, wohl aber unbegründete Kauf-Obergrenzen (B-11 bis B-15).
5. Fischkonto und „Spielautomaten“ sind technisch gekapselt, nichts wird darüber freigeschaltet; die Stilllegung ist risikoarm (B-15).
6. K6 und K10 koppeln den Lernweg an Siege gegen den Baron: Die K6-Prüfung öffnet erst nach zwei gewonnenen Markttagen, Taktik-Finale und Probe-Diplom erst nach einer gewonnenen Partie (B-13, B-18).
7. Die Siege in der „ganzen Partie“ fallen in der Simulation zu über 95 % durch die Aufgabe-Regel (+10 Fische), nicht durch Matt; ein planlos ziehendes Modellkind gewinnt 0 von 60 Partien (B-19, B-20).
8. Das Probe-Bauerndiplom weicht vom abgerufenen DSB-Bogen B02 in Form (Anklicken statt Aufbauen und Schreiben), Zeit, Perspektive und Bestehensgrenze ab; „acht Aufgaben wie in der Prüfung“ verspricht zu viel (B-26 bis B-30).
9. Nirgends im Spiel steht, das echte Diplom sei bestanden; die Trennung Probe/Original ist im Wortlaut gewahrt, in der Projektdoku aber überzeichnet („Bauerndiplom abgedeckt“).

## 2. Inventar

**K6 Der Fischmarkt** (`js/content-k6.js:6–35`, Stationstypen in `js/fischmarkt.js`)

| Nr | ID | Titel | Typ | Rolle | Umfang | Aufgaben | Bestehensregel |
|---|---|---|---|---|---|---|---|
| 1 | k6-preise | Was kostet was? | preise | Pflicht | 6 Runden | erzeugt | ≥ 5 von 6 (`quizResult`, app.js:62; fischmarkt.js:105) |
| 2 | k6-rechnen | Wer hat mehr Fische? | material/wer | Pflicht | 8 | erzeugt | ≥ 6 von 8 |
| 3 | k6-rechnen2 | Um wie viel? | material/wieviel | Pflicht | 6 | erzeugt | ≥ 5 von 6 |
| 4 | k6-tausch | Guter Tausch? | material/tausch | Pflicht | 8 | aus 18 festen Tauschen | ≥ 6 von 8 |
| 5 | k6-einkauf | Genau passend | einkauf | Pflicht | 6 feste Runden | fest | kein Durchfallen; 3/2/1 Sterne bei 0/≤2/mehr Fehlkäufen (fischmarkt.js:219) |
| 6 | k6-markt1 | Kleiner Markttag | markt | Pflicht | Budget 10, 15 Züge, Stufe 1, Zufallsanteil 0,35 | freies Spiel | nur Sieg (Matt oder mehr Fische) gibt Sterne (fischmarkt.js:290–309) |
| 7 | k6-markt2 | Großer Markttag | markt | Pflicht | Budget 20, 20 Züge, Zufallsanteil 0,15 | freies Spiel | wie Nr. 6 |
| 8 | k6-automaten | Spielautomaten | automat | Bonus | 4 Spiele zu 3/4/5/3 Fischen | – | keine Sterne, kein Lernprotokoll (app.js:404–408) |
| 9 | k6-boss | Kann ich das? | material (Mix) | Prüfung | 6 | erzeugt/fest | 5 von 6 (`examEnd`, app.js:168; fischmarkt.js:185) |

**K9 Der Nebelwald** (`js/content-k9.js:5–28`, Typen in `js/remis-stationen.js`, `js/taktik-stationen.js`, `js/k4.js`)

| Nr | ID | Titel | Typ | Rolle | Umfang | Aufgaben | Bestehensregel |
|---|---|---|---|---|---|---|---|
| 1 | k9-remis | Ist das Remis? | remisquiz | Pflicht | 9 | erzeugt | ≥ 7 von 9 (remis-stationen.js:56) |
| 2 | k9-regeln | Remis-Regeln | special | Pflicht | 6 feste Ja/Nein-Fragen | fest (content-k9.js:10–15) | Wertung in `TYPES.special` (k4.js:435 ff.), nicht nachgeprüft |
| 3 | k9-dauerschach | Rette dich mit Dauerschach | dauerschach | Pflicht | 3 Stellungen × 5 Schachs | Vorrat `dauerschach` (12) | kein Durchfallen; 3/2/1 Sterne nach Fehlversuchen (remis-stationen.js:107) |
| 4 | k9-schwarz-matt | Schwarz am Zug: Matt | taktik | Pflicht | 5 | Vorrat `matt1` (40), gespiegelt | Wertung in `TYPES.taktik` |
| 5 | k9-schwarz-gabel | Schwarz am Zug: Gabel | taktik | Pflicht | 4 | Vorräte gabel.n/p/q (40/25/25) | wie Nr. 4 |
| 6 | k9-alleschach | Finde alle Schachgebote | alleschach | Pflicht | 5 | erzeugt (2–5 Schachgebote) | `quizResult` über fehlerhafte Runden (remis-stationen.js:163) |
| 7 | k9-boss | Kann ich das? | remisquiz | Prüfung | 6 | erzeugt | 5 von 6 |

**K10 Das Katzenturnier** (`js/content-k10.js:5–36`, Typen in `js/k10.js`, `js/k5.js`)

| Nr | ID | Titel | Typ | Rolle | Umfang | Aufgaben | Bestehensregel |
|---|---|---|---|---|---|---|---|
| 1 | k10-regeln | Die drei goldenen Regeln | zugwahl | Pflicht | 5 feste Runden | fest | `quizResult` über fehlerhafte Runden |
| 2 | k10-schaefer | Schäfermatt abwehren | zugwahl | Pflicht | 4 feste Runden | fest | wie Nr. 1 |
| 3 | k10-damenmatt | Damenmatt | boxmate (D) | Pflicht | 2 | erzeugt | matt setzen; Sterne nach Zügezahl (k5.js:189) |
| 4 | k10-turmmatt | Turmmatt | boxmate (T) | Pflicht | 2 | erzeugt | wie Nr. 3 |
| 5 | k10-quadrat | Bauer zur Dame? | quadrat | Bonus | 6 | erzeugt | `quizResult` |
| 6 | k10-partie | Die ganze Partie | partie | Pflicht | Grundstellung, Stufe 1, Zufallsanteil 0,3, Aufgabe ab +10, höchstens 100 Züge je Seite | freies Spiel | nur Sieg gibt Sterne (k10.js:123–127) |
| 7 | k10-boss | Das Finale | taktik | Prüfung | 6 aus 7 Vorräten | Vorräte | 5 von 6 |
| 8 | k10-diplom | Probe-Bauerndiplom | diplom | Bonus | 8 Aufgaben, feste Reihenfolge | 4 Erzeuger, 2 feste Viererlisten, 2 Vorräte | ≥ 6 von 8 (k10.js:256); 3 Sterne nur bei 8/8 |

Freischaltung (app.js:53–57): Eine Station öffnet, wenn die letzte Nicht-Bonus-Station davor Sterne hat. Folge: `k6-boss` braucht einen Sieg in `k6-markt2` (und der einen in `k6-markt1`), `k10-boss` einen Sieg in `k10-partie`, `k10-diplom` Sterne in `k10-boss`.

## 3. Befunde

| ID | Quelle | Station · Datei:Zeile | Ist (Beleg) | Problem | Soll | Prio | Aufw. | Abnahmetest |
|---|---|---|---|---|---|---|---|---|
| B-01 | eigener Fund; Masterkonzept §5 (K9 „praktische Rettung durch Dauerschach“) | k9-dauerschach · `js/taktik-pools.js` (Vorrat `dauerschach`, 12 Stellungen) | (Lauf) Eigene Suche über alle Schachgebote, je Stellung: 6 von 12 mit Kreislaufbeweis (Nr. 2, 3, 4, 5, 8, 12), 5 von 12 widerlegt: Weiß kann höchstens 9 (Nr. 1), 11 (Nr. 6), 12 (Nr. 7), 13 (Nr. 9), 10 (Nr. 10) Schachgebote erzwingen; Nr. 11 offen (mindestens 37 erzwingbar, Zeitgrenze). Das Repo-Kriterium selbst hält bei diesen fünf nur bis Tiefe 8, 10, 11, 12, 10. Einen Gewinnzug statt Dauerschach gibt es in keiner Stellung (bester Zug −6 oder schlechter). Tabelle in Abschnitt 5. | In 5 von 12 Aufgaben gibt es kein erzwingbares Dauerschach; bei 8–10 Bauerneinheiten Rückstand ist die Partie dort voraussichtlich verloren (ohne Engine nicht bestätigt). Mit drei gezogenen Stellungen enthält ein Durchgang in 84 % der Fälle mindestens eine solche. | Vorrat ersetzen: nur Stellungen mit bewiesenem Kreislauf (Dame pendelt zwischen 2–3 Feldern, jede Antwort führt in den Kreislauf zurück), wenige Steine, von Hand gesichtet. | P0 | M | `dauerschach-2-strategie.js` meldet für jede Vorratsstellung „ewiges Schach: JA“. |
| B-02 | eigener Fund | `js/taktik.js:274–278`, `tools/gen-taktik.js:15`, `tests/test-taktik.js:15` | (Code) Erzeuger verlangt `dauerschach(s, 8)`: acht „sichere“ Schachs in Folge. Der Test rechnet exakt dieselbe Bedingung nach. (Lauf) `node tests/test-taktik.js`: „dauerschach: 12 von 12 Aufgaben nachgerechnet“, 17 OK, 0 FEHL. | Acht Schachs sind kein Beweis für ewiges Schach; der Test kann den Mangel nicht finden. | Kriterium durch Kreislaufbeweis ersetzen (größter Fixpunkt) oder mindestens Tiefe 40 verlangen; Test mit unabhängiger Rechnung. | P1 | M | Test schlägt beim heutigen Vorrat fehl und ist beim neuen grün. |
| B-03 | eigener Fund; Masterkonzept §8 (Regeln sauber unterscheiden) | k9-dauerschach · `content-k9.js:18`, `remis-stationen.js:102–104` | (Code) Einleitung: „Fünf Schachs hintereinander, oder dreimal dieselbe Stellung, dann ist die Partie gerettet: Remis!“ Erfolgsmeldung nach dem 5. Schach: „Remis durch Dauerschach! Der Baron kommt nicht heraus.“ | „Fünf Schachs = Remis“ gibt es nicht. Das Kind nimmt eine falsche Regel in echte Partien mit. | Erfolg erst bei dreimal derselben Stellung; Text: Dauerschach ist keine eigene Regel, es führt zur Stellungswiederholung, und dann darf man Remis verlangen. | P0 | S–M | Kein Text mehr mit „fünf Schachs“; Station endet mit der Wiederholungsmeldung. |
| B-04 | eigener Fund | k9-dauerschach · `remis-stationen.js:91, 97–99` | (Code) Als richtig zählt nur ein Schach aus `dauerschachZuege(s, 5)`; auch das fünfte Schach muss noch vier weitere Schachs in Reserve haben. Nach einem akzeptierten Schach findet der Baron keinen „Ausweg“ und zieht zufällig. Jedes andere Schach kostet einen Versuch mit der Meldung „Der König ist entkommen …“. (Lauf, Station nachgestellt) In 11 von 12 Stellungen gibt es Sackgassen: Zustände, in denen kein einziges Schach mehr akzeptiert wird, obwohl noch Schachgebote möglich sind (in den ausgegebenen Beispielen 6 bis 9); z. B. Nr. 1: 4 von 27 Zuständen, Nr. 2: 29 von 330, Nr. 10: 21 von 443. Wer immer dem Tipp-Pfeil folgt, scheitert in Nr. 1 in 16,7 %, in Nr. 10 in 12,2 %, in Nr. 8 in 0,9 % der Versuche. Umgekehrt akzeptiert die Station im ersten Zug Schachs, die nicht ewig sind: in Nr. 2 De4–b7+ (hält 6 Schachs), in Nr. 8 Dd5–f5+ (hält 11). Alle wirklich ewigen ersten Schachs der Stellungen 2, 3, 4, 5, 8 werden akzeptiert. | Wertung hängt an einer Rechentiefe, nicht an der Sache; in Sackgassen ist jeder Zug „falsch“, der Tipp-Pfeil erscheint dort nicht (Zeile 118), und die Meldung stimmt nicht (der König ist noch nicht entkommen). | Mit neuem Vorrat (B-01): jedes Schach zählt, das im bewiesenen Kreislauf bleibt. | P1 | S | Stationssimulation: keine Sackgasse, in der alle Schachs als falsch gelten. |
| B-05 | eigener Fund | k9-dauerschach · `remis-stationen.js:96–98, 120` | (Lauf, jsdom, unveränderte App) Vorratsstellung 4 `8/6kp/6pp/8/7Q/8/2r3PP/qb5K w`: nach De7+ zieht der Baron zufällig Kg8 oder Kh8; nach Kh8 ist Df8 matt. Der Mattzug löst `TypeError: Cannot read properties of undefined (reading 'from')` in `remis-stationen.js:98` aus. Danach reagiert die Station nicht mehr: „Neu“ wirkungslos, kein weiterer Zug möglich, Meldung bleibt „Schach Nummer 1! Weiter so.“, Zähler „Schach 2/5“. Ursache (Code): `antw` ist leer, `pick(antw)` liefert `undefined`, `busy` bleibt gesetzt. Matt ist nach der Stationssimulation auch in Stellung 2 und 10 erreichbar (Abschnitt 5). | Das Kind findet ein Matt, und das Spiel friert ein. Nur „Zurück“ hilft. | Vor Zeile 97: keine Antwort möglich = Matt = Aufgabe gelöst („Noch besser als Remis!“). Zusätzlich Vorrat ohne Mattmöglichkeit wählen. | P0 | S | `dauerschach-matt-test.js` meldet keinen Fehler, und die Station läuft nach dem Matt weiter. |
| B-06 | Masterkonzept §8; Auftrag K9 | k9-regeln · `content-k9.js:10–12`; `chess.js:263–265` | (Code) Frage 1: „… Ist das remis?“ → „Ja: Das heißt Dauerschach oder ewiges Schach. Niemand kann gewinnen, also ist es remis.“ Frage 2 fragt „Darf man dann Remis verlangen?“, die Erklärung sagt „Dreimalige Stellungswiederholung ist remis.“ Fünffache Wiederholung und 75 Züge kommen nicht vor. Das Spiel selbst beendet Partien automatisch beim dritten Mal und nach 50 Zügen. | Dauerschach erscheint als eigene Regel; „verlangen dürfen“ und „ist automatisch remis“ werden vermischt. | Drei Sätze: (1) dreimal dieselbe Stellung oder 50 Züge: man darf Remis verlangen; (2) fünfmal bzw. 75 Züge: automatisch remis; (3) im Spiel erledigt das der Computer schon beim dritten Mal. | P2 | S | Textprüfung der sechs Fragen. |
| B-07 | eigener Fund | k9-regeln · `content-k9.js:10–11` | (Code) Beispielstellung `6k1/6pp/8/7Q/8/q7/6PP/6K1 w`: Material gleich (Dame und zwei Bauern je Seite). (Lauf) Nach dem Repo-Kriterium sind nur 2 sichere Schachs erzwingbar; die eigene Suche erreichte 17 erzwingbare Schachs und brach dann an der Rechengrenze ab: offen. | Das Bild zeigt keine Notlage; „Rettung“ ist nicht erkennbar. | Eine kleine, bewiesene Dauerschach-Stellung mit klarem Materialnachteil zeigen. | P3 | S | Stellung besteht den Kreislaufbeweis. |
| B-08 | eigener Fund (Vermutung, **widerlegt**) | k9-remis, k9-boss · `remis-stationen.js:15, 22`; `chess.js:688–696` | (Lauf) Vermutet war: Bei König und zwei Läufern gegen König („es geht weiter“) können beide Läufer gleichfarbig stehen. Nachgerechnet an 1000 erzeugten Stellungen: 0 gleichfarbig; `plausibel` (chess.js:693) verwirft sie. `gameStatus` stimmt in 6 × 300 „weiter“- und 6 × 300 „material“-Stellungen immer mit der erwarteten Antwort überein. | keines | so lassen | – | – | `remisquiz-pruefen.js` zeigt weiter 0 Abweichungen. |
| B-09 | eigener Fund | k9-remis, k9-boss · `remis-stationen.js:30–32, 47`; `einkasten.js:131–142` | (Lauf) 300 von 300 Patt-Aufgaben haben Schwarz am Zug. (Code) Die Arten „zu wenig Material“ und „es geht weiter“ werden immer mit Weiß am Zug erzeugt; der Auftrag beginnt mit „Weiß/Schwarz ist am Zug“. | „Schwarz ist am Zug“ heißt immer Patt, „Weiß ist am Zug“ nie. Ein Drittel der K9-Prüfung ist ohne Schachverständnis lösbar, der Rest wird zur Zweierwahl. | Zugrecht in allen drei Arten mischen (Patt auch mit Weiß am Zug, die anderen auch mit Schwarz). | P1 | S | 300 erzeugte Aufgaben je Art: beide Farben kommen am Zug vor. |
| B-10 | Masterkonzept §5 (K9) | k9-boss · `content-k9.js:27–28` | (Code) Die Prüfung fragt nur „Patt, zu wenig Material, oder geht es weiter?“. Dauerschach, Wiederholung, 50 Züge und Remisangebot werden nicht geprüft. | Prüfung deckt das Kapitelziel „Remis-Regeln und Rettung“ nur zur Hälfte ab. | Zwei der sechs Prüfungsfragen aus Regeln/Rettung (nach Behebung von B-01/B-03). | P2 | M | Prüfung enthält mindestens eine Regel- und eine Rettungsaufgabe. |
| B-11 | Lehrer Text zu Bild 34 („ein Bauer ist gleich ein Fisch“, „Umrechnung in Bauern … alternativ“); Didaktik-Prüfauftrag K6 | k6-preise, k6-rechnen2 · `content-k6.js:8–13`; `fischmarkt.js:89 ff.`; `story.js` (Szenen k6) | (Code) Werte werden als Preise eingeführt: „Ein Bauer kostet 1 Fisch, Springer und Läufer je 3, ein Turm 5 und die Dame 9.“ (Lauf, Textsuche) „Faustregel“ und „Bauerneinheit“ kommen in keinem Spieltext vor (nur in zwei Codekommentaren in `taktik.js`); ein Satz „1 Fisch = 1 Bauer“ fehlt. König: „unbezahlbar“. (Bild 34) „Um wie viel?“ fragt nur nach Fischen. | Die Brücke zur üblichen Bauerneinheit fehlt; Werte wirken wie feste Preise. | In k6-preise ergänzen: „Ein Fisch ist so viel wert wie ein Bauer. Das sind Faustregeln, in jeder Stellung kann es anders sein.“ In k6-rechnen2 die Antwort zusätzlich in Bauern nennen. | P2 | S | Textsuche „Faustregel“ und „Bauer“ in den Texten von Station 1 und 3 findet die Sätze. |
| B-12 | Lehrer Bild 35 („10 Fische zu wenig … 18 oder so“) | k6-markt1 · `content-k6.js:26` | (Bild) Budget 10. (Lauf) Sieg/Gleichstand/Niederlage von 200 bei Budget 10: zufall 21/21/158, gierig 97/19/84, vorsichtig 146/16/38. Bei 18: zufall 9/5/186, gierig 105/10/85, vorsichtig 156/2/42; der Baron setzt das zufällig ziehende Modellkind dann in 35 statt 2 von 200 Partien matt. | Zehn Fische ergeben keine „Armee“ (z. B. Dame und Bauer). Mehr Budget ändert die Quote spielender Modellkinder kaum, macht es für planlose aber härter. | Budget 18 für den ersten Markttag ist vertretbar, aber nur zusammen mit B-13; zweiter Markttag 25–30. | P2 | S | Station 6 zeigt Budget 18; `markt-sim.js` mit neuen Werten wiederholt. |
| B-13 | eigener Fund; Masterkonzept §1 (Lernweg nicht vom Sieg abhängig) | k6-markt1, k6-markt2 → k6-boss · `fischmarkt.js:290–309`; `app.js:53–57` | (Code) Sterne gibt es nur bei Sieg; Gleichstand zählt nicht. (Lauf) k6-markt2: zufall 1/2/197, gierig 63/8/129, vorsichtig 118/10/72 von 200. | Die K6-Prüfung („Kann ich das?“) ist hinter zwei Siegen gegen den Baron verschlossen. Schwache Kinder erreichen die Rechenprüfung nicht, obwohl sie rechnen können. | Gespielte Partie schließt die Station ab (1 Stern), Sieg gibt 2–3 Sterne. | P1 | S | Nach verlorenem Markttag ist die nächste Station offen. |
| B-14 | Lehrer Bild 36 („man darf nicht 2 gleichfarbige Läufer kaufen, auch wenn es erlaubt wäre“); Didaktik-Prüfauftrag K6 | k6-markt1/2 · `fischmarkt.js:11, 227–289` | (Code) Im Markt keine Prüfung der Feldfarbe, weder beim Kind noch beim Baron; für erzeugte Rechen- und Quizstellungen verwirft `plausibel` (chess.js:688–696) dagegen gleichfarbige Läufer und mehr als eine Dame. Gesperrt ist im Laden nur die Stückzahl: `MAX = { p: 8, n: 2, b: 2, r: 2, q: 1 }`; der Kaufknopf wird ohne Begründung grau. (Bild 36) zwei weißfeldrige Läufer auf a2 und c2. (Lauf) Hat der Baron zwei Läufer, stehen sie in 38–46 % der Fälle auf gleicher Feldfarbe. | Zwei Lesarten: (L1) Der Lehrer möchte die klassische Verteilung, das Spiel lässt Gleichfarbige aber zu. (L2) Ihn stört, dass das Spiel etwas Legales verbietet; das träfe auf die Obergrenzen zu (dritter Springer, zweite Dame). | Kein Verbot, sondern Hinweis beim Aufstellen („Stell die Läufer auf verschiedene Farben, dann erreichen sie alle Felder“); Baron stellt verschiedenfarbig auf; Obergrenze im Laden begründen („wie in der Grundstellung“). Lesart beim Lehrer klären. | P3 | S–M | Zweiter Läufer auf gleicher Farbe: Hinweis erscheint, Zug bleibt möglich; grauer Knopf zeigt den Grund. |
| B-15 | Lehrer Text zu Bild 37 („Fische danach nicht mehr als Währung …, aber dieses Spiel ist interessant“; Idee Scheibe); Masterkonzept §1, §11 | k6-automaten · `content-k6.js:32–33`; `fischmarkt.js:322–351`; `app.js:47–50, 253, 404–408, 1218` | (Code) Konto = Summe aller Sterne minus `progress.ausgegeben`. Vier Spiele zu 3/4/5/3 Fischen; Bezahlen über `fischAusgeben`. Kein Zufallsgewinn, keine Auszahlung, keine Sterne. Vom Konto hängt keine Freischaltung ab. (Lauf, Textsuche) Treffer für Konto und Ausgeben nur in `app.js` (7), `fischmarkt.js` (13), `content-k6.js` (2), `tests/durchspiel.js` (4, Zeilen 188–210) sowie in README und vier Doku-Dateien. Die Station bekommt im normalen Spiel nie Sterne. (Bild 37) „Großer Einkauf“ mit Budget 30 ist nur hier erreichbar. | Widerspricht dem Masterkonzept („kein dauerhaftes Fischkonto, keine Spielautomaten“). Kein Glücksspiel im engeren Sinn, aber Name, Einsatz und Kontostand erinnern daran. | Risikoarm: ID `k6-automaten` behalten, umbenennen (z. B. „Markt-Extras“), Preise und `fischAusgeben`-Aufruf entfernen, Kontoanzeigen streichen (app.js:253, 406; fischmarkt.js:336, 340), `ausgegeben` in alten Ständen ignorieren. „Großer Einkauf“ frei spielbar erhalten. Drehscheibe höchstens als Zufallswahl der Armee, ohne Einsatz. | P1 | M | Textsuche „Fischkonto“, „Spielautomat“ in `js/` und `index.html` ohne Treffer; alter Spielstand mit `ausgegeben` lädt fehlerfrei; `tests/durchspiel.js` angepasst und grün. |
| B-16 | eigener Fund | k6-markt1/2 · `fischmarkt.js:297–298` | (Code) Bei Patt: „Patt! Das Spiel ist aus. Du hast …, der Baron …. Du gewinnst!“ (je nach Fischzahl). (Lauf) Patt trat in 0–1 von 200 Partien auf. | Widerspricht K9 (Patt ist remis). | Patt als Unentschieden werten und so benennen. | P3 | S | Patt-Stellung im Markt endet mit „Unentschieden“. |
| B-17 | eigener Fund | k6-markt · `fischmarkt.js:265` | (Code) Dieselbe Meldung „Dafür reichen deine Fische nicht mehr.“ steht für Geldmangel und für die Stückzahlgrenze. | Falsche Begründung, falls sie bei der Stückzahlgrenze erscheint. | Zwei Meldungen. | P4 | S | Dritten Springer wählen: Meldung nennt die Obergrenze. |
| B-18 | Masterkonzept §8, §11 („Taktikcheck vorziehen; Finalpartie ist Abschluss“; Diplom unabhängig zugänglich) | k10-partie, k10-boss, k10-diplom · `content-k10.js:29–36`; `app.js:53–57` | (Code) Reihenfolge: 6. Partie, 7. Taktikprüfung „Das Finale“, 8. Probe-Diplom (Bonus). Die Taktikprüfung öffnet erst nach einem Sieg in der Partie, das Probe-Diplom erst nach bestandener Taktikprüfung. | Reihenfolge und Abhängigkeit laufen dem Masterkonzept entgegen; das Diplomtraining hängt an einem Partiesieg. | Reihenfolge Taktikprüfung → Partie (Abschluss); Probe-Diplom unabhängig freischalten (eigene Bedingung, z. B. K5 bestanden). | P1 | S–M | Frischer Spielstand mit bestandenem K5: Probe-Diplom ist erreichbar; Partie steht nach der Taktikprüfung. |
| B-19 | Masterkonzept §1, §8 (drei Ergebnisse, Abschluss unabhängig vom Sieg, leichtere Revanche) | k10-partie · `k10.js:104–136` | (Code) Nur Sieg ruft `ctx.finish`; Remis und Niederlage zeigen „Noch eine Partie?“ ohne Abschluss. Stufe und Zufallsanteil sind fest, auch nach Niederlagen. (Lauf) heutige Einstellung, 60 Partien: zufall 0/3/57, gierig 50/4/6, vorsichtig 53/1/6, umsichtig 56/0/4. Mit Zufallsanteil 0,75: zufall 3/5/52. | Kinder, die noch planlos ziehen, kommen nicht durch; es gibt keine Hilfe außer einem Textrat. | Jede zu Ende gespielte Partie schließt ab (Urkundentext je Ergebnis), Pokal nur bei Sieg; nach Niederlage Revanche mit höherem Zufallsanteil anbieten. | P1 | M | Niederlage und Remis führen zum Abschlussbild; zweite Partie startet mit schwächerem Baron. |
| B-20 | Masterkonzept §8 („Materialgrenze 10 überprüfen“) | k10-partie · `k10.js:109–114, 125`; `content-k10.js:30` | (Code) Nach jedem Zug des Barons: Liegt Weiß mindestens 10 Fische vorn, endet die Partie mit „Der Baron gibt auf!“. (Lauf) Von den Siegen fielen durch Aufgabe: gierig 48 von 50, vorsichtig 51 von 53, umsichtig 55 von 56; Median 16–20 Züge. Ohne die Regel: gierig 20/31/9, vorsichtig 37/16/7, umsichtig 43/12/5; die Remis entstehen meist durch das 100-Züge-Ende. | Die „ganze Partie“ ist faktisch ein Rennen auf 10 Fische Vorsprung; Mattsetzen wird nicht verlangt, obwohl Station 3 und 4 es üben. Ohne die Regel würden die Modellkinder aber oft nicht gewinnen. | Regel behalten, aber als Angebot: „Der Baron will aufgeben. Annehmen oder matt setzen?“ Matt gibt den Zusatzstern. | P2 | M | Bei +10 erscheint die Wahl; Weiterspielen bis Matt ist möglich. |
| B-21 | Masterkonzept §8 (Umwandlung in alle vier Figuren) | Partie und Markt · `app.js:1011` | (Code) Der Zug wird mit `m.promo === 'q'` ausgewählt; eine Auswahl gibt es nicht. | Unterverwandlung wird im Probe-Diplom geprüft, ist in der Partie aber unmöglich; erzwungene Dame kann patt setzen. | Auswahlfenster mit vier Figuren. | P2 | M | Bauer auf die 8. Reihe: Auswahl erscheint, Springer wählbar. |
| B-22 | Masterkonzept §8 (Speichern/Fortsetzen) | k10-partie · `app.js:966–1023` | (Code) Der Partiestand lebt nur in der laufenden Funktion; nichts wird gespeichert. „Neu“ und Zurück fragen nicht nach. | Stundenende oder ein Fehltipp löscht eine Partie von 20–40 Zügen. | Stand nach jedem Zug in `progress` ablegen, beim Öffnen „Fortsetzen?“; Rückfrage vor „Neu“. | P2 | M | Seite neu laden: Partie lässt sich fortsetzen. |
| B-23 | Masterkonzept §8 | k10-partie · `k10.js:109, 128`; `chess.js:263–265` | (Code) Jedes Remis meldet nur „Remis! Keiner hat gewonnen.“ Gründe (Patt, Material, Wiederholung, 50 Züge, 100-Züge-Ende) werden nicht genannt. (Lauf) 100-Züge-Ende kam vor (z. B. gierig 2 von 60). | Das Kind erfährt nicht, warum die Partie remis ist; das 100-Züge-Ende ist eine Hausregel. | Grund nennen; Hausregel als solche bezeichnen. | P2 | S | Je Remisart eigene Meldung. |
| B-24 | Masterkonzept §8 (Schwarz-/Weißperspektive) | k10-partie · `app.js:966 ff.`; `content-k10.js:31` | (Code) Das Kind führt immer Weiß („Du bist Weiß“). | Der DSB-Bogen verlangt auch Antworten aus schwarzer Sicht. | Farbwahl oder Wechsel bei der Revanche. | P3 | M | Partie als Schwarz spielbar, Brett gedreht. |
| B-25 | Vorgabe-Zahlen des Hauptprüfers + eigene Läufe | k10-partie · `content-k10.js:29` | (Lauf) Reine Stufe 1 ist für Modellkinder zu stark (Hauptprüfer: gierig 0/9/21 von 30). Die Station nutzt Stufe 1 mit 30 % Zufallszügen und Aufgabe-Regel: 83–93 % Siege für schlagende Modellkinder, 0 % für das zufällige. | Stärke passt für Kinder, die Hängendes schlagen, nicht für die schwächsten. Modellkinder sind keine Kinder. | Zufallsanteil als Stellschraube (0,3 → 0,5 → 0,75 nach Niederlagen); in der Klasse erproben. | P2 | S | Nach zwei Niederlagen ist der Zufallsanteil höher. |
| B-26 | DSB-Seite und Bogen B02 (DSB) | k10-diplom · `k10.js:176–265` | (Code) Acht Aufgaben am fertigen Diagramm, Antwort durch Antippen, Ziehen oder Auswahlknopf; Weiß am Zug. (DSB) Der Bogen enthält keine Diagramme: Stellungen stehen als Text und werden auf einem Brett aufgebaut, Antworten werden in Notation geschrieben. | Die drei Kernfertigkeiten der Prüfung (Stellung nach Notation aufbauen, Antwort aufschreiben, 45 Minuten haushalten) werden nicht geübt. | Zweite Probeform: Aufgabenblatt zum Ausdrucken oder Bildschirmmodus mit Textstellung, eigenem Aufbau und Notationseingabe. | P1 | L | Probe B verlangt Aufbau aus Text und geschriebene Züge. |
| B-27 | DSB-Seite (DSB) | k10-diplom · `k10.js:256` | (Code) Bestanden ab `Math.ceil(n * 0.75)` = 6 von 8. (DSB) verlangt sind etwa zwei Drittel. | Probe ist strenger als das Original, mit anderer Zählung (der Bogen hat Teilfragen). | Entweder angleichen oder im Text sagen, dass die Probe absichtlich strenger ist. | P3 | S | Text nennt die Grenze und den Unterschied. |
| B-28 | Masterkonzept §6, §9 (korrigierbar vor Abgabe, zurückstellen, Zeitmodus) | k10-diplom · `k10.js:182–265` | (Code) Feste Reihenfolge, ein Versuch je Aufgabe, sofortige Auflösung mit Lösungspfeil, kein Zurück, kein Überspringen, keine Zeitgrenze (Zeit wird nur angezeigt). (DSB) Der Bogen erlaubt Korrekturen und rät, schwere Fragen zurückzustellen. | Prüfungsverhalten des Originals ist nicht übbar. | Generalprobe: frei wechseln, ändern bis „Abgeben“, Auswertung erst am Ende, Uhr mit 45 Minuten. | P2 | M | Antwort lässt sich vor Abgabe ändern; Auswertung erst danach. |
| B-29 | eigener Fund; Auftrag „Eindruck, das echte Diplom bestanden zu haben?“ | `content-k10.js:36`; `k10.js:260–261`; `story.js:179`; `kompetenzen.js:146, 169`; `docs/CURRICULUM-ABGLEICH.md:7, 59–60` | (Code) Spieltexte: „Generalprobe für das echte Bauerndiplom … acht Aufgaben wie in der Prüfung“, „Damit bist du bereit für das echte Bauerndiplom!“, Abzeichen „Bereit fürs Diplom“. Keine Stelle behauptet das echte Diplom. Die Doku schreibt „Bauerndiplom abgedeckt“ und zugleich, der Abgleich folge, „sobald der Prüfungsbogen vorliegt“. | „Wie in der Prüfung“ und „bereit“ versprechen mehr, als die Probe leistet (B-26). | Ehrlicher Wortlaut: Übungsrunde am Bildschirm; das echte Diplom wird schriftlich mit Brett abgelegt. Doku berichtigen. | P2 | S | Texte enthalten den Hinweis auf die schriftliche Prüfung. |
| B-30 | eigener Fund | k10-diplom · `k10.js` (Listen `EP`, `UMWANDLUNG`) | (Code) En passant und Umwandlung ziehen aus je vier festen Stellungen; die Umwandlung ist immer ein Springer-Matt. | Nach wenigen Durchgängen auswendig lösbar; Umwandlung zur Dame als Gewinnweg (Format des Bogens) fehlt. | Erzeuger oder größere Listen; Dame- und Unterverwandlung mischen. | P3 | M | 20 Durchgänge zeigen mehr als vier verschiedene Stellungen je Art. |
| B-31 | Lehrer Text zu Bild 37 („vielleicht dreht sich eine Scheibe“); Didaktik-Prüfauftrag K6 (Dreh-/Ziehmechanismus ohne Einsätze) | k6-automaten · `fischmarkt.js:322–331` | (Code) Ein Zufallselement gibt es schon: das Spiel „Zufallsarmee“ (15 Fische Budget, Armee wird ausgelost), heute für 4 Fische Einsatz. | Eine Scheibe mit Einsatz oder Gewinn wäre ein Glücksspielmuster; ohne Einsatz ist sie nur eine Auslosung. | Scheibe lost Budget oder Armee aus (z. B. 10, 15, 18, 20, 30), kostet nichts und gewinnt nichts. | P5 | M | Drehen ändert keinen Zähler; das Ergebnis bestimmt nur die Aufgabe. |

## 4. DSB-Abgleich

Gelesen am 04.12.2026: Seite `https://www.schachbund.de/diplome.html` (HTTP 200, als Text ausgewertet) und der dort verlinkte Bogen `Aufgaben_BauerndiplomB02_F.pdf` (36 902 Bytes, 4 Seiten, reiner Text ohne Bilder, laut PDF-Angaben erstellt 2018, geändert 2020). Wiedergabe sinngemäß in Stichpunkten, keine Originalaufgaben.
Seite: drei Stufen (Bauern-, Turm-, Königsdiplom); Bauerndiplom umfasst Gangart der Figuren, Rochade, Umwandlung, en passant, Notation; Vorbereitung mit dem Lehrbuch „Zug um Zug“; Lösen ohne Hilfe in 45 Minuten, etwa zwei Drittel richtig; Einsendung der Antworten an die DSB-Geschäftsstelle, Gebühr je Diplom; in der Statistik eigene Spalten für „Zug um Zug“ und „Fritz & Fertig“.
Bogen B02: Kopf mit Personalien; Hinweise (45 Minuten, Figuren nach Angabe auf ein Brett stellen, Schweres zurückstellen, lange oder kurze Notation, Fehler dürfen verbessert werden); acht Aufgaben mit Antwort- und Prüferspalte; Fuß mit Wertungsziffer, bestanden, Prüfer. Ein Punkteschema steht nicht auf dem Bogen.

| Anforderung laut Quelle | Vorbereitung im Spiel | Lücke |
|---|---|---|
| 45 Minuten, ohne Hilfe | keine Zeitgrenze; Minuten werden am Ende angezeigt (`k10.js:260`) | kein Zeitmodus |
| etwa zwei Drittel richtig | 6 von 8 = 75 % (`k10.js:256`) | Grenze und Zählweise anders |
| Stellung aus Textangaben auf dem Brett aufbauen | fertige Diagramme | Aufbau nach Notation fehlt ganz |
| Antworten in langer oder kurzer Notation schreiben | Antippen, Ziehen, Auswahlknöpfe | Schreiben fehlt ganz |
| verbessern erlaubt, Schweres zurückstellen | ein Versuch, feste Reihenfolge, sofortige Auflösung | Prüfungsverhalten nicht übbar |
| A1: eine Figur auf leerem Brett, Zahl der erreichbaren Felder nennen | „felder“: Zahl aus vier Vorgaben, mit einem eigenen und einem gegnerischen Stein | nah dran; Auswahl statt freier Zahl |
| A2: Kann der König eine Figur angreifen, und auf welchem Feld? | „koenig“: alle erlaubten Königsfelder antippen | anderes Format, Feld wird nicht benannt |
| A3: en passant in zwei Varianten, Zielfeld nennen | „ep“: Ja/Nein an vier festen Stellungen | Zielfeld fehlt, kleine Auswahl |
| A4: Rochade für Weiß und für Schwarz beurteilen | „rochade“: vier Antwortknöpfe, nur Weiß | Schwarz fehlt |
| A5: Schwarz im Schach: Auswege aufzählen, dazu Rochadefrage | „auswege“: Anzahl der erlaubten Züge wählen, Weiß am Zug | Züge werden nicht genannt; Schwarz fehlt |
| A6: Gewinn durch Umwandlung, Zug aufschreiben | „umwandlung“: vier feste Springer-Matts, Zug und Figur wählen | enger als das Original |
| A7: Matt in zwei Zügen mit zwei Türmen aufschreiben | „matt2“: zufällig aus 50, nur der erste Zug zählt | zweiter Zug nicht verlangt |
| A8: bester Zug nach einem Umwandlungsfehler des Gegners | kein Gegenstück; stattdessen „matt1“ | Format fehlt |
| Einsendung und Urkunde über den DSB | Zeile „Für die Lehrkraft: r/n, bestanden“ | kein Hinweis zum echten Ablauf |

Nicht abrufbar bzw. nicht vorhanden: Lösungen und Punkteschema, Angaben zu Prüfern und Sammelbestellungen für Schulen, Stand der Aufgabenversion. Die Variante „Fritz & Fertig“ wurde nicht gesichtet.

## 5. Messungen und Prüfläufe

**Dauerschach-Vorrat** (`node pool-zeigen.js <Prüfkopie>`; `node --stack-size=6000 dauerschach-2-strategie.js <Prüfkopie> <Nr>`; Logs `out-ds2/`, `out-ds3/`). Alle 12 Stellungen: Weiß am Zug, 8–11 Steine, Materialstand −8 bis −10, 21–31 erlaubte Züge, 2–7 Schachgebote.
Verfahren: „kein Dauerschach“ = Weiß kann eine bestimmte Zahl von Schachgeboten in Folge nicht erzwingen (alle Schachgebote zugelassen, Matt zählte als Erfolg). „bewiesen“ = endliche Menge von Stellungen gefunden, in der Weiß immer ein Schach hat, nach dem jede Antwort in die Menge zurückführt (Größe in Klammern; Gegenkontrolle der Menge: 0 Fehler). Station nachgestellt: Kind spielt nur akzeptierte Schachs, der Baron antwortet dann zufällig (aus dem Code hergeleitet, im Lauf 0 Abweichungen).

| Nr | Stellung | eigene Suche | Repo-Kriterium hält bis Tiefe | Sackgassen / Zustände | Erfolg, wenn man dem Tipp folgt | Matt erreichbar |
|---|---|---|---|---|---|---|
| 1 | `6k1/5pp1/3Q4/8/8/8/rqr2P1P/6K1` | kein Dauerschach, höchstens 9 | 8 | 4 / 27 | 83,3 % | nein |
| 2 | `8/6kp/6pp/8/4Q3/4P1P1/3n1K2/q1r5` | bewiesen (4) | ≥ 40 | 29 / 330 | 100 % | ja |
| 3 | `8/6kp/5pp1/8/6Q1/3bP3/5K2/1rq5` | bewiesen (16) | ≥ 12 | 3 / 93 | 100 % | nein |
| 4 | `8/6kp/6pp/8/7Q/8/2r3PP/qb5K` | bewiesen (4) | ≥ 40 | 1 / 90 | 100 % | ja |
| 5 | `8/7k/4Q1pp/8/8/3b3P/7K/r1q5` | bewiesen (3) | ≥ 40 | 1 / 127 | 100 % | nein |
| 6 | `6k1/5pp1/8/8/6Q1/2n5/7K/rq6` | kein Dauerschach, höchstens 11 | 10 | 3 / 53 | 100 % | nein |
| 7 | `4Q3/7k/6pp/8/8/q7/1r4P1/b6K` | kein Dauerschach, höchstens 12 | 11 | 2 / 242 | 100 % | nein |
| 8 | `8/6pk/7p/3Q4/8/3P4/2qbK3/2r5` | bewiesen (13) | ≥ 12 | 3 / 126 | 99,1 % | nein |
| 9 | `8/7k/6pp/8/5Q2/q7/r3n1PP/7K` | kein Dauerschach, höchstens 13 | 12 | 3 / 217 | 100 % | nein |
| 10 | `8/6kp/4Q1p1/8/8/q7/5PP1/r2n2K1` | kein Dauerschach, höchstens 10 | 10 | 21 / 443 | 87,8 % | ja |
| 11 | `8/6pk/6p1/6Q1/8/6P1/1b3K2/qr6` | offen (≥ 37 erzwingbar, Zeitgrenze) | ≥ 12 | 1 / 132 | 100 % | nein |
| 12 | `8/6pk/7p/8/5Q2/6P1/3b3K/r1q5` | bewiesen (11) | ≥ 12 | 0 / 202 | 100 % | nein |

Summe: 6 bewiesen, 5 widerlegt, 1 offen. Materialsuche (eigene, 4 Halbzüge plus Ruhesuche): bester Zug je Stellung zwischen −6 und −10, also nirgends ein Gewinnzug; ohne Schach −8 bis −17. Erste Schachgebote in den bewiesenen Stellungen (Log `out-ds3/erste-schachs.txt`): ewig sind e4e7 (Nr. 2), g4d7 (Nr. 3), h4e7 (Nr. 4), e6e7/e6f7/e6d7 (Nr. 5), d5e4 (Nr. 8), f4e4 (Nr. 12); die Station akzeptiert zusätzlich e4b7 in Nr. 2 (hält 6 Schachs), d5f5 in Nr. 8 (hält 11) und f4f5 in Nr. 12 (offen). Beispielstellung aus k9-regeln: siehe B-07.
Gültige Logs: `out-ds2/` für Nr. 1, 2, 4, 5, 6, `out-ds3/` für Nr. 3, 7–12 und die Beispielstellung; die übrigen Dateien in `out-ds2/` sind abgebrochene Erstläufe (nur Kopfzeile). Ein zusätzlicher direkter Beweisversuch für Nr. 11 (`out-ds3/11-direkt.txt`) wurde nach über 9 Minuten ohne Ergebnis von Hand beendet.
Vorläufer `dauerschach-1-fixpunkt.js` (Log `out-dauerschach-1.txt`): nur Stellung 1 fertig (gleiches Ergebnis, 9), danach Abbruch an einer selbst gesetzten Größenschranke.

**Mattzug in der Dauerschach-Station** (`node dauerschach-matt-test.js <Prüfkopie> <jsdom>`, Log `out-matt-test.txt`; jsdom aus `D:\TempSchach2\Kat-Attack\node_modules`, nur geladen): App unverändert, Vorrat im Speicher auf Stellung 4 beschränkt. Nach De7+ Kh8 Df8#: `unhandledRejection: TypeError: Cannot read properties of undefined (reading 'from')` bei `remis-stationen.js:98:20`; „Neu“ ohne Wirkung, weiterer Zug nicht möglich, auch 6 Sekunden später unverändert.

**Fischmarkt** (`node markt-sim.js <Prüfkopie>`, Log `out-markt-sim.txt`; je Zelle 200 Partien; Sieg/Gleichstand/Niederlage; Einkauf zufällig bzw. „große Figuren zuerst“):

| Station | zufall | gierig | vorsichtig |
|---|---|---|---|
| k6-markt1 (10 Fische, 15 Züge, Zufall 0,35) | 21/21/158 · 13/14/173 | 97/19/84 · 74/31/95 | 146/16/38 · 158/13/29 |
| Variante 18 Fische | 9/5/186 · 6/5/189 | 105/10/85 · 89/8/103 | 156/2/42 · 160/5/35 |
| k6-markt2 (20 Fische, 20 Züge, Zufall 0,15) | 1/2/197 · 1/0/199 | 63/8/129 · 52/7/141 | 118/10/72 · 125/4/71 |
| Automat „Zufallsarmee“ (15) | 15/7/178 · 5/6/189 | 80/14/106 · 63/9/128 | 137/8/55 · 154/8/38 |
| Automat „Großer Einkauf“ (30, Zufall 0,2) | 1/0/199 · 3/0/197 | 77/5/118 · 85/5/110 | 146/2/52 · 126/7/67 |

Matt durch den Baron gegen das zufällige Modellkind: 2 von 200 (Budget 10), 35 (Budget 18), 66 (k6-markt2), 100 (Großer Einkauf). Baron-Armee mit zwei Läufern auf gleicher Feldfarbe: 118 von 289 (Budget 10), 206 von 546 (15), 296 von 766 (20), 611 von 1339 (30), jeweils aus 2000 Aufstellungen.

**Partie K10** (`node k10-partie-sim.js <Prüfkopie> <Modell> <Zufall> <Grenze|aus> 60`, Logs `out-k10/*.txt`; Kind immer Weiß, Umwandlung nur Dame, höchstens 200 Halbzüge wie im Spiel):

| Einstellung | zufall | gierig | vorsichtig | umsichtig |
|---|---|---|---|---|
| heute: Zufall 0,3, Aufgabe ab +10 | 0/3/57 | 50/4/6 | 53/1/6 | 56/0/4 |
| Zufall 0,3, ohne Aufgabe | – | 20/31/9 | 37/16/7 | 43/12/5 |
| Zufall 0,5, Aufgabe ab +10 | – | 56/1/3 | 55/0/5 | – |
| Zufall 0,75, Aufgabe ab +10 | 3/5/52 | 60/0/0 | 59/0/1 | – |

Siege durch Aufgabe bei heutiger Einstellung: gierig 48 von 50, vorsichtig 51 von 53, umsichtig 55 von 56. Median der Partielänge 16–20 Züge, ohne Aufgabe-Regel 52–84. Remisgründe ohne Aufgabe-Regel (gierig): 22 × 100-Züge-Ende, 7 × zu wenig Material, 2 × Patt.

**Remis-Quiz** (`node remisquiz-pruefen.js <Prüfkopie>`, Log `out-remisquiz.txt`): König und zwei Läufer gegen König: 0 von 1000 Stellungen gleichfarbig. `gameStatus` gegen erwartete Antwort: „weiter“ 0 von 1800 remis, „material“ 1800 von 1800 remis. `Einkasten.pattQuiz('patt')`: 300 von 300 mit Schwarz am Zug, alle 300 wirklich patt.

**Tests des Repos** (lesend ausgeführt): `node tests/test-k10.js` 11 OK, 0 FEHL · `node tests/test-fischmarkt.js` 7 OK, 0 FEHL · `node tests/test-taktik.js` 17 OK, 0 FEHL (18 s), darunter „dauerschach: 12 von 12 Aufgaben nachgerechnet“.

## 6. Gut – erhalten

- K6: Aufbau Preise → Rechnen → Tausch → genau passend einkaufen → Markttag ist schlüssig; das Einkaufsspiel selbst lobt auch der Lehrer. Die Baron-Armee kostet genau so viel wie die des Kindes und kann im ersten Zug nichts schlagen (`fischmarkt.js`, `baronAufstellung`).
- K6-Prüfung mit Nachtraining je Aufgabenart (`fischmarkt.js:185`).
- K9: „Finde alle Schachgebote“ und die beiden Schwarz-am-Zug-Stationen; sie üben genau die Perspektive, die der DSB-Bogen verlangt.
- K9: König und Läufer gegen König und Läufer wird nur bei gleicher Feldfarbe als Remis gezeigt (`remis-stationen.js:21`); im Prüflauf stimmten alle 3600 erzeugten Material-Stellungen mit `gameStatus` überein.
- K9: Sechs Vorratsstellungen sind echte Dauerschachs mit kleinem Kreislauf (Nr. 2, 4, 5: drei bis vier Stellungen). Sie eignen sich als Kern eines neuen Vorrats.
- K10: Eröffnungsregeln, Schäfermatt, Damen- und Turmmatt vor der Partie; der Zufallsanteil des Barons ist eine einfache, wirksame Stellschraube.
- Probe-Diplom: Ergebnistabelle je Aufgabe und Lehrkraft-Zeile; illegale Züge zählen nicht als Fehler; keine Behauptung, das echte Diplom sei bestanden.
- Technik: Fischkonto steckt in zwei Funktionen und einem Feld des Spielstands und ist deshalb leicht zu entfernen.

## 7. Offene Fragen an den Lehrer

1. Gleichfarbige Läufer (Bild 36): Soll das Spiel sie verhindern, nur darauf hinweisen, oder stört die Stückzahlgrenze (höchstens zwei Läufer, eine Dame)?
2. Markttage: Budget 18 für den ersten Tag – und müssen Markttage weiterhin gewonnen werden, bevor die Prüfung öffnet?
3. „Großer Einkauf“ (30 Fische): als feste dritte Markt-Station übernehmen? Drehscheibe nur als Zufallswahl ohne Einsatz?
4. Dauerschach: Genügen zwei bis drei handverlesene Pendel-Stellungen, und soll das Kind das Remis nach der dritten Wiederholung selbst „verlangen“ (Knopf)?
5. Partie: Darf der Baron aufgeben? Zählt eine verlorene oder remis gespielte Partie als Abschluss (Masterkonzept: ja)?
6. Echte Prüfung: Wird in der Klasse der schriftliche Bogen „Zug um Zug“ (B02) verwendet oder die Fassung „Fritz & Fertig“? Davon hängt die Form der Generalprobe ab.
7. Bestehensgrenze der Probe: 6 von 8 behalten oder an „etwa zwei Drittel“ angleichen?

## 8. Ausgeführt und abgerufen

Ausgeführt (nur lesend auf der Prüfkopie, `git status` danach leer): `pool-zeigen.js`; `dauerschach-1-fixpunkt.js` (nur Stellung 1 fertig); `dauerschach-2-strategie.js` (alle 12 Vorratsstellungen und die Beispielstellung aus k9-regeln); `dauerschach-matt-test.js` (jsdom); `remisquiz-pruefen.js`; `markt-sim.js` (vollständig); `k10-partie-sim.js` (12 Einstellungen je 60 Partien); die Repo-Tests `test-k10.js`, `test-fischmarkt.js`, `test-taktik.js`. Abgerufen: DSB-Seite und Bogen B02 (Abschnitt 4); dabei wurden keine Projekt- oder Personendaten gesendet. Eine eigene Vermutung (B-08) hat der Prüflauf widerlegt; sie steht deshalb als „kein Befund“ in der Tabelle.

## 9. Nicht geprüft

- Keine Schach-Engine verfügbar (kein Stockfish installiert, nichts nachinstalliert); alle schachlichen Aussagen stammen aus eigener Suche mit `js/chess.js`. Ob Schwarz in den fünf widerlegten Dauerschach-Stellungen wirklich gewinnt, ist damit nicht bewiesen.
- Dauerschach: Stellung 11 und die Beispielstellung aus k9-regeln blieben offen (Rechengrenze).
- Bis auf den einen jsdom-Lauf zum Mattzug kein Durchlauf im Browser: Aussagen zu Oberfläche, Meldungen, Kaufgrenzen, Umwandlung, Speichern und zum Ablauf des Probe-Diploms sind Codelektüre.
- Wertungsregeln von `TYPES.special`, `TYPES.taktik` und `TYPES.boxmate` nicht im Einzelnen nachvollzogen.
- Vorräte `matt1`, `matt2`, Gabel usw. nicht mit eigener Suche nachgerechnet; der Repo-Test meldet sie als stimmig (K7/K8 liegen beim Hauptprüfer).
- K6: Die Werte der Simulation hängen an den Modellkäufen („zufällig“, „große Figuren zuerst“); echte Kaufstrategien von Kindern wurden nicht untersucht.
- DSB: Punkteschema, Lösungen und die Fassung „Fritz & Fertig“ nicht gesichtet; das PDF nur als Text gelesen.
- Echte Kinder: Alle Quoten stammen von Modellspielern.
