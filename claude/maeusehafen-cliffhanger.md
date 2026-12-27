> **Seit 27.12.2026 ist Fassung V17 eingebaut** (neuer Flosse, von Mike): 14 196 567 Bytes, 960 × 720, 508 Bilder bei 24 fps, 21,167 s, SHA-256 `698e31a29ef73f2c2490ec75a17f512b4fa742a78bc9b1f669d3a5453710a94c`. Ton und Sprechzeiten sind bis 17 s unverändert, darum gelten die Untertitel weiter. Die Angaben unten beschreiben V6.

# Eine kleine Stärkung – freigegebene Fassung V6 für Claude

Mike hat den Film abgenommen. Bitte nach Abschluss deiner laufenden Arbeit **nur auf der Prüfseite** einbauen und testen. Kein Merge nach main, keine Veröffentlichung auf der Kinderseite. Keine neuen Bilder, Stimmen, Musik oder Renderings. Keine Scenario-Credits ausgeben.

## 1. Vorhandene Arbeit erhalten

Prüfe zuerst den aktuellen Arbeitsstand und die parallelen Änderungen von Johannes. Auf dem Branch `hafenfilm` (geprüfter Stand `6a2e86b`) gibt es bereits Player, Einmal-Logik, Abspann, Wiederholung im Zimmer und Tests. Nutze den neuesten passenden Stand. Wenn die Funktionen schon vorhanden sind, genügen normalerweise der Austausch beider Medien, Cache-Aktualisierung und Tests. Keinen zweiten Player, zweiten Abspann oder weiteren Auslöser bauen. Keine fremden Änderungen überschreiben.

Hole den neuesten Stand von `material/maeusehafen-cliffhanger`. Übernimm gezielt **beide** folgenden Dateien in deinen Integrationsstand, nachdem du lokale Änderungen geprüft hast. Den Materialbranch nicht als komplette App ausliefern oder pauschal mergen. Bei Git-Zugriff zum Beispiel

```sh
git fetch origin refs/heads/material/maeusehafen-cliffhanger
git restore --source=FETCH_HEAD -- videos/maeusehafen.mp4 videos/maeusehafen.vtt
sha256sum videos/maeusehafen.mp4 videos/maeusehafen.vtt
```

- `videos/maeusehafen.mp4` – 9 676 263 Bytes, 960 × 720, 4:3, 472 Bilder bei 24 fps, 19,667 s, H.264/AAC mit fertigem Ton. SHA-256 `90fcdd7935ff07751d8d77986fb945a2ed114977b95474d91cce3a4b611e9e61`
- `videos/maeusehafen.vtt` – sieben deutsche Untertitel einschließlich Geräuschen. SHA-256 `8b8d3d55395b3b56fefd4d5f2f87fa8ba6175709b45d2378a8b7bfb190b45e43`

Prüfe, dass echte Binärdaten angekommen sind. Aktualisiere die Cache-Version für MP4 und VTT gemeinsam, etwa mit `?v=6` an beiden Hafenpfaden in `js/vorspann.js`. Berücksichtige die Version des eingebundenen Skripts und gegebenenfalls den Service Worker. Dieselben URLs zum Vorladen und Abspielen nutzen. Mit bereits zwischengespeicherter alter Fassung prüfen. Den gespeicherten Sichtungsstatus wegen des Austauschs nicht zurücksetzen.

## 2. Woran du V6 erkennst

- Flosses Einstieg und beide Originalstimmen bleiben. Das frühe Knuspern und die Gräte auf dem Steg gehören zur Szene.
- Ab 9,71 s sieht Flosse durch das Fernrohr den Matrosenbauern. Der kleine Fisch liegt ganz auf offenem Papier. Der Bauer versteckt ihn mit einem schelmischen Blick hinter seinem Rücken. Er beißt nicht hinein. Bei 10,53 s steht „[Papier raschelt.]“. Kein spätes Schmatzen, kein Schlucken.
- Ab 12,08 s sieht man den Baron selbst sprechen. „Ich sagte doch … nur eine kleine Stärkung!“ Sein eigener riesiger Fisch bleibt eingepackt. Der Witz ergibt sich aus seinem belehrenden Ton und dem Größenunterschied. Keine Sprechblase und keine zusätzliche Erklärung.
- Ab 17,17 s setzt Flosse das Fernrohr in einer durchgehenden Bewegung ab. Sein Blick und die ruhige Ausblende sind die Pointe. Keine Seifenblasen am Ende. Nicht vorzeitig wegschalten und keine zweite lange Blende darüberlegen. Auf das echte Videoende hören, keine feste Laufzeit aus V1 verwenden.

