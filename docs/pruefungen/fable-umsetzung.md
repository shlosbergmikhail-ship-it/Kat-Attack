# Umsetzung des Prüfberichts von Claude Fable (3.12.2026)

Bericht: [fable-2026-12-03.md](fable-2026-12-03.md). Jeder Fund wurde nachgestellt oder am Code nachvollzogen; Regressionstests in `tests/test-fable-funde.js` und `tests/durchspiel.js`.

## Kritisch

| Fund | Stand | Was geändert wurde |
|---|---|---|
| K1 Maus in der Falle: nur mit Umwandlung lösbar | ✅ | Generator stellt keinen weißen Bauern mehr auf die 7. Reihe (`falle.js`). Test: 3.000 Aufgaben, 0 mit Umwandlung. |
| K2 „Zeig es mir“ + „Neu“: Figur blockiert | ✅ | `demoPiece` ruft nach einem Abbruch trotzdem `after()` auf, solange die Station offen ist (`app.js`). Durchspiel-Test zieht danach den Turm. |
| K3 Tipp in Armee 1–3 friert ein / „schwierig“ in der Startstellung | ✅ | Solange das Kind dem geprüften Lösungsweg folgt, kommt der Tipp sofort aus `loesung`. Nur nach einer Abweichung wird gesucht, mit 6.000 statt 60.000 Knoten; die Meldung sagt dann, dass „Neu“ und „Tipp“ den Weg von Anfang an zeigen (`k2.js`). |
| K4 Lohnt sich der Tausch?: falsche Lösungen | ✅ | Stellungen, in denen Weiß nach dem schwarzen Rückschlag noch einmal schlagen kann, werden verworfen (`k2.js`). |

## Wichtig

| Fund | Stand | Was geändert wurde |
|---|---|---|
| W1 Fehlversuche zählen als falsche Aufgaben | ✅ | Felder finden, Rochade/en passant/Umwandlung (`special`), Wo kann der König hin?, Züge lesen zählen jetzt je Aufgabe, ob der erste Versuch klappte („7 von 8 beim ersten Versuch richtig“). Die beiden Patt-Fallen in „Springer statt Dame!“ werden nicht gewertet (`falle: true`). Ein Tipp auf den König selbst ist kein Fehler. |
| W2 Erklärtexte verschwinden | ✅ | Neues Einführungsfenster mit „Los!“ für Stationen mit längerer Erklärung (u. a. Rochade, en passant, Umwandlung, Partien, Notation, Felder finden, Prüfungen, Fischmarkt; allgemein jede Erklärung über 24 Wörter). „Figuren-Buchstaben“ beginnt immer mit einer Erklär-Runde. Wartezeiten danach verkürzt. |
| W3 Markttag: Schach unsichtbar, falsche Begründung | ✅ | `playGame`: König im Schach rot markiert, „Schach! Rette deinen König.“, verbotene Züge mit der Begründung aus Kapitel 4 (Schach, Fesselung). |
| W4 Fluchtfelder mit Schlagen | ✅ | Satz im Einführungstext: Eine ungeschützte weiße Figur darf der König schlagen, das Feld zählt. |
| W5 Prüfung K4: Punkte nach unmöglichem Zug | ✅ | In Prüfungen schaltet ein unmöglicher Zug die Punkte nicht mehr ein (`k4.js`). |
| W6 Sterne trotz Lösungspfeil | ✅ | `pfeilDeckel`: Pfeil in einer Aufgabe → höchstens 2 Sterne, in mehreren → höchstens 1. Gilt für Rasenmäher, Springer-Ziele, alle Aufgabenserien aus Kapitel 4/5 (auch Schachpfad) und Vorsicht/Armee. |
| W7 Sicheres Schach oft geschenkt | ✅ | „Sicher“ heißt jetzt: danach kann Schwarz gar nichts schlagen (auch nicht die zweite Figur). Mit Turm, Läufer oder Dame muss es immer auch ein unsicheres Schach geben. Beim Springer allein geht das nicht (jedes Springerschach ist sicher). |
| W8 iPad quer | ✅ | Ab 900 px Breite im Querformat zwei Spalten: Brett links (bis 700 px), Sprechblase, Ablage und Knöpfe rechts. Nachgemessen bei 1024 × 698 an den sechs Stationen, die vorher am meisten überstanden (Stellung aufbauen, Markttag, Partie nachspielen, Züge lesen, Guter Tausch?, Königsduell): kein Scrollen mehr. Hochformat: „Fertig!“ neben den Figuren, „Fertig, los!“ im Laden; bei 768 × 954 liegt nur noch „Neu“ in „Stellung aufbauen“ unter dem Rand. |
| W9 Lücken zum Bauerndiplom | 🟡 | Umgesetzt: „Wie viele Felder?“ in der zweiten Hälfte mit eigener (versperrt) und schwarzer Figur (darf geschlagen werden); „Linie“, „Reihe“ und „rechts unten weißes Feld“ erklärt; „berührt – geführt“ in den Regeln von Kapitel 3. Offen für spätere Kapitel: Aufgaben mit Schwarz am Zug, „Finde alle …“, Remis-Arten (Dauerschach, Wiederholung, zu wenig Material), Gabel (Kap. 7), Matt in 2. |
| W10 Spielautomaten | ✅ | Rückfrage vor dem Bezahlen; bei Automaten kein „Neu“; nach Partieende ist „Neu“ gesperrt, bis die Abschlussanzeige kommt. |
| W11 Baron droht schon in der Startstellung | ✅ | Aufstellungen, in denen Schwarz (wäre er am Zug) lohnend schlagen oder matt setzen könnte, werden verworfen. Test: 150 Aufstellungen, 0 Drohungen. |

