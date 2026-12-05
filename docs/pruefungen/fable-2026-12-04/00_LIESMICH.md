# Kat-Attack – Übergabe der unabhängigen Prüfung (Stand 5. Dezember 2026)

Diese Datei ist der Einstieg für die Lehrkraft und für den Claude, der weiterarbeitet. Die Prüfung ist abgeschlossen; alle unten genannten Dateien liegen vor.

Geprüft wurde der Hauptstand `main`, Commit 5dd7957 vom 3. Dezember 2026. Er ist bytegleich mit der Live-Fassung (39 von 39 Dateien, Protokoll 12). **Am Repository auf GitHub und an der Live-Fassung wurde nichts geändert: kein Push, kein Merge, keine Veröffentlichung.** Alle Änderungen liegen nur lokal.

## Leseweg

| Wenn Sie wissen wollen … | lesen Sie |
|---|---|
| das Urteil in zwei Seiten | [01_Gesamtbericht.md](01_Gesamtbericht.md), Abschnitt 0 |
| was aus jeder Ihrer Anmerkungen geworden ist | Gesamtbericht, Abschnitt 4 (54 Tabellenzeilen, je mit Urteil und Begründung) |
| was Sie entscheiden müssen | Gesamtbericht, Abschnitt 9 (jede Frage mit Empfehlung) |
| was als Nächstes zu tun ist | Gesamtbericht, Abschnitt 10 |
| was der Pilot ändert und wie man ihn übernimmt | [03_Pilot.md](03_Pilot.md) |
| den Beleg zu einem einzelnen Befund | [02_Befundmatrix.md](02_Befundmatrix.md) (dieselbe Tabelle als `02_Befundmatrix.csv` für Excel) |

## Was vorliegt

| Datei oder Ordner | Inhalt |
|---|---|
| `01_Gesamtbericht.md` | Urteil, fünf Risiken, Bestandsaufnahme, Kapitel 1–8 mit jeder Anmerkung einzeln, Prüfliste für Kapitel 9, 10 und Probe-Diplom, Geschichte mit Umsetzungsplan, Technik, Pilot, Entscheidungen, Reihenfolge |
| `02_Befundmatrix.md` / `.csv` | 139 Befunde (dazu ein verworfener) mit Quelle/Seite, Station/Datei, Ist, Problem, Soll, Priorität, Aufwand, Abhängigkeit, Abnahmetest, Status. P0: 4 · P1: 25 · P2: 48 · P3: 31 · P4: 28 · P5: 3. Zwölf Zeilen sind im Pilot umgesetzt. Am Ende 44 Punkte „Gut – erhalten“. |
| `03_Pilot.md` | Pilot Mattturm und drei kleine Korrekturen: vorher/nachher, Messwerte, Tests, Grenzen, Befehle |
| `rohbefunde/` | die vier Teilberichte im Wortlaut: A (Kapitel 1–4), B (Kapitel 6, 9, 10, Bauerndiplom), C (Geschichte), D (Technik) |
| `testprotokolle/` | Protokolle 01–21: Tests auf main und auf dem Pilot, eigene Messungen, Vergleich Live gegen Repository, Kandidat für Miras Stellung |
| `daten/` | Auswertung je Aufgabe (Mattaufgaben Kapitel 5, Taktikvorräte) als JSON |
| `pilot/` | `kat-attack-pilot.bundle` (Git-Bündel des Zweigs) und `patches/` (ein Patch je Commit) |
| `..\werkzeug\` | alle Messskripte; `baue-matrix.js` erzeugt die Matrix neu |
| `..\Kat-Attack\` | lokaler Klon, Zweig `review/fable-didaktik-pilot`, neun Commits auf main 5dd7957. Die Dokumente liegen dort zusätzlich unter `docs/pruefungen/fable-2026-12-04/`, die Messskripte unter `tools/pruefung/`. |
| `..\Kat-Attack-pruefkopie\` | unveränderte Kopie des Hauptstands, an der gemessen wurde |

## Die fünf größten Risiken (Kurzfassung)

1. **Das Spiel behauptet Dinge, die auf dem Brett nicht stimmen.** Erzeugte Aufgaben werden mit denselben Kriterien getestet, mit denen sie erzeugt wurden. Gabel-Einstieg Kapitel 7: 47,8 % bzw. 60,8 % ohne Gewinn (im Pilot behoben, H-11). Spieß-Einstieg Kapitel 8: 3000 von 3000 ohne Gewinn (H-17, offen). Fesselung: Merksatz in 16,0 % falsch (H-18), dazu ein falscher Regelsatz (H-20). Dauerschach Kapitel 9: 5 von 12 Stellungen sind keines, dazu die erfundene Regel „fünf Schachs sind Remis“ (B-01, B-03).
2. **Prüfungen und Sterne belegen das Können nicht.** Die Prüfung von Kapitel 1 besteht man mit „nur das Tier antippen“ in 200 von 200 Fällen (A-01); das Remis-Quiz verrät die Antwort über das Zugrecht (B-09).
3. **Der Lernweg hängt an Siegen und an der letzten Station.** Kapitel 6 und 10 öffnen ihre Prüfungen erst nach gewonnenen Partien (B-13, B-18, B-19); jede Station hinter einer Kapitelprüfung sperrt das Folgekapitel (D-04).
4. **Fortschritt kann im Schulbetrieb verloren gehen.** Ein Profil je Browser, Speichern scheitert stumm, keine Versionsnummer (D-01 bis D-03).
5. **Die Geschichte widerspricht dem Masterkonzept, und ihr Höhepunkt hängt an einer Partie, die es nicht gibt** (C-01, C-06 bis C-08, C-21). Ein nachgerechneter Kandidat für Miras Stellung steht im Gesamtbericht, Abschnitt 6.4. Er ist nicht eingebaut.

Außerhalb der Rangfolge: Die Rechte an den 131 Buchaufgaben und die Lizenz der Figurenbilder muss die Schule klären (D-31).

## Den Pilot ansehen

Der Pilot läuft als lokale Seite. Der Browser speichert je Adresse getrennt; Ihr Spielstand auf der Live-Seite bleibt unberührt.

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory D:\TempSchach2\Kat-Attack
```

