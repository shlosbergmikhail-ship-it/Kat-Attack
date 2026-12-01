# Prüfauftrag für Claude Fable (Claude Code)

Stand: 1.12.2026. Auftraggeber: der Lehrer (Schulschachreferent in Bayern), der das Programm in seinen Schachklassen einsetzt. Geschrieben hat das Programm Claude Opus. Du sollst es **unabhängig prüfen**: Fehler finden, nicht loben.

## Worum es geht

„Cat-Attack“ ist ein kostenloses Schach-Lernprogramm für Schachklassen, Klasse 5 (10–11 Jahre) ab September 2027, später Klasse 6. Die Kinder spielen auf iPads, mit dem Finger. Eine Katze lernt bei Meisterin Mira Schach und sammelt Stempel für das Große Katzenturnier; der Baron von Schnurr ist der Gegenspieler. Ziel am Ende von Klasse 5: das **Bauerndiplom des DSB**, in Klasse 6 das Turmdiplom.

Es gibt 6 Kapitel (von geplant 10): Figuren, Schlagen und Beschützen, Mini-Partien, Schach, Matt in 1, Figurenwerte („Der Fischmarkt“). Bilder und Ton fehlen noch (Platzhalter), das ist Absicht.

- Repository: https://github.com/shlosbergmikhail-ship-it/Kat-Attack
- Online: https://shlosbergmikhail-ship-it.github.io/Kat-Attack/?test (Testmodus, alles offen; ✓ oben markiert eine Station als geschafft), `?kind` = so, wie Kinder es sehen
- Reiner Browser-Code ohne Build (Vanilla-JS). Aufbau siehe README.md, Entscheidungen siehe docs/KONZEPT.md.

## Einrichten

```
git clone https://github.com/shlosbergmikhail-ship-it/Kat-Attack.git && cd Kat-Attack
npm install            # nur jsdom für die Browser-Tests
npm test               # Regeln, Generatoren, Notation, Fischmarkt
npm run test:browser   # Rauchtest (jede Station öffnen) und Durchspiel-Tests in jsdom
python3 -m http.server 8000   # dann http://localhost:8000/?test
```

Bekannt: Ein Durchspiel-Test (Damenmatt mit Tipps) hängt an Wartezeiten und schlägt selten fehl. Das ist kein Programmfehler.

## Spielregeln für die Prüfung

- **Nichts am Code im Repository ändern und nichts pushen.** Eigene Prüfskripte darfst du anlegen, am besten in einem eigenen Ordner (z. B. `pruefung-fable/`), und im Bericht nennen.
- Lies vorher docs/KONZEPT.md und die Berichte in docs/pruefungen/. Was dort schon entschieden oder umgesetzt ist, bitte nicht noch einmal vorschlagen, außer du hältst es für falsch (dann mit Begründung).
- Fest entschieden und nicht Teil der Prüfung: Bilder kommen aus Scenario; drei Versuche pro Aufgabe statt Herzen; Prüfungen „erster Versuch zählt, bestanden ab n−1“; Werte Bauer 1, Leichtfigur 3, Turm 5, Dame 9.
- Bitte nichts behaupten, was du nicht nachgeprüft hast. Wenn du etwas nur vermutest, schreib „Vermutung“ dazu.

## Was du prüfen sollst

