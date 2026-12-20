// ===== Kapitel 6 (neu, Lehrkraft 12.12.2026): Die Katzentreppe – Treppenmatt mit zwei Türmen =====
// Das Kind soll das Treppenmatt voll beherrschen. Den letzten Schritt (Matt in 1) kennt es seit 18.12. aus dem Mattturm
// (Station k5-treppe, Mattbild „Treppenmatt“). Hier: Miras Vorführung von Anfang an
// mit Riegel-Turm (sperrt die Reihe hinter dem König) und Schubs-Turm (gibt Schach und schubst den König eine Stufe weiter),
// dann der Turm in Gefahr (ans andere Ende!) und das Treppenmatt allein als Prüfung (Lehrkraft 14.12.).
// Logik: treppenmatt.js, Stationen: treppenmatt-station.js. Die Kapitelnummer wird in app.js aus der Reihenfolge gesetzt.
window.KAPITEL_TREPPE = {
  id: 'k5t', titel: 'Kapitel 6', name: 'Die Katzentreppe', untertitel: 'Treppenmatt mit zwei Türmen',
  stationen: [
    { id: 'kt-treppe', titel: 'Riegel und Schubs', gruppe: 'Die Treppe bauen', typ: 'treppenmatt', art: 'stufe', runden: 3, vorfuehrung: true,
      intro: 'Mira zeigt dir das Treppenmatt von Anfang an. Zwei Türme arbeiten zusammen: Der Riegel-Turm sperrt die Reihe hinter dem König, der Schubs-Turm gibt Schach und schubst ihn eine Stufe weiter. Dann tauschen sie die Rollen. Dein König schaut nur zu.' },
    { id: 'kt-gefahr', titel: 'Turm in Gefahr!', gruppe: 'Die Treppe bauen', typ: 'treppenmatt', art: 'gefahr', runden: 4,
      intro: 'Der schwarze König ist schlau: Er läuft zu einem Turm und will ihn schlagen. Dann geht der Turm auf seiner Reihe ganz ans andere Ende, ohne seinem Partner den Weg zu versperren. Dort ist er sicher und sperrt trotzdem weiter.' },
    // Lehrkraft 19.12.: Bauerndiplom Aufgabe 7 – Matt in 2 mit zwei Türmen, auch wenn ein Turm in Gefahr ist (treppe2-pool.js)
    { id: 'kt-zwei', titel: 'Die letzten zwei Stufen', gruppe: 'Die Treppe bauen', typ: 'taktik', pools: ['treppe2', 'treppe2.gefahr'], anzahl: 6,
      je: [[['treppe2'], 3], [['treppe2.gefahr'], 3]],
      intro: 'Der König steht schon fast am Rand. Setz in 2 Zügen matt! Manchmal geht es ganz normal mit Riegel und Schubs. Aber Achtung: Manchmal steht ein Turm direkt neben dem schwarzen König und ist nicht geschützt. Dann kümmere dich zuerst um ihn: schütze ihn oder bring ihn in Sicherheit, und setz trotzdem in 2 Zügen matt. Genau so eine Aufgabe kommt im Bauerndiplom.',
      auftrag: 'Matt in 2 mit zwei Türmen. Ist ein Turm in Gefahr?' },
    // Lehrkraft 14.12.: „Die ganze Treppe“ entfällt (das Kind hat die Treppe schon oft gebaut, Station liegt im Parkplatz),
    // und „Treppenmatt allein“ ist selbst die Prüfung – keine zweite, fast gleiche Prüfung mehr.
    { id: 'kt-allein', bonus: true, titel: 'Drei Treppen allein', gruppe: 'Extra', typ: 'treppenmatt', art: 'voll', runden: 3, hilfe: 'ohne',
    intro: 'Extra-Station: drei Treppenmatts von Anfang an, ohne Namen an den Türmen. Jedes Mal steht der König woanders, und du entscheidest selbst, zu welchem Rand du ihn treibst. Der Tipp-Knopf hilft, wenn du nicht weiterweißt.' },
    { id: 'kt-boss', sprecher: 'mira', titel: 'Treppenmatt allein', gruppe: 'Prüfung', typ: 'treppenmatt', art: 'voll', runden: 1, boss: true, maxZuege: 30, hilfeNach: 2,
      hilfeText: 'Die Treppe ist knifflig, und du hast es schon zweimal versucht. Möchtest du diesmal die Namen an den Türmen sehen (Riegel und Schubs) und den Tipp-Knopf benutzen?',
      intro: 'Die Prüfung: ein Treppenmatt von Anfang an, ohne Namen an den Türmen und ohne Tipp. Du entscheidest selbst, zu welchem Rand du den König treibst. Pass auf deine Türme auf, und setz in höchstens 30 Zügen matt. Bis zu zwei Fehler nimmt Mira zurück (dann gibt es höchstens zwei Sterne), beim dritten ist die Prüfung vorbei.' }
  ]
};
// Lehrkraft 14.12.: ausgeklammert, nicht gelöscht (Parkplatz, nur im Testmodus sichtbar)
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(
  { id: 'kt-ganz', herkunft: 'bisher Katzentreppe', titel: 'Die ganze Treppe', gruppe: 'Treppenmatt', typ: 'treppenmatt', art: 'voll', runden: 2,
    intro: 'Jetzt von Anfang an: Der König steht in der Mitte. Bau erst den Riegel, dann schubs ihn Stufe für Stufe bis an den Rand. Die Namen an den Türmen helfen dir.' },
);
