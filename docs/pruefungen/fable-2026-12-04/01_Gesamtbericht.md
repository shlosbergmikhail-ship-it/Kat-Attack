# Kat-Attack – Unabhängige Prüfung: Gesamtbericht

Stand: 5. Dezember 2026 · geprüft: Branch `main`, Commit 5dd7957 (bytegleich mit der Live-Fassung) · Pilot: lokaler Zweig `review/fable-didaktik-pilot`, nicht veröffentlicht

Maßstab ist der Leitsatz des Auftrags: „Kat-Attack ist zuerst ein guter Schachkurs und dann ein gutes Abenteuer.“

**Lesehilfe.** Befundnummern wie A-01 oder H-17 verweisen auf die [Befundmatrix](02_Befundmatrix.md); dort stehen Beleg, Soll, Aufwand und Abnahmetest. A = Kapitel 1–4, H = Kapitel 5, 7, 8 und Aufgabenvorräte, B = Kapitel 6, 9, 10 und Bauerndiplom, C = Geschichte, D = Technik. „Beobachtung“ heißt: gemessen oder im Code gelesen, mit Beleg. „Schlussfolgerung“ ist meine Bewertung. Offene Fragen stehen in Abschnitt 9. Seitenangaben „S. n“ und „Bild n“ meinen Ihr Dokument „Gedanken zu Schachdidaktik“. Protokolle stehen im Ordner `testprotokolle`.

## Inhalt

0. Auf einen Blick
1. Was geprüft, ausgeführt und geändert wurde – und was nicht
2. Gesamturteil und die fünf größten Risiken
3. Bestandsaufnahme
4. Kapitel 1 bis 8: Urteil, Ihre Anmerkungen einzeln, Empfehlung
5. Prüfliste für den Rest: Kapitel 9, Kapitel 10, Probe-Bauerndiplom
6. Geschichte und Dramaturgie
7. Technik in Kürze
8. Der Pilot in Kürze
9. Entscheidungen, die bei Ihnen liegen
10. Empfohlene Reihenfolge der nächsten Schritte
11. Dateien der Übergabe

## 0. Auf einen Blick

**Urteil.** Das Fundament trägt. Der Regelkern rechnet richtig, alle vorhandenen Tests sind grün, die Folge der zehn Kapitel ist fachlich schlüssig, und mehrere Bausteine sind ausgesprochen gut: der Abbau der Hilfen in Kapitel 1, die Prüfungen mit „erster Versuch zählt“ und Nachtraining, die Taktikaufgaben, in denen der Baron antwortet und das Kind den Gewinn selbst holt.

Die Hauptschwäche ist kein einzelnes zu schweres Rätsel, sondern ein Muster: **An mehreren Stellen behauptet das Spiel etwas, das auf dem Brett nicht stimmt, oder es bescheinigt ein Können, das es nicht geprüft hat.** Die Ursache ist fast immer dieselbe. Aufgaben werden per Programm erzeugt und danach mit denselben Kriterien getestet, mit denen sie erzeugt wurden. So bleibt ein Denkfehler im Erzeuger unsichtbar, und die Tests sind trotzdem grün.

Ihre Durchsicht hat dieses Muster an den richtigen Stellen getroffen. Ich habe alle Anmerkungen bis zum Thema Spieß einzeln geprüft und in 54 Tabellenzeilen beantwortet. In 38 stimme ich in Beobachtung und Richtung zu oder kann ein Lob bestätigen; in 15 empfehle ich eine andere oder kleinere Abhilfe, einmal habe ich eine Rückfrage (Abschnitt 4, jeweils begründet).

**Zahlen.** 139 Befunde: 4 Blocker (P0), 25 vor dem nächsten Einsatz mit Kindern (P1), 48 wichtig (P2), 31 mittel (P3), 28 Feinschliff (P4), 3 Ideen (P5). 12 Zeilen sind im Pilot bereits umgesetzt.

**Im Pilot schon erledigt** (lokaler Zweig, alle Tests grün, nichts veröffentlicht):

- Mattturm: erst Schach und Matt zeigen, dann üben; Patt und Unterverwandlung später; Pflichtaufgaben und Prüfung ohne Stoff aus späteren Kapiteln. Alle 26 Stationskennungen sind unverändert.
- Gabel-Einstieg in Kapitel 7: Jede verlangte Gabel gewinnt jetzt wirklich Material (vorher 47,8 % bzw. 60,8 % ohne Gewinn, jetzt 0 von 3000).
- Dauerschach-Station in Kapitel 9: Ein Mattzug lässt das Spiel nicht mehr einfrieren.
- Kapitel 1: „Welcher Buchstabe steht für den Springer?“

**Die vier Blocker (P0):**

- B-01: Fünf der zwölf Dauerschach-Stellungen sind kein Dauerschach.
- B-03: Die Station lehrt „fünf Schachs hintereinander sind Remis“. Diese Regel gibt es nicht.
- B-05: Hänger bei einem Mattzug in derselben Station. Im Pilot behoben.
- C-21: Der Höhepunkt der neuen Geschichte braucht Miras alte Partie; es gibt davon weder Zugfolge noch Stellung. Ein nachgerechneter Kandidat steht in Abschnitt 6.4.

**Vor dem nächsten Einsatz mit Kindern** (Auswahl aus P1, Reihenfolge in Abschnitt 10):

- Spieß-Einstieg in Kapitel 8: In 3000 von 3000 erzeugten Stellungen gewinnt der Spieß nichts (H-17).
- Prüfung von Kapitel 1: mit „nur das Tier antippen“ in 200 von 200 Fällen bestanden (A-01).
- Remis-Quiz und Prüfung von Kapitel 9: Das Zugrecht verrät die Antwort (B-09).
- Lernweg hängt an Siegen: Kapitel 6 (B-13) und Kapitel 10 (B-18, B-19).
- Fünf Sätze des Barons verspotten das Kind unmittelbar vor einer Prüfung (C-08).
- Speicherstand: Speichern scheitert stumm, ein Profil je Browser (D-01 bis D-03).
- Die Rechte an den Buchaufgaben und an den Figurenbildern muss die Schule klären (D-31).

**Ihre wichtigsten Entscheidungen** (alle in Abschnitt 9):

1. Übernehmen Sie den Pilot ganz, in Teilen oder gar nicht?
2. Gilt der Kanon des Masterkonzepts verbindlich, auch wenn dafür knapp die Hälfte der Sprechblasen neu geschrieben wird? Mindestfassung oder volle Kapiteldramaturgie?
3. Miras alte Partie: genügt eine Schlussstellung mit einem Satz, oder soll eine ganze Partie nachspielbar sein?
4. Müssen Markttage und die Partie gegen den Baron gewonnen werden, bevor es weitergeht?
5. Welcher Prüfungsbogen wird in der Klasse benutzt? Davon hängt die Form der Generalprobe ab.

## 1. Was geprüft, ausgeführt und geändert wurde – und was nicht

### 1.1 Gegenstand

- Repository `shlosbergmikhail-ship-it/Kat-Attack`, Branch `main`, Commit 5dd7957 vom 3. Dezember 2026.
- Live-Fassung: Alle 39 vom Spiel ausgelieferten Dateien wurden am 4. Dezember 2026 (21:23 UTC) per HTTPS abgerufen und mit dem Commit verglichen (SHA-256). Alle 39 sind gleich; es gibt keinen ungesicherten Zwischenstand (Protokoll 12).
- Anhang: Auftrag, Masterkonzept 8.0, Ihr Dokument mit 47 Bildern, die früheren Prüfberichte im Ordner `docs/pruefungen` des Repositorys.
- Der Code des Lehrerzugangs steht in keinem Dokument und in keinem Skript dieser Übergabe. Ein Skript der Teilprüfung C hatte ihn fest eingetragen; das habe ich vor der Übergabe ersetzt (das Skript liest ihn jetzt zur Laufzeit aus dem Quelltext) und den Lauf wiederholt: 54 OK, 0 FEHL wie zuvor. Alle Übergabeordner sind danach maschinell auf den Code durchsucht, ohne Treffer.

### 1.2 Ausgeführte Läufe

Rechner: Windows 11, Node 22.17.1. Die Spalte Ergebnis nennt, was das Protokoll zeigt.

| Nr. | Lauf | Befehl bzw. Skript | Ergebnis |
|---|---|---|---|
| 01 | Testkette auf main | `npm test` | 8 node-Tests bestanden, 176 OK-Zeilen, 0 FEHL |
| 02 | Abhängigkeit für die Browser-Tests | `npm install` (jsdom, in `package.json` vorgesehen; nur im lokalen Klon) | ohne Fehler |
| 03 | Browser-Tests auf main | `npm run test:browser` | Rauchtest 244 OK, Durchspiel 59 OK, 0 FEHL; 388 s |
| 04 | früherer Fundtest mit Browser-Nachbau | `node tests/test-fable-funde.js` | 15 OK, 0 FEHL |
| 05 | Gegnerstärke | `npm run test:computer` | Bericht ohne Zusicherungen; Stufe 1 gegen das Modellkind „gierig“: 0 Siege, 9 Remis, 21 Niederlagen von 30 |
| 06 | Mattaufgaben Kapitel 5 | `pruefe-k5-pools.js` | 131 von 131 fachlich richtig; Voraussetzungen je Aufgabe; 20 000 simulierte Prüfungen |
| 07 | Stellungen aus Ihren 47 Bildern | `pruefe-screenshots.js` | alle 47 nachgerechnet; 12 in festen Vorräten wiedergefunden, 35 erzeugt oder fest im Stationstext |
| 08 | Gabel-Einstieg Kapitel 7 (main) | `pruefe-k7-gabelfeld.js`, je 3000 Stellungen, Startwert 20261204 | ohne Gewinn: 47,8 % (Springer), 60,8 % (Dame) |
| 09 | Feste Taktikaufgaben | `pruefe-taktik-pools.js` | Auffälligkeiten je Vorrat (H-12 bis H-14) |
| 10 | Testkette auf dem Pilot | `npm test` | Exitcode 0; 8 node-Tests, 290 OK-Zeilen, 0 FEHL |
| 11 | Browser-Tests auf dem Pilot | `npm run test:browser` | Exitcode 0; Rauchtest 244 OK, Durchspiel 72 OK |
| 12 | Live gegen Repository | Abruf und SHA-256 | 39 von 39 Dateien gleich |
| 13 | Spieß- und Fesselungs-Einstieg Kapitel 8 | `pruefe-k8-linienfeld.js`, je 3000 | Spieß: 3000 von 3000 ohne Gewinn; Fesselung: Merksatz in 479 von 3000 falsch |
| 14 | Gegenprobe zum neuen Gabel-Erzeuger | `pruefe-k7-gabelfeld-pilot.js`, je 3000 | 0 von 3000 ohne Gewinn |
| 15, 15b | Dauerschach-Vorrat Kapitel 9 | `pruefe-dauerschach.js`, 75 s bzw. 420 s je Stellung | Nr. 1, 6 und 10 widerlegt (höchstens 9, 11, 10 Schachs erzwingbar); die übrigen hielten bis zur Rechengrenze |
| 16 | Schach und Schlagzüge in den Taktikvorräten | `pruefe-pool-schlagzuege.js` | 139 von 140 Gabel-Lösungen geben Schach (H-15); 6 Abzug-Lösungen schlagen nur eine hängende Figur (H-14) |
| 17 | Kandidat für Miras Stellung | `pruefe-kandidat.js`, `pruefe-kandidat-station.js` | ewiges Schach bewiesen (3 Stellungen), kein Matt nur mit Schachs in 10 Zügen |
| 18, 19 | Abschlusslauf auf dem festgeschriebenen Pilot-Stand | `npm test`, `npm run test:browser` | beide Exitcode 0; 290 OK; Rauchtest 244 OK, Durchspiel 72 OK |
| 20 | Merksatz zur Fesselung | `pruefe-fesselung-zieht.js` | in 5 von 55 Aufgaben kann die gefesselte Figur ziehen (H-20) |
| 21 | Gegenprobe: die sechs „bewiesenen“ Dauerschach-Stellungen | `pruefe-kandidat.js` je Stellung | alle sechs als ewiges Schach bewiesen; Stellung 1 zum Vergleich nicht |

Dazu kommen die Läufe der vier Teilprüfungen; sie stehen mit Befehl, Stichprobe und Startwert in den Teilberichten (`rohbefunde`), ihre Skripte und Protokolle im Ordner `werkzeug/agent-a` bis `agent-d`.

Von Hand angesehen: die Startseite der Live-Fassung im eingebauten Browser; im Pilot über einen lokalen Server die Kapitelübersicht von Kapitel 5, die Vorführungen und ersten Aufgaben der umgebauten Stationen (Liste in [03_Pilot.md](03_Pilot.md), Abschnitt 5). Die inhaltliche Prüfung lief am bytegleichen lokalen Stand.

### 1.3 Arbeitsweise

Die Prüfung lief in fünf Strängen. Vier Teilprüfungen (A bis D) haben eigenständige Prüfinstanzen übernommen, die nur lesend auf einer unveränderten Kopie des Hauptstands arbeiteten. Kapitel 5, 7, 8 und die Aufgabenvorräte habe ich selbst geprüft (Zeilen H). Die folgenschwersten Befunde der Teilberichte habe ich selbst nachvollzogen, zum Teil mit einer zweiten, anders gebauten Rechnung. Die Matrix vermerkt in der Spalte Status bei jeder Zeile, ob das geschehen ist. Wo nicht, ist der Befund eine Aussage des Teilberichts mit dessen Beleg.

### 1.4 Geändert

Nur im lokalen Klon `D:\TempSchach2\Kat-Attack` auf dem Zweig `review/fable-didaktik-pilot`. Nichts wurde gepusht, gemergt oder veröffentlicht; die Hauptversion und die Live-Fassung sind unberührt. Es wurden keine Zugangsdaten verlangt, benutzt oder geändert. Installiert wurde nur jsdom im lokalen Klon (Lauf 02).

### 1.5 Nicht geprüft