### 1. Schachliche Richtigkeit (wichtigster Teil)
- Jede **feste Stellung** in `js/content-k*.js` mit der Schachlogik nachrechnen: Ist sie legal? Stimmt die gesuchte Lösung, und ist sie die einzige, wo das behauptet wird? Stimmen Ja/Nein-Antworten bei den Regelfragen (Rochade, en passant)?
- Die **Generatoren** (`js/chess.js`, `js/mattbilder.js`, `js/einkasten.js`, `js/koenigsduell.js`, `js/falle.js`, `js/fischmarkt.js`, `js/notation-stationen.js`): Viele Aufgaben erzeugen und prüfen, ob es kaputte gibt (illegal, unlösbar, mehrere Lösungen, wo nur eine erlaubt ist, Patt statt Matt, Sackgassen).
- **Notation** (`js/notation.js`): deutsche Kurznotation (K, D, T, L, S; x, +, #, 0-0, 0-0-0, e.p., =D). Stimmt die Mehrdeutigkeit (Sbd7, T1a4)? Gibt es Züge, die falsch geschrieben oder falsch gelesen werden? Stimmen die beiden Partien in `js/content-k5.js` (Seekadettenmatt, Opernpartie Morphy 1858)?
- **Schachregeln** in `js/chess.js`: Perft gegen bekannte Werte, Sonderfälle (Rochade durch Schach, en passant mit Fesselung, Umwandlung mit Schlagen).

### 2. Alles durchspielen
- Jede Station mindestens einmal **automatisch bis zum Ende spielen** (in jsdom wie `tests/durchspiel.js`, oder im echten Browser): Bleibt etwas hängen? Gibt es Konsolenfehler? Kommt man immer zur Abschlussanzeige?
- Grenzfälle: schnell hintereinander tippen, während einer Animation tippen, „Neu“ mitten im Zug, zurück zur Übersicht und wieder hinein, Station zweimal öffnen.
- Speicherstand: Was passiert bei leerem oder kaputtem localStorage, im privaten Modus?

### 3. iPad und Fingerbedienung
- Seite in iPad-Größe öffnen (Hoch- und Querformat, z. B. 768×1024 und 1024×768), außerdem kleines Handy (375×667).
- Passt alles ohne Scrollen, was gleichzeitig sichtbar sein muss (Brett, Sprechblase, Knöpfe)? Sind Knöpfe groß genug (mindestens etwa 44 Pixel)? Ist Text lesbar? Besonders: Partieformular beim Nachspielen, „Stellung aufbauen“, Fischmarkt-Laden, Spielautomaten.
- Funktionieren Tippen und Ziehen gleichermaßen?

### 4. Didaktik für 10-Jährige
- Texte: Sind Sätze kurz und verständlich? Fachwörter erklärt, bevor sie vorkommen? Stimmt die Ansprache (du)? Gibt es Widersprüche zwischen Erklärung und Aufgabe?
- Reihenfolge und Schwierigkeit: Wird etwas verlangt, das noch nicht erklärt wurde? Gibt es Stationen, die zu lang, zu schwer oder überflüssig sind? Wie lange dauert ein Kapitel ungefähr?
- Rückmeldungen bei Fehlern: Sagen sie, **warum** etwas falsch ist?

### 5. Abdeckung des Bauerndiploms
- Vergleiche mit den Aufgabentypen des DSB-Bauerndiploms (z. B. Felder zählen, Stellung nach Notation aufbauen, Rochade- und en-passant-Fragen, Umwandlung, Schach abwehren, Matt in 1 und 2, Material zählen). Was fehlt noch, was ist zu leicht im Vergleich zum Diplom? (docs/CURRICULUM-ABGLEICH.md zeigt den aktuellen Stand.)

### 6. Fischmarkt und Belohnungen (Kapitel 6)
- **Baron-Stärke beim Markttag** (`js/fischmarkt.js`, Typ `markt`): Lass viele Partien automatisch spielen (z. B. ein einfacher Spieler, der sicher schlägt, gegen den Baron mit den Einstellungen aus `js/content-k6.js`) und miss, wie oft man gewinnt. Ist „Kleiner Markttag“ (10 Fische) für Anfänger machbar und „Großer Markttag“ (20 Fische) eine Herausforderung?
- Lässt sich das **Fischkonto** austricksen (Fische ohne neue Sterne bekommen, doppelt ausgeben)? Lassen sich Sterne oder Stempel erschleichen?
- Ist die Armee des Barons immer fair aufgestellt (gleicher Wert, nichts sofort schlagbar)?

### 7. Code
- Offensichtliche Fehlerquellen, doppelter Code, der auseinanderlaufen kann, Speicherlecks (Timer, Event-Handler), Leistung auf älteren iPads.
- Nur das Wichtige; keine Stilfragen.

## Was du abgibst

Eine Datei `PRUEFBERICHT-FABLE.md` mit:

1. **Kurzfazit** (5–10 Sätze): Wie gut ist der Stand, was sind die drei wichtigsten Baustellen?
2. **Funde**, sortiert nach Wichtigkeit:
   - **Kritisch**: falsches Schach, Absturz, Kind kommt nicht weiter
   - **Wichtig**: verwirrend für Kinder, Diplom-Lücke, Bedienproblem auf dem iPad
   - **Klein**: Feinschliff

   Je Fund: Datei und Stelle (Zeile oder Stations-ID), was falsch ist, **wie man es nachprüft** (Befehl, FEN oder Klickfolge), Vorschlag zur Behebung.
3. **Messwerte**: z. B. Gewinnquote im Markttag, Zahl der geprüften Stellungen und Generator-Aufgaben, gefundene kaputte Aufgaben.
4. **Was du nicht prüfen konntest.**

Die Datei bitte dem Lehrer geben; er reicht sie an Claude Opus weiter, der die Funde nachprüft und umsetzt.

Nimm dir Zeit und arbeite gründlich, Teil 1 und 2 sind am wichtigsten.
