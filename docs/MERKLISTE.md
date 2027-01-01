# Merkliste (Stand 24.12.2026)


## Weltkarte als Insel Katzmandu (Mikes Paket „Inselwiesen v2“, 30.12., Einbau Johannes)
- [x] Insel als Schachbrett, Nebel im Osten bis nach dem Fischmarkt, Pokal schimmert durch, ein Mattturm (a6) für zwei Besuche, Spuren nach jedem Kapitel
- [ ] Bootshaus unter dem Mattturm: Szene vor Kapitel 7 und Winde, die sich mit jedem Matt bewegt (Text: Mike). Die Karte sagt nach dem Café schon „Das Bootstor klemmt!“
- [ ] Feldsuche auf der Insel als Extra
- [ ] Fensterblick im Zimmer zeigt noch die alte Landschaft

### Seit 31.12. heißt die Karte Katzmattdu (Aufbau Mike, Bilder Johannes, Zweig `katzmattdu`)
- [x] Zwei Szenen statt einer Insel: Hafenstadt (Kapitel 1 bis Fischmarkt) und Sterninsel mit Turnierinsel. Regeln unverändert: Reihenfolge, Sterne, Turmwahl, freie Wahl der Sternorte, Turnier
- [x] Pfotenspur, Laterne im Turm, Bootstor, Fischkisten, Katzen in Arena und Café, Lichter und der Stern im Schachbrett zeigen, was geschafft ist
- [x] Quellen: `docs/bilder/figuren/katzmattdu-*.jpg`, Bau: `tools/weltkarte/katzmattdu.py`, Aussehen: `katzmattdu.css`
- [x] Mikes Kritik vom 31.12. (Zweig `katzmattdu-leben`): Handy quer zeigt die ganze Karte, Sterninsel hochkant größer und verschiebbar, türkises Meer mit Tiefe, hellere Nacht mit Fensterlichtern und Laternen, Hafen mit Netz, Tau und Kisten, drei Dächer umgefärbt, Kopfzeile Petrol; Möwe, Fensterkatzen, Brunnen, Brezel mit Korb, Baron beim Üben
- [x] 1.1.: Nachts wird die Kopfzeile zum Sternenhimmel mit Mond (Dunkel heißt Nacht, nicht gesperrt), Küstensaum schmaler und unregelmäßig
- [x] 1.1. (Zweig `sterninsel-liebe`): Sterninsel mit Wegen, Blumen, Strand und neuem Nebelwald (`tools/weltkarte/sterninsel.py`), alle fünf Lernorte hochkant im Bild, Nacht heller, Pfotenspur kräftiger, Medaille statt Pokal in der Kopfzeile
- [x] 1.1. (Johannes, Zweig `karten-figuren`): Das Kätzchen läuft zur angetippten Welt und bleibt dort stehen (`progress.katzeAn`); gemalte Katzenlaternen. Zwischen den Inseln fährt es mit Flosses Boot, auch zur Turnierinsel
- [ ] Brezel und Baron im Kartenstil einbauen (gemalt, siehe Bilderliste nach Nr. 271)
- [ ] Auf echten Handys ansehen; Feldsuche könnte auf dem Schachbrett der Sterninsel liegen

## Hafenfilm „Eine kleine Stärkung“ V6 (Auftrag `claude/maeusehafen-cliffhanger.md`, 26.12., in `main`)
- [x] Film und Untertitel V6 (`?v=6` an beiden Pfaden in `js/vorspann.js`), nach dem ersten Orden, danach die Titel, Wiederholung im Zimmer
- [x] Kindertest: `window.KAT_FORTSETZUNG = true` in `index.html` hält Kapitel 2 und alles danach zu (Hinweis „Fortsetzung folgt!“); gespeicherte Sterne bleiben, im Testmodus ist alles offen. Seit 26.12. auch auf der öffentlichen Seite (Mike: „merge hafen zu“). Wieder öffnen: die Zeile mit `KAT_FORTSETZUNG` in `index.html` löschen
- [x] Vollversion: alte Spielstände ohne den Film sehen ihn einmal beim ersten Betreten des Mäusehafens
- [ ] Ansehen und anhören auf echtem iPhone, iPad und Android
- [ ] Nach dem Kindertest: Mäusehafen wieder öffnen

## Vorspann als Film (Auftrag `claude/vorspann.md`, 26.12., übernommen)
- [x] Film nach der Kätzchenwahl (`js/vorspann.js`), Gruß im Zimmer mit elf Orden, „Vorspann ansehen“ im Zimmer, Bildergeschichte als Ersatz
- Offen: Ton und Abspielen auf echtem iPhone, iPad und Android; Musik von Benni

