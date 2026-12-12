// ===== Kapitel 2: Schlagen und Tauschen (Rohbau) =====
// Erst schlafen die schwarzen Figuren (Lichess-Art), dann passen sie auf und schlagen zurück (ChessMatec-Art).
// Regel für Schwarz: Schwarz schlägt nur, wenn es sich lohnt – deine Figur ist nicht beschützt
// oder sie ist mehr wert als die schwarze Figur, die schlägt.
// Kapitel 2 neu geordnet (Lehrkraft 9.12.2026, „Lohn sich das Schlagen“): Figuren schlagen, Auch der König schlägt,
// Pferdeäpfel, Was ist mehr wert?, Lohnt sich der Tausch? (ganz einfache Stellungen), neue Prüfung. Die übrigen Stationen
// stehen vorerst im Parkplatz (window.PARKPLATZ, nur im Testmodus sichtbar), bis ihr Platz feststeht.
window.KAPITEL2 = {
  id: 'k2', ueberspringen: true, titel: 'Kapitel 2', name: 'Der Mäusehafen', untertitel: 'Schlagen und Tauschen',
  stationen: [
    // Lehrkraft 9.12.: Zugfolge – Weiß schlägt, dann zieht Schwarz eine Figur „dumm“ so, dass Weiß sie schlagen kann, usw.
    // Runde 4 (Dame) mit mehr Figuren, die nach und nach in Reichweite ziehen.
    // Lehrkraft 11.12. (abends): dasselbe Prinzip wie in Kapitel 1 – je Figur erst „… schlägt“, dann „Der fleißige …“.
    // Beim Einführen opfert sich nach jedem Schlag sofort eine schwarze Figur: Jeder Schlag ist genau ein Zug.
    { id: 'k2-schlagen', titel: 'Der Turm schlägt', gruppe: 'Turm', typ: 'schlagfolge', figur: 'r', schwarz: [2, 3, 3],
      intro: 'Jetzt wird geschlagen! Du schlägst, indem du auf das Feld der schwarzen Figur ziehst. Die Figur muss vom Brett. Erst ziehst du, dann zieht Schwarz.' },
    { id: 'k1-turm3', titel: 'Der fleißige Turm', gruppe: 'Turm', typ: 'mower', figur: 'r', bauern: true, maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du einen schwarzen Bauern schlagen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Bauern da!' },
    { id: 'k2-schlagen-laeufer', titel: 'Der Läufer schlägt', gruppe: 'Läufer', typ: 'schlagfolge', figur: 'b', schwarz: [2, 3, 3], vorfuehrung: false,
      intro: 'Der Läufer schlägt schräg, so wie er zieht. Nach jedem Schlag zieht Schwarz und stellt sich ungeschickt hin.' },
    { id: 'k1-laeufer3', titel: 'Der fleißige Läufer', gruppe: 'Läufer', typ: 'mower', figur: 'b', bauern: true, maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du einen schwarzen Bauern schlagen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Bauern da!' },
    { id: 'k2-schlagen-dame', titel: 'Die Dame schlägt', gruppe: 'Dame', typ: 'schlagfolge', figur: 'q', schwarz: [3, 3, 4], vorfuehrung: false,
      intro: 'Die Dame schlägt gerade und schräg, so wie sie zieht. Nach jedem Schlag zieht Schwarz und stellt sich ungeschickt hin.' },
    { id: 'k1-dame3', titel: 'Die fleißige Dame', gruppe: 'Dame', typ: 'mower', figur: 'q', bauern: true, maeuse: [4, 5, 5, 6, 6], help: 3,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du einen schwarzen Bauern schlagen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Bauern da!' },
    { id: 'k2-koenig', titel: 'Auch der König schlägt', gruppe: 'König', typ: 'koenigschlag',
      aufgaben: ['6k1/5ppp/8/8/8/8/5PPP/4bK2 w - - 0 1', '8/5ppp/3k4/8/2pK4/8/5PPP/8 w - - 0 1', '8/2k5/8/2Pn4/2K5/8/8/8 w - - 0 1'],
      intro: 'Auch der König kann schlagen! Aber er darf nur Figuren schlagen, die nicht beschützt sind. Und er darf nie auf ein Feld ziehen, das angegriffen wird.' },
    { id: 'k2-schlagen-springer', titel: 'Der Springer schlägt', gruppe: 'Springer', typ: 'schlagfolge', figur: 'n', schwarz: [2, 3, 3], vorfuehrung: false,
      intro: 'Der Springer schlägt mit seinem Sprung: Er landet auf der schwarzen Figur. Was dazwischen steht, ist egal.' },
    { id: 'k2-springer-fleiss', titel: 'Der fleißige Springer', gruppe: 'Springer', typ: 'mower', figur: 'n', bauern: true, maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du einen schwarzen Bauern schlagen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Bauern da!' },
    { id: 'k2-aepfel', titel: 'Pferdeäpfel mit Schlagen', gruppe: 'Springer', typ: 'apples2', stufe: 1,
      intro: 'Das Spiel aus Kapitel 1 geht weiter, jetzt mit zwei Springern auf jeder Seite. Und jetzt darf geschlagen werden! Die weißen Pferde lassen rote Äpfel fallen, die schwarzen grüne. Auf Pferdeäpfel darf keiner springen. Wer nicht mehr springen kann oder keinen Springer mehr hat, verliert.',
      auftrag: 'Du bist Weiß. Tippe einen Springer an und spring los!' },
    { id: 'k2-schlagen-bauer', titel: 'Der Bauer schlägt', gruppe: 'Bauer', typ: 'schlagfolge', figur: 'p', schwarz: [1, 2, 2], vorfuehrung: false,
      intro: 'Achtung: Der Bauer zieht geradeaus, aber er schlägt schräg nach vorn, ein Feld weit.' },
    { id: 'k1-bauer2', titel: 'Der fleißige Bauer', gruppe: 'Bauer', typ: 'mower', figur: 'p', bauern: true, maeuse: [1, 2, 3, 3, 4], help: 1,
      intro: 'Der Bauer zieht geradeaus, aber er schlägt schräg nach vorn, ein Feld. Schlag mit jedem Zug einen schwarzen Bauern, einen nach dem anderen!' },
    { id: 'k2-werte', titel: 'Was ist mehr wert?', gruppe: 'Was lohnt sich?', typ: 'values', // seit 7.12. als Memory (Lehrkraft)
      intro: 'Jede Figur hat einen Wert. Je mehr sie kann, desto mehr ist sie wert: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9. Ein Turm ist also so viel wert wie fünf Bauern. Deck zwei Karten auf: Sie passen, wenn sie gleich viel wert sind, zum Beispiel der Turm und die Zahl 5.' }, // Johannes 7.12.: Werte vorher erklären
    // Lehrkraft 9.12. („Lohn sich das Schlagen“): ganz einfache Stellungen, immer dieselbe Lage mit anderen Figuren.
    // 18 Stellungen der Lehrkraft (Lichess-Bilder) + 2 nach ihrer Liste ergänzt (Läufer nimmt Springer, Springer nimmt Dame).
    // Die ersten beiden dienen als Vorführung. Schwarz schlägt mit der billigsten Figur zurück.
    { id: 'k2-tausch', wertetafel: true, titel: 'Lohnt sich der Tausch?', gruppe: 'Was lohnt sich?', typ: 'trade',
      intro: 'Weiß schlägt, und Schwarz schlägt vielleicht zurück. Was bleibt übrig? Der Schlag lohnt sich, ist gleich gut oder lohnt sich nicht.',
      beispiele: [{ fen: '4q1k1/ppp2p1p/6p1/1N6/1Q2b3/7P/PPP2PP1/6K1 w - - 0 1', zug: 'b4e4' }, { fen: '5nk1/ppp2p1p/5np1/3p4/4q3/Q2P3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' }],
      aufgaben: [
        { fen: '4r1k1/ppp2p1p/6p1/1N6/1R2n3/7P/PPP2PP1/6K1 w - - 0 1', zug: 'b4e4' },
        { fen: '4r1k1/ppp2p1p/6p1/8/4n3/2N4P/PPP2PP1/5RK1 w - - 0 1', zug: 'c3e4' },
        { fen: '4r1k1/ppp2p1p/6p1/8/4n3/3B3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '4r1k1/ppp2pqp/6p1/8/4n3/3Q3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '4r1k1/ppp2pnp/6p1/8/4q3/3Q3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '4q1k1/ppp2pnp/6p1/8/4r3/3Q3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '4r1k1/ppp2pnp/6p1/8/4b3/3Q3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '3r2k1/ppp2p1p/5np1/8/4b3/3B3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '4r1k1/ppp2p1p/5np1/8/4p3/3B3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' },
        { fen: '4r1k1/ppp2p1p/5np1/8/4p3/2N4P/PPP2PP1/5RK1 w - - 0 1', zug: 'c3e4' },
        { fen: '4r1k1/ppp2p1p/6p1/8/4q3/2N4P/PPP2PP1/5RK1 w - - 0 1', zug: 'c3e4' },
        { fen: '6k1/ppp2pqp/5np1/8/Q3r3/7P/PPP2PP1/2B2RK1 w - - 0 1', zug: 'a4e4' },
        { fen: '8/5ppp/8/3k4/3r4/5N2/5PPP/6K1 w - - 0 1', zug: 'f3d4' },
        { fen: '8/5ppp/8/3k4/3r4/4B3/5PPP/6K1 w - - 0 1', zug: 'e3d4' },
        { fen: '8/5ppp/8/3k4/3r4/8/5PPP/3RK3 w - - 0 1', zug: 'd1d4' },
        { fen: '3r4/5ppp/8/4k3/3p4/8/5PPP/3RK3 w - - 0 1', zug: 'd1d4' },
        { fen: '3r4/5ppp/8/4k3/3q4/8/5PPP/2RRK3 w - - 0 1', zug: 'd1d4' },
        { fen: '3r4/5ppp/8/4k3/3b4/8/5PPP/2RRK3 w - - 0 1', zug: 'd1d4' }
      ] },
    // Neue Prüfung (Lehrkraft 9.12.: „Neue einfache Prüfung“): drei „Lohnt sich?“, drei „Finde den Schlag“. 5 von 6.
    { id: 'k2-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'pruefung2', boss: true,
      intro: 'Sechs Aufgaben ohne Tipps. Mit 5 richtigen hast du bestanden.',
      aufgaben: [
        { art: 'tausch', fen: '4r1k1/ppp2p1p/6p1/8/4b3/8/PPP2PP1/4R1K1 w - - 0 1', zug: 'e1e4' },
        { art: 'schlag', fen: '4r1k1/ppp2p1p/6p1/8/4r3/2NQ3P/PPP2PP1/5RK1 w - - 0 1', gut: ['c3e4'], text: 'Schlag den schwarzen Turm so, dass es sich lohnt.', warum: 'Mit dem Springer: Du gibst 3 und bekommst 5.' },
        { art: 'tausch', fen: '6k1/ppp4p/6p1/5p2/4r3/2N4P/PPP2PP1/6K1 w - - 0 1', zug: 'c3e4' },
        { art: 'schlag', fen: '4r1k1/ppp2p1p/6p1/8/3Rq3/3Q3P/PPP2PP1/6K1 w - - 0 1', gut: ['d4e4'], text: 'Schlag die schwarze Dame mit der Figur, bei der du am meisten gewinnst.', warum: 'Mit dem Turm: Du gibst nur 5 für die Dame (9).' },
        { art: 'tausch', fen: '4r1k1/ppp2p1p/6p1/8/4b3/3B3P/PPP2PP1/6K1 w - - 0 1', zug: 'd3e4' },
        { art: 'schlag', fen: '4r1k1/ppp2p1p/6p1/1b6/4n3/3Q3P/PPP2PP1/6K1 w - - 0 1', gut: ['d3b5'], text: 'Welche schwarze Figur kannst du schlagen, ohne etwas herzugeben?', warum: 'Den Läufer: Ihn beschützt niemand.' }
      ] }
  ]
};

// ===== Parkplatz: ausgeklammerte Stationen (Lehrkraft 9.12.2026: „ich weiß noch nicht sicher, wohin“) =====
// Für Kinder unsichtbar, im Testmodus unten auf der Karte. Notizen der Lehrkraft dazu: Vorsicht 1 heißt künftig
// „Die rasenden Figuren“ (7.12.); bei „Angreifen ohne Gefahr“: „auch der König kann angreifen“ (7.12.).
window.PARKPLATZ = {
  id: 'park', titel: 'Parkplatz', name: 'Parkplatz: ausgeklammerte Stationen', untertitel: 'Nur im Testmodus sichtbar. Ihr Platz im Lernpfad steht noch nicht fest.',
  stationen: [
    { id: 'k1-koenig4', herkunft: 'bisher Kapitel 1', titel: 'Sicherer König', gruppe: 'König', typ: 'collect', figur: 'k',
      intro: 'Der König darf nie auf ein Feld, das eine schwarze Figur angreift. Rote Punkte zeigen solche Felder.',
      auftrag: 'Sammle alle Fische, ohne auf ein angegriffenes Feld zu treten.',
      runden: [
        { help: 1, gen: { fish: 2, walls: 1, wachen: ['r'], min: 3, max: 5 } },
        { help: 1, gen: { fish: 2, walls: 2, wachen: ['b'], min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 2, wachen: ['r', 'b'], min: 4, max: 6 } },
        { help: 2, gen: { fish: 2, walls: 2, wachen: ['q'], min: 3, max: 6 } }
      ] },
    { id: 'k2-angegriffen', herkunft: 'bisher Kapitel 2', titel: 'Wer wird angegriffen?', gruppe: 'Angreifen und Beschützen', typ: 'attacked', runden: 8,
      intro: 'Eine Figur wird angegriffen, wenn eine gegnerische Figur sie schlagen könnte. Tippe alle deine weißen Figuren an, die angegriffen werden.',
      beispiel: '2kr4/ppp2npp/8/3N4/8/2Q5/PP3PPP/4R1K1 w - - 0 1',
      eigene: ['r4rk1/p4pp1/Bp5p/2p1P3/6n1/8/PPP2PPP/1K1R2R1 w - - 0 1', '6b1/1p1k4/r5P1/8/8/p2PP3/N2K2B1/8 w - - 0 1', '3r1rk1/pbp2ppp/1p5q/8/3Q4/2N5/PPP2PPP/R2KR3 w - - 0 1'],
      stellungen: [
      'r1bqk2r/ppp2ppp/2n2n2/3p4/2BPP3/5N2/PP1N1PPP/R2QK2R w - - 0 1',
      'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w - - 0 1',
      'r1b2rk1/ppppnppp/1bn2q2/8/2BNP3/2P1B3/PP3PPP/RN1Q1RK1 w - - 0 1',
      'r1b2rk1/ppppnppp/2n2q2/2b5/2BNP3/2P1B3/PP3PPP/RN1QK2R w - - 0 1',
      'r3kbnr/1pp3pp/p4p2/2p5/4P1b1/1N6/PPP2PPP/RNBR2K1 w - - 0 1',
      'r1bqkbnr/1pp3pp/p4p2/2p5/3NP3/8/PPP2PPP/RNBQ1RK1 w - - 0 1',
      'r1bq1rk1/pp1nbppp/2p1p3/3n2B1/2BP4/2N1PN2/PP3PPP/2RQK2R w - - 0 1',
      'r1bq1rk1/pp1nbppp/2p1pn2/3p2B1/2PP4/2N1PN2/PP3PPP/2RQKB1R w - - 0 1',
      'rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1B3/PPP1BPPP/R2Q1RK1 w - - 0 1',
      'rnbq1rk1/1p2bppp/p2p1n2/4p3/4P3/1NN5/PPP1BPPP/R1BQ1RK1 w - - 0 1',
      'r3k2r/pppqnppp/2nb4/3p4/3P2b1/2PB1N2/PP3PPP/RNBQR1K1 w - - 0 1',
      'r2qk2r/ppp1nppp/2nb4/3p4/3P2b1/2PB1N2/PP3PPP/RNBQ1RK1 w - - 0 1',
      'r2qkbnr/pp1npppb/2p4p/7P/3P4/5NN1/PPP2PP1/R1BQKB1R w - - 0 1',
      'r2qkbnr/pp1nppp1/2p3bp/8/3P3P/5NN1/PPP2PP1/R1BQKB1R w - - 0 1',
      'r1b2rk1/ppp1qppp/2np1n2/1B2p1B1/4P3/2PP1N2/P1P2PPP/R2Q1RK1 w - - 0 1',
      'r1bq1rk1/ppp2ppp/2np1n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 1',
      'r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w - - 0 1',
      'r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2PBPNB1/PP3PPP/RN1QK2R w - - 0 1',
      'rn2k2r/pp3ppp/2p1pn2/q4b2/1bBP4/2N2N2/PPPBQPPP/R3K2R w - - 0 1',
      'rn2kb1r/pp3ppp/2p1pn2/q4b2/2BP4/2N2N2/PPPB1PPP/R2QK2R w - - 0 1',
      'r1bq1rk1/pp1nbppp/2pp1n2/8/3NP3/1BN5/PPP2PPP/R1BQ1RK1 w - - 0 1',
      'rnbq1rk1/pp2bppp/2pp1n2/8/2BNP3/2N5/PPP2PPP/R1BQ1RK1 w - - 0 1',
      'r1bq1rk1/ppp1bppp/1nn5/4p3/8/2NP1NP1/PP2PPBP/R1BQ1RK1 w - - 0 1',
      'r1bqk2r/ppp1bppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQ1RK1 w - - 0 1'
      ] },
    { id: 'k2-beschuetzt', herkunft: 'bisher Kapitel 2', titel: 'Wer wird beschützt?', gruppe: 'Angreifen und Beschützen', typ: 'defended', runden: 8, frage: 'Klicke auf die Figur, die beschützt wird.', // Lehrkraft 8.12.: einfacher, wenige Figuren
      intro: 'Eine Figur ist beschützt, wenn eine eigene Figur zurückschlagen könnte. Klicke auf die weiße Figur, die beschützt wird.' },
    { id: 'k2-bedroht', herkunft: 'bisher Kapitel 2', bonus: true, titel: 'Wer ist bedroht?', gruppe: 'Angreifen und Beschützen', typ: 'bedroht', zeit: 45, stufe: 1, sterne: [4, 8, 11], // Lehrkraft 6.12.: alle Zeitspiele 45 s
      intro: 'Schnell! Tippe jede deiner weißen Figuren an, die gerade geschlagen werden könnte, egal ob sie beschützt ist. Hast du alle, kommt sofort ein neues Brett. Falsch tippen zieht einen Punkt ab. Du hast 45 Sekunden.' }, // Lehrkraft 7.12.: nur aus Sicht von Weiß
    { id: 'k2-angreifen', herkunft: 'bisher Kapitel 2', titel: 'Angreifen ohne Gefahr', gruppe: 'Angreifen und Beschützen', typ: 'aim', modus: 'figur', help: 2, vorfuehrung: true,
      runden: [['r', ['b']], ['b', ['r']], ['n', ['q']], ['r', ['n']], ['q', ['n']], ['b', ['n']]],
      intro: 'Die schwarze Figur schläft. Greif sie an, aber stell dich so hin, dass sie dich nicht schlagen kann. Auch unterwegs nie auf ein Feld, das sie angreift!' },
    { id: 'k2-sicher', herkunft: 'bisher Kapitel 2', titel: 'In Sicherheit!', gruppe: 'Was ist sicher?', typ: 'safe', anzahl: 6,
      intro: 'Der rote Pfeil zeigt: Deine Figur wird angegriffen! Zieh sie weg oder beschütze sie mit einer anderen Figur. Die Könige schauen nur zu.' },
    { id: 'k2-vorsicht1', herkunft: 'bisher Kapitel 2', titel: 'Die rasenden Figuren', gruppe: 'Vorsicht', typ: 'guard', help: 1, vorfuehrung: true,
      aufgaben: ['vorsicht.r', 'vorsicht.b', 'vorsicht.r', 'vorsicht.b'],
      intro: 'Jetzt sind die schwarzen Figuren wach! Schwarz schlägt deine Figur, wenn sie nicht beschützt ist. Oder wenn sie mehr wert ist als die schwarze Figur, die schlägt: Einen Turm (5) für einen Bauern (1) tauscht Schwarz gern. Die Könige schauen nur zu.' },
    { id: 'k2-vorsicht2', herkunft: 'bisher Kapitel 2', titel: 'Vorsicht! Dame und Springer', gruppe: 'Vorsicht', typ: 'guard', help: 2,
      tipp: 'Geh zuerst auf die Verteidiger los: Schlag die Figur, die die anderen beschützt!', // Lehrkraft 7.12.
      aufgaben: ['vorsicht.q', 'vorsicht.n', 'vorsicht.q', 'vorsicht.n'],
      intro: 'Schlag alle schwarzen Figuren, ohne deine zu verlieren. Tipp: Geh zuerst auf die Verteidiger los! Manchmal musst du erst einen Umweg ziehen.' },
    { id: 'k2-armee1', herkunft: 'bisher Kapitel 2', titel: 'Armee 1', gruppe: 'Armee gegen Armee', typ: 'guard', help: 2, aufgaben: ['armee.a1', 'armee.a1'],
      intro: 'Zwei Türme gegen eine ganze Armee. Schlag alles, ohne eine Figur zu verlieren.' },
    { id: 'k2-armee2', herkunft: 'bisher Kapitel 2', titel: 'Armee 2', gruppe: 'Armee gegen Armee', typ: 'guard', help: 2, aufgaben: ['armee.a2', 'armee.a2'],
      intro: 'Dame und Läufer gegen fünf Figuren. Pass auf, welche schwarzen Figuren sich gegenseitig beschützen.' },
    // Lehrkraft 12.12.: aus Kapitel 4 (Königsduell ist Endspiel-Technik; „Schach mit zwei Figuren“ und „Finde alle Wege“ sind schwer und für die Regeln nicht nötig)
    { id: 'k5-erstickt', herkunft: 'bisher Kapitel 5 (12.12.: Springer-Matt später in einem eigenen Pfad)', titel: 'Ersticktes Matt', gruppe: '1. Stock: Matt setzen', typ: 'mate', motiv: 'erstickt', anzahl: 4, stufen: [1, 1, 2, 3],
      intro: 'Ersticktes Matt: Der König ist von seinen eigenen Figuren eingesperrt. Nur der Springer kann ihn jetzt noch erreichen.' },
    { id: 'k5-mehr', herkunft: 'bisher Kapitel 5 (12.12.: zu schwer, viele Figuren)', titel: 'Matt in 1 für Starke', gruppe: '1. Stock: Matt setzen', typ: 'mate', zufall: 10, stark: true, extra: ['4qrk1/5ppp/8/8/8/6P1/1Q4K1/B7', '1N3rk1/5p2/1Q3Bp1/8/8/8/6K1/7R', 'k1b5/p2R4/1pN5/8/8/1K6/8/8', '6k1/5p1p/1r4N1/8/8/1P2P2q/1Q3P1P/6K1', '5rk1/5N1p/6p1/8/8/8/6K1/B7'],
      intro: 'Für Starke: zehn Aufgaben aus dem ganzen Schachpfad, jedes Mal andere, auch mit vielen Figuren. Steht „Profi-Aufgabe“ dabei, braucht sie einen Trick aus einem späteren Kapitel. Der Tipp-Knopf hilft.' },
    { id: 'k4-abstand', herkunft: 'bisher Kapitel 4 (ersetzt durch Fischduell der Könige, 12.12.)', titel: 'Könige auf Abstand', gruppe: 'Die Könige treffen sich nie', typ: 'collect', figur: 'k', keinWachenHinweis: true,
      intro: 'Zwischen zwei Königen bleibt immer ein Feld frei, sonst gibt’s Fauchkrach! Sie stehen nie direkt nebeneinander, auch nicht schräg, denn sonst würden sie sich gegenseitig angreifen. Sammle die Fische und halte immer ein Feld Abstand zum schwarzen König. Rote Punkte zeigen die verbotenen Felder.',
      auftrag: 'Sammle alle Fische. Nie direkt neben den schwarzen König!',
      runden: [
        { help: 1, gen: { fish: 2, wachen: ['k'], min: 3, max: 5 } },
        { help: 1, gen: { fish: 3, wachen: ['k'], min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 1, wachen: ['k'], min: 4, max: 7 } }
      ] },
    { id: 'k4-duell', herkunft: 'bisher Kapitel 4', titel: 'Königsduell', gruppe: 'Die Könige treffen sich nie', typ: 'kingduel', runden: 4, help: 1,
      stufen: [[3, 4, 1], [3, 5, 1], [4, 6, 2], [5, 7, 2]],
      intro: 'Königsduell! Bring deinen König auf die letzte Reihe (golden markiert). Der schwarze König stellt sich dir in den Weg. Und denk dran: Die Könige treffen sich nie. Lauf an ihm vorbei!' },

    { id: 'k4-duell2', herkunft: 'bisher Kapitel 4', titel: 'Nutze den Fehler!', gruppe: 'Die Könige treffen sich nie', typ: 'kingduel', runden: 3, fehler: 3,
      stufen: [[4, 6, 1], [5, 7, 2], [5, 7, 2]],
      intro: 'Diesmal macht der schwarze König ab und zu einen Fehler. Merkst du es? Dann nutz ihn sofort aus und lauf an ihm vorbei!' },

    { id: 'k4-geben2', herkunft: 'bisher Kapitel 4', titel: 'Schach mit zwei Figuren', gruppe: 'Schach', typ: 'givecheck', aufgaben: ['RB', 'QN', 'RN', 'BN', 'RB', 'QN'],
      intro: 'Jetzt hast du zwei Figuren. Welche kann sicher Schach geben?' },

    { id: 'k4-raus2', herkunft: 'bisher Kapitel 4', titel: 'Finde alle Wege', gruppe: 'Aus dem Schach', typ: 'escape', alle: true, aufgaben: [['RN', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Finde ALLE Züge, die deinen König retten.' },
    // Lehrkraft 12.12.: aus Kapitel 5 (Partien zeigen Notation, Unterverwandlung ist eine Sonderregel, Mattbilder-Zusatz verzichtbar)
    { id: 'k5-motive', herkunft: 'bisher Kapitel 5', titel: 'Welches Mattbild?', gruppe: 'Mattbilder', typ: 'mate', mix: ['grundreihe', 'treppe', 'kuss'], anzahl: 5, nennen: true,
      intro: 'Jetzt gemischt. Setz matt und sag dann, welches Mattbild das war.' },
    { id: 'k5-leicht', herkunft: 'bisher Kapitel 5', titel: 'Springer und Läufer', gruppe: 'Mattbilder', typ: 'mate', motiv: 'leicht', anzahl: 5,
      intro: 'Auch Springer und Läufer können matt setzen, wenn der König keinen Platz mehr hat.' },
    { id: 'k5-umwandlung', herkunft: 'bisher Kapitel 5', titel: 'Nicht immer die Dame!', gruppe: 'Für Profis: Besondere Umwandlung', typ: 'special',
      intro: 'Kommt ein Bauer auf die letzte Reihe, darfst du dir eine Figur aussuchen: Dame, Turm, Läufer oder Springer. Meistens ist die Dame am besten. Aber nicht immer: Manchmal setzt die Dame patt, dann ist der Turm besser. Und manchmal setzt nur der Springer matt! Zieh den Bauern nach vorn und wähl die Figur.',
      falsch: 'Hier geht es um den Bauern. Zieh ihn auf die letzte Reihe!',
      runden: [
        { fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'c7c8r', text: 'Mach aus dem Bauern eine starke Figur. Aber Vorsicht vor Patt!', gut: 'Richtig, ein Turm! Eine Dame wäre hier Patt gewesen. Mit dem Turm setzt du bald matt.' },
        { fen: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'f7f8r', text: 'Noch einmal: Welche Figur gewinnt, ohne Patt zu setzen?', gut: 'Genau! Mit der Dame wäre es Patt gewesen.' },
        { fen: '4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1', ziel: 'd7d8n', text: 'Hier setzt nur eine einzige Figur matt. Welche?', gut: 'Springer-Matt! Eine Dame auf d8 gibt kein Schach. Das nennt man Unterverwandlung.' },
        { fen: '8/6Pp/5K1k/7p/8/8/8/8 w - - 0 1', ziel: 'g7g8n', text: 'Matt mit Umwandlung! Welche Figur?', gut: 'Springer-Matt! Er springt dem König direkt ins Gesicht.' },
        { fen: '8/pP6/k1K5/p7/8/8/8/8 w - - 0 1', ziel: 'b7b8n', text: 'Und hier?', gut: 'Wieder der Springer! Du hast es raus.' },
        { fen: '1K6/2P5/pk6/pp6/8/2R5/8/8 w - - 0 1', ziel: 'c7c8n', text: 'Die letzte: Welche Figur setzt matt?', gut: 'Springer-Matt! Du weißt jetzt: Bei der Umwandlung immer kurz nachdenken.' }
      ] },
    { id: 'k5-seekadett', herkunft: 'bisher Kapitel 5', titel: 'Die Falle mit der Dame', gruppe: 'Partien nachspielen', typ: 'nachspielen', letzterSelbst: true,
      partie: ['e4', 'e5', 'Lc4', 'd6', 'Sf3', 'Lg4', 'Sc3', 'g6', 'Sxe5', 'Lxd1', 'Lxf7+', 'Ke7', 'Sd5#'],
      intro: 'Mira erzählt: „Diesen uralten Trick zeige ich jedem, der Schach lernt. Lies mit und spiel ihn nach, du ziehst für beide Seiten!“',
      kommentare: {
        0: 'Weiß fängt an, Schwarz antwortet. Lies jeden Zug genau!',
        5: 'Schwarz greift den Springer an und denkt: Der Springer kann nicht weg, sonst ist die Dame dahinter weg!',
        8: 'Jetzt kommt der Trick: Weiß zieht den Springer trotzdem weg und lässt die Dame einfach stehen!',
        9: 'Schwarz sieht nur die Dame … und schnappt zu!',
        10: 'Großer Fehler! Jetzt schlagen die kleinen weißen Figuren zu.'
      },
      tippLetzter: 'Der Springer auf c3 kann noch einmal springen …',
      schluss: 'Matt! Drei kleine Figuren gegen den König, und die schwarze Dame hilft gar nicht. Das heißt Seekadettenmatt. Merke: Wer gierig die Dame schlägt, kann matt werden!' },
    { id: 'k5-oper', herkunft: 'bisher Kapitel 5', titel: 'Morphys Partie in der Oper', gruppe: 'Partien nachspielen', typ: 'nachspielen', letzterSelbst: true,
      partie: ['e4', 'e5', 'Sf3', 'd6', 'd4', 'Lg4', 'dxe5', 'Lxf3', 'Dxf3', 'dxe5', 'Lc4', 'Sf6', 'Db3', 'De7', 'Sc3', 'c6', 'Lg5', 'b5', 'Sxb5', 'cxb5', 'Lxb5+', 'Sbd7', '0-0-0', 'Td8', 'Txd7', 'Txd7', 'Td1', 'De6', 'Lxd7+', 'Sxd7', 'Db8+', 'Sxb8', 'Td8#'],
      intro: 'Mira erzählt: „Das ist eine der berühmtesten Partien der Welt. Paul Morphy hat sie 1858 in der Oper von Paris gespielt, mitten in einer Vorstellung!“ Spiel sie nach, du ziehst für beide Seiten.',
      kommentare: {
        0: 'Morphy spielt Weiß. Achte genau auf die Buchstaben!',
        7: 'Schwarz tauscht seinen Läufer gegen den Springer. Weiß holt dafür die Dame ins Spiel.',
        10: 'Morphy bringt eine Figur nach der anderen heraus. Schwarz trödelt.',
        12: 'Die Dame greift f7 und b7 gleichzeitig an!',
        18: 'Morphy opfert seinen Springer! Er will die Linien öffnen.',
        22: 'Lange Rochade, 0-0-0: Der König ist sicher und der Turm steht sofort auf der offenen Linie.',
        24: 'Noch ein Opfer! Morphy gibt einen Turm, damit der andere kommen kann.',
        30: 'Und jetzt das Schönste: Morphy opfert sogar seine Dame!'
      },
      tippLetzter: 'Ein Turm kann noch ziehen … und die letzte Reihe ist offen.',
      schluss: 'Matt! Mira hat Springer, Turm und Dame geopfert und trotzdem gewonnen, weil ihre Figuren schneller im Spiel waren. Diese Partie hat wirklich jemand so gespielt: Paul Morphy, 1858 in der Oper von Paris.' },
  ]
};