- **Kein Kind hat mitgespielt.** Alle Aussagen zur Schwierigkeit stammen aus Messung, Codelektüre oder einfachen Modellspielern („zieht zufällig“, „schlägt, was geht“). Modellspieler sind keine Kinder.
- **Kein Tablet, kein Schul-PC.** Die Vorlesestimme wurde nicht gehört, Farben und Kontraste sind nur gerechnet, Rechenzeiten nur auf dem Prüfrechner gemessen.
- **Keine Schach-Engine.** Alle schachlichen Aussagen stammen aus eigenen Suchen mit den Regeln des Spiels. Materialfragen sind 4 bis 6 Halbzüge tief gerechnet, ohne Stellungsbewertung. Wo ein Ergebnis ein Beweis ist (Matt in 1, die Dauerschach-Widerlegungen, der Kandidat in 6.4), steht es dabei. Zweifelsfälle bitte am Brett ansehen.
- Die Teilberichte sind nur in den vermerkten Punkten nachvollzogen. Viele Stationen von Kapitel 2 und 4 sind gelesen, nicht gespielt; die Aufgabenvorräte von Kapitel 2 sind nicht nachgerechnet (Teilbericht A, Abschnitt 8).
- Rechte an Aufgaben und Bildern sind nicht bewertet.
- Vom Deutschen Schachbund wurden die Diplom-Seite und der Bogen B02 gelesen; Lösungen, Punkteschema und die Fassung „Fritz & Fertig“ lagen nicht vor.
- Zwei eigene Läufe sind fehlgeschlagen bzw. verworfen (ein Syntaxfehler in meinem Testabschnitt, eine falsche erste Dauerschach-Gegenprobe). Beides steht in [03_Pilot.md](03_Pilot.md), Abschnitt 5; kein Ergebnis daraus ist verwendet.

## 2. Gesamturteil und die fünf größten Risiken

### 2.1 Was trägt

- **Regelkern.** Die Zugerzeugung stimmt für fünf Referenzstellungen bis Tiefe 4 bzw. 5 in jeder Zahl, dazu 141 gezielte Regelprüfungen ohne Abweichung (Teilbericht D, Abschnitt 4).
- **Stabilität.** In den Läufen der Teilprüfung A (rund 6000 Aufgaben im Browser-Nachbau) trat kein Skriptfehler auf; die Erzeuger liefern eindeutige Aufgaben (zum Beispiel 22 000 Aufgaben „Wer fängt den Fisch?“, keine mehrdeutig).
- **Lernweg im Großen.** Gangarten → Schlagen und Schützen → kleine Partien → König, Schach, Sonderzüge → Matt → Werte → Gabel → Linienmotive → Remis und Rettung → Partie. Diese Folge würde ich als Trainer nicht umstellen.
- **Gute Bausteine,** die jeden Umbau überleben sollten: Abbau der Hilfen (Punkte sofort, dann erst nach einem Fehler, dann gar nicht), Vorführung je Figur, Prüfungen mit Nachtraining je Fehlerart, die vollständig berechnete Königsduell-Tabelle, die Taktikaufgaben mit Antwortzug, die Lupe mit Zeichen statt nur Farbe. Die vollständige Liste steht am Ende der Matrix („Gut – erhalten“, 44 Punkte).
- **Aufgabenqualität im Kern.** Alle 131 Matt-in-1-Aufgaben des Mattturms sind fachlich richtig. Falsch war dort die Einordnung, nicht die Aufgabe.
- **Sparsamkeit.** Keine Fremdadressen, keine Cookies, kleiner Speicherstand.

### 2.2 Die Kernschwäche: Aussage und Brett passen nicht zusammen

| Station | Was das Spiel sagt oder bescheinigt | Was die Rechnung zeigt | Befund | Stand |
|---|---|---|---|---|
| k7-gabelfeld1, k7-gabelfeld2 | „Schwarz kann nur eine Figur retten.“ | in 47,8 % bzw. 60,8 % von je 3000 Stellungen gewinnt die Gabel nichts | H-11 | im Pilot behoben (0 von 3000) |
| k8-spiessfeld | „Die wertvolle muss weg, dann schlägst du die dahinter.“ | in 3000 von 3000 Stellungen gewinnt der Spieß nichts | H-17 | offen |
| k8-fesselfeld | „Die vordere darf nicht weg, sonst geht die hintere verloren.“ | in 479 von 3000 Stellungen (16,0 %) falsch | H-18 | offen |
| k8-fessel | „Ist eine Figur an den König gefesselt, darf sie gar nicht ziehen.“ | als Regel falsch; in 5 von 55 Aufgaben zieht die gefesselte Figur | H-20 | offen |
| k9-dauerschach | „Fünf Schachs hintereinander … Remis!“ und zwölf „Dauerschach“-Stellungen | keine Schachregel; 5 von 12 Stellungen sind kein Dauerschach | B-01, B-03 | offen |
| k9-remis, k9-boss | Quiz „Patt, zu wenig Material oder geht es weiter?“ | 300 von 300 Patt-Aufgaben haben Schwarz am Zug, alle anderen Weiß | B-09 | offen |
| k1-boss | „Kapitel 1 geschafft!“ | 200 von 200 Prüfungen mit „nur das Tier antippen“ bestanden | A-01 | offen |
| k5-boss (main) | Prüfung „Matt in 1“ | 74,9 % der Prüfungen enthalten nicht gelehrten Stoff | H-06 | im Pilot behoben |
| Taktikaufgaben K7–K10 | „Das gewinnt nichts.“ bei jedem anderen Zug | in 32 von 285 Aufgaben gewinnt laut Suche (Tiefe 4) auch ein anderer Zug | D-15 | offen |

**Schlussfolgerung.** Das Gegenmittel ist kein Umbau, sondern eine Arbeitsregel: Jeder Erzeuger bekommt einen Test, der mit einer unabhängigen Rechnung prüft, was die Station dem Kind sagt. Der Pilot zeigt das Muster an zwei Stellen (`tests/test-k7-gabelfeld.js` mit eigener Vollsuche, `tests/test-k5-didaktik.js` mit Voraussetzungsprüfung). Für Kapitel 8 und 9 liegen die Messskripte schon bereit (`tools/pruefung/`); sie müssen nur zu Tests werden.

### 2.3 Die fünf größten Risiken

**1. Falsche Lehraussagen aus ungeprüft erzeugten Aufgaben.**
Beleg: Tabelle in 2.2 (H-11, H-17, H-18, H-20, B-01, B-03) und die festen Vorräte (H-12 bis H-16). Folge: Das Kind lernt „Doppelangriff gewinnt immer“ und „fünf Schachs sind Remis“ und nimmt beides in echte Partien mit. Gerade aufmerksame Kinder merken, dass der Turm einfach wegzieht, und verlieren das Vertrauen in die Rückmeldung. Gegenmittel: Erzeuger mit Gewinnprüfung und unabhängigem Test (Muster im Pilot), Vorrat in Kapitel 9 auf bewiesene Stellungen kürzen, Regeltext berichtigen.

**2. Prüfungen und Sterne belegen das Können nicht.**
Beleg: A-01 (Prüfung Kapitel 1), A-02 (blindes Durchprobieren gibt 3 Sterne, 100 von 100), A-03 (richtige Zahl in 99,6 % an derselben Stelle), B-09 (Zugrecht verrät die Antwort), B-10 (Prüfung Kapitel 9 deckt das halbe Kapitel), D-07 (sechs Durchgänge in sechs Minuten gelten als Langzeitbehalten), D-06 (der Lehrerzugang ist eine Kindersicherung, kein Schutz). Folge: Orden und Kann-Sätze sagen Ihnen und den Kindern etwas zu, das nicht geprüft wurde; Lücken aus Kapitel 1 tauchen in Kapitel 4 und 5 als „zu schwer“ wieder auf. Gegenmittel: je Prüfung ein Test mit einem „Bot ohne Regelkenntnis“, der durchfallen muss.

**3. Der Lernweg hängt an Siegen und an der letzten Station.**
Beleg: Die Rechenprüfung von Kapitel 6 öffnet erst nach zwei gewonnenen Markttagen (B-13; im zweiten Markttag gewinnt das planlose Modellkind 1 von 200 Partien). Taktikprüfung und Probe-Diplom in Kapitel 10 öffnen erst nach einer gewonnenen Partie (B-18, B-19, D-05; planloses Modellkind 0 Siege von 60). Jede Station hinter einer Kapitelprüfung sperrt das ganze Folgekapitel samt schon gelöster Stationen (D-04). Folge: Die schwächsten Kinder bleiben genau dort stecken, wo der Kurs sie am meisten braucht, und der geplante Umbau von Kapitel 10 würde ohne Vorarbeit Kinder aussperren. Gegenmittel: gespielte Partie schließt ab, Sieg gibt mehr Sterne; Freischaltung an die Prüfungsstation binden statt an die letzte Station.

**4. Fortschritt kann im Schulbetrieb verloren gehen oder sich mischen.**
Beleg: ein Speicherschlüssel ohne Versionsfeld (D-01), Speichern scheitert stumm bei gesperrtem Speicher (D-02), ein Profil je Browser und ein Löschknopf, den jedes Kind erreicht (D-03). Folge: Ein Kind spielt eine Stunde, der Fortschritt ist weg, und niemand merkt es; an geteilten Geräten überschreiben sich Kinder. Gegenmittel: Schreibprobe beim Start mit sichtbarem Hinweis, Löschen in den Lehrerbereich, für die Erprobung die Regel „ein Gerät oder Browserprofil je Kind“, vor jedem Umbau des Datenmodells eine Versionsnummer.

**5. Die Geschichte widerspricht dem Masterkonzept, und ihr Höhepunkt hängt an einer Partie, die es nicht gibt.**
Beleg: Der Baron ist in 9 von 10 Ankunftsszenen Saboteur und verliert in 10 von 10 Abschlussszenen (C-06, C-07); die Bonusstation „Das Finale in der Oper“ lässt Mira ein Finale gegen den Baron gewinnen (C-01); für Krümel, Orden und das eigene Kätzchen gibt es im Code keinen Treffer; von Miras alter Partie existiert nichts (C-21). Nach dem Kanon-Umbau wären 39 von 81 Sprechblasen und 39 von 81 Bildmotiven inhaltlich betroffen. Folge: Jede Grafik, die jetzt entsteht, und jeder Text, der auf die alte Partie verweist, müsste später neu gemacht werden. Gegenmittel: erst die sechs kleinen Textpakete ohne Entscheidung, dann die Stellung freigeben, dann Neutext in einem Durchgang, Grafik zuletzt (Abschnitt 6).

**Außerhalb der Rangfolge, aber vor jeder breiteren Veröffentlichung zu klären:** 131 Buchaufgaben mit der Quellenangabe „Iwaschtschenko“ werden ausgeliefert, `daten/kern.json` enthält weitere Buchaufgaben, die Figurenbilder stehen unter einer Lizenz mit Pflichten, und eine Lizenzdatei fehlt (D-31). Das ist keine rechtliche Bewertung, nur der Hinweis, dass die Schule das schriftlich klären sollte.

## 3. Bestandsaufnahme

### 3.1 Stand und Aufbau

Beobachtung: Statische Seite ohne Build. `index.html` lädt `style.css` und 36 Skriptdateien in fester Reihenfolge; der Fortschritt liegt im Browser unter einem einzigen Schlüssel. 147 Stationen, davon 112 Pflicht, 35 Bonus, 10 Prüfungen.

| Kap. | Ort | Stationen (Pflicht/Bonus) | Stoff | Was die Prüfung prüft |
|---|---|---|---|---|
| 1 | Katzendorf | 27 (20/7) | Brett, Gangarten, Grundstellung, Figurenbuchstaben | sechs Aufgaben zur Gangart |
| 2 | Mäusehafen | 19 (16/3) | Schlagen, bedroht und beschützt, Werte, sicherer Tausch, Züge lesen und schreiben | 3× sicher schlagen, 3× in Sicherheit bringen |
| 3 | Katzenarena | 12 (7/5) | kleine Partien ohne König | ein Sieg gegen den Baron |
| 4 | Königshof | 21 (19/2) | König, Schach, drei Auswege, Rochade, en passant, Königsduell | 3× sicheres Schach, je 1× wegziehen, dazwischenziehen, schlagen |
| 5 | Mattturm | 26 (13/13) | Matt, Patt, Mattbilder, Matt in 1, Unterverwandlung | sechs Matt-in-1-Aufgaben |
| 6 | Fischmarkt | 9 (8/1) | Figurenwerte, Rechnen, Tausch, Einkauf, Markttage | Rechenaufgaben zum Material |
| 7 | Zirkuswiese | 9 (8/1) | Gabel | sechs Gabel-Aufgaben |
| 8 | Sternwarte | 9 (8/1) | Spieß, Fesselung, Abzug, Matt in 2 | sechs Aufgaben aus allen vier Themen |
| 9 | Nebelwald | 7 (7/0) | Remis, Dauerschach, Schwarz am Zug, alle Schachgebote | Remis-Quiz |
| 10 | Katzenturnier | 8 (6/2) | Eröffnungsregeln, Schäfermatt, Damen- und Turmmatt, ganze Partie | „Das Finale“: sechs Taktikaufgaben; Probe-Diplom als Bonus |

### 3.2 Wie der Lernweg gesteuert wird

- **Freischaltung** (`js/app.js:53–57`, `:262`): Eine Station ist offen, wenn sie die erste des Kapitels ist, selbst Sterne hat oder die nächste davorstehende Pflichtstation Sterne hat. Bonusstationen sperren nichts. Das nächste Kapitel öffnet, wenn die **letzte** Station des Vorkapitels Sterne hat, nicht die Prüfung (D-04).
- **Sterne:** je Stationstyp eine von neun Regeln (Tabelle im Teilbericht D, Abschnitt 2). Prüfungen: alles richtig 3 Sterne, ein Fehler 2, sonst 0 und bis zu drei Stationen Nachtraining. Partien geben Sterne nur bei Sieg.
- **Wiederholung:** „Miras Training“ bietet fällige Kurzfassungen an. Die Stufe steigt bei jedem Ergebnis ab 2 Sternen, ohne Rücksicht auf den zeitlichen Abstand (D-07). Zwölf Pflichtstationen werden nie wiederholt, darunter alle kleinen Partien aus Kapitel 3 und die beiden Grundmatts (D-08).
- **Geschichte:** drei Auslöser je Kapitel (Ankunft, vor der Prüfung, Abschluss), 30 Szenen, überspringbar, nie mitten in einer Aufgabenserie. „Geschichte ansehen“ prüft wie die Freischaltung die letzte Station statt der Prüfung (C-04, D-10).

