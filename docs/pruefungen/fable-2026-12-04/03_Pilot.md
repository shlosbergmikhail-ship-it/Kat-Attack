# Didaktik-Pilot Mattturm (mit drei kleinen Korrekturen außerhalb)

Stand: 5. Dezember 2026 · Zweig `review/fable-didaktik-pilot` · Basis `main` 5dd7957 · nur lokal, nichts gepusht, nichts gemergt, nichts veröffentlicht.

Diese Datei beschreibt, was der Pilot ändert, warum, wie er geprüft wurde und was offen bleibt. Die Befundnummern (H-01, A-07, B-05 …) verweisen auf [02_Befundmatrix.md](02_Befundmatrix.md), die Begründung im Zusammenhang steht in [01_Gesamtbericht.md](01_Gesamtbericht.md).

## 1. Zweck und Grenzen

Der Pilot zeigt an einem Kapitel, wie sich die Einwände aus der Lehrerdurchsicht umsetzen lassen, ohne das Spiel umzubauen. Gewählt ist Kapitel 5 (Mattturm), wie im Auftrag vorgeschlagen.

Eingehalten sind diese Grenzen:

- Alle 26 Stationskennungen von Kapitel 5 sind unverändert, die Prüfung bleibt die letzte Station. Gespeicherte Sterne bleiben gültig, kein Kind wird ausgesperrt (Befund D-04).
- Keine neuen Stationstypen, kein neues Spielsystem, keine Änderung an Regelkern, Oberfläche, Geschichte, Grafik oder Speicherformat.
- Keine Aufgabe wurde gelöscht. Die Buchaufgaben sind nur neu eingeordnet.
- Außerhalb von Kapitel 5 gibt es genau drei kleine Korrekturen, jede als eigener Commit: ein Grammatikfehler (Kapitel 1), der Gabel-Einstieg (Kapitel 7) und ein Hänger (Kapitel 9). Kapitel 8 ist bewusst nicht angefasst (zweite Baustelle, siehe H-17).

## 2. Commits

| Commit | Betreff | Dateien |
|---|---|---|
| 6c49e55 | Mattbilder: Lehrbuch-Stellungen, Fluchtfeld-Erzeuger und Voraussetzungsprüfung | `js/mattbilder.js` |
| 63ece44 | Mattturm: erst Schach und Matt zeigen, dann üben; Patt und Umwandlung später | `js/content-k5.js`, `js/k5.js`, `js/kompetenzen.js`, `tests/durchspiel.js` |
| 628619e | Tests: Fachtests für den Mattturm-Pilot | `tests/test-k5-didaktik.js`, `package.json` |
| 7c3881f | Notation: „Welcher Buchstabe steht für den Springer?“ (Grammatik) | `js/notation-stationen.js` |
| ae3b387 | Zirkuswiese: Im Gabel-Einstieg gewinnt jede Gabel wirklich Material | `js/taktik.js`, `js/taktik-stationen.js`, `js/content-k7.js`, `tests/test-k7-gabelfeld.js`, `tests/durchspiel.js`, `package.json` |
| 1a110ea | Nebelwald: Ein Mattzug lässt die Dauerschach-Station nicht mehr hängen | `js/remis-stationen.js`, `tests/durchspiel.js` |
| 4d3852e | Werkzeuge: Messskripte der unabhängigen Prüfung | `tools/pruefung/*` (14 neue Dateien, vom Spiel nicht geladen) |
| 49ffff2 | Werkzeuge: Stationsprobe für Dauerschach-Kandidaten und Zählung zur Fesselung | `tools/pruefung/*` (2 neue Dateien, Liesmich ergänzt) |
| (letzter Commit, Betreff „Doku: …“) | Prüfbericht, Befundmatrix, Pilot-Beschreibung, Teilberichte, Protokolle | `docs/pruefungen/fable-2026-12-04*` |

Die beiden letzten Commits berühren nur `tools/pruefung/` und `docs/`. Spiel und Tests sind seit 4d3852e unverändert; der Abschlusslauf in Abschnitt 5 gilt deshalb auch für den Endstand.

Gegenüber `main` ändern die Commits am Spiel und an den Tests 13 Dateien (neun unter `js/`, drei unter `tests/`, dazu `package.json`). `index.html`, `style.css`, `js/app.js`, `js/chess.js` und alle Datendateien (`js/k5-daten.js`, `js/taktik-pools.js`) sind unverändert.

## 3. Mattturm: vorher und nachher

### 3.1 Pflichtweg

