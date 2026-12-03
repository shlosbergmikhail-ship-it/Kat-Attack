// ===== Kapitel 3: Mini-Partien ohne König (Rohbau, Fassung 30.11.) =====
// Regel: Gewonnen hat, wer alle gegnerischen Figuren schlägt oder einen Bauern auf die letzte Reihe bringt.
// Wer nicht mehr ziehen kann, verliert. Kein König, kein Schach, kein en passant, keine Rochade.
// Kleine Partien zuerst (Lernziel: in gegnerischen Zügen denken), große Partien als Bonus.
// zufall: Anteil der Zufallszüge des Computers (mehr = schwächer); nach drei Niederlagen wird er automatisch leichter.
// Stärke per Simulation eingestellt (tools/sim3.js), mit Kindern noch zu prüfen.
window.KAPITEL3 = {
  id: 'k3', titel: 'Kapitel 3', name: 'Die Katzenarena', untertitel: 'Mini-Partien ohne König',
  regeln: 'Es gibt keinen König. Du gewinnst, wenn du alle schwarzen Figuren schlägst oder ein Bauer von dir die letzte Reihe erreicht. Wer nicht mehr ziehen kann, verliert. Und wie im echten Turnier: Wer eine Figur berührt, muss sie auch ziehen (berührt, geführt).',
  stationen: [
    { id: 'k3-bauern3', titel: 'Kleine Bauernschlacht', gruppe: 'Erste Kämpfe', typ: 'minigame', zufall: 0.35, maxZuege: 80,
      fen: '8/3ppp2/8/8/8/8/3PPP2/8 w - - 0 1',
      intro: 'Drei Bauern gegen drei Bauern. Ihr zieht abwechselnd. Wer zuerst die letzte Reihe erreicht oder alle fängt, gewinnt!',
      tipp: 'Ein Bauer beschützt den Bauern, der schräg vor ihm steht. Lauf nicht allein los.' },
    { id: 'k3-dame2', titel: 'Die schnelle Dame', gruppe: 'Erste Kämpfe', typ: 'minigame', zufall: 0.4, maxZuege: 80,
      fen: '8/2p2p2/8/8/8/8/8/3Q4 w - - 0 1',
      intro: 'Deine Dame gegen 2 Bauern. Schlag sie, bevor einer die letzte Reihe erreicht!',
      tipp: 'Stell die Dame nie schräg vor einen Bauern, sonst schlägt er sie.' },
    { id: 'k3-dame5', titel: 'Die Bauernjagd', gruppe: 'Erste Kämpfe', typ: 'minigame', zufall: 0.65, maxZuege: 120,
      fen: '8/p1p1p1p1/8/7p/8/8/8/3Q4 w - - 0 1',
      intro: 'Jetzt gegen 5 Bauern. Behalte alle im Blick!',
      tipp: 'Schlag zuerst die Bauern, die am weitesten vorn sind.' },
    { id: 'k3-tuerme', titel: 'Das Turm-Team', gruppe: 'Erste Kämpfe', typ: 'minigame', zufall: 0.6, maxZuege: 120,
      fen: '8/1p2p1p1/8/8/8/8/8/R6R w - - 0 1',
      intro: 'Zwei Türme gegen 3 Bauern. Die Türme schützen sich gegenseitig, wenn sie auf einer Reihe stehen.',
      tipp: 'Stell einen Turm hinter die Bauern. Von dort schlägt er sie, ohne geschlagen zu werden.' },

    { id: 'k3-armee', titel: 'Die kleine Armee', gruppe: 'Mit mehreren Figuren', typ: 'minigame', zufall: 0.1, maxZuege: 120,
      fen: '2b5/3ppp2/8/8/8/8/3PPP2/2B3N1 w - - 0 1',
      intro: 'Läufer, Springer und 3 Bauern. Überleg bei jedem Zug: Welche Figur ziehe ich?',
      tipp: 'Bevor du ziehst: Kann Schwarz eine Figur von dir schlagen, die nicht beschützt ist?' },
    { id: 'k3-mini', titel: 'Mini-Schach', gruppe: 'Mit mehreren Figuren', typ: 'minigame', zufall: 0.2, maxZuege: 140,
      fen: '2b3n1/2pppp2/8/8/8/8/2PPPP2/2B3N1 w - - 0 1',
      intro: 'Beide Seiten haben Läufer, Springer und 4 Bauern. Eine richtige kleine Partie!',
      tipp: 'Bring erst Springer und Läufer ins Spiel und lass deine Bauern zusammen.' },

    { id: 'k3-bauern8', bonus: true, titel: 'Bauernkloppen', gruppe: 'Bonus', typ: 'minigame', zufall: 0.35, maxZuege: 120,
      fen: '8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1',
      intro: 'Alle 8 Bauern gegen alle 8 Bauern!',
      tipp: 'Bauern in einer schrägen Kette sind schwer zu fangen.' },
    { id: 'k3-dame8', bonus: true, titel: 'Dame gegen 8 Bauern', gruppe: 'Bonus', typ: 'minigame', zufall: 0.7, maxZuege: 120,
      fen: '8/pppppppp/8/8/8/8/8/3Q4 w - - 0 1',
      intro: 'Die große Bauernjagd: deine Dame gegen alle 8 Bauern.',
      tipp: 'Halte die Dame weit weg und schlag die Bauern, die allein stehen oder am weitesten vorn sind.' },
    { id: 'k3-turm', bonus: true, titel: 'Mit Turm', gruppe: 'Bonus', typ: 'minigame', zufall: 0.05, maxZuege: 140,
      fen: 'rnb5/pppppppp/8/8/8/8/PPPPPPPP/RNB5 w - - 0 1',
      intro: 'Turm, Springer, Läufer und 8 Bauern auf jeder Seite.',
      tipp: 'Bevor du ziehst: Kann Schwarz eine Figur von dir schlagen, die nicht beschützt ist?' },
    { id: 'k3-dame', bonus: true, titel: 'Mit Dame', gruppe: 'Bonus', typ: 'minigame', zufall: 0.05, maxZuege: 150,
      fen: '3q1bnr/pppppppp/8/8/8/8/PPPPPPPP/3Q1BNR w - - 0 1',
      intro: 'Dame, Läufer, Springer, Turm und 8 Bauern auf jeder Seite. Pass gut auf deine Dame auf!',
      tipp: 'Bring erst Springer und Läufer ins Spiel, die Dame kommt später.' },
    { id: 'k3-gross', bonus: true, titel: 'Die große Partie', gruppe: 'Bonus', typ: 'minigame', zufall: 0, maxZuege: 180,
      fen: 'rnbq1bnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQ1BNR w - - 0 1',
      intro: 'Alle Figuren außer dem König. Die große Herausforderung!',
      tipp: 'Schau vor jedem Zug: Was greift Schwarz gerade an?' },

    { id: 'k3-baron', titel: 'Barons Herausforderung', gruppe: 'Prüfung', typ: 'minigame', boss: true, zufall: 0.1, maxZuege: 150,
      fen: '1nb2r2/2ppppp1/8/8/8/8/2PPPPP1/1NB2R2 w - - 0 1',
      intro: 'Turm, Springer, Läufer und 5 Bauern gegen die Truppe des Barons. Gewinne, und Kapitel 3 ist geschafft!',
      tipp: 'Schau vor jedem Zug: Was greift Schwarz gerade an?' }
  ]
};
