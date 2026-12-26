# Eine kleine Stärkung – Auftrag für Johannes und Claude

Bitte schließe die laufende Arbeit ab und integriere den Hafenfilm danach auf der Prüfseite. Die öffentliche Version bleibt unverändert. Kein Merge nach `main`.

## Material übernehmen

Arbeite auf deinem aktuellen Stand weiter. Übernimm aus `material/maeusehafen-cliffhanger` gezielt diese drei Dateien. Bewahre die parallelen Änderungen von Johannes und Mike.

- `videos/maeusehafen.mp4` – fertiger Film mit Ton, 18,125 Sekunden, 960 × 720, 24 Bilder pro Sekunde, H.264 und AAC
- `videos/maeusehafen.vtt` – acht deutsche Untertitel mit Geräuschen
- `claude/maeusehafen-cliffhanger.md` – dieser Auftrag

Der Film hat 6.028.702 Bytes. SHA-256 zur Kontrolle ist `f735bdf74c110d56dc2ece031f14091ef69389c56424f778aedc6afcb2ff6739`. Kein neues Rendering und keine Scenario-Credits nötig.

## Ablauf im Test mit Kapitel 1

1. Prüfe zuerst die aktuelle Logik in `js/app.js` rund um `endeSzene`, `ordenNeu`, die Rückkehr ins Zimmer und die Wiedergabe über `window.Vorspann`. Kläre, wie die Testversion den Zugang zu Kapitel 2 begrenzt. Behalte diese Grenze bei.
2. Lass die bestandene Prüfung, die Abschlussgeschichte mit Brezel, Baron, Mira und Krümel sowie die Feier des ersten Ordens vollständig stehen. Speichere Orden und Fortschritt vor der Wiedergabe.
3. Das Kind tippt bei der Ordensverleihung auf „Weiter“. Starte damit den Film nach einer kurzen Schwarzblende. Ermögliche die Wiedergabe direkt über die Benutzeraktion, damit Ton auch auf Mobilgeräten starten kann. Bei blockiertem Start „Film starten“ und „Überspringen“ anbieten.
4. Nach Filmende oder Überspringen zeigt die App ruhig nacheinander „Kapitel 2“, „Mäusehafen“ und „Fortsetzung folgt …“. Darunter steht „Zurück ins Katzenzimmer“. Keine weiteren Sprechblasen oder Konfetti. Kapitel 2 bleibt im Test geschlossen.
5. Die Titel bleiben außerhalb der MP4. Die bisherige Geschichte von Kapitel 2 bleibt unangetastet. Melde Mike nur, welche Dialoge später gekürzt werden könnten.

## Wiederverwendung und Ausfallsicherheit

- Verwende den vorhandenen Videoplayer des Vorspanns auch für den Hafenfilm. Respektiere die Toneinstellung, pausiere Hintergrundmusik während des Films und stelle ihren vorherigen Zustand wieder her. Biete Pause, Ton, deutsche Untertitel und ein gut erreichbares Überspringen an. Mit `playsinline` und `object-fit: contain` muss das ganze Bild sichtbar sein.
- Lade die Dateien über relative Projektpfade erst bei Bedarf. Prüfe die Wiedergabe unter dem Pfad der Prüfseite. Bei fehlender MP4 oder anhaltendem Ladefehler muss der Weg ins Zimmer offen bleiben. Fehlende Untertitel dürfen den Film nicht blockieren. Doppeltippen, Abbruch und Filmende dürfen den Abschluss nur einmal auslösen.
- Verwende einen eigenen gespeicherten Status für diesen Film. Zeige ihn automatisch nur einmal, auch beim Vergolden oder Wiederholen der Prüfung. Bestehende Spielstände beim Öffnen des Zimmers nicht unterbrechen. Erlaube im Zimmer die freiwillige Wiederholung des Vorspanns und nach dem ersten Orden auch des Hafenfilms. Eine Wiederholung endet im Zimmer und ändert keinen Fortschritt.
- In der späteren Vollversion entfällt „Fortsetzung folgt …“. Bei der Ankunft im Hafen kann derselbe Film als Einstieg dienen, falls er bisher weder gezeigt noch bewusst übersprungen wurde. Keine doppelte Vorführung. Bestehende Freischaltungen bleiben erhalten.

## Abnahme auf der Prüfseite

Teste den Weg vom ersten Bestehen bis ins Zimmer sowie Neuladen, Wiederholung, Vergolden, Überspringen, fehlende Medien und vorhandene Spielstände. Kontrolliere Hoch- und Querformat, Untertitel, Ton und das bisherige Intro. Führe die vorhandenen Tests aus. Nenne den Link zur Prüfseite, den kürzesten Weg zum Anschauen und welche Geräte wirklich getestet wurden. Keine Spielstände der Kinder löschen.
