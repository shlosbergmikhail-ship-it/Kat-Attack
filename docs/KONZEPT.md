# Cat-Attack – Konzept (Verweis und Kernentscheidungen)

Das vollständige, aktuelle Konzept liegt als Dokument hier (auch als PDF exportierbar):
https://claude.ai/artifact/CFAV56q35h5CXcuc5J8Bdu

Stand: 24.11.2026 (Ziel neu gefasst; das Konzept-Dokument erwähnt noch die SchachUniversität, das ist überholt)

## Rahmen (vom Lehrer, 23./24.11.2026)
- Bayern. Klassen bis 30 Kinder.
- Schach 45 min pro Woche, erteilt als 90 min alle zwei Wochen (etwa 19 Termine pro Schuljahr, rund 28 Stunden).
- Cat-Attack ist eine Ergänzung zum Unterricht, nicht an Termine gebunden: freies Tempo, keine Etappen-Fristen, kein Pflichtpensum pro Woche. Die Kinder bringen sich damit vieles selbst bei, der Lehrer begleitet.
- Rolle des Lehrers: Struktur, Hinweise, Ratschläge, Überprüfung, Live-Schach, Turniere, Förderung.
- Bauweise: keine festen Arbeitszeiten. Programmiert wird von Claude; der Lehrer entscheidet, prüft und testet, wann er Zeit hat. Engpass ist damit nicht die Programmierzeit, sondern Lehrer-Zeit für Entscheidungen und Tests, Grafiken (Scenario) und Schul-Klärungen.
- Keine Eile: Start mit der neuen Klasse 5 im September 2027. Die heutigen Fünftklässler nutzen Cat-Attack nicht; Klasse-6-Inhalte werden erst für 2028/29 gebraucht und im Schuljahr 2027/28 gebaut.
- Nächster Schritt geplant: erneute Prüfung durch den Schwager mit Claude Fable – diesmal mit vollständigem Konzept, chess.js, Import-Skript, LIESMICH des Schachpfads, erstem Prüfbericht und gezielten Fragen. Vorher Konzept-Dokument aktualisieren.

## Kernentscheidungen
- Name: Cat-Attack. Kostenloses Schach-Lernprogramm nur für die eigenen Schachklassen (5. und 6. Klasse), keine Konkurrenz zu anderen Anbietern. Eigenständiges Projekt, kein Bezug zur SchachUniversität.
- Ziel am Ende des Programms: Die Kinder lösen Taktikaufgaben mit 3 Zügen Tiefe (= 3 Halbzüge, ich–Gegner–ich, wie im Schachpfad), kennen die gängigen Mattmotive und können ganze Partien spielen.
- Lernprogramm statt Aufgabensammlung.
- Leitlinie Mittelweg: zwischen ChessMatec (Kindergarten) und Lichess-Lernbereich (nüchtern). Das Rad wird nicht neu erfunden: Was funktioniert, wird übernommen.
- Grundlagen selbst lernen: Kapitel 1–3 (Ziehen, Schlagen, Mini-Partien) lernen die Kinder selbstständig mit Cat-Attack, auch zu Hause; ab Kapitel 4 (Schach, Matt, Patt) Einführung im Unterricht. Dafür: Vorführung statt Text, Hilfen schrittweise abbauen (erst erlaubte Felder leuchten, dann nur nach Fehler, dann roter Pfeil als Fehlererklärung), Tipp nach 2 Fehlversuchen, „Kann ich“-Prüfung (3 ohne Hilfe), Sonderregeln als eigene Mini-Stationen, Einstiegstest zum Überspringen, Mini-Partien bleiben frei spielbar, Grundlagen-Stand im Lehrerbereich.
- Normales 8×8-Brett von Anfang an; Reduktion über wenige Figuren und Ziele.
- Kapitel 1 (Ziehen): pro Figur 3–4 Stationen: 1× Lernen (Fische sammeln, Pfeil als Hilfe), 2–3× Festigen (Mäusejagd, Zeitrennen mit Wasserpfützen, Rasenmäher/Pawn Mower, Zielfeld-Rennen, dunkles Labyrinth); Pferdeäpfel beim Springer, Bauernkloppen beim Bauern.
- Kapitel 2: Schlagen und Beschützen nach Lichess-Art (ruhende Figuren, rote Bedrohungspfeile), dann Armee gegen Armee nach ChessMatec-Art (Schwarz schlägt zurück).
- Kapitel 3: Mini-Partien ohne König mit Bauern auf beiden Seiten; Dame/zwei Türme gegen 8 Bauern. Regel ohne König: alle gegnerischen Figuren schlagen oder Bauer auf letzte Reihe; wer nicht ziehen kann, verliert.
- Kapitel 4: Ziel angreifen (Zielscheibe) → Schach geben (sicheres Schach, Blitz-Effekt) → aus dem Schach heraus (wegziehen/dazwischen/schlagen), jeweils auch als Blitz-Runde mit live erzeugten Stellungen.
- Danach: Schachpfad-Stationen 01–24 (Matt in 1, Material gewinnen, Doppelangriff, Fesselung, Matt in 2) im Programm; Zwischen-Mixe; Aufgaben ergänzend aus Lichess-Datenbank und eigenen Generatoren.
- Klasse 6: kurze Wiederholung, Kombinationen (Schachpfad 28–45), „Für Starke“ bleibt auf Lichess.
- Herzen (5 pro Serie), Sterne, Fische, Sammelkarten, eigene Katze auswählen + Zubehör (alle Katzen in gleicher Haltung).
- Kapitel-Landkarten mit Weg und Stationen; Grafiken später mit Scenario: Stil zuerst, feste Formate/Dateinamen, kein Text im Bild, Stationspositionen getrennt vom Bild.
- Web-App, Touch zuerst, Anmeldung mit Klassencode (z. B. 5B-08), keine Namen auf dem Server, Lehrer-Übersicht, Tafel-Modus später.
- Zeitplan: Konzept bis Dez 2026, Stil Dez–Jan, Testversion bauen Jan–Apr, Test mit Schülern Mai–Jun 2027, Start Sept 2027 (nur neue Klasse 5).
- Technik: Schachregeln, Computergegner (3 Stärken), Partien ohne König, Pferdeäpfel und alle Aufgaben-Generatoren sind programmiert und getestet: claude/code/chess.js