| Nr. | main (5dd7957) | Pilot |
|---|---|---|
| 1 | Wo kann der König hin? | Wo kann der König hin? (mit Vorführung) |
| 2 | Matt, Patt oder nur Schach? | Grundreihenmatt (mit Vorführung) |
| 3 | Vorsicht, Patt! | Treppenmatt (mit Vorführung) |
| 4 | Springer statt Dame! | Todeskuss (mit Vorführung) |
| 5 | Grundreihenmatt | Welches Mattbild? |
| 6 | Treppenmatt | Matt, Patt oder nur Schach? (mit drei Vorführungen) |
| 7 | Kussmatt | Vorsicht, Patt! |
| 8 | Welches Mattbild? | Schachpfad 1 · Teil 1 |
| 9 | Schachpfad 1 · Teil 1 | Schachpfad 1 · Teil 2 |
| 10 | Schachpfad 1 · Teil 2 | Schachpfad 1 · Teil 3 |
| 11 | Schachpfad 1 · Teil 3 | Nicht immer die Dame! (Unterverwandlung) |
| 12 | Der gierige Baron (Partie) | Der gierige Baron (Partie) |
| 13 | Kann ich das? (Prüfung) | Kann ich das? (Prüfung) |

Bonusstationen (Ersticktes Matt, Springer und Läufer, Pfad 2 und 3, Einkasten, Mehr Matt in 1, Opernpartie) stehen an denselben Stellen wie zuvor.

### 3.2 Was sich je Station ändert und warum

| Station | Änderung | Anlass |
|---|---|---|
| `k5-flucht` | Vorführung mit drei Figuren (Turm gibt Schach, die Lupe zeigt Fluchtfelder und verbotene Felder), dann „Jetzt du!“. Die Aufgaben kommen aus einem neuen Erzeuger in drei Stufen: ein Schachgeber, Fluchtfelder sind nur leere Felder, mindestens ein verbotenes Feld als Falle. Der Satz „1 Fluchtfeld. Tippe sie an!“ ist berichtigt. | Lehrer S. 5, Bild 6 und 7: Opposition und schlagbarer Turm im Einstieg, „Lieber einfach ein Turmschach … DEMONSTRIEREN“ (H-02) |
| `k5-grundreihe` | Vorführung, dann drei Stufen: wie die Vorführung, gespiegelt mit anderer Figur, natürliche Stellung. König hinter f7, g7, h7 wie nach der Rochade. | Lehrer S. 7, Bild 12 und 13: „warum nicht einfach die Struktur einer Rochade nehmen? ÄNDERN“ (H-03) |
| `k5-treppe` | Vorführung mit zwei Türmen; Stufe 1 und 2 nur mit zwei Türmen, die Dame erst in Stufe 3. | Lehrer S. 7: „Lass doch das Kind das Gesehene wiederholen“ (H-04) |
| `k5-kuss` | Heißt jetzt „Todeskuss“; die Erklärung nennt den alten Namen einmal. Vorführung und Stufe 1 mit König, Dame und schwarzem König in einer Linie. | Lehrer S. 7 (H-08) |
| `k5-erstickt` (Bonus) | Lehrbuch-Stellungen mit natürlicher Bauernstellung (König in der Ecke, eigene Figuren davor). | Lehrer S. 7–8, Bild 14 und 15 (H-03) |
| `k5-erkennen` | Steht jetzt hinter den Mattbildern. Drei Vorführungen vor der ersten Frage: Matt, nur Schach (Luftloch), Patt. Die erste Frage ist immer ein Matt. | Lehrer S. 6, Bild 8 und 9: „zu schnell das Patt eingeführt“, „das Matt ist hier einfach eingezeichnet“ (H-01, H-02) |
| `k5-pattfalle` | Nur verschoben (hinter `k5-erkennen`). | Lehrer S. 6–7, Bild 10 (H-01) |
| `k5-pfad1-1` bis `-3` | Feste Liste von 15 Buchaufgaben statt der bisherigen Auswahl: keine braucht Abzug, Fesselung, Doppelschach oder Umwandlung; Figurenzahl 3 bis 12; Teil 1 nur Turm- und Damenmatts. | Lehrer S. 8–10, Bild 16–19 (H-05) |
| `k5-umwandlung` | Verschoben hinter den Schachpfad, Titel „Nicht immer die Dame!“. Ihr Grund ist das Patt, also muss das Patt vorher bekannt sein. | Lehrer S. 6–7, Bild 11: „Springer statt Dame ist hier auch zu früh“ (H-01) |
| Bonusaufgaben | Aufgaben, die ein späteres Motiv brauchen, tragen den Vermerk „Profi-Aufgabe“; der Tipp nennt das Motiv. | Lehrer S. 10–12 und 17 (H-07) |
| `k5-boss` | Sechs Aufgaben: zwei Mattbilder aus dem Lehrbuch, zwei leichte, zwei mittlere Buchaufgaben; keine mit späterem Motiv, höchstens 16 Figuren, keine Wiederholung aus dem Pflichtweg. Bestehensgrenze unverändert 5 von 6. | H-06 |

