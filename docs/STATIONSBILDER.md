# Stationsbilder für Kapitel 1

Kapitel 1 hat 22 neue Bilder. Alle sind seit 25.12. mit Scenario gemalt und mit `tools/stationsbilder.py` zusammengesetzt. 14 vorhandene Bilder bleiben im Spiel.

## Vorgaben für alle neuen Bilder

- **Format:** WebP, 512 × 512 Pixel, transparenter Hintergrund. In Scenario am besten 1024 × 1024 erzeugen, freistellen und dann verkleinern.
- **Lage:** Das Motiv steht unten auf und ist mittig. Rundherum bleiben etwa 10 Pixel frei.
- **Blick:** leicht von oben, Licht von links oben.
- **Stil:** kräftige dunkelbraune Kontur, warme Farben, wenige große Formen. Auf dem Handy ist das Bild nur gut 60 Pixel breit.
- **Weglassen:** Nummer, Sterne, Schrift, weißer Kreis und Bodenschatten. Das zeichnet das Spiel selbst.
- **Wiedererkennen:** Sockel, Fische und Kisten sehen in jedem Land gleich aus. Nur die Schachfigur wechselt.
- **Zustände:** Es genügt ein farbiges Bild. Grau für gesperrt und das goldene Leuchten macht das Spiel.

## Stand nach der Überarbeitung vom 25.12. (gilt vor den Tabellen unten)

- **Farben:** Figuren elfenbein mit warm-braunen Holzringen, Kronen und Mähnen aus Holz. Play-Münze petrolgrün. Gold gibt es nur bei Sternen, beim Leuchten und bei der Pfoten-Münze der Prüfung.
- **Fische:** Brezels umgestoßener Fischkorb als Hauptmotiv (Vorlage `stationen-bruecke-korb.jpg`), Figur etwa halb so groß davor.
- **Hindernisse:** Parcours mit Weg zwischen den Kisten, Figur etwa halb so groß am Start.
- **Damen-Land:** Sandstein, Naturstein-Weg mit bordeauxroten Rändern, bordeauxrote Rosen.
- **Dorfplatz:** `ort-rathaus`, `ort-brunnen`, `ort-stand-rot`, `ort-stand-gruen` (nur Bilder, nicht antippbar; Lage in `js/katzendorf.js` unter `extra`).
- Vorlage: `docs/bilder/figuren/stationen-markt.jpg`, zusammengesetzt mit `tools/stationsbilder.py`.

## Neue Bilder

Zweite Fassung vom 25.12.: Jede Station ist ein kleiner Ort. Vorführung = Figur auf geschmücktem Sockel mit goldener Play-Münze, Fische = Figur im Seerosenteich, Hindernisse = Figur im Hof mit Kisten und Fässern.

### Turm-Land

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 1 | `station-turm-vorfuehrung.webp` | Der Turm (Vorführung) | Elfenbeinturm auf rundem Steinsockel, vorn im Sockel eine goldene Scheibe mit weißem Play-Dreieck | gemalt |
| 2 | `station-turm-fische.webp` | Turm und Fische | Elfenbeinturm, davor drei kleine orange Fische | gemalt |
| 3 | `station-turm-kisten.webp` | Turm und Hindernisse | Elfenbeinturm zwischen drei Holzkisten | gemalt |

### Läufer-Land

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 4 | `station-laeufer-vorfuehrung.webp` | Der Läufer (Vorführung) | Elfenbeinläufer auf demselben Steinsockel mit Play-Scheibe | gemalt |
| 5 | `station-laeufer-fische.webp` | Läufer und Fische | Elfenbeinläufer mit drei kleinen orangen Fischen | gemalt |
| 6 | `station-laeufer-kisten.webp` | Läufer und Hindernisse | Elfenbeinläufer zwischen drei Holzkisten | gemalt |

### Damen-Land

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 7 | `station-dame-vorfuehrung.webp` | Die Dame (Vorführung) | Elfenbeindame auf demselben Steinsockel mit Play-Scheibe | gemalt |
| 8 | `station-dame-fische.webp` | Dame und Fische | Elfenbeindame mit drei kleinen orangen Fischen | gemalt |
| 9 | `station-dame-kisten.webp` | Dame und Hindernisse | Elfenbeindame zwischen drei Holzkisten | gemalt |