Danach im Browser `http://127.0.0.1:8765/` öffnen. Der Lehrerzugang funktioniert wie auf der Live-Seite, mit demselben Zusatz an der Adresse. Beenden mit Strg+C.

## Für den Claude, der weiterarbeitet

**Ausgangslage.** Arbeitsordner ist `D:\TempSchach2\Kat-Attack` auf dem Zweig `review/fable-didaktik-pilot`. `git status` ist leer. Der Zweig existiert nur lokal. Ob und wie er ins Repository kommt, entscheidet die Lehrkraft (Gesamtbericht, Abschnitt 9.1, Frage P0).

**Regeln.**

- Kein Push auf `main`, kein Merge, keine Veröffentlichung ohne ausdrückliche Entscheidung der Lehrkraft.
- Kennungen von Stationen nie umbenennen. Die Prüfung bleibt die letzte Station jedes Kapitels, solange D-04 nicht behoben ist.
- Jeder neue oder geänderte Erzeuger bekommt einen Test mit einer unabhängigen Rechnung. Muster: `tests/test-k7-gabelfeld.js`.
- Der Code des Lehrerzugangs steht in keinem Dokument dieser Übergabe und gehört in keines. Er ist kein Schreibzugang.
- Die vorgeschlagene Stellung für Miras Partie (Abschnitt 6.4) wird erst eingebaut, wenn die Lehrkraft sie geprüft und freigegeben hat.
- Keine erfundenen Testergebnisse: Was nicht ausgeführt wurde, heißt „nicht ausgeführt“.

**Erste Schritte nach der Entscheidung über den Pilot** stehen im Gesamtbericht, Abschnitt 10. Stufe 0 braucht keine weitere Entscheidung.

**Befehle** (im Ordner `D:\TempSchach2\Kat-Attack`).

Abhängigkeit für die Browser-Tests einmalig holen:

```powershell
npm install
```

Testkette:

```powershell
npm test
```

Browser-Tests (mehrere Minuten; auf dem Hauptstand waren es 388 Sekunden):

```powershell
npm run test:browser
```

Den Zweig aus dem Bündel in einen anderen Klon holen:

```powershell
git fetch "D:\TempSchach2\ergebnisse\pilot\kat-attack-pilot.bundle" review/fable-didaktik-pilot:review/fable-didaktik-pilot
```

Eine Messung wiederholen, zum Beispiel den Spieß-Einstieg von Kapitel 8 (alle Skripte in `tools/pruefung/LIESMICH.md`):

```powershell
node tools/pruefung/pruefe-k8-linienfeld.js "" 3000
```

Eine vorgeschlagene Dauerschach-Stellung nachrechnen:

```powershell
node tools/pruefung/pruefe-kandidat.js "" "4rrk1/ppp2p1p/8/8/7Q/8/qPP2PPP/6K1 w - - 0 1" 10
```

Die Matrix nach einer Änderung an den Teilberichten neu erzeugen (im Ordner `D:\TempSchach2`):

```powershell
node werkzeug/baue-matrix.js ergebnisse/rohbefunde ergebnisse/02_Befundmatrix.md ergebnisse/02_Befundmatrix.csv Kat-Attack
```

## Was diese Prüfung nicht leistet

- Es hat kein Kind mitgespielt. Alle Aussagen zur Schwierigkeit stammen aus Messung, Codelektüre oder einfachen Modellspielern.
- Tablet, Schul-PC und die Vorlesestimme sind ungeprüft.
- Alle schachlichen Aussagen stammen aus eigenen Suchen mit den Regeln des Spiels, nicht aus einer Schach-Engine. Wo ein Ergebnis ein Beweis ist, steht es dabei.
- Die vier Teilberichte sind nur in den Punkten nachvollzogen, die die Matrix in der Spalte Status vermerkt.
- Rechte an Aufgaben und Bildern sind nicht bewertet.