## Prototyp „Die Bauernrutsche“ (Idee der Lehrkraft, 26.12., übernommen)
- [x] Ersetzt das Schneckenrennen (`k1-koenig2`, Bonus): sechs Rutschen, 3x3-Brett, König geht immer einen Schritt und bleibt stehen; Schluss, wenn die acht Plätze im Heu voll sind (ein König hat acht Bauern), Übungsrunde zählt nicht, danach immer schneller; Rekord auf der Karte, Sterne ab 1/20/40 geretteten (`js/bauernrutsche.js`)
- 30.12., Zweig `rutsche-korb` (im Spiel, „Merge“, Lehrkraft): Rutschen enden auf halber Höhe des Feldes, der König fängt mit einem Korb (oben hoch gehoben, in der Mitte auf Bauchhöhe, unten tief, immer neben dem König und nie davor; Bauern gucken heraus), das Tempo hat eine Grenze (je Schritt immer über eine halbe Sekunde), nach acht Wellen mit 64 Bauern ist der Baron leer und das Spiel gewonnen
- Offen: gefällt es im Test? Tempo auf dem iPad; gerade hoch und runter als eigene Rutschen?

## Nur noch Kapitel 1 zum Testen (Lehrkraft 26.12.): andere Kapitel vorerst nicht anfassen
- [x] Pferderennen: klares Schachbrett aus hellen und dunklen Holzfeldern statt Grün in Grün, auf den vier Zielfeldern steht Z-I-E-L (übernommen, PR 146)
- [x] Fischflug beim Einsammeln klein und kurz, verdeckt das Brett nicht mehr (PR 146)
- [x] Zeitrennen zählen gefangene Fische statt leerer Bretter, keine Bemerkung zu Schritten; alte Rekorde werden umgerechnet (PR 146)

## Kätzchen ist neugierig auf den nächsten Stein (Lehrkraft 26.12., übernommen, PR 145)
- [x] Kapitel 1: beschnuppern, dreimal mit der Tatze antippen, zurückhüpfen; alle vier Rassen, höchstens viermal, nur wenn die Karte ruhig ist (`neugier` in `js/katzendorf.js`)

## Kapitel 1: zeigen statt erklären (Lehrkraft 25.12., übernommen, PR 144)
- [x] Sätze kürzer und kindgerechter, ein Auftrag je Satz; 381 statt 399 Aufnahmen, obwohl viele zusammengesetzte Sätze jetzt auch aufgenommen werden können. Zahlen stehen oben in der Leiste, nicht im gesprochenen Satz
- [x] Falscher Zug mit Hilfe: grüne Pfeile zeigen alle Richtungen; Springer und Pferd: das L. Katzen-Disco: beim ersten Besuch zeigen Pfeile, dass jeder Läufer auf seiner Farbe bleibt. Grundstellung: vier kurze Sätze, dazu Feld und Pfeile
- Was danach noch aus wechselnden Teilen besteht, steht in `vertonung/k1/dynamisch.csv`

## Katzenarena: Schachrasen, Siegerpodest, Zuschauer (Johannes 26.12.)
- [x] Schachrasen in der Mitte (`arena-schachrasen.webp`), Prüfung als Siegerpodest (`karte-podest.webp`)
- [x] Fünf gemalte Steine: Holzbühnen mit kleinen Szenen, Bauernschlacht mit Staubwolke (`arena-stein-1.webp` bis `-5.webp`)
- [x] Die Katzen auf der Tribüne feuern immer wieder an (Welle, kurze Rufe), auf der Karte und bei den Partien
- [x] Das Kätzchen beschnuppert den nächsten Stein und tippt ihn an wie in Kapitel 1. Es steht dafür rechts neben der Bühne (`neugier: true`)