### 3.3 Woher die Aufgaben kommen

| Quelle | Wo | Umfang | Prüfstand |
|---|---|---|---|
| Zur Laufzeit erzeugt | fast alles in Kapitel 1–4, Mattbilder und Quiz in Kapitel 5, Rechnen in Kapitel 6, Einstiege in Kapitel 7 und 8, Remis-Quiz in Kapitel 9 | unbegrenzt | Kapitel 1–4 von Teilprüfung A stichprobenweise gemessen; Kapitel 5, 7, 8 von mir (H-02, H-11, H-17, H-18) |
| Vorab erzeugte feste Vorräte | Kapitel 2 (`js/k2-pools.js`, 158 Aufgaben), Taktik (`js/taktik-pools.js`, 387 Aufgaben in 16 Vorräten) | fest | Taktik nachgerechnet (H-12 bis H-16, D-15, B-01); Kapitel 2 nicht |
| Buchaufgaben | Kapitel 5 (`js/k5-daten.js`, 131 Matt in 1) | fest | alle 131 nachgerechnet und richtig; Einordnung in H-05 bis H-07 |

Die Stellungen aus Ihren 47 Bildern habe ich abgetippt und nachgerechnet (Protokoll 07). Zwölf fand ich in den festen Vorräten wieder (neun Buchaufgaben aus Kapitel 5, drei Taktikaufgaben aus Kapitel 7); die übrigen stammen aus Erzeugern oder stehen fest im Stationstext. Ihre Beobachtungen zu den Bildern stimmen in allen nachgerechneten Fällen.

## 4. Kapitel 1 bis 8: Urteil, Ihre Anmerkungen einzeln, Empfehlung

In den Tabellen steht in der Spalte Urteil eines von vier Wörtern: **zustimmen** (Beobachtung und Richtung stimmen), **teilweise** (Beobachtung stimmt, ich empfehle eine andere oder kleinere Abhilfe), **Rückfrage** (ich brauche Ihre Lesart) und **bestätigt** (ein Lob oder eine Feststellung, die sich nachrechnen ließ).

### 4.1 Kapitel 1 – Katzendorf

**Urteil.** Der Aufbau ist das Beste am ganzen Spiel: je Figur eine Vorführung, dann Sammeln mit abnehmender Hilfe. Die Schwäche liegt in den Nachweisen. Die Prüfung besteht man ohne Regelkenntnis (A-01), „Wer fängt den Fisch?“ belohnt Durchprobieren mit 3 Sternen (A-02), und bei „Wie viele Felder?“ steht die richtige Zahl in 99,6 % der Aufgaben an derselben Stelle der Auswahl (A-03).

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Empfehlung |
|---|---|---|---|---|
| S. 1 | Pferdeäpfel braun, lieber rot | teilweise | A-11 | Gezeichnet ist ein Apfel, also passt Rot. Im Helligkeitskontrast gewinnt Rot aber nicht (beide etwa 2,3 : 1 gegen das dunkle Feld); den Kontrast trägt der dunkle Rand. Empfehlung: Apfelrot, Rand behalten oder breiter. |
| S. 1 | Springerzüge irgendwann ohne Punkte | zustimmen | A-12 | In den Pflichtstationen ist das schon so; in beiden Pferdeäpfel-Spielen leuchten die Sprünge immer. Punkte nur im ersten Spiel, danach erst nach einem Fehlversuch. |
| S. 1 („19“) | Bauer: beim ersten Zug „noch fit“, Burggraben | zustimmen | A-13 | Das Bild passt genau auf Runde 2 und 3 der Station, die heute ohne Worte auskommen. Vorsicht beim Wort „überspringen“: Der Bauer springt nicht über Figuren. Textvorschlag in der Matrix. |
| S. 1 („20“) | Bauer ist die einzige Figur, die anders schlägt, als sie geht | zustimmen | A-14 | Der Satz fehlt, und die Station besteht aus 13-mal „markierte Maus antippen“. Satz ergänzen, ab Aufgabe 3 ohne Markierung und mit einer Köder-Maus gerade vor dem Bauern. |
| S. 1 („21“) | Umwandlung nicht nur zur Dame; Hindernis überspringen | teilweise | A-15 | Sie baten um eine Begründung: Für „in Kapitel 1 nur Dame“ spricht ein Lernziel je Aufgabe; der eigentliche Grund für eine andere Figur (Patt, Matt) kommt erst in Kapitel 5. Ihre Idee liefert aber einen Grund, den Kapitel 1 schon kennt: Der Springer springt über Hindernisse. Empfehlung: eine fünfte Runde mit Auswahl, Runden 1–4 bleiben. |
| S. 1 („22“) | „Wer fängt den Fisch?“: zurück zur vorigen Stellung | zustimmen | A-16 | Neue Stellungen bei „Nochmal“ sind gewollt und gut zum Üben; zum Besprechen fehlt das Zurück. Knopf „Vorige“ ohne Wertung. |
| S. 1 („22“) | meistens ist es die Dame | zustimmen | A-17 | Gemessen: Dame 38,0 %, Bauer 2,7 % (20 000 Aufgaben). Erst die Lösungsfigur gleich oft festlegen, dann die Stellung würfeln. |
| S. 1 („22“) | Bauer soll den Fisch schräg schlagen | zustimmen | A-18 | Heute erreicht der Bauer den Fisch nur gerade (0 von 540 schräg). Steht ein Bauer auf dem Brett, sollte das Ziel eine Maus sein, wie in der Prüfung. |
| S. 1 („24“) | Felder zählen ermüdet; Felder anklicken lassen | teilweise | A-19 | Sie baten um eine Begründung: Zählen ist ein Aufgabentyp des Bauerndiploms (Aufgabe 1 des Bogens) und zwingt, jede Linie bis zum Rand zu verfolgen. Zahlen über 20 prüfen aber Rechnen statt Schach. Kompromiss: Runden 1–4 Felder antippen mit mitlaufendem Zähler, Runden 5–6 mit Zahl, höchstens 13 Felder. |
| S. 1–2 („25“) | Figurenbuchstaben mit Bild einer aufgeschriebenen Partie | zustimmen | A-20 | Erst sehen, wofür die Buchstaben gut sind. Kleiner Partiezettel im Startfenster. |
| S. 2, Bild 1 | (Grammatik im Bild: „für der Springer“) | zustimmen | A-07 | Im Pilot behoben; die Frage war in 180 von 180 Fällen falsch gebildet. |
| S. 2 („27“) | Prüfung: nur auf den Fisch klicken; vielleicht in 2 Zügen | teilweise | A-01 | Die Beobachtung stimmt genau (200 von 200 bestanden). „In 2 Zügen“ prüft aber Planen statt Gangart und bleibt bei Dame und Turm leicht. Besser: drei Fische, nur einer mit einem Zug erreichbar, die Köder auf den typischen Verwechslungsfeldern. |

**Empfohlene Reihenfolge.** (1) Prüfung mit Köder-Fischen (A-01, P1), dabei „Die Grundstellung“ mit einer Bestehensgrenze (A-29). (2) Erster Versuch zählt in „Wer fängt den Fisch?“ (A-02) und gemischte Antwortplätze beim Zählen (A-03). (3) Die beiden Bauerntexte und die Köder-Maus (A-13, A-14). (4) Der Rest nach Aufwand (A-08, A-11, A-12, A-16 bis A-20).

### 4.2 Kapitel 2 – Mäusehafen

**Urteil.** Stoff und Folge passen. Zwei Sprachfehler treffen fast jede Aufgabe und sind in Minuten behoben: „Der Bauer kann gerade niemand schlagen.“ (gemeint: den Bauern; in 31,9 % der Fälle wörtlich falsch, A-09) und „Würde Schwarz sie schlagen“ bei männlichen Figuren (473 von 480 Aufgaben, A-10). Die Aufgabenvorräte dieses Kapitels sind nicht nachgerechnet.

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Empfehlung |
|---|---|---|---|---|
| S. 2 | „Schlagen“ humorvoll erklären | zustimmen | A-21 | Erklärt wird der Begriff heute nur in der überspringbaren Geschichte. Ein Satz in die Stations-Einführung: „Keine Angst, beim Schach haut niemand! …“ |
| S. 2 | Orden für die Figur, die beschützt | zustimmen | A-22 | Der Beschützer wird heute 1,7 Sekunden lang mit einem Pfeil gezeigt. Zweiter Tipp je Aufgabe („Und wer beschützt?“), Pfeil bleibt stehen; in der zweiten Hälfte greift wirklich jemand an. |
| S. 2 | „Wer ist bedroht?“ nur eine Farbe | teilweise | A-23 | Für den Einstieg ja: Die Gewohnheit heißt „Was von mir ist bedroht?“. Beide Farben sind als spätere Stufe sinnvoll. Stufe 1 Weiß, Stufe 2 Schwarz, heutige Fassung als Bonus. |
| S. 2 („17“) | Züge vorlesen lassen, Stift-Animation | zustimmen | A-24 | Hören („Läufer zieht nach f4“) und Sehen (L, f, 4 entsteht) verankern die Schreibweise besser als die fertige Zeile. |

**Empfohlene Reihenfolge.** A-09 und A-10 sofort; A-22 als nächste inhaltliche Verbesserung; A-23 und A-24 danach.

### 4.3 Kapitel 3 – Katzenarena

**Urteil.** Die Stufung von Materialvorteil zu gleichem Material ist gut. Alle Aussagen zur Schwierigkeit sind hier Modellrechnung, kein Kindertest.

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Empfehlung |
|---|---|---|---|---|
| S. 3, Bild 2 | „Mit Turm“: Weiß mehr Figuren geben, damit die Kinder sicher gewinnen | teilweise | A-25 | Dem Ziel stimme ich zu. Das Mittel trug in der Rechnung nicht: Ein zweiter Turm oder sogar eine Dame hoben die Siegquote in keinem der drei Modelle messbar, weil in 80 % der Partien ein durchgelaufener Bauer entscheidet. Besser: Der Gegner wird schon nach der ersten Niederlage leichter (heute erst nach der dritten), und der Tipp nennt die Bauern. Mehr Figuren erst, wenn die Klasse etwas anderes zeigt. |

Offen bleibt die Frage, woran Ihre Kinder in dieser Station tatsächlich verlieren (Abschnitt 9, Frage A7). Nebenbefund: Keine der sechs Pflicht-Partien dieses Kapitels wird später wiederholt (D-08).

### 4.4 Kapitel 4 – Königshof

**Urteil.** Die Prüfung dieses Kapitels erfüllt ihr Soll. Dreimal wird aber geprüft, bevor gezeigt wurde: Schach (A-26), Zweck der Rochade und Bedingungen der Rochade (A-27). Das Königsduell ist die schwerste Denkaufgabe des Kapitels und steht als Pflicht vor dem Kapitelthema (A-30).

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Empfehlung |
|---|---|---|---|---|
| S. 3, Bild 3 | Königsduell: Rückwärtsgehen wird als Fehler dargestellt | teilweise | A-04, A-05, A-06 | Ein „rückwärts = Fehler“ gibt es im Code nicht: Gewertet wird nach einer vollständig berechneten Tabelle (3144 Stellungen, fehlerfrei), 90 % aller Rückwärtszüge sind erlaubt. In Ihrem Bild (`8/8/5k2/8/6K1/8/8/8`, Weiß am Zug) sind Kh4 und Kh3 erlaubt; Kg3 und Kf3 geben den erzwingbaren Gewinn auf, und dann startet die Aufgabe neu. Ihrem Anliegen stimme ich zu: Unglücklich sind die Texte. Der Neustart nennt den Grund nicht (Schwarz stellt sich genau gegenüber), das Wort Opposition fällt nie, „dauert einen Zug länger“ stimmt bei Rückwärtszügen nie, und in „Nutze den Fehler!“ führt derselbe Zug mal zum Neustart, mal zum Lob. Empfehlung: Texte nach Zugart, weiterspielen lassen und den Neustart anbieten statt erzwingen. |
| S. 4, Bild 4 | Schach einmal demonstrieren; der König muss sofort reagieren | zustimmen | A-26 | Die Station fragt in der ersten Aufgabe sofort Ja oder Nein (0 von 100 Öffnungen mit Einführung). Vorführung mit zwei festen Stellungen vor Aufgabe 1. |
| S. 4, Bild 5 | Rochade: Sinn erklären, einfachere Stellung | zustimmen | A-27 | Runde 1 und 2 spielen mit allen 32 Figuren; der Zweck steht erst nach dem Zug da, 1,8 Sekunden lang. Sparsame Stellung, Zwecksatz ins Startfenster, Merkkarte mit den Bedingungen vor der ersten Frage. |
| S. 4–5 | En passant: Französisch, „im Vorbeigehen“, Merkgeschichte | teilweise | A-28 | Die Übersetzung steht schon da; „Französisch“ und die Merkgeschichte fehlen. Bei „begrüßen (schlagen)“ wäre ich vorsichtig, das passt für Kinder nicht zusammen. Vorschlag: Der Bauer hält auf Reihe 5 Wache und schnappt den, der vorbeihuschen will, aber nur sofort. |

**Empfohlene Reihenfolge.** (1) Vorführung vor „Schach oder nicht?“ (A-26). (2) Rochade (A-27). (3) Königsduell: erst die Texte und den Zähler (A-04 bis A-06), dann entscheiden, ob es vor dem Schach-Block Pflicht bleibt (A-30).

### 4.5 Kapitel 5 – Mattturm