## Schachpfad auf Lichess (private Studien von mazaj1)
- PGN-Archiv „Schachpfad_PGN_20261124.zip“ vom Lehrer (69 Dateien + Gesamtdatei + LIESMICH). 64 Stationen + Start + 4 Etappentests, 2.931 Aufgaben.
- Bücher (8 Bände): Iwaschtschenko, Sbornik schachmatnych kombinazij (1988) – 1.106 Aufgaben; Chanukow, Mat w dwa choda (2011) – 514; Kostrow, Schachmatny reschebnik (2013/14), 6 Bände – je gut 200.
- Etappen: 1 Grundlagen (01–06), 2 Taktik (07–13), 3 Matt in 2 (14–27), 4 Kombinationen (28–45), „Für Starke“ (46–64). Jede Station: Intro-Kapitel, Gamebook-Aufgaben, die letzten 5 (⭐ Schnelltest) als Überspring-Test.
- Lösungslänge: 3 Halbzüge 55 %, 1 Halbzug 26 %, 5 Halbzüge 9 %, 7+ 8 %. „3 Züge Tiefe“ = 3 Halbzüge.
- Entscheidung 23.11.2026: Stationen 01–24 ins Programm, 28–45 später für Klasse 6, 46–64 bleibt auf Lichess. Maximal Mögliches aus den Büchern verwenden; die Schule klärt das Urheberrecht; notfalls Aufgaben wieder herausnehmen. Darum hat jede Aufgabe ein Quellenfeld.

## Import-Skript (claude/code/import-pfad.js, 24.11.2026)
- Liest die PGN-Dateien, prüft jede Lösung mit den Regeln aus chess.js (Regelteil als rules.js) und schreibt JSON: Station, Buch, Nummer, Thema, Schnelltest, FEN, Lösung (UCI), Quellenart, Stockfish-Hinweis, bei Matt in 1 alle Mattzüge.
- Ergebnis: 2.931 Aufgaben, alle Züge legal; 751 Lösungen laut Kommentar von Stockfish.
- Fehler (auch in Lichess korrigieren): Iwaschtschenko Nr. 33 (Station 01): notiert 1. Nxe5, richtig 1. Ng5#. Iwaschtschenko Nr. 64 (Station 02): kein Matt in 1 in der Stellung – Stellung mit Buch vergleichen.
- Matt in 1 mit zwei Mattzügen: Nr. 25, 77, 122 (beide gelten lassen).
- 71 Matt-in-2-artige Aufgaben enden nicht im Matt (57 nur Schlüsselzug) – Fortsetzung ergänzen.
- Quellenarten: Kostrow 759 Partie / 498 Lehrbeispiel / 14 Eröffnung; Chanukow 282 / 127 / 105 ohne Angabe; Iwaschtschenko 1.106 ohne Angabe.