## Mäusehafen: breite Karte für Laptop und Tablet quer (Mike 27.12., Zweig `hafen-breit`)
- [x] Zwei Stege mit je sieben Booten, füllt die ganze Breite, kein Rollen (`HAFEN_BREIT` in `js/katzendorf.js`, Bild `tools/hafen-neu/breit.py`, keine Credits). Das Ufer liegt links, damit die erste Reihe von links nach rechts läuft und der Steg am Ende zum Land zurückführt
- [x] „Die Boote oben sind eingesperrt“ (Mike 27.12.): Zwischen den Stegen hängt jetzt eine Hängebrücke, ein leeres Boot fährt darunter hinaus. Auch die Brücke zur Katzenarena ist eine Hängebrücke, darunter fließt ein Bach statt Wiese (`gemalt` in `HAFEN_BREIT`)
- [x] Neun Boote statt vierzehn (Mike 27.12.): „Der fleißige …“ und Flosses Matrosen waren dieselbe Übung. Stufe 1 ist jetzt die letzte Runde im Boot der Figur (`stein` in `js/content-k2.js`), Stufe 2 bis 5 sind freiwillig auf dem Schiff und gleich nach dem Boot offen. Alle IDs, Aufgaben und Sterne sind geblieben (147). Mit der vierten Stufe geht der Matrose an Bord
- [x] Freigabe von Mike (27.12.)
- [x] Ruhigere Boote (Mike 27.12.: „wirkt überladen“, Zweig `boote-ruhig`): eine Figur je Boot, nur das erste zeigt den geschlagenen Bauern im Rettungsring (`tools/hafen-neu/boote-ruhig.py`, keine Credits)
- [x] Katzenarena und Königshof mit derselben Technik (Mike 27.12., Zweig `arena-hof-breit`): `ARENA_BREIT`, `HOF_BREIT`, Bilder `tools/arena-neu/breit.py` und `tools/hof-steine/breit.py`, keine Credits. Bande und Mauer passen sich der Fensterhöhe an (`scheiben()` in `js/katzendorf.js`)
- [x] Freigabe von Mike für Arena und Hof (27.12.)
- [x] Handy hochkant (Mike 27.12. abends, Zweig `handy-karten`): alle drei Karten möglichst ohne Scrollen. Hafen mit Hängebrücken (`tools/hafen-neu/hoch.py`), Arena und Hof kürzer (`tools/arena-neu/hoch.py`, `tools/hof-steine/hoch.py 1080 690`), im Hof drei Steine je Reihe und das Tor links. `mindest`: so weit darf die Karte kleiner werden, damit alles aufs Bild passt. Keine Credits
- [x] Freigabe von Mike für die Handykarten (27.12.)

## Mäusehafen: jeder Schlag ganz zu sehen (Mike 27.12.)
- [x] „Was heißt Schlagen?“: Ab Runde 2 zog die Figur beim ersten Schlag nicht (der Zähler meldete die neue Runde erst nach dem Zeichnen)
- [x] Auch die letzte geschlagene Figur fliegt, platscht und bekommt ihren Rettungsring; erst dann kommt die nächste Runde oder Stufe (`ctx.ausklang`, gespeichert ist da schon alles). Gilt für alle Stationen im Hafen

## Katzenarena: Reihenfolge (Mike 27.12.)
- [x] Erst „Die Dame räumt auf“, dann „Das Turm-Team“, dann „Bauernschlacht“ (Bauern gegen Bauern). Kennungen und Sterne unverändert

## Katzenarena: neues Bonusspiel „Tatze im Tor“ (Johannes 26.12.)
- [x] `k3-torwart` (`js/torwart.js`, `torwart.css`): Bauern dribbeln aufs Tor zu, der Turm hält und bleibt im Strafraum (Reihen 1 bis 3). Ohne Uhr, nach jedem Zug laufen alle Bauern ein Feld. Ab zehn gehaltenen Bällen kommt die Dame, drei Bälle im Netz sind das Ende. Sterne 1/10/25, freiwillig, nicht für Gold, Rekord auf der Karte
- [ ] Mike: ausprobieren. Zu leicht oder zu schwer? Lässt es sich austricksen?
- [x] Rollentausch „Du stürmst“ (`k3-sturm`, `js/sturm.js`): acht feste Rätsel, das Kind führt die Bauern, Tatze hält mit dem Turm. Leichter Einstieg: Am Anfang übersieht sie öfter etwas, und vier Tore lang sind bedrohte Felder rot. Danach Profi-Runde mit drei Rätseln gegen die Dame, fehlerfrei gespielt. Jedes Rätsel ist lösbar (`tests/sturm.js`). Auswahl immer am Tor, dazu fragt Tatze nach dem ersten Spiel im Tor

## Katzenarena: Tor für den Katzenkick, „Springer fangen“ geparkt (Johannes 26.12.)
- [x] Gemaltes Tor als Kartenbild vom Katzenkick (`karte-katzenkick.webp`), Spiel unverändert
- [x] „Springer fangen“ (`k3-fangen`) liegt im Parkplatz und zählt nicht mehr für Gold und „Arenakämpfer“

## Katzenarena: neue Stellungen (Lehrkraft 25.12., übernommen)
- Bauernschlacht (drei Runden), „Springer, Läufer, Bauern“ (früher „Springer und Bauern“, zwei Runden) und „Könige und Bauern“. Dame, Türme, „Springer fangen“ und die Prüfung sind unverändert