**Urteil.** Ihr Haupteinwand trifft zu. Auf dem Hauptstand lautet der Pflichtweg: Fluchtfelder → „Matt, Patt oder nur Schach?“ → „Vorsicht, Patt!“ → „Springer statt Dame!“ und erst danach die Mattbilder. Patt und Unterverwandlung werden abgefragt, bevor ein einziges Matt gezeigt oder gesetzt wurde. Dazu kommen 4 von 15 Pflichtaufgaben im Schachpfad 1 mit Stoff aus Kapitel 8 und eine Prüfung, die in drei Vierteln der Fälle solchen Stoff enthält. Die Aufgaben selbst sind gut: Alle 131 sind richtig. Der Pilot ordnet neu, ohne eine Aufgabe zu streichen.

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Stand |
|---|---|---|---|---|
| S. 5, Bild 6 | Einstieg: Opposition und schlagbarer Turm zugleich; lieber ein Turmschach, demonstrieren | zustimmen | H-02 | Ihr Bild (`8/7R/8/8/8/2K5/8/1Rk5`, Schwarz am Zug): Der einzige Zug ist, den Turm zu schlagen. Im Pilot: Vorführung mit drei Figuren, dann Aufgaben in drei Stufen; Fluchtfelder sind nur leere Felder. |
| S. 5–6, Bild 7 | erst einfaches Schach, dann Schach, bei dem sich der König wehren kann | zustimmen | H-02 | Der erste Teil ist im Pilot umgesetzt. Das Sich-Wehren (schlagen, dazwischenziehen) übt schon Kapitel 4 mit eigenen Stationen und in der Prüfung; in der Fluchtfeld-Station habe ich es deshalb weggelassen. |
| S. 6, Bild 8 | Patt zu schnell eingeführt, schon vor dem Matt | zustimmen | H-01 | Im Pilot steht das Quiz hinter den Mattbildern; die erste Frage ist immer ein Matt. |
| S. 6, Bild 9 | Matt ist nur eingezeichnet; früher demonstrieren | zustimmen | H-02 | Im Pilot drei Vorführungen vor der ersten Frage: Matt, nur Schach (Luftloch), Patt. |
| S. 6, Bild 10 | „Vorsicht, Patt!“ zu schnell | zustimmen | H-01 | Im Pilot hinter das Quiz verschoben. |
| S. 6 | Matt zuerst mit zwei Türmen oder auf der Grundreihe | zustimmen | H-01 | Neue Folge im Pilot: Grundreihenmatt → Treppenmatt → Todeskuss, je mit Vorführung. |
| S. 6–7, Bild 11 | „Springer statt Dame“ zu früh | zustimmen | H-01 | Im Pilot hinter dem Schachpfad 1, Titel „Nicht immer die Dame!“. Der Grund für die andere Figur ist das Patt, also muss das Patt vorher bekannt sein. |
| S. 7 | Patt/Matt-Aufgaben gehören in ein späteres Stadium | teilweise | H-01 | Später ja, aber noch in Kapitel 5: Das Patt wird beim Mattsetzen mit der Dame sofort gebraucht (Ihre Phase 2: „sonst Patt!“). Kapitel 9 greift es bei den Remis-Regeln wieder auf. |
| S. 7, Bild 12 und 13 | Grundreihenmatt: konstruierte Bauern, warum nicht die Rochadestellung | zustimmen | H-03 | Im Pilot steht der König hinter f7, g7, h7 wie nach der Rochade; je Mattbild 150 von 150 erzeugten Stellungen gültig und eindeutig. |
| S. 7 | Treppenmatt: Vorführung mit zwei Türmen, Aufgabe mit Dame und Turm | zustimmen | H-04 | Im Pilot Stufe 1 und 2 nur mit zwei Türmen, die Dame erst in Stufe 3. |
| S. 7 | „Kussmatt“ in „Todeskuss“ umbenennen; erst der Klassiker in einer Reihe | zustimmen | H-08 | Im Pilot umgesetzt; die Erklärung nennt den alten Namen einmal. Der Name ist Ihre Entscheidung, zurück ist eine Zeile. |
| S. 7–8, Bild 14 und 15 | Ersticktes Matt: zu komplex, natürlicher aufbauen | zustimmen | H-03 | Im Pilot Lehrbuch-Stellungen mit natürlicher Bauernstellung (Bonusstation). |
| S. 8–10, Bild 16–19 | Schachpfad 1 zu schwer; „die Kinder hatten noch kein Abzugsmatt“ | zustimmen | H-05 | Gemessen: 4 von 15 Pflichtaufgaben brauchen Abzug, Fesselung oder Doppelschach. Bild 18 (Txg6 matt) und Bild 19 (Sf3 matt) sind Abzugsmatts; Bild 16, die zweite Aufgabe überhaupt, ist ein Matt mit zwei Springern. Im Pilot 15 geprüfte Aufgaben ohne solche Voraussetzungen, nach Figurenzahl geordnet (3 bis 12 Figuren). Die vier Aufgaben aus Ihren Bildern stehen jetzt in der Bonusstation „Mehr Matt in 1“, die beiden Abzugsmatts mit dem Vermerk „Profi-Aufgabe“. |
| S. 10, zwischen Bild 19 und 20 | „Das sind schöne Aufgaben!!!“ | bestätigt | – | Ich beziehe das Lob auf Bild 20 (Ta8 matt, König hinter f7, g7, h7): genau das Grundreihenmatt, das Sie auf S. 6 fordern. Im Pilot ist es Pflicht, als erste Aufgabe von Schachpfad 1, Teil 2. Falls Bild 19 gemeint war: Das ist ein Abzugsmatt und steht deshalb im Bonus (Zeile darüber). |
| S. 10–11, Bild 21 und 22 | Pfad 2 stellenweise zu schwer | teilweise | H-07 | Pfad 2 ist schon heute Bonus, und nur 3 von 15 Aufgaben brauchen ein späteres Motiv; die beiden aus Ihren Bildern brauchen keines. Schwer sind sie wegen der Fülle (10 bis 20 Figuren, Median 13). Im Pilot tragen die drei den Vermerk „Profi-Aufgabe“, der Tipp nennt das Motiv. Die Fülle ändert der Pilot nicht; Pfad 2 sollte Bonus „für Starke“ bleiben. |
| S. 11–12, Bild 23 und 24 | Pfad 3 zu schwer; die Kinder kennen die Fesselung nicht | zustimmen | H-06, H-07 | 10 von 15 Aufgaben brauchen ein späteres Motiv. Im Pilot gekennzeichnet und aus der Prüfung verbannt. Fachlich gehört Pfad 3 hinter Kapitel 8 (Entscheidung P3). |
| S. 13–17, Bild 25–33 | Damenmatt und Turmmatt in Phasen, mit Kasten, Pfeilen, Vorführung, Wartezug | zustimmen | H-09 | Nicht im Pilot. Der goldene Kasten ist schon da und ist die richtige Grundlage. Es fehlen die Vorführung in Phasen, die Regel „Dame im Springerabstand“ und eine eigene Übung für den Wartezug. Das wiegt schwer, weil beide Matts in Kapitel 10 Pflicht sind. |
| S. 17 | „Mehr Matt in 1“ stellenweise zu schwer | zustimmen | H-07 | 17 von 86 Aufgaben brauchen ein späteres Motiv; im Pilot gekennzeichnet. |
| S. 17 | Seekadettenmatt kommentieren (Krümel) | teilweise | C-02 | Kommentare gibt es schon: fünf Stück, sie erscheinen vor dem jeweiligen Zug, nur unauffällig in der Sprechzeile. Zu ändern ist der Titel „Der gierige Baron“, der dem Masterkonzept widerspricht. |
| S. 17 | Opernpartie kürzen; Kommentare | teilweise | C-01, C-03 | Auch hier gibt es Kommentare (acht). Das dringendere Problem ist die Rahmung als „großes Finale … Ich gegen den Baron“ und dass der Schlusstext nach 2,2 Sekunden überdeckt wird. Ein fertiger Textvorschlag steht in [03_Pilot.md](03_Pilot.md), Abschnitt 9. Kürzen oder ersetzen ist Ihre Entscheidung. |

**Empfohlene Reihenfolge nach dem Pilot.** (1) Damen- und Turmmatt in Phasen (H-09). (2) Prüfungsvorrat erweitern, heute nur 9 leichte und 6 mittlere Aufgaben (H-19). (3) Opernpartie und Seekadettenmatt neu rahmen (C-01 bis C-03). (4) Pfad 3 hinter Kapitel 8 anbieten (H-07).

### 4.6 Kapitel 6 – Fischmarkt

**Urteil.** Der Aufbau Preise → Rechnen → Tausch → genau passend einkaufen → Markttag ist schlüssig, und das Einkaufsspiel ist ein guter Einfall. Zwei Dinge wiegen schwerer als die Einzelheiten: Die Rechenprüfung öffnet erst nach zwei **gewonnenen** Markttagen (B-13), und Fischkonto und „Spielautomaten“ widersprechen dem Masterkonzept (B-15).

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Empfehlung |
|---|---|---|---|---|
| S. 17, Bild 34 | Katzen rechnen in Fischen, Schachspieler in Bauern; ein Bauer ist ein Fisch | zustimmen | B-11 | „Faustregel“ und „Bauer als Einheit“ kommen in keinem Spieltext vor. Ein Satz in „Was kostet was?“, dazu in „Um wie viel?“ die Antwort zusätzlich in Bauern. |
| S. 17, Bild 35 | 10 Fische sind zu wenig, eher 18 | teilweise | B-12, B-13 | Zehn Fische ergeben keine Armee, das stimmt. In der Modellrechnung ändert mehr Budget die Quote spielender Modellkinder kaum, macht es für planlose aber härter (der Baron setzt sie in 35 statt 2 von 200 Partien matt). 18 ist vertretbar, aber nur zusammen mit B-13: Eine gespielte Partie schließt ab, der Sieg gibt mehr Sterne. |
| S. 18, Bild 36 | zwei gleichfarbige Läufer | Rückfrage | B-14 | Zwei Lesarten: Entweder stört Sie, dass das Spiel gleichfarbige Läufer zulässt (es prüft die Feldfarbe im Markt nicht), oder dass es Erlaubtes verbietet (Obergrenze von zwei Läufern, ohne Begründung). Empfehlung in beiden Fällen: kein Verbot, sondern ein Hinweis beim Aufstellen; die Obergrenze begründen („wie in der Grundstellung“). |
| S. 18, Bild 37 | Scheibe, die das Budget auslost | teilweise | B-31 | Als reine Auslosung der Aufgabe ja. Mit Einsatz oder Gewinn wäre es ein Glücksspielmuster. |
| S. 18 | Fische nicht als Währung behalten; das Einkaufsspiel ist interessant | zustimmen | B-15, C-12, D-17 | Deckt sich mit dem Masterkonzept. Das Konto ist technisch gekapselt, nichts wird darüber freigeschaltet. Kennung der Station behalten, umbenennen, Preise und Kontoanzeige entfernen, „Großer Einkauf“ frei spielbar lassen. Fundstellen als Checkliste in D-17. |

**Empfohlene Reihenfolge.** (1) B-13. (2) Fischkonto zurückbauen (B-15). (3) Texte und Budget (B-11, B-12). (4) Patt im Markt als Unentschieden werten (B-16), zwei getrennte Meldungen für Geldmangel und Stückzahl (B-17).

### 4.7 Kapitel 7 – Zirkuswiese

**Urteil.** Die Aufgaben mit Antwortzug sind der beste Stationstyp des Spiels, Sie loben ihn zu Recht. Der Einstieg ohne Könige lehrte dagegen in der Hälfte der Fälle etwas Falsches; das ist im Pilot behoben. In den festen Vorräten bleiben Auffälligkeiten, die eine gemeinsame Ursache haben (H-16).

| Stelle | Ihre Anmerkung (gekürzt) | Urteil | Befund | Begründung und Stand |
|---|---|---|---|---|
| S. 18, Bild 38 | Gabel, aber der Turm zieht einfach weg; Springer gegen Läufer – ein großer Gewinn? | zustimmen | H-11 | Nachgerechnet: Gewinn 0. Im Pilot lässt der Erzeuger nur Stellungen zu, in denen jede Gabel bei bester Verteidigung mindestens zwei Bauerneinheiten gewinnt. |
| S. 19, Bild 39 und 40 | „Schwarz kann nur eine Figur retten“ stimmt bei richtiger Spielweise nicht; Gabeln mit Schach wären wirksamer | teilweise | H-11, H-15 | Der Beobachtung stimme ich zu (beide Bilder: Gewinn 0), sie ist im Pilot behoben. Zur Abhilfe ein Einwand: 139 der 140 festen Gabel-Aufgaben geben bereits Schach, und in vielen ist die Lösung das einzige Schach, das nichts einstellt (Bauerngabel 96 %). Wer nur „gib das sichere Schach“ gelernt hat, löst sie, ohne die Gabel zu sehen. Empfehlung: Schach-Gabeln für den Einstieg, danach eine Stufe ohne Schach (Springer gabelt Dame und Turm). |
| S. 20, Bild 41 | „schon besser, weil ich am Ende mehr gewinne“ | bestätigt | H-11 | Nachgerechnet: Gewinn 2. Es war die einzige der sieben beanstandeten Stellungen mit Gewinn. |
| S. 20, Bild 42 | „das ist SUPER“ | bestätigt | – | Feste Aufgabe (Springergabel Nr. 27). Stationstyp erhalten. |
| S. 21, Bild 43 | Themaverfehlung: Ablenkung und Umwandlung statt Gabel | zustimmen | H-12 | Es ist Bauerngabel Nr. 24 (`8/2n1kP2/8/3P4/K7/7p/8/8`, d6+). Nr. 2 ist vom selben Typ. Beide aus dem Vorrat nehmen; 23 bleiben. |
| S. 21, Bild 44 | „solche sind gut!“ | bestätigt | – | Feste Aufgabe (Bauerngabel Nr. 21). |
| S. 22, Bild 45 | schlechtes Beispiel: Der Turm zieht weg und deckt den Läufer | zustimmen | H-11 | Nachgerechnet: Gewinn 0. Im Pilot behoben. |
| S. 22–23, Bild 46 und 47 | schlechte Beispiele | zustimmen | H-11 | Beide nachgerechnet: Gewinn 0. Im Pilot behoben. |

