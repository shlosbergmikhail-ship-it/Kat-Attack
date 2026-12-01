# Didaktische Prüfung (ChatGPT, 1.12.2026) – Umsetzung

Bericht: [chatgpt-didaktik-2026-12-01.md](chatgpt-didaktik-2026-12-01.md). Jeder Code-Befund wurde von Claude am Code nachgeprüft, wo möglich nachgemessen.

## Code-Befunde, nachgeprüft

| Befund (Priorität im Bericht) | Prüfung | Umgesetzt |
|---|---|---|
| K5: Prüfung zieht zufällig unterschiedlich schwere Aufgaben (hoch) | bestätigt: Ø-Figurenzahl der 6 Aufgaben schwankt zwischen etwa 9 und 20 | Vorrat nach Figurenzahl in Drittel geteilt, je 2 leichte, mittlere, schwere |
| K5: Generator fällt auf Damenmatt zurück (hoch) | im Code ja, in 900 Simulationen nie eingetreten → eher niedrig | Mattbild-Stationen erzeugen jetzt motivgenau (js/mattbilder.js), Notnagel praktisch unerreichbar |
| K3: Nur ein Sieg zählt (hoch) | bestätigt: nach 3 Niederlagen bis zu 95 % Zufallszüge | Baron wird nicht mehr von selbst schwächer; nach 2 Niederlagen Nachtraining (Figuren retten, Tausch, Bauern stoppen), erst danach spielt er etwas leichter |
| K1: Fehlversuche zählen nicht für Sterne (mittel) | stimmt, war aber bewusst so entschieden (ChatGPT-Prüfung Rohbau, Nr. 20) | unverändert |
| K4: Prüfung prüft nicht alle drei Abwehrarten (mittel) | bestätigt | je eine Aufgabe Wegziehen, Dazwischenstellen, Schlagen; in diesen Stellungen rettet nur diese eine Art |
| K5: Generatoren ohne Absicherung (mittel) | theoretisch, in 100 Versuchen nie | abgesichert (zweiter Versuch, dann feste Stellung) |
| Fortschritt nur im Browser (mittel) | bekannt | bleibt bis zum Server; Lernprotokoll ist so gebaut, dass es später auf den Server wandern kann |

## Didaktische Vorschläge

| Vorschlag | Umgesetzt |
|---|---|
| Training und Prüfung trennen | Alle fünf Prüfungen: erster Versuch zählt, keine Herzen, keine Tipps, dieselbe Stellung kommt nicht wieder. **Bestanden ab 5 von 6** (6/6 = 3 Sterne, 5/6 = 2 Sterne). Statt Herzen zeigt die Leiste ✓ / ✗ je Aufgabe. Wer nicht besteht, bekommt „Mit Mira üben“: ein kurzes Nachtraining genau für die verpassten Aufgabenarten, danach die Prüfung mit neuen Aufgaben. |
| Wiederholung: Miras Trainingsplatz | Lernprotokoll je Station (Anzahl, Zeitpunkt, letzte/beste Sterne, Wiederholungsstufe). Fällig nach 1, 2, 4, 8, 16, 32 Tagen; bei 0–1 Sternen wieder nach 1 Tag. Startseite zeigt bis zu 5 kurze Übungen (zuletzt schwierig, fällige Wiederholung, aktuelles Lernziel; höchstens eine je Fähigkeit), beim ersten Öffnen am Tag begrüßt Mira. Jede Stationsart hat einen Kurzmodus (2–4 Aufgaben). Training verändert die Sterne nicht. Zum Testen: `?alles-faellig` an die Adresse. |
| Kompetenzbezogene Rückmeldung | Kann-Satz nach jeder bestandenen Station („✓ Du rettest den König, indem du …“), js/kompetenzen.js |
| K5 nach Mattmotiven | Neue Stationen Grundreihenmatt, Treppenmatt, Kussmatt, Ersticktes Matt, Springer und Läufer, „Welches Mattbild?“ (gemischt, danach benennen). Nach jedem Schachpfad-Matt nennt das Programm das Mattbild. |
| Schachpfad in Fünferblöcke | 3 × 15 Aufgaben → 9 Teile zu je 5 |
| K1: erster Erfolg früher | „Der Turm“ (erster Fisch) vor „Felder finden“ |
| K1: zweite Pflichtstation König | „Sicherer König“: Fische sammeln, ohne auf angegriffene Felder zu treten |
| K2: „Das Feld erobern“ Pflicht | jetzt Pflicht mit drei Aufgaben |
| K2: „beschützt = sicher“ | Regel in Kapitel 2 berücksichtigt schon Wertunterschiede; vollständige Abtauschfolgen bleiben Thema für Kapitel 6 ff. (offen) |
| Geschichte: Großes Katzenturnier | roter Faden ab Kapitel 1: Plakat am Dorfplatz, Baron als Rivale, Königin lädt ein, jede Prüfung gibt einen Stempel. Turnierpass mit 10 Feldern auf der Startseite. Grafikliste: Motiv von k1-start-2 geändert (Plakat), sonst keine neuen Pflichtbilder. |
| Abzeichen | 10 Abzeichen, jedes für eine Fähigkeit (alle zugehörigen Stationen ≥ 2 Sterne), auf der Startseite |
| Keine Login-Belohnungen, Ranglisten, Serien | eingehalten |

## Hinweise

- Neue Station-IDs in Kapitel 5 (k5-grundreihe … k5-pfad3-3); alter Fortschritt in K5 entfällt im Rohbau.
- Tests: `npm test` (Regeln, Mini-Spiele, Mattbilder), `npm run test:browser` (öffnet jede Station normal und im Kurzmodus in jsdom, prüft Prüfungsende und Trainingsplan; spielt eine nicht bestandene K1-Prüfung mit Nachtraining und eine bestandene K5-Prüfung mit echten Klicks durch).
- Mit Kindern zu prüfen: Ist 5 von 6 die richtige Hürde? Werden die Begrüßung und der Trainingsplatz angenommen? Sind die Wiederholungsabstände passend?