## Übernommen am 24.12.2026 (PR 127)
Zweig `kaetzchen-k2-k4`, voller Testlauf mit 60 Dateien ohne Fehler.
- [x] Das gewählte Kätzchen spielt in Kapitel 2 bis 4 mit (33 Bilder, Ausrufe je Rasse)
- [x] Gemalte Geschenke im Schrank, gemalter Steg, Licht und Schatten fürs Kätzchen
- [x] „Zum Thron!“: drei Szenenbilder (von der Prüfseite übernommen) mit Kätzchen
- [x] Elf gemalte Orden in Silber und Gold, gemalter Pokal
- [x] Gesichter für Wolke, Makrele, Pirouette, Komet und Moos (zweite Fassung, jede mit eigener Gestalt); ganze Figuren liegen in `docs/bilder/figuren/`
- [x] Kapitel 5 Mattturm: alle zehn Szenenbilder mit Kätzchen (Vorlagen `turm-*.jpg`, `wolke-posen.jpg`, `baron-turm.jpg`)
- [x] Schachcafé: alle fünf Szenenbilder mit Kätzchen (Vorlagen `cafe-innen.jpg`, `kruemel-cafe.jpg`)
- [x] Lange Treppe (6) und Abschluss des Mattturms (3): Szenenbilder mit Kätzchen (Vorlagen `turm-treppe.jpg`, `turm-tuer.jpg`, `turm-leuchtet.jpg`, `kruemel-treppe.jpg`)

## Karte Kapitel 1 (übernommen, PR 129)

- [ ] Dorfkarte Kapitel 1 responsiv: hochkant, quer und Laptop, größere Steine, kein Wischen (`js/katzendorf.js` FORMATE/GEO_K1, `tools/karten-boden.py`), freie Flächen als Terrassen-Relief (Lehrkraft 24.12. aus drei Fassungen gewählt; `tools/karten-relief.py`). Die gemalten Kleinigkeiten liegen als Vorlage in `docs/bilder/figuren/deko-1.jpg` und `deko-2.jpg`

## Prüfseite aktualisieren
- `js/app.js` dort immer mit `tools/pruefseite/app-anpassen.py` erzeugen, sonst fehlt der Testmodus mit dem Knopf ✓ zum Überspringen (so passiert am 25.12.)

## Versuch: Stadttor statt Brücke (25.12., nur Prüfseite, Turm-Land zum Läufer-Land)
- Gewählt (Lehrkraft und Johannes 25.12.): Tor mit Schachfeldern, seit der zweiten Runde als Torhaus mit Dach, Hecke und weichem Bodenübergang. Seit der Übertragung auf alle Länder gilt das Tor überall (`window.UEBERGANG.art = 'zug'` zeigt zum Vergleich die Zugbrücke) (`cfg.wappen`, `torBild`, `torFlug` in `js/katzendorf.js`; Umschalter `tools/pruefseite/steine-umschalter.js`)
- Der Stand am Tor wird aus den Sternen gelesen, nichts wird extra gespeichert
- **Grundsatz für das ganze Spiel (Lehrkraft 25.12.):** Pro Moment nur ein Blickfang, pro Station nur eine größere Belohnungsanimation, keine unnötigen Wartezeiten. Kleine Erfolge dürfen selbstverständlich werden, große bleiben besonders. Zielgruppe 7 bis 11 Jahre
- Rückkehr am Mustertor (Variante C): Platte fliegt nur beim allerersten Pflichtstein von Kapitel 1 (`seen['k1-torflug']`), sonst rastet sie direkt ein; kein Aufleuchten des geschafften Steins. Höchstens 1,5 s (Station), 2,5 s (mit Flug), 3 s (Tor öffnet). Gemessen: 1,4 / 2,0 / 2,3 s (`BUEHNE.dauer`). Der straffe Ablauf (`knapp` in `js/buehne.js`) gilt bisher nur in Ländern mit Tor
- [x] Tor und straffer Ablauf in ganz Kapitel 1 (25.12.): sechs Tore mit Wappen (`cfg.wappen`), Wege, Häuser und Rennen in `GEO_K1` umgestellt, damit nichts unter dem Tor liegt; Sätze mit „Tor“ im Sprechbuch (karte-3, karte-fehlt-…: neu einsprechen); zum Mäusehafen bleibt die Zugbrücke. Wer Steine verschiebt: `tools/karten-masse.json` und `tools/karten-relief.py` neu laufen lassen
- [x] Sechs Tore im Spiel (PR 139)
- [x] Rückmeldung Johannes 25.12. („immer das gleiche Tor“, „der Baron am Schluss fehlt“), Zweig `k1-tore-bunt`: Dach, Mauer, Dachschmuck und Pflanzen passen zum Land dahinter; Baron im roten Sessel auf dem Dorfplatz (`ort-baron`), Lehrkraft 25.12. abends: er sitzt jetzt am Ende neben der Brücke und bleibt auch nach der Prüfung da (der leere Sessel wirkte wie ein Fehler). Text und Geschichte unverändert
- [ ] Freigabe, dann mergen. Offen: Ton-Schalter im Spiel (Torklänge sind im Spiel noch aus)
- [x] Erledigt: Baron auf der Liege am Dorfplatz (spielt gegen sich selbst); die Sätze „Der war doch hinter der …“ und Miras Begründung bleiben
- [x] Pferderennen edler (Lehrkraft 25.12., „die Ente ist zu billig“), Zweig `pferderennen-edel`: die Springer des Spiels, Turnierrasen, Samtteppich als Start und Ziel, Seerosenteich mit Brunnen, goldener Ring = Fortschritt der Runde, Siegerkranz, Staub beim Landen (`tools/rennbahn-bilder.py`). Regeln und Sterne unverändert; Tipp-Satz heißt jetzt „Das leuchtende Feld …“ (pferderennen-211-21). Übernommen (PR 141)
- [ ] Kleine Spiele in Kapitel 1 durchgesehen (Lehrkraft 25.12.), Zweig `k1-spiele-schoener`: gemalte Fische, Kisten, Ziele (gelten in allen Kapiteln), Staub, Mopp, Kekse, Strohplätze; eigene Kulisse für die vier Bonus-Rennen, Grundstellung und Prüfung; fünf alte Kulissen zusätzlich fürs Querformat (`tools/spiel-dinge.py`, `KULISSE_K1` in `js/app.js`). Freigabe, dann mergen
- [ ] Dann Praxistest mit Kindern, vorher keine weiteren großen Ideen für Kapitel 1