**Empfohlene Reihenfolge nach dem Pilot.** (1) Die Kriterien in den Erzeuger der festen Aufgaben aufnehmen (H-16): Gewinn hält sechs Halbzüge tief, kein anderer Zug gewinnt, der Gewinn entsteht durch das Motiv, die Lösung ist kein einfacher Schlagzug. Erst danach Aufgaben streichen, sonst kehren sie beim nächsten Erzeugen zurück. (2) Zwei Bauerngabeln entfernen (H-12), neun Aufgaben mit nicht haltbarem Gewinn (H-13). (3) Eine Stufe ohne Schach ergänzen (H-15). (4) Rückmeldung bei einem anderen Gewinnzug ändern („Das gewinnt auch, aber es geht sofort“, D-15).

### 4.8 Kapitel 8 – Sternwarte

Hierzu liegen noch keine Anmerkungen von Ihnen vor; Sie waren beim Thema Spieß angekommen. Die folgenden Befunde sind meine eigenen.

**Urteil.** Dieses Kapitel hat denselben Fehler wie der alte Gabel-Einstieg, nur vollständig. Wenn Sie die erste Station „Der Spieß“ durchspielen, sehen Sie in **jeder** Aufgabe, was Sie zu Bild 45 geschrieben haben: Der Turm zieht weg und deckt die Figur dahinter.

| Befund | Station | Beobachtung | Empfehlung |
|---|---|---|---|
| H-17 (P1) | k8-spiessfeld „Der Spieß“ | 3000 von 3000 erzeugten Stellungen ohne Gewinn. Der Erzeuger liefert nur „Läufer gegen Turm vor Läufer“ und „Läufer gegen Turm vor Springer“. Beispiel: `8/8/7B/4r3/8/2b5/8/8`, verlangt wird Lg7. | Einstieg mit Königen (Spieß mit Schach: Der König muss weichen, die Figur dahinter fällt) und als zweite Form ein gedeckter Läufer oder Turm gegen Dame vor Turm. Erzeuger mit Gewinnprüfung und eigenem Test wie in Kapitel 7. |
| H-18 (P2) | k8-fesselfeld „Die Fesselung“ | Der Merksatz ist in 479 von 3000 Stellungen falsch, immer bei „Turm fesselt Läufer oder Springer vor Turm“: Die vordere Figur zieht weg und deckt den Turm. Beispiel: `8/8/4r3/8/4b3/8/8/4R3`, Lf5 kostet nichts. | Diese Bauarten ausschließen oder je Stellung prüfen, dass jeder Wegzug Material kostet. |
| H-20 (P2) | k8-fessel „Fesseln und gewinnen“ | Die Einführung sagt, eine an den König gefesselte Figur dürfe „gar nicht ziehen“. In 5 von 55 Aufgaben zieht sie auf der Linie und kann die fesselnde Figur schlagen. | „… darf die Linie nicht verlassen, sonst stünde der König im Schach.“ |
| H-14 (P2) | k8-abzug, k8-fessel | 6 von 35 Abzug-Lösungen schlagen einfach eine ungeschützte Figur; in 5 von 20 Turmfesselungen kommt der Gewinn aus einer Bauernumwandlung nach Turmopfer. | Diese elf Aufgaben aus den Vorräten nehmen (nach H-16). |
| H-21 (P3) | Zuschnitt des Kapitels | Vier Themen in acht Pflichtstationen. Der Abzug hat eine einzige Station mit fünf Aufgaben, keine Vorführung, und wird dann geprüft. Matt in 2 ist ein viertes Thema im Linien-Kapitel. | Abzug mit Vorführung und Einstieg. Matt in 2 mit zwei Türmen beginnen (so verlangt es der Diplombogen) und aus der Prüfung dieses Kapitels lösen. |

**Empfehlung.** H-17 und H-18 vor Ihrer Durchsicht beheben; das spart Ihnen eine Seite Anmerkungen, die alle dasselbe sagen würden. Das Muster dafür ist der Gabel-Commit des Pilots.

## 5. Prüfliste für den Rest: Kapitel 9, Kapitel 10, Probe-Bauerndiplom

Ihre Durchsicht endet beim Spieß. Für alles danach gibt es deshalb keine Antwort auf Anmerkungen, sondern eine Prüfliste: je Zeile ein Punkt, der Stand heute und woran man erkennt, dass er erledigt ist. Die Belege stehen im Teilbericht B (`rohbefunde/B_k6-k9-k10-diplom.md`). Selbst nachvollzogen habe ich B-01 (drei der fünf Widerlegungen und alle sechs Beweise mit eigener, anders gebauter Rechnung; Protokolle 15, 15b und 21), B-03, B-05, B-18 und B-19 (im Code gelesen bzw. im Pilot nachgestellt). Die übrigen Zeilen sind Aussagen des Teilberichts mit dessen Beleg.

### 5.1 Kapitel 9 – Nebelwald

**Urteil.** Die Idee des Kapitels ist richtig und trägt später die Geschichte: Eine schlechte Stellung ist noch nicht verloren. Die Kernstation „Rette dich mit Dauerschach“ ist aber die schwächste des ganzen Spiels; drei der vier Blocker liegen hier. Gut und zu erhalten sind „Finde alle Schachgebote“ und die beiden Stationen mit Schwarz am Zug. Sie üben genau die Sicht, die der Diplombogen verlangt.

| Nr. | Prüfpunkt | Befund | Stand heute | Erledigt, wenn |
|---|---|---|---|---|
| 1 | Der Dauerschach-Vorrat enthält nur bewiesene Stellungen. | B-01 (P0) | Von 12 Stellungen sind 6 bewiesen (Nr. 2, 3, 4, 5, 8, 12; von mir mit eigenem Skript bestätigt), 5 widerlegt (Nr. 1, 6, 7, 9, 10; davon Nr. 1, 6, 10 von mir bestätigt) und eine offen (Nr. 11). In 84 % der Durchgänge mit drei gezogenen Stellungen ist mindestens eine falsche dabei. | jede Vorratsstellung besteht `tools/pruefung/pruefe-kandidat.js` mit „Ewiges Schach: BEWIESEN“ |
| 2 | Kein Text nennt „fünf Schachs“ als Remis. Erfolg ist dreimal dieselbe Stellung. | B-03 (P0) | Einleitung und Erfolgsmeldung lehren die erfundene Regel. | Textsuche „Fünf Schachs“ ohne Treffer; die Station endet mit der Meldung zur Stellungswiederholung |
| 3 | Ein Mattzug lässt die Station nicht hängen. | B-05 (P0) | im Pilot behoben (Commit 1a110ea) | Abschnitt in `tests/durchspiel.js` grün; Satz bestätigt (Entscheidung P5) |
| 4 | Jedes Schach, das im bewiesenen Kreislauf bleibt, zählt als richtig. | B-04 (P1) | In 11 von 12 Stellungen gibt es Sackgassen: Zustände, in denen jedes Schach als falsch gilt, mit der Meldung „Der König ist entkommen“. Wer immer dem Tipp-Pfeil folgt, scheitert in Stellung 1 in 16,7 % der Versuche. | Nachstellung der Station ohne Sackgasse |
| 5 | Erzeuger und Test rechnen unabhängig voneinander. | B-02 (P1) | Der Test wiederholt das Kriterium des Erzeugers (acht Schachs in Folge) und meldet „12 von 12“. | der Test schlägt beim heutigen Vorrat fehl und ist beim neuen grün |
| 6 | Die Regelstation trennt „man darf Remis verlangen“ (dreimal dieselbe Stellung, 50 Züge) von „automatisch remis“ (fünfmal, 75 Züge) und sagt, dass das Spiel schon beim dritten Mal beendet. | B-06 (P2), D-11 (P4) | Beides ist vermischt, Dauerschach erscheint als eigene Regel. | Textprüfung der sechs Fragen |
| 7 | Die Beispielstellung der Regelstation zeigt eine Notlage. | B-07 (P3) | Material gleich; ob dort überhaupt ein Dauerschach vorliegt, blieb offen. | Stellung besteht den Beweis, und Schwarz steht sichtbar besser |
| 8 | Im Remis-Quiz verrät das Zugrecht nichts. | B-09 (P1) | 300 von 300 Patt-Aufgaben haben Schwarz am Zug, alle anderen Weiß. Ein Drittel der Kapitelprüfung ist so ohne Schachverständnis lösbar. | in jeder der drei Arten kommen beide Farben am Zug vor |
| 9 | Die Kapitelprüfung fragt auch Regeln und Rettung ab. | B-10 (P2) | nur das Quiz „Patt, zu wenig Material oder geht es weiter?“ | mindestens eine Regel- und eine Rettungsaufgabe |
| 10 | Miras Stellung als Höhepunkt des Kapitels. | C-21 (P0 für das Drehbuch) | Ein nachgerechneter Kandidat liegt vor (Abschnitt 6.4). Nichts ist eingebaut. | Ihre Entscheidung E2, Ihre Gegenprüfung am Brett, dann Paket 13 aus Abschnitt 6.3 |
| 11 | Die Taktikaufgaben mit Schwarz erben keine Mängel. | H-13, D-15 | Die Spiegelung für Schwarz ist fehlerfrei (Teilbericht D); die Auffälligkeiten der Ausgangsvorräte gelten aber mit. | nach H-16 neu erzeugt |

**Sofort möglich, ohne Entscheidung:** den Vorrat auf die sechs bewiesenen Stellungen kürzen und den Regeltext berichtigen (Punkte 1 und 2). Der Erzeuger `tools/gen-taktik.js` muss dabei mitgeändert werden, sonst kehren die fünf beim nächsten Erzeugen zurück. In Stellung 2 und 4 kann nach einem schwachen Zug des Barons ein Matt entstehen; seit der Korrektur im Pilot stört das nicht mehr.

### 5.2 Kapitel 10 – Katzenturnier

**Urteil.** Stoff und Vorbereitung passen: Eröffnungsregeln, Schäfermatt, Damen- und Turmmatt, dann die ganze Partie. Reihenfolge und Bedingungen laufen aber dem Masterkonzept entgegen. Heute kommt erst die Partie, dann die Taktikprüfung mit dem Titel „Das Finale“, dann das Probe-Diplom, und jede Stufe öffnet nur nach einem Erfolg in der vorigen. Wer die Partie nicht gewinnt, erreicht weder Prüfung noch Diplomtraining.

| Nr. | Prüfpunkt | Befund | Stand heute | Erledigt, wenn |
|---|---|---|---|---|
| 1 | Die Taktikprüfung steht vor der Partie; die Partie ist der Abschluss. Nur sie heißt „Finale“. | B-18, C-05 (P1) | umgekehrt; die Ankündigung des Barons kommt nach der Partie | Partie ist die letzte Pflichtstation; vorher D-04 beheben, weil Stempel und Rückschau an der letzten Station hängen |
| 2 | Jede zu Ende gespielte Partie schließt das Kapitel ab. Der Pokal bleibt dem Sieg vorbehalten. | B-19, D-05 (P1) | Nur ein Sieg schließt ab. Modellkinder in 60 Partien (Sieg/Remis/Niederlage): planlos 0/3/57, „schlägt, was geht“ 50/4/6. | Niederlage und Remis führen zu einem eigenen Abschlussbild |
| 3 | Nach einer Niederlage wird die Revanche leichter. | B-25 (P2) | Stärke fest (30 % Zufallszüge). Mit 75 % gewinnt das planlose Modellkind 3 von 60. | nach zwei Niederlagen ist der Zufallsanteil höher |
| 4 | Das Probe-Diplom ist unabhängig vom Partiesieg erreichbar. | B-18 (P1) | hängt an Sieg und Taktikprüfung | frischer Spielstand mit der festgelegten Bedingung (zum Beispiel Kapitel 5 bestanden) erreicht die Station |
| 5 | Der Baron bietet die Aufgabe an, statt die Partie zu beenden. | B-20 (P2) | Ab 10 Punkten Vorsprung endet die Partie von selbst; 48 von 50 Siegen des Modells „schlägt, was geht“ kamen so zustande. Mattsetzen wird nie verlangt. | Wahl „Annehmen oder matt setzen?“; Matt gibt den Zusatzstern |
| 6 | Bei der Umwandlung wählt das Kind die Figur. | B-21 (P2) | immer Dame, auch wenn sie patt setzt | Auswahlfenster mit vier Figuren |
| 7 | Die Partie lässt sich unterbrechen und fortsetzen. | B-22 (P2) | Stundenende oder ein Fehltipp auf „Neu“ löscht 20 bis 40 Züge. | nach Neuladen „Fortsetzen?“; Rückfrage vor „Neu“ |
| 8 | Jedes Remis nennt seinen Grund. | B-23 (P2) | „Remis! Keiner hat gewonnen.“ für alle Fälle, auch für das hauseigene Ende nach 100 Zügen | je Remisart eine eigene Meldung |
| 9 | Das Kind kann auch mit Schwarz spielen. | B-24 (P3) | immer Weiß | Partie mit gedrehtem Brett |
| 10 | Damen- und Turmmatt haben einen Erklärweg, bevor sie Pflicht sind. | H-09 (P2) | in Kapitel 5 Bonus ohne Vorführung, in Kapitel 10 Pflicht | Vorführung in Phasen (Ihre S. 13–16) ist gebaut |
| 11 | Grundmatts und Partie kommen in der Wiederholung vor. | D-08 (P3) | `k10-damenmatt`, `k10-turmmatt` und `k10-partie` werden nie wiederholt | Kurzfassungen in „Miras Training“ |
| 12 | Der Rechner zieht auf Schulgeräten ohne spürbare Pause. | D-12 (P2) | Prüfrechner: Median 37 ms, Maximum 510 ms; die Oberfläche steht währenddessen | Messung auf einem Zielgerät (Frage F4) |

### 5.3 Probe-Bauerndiplom

Verglichen wurde mit der Diplom-Seite des Deutschen Schachbunds und dem dort verlinkten Bogen B02, beide gelesen am 4. Dezember 2026. Lösungen, Punkteschema und die Fassung „Fritz & Fertig“ lagen nicht vor. Die Tabelle gibt den Bogen sinngemäß wieder, keine Originalaufgaben.