## 3. Ablauf für die Kinder

1. Im Katzendorf Prüfung, Abschlussgeschichte mit Brezel, Baron, Mira und Krümel sowie Feier des ersten Ordens vollständig erhalten. Sterne und Orden müssen vor dem Film gesichert sein. Freischaltungen, Vergoldung und Geschichte bleiben unverändert.
2. Prüfe in `js/app.js` den Ablauf um `endeSzene`, `ordenNeu`, `hafenfilm()` und `showZimmer()`. Beim ersten Orden während der Feier gezielt vorladen. Der letzte Tipp auf „Weiter“ startet direkt `Vorspann.spiele('hafen')`, ohne vorgeschaltete Wartezeit. Keine weitere Bestätigung, sofern der Browser mitspielt.
3. Der Film ist zugleich Cliffhanger für Kapitel 1 und Einstieg in Kapitel 2. Auf der Prüfseite mit `window.KAT_FORTSETZUNG` oder bei gesperrtem Kapitel 2 erscheinen nach Ende oder Überspringen ruhig nacheinander „Kapitel 2“, „Mäusehafen“, „Fortsetzung folgt …“. Ein Knopf „Zurück ins Katzenzimmer“. Titel außerhalb des Videos. Kein Konfetti und keine Zusatzdialoge. Im begrenzten Kindertest bleibt Kapitel 2 geschlossen. Den Lehrkraft-Testmodus dafür nicht voraussetzen.
4. Bei offenem Kapitel 2 in der Vollversion entfällt „Fortsetzung folgt …“. Die bestehende Navigation respektieren. Beim ersten Hafeneinstieg nur dann als Einführung anbieten, wenn der Film bisher weder gezeigt noch bewusst übersprungen wurde. Kein doppelter Start. Bestehende Spielstände beim Öffnen des Zimmers nicht unterbrechen.
5. Den eigenen Status `hafenfilm` pro Spielstand beibehalten. Kein erneuter automatischer Start bei Neuladen, Wiederholen oder Vergolden. Nach dem ersten Orden über „Hafenfilm“ im Zimmer beliebig wiederholbar. Danach direkt zurück ins unveränderte Zimmer, ohne erneute Feier oder Fortschrittsänderung. „Vorspann“ muss weiterhin das ursprüngliche Intro zeigen.

## 4. Player und Abnahme

- Relative Pfade, auch im Projekt-Unterverzeichnis. Auf Handy, Tablet und Desktop das volle Bild mit `playsinline` und `object-fit: contain` erhalten. Kein Abschneiden von Mütze, Fischpaket oder Untertiteln. Pause, Fortsetzen, Ton, deutsche Untertitel und Überspringen gut erreichbar. Vorherigen Tonzustand respektieren. Keine parallel laufenden Stimmen oder Musik. Danach den vorherigen Zustand wiederherstellen.
- Bei blockiertem Autoplay „Film starten“ und „Überspringen“ anbieten. Bei defekter MP4 oder anhaltendem Ladestillstand den vorhandenen Fehlerpfad nutzen. Der Weg zum Abspann und Zimmer bleibt frei. Keine Vorspann-Ersatzgeschichte abspielen. Fehlende VTT darf die Wiedergabe nicht blockieren. Doppeltippen, Abbruch, Fehler und Filmende nur einmal verarbeiten. Keine hängen gebliebenen Overlays oder Tonspuren.
- Mit separaten Testständen prüfen. Erstbestehen, nicht bestandene Prüfung, Wiederholung, Vergolden, Neuladen, Überspringen, alter Spielstand, manuelle Wiedergabe, fehlende Medien, Cache-Wechsel, Kinderfassung und offener Hafen. Kein Löschen echter Spielstände. Die vorhandenen Tests einschließlich `tests/zimmer.js` ausführen und gezielt ergänzen. Keine Tests abschwächen.
- Den Film auf der Prüfseite von Anfang bis Ende mit Ton und Untertiteln ansehen. Besonders bei 10,53 s und ab 17,17 s prüfen. Hoch- und Querformat testen. Melde Mike anschließend den Prüfseitenlink, den kürzesten Weg zum Anschauen, die geänderten Dateien und die Testergebnisse. Echte Geräte und Simulationen getrennt benennen. Offene Punkte ehrlich angeben.
