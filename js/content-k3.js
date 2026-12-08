// ===== Kapitel 3: Die Katzenarena (neu nach dem Entwurf der Lehrkraft, 8.12.2026: „Katzenarena überarbeitet“) =====
// Regel (Entscheidung 8.12.): Ein Bauer auf der letzten Reihe wird zur Dame, das Spiel geht weiter (weiter: true).
// Gewonnen hat, wer alle gegnerischen Figuren schlägt; Könige zählen nicht mit. Wer nicht mehr ziehen kann, verliert.
// Mit Königen (Station „Könige und Bauern“) gelten die Königsregeln aus Kapitel 2: nie auf ein angegriffenes Feld,
// nie eine beschützte Figur schlagen. Kein Matt als Ziel.
// runden: mehrere Stellungen nacheinander; zufall = Anteil der Zufallszüge des Computers (mehr = schwächer), erste
// Schätzung, mit Kindern zu prüfen. Nach drei Niederlagen wird er automatisch leichter.
window.KAPITEL3 = {
  id: 'k3', titel: 'Kapitel 3', name: 'Die Katzenarena', untertitel: 'Mini-Partien',
  regeln: 'Erst kämpfen wir ohne König. Erreicht ein Bauer die letzte Reihe, wird er zur Dame, und das Spiel geht weiter. Gewonnen hat, wer alle gegnerischen Figuren schlägt. Wer nicht mehr ziehen kann, verliert. Und wie im echten Turnier: Wer eine Figur berührt, muss sie auch ziehen (berührt, geführt).',
  stationen: [
    { id: 'k3-bauernschlacht', titel: 'Bauernschlacht', gruppe: 'Bauern gegen Bauern', typ: 'minigame', weiter: true, maxZuege: 160,
      runden: [
        { fen: '8/2p1p1p1/8/8/8/8/2PPPP2/8 w - - 0 1', zufall: 0.35 },
        { fen: '8/p3p1p1/1p1p4/8/8/7P/P1PPPP2/8 w - - 0 1', zufall: 0.3, intro: 'Etwas schwerer, dieselbe Aufgabe: Hol dir eine Dame und schlag alle Bauern.' },
        { fen: '8/ppppp1pp/8/8/8/8/PPPPPPPP/8 w - - 0 1', zufall: 0.3, intro: 'Jetzt fast alle Bauern. Dieselbe Aufgabe!' }
      ],
      intro: 'Bauern gegen Bauern. Bring einen Bauern auf die letzte Reihe, dort wird er zur Dame. Dann schlag mit ihr alle schwarzen Bauern!',
      tipp: 'Lass deine Bauern zusammen laufen: Ein Bauer beschützt den Bauern, der schräg vor ihm steht.' },
    { id: 'k3-damejagd', titel: 'Die Dame räumt auf', gruppe: 'Figuren gegen Bauern', typ: 'minigame', weiter: true, maxZuege: 140,
      runden: [
        { fen: '8/pp1pp1pp/8/8/8/8/8/4Q3 w - - 0 1', zufall: 0.65 },
        { fen: '8/pppppppp/8/8/8/8/8/4Q3 w - - 0 1', zufall: 0.7, intro: 'Jetzt gegen alle acht Bauern!' }
      ],
      intro: 'Deine Dame gegen die Bauern. Schlag alle, bevor einer unten ankommt und zur Dame wird!',
      tipp: 'Stell die Dame nie schräg vor einen Bauern, sonst schlägt er sie. Schlag zuerst die Bauern, die am weitesten vorn sind.' },
    { id: 'k3-tuerme', titel: 'Das Turm-Team', gruppe: 'Figuren gegen Bauern', typ: 'minigame', weiter: true, maxZuege: 160,
      runden: [{ fen: '8/pppppppp/8/8/8/8/8/R6R w - - 0 1', zufall: 0.65 }],
      intro: 'Zwei Türme gegen acht Bauern. Die Türme schützen sich gegenseitig, wenn sie auf einer Reihe stehen.',
      tipp: 'Stell einen Turm hinter die Bauern. Von dort schlägt er sie, ohne geschlagen zu werden.' },
    { id: 'k3-springer', titel: 'Springer und Bauern', gruppe: 'Mit Figuren und Bauern', typ: 'minigame', weiter: true, maxZuege: 160,
      runden: [
        { fen: '8/p1p1pppp/8/8/8/1PP1P2P/N4PP1/8 w - - 0 1', zufall: 0.3 },
        { fen: '8/p1p1pp1p/3p3p/8/6P1/2P1P2P/N2P2P1/8 w - - 0 1', zufall: 0.3, intro: 'Noch einmal Springer und Bauern, jetzt gegen sieben Bauern.' }
      ],
      intro: 'Dein Springer hilft deinen Bauern. Hol dir eine Dame und schlag alle schwarzen Bauern!',
      tipp: 'Bevor du ziehst: Kann Schwarz eine Figur von dir schlagen, die nicht beschützt ist?' },
    { id: 'k3-koenige', titel: 'Könige und Bauern', gruppe: 'Mit Figuren und Bauern', typ: 'minigame', weiter: true, maxZuege: 180,
      runden: [{ fen: '4k3/ppp2ppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1', zufall: 0.3 }],
      regeln: 'Jetzt sind die Könige dabei! Der König darf nie auf ein Feld ziehen, das angegriffen wird, und nie eine beschützte Figur schlagen. Matt gibt es hier noch nicht: Gewonnen hat, wer alle gegnerischen Bauern schlägt. Ein Bauer auf der letzten Reihe wird zur Dame.',
      intro: 'Könige und Bauern. Auch dein König kann mitkämpfen und Bauern schnappen!',
      tipp: 'Dein König ist hier eine starke Figur: Schick ihn nach vorn zu den Bauern, aber nie auf ein angegriffenes Feld.' },
    { id: 'k3-fangen', titel: 'Springer fangen', gruppe: 'Mit Figuren und Bauern', typ: 'minigame', maxZuege: 80,
      runden: [{ fen: '2n5/8/8/8/8/8/8/R3Q2R w - - 0 1', zufall: 0 }],
      intro: 'Zwei Türme und die Dame gegen einen schwarzen Springer. Fang ihn! Aber pass auf: Er schlägt jede Figur, die nicht beschützt ist.',
      tipp: 'Nimm dem Springer die Felder weg, auf die er springen kann, und lass keine Figur ungeschützt in seiner Nähe.' },

    // Alte Stationen (Kleine Bauernschlacht, Schnelle Dame, Bauernjagd, Kleine Armee, Mini-Schach, fünf Bonus-Partien) am 8.12.
    // ersetzt (Entscheidung der Lehrkraft). Die Prüfung bleibt, weil die Geschichte sie braucht; sie gilt jetzt auch mit „weiter“.
    { id: 'k3-baron', titel: 'Barons Herausforderung', gruppe: 'Prüfung', typ: 'minigame', boss: true, weiter: true, zufall: 0.1, maxZuege: 200,
      fen: '1nb2r2/2ppppp1/8/8/8/8/2PPPPP1/1NB2R2 w - - 0 1',
      intro: 'Turm, Springer, Läufer und 5 Bauern gegen die Truppe des Barons. Gewinne, und Kapitel 3 ist geschafft!',
      tipp: 'Schau vor jedem Zug: Was greift Schwarz gerade an?' }
  ]
};