**Beobachtung.** Das Spiel behauptet an keiner Stelle, das echte Diplom sei bestanden. Es sagt aber „acht Aufgaben wie in der Prüfung“ und „Damit bist du bereit für das echte Bauerndiplom!“. Das verspricht mehr, als die Probe leistet (B-29).

| Anforderung laut DSB | Im Spiel | Lücke |
|---|---|---|
| 45 Minuten, ohne Hilfe | keine Zeitgrenze; die Minuten werden am Ende angezeigt | kein Zeitmodus |
| etwa zwei Drittel richtig | 6 von 8 (75 %) | Grenze und Zählweise anders |
| Stellung aus Textangaben auf einem Brett aufbauen | fertige Diagramme | fehlt ganz |
| Antworten in langer oder kurzer Notation schreiben | Antippen, Ziehen, Auswahlknöpfe | fehlt ganz |
| verbessern erlaubt, Schweres zurückstellen | ein Versuch, feste Reihenfolge, sofortige Auflösung | Prüfungsverhalten nicht übbar |
| Felder einer Figur auf leerem Brett zählen | Zahl aus vier Vorgaben wählen | nah dran |
| Kann der König eine Figur angreifen, und wo? | erlaubte Königsfelder antippen | anderes Format |
| en passant in zwei Varianten, Zielfeld nennen | Ja oder Nein an vier festen Stellungen | Zielfeld fehlt, kleine Auswahl |
| Rochade für Weiß und für Schwarz beurteilen | nur Weiß | Schwarz fehlt |
| Schwarz im Schach: Auswege aufzählen | Anzahl der Züge wählen, Weiß am Zug | Züge werden nicht genannt, Schwarz fehlt |
| Gewinn durch Umwandlung, Zug aufschreiben | vier feste Springer-Matts | enger als das Original |
| Matt in zwei Zügen mit zwei Türmen aufschreiben | zufällig aus 50 Aufgaben, nur der erste Zug zählt | zweiter Zug nicht verlangt |
| bester Zug nach einem Umwandlungsfehler des Gegners | kein Gegenstück | fehlt |

| Nr. | Prüfpunkt | Befund | Erledigt, wenn |
|---|---|---|---|
| 1 | Ehrlicher Wortlaut: Übungsrunde am Bildschirm; das echte Diplom wird schriftlich am Brett abgelegt und über den Schachbund ausgestellt. | B-29 (P2) | Stationstext, Schlusstext und Abzeichen nennen den Unterschied; die Doku sagt nicht mehr „Bauerndiplom abgedeckt“ |
| 2 | Zweite Probeform wie auf dem Bogen: Stellung nach Text aufbauen, Züge schreiben, 45 Minuten. | B-26 (P1, großer Aufwand) | hängt an Frage B6 (welcher Bogen in der Klasse); als Zwischenlösung ein Aufgabenblatt zum Ausdrucken |
| 3 | Generalprobe: Aufgaben frei wechseln, Antworten bis „Abgeben“ ändern, Auswertung erst am Ende. | B-28 (P2) | Antwort lässt sich vor der Abgabe ändern |
| 4 | Bestehensgrenze benennen oder angleichen. | B-27 (P3) | Text nennt Grenze und Unterschied (Frage B7) |
| 5 | Mehr als vier Stellungen für en passant und Umwandlung; auch die Umwandlung zur Dame als Gewinnweg. | B-30 (P3) | 20 Durchgänge zeigen mehr als vier verschiedene Stellungen je Art |
| 6 | Zugang unabhängig vom Partiesieg. | B-18 (P1) | siehe 5.2, Punkt 4 |

Die Probe am Bildschirm ist als Übungsrunde brauchbar und sollte bleiben. Sie ersetzt keine Generalprobe im Format des Bogens, und sie ist kein Diplom. Diese Trennung sollte im Spiel in einem Satz stehen.

## 6. Geschichte und Dramaturgie

Grundlage ist der Teilbericht C (`rohbefunde/C_story-dramaturgie.md`). Selbst nachvollzogen habe ich C-01, C-02, C-04, C-05, C-12 und zwei der fünf Sätze aus C-08; die Stellung in 6.4 stammt von mir.

### 6.1 Was heute da ist

Beobachtung: 30 Szenen mit 81 Sprechblasen und 1260 Wörtern, je Kapitel drei Szenen (Ankunft, vor der Prüfung, Abschluss). Mira spricht 31 Blasen (40 % der Wörter), der Baron 30, die neun Ortskatzen zusammen 20. Die Ankunftsszenen haben 45 bis 74 Wörter. Von 92 vorgesehenen Bilddateien ist keine vorhanden; der Platzhalter zeigt stattdessen die Regieanweisung, zusammen noch einmal 1048 Wörter (C-14).

Das Szenensystem selbst ist gut gebaut: 23 Zeilen, aus Daten gespeist, überspringbar, nie mitten in einer Aufgabenserie. Wer alles überspringt, versteht das Spiel trotzdem. An dieser Stelle ist nichts zu reparieren.

### 6.2 Kritik aus der Sicht eines Kindes

| Figur | Soll laut Masterkonzept | Ist | Befund |
|---|---|---|---|
| Kätzchen des Kindes | Hauptfigur, löst die Schachprobleme selbst | stummes „du“ ohne Bild, in 17 von 81 Motiven; Vorgeschichte und Entwicklung gehören Mira und dem Baron | C-09 |
| Mira | souveräne Mentorin, die auch Fehler macht und die Freude am Wettkampf verloren hat | freundliche Erklärerin; in beiden Partien von Kapitel 5 fehlerlose Siegerin; warum sie nicht mehr spielt, wird dreimal angetippt und nie beantwortet | C-01, C-02 |
| Baron von Schnurr | fähiger, überheblicher Rivale ohne Betrug und ohne ständige Demütigung | Saboteur in 9 von 10 Ankunftsszenen, Verlierer in 10 von 10 Abschlussszenen, versöhnt in Kapitel 5 und in Kapitel 6 wieder Gegner; fünf Sätze verspotten das Kind direkt vor einer Prüfung | C-06, C-07, C-08 |
| Krümel | neugierige Maus, lernt mit | kommt nicht vor; Mäuse sind Beute, in Kapitel 1 fängt das Kind 81 davon | C-10 |
| Ortskatzen | eine je Ort | vorhanden und gelungen: Fernrohr für Linien, Jonglieren für die Gabel, Markt für Werte | erhalten |

**Was trägt.** Das Ziel steht in der zweiten Sprechblase. Jede Ortskatze braucht Hilfe, das Kind ist nützlich. Jede Ankunft nennt das Thema des Kapitels. Die Merksätze sitzen: „Fauchkrach“, „unbezahlbar“, „Wer gierig schlägt, wird selbst geschlagen.“

**Was vom Lernen ablenkt.** Regeln stehen erst in der Sprechblase und dann noch einmal in der Stationserklärung (Kapitel 5, 7, 9, 10). Rund um jede Prüfung stehen acht bis neun Blasen, danach lange nichts; die Sterne warten hinter der Abschlussszene (C-18). Neben den Sternen laufen Stempel, 20 Abzeichen und eine Medaille her, dazu das Fischkonto (C-11, C-12).

**Wo Spannung fehlt.** Der Baron verliert immer, also steht der Ausgang von Kapitel 10 ab Kapitel 3 fest. Zehnmal läuft dasselbe Gerüst: Ortskatze klagt, Baron prahlt, Baron verliert, Stempel (C-19). Am besten ist der Baron dort, wo er sich selbst entlarvt („Hmpf. Meine Matrosen waren heute müde.“), am schlechtesten dort, wo er das Kind verspottet („Bei jedem Fehler lache ich laut.“, unmittelbar vor einer Prüfung, in der der erste Versuch zählt).

**Zum neuen Konzept.** Seine Stärke ist die eine Frage, die das Kind mit einer Schachidee beantwortet: War Miras Partie wirklich verloren? Drei Einwände:

- **Der Faden ist zu lang.** Vor Kapitel 9 liegen 99 Pflichtstationen. Bei 20 bis 30 Minuten je Woche sind das grob 10 bis 25 Schulwochen (Schätzung mit 3 bis 5 Minuten je Station). Ein Foto aus Kapitel 1 löst sich Monate später auf. Als Zielpunkt in Kapitel 9 trägt die Idee, als Faden über zehn Kapitel nicht.
- **Das Thema ist erwachsen.** Aufgabe in Zeitnot, Rückzug aus dem Wettkampf, entfremdeter Schüler: Das sind Gefühle von Erwachsenen. Kindgerecht wird es als Schachlektion: „Mira hat einmal zu früh aufgegeben.“ Das ist zugleich das Lernziel von Kapitel 9, nämlich erst alle Schachgebote prüfen.
- **Die Glaubwürdigkeit hängt an zwei Wörtern.** Eine dreifache Siegerin übersieht eine Rettung, die ein Anfänger finden soll. Das hält nur mit „in Zeitnot“ und ohne Häme.

Dazu kommt: Krümel wäre in jedem Kapitel die vierte Stimme und bricht die eigene Regel von höchstens drei Sprechern. Und das Wort „Finale“ steht heute für vier Dinge (Station in Kapitel 5, Miras alte Partie, die Taktikprüfung, die künftige Partie). Es sollte allein der Partie in Kapitel 10 gehören.

### 6.3 Realistischer Umsetzungsplan

Leitgedanke: **eine Stellung statt einer Partie, drei Takte statt zehn.** Kapitel 1 behält den vorhandenen Halbsatz „seit Mira nicht mehr spielt“. Kapitel 8 oder die Ankunft in Kapitel 9 bekommt einen Satz von Mira. Kapitel 9 bringt die Auflösung als eine einzige Rettungsaufgabe im vorhandenen Stationstyp. Kapitel 10 bringt den Nachklang. Die Kapitel 2 bis 7 bleiben lokal und komisch. Der Teilbericht C enthält dafür eine Mindestfassung je Kapitel mit höchstens 60 Blasen und 850 Wörtern statt 81 und 1260 (dort Abschnitt 4.2).

| Paket | Inhalt | Aufwand | Hängt ab von |
|---|---|---|---|
| 1 | Opernpartie als historische Partie; neuer Titel für „Der gierige Baron“; veraltete Kommentare und README | klein | nichts (Text liegt vor: [03_Pilot.md](03_Pilot.md), Abschnitt 9) |
| 2 | Schlusstext der Nachspiel-Partien in die Ergebnis-Karte (heute nach 2,2 Sekunden überdeckt) | klein | nichts |
| 3 | „Geschichte ansehen“ und Freischaltung an die Prüfungsstation binden | klein | nichts (zugleich D-04) |
| 4 | fünf Spott-Sätze des Barons ersetzen | klein | nichts |
| 5 | Regieanweisung im Platzhalter nur im Testmodus zeigen | klein | nichts; vor jedem Test mit Kindern |
| 6 | Szenenfenster: Fokus, Escape, Rolle für Vorleseprogramme | klein | nichts |
| 7 | Test für Auslöser, Überspringen und Rückschau | klein bis mittel | Paket 3 |
| 8 | Neutext aller Szenen in einem Durchgang: Baron ohne Sabotage und ohne Dauerniederlage, Ankunft kürzen, Muster brechen | mittel | E1, E3 |
| 9 | Stempel werden Orden; Abzeichen und Medaille klären | klein bis mittel | E4; zusammen mit Paket 8 |
| 10 | Fischkonto und Spielautomaten entfernen | klein bis mittel | B-15, Checkliste in D-17 |
| 11 | Kapitel 10: Prüfung vor die Partie, Abschluss für drei Ergebnisse | mittel | E5, Paket 3, B-18, B-19 |
| 12 | Ergebnis-Karte vor der Abschlussszene, Knopf „Weiterlernen“, Schalter „immer vorlesen“ | klein bis mittel | E8, E9 |
| 13 | „Miras Stellung“ in Kapitel 9 mit Kontextsätzen und dem Satz des Barons „Das war ein Fehler.“ | mittel | freigegebene Stellung (6.4), E2 |
| 14 | Krümel oder die Umdeutung des Mäusefangens zum Fangspiel | klein bis mittel | E6 |
| 15 | Bilder: Bühne aus Hintergrund und Figuren | groß | E10, Pakete 8, 9, 11 |

Reihenfolge: Die Pakete 1 bis 6 sind klein, voneinander unabhängig und brauchen keine Entscheidung. 8 und 9 gehören zusammen, damit der Szenentext nur einmal angefasst wird. 13 kommt erst, wenn die Stellung freigegeben ist; die Kontextsätze werden von der Auflösung aus rückwärts geschrieben. Bilder kommen zuletzt: Nach dem Umbau wären 39 von 81 Motiven inhaltlich überholt, mit den Baron-Motiven vor der Prüfung 57.

Alte Spielstände: Die Merker für gesehene Szenen heißen `k1-start`, `k1-vorPruefung`, `k1-ende` und so weiter. Neue Szenen brauchen neue Schlüssel, sonst gelten sie als schon gesehen.

### 6.4 Kandidat für Miras Stellung – nachgerechnet, nicht eingebaut

Im Repository und im Anhang gibt es von Miras alter Partie weder Zugfolge noch Stellung (C-21). Damit das Drehbuch eine schachliche Grundlage bekommt, schlage ich eine Schlussstellung vor. **Sie steht nur in diesem Bericht und im Protokoll 17. Im Spiel und im Pilot kommt sie nicht vor.**

```
8  .  .  .  .  t  t  k  .
7  b  b  b  .  .  b  .  b
6  .  .  .  .  .  .  .  .
5  .  .  .  .  .  .  .  .
4  .  .  .  .  .  .  .  D
3  .  .  .  .  .  .  .  .
2  d  B  B  .  .  B  B  B
1  .  .  .  .  .  .  K  .
   a  b  c  d  e  f  g  h
```

Großbuchstaben sind weiße, Kleinbuchstaben schwarze Steine (K König, D Dame, T Turm, B Bauer). Weiß (Mira): Kg1, Dh4, Bauern b2, c2, f2, g2, h2. Schwarz (Baron): Kg8, Da2, Te8, Tf8, Bauern a7, b7, c7, f7, h7. Weiß ist am Zug. FEN: `4rrk1/ppp2p1p/8/8/7Q/8/qPP2PPP/6K1 w - - 0 1`