## Prüfung durch Fable
- 23.11.2026: Ergebnis liegt vor (PDF, 27 Punkte). Kernaussage: Aufbau bis Matt in 1 trägt; danach fehlen Taktik-Leiter, benannte Mattbilder und der Weg zur ganzen Partie; Aufwand zu stark auf Kapitel 1 und Belohnungen. Schlanke Testversion bis Mai.
- Die Prüfung kannte nur die Zusammenfassung. Im Dokument schon (teilweise) gelöst: Figurenwerte, Passwort zum Code, Freischalten durch Lehrer, Grundstellung/Felder-Quiz, Figurenreihenfolge.
- Perft-Test chess.js: alle 6 Standardstellungen exakt. Lücken: keine dreifache Stellungswiederholung; K+L gegen K+L gleichfarbig nicht als Remis erkannt.
- Durch den Schachpfad sind die meisten von Fable vermissten Taktik-Kapitel abgedeckt. Noch selbst zu bauen: Patt/Remis, Mattbilder mit Namen, Partie-Leiter, Eröffnungsregeln, Endspiel.
- Weil Cat-Attack freie Ergänzung ist: keine Etappen-Fristen; wichtig bleiben Aufwärm-Mix gegen das Vergessen, keine Sackgassen beim Selbstlernen, Lehrer-Übersicht.
- Alle Rahmenfragen beantwortet (Stand 24.11.2026).

## Entscheidungen 1.12.2026 (nach didaktischer Prüfung, siehe docs/pruefungen/didaktik-umsetzung.md)
- Prüfungen: erster Versuch zählt, bestanden ab 5 von 6, bei Nichtbestehen gezieltes Nachtraining statt Herzen bzw. schwächerem Gegner.
- Miras Trainingsplatz: verteilte Wiederholung über ein Lernprotokoll je Station, Kurzmodus jeder Stationsart.
- Kapitel 5 nach Mattbildern geordnet, Schachpfad in Teilen zu 5 Aufgaben.
- Roter Faden der Geschichte: das Große Katzenturnier, Stempel im Turnierpass für jede Kapitelprüfung. Abzeichen für Fähigkeiten.
- Kapitel 4 bekommt die Gruppe „Die Könige treffen sich nie“ (nach Fritz & Fertig): „Könige auf Abstand“ (Fische sammeln neben einem stehenden schwarzen König) und „Königsduell“ (auf die letzte Reihe kommen, der schwarze König verteidigt fehlerfrei, vollständig vorausberechnet; lehrt nebenbei die Opposition). Ziel ist eine ganze Reihe, weil ein einzelner König ein einzelnes Feld für immer bewachen kann.
- Weitere Ideen nach Fritz & Fertig (nur Aufbau und Didaktik, keine Texte, Figuren oder Bilder): „Nutze den Fehler!“ im Königsduell (absichtliche Fehler des Computers wie beim Sumospiel), Hinweis bei Umwegen; Patt als eigener Baustein in Kapitel 5 („Matt, Patt oder keins?“, „Vorsicht, Patt!“); „Maus in der Falle“ (Figuren fangen) in Kapitel 2; Einkasten (Damen- und Turmmatt mit sichtbarem Kasten) als Profi-Bonus in Kapitel 5; Druckseite „Das kann ich schon“; Stempel und Abzeichen antippbar.
- Offen zur Entscheidung: eigenes Katzenbild für „Die Könige treffen sich nie“, König als erste Figur in Kapitel 1, Abgleich von Klasse 5 mit dem Bauerndiplom des DSB.
- Nach dem Testbericht (siehe docs/pruefungen/testbericht-2026-12-01-umsetzung.md): drei Versuche pro Aufgabe statt Herzen, 9 Leben in Blitz-Runden; Kapitel 5 auf 11 Pflichtstationen gekürzt; Bauer bleibt letzte Figur, Fische und Mäuse getrennt; in jedem Ort eine Katze, der der Baron Ärger gemacht hat, ihr Dank ist der Stempel; Merksatz „Zwischen zwei Königen bleibt immer ein Feld frei, sonst gibt’s Fauchkrach!“.
- Ausrichtung an DSJ-Curriculum Schach (docs/CURRICULUM-ABGLEICH.md); Ziel am Ende von Klasse 5: Bauerndiplom des DSB, Klasse 6: Turmdiplom. Einkasten wird Pflicht in Kapitel 10 (Endspiele).