## Kapitel 1: Zugbrücke, Fischkorb, Schachfelder (Lehrkraft 25.12., übernommen)
- Gesperrte Brücke steht hochgeklappt mit Schloss, kein Weg führt über das Wasser; ist das Land geschafft, klappt sie einmal herunter (`zugbruecke` in `js/katzendorf.js`, `bilder/bruecke-*.webp`)
- Fische-Stationen: Brezels umgestoßener Korb wie in der Geschichte statt Teich
- Terrassen tragen zarte Schachfelder (`schach` in `tools/karten-relief.py`)
- [ ] Zugbrücke auch für den Mäusehafen? Erst mit Johannes klären

## Kapitel 1 ruhiger und klarer (12 Punkte, übernommen 25.12.)
- Zähler auf schmalen Handys „87/96“; nur die nächste Station leuchtet (breiter Schein am Boden); Kätzchen mit Schatten und mehr Platz; Figuren mit Holzringen, Münze petrolgrün, Nummern cremefarben; Damen-Land Sandstein und Bordeaux; große Fische, Kistenparcours; Dorfplatz als Marktplatz mit Rathaus, Brunnen, zwei Ständen; Hof im Querformat größer
- Mira an der geschlossenen Brücke: „Dir fehlt nur noch …“ (`fehltNoch` in `js/katzendorf.js`, neun Sätze `karte-fehlt-…`, Prüfung `tests/bruecke-fehlt.js`)
- Wer Steine oder Gebäude verschiebt: `tools/karten-masse.json` neu erzeugen, dann `tools/karten-relief.py`
- [ ] Lehrkraft und Johannes entscheiden: Krone und Kugel des Königs aus Holz oder doch Gold?

## Übergänge und Sprechtexte (Kapitel 1 und 2, übernommen 25.12.)

- `js/buehne.js`: Karte → Brett → Runden auf demselben Brett → Ergebniskarte → Karte; läuft in Katzendorf und Mäusehafen außer in den Prüfungen (`AN`). Konzept: https://claude.ai/artifact/5WoUYTqeXEFxZzkXPvAjgK
- Regeln (Lehrkraft 25.12.): Figuren gleiten nur bei richtigen Zügen, sonst schrumpfen und neu aufspringen (gilt im ganzen Spiel, `js/board.js`). Automatisch weiter nur, wenn es nichts zu lesen gibt. Erst Sterne, dann Kätzchen
- `FEST` in `js/buehne.js`: Feier je Kapitel (Katzendorf Pfoten und Fische, Mäusehafen Seifenblasen; die übrigen liegen bereit)
- Sprechbücher: `vertonung/k1` (399 Texte) und `vertonung/k2` (187 Texte, neu: Kapitän Flosse). Daraus entsteht `js/sprechbuch.js` mit `tools/sprechbuch.py`. Einbau: `vertonung/k2/INTEGRATION.md`
- [ ] Aufnahmen (macht die Lehrkraft mit lokaler KI), danach Schalter für Ton an/aus
- [x] Mira und Krümel sprechen von sich als „ich“ (Lehrkraft 25.12.). Ausnahme: „DJ Krümel legt auf!“ ist seine eigene Ansage
- [ ] Sprechtexte für Kapitel 3 und weiter
- [ ] Übergänge für Katzenarena und Königshof, Prüfungen und Ordensverleihung
- [ ] Test auf einem echten Schul-iPad

## Gemalte Stationssteine (Zweig `stationssteine`, nur Prüfseite, Auftrag Lehrkraft und Johannes 25.12.)