**Die Lage.** Der Baron hat zwei Türme mehr (10 Punkte) und droht dreimal Matt in einem Zug auf der Grundreihe: Da1, Db1 oder Te1. Das ist das Mattbild aus Kapitel 5; ein Kind sieht die Drohung. Mira sah in Zeitnot keine Verteidigung und gab auf.

**Die Rettung.** 1. Dg5+ Kh8 2. Df6+ Kg8 3. Dg5+ und so weiter. Der König pendelt zwischen g8 und h8, die Dame zwischen g5 und f6. Mit dem fünften Schach steht dieselbe Stellung zum dritten Mal auf dem Brett: Remis.

Nachgerechnet mit den Regeln des Spiels (eigene Suche, keine Schach-Engine; Protokoll 17):

- Die Stellung ist regelgerecht, Weiß steht nicht im Schach.
- Wäre Schwarz am Zug, gäbe es drei Mattzüge. Von den 23 weißen Zügen ohne Schach lassen 14 ein Matt in einem Zug zu.
- **Das ewige Schach ist bewiesen.** Der Plan umfasst drei Stellungen, und Schwarz hat jedes Mal genau einen Zug.
- Weiß kann nicht mehr als Remis erzwingen: kein Matt nur mit Schachgeboten in zehn Zügen, kein Matt in einem oder zwei Zügen.
- Von den vier möglichen ersten Schachgeboten rettet nur Dg5+. Dg4+ und Dg3+ sehen ähnlich aus und scheitern nach Kh8 (höchstens zwei weitere Schachs). Dxh7+ verliert die Dame. Die Aufgabe hat also Verführungen, aber genau eine Lösung.
- Sie passt ohne neues Spielsystem: Das Kind hat Weiß, die Rettung geht mit der Dame wie in der Vorübung, und die vorhandene Station würde genau Dg5+, Df6+, Dg5+ annehmen. Für eine feste statt einer zufällig gezogenen Stellung braucht die Station einen kleinen Zusatz.

Grenzen:

- **Bitte am Brett oder mit einer Engine gegenprüfen.** Meine Suche beweist das Dauerschach und schließt ein Matt durch Schachgebote aus. Sie bewertet keine ruhigen Züge. Neun weiße Züge wehren das Matt in einem Zug ab (zum Beispiel h3 oder De4); dass Weiß danach mit Dame gegen Dame und zwei Türme verloren ist, ist die übliche Einschätzung, keine Rechnung.
- **Es ist eine Schlussstellung, keine Partie.** Bis hierher sind 16 Steine geschlagen. In den 10 bis 15 Zügen natürlicher Entwicklung, die das Masterkonzept wünscht, entsteht so eine Stellung nicht. Soll die ganze Partie nachspielbar sein, muss sie eigens komponiert werden, mit mehr Figuren auf dem Brett. Jeder neue Vorschlag lässt sich mit `tools/pruefung/pruefe-kandidat.js` in Sekunden nachrechnen.
- Die Stellung ist konstruiert und stammt von mir. Ob sie Ihnen gefällt und zur Erzählung passt, entscheiden Sie (E2).

Meine Empfehlung zu E2: die Schlussstellung mit einem Satz, als eine Aufgabe in Kapitel 9. Das Nachspielen einer ganzen Partie wäre ein Bonus für später und verlangt eine zweite Komposition.

## 7. Technik in Kürze

Grundlage ist der Teilbericht D (`rohbefunde/D_technik.md`). Selbst nachvollzogen habe ich D-04, D-06, D-10, D-15 und D-30.

**Urteil.** Für einen Rohbau solide: Der Regelkern rechnet richtig, die Seite lädt nichts von fremden Adressen, beschädigte Spielstände führen nicht zum Absturz. Die Risiken liegen im Betrieb (Speicherstand), in der Freischaltregel und in dem, was die Tests nicht abdecken.

| Thema | Stand | Befunde | Empfehlung |
|---|---|---|---|
| Regelkern | Zugerzeugung stimmt für fünf Referenzstellungen bis Tiefe 4 bzw. 5 in jeder Zahl; 141 gezielte Regelprüfungen ohne Abweichung | – | so lassen; die Zählung bis Tiefe 4 als Pflichttest aufnehmen (rund 8 Sekunden) |
| Speicherstand | ein Schlüssel im Browser, keine Versionsnummer; Speichern scheitert stumm; ein Profil je Browser; den Löschknopf erreicht jedes Kind | D-01, D-02, D-03, D-09 | Schreibprobe beim Start mit sichtbarem Hinweis; Löschen in den Lehrerbereich; Versionsfeld vor dem ersten Umbau. Eine Skizze für die Umstellung alter Stände steht im Teilbericht D, Abschnitt 6.4. |
| Freischaltung | hängt an der letzten Station des Vorkapitels, nicht an der Prüfung. Zwölf Umbaufälle sind durchgespielt: Umsortieren im Kapitel ist gefahrlos; eine Station hinter der Prüfung sperrt das ganze Folgekapitel; steht die Prüfung nicht am Ende, öffnet das Folgekapitel ohne sie. | D-04, C-04, D-10 | an die Prüfungsstation binden. Bis dahin gelten zwei Regeln: Die Prüfung bleibt die letzte Station, und Kennungen werden nie umbenannt. |
| Lehrerzugang | Der Code steht im Klartext in einer Datei des öffentlichen Repositorys und bleibt nach dem Aufruf in der Adresszeile. Es gibt außerdem Wege ganz ohne Code. | D-06 | Als Kindersicherung bezeichnen, nicht als Schutz, und den Code als bekannt behandeln. Sterne sind damit kein Leistungsnachweis. Billige Verbesserung: nur einen Prüfwert hinterlegen und den Code nach der Prüfung aus der Adresse nehmen. |
| Wiederholung | Die Stufe steigt bei jedem guten Ergebnis, auch sechsmal in sechs Minuten; danach verschwindet die Station für einen Monat. Zwölf Pflichtstationen kommen in der Wiederholung nie vor. | D-07, D-08 | Stufe nur erhöhen, wenn die Station fällig war; Kurzfassungen für die zwölf |
| Computergegner | je Zug Median 37 ms, Maximum 510 ms auf dem Prüfrechner; währenddessen steht die Oberfläche. Kein einstellbarer Startwert, Partien aus der Klasse lassen sich nicht nachstellen. | D-12, D-13, D-14 | auf einem Zielgerät messen (F4); Startwert im Testmodus |
| Taktikvorräte | 387 Aufgaben, keine unzulässige Lösung, keine doppelte. In 32 von 285 Materialaufgaben gewinnt bei tieferer Suche auch ein anderer Zug; das Spiel sagt dann „Das gewinnt nichts.“ | D-15, H-16 | Rückmeldung ändern („Das gewinnt auch, aber es geht sofort“); Kriterien in den Erzeuger |
| Tests | 15 Dateien, alle grün. Kein automatischer Lauf bei Änderungen. Ungetestet sind Speichern und Laden, Freischaltung, Sterne, Wiederholung und der Lehrerzugang. Vier Tests würfeln ohne Startwert; einer überspringt sich ohne jsdom stumm und meldet trotzdem grün. | D-19 bis D-22 | Acht Testvorschläge mit Vorlagen im Teilbericht D, Abschnitt 9. Zuerst: Freischaltkette als Tabelle und Speicher-Rundlauf. |
| Bedienbarkeit | große Bedienflächen, Vorlese-Knopf, keine Fremdschriften. Das Brett ist mit der Tastatur nicht erreichbar. Mehrere Kontraste liegen unter den Richtwerten (helles gegen dunkles Feld 1,87 : 1, nur gerechnet). Vorgelesen wird nur auf Klick, je Sprechblase neu. | D-23 bis D-28 | zuerst Kontraste und ein Schalter „immer vorlesen“ |
| Werkzeuge und Daten | `js/k5-daten.js` und `daten/kern.json` lassen sich aus dem Repository allein nicht neu erzeugen; drei Eingabedateien fehlen. | D-30 | Eingaben ablegen oder den Weg dokumentieren (F6) |
| Rechte | 131 Buchaufgaben mit Quellenangabe werden ausgeliefert, die Figurenbilder haben Lizenzpflichten, eine Lizenzdatei fehlt. | D-31 | schriftlich klären (F7); keine rechtliche Bewertung durch mich |
| Frühere Prüfdoku | `docs/pruefungen/fable-umsetzung.md` vermerkt zwei Punkte als erledigt, die nur teilweise tragen. | D-33 | Vermerke berichtigen |

## 8. Der Pilot in Kürze

Die vollständige Beschreibung mit Vorher-Nachher-Tabellen, Messwerten, Testprotokoll und Übernahme-Befehlen steht in [03_Pilot.md](03_Pilot.md).

**Wo.** Lokaler Klon `D:\TempSchach2\Kat-Attack`, Zweig `review/fable-didaktik-pilot`, Basis `main` 5dd7957. Dazu im Ordner `pilot` ein Git-Bündel und eine Patch-Serie. **Nichts ist gepusht, gemergt oder veröffentlicht.** Ich habe keinen Schreibzugriff auf das Repository verlangt oder benutzt.

**Was.** Sechs Commits am Spiel und an den Tests, drei mit Werkzeugen und Dokumenten:

| Commit | Inhalt |
|---|---|
| 6c49e55, 63ece44, 628619e | Mattturm: neue Reihenfolge, Vorführungen, Lehrbuch-Stellungen, Fluchtfeld-Erzeuger, geprüfter Pflichtweg, Prüfung ohne späteren Stoff; dazu 87 Fachtests |
| 7c3881f | Kapitel 1: „… für den Springer?“ |
| ae3b387 | Kapitel 7: Jede Gabel im Einstieg gewinnt wirklich Material; dazu 20 Tests mit eigener Vollsuche |
| 1a110ea | Kapitel 9: Ein Mattzug lässt die Dauerschach-Station nicht mehr hängen |
| 4d3852e und die beiden letzten Commits | Messskripte unter `tools/pruefung/` (vom Spiel nicht geladen) und diese Dokumente unter `docs/pruefungen/` |

**Eingehaltene Grenzen.** Alle Stationskennungen sind unverändert, die Prüfungen bleiben letzte Station, gespeicherte Sterne bleiben gültig. Kein neuer Stationstyp, keine Änderung an Regelkern, Oberfläche, Geschichte, Grafik oder Speicherformat. Keine Aufgabe wurde gelöscht. Am Spiel und an den Tests sind 13 Dateien geändert.

**Messwerte.**

| Kennzahl | main | Pilot |
|---|---|---|
| Pflichtaufgaben im Schachpfad 1 mit Stoff aus Kapitel 8 | 4 von 15 | 0 von 15 |
| Prüfungen von Kapitel 5 mit nicht gelehrtem Stoff (20 000 Ziehungen) | 74,9 % | 0 % |
| Gabel-Einstieg ohne Gewinn (je 3000 Stellungen) | 47,8 % und 60,8 % | 0 % |
| Erzeugte Lehrbuch-Stellungen gültig und eindeutig | nicht vorhanden | je Mattbild und Stufe 150 von 150 |

**Tests.** `npm test` und `npm run test:browser` auf dem festgeschriebenen Stand: beide Exitcode 0, 290 OK-Zeilen, Rauchtest 244 OK, Durchspiel 72 OK, kein FEHL (Protokolle 18 und 19). Dazu von Hand im Browser angesehen: Kapitelübersicht, Vorführungen und erste Aufgaben der umgebauten Stationen.

**Was der Pilot nicht leistet.** Kein Kind hat ihn gespielt. Die neuen Texte stammen von mir und sind nicht gegengelesen. Damen- und Turmmatt in Phasen sind nicht gebaut (H-09). Der Prüfungsvorrat ist klein (H-19). Kapitel 8 ist bewusst nicht angefasst.

**Übernehmen.** Ganz, einzeln je Commit oder gar nicht; die Befehle stehen in [03_Pilot.md](03_Pilot.md), Abschnitt 8. Der Gabel-Commit und der Hänger-Commit hängen fachlich an nichts und lassen sich auch ohne den Mattturm übernehmen.

## 9. Entscheidungen, die bei Ihnen liegen

Jede Zeile nennt die Frage und meine Empfehlung. Die Buchstaben ordnen nach Herkunft: P Pilot, A Kapitel 1–4, B Kapitel 6, 9, 10 und Diplom, T Taktik, E Geschichte, F Technik und Betrieb. Fett gesetzt sind die Fragen, an denen andere Arbeit hängt.

### 9.1 Zum Pilot

| Nr. | Frage | Empfehlung |
|---|---|---|
| **P0** | **Pilot ganz, in Teilen oder gar nicht übernehmen?** | ganz; mindestens die Commits zu Kapitel 7 und 9, die Fehler beheben |
| P1 | Bleibt der Name „Todeskuss“? | ja, es ist Ihr Vorschlag; zurück ist eine Zeile |
| P2 | Bleibt „Nicht immer die Dame!“ Pflicht? | ja, an der neuen Stelle hinter dem Patt; die Umwandlung in eine andere Figur gehört zum Stoff des Diploms |
| P3 | Pfad 3 hinter Kapitel 8 anbieten oder genügt der Vermerk „Profi-Aufgabe“? | verschieben, als Bonus in Kapitel 8 vor dessen Prüfung. Mit unveränderten Kennungen wandern die Sterne mit; die Zuordnung in `js/kompetenzen.js` muss mitziehen. |
| P4 | Kapitel 7: Der Springer gabelt im Einstieg nur Turm und Dame. Recht so? | ja; mit dem Läufer als Ziel blieben 0,9 % der Stellungen ohne Gewinn |
| P5 | Kapitel 9: Satz „Matt! Das ist sogar noch besser als ein Remis.“ | ja |
| P6 | Opernpartie und Seekadettenmatt: Text übernehmen, kürzen oder ersetzen? | den fertigen Text jetzt übernehmen, weil er den Widerspruch zum Kanon behebt; über Kürzen später entscheiden. Seekadettenmatt: Titel nach dem Motiv, etwa „Die Falle mit der Dame“. |

