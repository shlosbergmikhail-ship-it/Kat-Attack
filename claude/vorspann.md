# Kat-Attack · Auftrag an Claude für den Vorspann

> **Stand 27.12.: Im Spiel läuft jetzt Fassung V13** (31,33 Sekunden, 960 × 720, 12.881.832 Bytes, `?v=13` an Film und Untertiteln). Die 13 Untertitel sind über die Tonspur an den neuen Schnitt angepasst. Der Auftrag darunter beschreibt die erste Fassung V3.

Bitte integriere den fertigen Film nach Abschluss deiner laufenden Aufgabe zunächst nur auf der Prüfseite. Lass die öffentliche Version unverändert. Kein Merge nach `main`.

## Übergabe

Arbeite auf deinem aktuellen Stand weiter. Übernimm aus dem Branch `material/vorspann-v3` nur die drei Dateien dieses Auftrags. Bewahre laufende Änderungen von Johannes und Mike. Bei abweichenden Dateien zuerst vergleichen.

- `videos/vorspann.mp4` ist der freigegebene Schnitt V3 in der auf dem iPhone erprobten Fassung. Länge 31,83 Sekunden, 960 × 720, 24 Bilder pro Sekunde, H.264 und AAC, 10.500.698 Bytes.
- `videos/vorspann.vtt` enthält 13 deutsche Untertitel einschließlich der Stockgeräusche.
- `claude/vorspann.md` enthält diesen Auftrag.

Der SHA-256-Wert der MP4 lautet `595e19482e79b89b2cf3af3831f8a74efed99f2c8393ce5a340714f944ff99b8`. Keine neuen Medien erzeugen. Musik kommt später von Benni.

## So erlebt das Kind den Einstieg

1. Das Kind wählt sein Kätzchen und kann einen Spitznamen eingeben. Bis zur Bestätigung bleibt die Auswahl bedienbar.
2. Nach „Los geht’s!“ wird die Auswahl gespeichert. Beim ersten Start beginnt der Film möglichst direkt mit Ton. Nutze das Antippen oder Enter als Auslöser für `video.play()`. Starte den Aufruf noch innerhalb der Benutzeraktion, bevor du auf Animationen oder Daten wartest. Wenn dieses Gerät die Wiedergabe blockiert, zeige „Film starten“ und „Überspringen“.
3. Der Film füllt die verfügbare Fläche im ursprünglichen Seitenverhältnis. Zeige das ganze Bild im Hoch- und Querformat. Nutze `playsinline`, `object-fit: contain` und relative Pfade für GitHub Pages unter `/Kat-Attack/`. Keine zusätzlichen Figuren, Sprechblasen oder Hintergrundmusik über dem Film. Respektiere die vorhandene Toneinstellung.
4. Biete gut erreichbare Funktionen zum Pausieren, Fortsetzen, Stummschalten und Einblenden der deutschen Untertitel an. „Überspringen“ bleibt oben rechts sichtbar, auch beim Laden. Bei ausgeschaltetem Ton sollen Untertitel anfangs sichtbar sein. Binde die VTT als deutsche Textspur ein und prüfe sie auch auf der Prüfseite.
5. Nach Filmende oder Überspringen geht es sofort ins Katzenzimmer. Dort sitzt das gewählte Kätzchen. Mira begrüßt das Kind einmal und erklärt die elf Orden, denn dieser Hinweis fehlt im Film. Beispiel mit Spitznamen

   > Willkommen, Mark! Für das große Katzenturnier brauchst du elf Orden. Deinen ersten kannst du im Katzendorf gewinnen.

   Ohne Spitznamen beginnt Mira mit „Willkommen!“. Gib Namen sicher als Text aus. Hebe die Landkarte dezent hervor. Das Kind öffnet sie selbst. Behalte den bestehenden Lernweg und alle Freischaltungen bei.
6. Bei späteren Besuchen startet das Spiel wie bisher im Zimmer. Dort kann das Kind den Film über „Vorspann ansehen“ erneut abspielen. Nutze möglichst ein vorhandenes Element mit klarer Beschriftung. Die Wiederholung endet wieder im Zimmer und ändert weder Fortschritt noch Begrüßungsstatus.

## Anschluss an den vorhandenen Code

Prüfe zuerst den aktuellen Stand. Bei der Übergabe liegt der Einstieg in `js/app.js` im Handler für `#kz-los`. Dort wird bei `erst && !seen('prolog-start')` die Szene `showScene('prolog', 'start')` gezeigt. Anschließend folgen `markSeen('prolog-start')` und `showZimmer()`.

- Verwende den bestehenden Prologstatus. Bereits angelegte Spielstände dürfen den Film nicht ungefragt sehen. Beim Ändern der Katze im Schrank startet er ebenfalls nicht.
- Behalte die Bildergeschichte in `js/story.js` als Ersatz bei fehlendem Video, defekter Datei oder dauerhaftem Ladeproblem. Zeige sie nie zusätzlich nach einem erfolgreichen Film oder bewusstem Überspringen. Vermeide beim Ersatz die doppelte Erklärung der elf Orden. Fehlen nur Untertitel, muss der Film weiterhin funktionieren.
- Sorge für genau einen Abschluss, auch bei Doppeltippen, Ladefehler und gleichzeitigem Filmende. Räume Listener und Zeitgeber auf und stoppe den Ton beim Verlassen. Nutze die bestehende Speicherlogik. Lade das Video nur bei Bedarf.
- Verändere keine weiteren Kapitel, Dialoge oder Prüfungen. Die frühere Verbindung zwischen Mira und dem Baron bleibt im Vorspann eine Andeutung.

## Prüfung und Rückmeldung an Mike

Teste mit einem frischen lokalen Spielstand sowie einem vorhandenen Spielstand. Lösche keine echten Kinderdaten. Prüfe Start mit und ohne Namen, Enter, Doppeltippen, Überspringen während des Ladens und der Wiedergabe, reguläres Ende, Neuladen, Wiederholung, blockiertes Abspielen, fehlende MP4 und fehlende VTT. Prüfe Handy hochkant, Tablet und Desktop. Kontrolliere die tatsächlichen Medienantworten der Prüfseite und die vorhandenen Tests.

Achte im Film besonders auf die korrigierten Stellen. Bei Sekunde 8 hört Mira den Stock und schaut in die leere Gasse. Der Stock erscheint erst im eigenen Bild auf dem Pflaster. Nach der Pointe läuft der Baron einmal geradeaus zum Brett. Danach ist Mira allein zu sehen.

Gib Mike den Link zur Prüfseite und einen kurzen Weg zum erneuten Abspielen ohne Zurücksetzen des Fortschritts. Berichte, was du wirklich getestet hast und welche Geräte noch offen sind.