## Klein

| Fund | Stand | Was geändert wurde |
|---|---|---|
| S1 Speicherstand mit falscher Form | ✅ | `pruefeStand`: Sterne als Objekt mit Werten 0–3, `log`/`seen`/`nachtraining` als Objekte, `ausgegeben` als Zahl. Test mit 7 kaputten Ständen. |
| S2 zwei falsche Ersatz-Stellungen | ✅ | Patt-Falle: `k7/8/K7/8/8/8/8/7R w`, Lösung Th8#. Flucht: `R5k1/7p/…` mit echtem Schach. |
| S3 Einkauf: Skriptfehler bei „Neu“ nach der letzten Runde | ✅ | `draw` prüft die Runde. |
| S4 Bauern-Rasenmäher | ✅ | Beim Bauern keine Fallen verlangt; keine Maus auf der letzten Reihe. 200 Aufgaben in 14 ms. |
| S5 Mattbilder gedreht | ✅ | Die ersten beiden Grundreihen-Aufgaben wie im Lehrbuch: König auf der 8. Reihe, keine Doppelbauern, kein schwarzer Bauer auf der 2. Reihe. |
| S6 Wörter | ✅ | „letzte Reihe“ überall; „beschützen“ statt „decken“; „Tippe auf …“ als Befehl; „Linie“ erklärt; „# heißt matt (das lernst du im nächsten Kapitel)“; 50-Züge-Regel erklärt. |
| S7 Rückmeldungen, Länge | ✅ | Vage Rückmeldungen in „Maus in der Falle“ und beim Einkasten verbessert. „Armee 3“ ist jetzt Bonus (Kapitel 2 hat 16 Pflichtstationen). Die Prüfung von Kapitel 4 bleibt bei Schach geben und abwehren; Rochade, en passant und Notation kommen in die Probe zum Bauerndiplom. |
| S8 Kleine Schrift | ✅ | Koordinaten größer und kräftiger (mindestens 11 px), Stempel- und Abzeichen-Namen 13 px, Textknöpfe der Startseite 44 px hoch, Korb-Figuren 46 px. |
| S9 Einkasten mit Turm: Tipp-Pfeil 4,3 % ohne Matt | ⏳ | Noch offen. |
| S10 Notation | ✅ | „e8D“ ohne Gleichheitszeichen wird verstanden. „exd6“ ohne e.p. bleibt in „Züge aufschreiben“ falsch (Aufgabe verlangt alle Zeichen). |
| S11 Kleinigkeiten | 🟡 | Armee/Vorsicht ziehen keine Aufgabe doppelt; ein neuer Finger übernimmt, wenn kein Ziehen läuft; `playGame` nimmt bei der Rochade den Turm mit. Die schwarze Wache kommt nicht mehr in „Der Turm“. Testmodus abgesichert: ohne Zusatz spielt man frei wie die Kinder; `?test` braucht einmal je Gerät den Lehrer-Code (oder `?test=CODE`), erst dann ist alles offen. |
| S12 Code | 🟡 | Kommentar in `content-k4.js` aktualisiert. Doppelter Code bleibt vorerst. |

## Dazu am 3.12.2026: „Wer ist bedroht?“ (nach Fritz & Fertig)

Neue Stationsart `bedroht` (`js/bedroht.js`): 60 Sekunden, alle Figuren antippen, die gerade geschlagen werden könnten, egal welche Farbe und egal ob beschützt. Sind alle gefunden, kommt sofort ein neues Brett. Punkte = gefundene minus falsch getippte; Sterne ab 5/10/15. Nach einem richtigen Tipp zeigt ein roter Pfeil, wer angreift; am Ende sind die nicht gefundenen rot markiert.
- Kapitel 2, Gruppe „Angreifen und Beschützen“, als Bonus: „Wer ist bedroht?“ (7–8 Figuren, 2–4 bedroht)
- Spielautomat auf dem Fischmarkt: „Bedroht-Blitz“ für 3 Fische (9–10 Figuren, 3–6 bedroht)
- Gegenprobe: 400 Stellungen gegen die Schlagzüge beider Seiten, 0 Fehler

