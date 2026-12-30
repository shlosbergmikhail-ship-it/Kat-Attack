// ===== Kapitel 3: Die Katzenarena (neu nach dem Entwurf der Lehrkraft, 8.12.2026: „Katzenarena überarbeitet“) =====
// Regel (Entscheidung 8.12.): Ein Bauer auf der letzten Reihe verwandelt sich, das Spiel geht weiter (weiter: true).
// Gewonnen hat, wer alle gegnerischen Figuren schlägt; Könige zählen nicht mit. Wer nicht mehr ziehen kann, verliert.
// Mit Königen (Station „Könige und Bauern“) gelten die Königsregeln aus Kapitel 2: nie auf ein angegriffenes Feld,
// nie eine beschützte Figur schlagen. Kein Matt als Ziel.
// runden: mehrere Stellungen nacheinander; zufall = Anteil der Zufallszüge des Computers (mehr = schwächer), erste
// Schätzung, mit Kindern zu prüfen. Nach drei Niederlagen wird er automatisch leichter.
window.KAPITEL3 = {
  id: 'k3', titel: 'Kapitel 3', name: 'Die Katzenarena', untertitel: 'Mini-Partien',
  // Lehrkraft 23.12.: Der lange Regeltext kam vor jeder Station. Jetzt ganz nur beim ersten Mal, danach ein Satz (Knopf „Alle Regeln“)
  regeln: '<ul class="regel-liste"><li>Wir spielen erst einmal ohne König.</li><li>Gewonnen hat, wer alle gegnerischen Figuren schlägt.</li><li>Ein Bauer auf der letzten Reihe verwandelt sich. Du darfst wählen, meistens nimmt man die Dame. Dann geht das Spiel weiter.</li><li>Wer nicht mehr ziehen kann, verliert. Das ist eine Regel der Katzenarena. Im richtigen Schach ist es anders, das lernst du später.</li></ul>',
  regelnKurz: 'Schlag alle schwarzen Figuren.',
  stationen: [
    // Lehrkraft 25.12.: neue Stellungen für Bauernschlacht, Springer/Läufer und Könige (docs/MERKLISTE.md); Dame und Türme unverändert
    // Mike 27.12.: erst Dame und Türme gegen Bauern, dann Bauern gegen Bauern
    { id: 'k3-damejagd', titel: 'Die Dame räumt auf', gruppe: 'Figuren gegen Bauern', typ: 'minigame', weiter: true, maxZuege: 140,
      runden: [
        { fen: '8/1p1pp1p1/8/8/8/8/8/4Q3 w - - 0 1', zufall: 0.65 }, // 29.12.: vier statt sechs Bauern, der Einstieg war schwerer als die Bauernschlacht danach (Johannes' Prüfung)
        { fen: '8/pppppppp/8/8/8/8/8/4Q3 w - - 0 1', zufall: 0.7, intro: 'Jetzt gegen alle acht Bauern!' }
      ],
      intro: 'Deine Dame gegen die Bauern. Schlag alle, bevor einer unten ankommt und sich verwandelt!',
      tipp: 'Stell die Dame nie schräg vor einen Bauern, sonst schlägt er sie. Schlag zuerst die Bauern, die am weitesten vorn sind.' },
    { id: 'k3-tuerme', lob7: true, titel: 'Das Turm-Team', gruppe: 'Figuren gegen Bauern', typ: 'minigame', weiter: true, maxZuege: 160,
      runden: [{ fen: '8/pppppppp/8/8/8/8/8/R6R w - - 0 1', zufall: 0.65 }],
      intro: 'Zwei Türme gegen acht Bauern. Auf einer Reihe oder Linie schützen sich die Türme gegenseitig, wenn nichts dazwischensteht.',
      tipp: 'Stell einen Turm hinter die Bauern. Von dort schlägt er sie, ohne geschlagen zu werden.' },
    { id: 'k3-bauernschlacht', titel: 'Bauernschlacht', gruppe: 'Bauern gegen Bauern', typ: 'minigame', weiter: true, maxZuege: 160,
      runden: [
        { fen: '8/1p1p1p2/8/8/8/8/1PPPPPP1/8 w - - 0 1', zufall: 0.35 },
        { fen: '8/1p1pp1p1/8/8/8/3P3P/PP1PPP2/8 w - - 0 1', zufall: 0.3, intro: 'Etwas schwerer, dieselbe Aufgabe: Hol dir eine Dame und schlag alle Bauern.' },
        { fen: '8/1pppppp1/8/8/8/8/PPPPPPPP/8 w - - 0 1', zufall: 0.3, intro: 'Jetzt sind es noch mehr Bauern. Dieselbe Aufgabe!' }
      ],
      intro: 'Bauern gegen Bauern. Bring einen Bauern auf die letzte Reihe, dort verwandelt er sich, am besten in eine Dame. Dann schlag mit ihr alle schwarzen Bauern!',
      tipp: 'Lass deine Bauern zusammen laufen: Ein Bauer beschützt den Bauern, der schräg vor ihm steht.' },
    { id: 'k3-springer', titel: 'Springer, Läufer, Bauern', gruppe: 'Mit Figuren und Bauern', typ: 'minigame', weiter: true, maxZuege: 160,
      runden: [
        { fen: '8/1pp2pp1/8/p6p/8/B4N2/PPPPPPPP/8 w - - 0 1', zufall: 0.3 },
        { fen: '8/1pp2pp1/8/B6p/8/5N2/PPPPPPPP/8 w - - 0 1', zufall: 0.3, intro: 'Noch einmal, aber dein Läufer steht jetzt schon weiter vorn. Pass gut auf ihn auf!' }
      ],
      intro: 'Dein Springer und dein Läufer helfen deinen Bauern. Hol dir eine Dame und schlag alle schwarzen Bauern!',
      tipp: 'Bevor du ziehst: Kann Schwarz eine Figur von dir schlagen, die nicht beschützt ist?' },
    { id: 'k3-koenige', koenigTipp: true, titel: 'Könige und Bauern', gruppe: 'Mit Figuren und Bauern', typ: 'minigame', weiter: true, maxZuege: 180,
      runden: [{ fen: '4k3/1pp2pp1/8/p6p/4K3/8/PPPPPPPP/8 w - - 0 1', zufall: 0.3 }],
      regeln: 'Jetzt sind die Könige dabei! Der König darf nie auf ein Feld ziehen, das angegriffen wird, und nie eine beschützte Figur schlagen. Wird dein König angegriffen, musst du ihn sofort retten. Kann er sich nicht mehr retten, ist die Partie zu Ende. Mehr dazu lernst du am Königshof und im Mattturm. Sonst gewinnt, wer alle gegnerischen Bauern schlägt. Ein Bauer auf der letzten Reihe verwandelt sich.',
      intro: 'Könige und Bauern. Auch dein König kann mitkämpfen und Bauern schnappen!',
      tipp: 'Dein König ist hier eine starke Figur und steht schon vorn: Lauf mit ihm zu den Bauern, aber nie auf ein angegriffenes Feld.' },
    { id: 'k3-kick', bonus: true, ohneGold: true, titel: 'Katzenkick', gruppe: 'Freies Spiel', typ: 'katzenkick', sprecher: 'tatze', coords: false,
      intro: 'Anpfiff! Welche Figur spielt den Ball von 1 zu 2?' },
    // Johannes 26.12.: neues Bonusspiel an der Stelle von „Springer fangen“ (js/torwart.js), freiwillig, nicht nötig für Gold
    { id: 'k3-torwart', bonus: true, ohneGold: true, titel: 'Tatze im Tor', gruppe: 'Freies Spiel', typ: 'torwart', danach: { id: 'k3-sturm', von: 'tatze', frage: 'Rollentausch! Willst du jetzt stürmen, und ich halte?' }, sprecher: 'tatze',
      intro: 'Du bist im Tor! Schlag die Bauern, wenn sie in deinen Strafraum kommen. Nach jedem Zug laufen alle ein Feld weiter.' },
    // Johannes 26.12.: Rollentausch (js/sturm.js). Am Tor wählt das Kind aus, dazu fragt Tatze nach dem ersten Spiel im Tor
    { id: 'k3-sturm', bonus: true, ohneGold: true, titel: 'Du stürmst', gruppe: 'Freies Spiel', typ: 'sturm', sprecher: 'tatze',
      intro: 'Jetzt stürmst du, und ich halte! Bring einen Bauern ins Tor. Ich bleibe im Strafraum. Auf roten Feldern kann ich dich schlagen.' },

    // Alte Stationen (Kleine Bauernschlacht, Schnelle Dame, Bauernjagd, Kleine Armee, Mini-Schach, fünf Bonus-Partien) am 8.12.
    // ersetzt (Entscheidung der Lehrkraft). Prüfung seit 8.12. (Lehrkraft, Vorschlag 1): Könige und alle Bauern gegen den
    // Baron – der Höhepunkt der Arena und die Brücke zum Königshof in Kapitel 4. Simulation (14 Partien, Baron 20 % Zufall):
    // gutes Kind 7 Siege, mittleres 4; mit Kindern zu prüfen.
    // Audit 19.12. (Lehrkraft: Baron nur Gegner im Finale): Trainer Tatze spielt, der Baron schaut von der Tribüne zu.
    { id: 'k3-baron', koenigTipp: true, titel: 'Tatzes Herausforderung', sprecher: 'tatze', gruppe: 'Prüfung', typ: 'minigame', boss: true, weiter: true, stufe: 1.5, zufall: 0.45, maxZuege: 240, // Lehrkraft 11.12.: „bissle stärker“ – schlägt öfter, Kind gewinnt in der Simulation rund 30 statt 43 %
      fen: '4k3/1pppppp1/8/8/8/8/1PPPPPP1/4K3 w - - 0 1', remisGilt: true, // 29.12. (Lehrkraft): sechs statt acht Bauern, ein Unentschieden reicht für einen Stern
      regeln: 'Könige und sechs Bauern, wie bei „Könige und Bauern“. Der König darf nie auf ein angegriffenes Feld ziehen und nie eine beschützte Figur schlagen. Ein Bauer auf der letzten Reihe verwandelt sich. Gewonnen hat, wer alle gegnerischen Bauern und Figuren schlägt. Ein Unentschieden reicht auch: Dafür bekommst du einen Stern.',
      intro: 'Mein König, sechs Bauern und ich. Du hast die gleichen Figuren. Wenn du mich besiegst, gehört der Orden dir!',
      tipp: 'Bring deinen König nach vorn, aber nie auf ein angegriffenes Feld. Lass deine Bauern zusammen laufen und hol dir eine Dame.' }
  ]
};

// Johannes 26.12.: „Springer fangen“ aus der Katzenarena genommen, liegt jetzt im Parkplatz (nur im Testmodus sichtbar)
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(
    { id: 'k3-fangen', herkunft: 'bisher Kapitel 3', titel: 'Springer fangen', gruppe: 'Mit Figuren und Bauern', typ: 'minigame', maxZuege: 80,
      runden: [{ fen: '2n5/8/8/8/8/8/8/R3Q2R w - - 0 1', zufall: 0 }],
      intro: 'Zwei Türme und die Dame gegen einen schwarzen Springer. Fang ihn! Aber pass auf: Er schlägt jede Figur, die nicht beschützt ist.',
      tipp: 'Nimm dem Springer die Felder weg, auf die er springen kann, und lass keine Figur ungeschützt in seiner Nähe.' }
);