- Alle sieben Länder: Steine als Bild ohne Kreis, Nummer als Plakette, 22/25/12/10 % kleiner, Berührungsfläche wie früher. Einstellungen in `js/stationsbilder.js`, Zeichnung in `js/katzendorf.js` (`ort`)
- Figuren, Orte, Sockel und Dinge aus Scenario (8 Credits, `docs/bilder/figuren/stationen-*.jpg`), `tools/stationsbilder.py` setzt daraus alle 22 Bilder zusammen. Alle Motive: `docs/STATIONSBILDER.md`
- Prüfseite: „Vorher / Nachher“ und Beispielstände (`tools/pruefseite/steine-umschalter.js`)
- [ ] Freigabe der Lehrkraft, dann mergen

## Mäusehafen, Umbau 25.12. (Zweig `hafen-umbau`, Johannes, Antworten von Mike)

- Neuer Stein 1 „Was heißt Schlagen?“, eigene Vorführung beim Bauern, Karte mit drei Reihen bis zur Brücke, Anlegestelle, Pfoten statt Punkte, Prüfung mit ✓/✗ und ohne Nummer, „Fast geschafft!“ bei „Worauf passt die Figur auf?“, erster Fehler kostet nirgends einen Stern, Seepferdchen-Duell statt Pferdeäpfel (freiwillig), Nachtwache im Parkplatz
- iPad: Figuren stehen sofort auf dem neuen Feld (`gleite` in `js/board.js`), Hafenwellen über `transform`
- [ ] Mike: Einstiegsgeschichte (Schlagen passend zu Stein 1, Bauer erst vor seinem Stein), Flosses Satz an der Anlegestelle, endgültige Sprechertexte (neue Zeilen in `vertonung/k2/sprechbuch.csv`)

## Karten, noch offen
- [ ] Mäusehafen, Katzenarena und Königshof ebenso responsiv machen (dort muss man auf dem Handy noch wischen, Steine zu klein)

## Grafik, noch offen
- [ ] Es fehlen noch 85 Szenenbilder; als Nächstes das Damenschloss (`k5d`, 9 Bilder), dann der Fischmarkt (`k6`)
- [ ] Monokel des Barons ist noch die alte Zeichnung