### 9.2 Lernweg und Prüfungen

| Nr. | Frage | Empfehlung |
|---|---|---|
| A1 | Pferdeäpfel: Ist Braun als Witz gewollt, oder geht es um die Erkennbarkeit? | Apfelrot mit dunklem Rand |
| A2 | Königsduell: Pflicht vor dem Schach-Block? Nach einem Fehler weiterspielen oder zurücksetzen? | erst die Texte; weiterspielen lassen und den Neustart anbieten; die Station hinter den Schach-Block stellen |
| A3 | „Wer ist bedroht?“: Genügt Stufe 1 nur mit Weiß? Sind 60 Sekunden mit Punktabzug für die erste Begegnung richtig? | Stufe 1 Weiß ohne Zeitabzug, Stufe 2 Schwarz, die heutige Fassung als Bonus |
| A4 | Umwandlung: eine Zusatzrunde mit Springer-Wahl schon in Kapitel 1? | ja, eine fünfte Runde; die Runden 1 bis 4 bleiben |
| A5 | Felder zählen: schon in Kapitel 1 nötig? | Kompromiss: erst antippen, dann Zahl, höchstens 13 Felder |
| A6 | Prüfung Kapitel 1: Köder-Fische oder „in zwei Zügen“? | Köder-Fische |
| **A7** | **„Mit Turm“: Woran verlieren Ihre Kinder? Büßen sie Figuren ein, oder läuft ein schwarzer Bauer durch?** | Das kann nur die Klasse zeigen. Davon hängt ab, ob mehr Figuren helfen oder ein schwächerer Gegner und ein Hinweis auf die Bauern. |
| A8 | En passant: Welchen Wortlaut hat Ihre Merkgeschichte? | bitte liefern; Vorschlag „hält Wache und schnappt den, der vorbeihuschen will“ |
| B1 | Gleichfarbige Läufer: verhindern, nur hinweisen, oder stört die Obergrenze? | hinweisen statt verbieten; Obergrenze begründen |
| **B2** | **Markttage: Budget 18? Müssen sie gewonnen werden, bevor die Prüfung öffnet?** | 18 ja; eine gespielte Partie schließt ab, der Sieg gibt mehr Sterne |
| B3 | „Großer Einkauf“ als feste dritte Markt-Station? Drehscheibe? | frei spielbarer Bonus; Scheibe nur als Auslosung ohne Einsatz, später |
| B4 | Dauerschach: Genügen wenige handverlesene Pendel-Stellungen? Soll das Kind das Remis selbst verlangen (Knopf)? | ja, Kern aus den sechs bewiesenen; zuerst nur die Meldung, der Knopf ist eine gute spätere Stufe |
| **B5** | **Partie in Kapitel 10: Zählt auch eine verlorene oder remis gespielte Partie als Abschluss? Darf der Baron aufgeben?** | ja, wie im Masterkonzept; Aufgabe als Angebot, Pokal nur bei Sieg |
| **B6** | **Welcher Prüfungsbogen wird in der Klasse benutzt: der schriftliche Bogen B02 oder die Fassung „Fritz & Fertig“?** | Ihre Auskunft; davon hängt die Form der Generalprobe ab |
| B7 | Bestehensgrenze der Probe: 6 von 8 oder etwa zwei Drittel? | 6 von 8 behalten und im Text sagen, dass die Probe etwas strenger ist |
| T1 | Kapitel 7: eine Stufe mit Gabeln ohne Schach ergänzen (H-15)? | ja, nach dem Einstieg mit Schach; sonst genügt die Regel „gib das sichere Schach“ |
| T2 | Kapitel 8: Abzug mit eigenem Einstieg, Matt in 2 mit zwei Türmen beginnen und aus der Prüfung dieses Kapitels lösen (H-21)? | ja |
| T3 | Damen- und Turmmatt in Phasen als nächster Pilot (H-09)? | ja, nach den Korrekturen in Kapitel 8 und 9; beide Matts sind in Kapitel 10 Pflicht |

### 9.3 Geschichte

| Nr. | Frage | Empfehlung |
|---|---|---|
| **E1** | **Gilt der Kanon des Masterkonzepts verbindlich, auch wenn knapp die Hälfte der Sprechblasen neu geschrieben wird? Mindestfassung oder volle Kapiteldramaturgie?** | verbindlich, in der Mindestfassung: höchstens 60 Blasen, drei Takte statt zehn |
| **E2** | **Miras alte Partie: Schlussstellung mit einem Satz oder ganze Partie? Wer komponiert und prüft?** | Schlussstellung; Kandidat in 6.4, bitte von Ihnen gegenprüfen |
| **E3** | **Wer stellt die Kapitelprüfung: weiter der Baron oder die Ortskatze?** | die Ortskatze; der Baron schaut zu und prahlt mit sich, nicht über das Kind |
| E4 | Neun Orden und ein Pokal: jetzt umbenennen oder später? Was wird aus Abzeichen und Medaille? | zusammen mit dem Neutext (Pakete 8 und 9); Medaille streichen, Abzeichen bis dahin lassen |
| E5 | Kapitel 10 nach Niederlage oder Remis: welche Abschlussszene, wie viele Sterne? | drei kurze Enden; 1 Stern für die gespielte Partie, 2 für Remis, 3 für den Sieg |
| E6 | Krümel: ja, nein oder später? | später und schlank, höchstens drei Auftritte |
| E7 | Partien in Kapitel 5: Mira als Spielerin oder rein historisch? | rein historisch; das vermeidet jeden Widerspruch zum Kanon |
| E8 | Nach bestandener Prüfung zuerst die Ergebnis-Karte oder die Abschlussszene? | zuerst die Karte; die Leistung soll nicht hinter der Geschichte warten |
| E9 | Vorlesen: Auf welchen Geräten wird gespielt? Schalter „immer vorlesen“? | Schalter ja; Geräte bitte nennen |
| E10 | Bilder: Bühne aus Hintergrund und Figuren oder 81 Einzelbilder? Dürfen Kinder im Test einen Platzhalter sehen? | Bühne; Platzhalter ja, aber ohne Regietext (Paket 5) |
| E11 | Schreibweise: „Cat-Attack“ (Oberfläche, README) oder „Kat-Attack“ (Repository, Masterkonzept)? | eine wählen; „Kat-Attack“ steht im Masterkonzept |

### 9.4 Technik und Betrieb

| Nr. | Frage | Empfehlung |
|---|---|---|
| **F1** | **Wie viele Kinder teilen sich ein Gerät, und löschen die Schulgeräte Browserdaten beim Abmelden?** | Ihre Auskunft; bis dahin gilt für die Erprobung „ein Gerät oder Browserprofil je Kind“ |
| F2 | Gilt ein alter Sieg in der Partie von Kapitel 10 als gewonnenes Finale im neuen Modell? | ja; aus der alten Taktikprüfung darf dagegen kein Pokal entstehen |
| F3 | Bleibt die Partie Voraussetzung für Prüfung und Diplomtraining? | nein (wie B5 und 5.2, Punkt 4) |
| F4 | Wie schnell sind die Zielgeräte? | eine Partie aus Kapitel 10 auf einem Schulgerät spielen und auf Pausen vor den Zügen des Barons achten |
| F5 | Ist die automatische Remis-Erkennung beim dritten Mal gewollt? Sollen langsamere Gewinnwege in Taktikaufgaben als falsch gelten? | Erkennung behalten und im Regeltext benennen; andere Gewinnzüge nicht „falsch“ nennen |
| F6 | Wo liegen die fehlenden Eingabedateien der Werkzeuge (`aufgaben.json`, `sf.json`, `pruef.txt`)? | ins Repository legen oder dokumentieren |
| **F7** | **Rechte an den Buchaufgaben und Lizenzpflichten der Figurenbilder** | vor jeder breiteren Veröffentlichung schriftlich klären |

## 10. Empfohlene Reihenfolge der nächsten Schritte

Aufwand wie in der Matrix: klein (Text oder wenige Zeilen), mittel (eine Station oder ein Erzeuger mit Test), groß (neue Funktion).

**Stufe 0 – sofort, ohne weitere Entscheidung, überwiegend klein.**

1. Pilot ansehen und über P0 entscheiden.
2. Kapitel 9: Regeltext „fünf Schachs“ berichtigen und den Erfolg an die dreimalige Stellung binden (B-03), Vorrat auf die sechs bewiesenen Stellungen kürzen (B-01), Zugrecht im Remis-Quiz mischen (B-09).
3. Fünf Spott-Sätze des Barons ersetzen (C-08), Text der Opernpartie übernehmen (C-01), Regieanweisungen nur im Testmodus zeigen (C-14).
4. Sprachfehler in Kapitel 2 (A-09, A-10) und der Merksatz zur Fesselung (H-20).
5. Schreibprobe beim Start mit sichtbarem Hinweis (D-02); Freischaltung an die Prüfungsstation binden (D-04, C-04).

**Stufe 1 – vor dem nächsten Einsatz mit Kindern.**

6. Kapitel 8: Erzeuger für Spieß und Fesselung mit Gewinnprüfung und unabhängigem Test (H-17, H-18). Muster: Commit ae3b387.
7. Prüfung von Kapitel 1 mit Köder-Fischen und Bestehensgrenze für die Grundstellung (A-01, A-29).
8. Kapitel 6: Eine gespielte Partie schließt den Markttag ab (B-13); Fischkonto und Spielautomaten zurückbauen (B-15, C-12, D-17).
9. Kapitel 10: Reihenfolge und Abschluss bei jedem Ergebnis (B-18, B-19, C-05, D-05); braucht B5 und E5.
10. Dauerschach-Station: Wertung am bewiesenen Kreislauf, Test mit unabhängiger Rechnung (B-02, B-04).
11. Speicherstand: Versionsfeld, Löschen in den Lehrerbereich (D-01, D-03); braucht F1.
12. Rechte klären (D-31); das ist Sache der Schule.

**Stufe 2 – danach.**

13. Damen- und Turmmatt in Phasen (H-09) als nächster Pilot.
14. Kriterien in den Erzeuger der Taktikaufgaben, dann erst Aufgaben streichen (H-16, danach H-12 bis H-15, D-15).
15. Kapitel 4: Vorführungen vor „Schach oder nicht?“ und Rochade (A-26, A-27), Texte im Königsduell (A-04 bis A-06).
16. Geschichte neu schreiben in einem Durchgang (Pakete 8 und 9), danach „Miras Stellung“ (Paket 13); braucht E1 bis E4.
17. Probe-Diplom: ehrlicher Wortlaut sofort (B-29), zweite Probeform nach B6 (B-26 bis B-28, B-30).
18. Kapitel 8: Abzug mit Einstieg, Matt in 2 mit zwei Türmen (H-21); Regelstation und Prüfung von Kapitel 9 (B-06, B-10).
19. Tests für Freischaltung und Speichern, automatischer Testlauf bei jeder Änderung (D-19, D-22); Wiederholung (D-07, D-08).

**Stufe 3 – zuletzt.** Die übrigen Zeilen der Stufen P3 bis P5, Bedienbarkeit (D-23 bis D-28), Bilder (Paket 15).

**Arbeitsregeln für alle Stufen.**

- Kein Push auf `main`, kein Merge, keine Veröffentlichung ohne Ihre ausdrückliche Entscheidung.
- Kennungen von Stationen nie umbenennen. Die Prüfung bleibt die letzte Station jedes Kapitels, solange D-04 nicht behoben ist.
- Jeder neue oder geänderte Erzeuger bekommt einen Test, der mit einer unabhängigen Rechnung prüft, was die Station dem Kind sagt.
- Jede Aussage über Schwierigkeit gilt als Vermutung, bis Kinder gespielt haben. Die erste Erprobung in der Klasse sollte deshalb gezielt beobachten: Wo wird die Vorführung übersprungen, wo wird geraten, woran scheitern die Partien in Kapitel 3 (Frage A7)?

## 11. Dateien der Übergabe

Alle Pfade relativ zu `D:\TempSchach2`.

| Datei oder Ordner | Inhalt |
|---|---|
| `ergebnisse/00_LIESMICH.md` | Einstieg für Sie und für den Claude, der weiterarbeitet: Stand, Leseweg, Regeln, Befehle |
| `ergebnisse/01_Gesamtbericht.md` | dieser Bericht |
| `ergebnisse/02_Befundmatrix.md` und `.csv` | alle 139 Befunde mit Quelle, Station, Ist, Problem, Soll, Priorität, Aufwand, Abhängigkeit, Abnahmetest, Status; am Ende die Liste „Gut – erhalten“ mit 44 Punkten |
| `ergebnisse/03_Pilot.md` | Beschreibung des Pilots mit Testprotokoll und Übernahme-Befehlen |
| `ergebnisse/rohbefunde/` | die vier Teilberichte A bis D im Wortlaut, je mit Messungen, Grenzen und offenen Fragen |
| `ergebnisse/testprotokolle/` | Protokolle 01 bis 21 (Nummern wie in Abschnitt 1.2) |
| `ergebnisse/daten/` | Auswertung je Aufgabe für die Mattaufgaben von Kapitel 5 und die Taktikvorräte (JSON) |
| `ergebnisse/pilot/` | `kat-attack-pilot.bundle` (Git-Bündel des Zweigs) und `patches/` (Patch-Serie) |
| `werkzeug/` | alle Messskripte, die Skripte und Protokolle der vier Teilprüfungen (`agent-a` bis `agent-d`) und `baue-matrix.js`, das die Matrix aus den Teilberichten neu erzeugt |
| `Kat-Attack/` | lokaler Klon mit dem Zweig `review/fable-didaktik-pilot`; die Dokumente liegen dort zusätzlich unter `docs/pruefungen/fable-2026-12-04/`, die Messskripte unter `tools/pruefung/` |
| `Kat-Attack-pruefkopie/` | unveränderte Kopie des Hauptstands 5dd7957, an der gemessen wurde |
| `Kat-Attack_Fable-Pruefung_2026-12-05.zip` | `ergebnisse` und `werkzeug` in einer Datei, zum Weitergeben |