## Entscheidungen 1.12.2026 (Vorbereitung auf das Bauerndiplom)
- Notation wird über die Kapitel verteilt gelernt: Kapitel 1 Figurenbuchstaben, „Stellung aufbauen“ nach Text (Schreibweise wie in den Diplom-Aufgaben: „Weiß: Kg1, Tf1, Bauern f2, g2“) und „Wie viele Felder?“; Kapitel 2 Züge lesen und aufschreiben (mit x); Kapitel 4 Züge mit +, #, 0-0, 0-0-0, e.p. und Umwandlung.
- Rochade und en passant sind Pflicht in Kapitel 4, mit Regelfragen wie im Diplom: keine Rochade im Schach oder über angegriffene Felder, der Turm darf über ein angegriffenes Feld; en passant nur sofort.
- Umwandlung mit Figurenwahl. Station „Springer statt Dame!“ in Kapitel 5: zweimal Dame wäre Patt (Turm nehmen), viermal setzt nur der Springer matt.
- Partien nachspielen mit Partieformular, Mira erzählt: „Die Falle mit der Dame“ (Seekadettenmatt, Pflicht in Kapitel 5) und „Morphys Partie in der Oper“ (Morphys Opernpartie, Bonus). Den Mattzug findet das Kind am Ende selbst.
- Die Aufgabenblätter des DSB liegen nicht im Repository; übernommen sind nur die Aufgabentypen, in eigenen Worten.

## Entscheidungen 1.12.2026 (Kapitel 6 „Der Fischmarkt“, nach Fritz & Fertig)
- Kapitel 6 ist jetzt „Der Fischmarkt“ (Figurenwerte); der Doppelangriff rückt nach Kapitel 7. Ortskatze: Marktfrau Makrele. Der Baron hat alle Figuren aufgekauft und verlangt Wucherpreise; wer die echten Preise kennt, verdirbt ihm das Geschäft.
- Werte in Fischen: Bauer 1, Springer und Läufer 3, Turm 5, Dame 9, König unbezahlbar.
- Stationen: Was kostet was?, Wer hat mehr Fische?, Um wie viel?, Guter Tausch?, Genau passend (einkaufen ohne Wechselgeld), Kleiner und Großer Markttag (eigene Armee für 10 bzw. 20 Fische kaufen und aufstellen, der Baron bekommt eine gleich teure Zufallsarmee; nach 15 bzw. 20 Zügen gewinnt, wer mehr Fische auf dem Brett hat, Matt gewinnt sofort), Prüfung mit sechs Rechenaufgaben (erste Antwort zählt).
- Fischkonto: Jeder Stern bringt einen Fisch, nur einmal je Stern. Ausgeben kann man die Fische an den Spielautomaten (Bonus): Fischregen (3), Zufallsarmee (4), Großer Einkauf mit 30 Fischen (5). Automaten-Spiele geben keine Sterne.

## Entscheidungen 3.12.2026 (nach dem Prüfbericht von Claude Fable)
- Testmodus nur mit Lehrer-Code (`?test`, Code einmal je Gerät). Ohne Zusatz spielt man frei wie die Kinder.
- „Armee 3“ ist Bonus. Die Prüfung von Kapitel 4 bleibt bei Schach geben und abwehren; Rochade, en passant und Notation kommen in die Probe zum Bauerndiplom.
- Schwarze Wachen erst ab der zweiten Turm-Station.
- Neue Station „Wer ist bedroht?“ (Fritz & Fertig): auf Zeit alle bedrohten Figuren antippen; Bonus in Kapitel 2 und Spielautomat „Bedroht-Blitz“.

## Entscheidungen 3.12.2026 (Kapitel 7–10, Bauerndiplom abgeschlossen)
- Orte und Ortskatzen: 7 Zirkuswiese (Akrobatin Pirouette, Gabel = zwei Bälle jonglieren), 8 Sternwarte (Professorin Komet, Linien hinter Figuren), 9 Nebelwald (Försterin Moos, Remis und Rettung), 10 Das Große Katzenturnier (alle Katzen, Finale gegen den Baron, Pokal).
- Taktikaufgaben werden vorab erzeugt und geprüft (tools/gen-taktik.js → js/taktik-pools.js): genau ein Zug gewinnt Material (auch 4 Halbzüge tief), kein anderer Zug gewinnt etwas, Motiv erkannt; Matt in 2 mit genau einem ersten Zug; Dauerschach nur mit bewiesenem ewigem Schach (geschlossener Plan, js/taktik.js `ewig`) und ohne Matt in 2; zu jeder Stellung steht der Plan für die Station im Vorrat (seit Dezember 2026, Befund B-01). tests/test-taktik.js rechnet alles bei jedem Lauf nach.
- Ablauf einer Taktikaufgabe: Motivzug, der Baron verteidigt sich bestmöglich, dann holt das Kind den Gewinn (bzw. setzt matt). In Prüfungen zählt nur der erste Zug.
- Schwarz am Zug: Brett gedreht, Aufgaben gespiegelt (Kapitel 9 und Schäfermatt in Kapitel 10).
- Kapitel 10: Damen- und Turmmatt sind Pflicht; „Die ganze Partie“ (der Baron gibt bei 10 Fischen Rückstand auf); Finale mit Aufgaben aus allen Kapiteln; Probe-Bauerndiplom als Bonus mit Auswertung für die Lehrkraft.