## Kleinigkeiten
- [ ] Auf der Prüfseite, aber noch nicht in `main` (vom Kollegen, seit PR 128 erledigt): gemalte Kartensteine für Wischmopp, Disco, Ziel und Rennen (`karte-putz`, `karte-disco`, `karte-ziel`, `karte-renn`)
- [ ] Ausrufe des Kätzchens werden noch nicht vorgelesen
- [ ] Disco-Musik auf einem echten Gerät anhören
- [ ] Begrüßung, Bild 3 (`pro-3`): Kätzchen fehlt dort aus Platzgründen
- [x] Seit 28.12. im Spiel, Probe seit 27.12. auf der Prüfseite (Zweig `zimmer-fenster`): Fenster statt Landkarte im Zimmer, das Kätzchen springt hinaus, die Karte ist offene Landschaft ohne Pergament. Offen: Gefällt es? Vor oder nach dem Kindertest übernehmen (Lehrkraft und Johannes)?
- [x] Seit 28.12. im Spiel, Probe seit 27.12. (gleicher Zweig): Tageszeit im Fenster und auf der Karte nach der Uhr des Geräts, mit echtem Sonnenauf- und -untergang für Deutschland (`js/fenster.js`). Im Testmodus schaltet der Knopf 🕒 unten rechts im Zimmer die Tageszeiten durch; Kinder sehen ihn nicht.
- [x] Seit 28.12. im Spiel, Probe seit 27.12. (gleicher Zweig): Zimmer neu geordnet, Schrank links, Fensterbank in der Mitte, Regal rechts, Kiste auf dem Teppich (bleibt immer, Wunsch der Lehrkraft). Nur eine Sache leuchtet, Licht nach Tageszeit. Idee für später: Andenken aus jedem Kapitel im Zimmer. Beim Übernehmen: `zimmer.jpg` und `wandkarte()` werden nicht mehr gebraucht.
- [x] Seit 28.12. im Spiel, Probe seit 27.12. (gleicher Zweig): Gag mit der Kiste. Manchmal schauen nur die Ohren heraus; beim Antippen schießt das Kätzchen heraus und erschrickt, dann hüpft es weiter.
- Neue Prüfseite seit 27.12.: `jhnnsndr/Kat-Attack-Pruefseite`, https://jhnnsndr.github.io/Kat-Attack-Pruefseite/ (Ablauf in der CLAUDE.md dort). Notizen bleiben im Artefakt „Prüfen und Notieren“.
- [x] Seit 28.12. im Spiel, Probe seit 27.12. (gleicher Zweig): Zimmer ohne Schilder, die Dinge laden selbst ein (Wunsch der Lehrkraft: „Du musst quasi klicken wollen“). Hüpfende Pfote über dem nächsten Ort im Fenster, offener Schrank, leere Plätze im Regal. Katzenbaum ist zurück, mit Spielmaus; die Laterne geht an und aus. Im Kindertest beobachten: Finden Kinder Fenster, Schrank und Regal ohne Schild?
- [x] Seit 28.12. im Spiel, Probe seit 27.12. (gleicher Zweig): Zimmer nach Wunsch der Lehrkraft persönlicher: keine Katzenohren an Möbeln, alter Schrank links, Wandbretter für die Orden, Dinge des Kätzchens (`js/zimmerdinge.js`): Buntstiftbilder (eigenes Kätzchen mit Pokal in seiner Fellfarbe, der Baron), Schachbrett, Wollknäuel zum Rollen, selbst geschriebener Zettel an der Kiste.
- 28.12.: Schrank steht an der Wand neben der Fensterbank, nur noch ein Buntstiftbild (Kätzchen mit Pokal, klein der Baron). Idee offen: Geschenke aus den Kapiteln tauchen im Zimmer auf (Mütze am Schrank, Krone auf dem Kissen).
- 28.12.: Der Spitzname steht ohne weißes Schild direkt auf der Kiste, der Ehrentitel oben neben „Mein Zimmer“. Schachtisch statt Schachbrett: Spielpferd hüpft Springerzüge; ab dem Schachcafé (Kapitel 6) stehen alle Figuren und eine Tasse da, und der Tisch führt ins Schachcafé.
- 28.12.: Schachtisch groß mit Stuhl; der Knopf 🕒 für die Tageszeit ist weg (Lehrkraft). Zum Prüfen geht `CatAttack.fenster.probe('abend')` in der Konsole.
- 28.12., Zweig `zimmer-moebel` (auf der Prüfseite, noch nicht im Spiel): Schrank steht frei neben Bett und Stuhl (Bank im Hochformat links kürzer, `tools/zimmer-neu/bauen.py`), Kiste in der Mitte, neuer Kletterbaum. Das Kätzchen springt wie eine Katze (`huepfe()` in `js/app.js`): ducken, Bogen, landen; auf den Schrank über die Fensterbank. Die Maus fängt es jetzt unten am Baum (Platz `maus`). Schachtisch größer, Sessel statt Stuhl; das Kätzchen sitzt dort manchmal am Brett (Platz `sessel`). Farben beruhigt (Lehrkraft: „nicht harmonisch“): nur Holz, Senfgelb, Grün, etwas Rot; niedriger Kratzbaum, der das Bett frei lässt. Wollknäuel antippen: Das Kätzchen springt hin und stupst es weg (Plätze `wolle`, `wolle2`). Statt des Spielpferds steht eine echte Stellung auf dem Brett (`STELLUNG` in `tools/zimmer-neu/bauen.py`, h1 weiß); Tisch antippen: Das Kätzchen setzt sich in den Sessel ans Brett, ab dem Schachcafé führt der Tisch dorthin (Tasse).