### Königs-Land

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 10 | `station-koenig-vorfuehrung.webp` | Der König (Vorführung) | Elfenbeinkönig auf demselben Steinsockel mit Play-Scheibe | gemalt |
| 11 | `station-koenig-fische.webp` | König und Fische | Elfenbeinkönig mit drei kleinen orangen Fischen | gemalt |
| 12 | `station-koenig-kisten.webp` | König und Hindernisse | Elfenbeinkönig zwischen drei Holzkisten | gemalt |

### Springer-Wiese

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 13 | `station-springer-vorfuehrung.webp` | Der Springer (Vorführung) | Elfenbeinspringer auf demselben Steinsockel mit Play-Scheibe | gemalt |
| 14 | `station-springer-fische.webp` | Springer und Fische | Elfenbeinspringer mit drei kleinen orangen Fischen | gemalt |
| 15 | `station-springer-parken.webp` | Pferde parken | Drei Elfenbeinspringer nebeneinander in kleinen Holzboxen eines offenen Stalls | gemalt |

### Bauern-Feld

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 16 | `station-bauer-vorfuehrung.webp` | Der Bauer (Vorführung) | Elfenbeinbauer auf demselben Steinsockel mit Play-Scheibe | gemalt |
| 17 | `station-bauer-fische.webp` | Bauer und Fische | Elfenbeinbauer mit drei kleinen orangen Fischen | gemalt |
| 18 | `station-bauer-blockiert.webp` | Bauern blockieren sich (Vorführung) | Zwei Elfenbeinbauern dicht hintereinander auf dem Steinsockel mit Play-Scheibe | gemalt |
| 19 | `station-bauer-hindernis.webp` | Bauer und Hindernis | Elfenbeinbauer, direkt vor ihm ein dunkelbrauner Springer, der den Weg versperrt | gemalt |
| 20 | `station-bauer-dame.webp` | Bauer wird Dame | Elfenbeinbauer mit goldenem Funkeln, darüber schwebt eine kleine goldene Krone | gemalt |

### Dorfplatz

| Nr. | Dateiname | Station | Motiv | Stand |
|---|---|---|---|---|
| 21 | `station-grundstellung.webp` | Die Grundstellung | Kleines Holzschachbrett leicht von oben, die weißen Figuren stehen in zwei Reihen bereit | gemalt |
| 22 | `station-pruefung-k1.webp` | Kann ich das? (Prüfung) | Holzpodest mit rotem Samtkissen, darauf ein goldener Orden, daneben ein oranger Fisch | gemalt |

## Vorhandene Bilder, die bleiben

| Dateiname | Station | Maße in Pixeln |
|---|---|---|
| `karte-putz.webp` | Der Großputz | 300 × 226 |
| `karte-hecke.webp` | Labyrinth bei Turm, Läufer, Dame und König | 320 × 237 |
| `karte-hecke-nacht.webp` | Damen-Labyrinth im Dunkeln | 320 × 226 |
| `karte-disco.webp` | Katzen-Disco | 300 × 226 |
| `karte-thron.webp` | Zum Thron! | 305 × 247 |
| `karte-ziel.webp` | Springer-Ziele | 300 × 226 |
| `karte-renn.webp` | Das große Pferderennen | 300 × 226 |
| `karte-lorenbahn.webp` | Lorenrennen (Bonus) | 600 × 477 |
| `karte-seilbahn.webp` | Seilbahnrennen (Bonus) | 600 × 607 |
| `karte-karussell.webp` | Karussellrennen (Bonus) | 600 × 822 |
| `karte-schnecke.webp` | Schneckenrennen (Bonus) | 600 × 514 |
| `karte-backhaus.webp` | Brezels Buchstabenkekse (Bonus) | 560 × 635 |
| `karte-erdbeben.webp` | Das große Erdbeben (Bonus) | 600 × 456 |
| `karte-nachbeben.webp` | Das Nachbeben (Bonus) | 600 × 455 |

## So wird ein Bild ausgetauscht

1. Die neue Datei genau so nennen wie in der Liste und im Ordner `bilder` ersetzen.
2. In `js/stationsbilder.js` die Zahl bei `STAND` um eins erhöhen, damit alle Geräte das neue Bild laden.

Mehr ist nicht nötig, solange das Bild quadratisch ist. Bei einem anderen Seitenverhältnis wird dort auch der Wert `seite` angepasst.