### 3.3 Messwerte

| Kennzahl | main | Pilot | Beleg |
|---|---|---|---|
| Pflichtaufgaben im Schachpfad 1, die Abzug, Fesselung oder Doppelschach voraussetzen | 4 von 15 | 0 von 15 | `testprotokolle/06_k5-pool-analyse.md`, `tests/test-k5-didaktik.js` |
| Prüfungen mit mindestens einer Aufgabe, die ein nicht gelehrtes Motiv braucht (20 000 Ziehungen) | 74,9 % | 0 % | wie oben |
| Prüfungen mit zwei oder mehr solchen Aufgaben (bei 5 von 6 nicht mehr zu bestehen, wenn beide misslingen) | 33,8 % | 0 % | wie oben |
| Erzeugte Lehrbuch-Stellungen: gültig, eindeutig, ohne Voraussetzungen, natürliche Struktur | nicht vorhanden | je Mattbild und Stufe 150 von 150 | `tests/test-k5-didaktik.js` |
| Fluchtfeld-Aufgaben nach den neuen Regeln | nicht vorhanden | je Stufe 300 von 300 | wie oben |
| Stationskennungen | 26 | dieselben 26 | wie oben |

Der Schachpfad 1 im Pilot (Figurenzahl je Aufgabe): 3, 4, 4, 4, 5 · 8, 6, 4, 8, 5 · 10, 9, 7, 12, 7.

## 4. Die drei Korrekturen außerhalb von Kapitel 5

### 4.1 Kapitel 7: Gabel-Einstieg ohne Könige (ae3b387, Befund H-11)

Die Stationen „Zwei auf einmal“ und „Wohin mit der Dame?“ sagten nach jeder Gabel: „Schwarz kann nur eine Figur retten.“ Gemessen an je 3000 erzeugten Stellungen stimmte das beim Springer in 47,8 % und bei der Dame in 60,8 % der Fälle nicht, weil eine angegriffene Figur wegzog und dabei die andere deckte. Von den sieben Stellungen aus der Lehrerdurchsicht (Bild 38–41, 45–47) gewinnen sechs nichts; nur Bild 41 gewinnt, wie der Lehrer schreibt.

Änderung: Der Erzeuger steht jetzt in `js/taktik.js` (`Taktik.genGabelfeld`) und lässt nur Stellungen zu, in denen jede Gabel bei bester Verteidigung mindestens zwei Bauerneinheiten gewinnt (`Taktik.gewinnNachGabel`). Der Springer gabelt nur noch Turm und Dame. Mit Läufer als Ziel blieben in einer Gegenprobe 26 von 3000 Stellungen (0,9 %) ohne Gewinn, weil der Springer nach dem Schlagen am Rand gefangen wurde. Die Einführungstexte nennen jetzt die Bedingung.

Nachher: 0 von 3000 Stellungen je Station ohne Gewinn (`testprotokolle/14_k7-gabelfeld-pilot-gegenprobe.md`). Rundenzahl, Wertung und Kennungen sind unverändert.

### 4.2 Kapitel 9: Hänger in der Dauerschach-Station (1a110ea, Befund B-05)

