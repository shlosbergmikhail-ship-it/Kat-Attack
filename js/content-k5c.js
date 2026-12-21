// ===== Kapitel 6 (neu, Lehrkraft 12.12.2026 abends): Das Schachcafé – die erste ganze Partie =====
// Nach dem Mattturm kann das Kind alles, was es für eine ganze Partie braucht. Krümel setzt sich zum ersten Mal als
// Spielpartner gegenüber (Mira bleibt die Lehrerin). Keine klassische Prüfung: Die gespielte Partie ist der Nachweis,
// bestanden ist sie mit jedem Ergebnis. Danach ist das freie Spiel gegen Krümel freigeschaltet (Knopf auf der Startseite).
// Stationsarten: js/schachcafe.js. Neben Krümels Sätzen steht sein Bild (sprecher, Fehlerliste 18.12., F4).
window.KAPITEL_CAFE = {
  id: 'k5c', titel: 'Kapitel 6', name: 'Das Schachcafé', untertitel: 'Deine erste ganze Partie',
  stationen: [
    { id: 'kc-platz', titel: 'Nimm Platz!', gruppe: 'Am Brett', typ: 'cafeplatz', sprecher: 'kruemel',
      intro: 'Hier am Fenster! Ich hab schon alles aufgebaut. Sogar die beiden Damen stehen diesmal richtig.' },
    { id: 'kc-partie', titel: 'Krümel gegen dich', gruppe: 'Am Brett', typ: 'cafe', boss: true, sprecher: 'kruemel', zufall: 0.35,
      intro: 'Du hast Weiß. Spiel mit mir bis zum Schluss. Auch wenn ich gewinne, hast du die Aufgabe geschafft. Für einen Tipp drück auf meine Pfote. Du darfst auch Züge zurücknehmen.' },
    { id: 'kc-frei', titel: 'Revanche!', gruppe: 'Am Brett', typ: 'cafe', bonus: true, sprecher: 'kruemel', zufall: 0.2,
      intro: 'Noch eine Partie? Ich hab geübt. Sogar die Züge, die ich beim letzten Mal übersehen hab.' },
    // Lehrkraft 19.12.2026 (Paket 6): Mira als stärkere Trainingspartnerin, erst nach dem Fischmarkt (ab: 'k6'); wird mit
    // jedem Sternorden stärker (schachcafe.js, miraStaerke). Krümel bleibt jederzeit da.
    { id: 'kc-mira', titel: 'Training mit Mira', gruppe: 'Am Brett', typ: 'cafe', bonus: true, sprecher: 'mira', gegner: 'mira', ab: 'k6',
      intro: 'Nach dem Fischmarkt spiele ich mit dir. Dann bin ich so stark wie der Baron im Turnier. Mit deinen Sternorden werde ich noch stärker. Du darfst Züge zurücknehmen und dir Tipps holen.' }
  ]
};