## Startseite (28.12., Entwurf Mike, Zweig `startseite`)
- [x] Seit 28.12. im Spiel („Merge“, Lehrkraft): Logo mit Baron, Knopf „Abenteuer starten“, Kätzchen auf dem Knopf, Sprüche `start-baron-1` bis `-3` (noch ohne Aufnahme, Gerätestimme). Nur beim ersten Start; ansehen mit `?start`. Vorlage: Zweig `vorschau/baron-start-9d2d37a`. Offen: Rückmeldung von Johannes, Aufnahmen der drei Sprüche.
- [x] Katzen-Disco: Die ausweichende Katze sperrt den anderen Läufer nicht mehr ein (`rette()` in `js/disco.js`).
- 28.12., Zweig `katzensprung-fliessend` (am 28.12. abends im Spiel): Sprünge im Zimmer mit `js/katzensprung.js`. Die Bilder duck, flug und land werden an Gelenkpunkten verformt und überblendet (WebGL), für alle sechs Kätzchen; ohne WebGL wie bisher Einzelbilder. Ablauf und Pfotenklang nach Mikes Zweig `vorschau/katzensprung-a58ed25`. Umdrehen über das Bild „troestet“ (Punkte `SITZ` und `HALB`), Kleidung fliegt mit (`kleider()`), Karton: verschwinden, Pause, Ohren, Gesicht. Neue Kätzchen: Punkte in `SITZ` und `HALB`, Abweichungen in `ANDERS` eintragen.
- 28.12., Zweig `fenster-auf` (seit 29.12. im Spiel, „Merge“, Lehrkraft): Rückmeldung „Es ist nicht klar, dass die Katze aus dem Fenster springen soll“ und „Schrank, Regale und Fenster leuchten so aufdringlich“ (Lehrkraft). Das Fenster ist erst zu, dann öffnet es der Wind, die Vorhänge wehen, das Kätzchen dreht sich um und schaut hinaus (`auf()`, `wind()` in `js/fenster.js`, `schaue()` in `js/app.js`, Stoff aus `tools/zimmer-neu/vorhang.py`). Nach 11 Sekunden noch eine Böe, dann Ruhe. Kein gelbes Leuchten mehr: Beim Schrank schwingt die Tür und es schimmert kurz, im Regal hüpft nur der neueste Orden.
- 28.12., Zweig `fenster-auf`: Das Kätzchen macht selbst auf sich aufmerksam (Idee der Lehrkraft): springt auf die Fensterbank (Platz `fenster`), kratzt an der Scheibe, miaut, dann geht das Fenster auf (`kratze()` in `js/app.js`, Töne `klang()` in `js/fenster.js`). Ganz nur beim ersten Mal nach dem Start und bei jedem neuen Ort, sonst öffnet gleich der Wind. Pfoten aus dem Bild „hinaus“, kein neues Bild.
- 28.12., Zweig `fenster-auf`: Umdrehen am Fenster nicht mehr als zusammengedrücktes Bild (Lehrkraft: „ist 2d“), sondern über halb („troestet“) und seitlich („tatzt“) nach hinten: `drehe()` in `js/katzensprung.js`, Kleidung dreht mit; ohne WebGL dieselben Haltungen als Einzelbilder.
- 28.12., Zweig `fenster-auf` (seit 29.12. im Spiel, „Merge“, Lehrkraft): Rückmeldung „Hindernisse in Kapitel 1 sind schwer vom Brett zu unterscheiden“. Überall auf den Brettern steht statt der braunen Holzkiste ein geschlossener türkiser Karton (`ding-karton.webp`). Das Zimmer ist am Anfang aufgeräumt und wächst mit (`ZIMMER_NACH` in `js/app.js`, gespeichert in `zimmerDa` und `kartonOffen`): Karton nach „Turm und Hindernisse“ (erst zu, beim Antippen auf), Wolle nach der Katzen-Disco, Katzenbaum nach dem Damen-Labyrinth im Dunkeln, Sessel und Schachtisch nach Kapitel 1; je Besuch höchstens eins. Der Spitzname steht jetzt auf dem Buntstiftbild statt auf der Kiste.
- 29.12., Zweig `cafe-karton` (seit 29.12. im Spiel, „Merge“, Lehrkraft): Karton taubenblau statt türkis (Lehrkraft: „Die türkisen Dinger machen es etwas kaputt“, Farbe in `tools/karton/bauen.py`). Aus der Rückmeldung von ChatGPT nur, was der Basis ohne Hilfe dient (Lehrkraft: „Kinder ohne Hilfe lernen wie man zieht und die Basis. Mehr war nicht erst gewollt“): „Bauer und Hindernis“ mit einem versperrten Bauern (`bauernwahl`), sinnvolle erste Tipps im Café (`anfangsZug`), „Später“ bei Rochade und en passant fragt in der nächsten Partie wieder, „Zugfelder aus“ statt „Punkte aus“, „Zurück“ grau, solange es nicht geht. Patt erklärt Krümel im Café schon.
- 29.12., Zweig `klaenge-k1` (seit 29.12. im Spiel, „Merge“, Lehrkraft): elf von der Lehrkraft freigegebene Klänge für Kapitel 1 (`audio/k1`, `js/k1-klang.js`), Knopf mit Note für an/aus. Zwischenrunde, Schnurren am Ende, Tor und Orden haben Vorrang vor kurzen Klängen.
- 29.12., Zweig `klaenge-arena` (im Spiel, „Merge“, Lehrkraft; aus der Prüfung von Johannes): „berührt, geführt“ gestrichen; Nachfrage vor „Neu“ und Zurück mitten in einer Arena-Partie; „Der König geht hier nur einen Schritt weit“ statt „Rochade geht hier nicht“; Mattbilder zählen „Mattbild 1/4“; Katzenkick lesbar; Knöpfe am kleinen Handy über dem Bildrand, Schachcafé nicht mehr zu breit. Tatze: sechs statt acht Bauern, Unentschieden gibt einen Stern, nach jeder Niederlage spielt sie leichter. „Die Dame räumt auf“ beginnt mit vier Bauern. Mäusehafen: „Wer wird angegriffen?“ und „Wer wird beschützt?“ kurz im Boot „Worauf passt die Figur auf?“, dafür je eine Schlagstufe weniger bei Läufer, Dame, Springer und Bauer. Bewusst nicht: „Treib den König an den Rand“ (mehr als Basis), Vertonung (eigenes Thema).