Setzte das Kind in `k9-dauerschach` mit einem Schach matt, suchte das Skript eine Antwort des Barons, fand keine und blieb mit einem Fehler stehen; auch „Neu“ half nicht. Der Teilbericht B hat das mit der Vorratsstellung 4 nachgestellt (De7+ Kh8 Df8#), ich habe die Stelle im Code nachvollzogen.

Änderung: Ein Matt zählt als gelöst („Matt! Das ist sogar noch besser als ein Remis.“), die Station läuft weiter. Nachgestellt mit demselben Skript: kein Fehler mehr, Zähler springt auf die nächste Aufgabe. Dazu ein neuer Abschnitt in `tests/durchspiel.js`.

Nicht behoben sind die inhaltlichen Mängel dieser Station (B-01 bis B-04): Nach dem Teilbericht B sind fünf der zwölf Vorratsstellungen kein Dauerschach (drei davon, Nr. 1, 6 und 10, habe ich mit einer eigenen Rechnung bestätigt), und „fünf Schachs sind Remis“ ist keine Schachregel. Das braucht eine Entscheidung und einen neuen Vorrat.

### 4.3 Kapitel 1: Grammatik (7c3881f, Befund A-07)

„Welcher Buchstabe steht für der Springer?“ heißt jetzt „… für den Springer?“; die Form wird je Figur gebildet (den König, die Dame, den Turm, den Läufer, den Springer, den Bauern).

## 5. Tests

Ausgeführt am 4. Dezember 2026 unter Windows 11 mit Node 22.17.1. Protokolle im Ordner `testprotokolle`.

| Lauf | Befehl | Ergebnis | Protokoll |
|---|---|---|---|
| Testkette auf main | `npm test` | Exitcode 0 | `01_npm-test_main_5dd7957.log` |
| Browser-Tests auf main | `npm run test:browser` | Exitcode 0; Rauchtest 244 OK, Durchspiel 59 OK; 388 s | `03_test-browser_main_5dd7957.log` |
| Testkette auf dem Pilot-Zweig | `npm test` | Exitcode 0; 8 bestandene node-Tests und 290 OK-Zeilen, 0 FEHL | `10_npm-test_pilot.log` |
| Browser-Tests auf dem Pilot-Zweig | `npm run test:browser` | Exitcode 0; Rauchtest 244 OK, Durchspiel 72 OK, 0 FEHL | `11_test-browser_pilot.log` |
| Abschlusslauf auf dem festgeschriebenen Stand 4d3852e | `npm test`, danach `npm run test:browser` | beide Exitcode 0; 8 bestandene node-Tests und 290 OK-Zeilen, 0 FEHL; Rauchtest 244 OK, Durchspiel 72 OK, 0 FEHL | `18_abschluss_npm-test_4d3852e.log`, `19_abschluss_test-browser_4d3852e.log` |

Neu im Pilot:

- `tests/test-k5-didaktik.js` (87 Prüfungen): Reihenfolge und Kennungen, Erkennung der Voraussetzungen an bekannten Stellungen (darunter Bild 18, 19, 20 und 23 der Lehrerdurchsicht), jede Lehrbuch-Stufe, Fluchtfeld-Erzeuger, Pflichtweg, Prüfungsvorrat, Vergleich mit dem alten Stand.
- `tests/test-k7-gabelfeld.js` (20 Prüfungen): eine eigene Vollsuche als Maßstab, unabhängig von der Funktion im Spiel; die sieben Stellungen der Lehrerdurchsicht; je Station 1500 erzeugte Stellungen; Vergleich mit dem alten Erzeuger.
- `tests/durchspiel.js`: 13 zusätzliche Prüfungen im Browser-Nachbau (Vorführungen im Mattturm, erste Aufgaben, Prüfung ohne Voraussetzungen, Gabel-Rückmeldung, Mattzug in der Dauerschach-Station).

Zwei Läufe sind fehlgeschlagen oder wurden verworfen, beide wegen eigener Fehler in den Prüfmitteln, nicht wegen des Spiels:

- Ein Browser-Lauf brach mit einem Syntaxfehler in meinem neuen Testabschnitt ab (ein verlorener Rückstrich in einem Suchmuster). Berichtigt und wiederholt; das Protokoll 11 zeigt den wiederholten Lauf.
- Meine erste Gegenprobe zum Dauerschach-Vorrat war falsch: Der Merkschlüssel ließ leere Felder weg, verschiedene Stellungen fielen zusammen. Die Ergebnisse sind gelöscht und nirgends verwendet. Die berichtigte Gegenprobe steht in den Protokollen 15 und 15b.

Von Hand im Browser angesehen (eingebauter Browser, lokaler Server, eine Fenstergröße): Kapitelübersicht mit neuer Reihenfolge, `k5-flucht` (Vorführung, erste Aufgabe, Meldung bei falschem Feld), `k5-grundreihe` (Vorführung, drei Aufgaben bis zur Ergebnis-Karte), die Vorführungen von `k5-treppe` und `k5-kuss`, die drei Vorführungen von `k5-erkennen`, die erste Aufgabe von `k5-pfad1-1`.

## 6. Was der Pilot nicht leistet

- Kein Kind hat ihn gespielt. Ob die Vorführungen verstanden werden und die Texte die richtige Länge haben, zeigt erst die Klasse.
- Die neuen Texte stammen von mir und sind nicht vom Lehrer gegengelesen.
- Vorlesen, Tablet und kleine Bildschirme sind nicht geprüft.
- Der Prüfungsvorrat ist klein: 9 leichte und 6 mittlere Buchaufgaben. Wer die Prüfung wiederholt, sieht bald dieselben Aufgaben (H-19).
- `k5-leicht` (Bonus) nutzt weiter den alten Zufallserzeuger (H-10).
- Damenmatt und Turmmatt in Phasen, wie der Lehrer sie auf S. 13–16 beschreibt, sind nicht gebaut (H-09).
- Die Titel „Der gierige Baron“ und „Das Finale in der Oper“ sind unverändert, obwohl sie dem Masterkonzept widersprechen (C-01, C-02); das ist eine Entscheidung des Lehrers. Ein fertiger Textvorschlag steht in Abschnitt 9.
- Die Taktikvorräte von Kapitel 7 bis 10 sind unverändert. Die Auffälligkeiten stehen in der Matrix (H-12 bis H-16, D-15).

## 7. Entscheidungen zum Pilot

1. Bleibt der Name „Todeskuss“? (Zurück zu „Kussmatt“ ist eine Zeile.)
2. Bleibt „Nicht immer die Dame!“ Pflicht? Ich empfehle ja, aber an der neuen Stelle: Die Umwandlung in eine andere Figur gehört zum Stoff des Bauerndiploms, braucht aber das Patt als Begründung.
3. Soll Pfad 3 (10 von 15 Aufgaben mit späterem Motiv) hinter Kapitel 8 wandern, oder genügt der Vermerk „Profi-Aufgabe“?
4. Kapitel 7: Ist es recht, dass der Springer im Einstieg nur Turm und Dame gabelt?
5. Kapitel 9: Ist der Satz „Matt! Das ist sogar noch besser als ein Remis.“ recht?
6. Opernpartie und Seekadettenmatt: Rahmung nach Abschnitt 9 übernehmen, kürzen oder ersetzen?

## 8. Übernehmen, einzeln übernehmen, verwerfen

Der Zweig liegt im lokalen Klon `D:\TempSchach2\Kat-Attack`. Zusätzlich gibt es im Ordner `pilot` der Übergabe ein Git-Bündel und eine Patch-Serie. Kein Schritt hier veröffentlicht etwas.

Aus einem anderen Klon des Repositorys den Zweig holen:

```powershell
git fetch "D:\TempSchach2\ergebnisse\pilot\kat-attack-pilot.bundle" review/fable-didaktik-pilot:review/fable-didaktik-pilot
```

Zweig ansehen und prüfen:

```powershell
git switch review/fable-didaktik-pilot
```

```powershell
npm install
```

```powershell
npm test
```

```powershell
npm run test:browser
```

Einzelne Commits übernehmen (`git cherry-pick <Commit>`): 63ece44 braucht 6c49e55, 628619e braucht beide. ae3b387 und 1a110ea hängen fachlich an nichts; sie berühren aber `tests/durchspiel.js` und `package.json`, dort kann beim Einzel-Übernehmen ein kleiner Konflikt entstehen.

Verwerfen: Der Zweig ist nirgends eingebunden. Wer ihn nicht will, löscht ihn; `main` und die veröffentlichte Fassung sind unberührt.

## 9. Angeboten, nicht eingebaut: Text für die Opernpartie

Die Bonusstation `k5-oper` heißt heute „Das Finale in der Oper“ und lässt Mira eine Partie „gegen den Baron“ gewinnen. Gespielt wird Morphys Opernpartie von 1858. Nach dem Masterkonzept hat Mira ihre letzte Partie gegen den Baron verloren, und das Wort Finale gehört der Partie in Kapitel 10. Der Teilbericht C schlägt vor, nur die Textfelder zu ändern; Kennung, Zugfolge und Ablauf bleiben:

- Titel: „Die Opernpartie“
- Einführung: „Mira zeigt dir eine berühmte Partie: Paul Morphy spielte sie 1858 in der Oper von Paris. Spiel sie nach, du ziehst für beide Seiten.“
- Kommentare: „Morphy spielt Weiß. Achte genau auf die Buchstaben!“ · „Schwarz tauscht den Läufer gegen den Springer. Morphy holt dafür seine Dame ins Spiel.“ · „Morphy bringt eine Figur nach der anderen heraus. Schwarz verliert Zeit.“ · „Morphy opfert seinen Springer! Er will die Linien öffnen.“ · „Noch ein Opfer! Morphy gibt einen Turm, damit der andere kommen kann.“ · „Und jetzt das Schönste: Morphy opfert sogar seine Dame!“
- Schluss: „Matt! Morphy hat Springer, Turm und Dame geopfert und trotzdem gewonnen, weil seine Figuren schneller im Spiel waren.“

Der Lehrer überlegt außerdem, die Partie zu kürzen oder zu ersetzen (S. 17). Deshalb ist nichts davon eingebaut.
