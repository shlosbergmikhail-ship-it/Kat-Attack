// ===== Kapitel 6 (neu, Lehrkraft 12.12.2026): Die Katzentreppe – Treppenmatt mit zwei Türmen =====
// Das Kind soll das Treppenmatt voll beherrschen: erst der letzte Schritt (Matt in 1), dann Miras Vorführung von Anfang an
// mit Riegel-Turm (sperrt die Reihe hinter dem König) und Schubs-Turm (gibt Schach und schubst den König eine Stufe weiter),
// dann der Turm in Gefahr (ans andere Ende!) und das Treppenmatt allein als Prüfung (Lehrkraft 14.12.).
// Logik: treppenmatt.js, Stationen: treppenmatt-station.js. Die Kapitelnummer wird in app.js aus der Reihenfolge gesetzt.
window.KAPITEL_TREPPE = {
  id: 'k5t', titel: 'Kapitel 6', name: 'Die Katzentreppe', untertitel: 'Treppenmatt mit zwei Türmen',
  stationen: [
    { id: 'k5-treppe', titel: 'Treppenmatt: der letzte Schritt', gruppe: 'Die erste Stufe', typ: 'mate', motiv: 'treppe', anzahl: 3, demo: true,
      intro: 'Treppenmatt: Ein Turm sperrt die Reihe vor dem König, der andere setzt auf der Randreihe matt, wie zwei Stufen einer Treppe. Das ist der letzte Schritt. Im nächsten Teil baust du die ganze Treppe selbst.' },
    { id: 'kt-treppe', titel: 'Riegel und Schubs', gruppe: 'Die Treppe bauen', typ: 'treppenmatt', art: 'stufe', runden: 3, vorfuehrung: true,
      intro: 'Mira zeigt dir das Treppenmatt von Anfang an. Zwei Türme arbeiten zusammen: Der Riegel-Turm sperrt die Reihe hinter dem König, der Schubs-Turm gibt Schach und schubst ihn eine Stufe weiter. Dann tauschen sie die Rollen. Dein König schaut nur zu.' },
    { id: 'kt-gefahr', titel: 'Turm in Gefahr!', gruppe: 'Die Treppe bauen', typ: 'treppenmatt', art: 'gefahr', runden: 4,
      intro: 'Der schwarze König ist schlau: Er läuft zu einem Turm und will ihn schlagen. Dann geht der Turm auf seiner Reihe ganz ans andere Ende, ohne seinem Partner den Weg zu versperren. Dort ist er sicher und sperrt trotzdem weiter.' },
    // Lehrkraft 14.12.: „Die ganze Treppe“ entfällt (das Kind hat die Treppe schon oft gebaut, Station liegt im Parkplatz),
    // und „Treppenmatt allein“ ist selbst die Prüfung – keine zweite, fast gleiche Prüfung mehr.
    { id: 'kt-boss', titel: 'Treppenmatt allein', gruppe: 'Prüfung', typ: 'treppenmatt', art: 'voll', runden: 1, boss: true, maxZuege: 30,
      intro: 'Die Prüfung: ein Treppenmatt von Anfang an, ohne Namen an den Türmen und ohne Tipp. Du entscheidest selbst, zu welchem Rand du den König treibst. Pass auf deine Türme auf, und setz in höchstens 30 Zügen matt.' }
  ]
};
// Lehrkraft 14.12.: ausgeklammert, nicht gelöscht (Parkplatz, nur im Testmodus sichtbar)
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(
  { id: 'kt-ganz', herkunft: 'bisher Katzentreppe', titel: 'Die ganze Treppe', gruppe: 'Treppenmatt', typ: 'treppenmatt', art: 'voll', runden: 2,
    intro: 'Jetzt von Anfang an: Der König steht in der Mitte. Bau erst den Riegel, dann schubs ihn Stufe für Stufe bis an den Rand. Die Namen an den Türmen helfen dir.' },
  { id: 'kt-allein', herkunft: 'bisher Katzentreppe', titel: 'Treppenmatt ohne Namen', gruppe: 'Treppenmatt', typ: 'treppenmatt', art: 'voll', runden: 1, hilfe: 'ohne',
    intro: 'Jetzt ohne Namen und ohne markierte Stufe. Nur der Tipp-Knopf hilft noch.' }
);
