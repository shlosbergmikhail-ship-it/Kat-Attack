// ===== Kapitel 2: Schlagen und Tauschen (Rohbau) =====
// Erst schlafen die schwarzen Figuren (Lichess-Art), dann passen sie auf und schlagen zurück (ChessMatec-Art).
// Regel für Schwarz: Schwarz schlägt nur, wenn es sich lohnt – deine Figur ist nicht beschützt
// oder sie ist mehr wert als die schwarze Figur, die schlägt.
// Kapitel 2 neu geordnet (Lehrkraft 9.12.2026, „Lohn sich das Schlagen“): Figuren schlagen, Auch der König schlägt,
// Pferdeäpfel, Was ist mehr wert?, Lohnt sich der Tausch? (ganz einfache Stellungen), neue Prüfung. Die übrigen Stationen
// stehen vorerst im Parkplatz (window.PARKPLATZ, nur im Testmodus sichtbar), bis ihr Platz feststeht.
window.KAPITEL2 = {
  id: 'k2', ueberspringen: true, titel: 'Kapitel 2', name: 'Der Mäusehafen', untertitel: 'Schlagen',
  stationen: [
    // Lehrkraft 9.12.: Zugfolge – Weiß schlägt, dann zieht Schwarz eine Figur „dumm“ so, dass Weiß sie schlagen kann, usw.
    // Runde 4 (Dame) mit mehr Figuren, die nach und nach in Reichweite ziehen.
    // Lehrkraft 11.12. (abends): dasselbe Prinzip wie in Kapitel 1 – je Figur erst „… schlägt“, dann „Der fleißige …“.
    // Beim Einführen opfert sich nach jedem Schlag sofort eine schwarze Figur: Jeder Schlag ist genau ein Zug.
    // Johannes und Mike 25.12.: eigener erster Stein. Mira zeigt einen Schlag, dann drei leichte Runden; in der letzten zieht auch Schwarz einmal
    { id: 'k2-was-schlagen', titel: 'Was heißt Schlagen?', gruppe: 'Schlagen', typ: 'schlagfolge', sprechdemo: 'schlag',
      runden: [{ figur: 'r', start: 'e2', schwarz: [['n', 'e6']], text: 'Schlag den Springer! Zieh auf sein Feld.' },
        { figur: 'b', start: 'c1', schwarz: [['r', 'g5']], text: 'Jetzt der Läufer. Schlag den Turm!' },
        { figur: 'q', start: 'd1', schwarz: [['b', 'h5'], ['n', 'g8']], text: 'Und die Dame? Schlag den Läufer!' }], // Johannes 26.12.: Hier antwortet Schwarz zum ersten Mal, einzig mit Springer h6; dann schlägt die Dame noch einmal
      intro: 'Zieh auf das Feld der schwarzen Figur. So schlägst du sie!' },
    { id: 'k2-schlagen', titel: 'Der Turm schlägt', gruppe: 'Turm', typ: 'schlagfolge', figur: 'r', schwarz: [2, 3, 3], vorfuehrung: false, // 26.12.: ohne Vorführung, das zeigt schon der erste Stein
      intro: 'Schlag eine schwarze Figur! Zieh auf ihr Feld.' },
    { id: 'k1-turm3', titel: 'Der fleißige Turm', gruppe: 'Turm', typ: 'mower', figur: 'r', bauern: true, maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Schlag mit jedem Zug einen Bauern. Kein Zug umsonst!' },
    { id: 'k2-schlagen-laeufer', titel: 'Der Läufer schlägt', gruppe: 'Läufer', typ: 'schlagfolge', figur: 'b', schwarz: [2, 3], vorfuehrung: false,
      intro: 'Der Läufer schlägt, wie er zieht: schräg. Schlag eine schwarze Figur!' },
    { id: 'k1-laeufer3', titel: 'Der fleißige Läufer', gruppe: 'Läufer', typ: 'mower', figur: 'b', bauern: true, maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Jetzt räumt der Läufer auf. Mit jedem Zug ein Bauer!' },
    { id: 'k2-schlagen-dame', titel: 'Die Dame schlägt', gruppe: 'Dame', typ: 'schlagfolge', figur: 'q', schwarz: [3, 3], vorfuehrung: false,
      intro: 'Die Dame schlägt gerade und schräg. Schlag eine schwarze Figur!' },
    { id: 'k1-dame3', titel: 'Die fleißige Dame', gruppe: 'Dame', typ: 'mower', figur: 'q', bauern: true, maeuse: [4, 5, 5, 6, 6], help: 3,
      intro: 'Vier Bauern, vier Züge! Womit fängt die Dame an?' },
    { id: 'k2-koenig', titel: 'Auch der König schlägt', gruppe: 'König', typ: 'koenigschlag',
      aufgaben: ['6k1/5ppp/8/8/8/8/5PPP/4bK2 w - - 0 1', '8/5ppp/3k4/8/2pK4/8/5PPP/8 w - - 0 1', '8/2k5/8/2Pn4/2K5/8/8/8 w - - 0 1'],
      intro: 'Auch der König darf schlagen. Aber nur Figuren, die niemand beschützt!' },
    { id: 'k2-schlagen-springer', titel: 'Der Springer schlägt', gruppe: 'Springer', typ: 'schlagfolge', figur: 'n', schwarz: [2, 3], vorfuehrung: false,
      intro: 'Der Springer landet auf der schwarzen Figur. Was dazwischen steht, ist egal. Schlag eine schwarze Figur!' },
    { id: 'k2-springer-fleiss', titel: 'Der fleißige Springer', gruppe: 'Springer', typ: 'mower', figur: 'n', bauern: true, maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Hopp, hopp, hopp! Jeder Sprung schlägt einen Bauern.' },
    // Mike 25.12.: aus „Pferdeäpfel mit Schlagen“ wird das Seepferdchen-Duell, freiwillig am Rand der Karte (Regeln wie vorher)
    { id: 'k2-aepfel', bonus: true, titel: 'Seepferdchen-Duell', gruppe: 'Extra: Seepferdchen', typ: 'apples2', stufe: 1, introFenster: true,
      dialog: [['kruemel', 'Pferdeäpfel unter Wasser?'], ['flosse', 'Die heißen hier Seeäpfel, mein Junge. Und die pieksen!']],
      intro: 'Zwei Seepferdchen gegen zwei. Sie springen wie der Springer. Wo eins losspringt, bleibt ein Seeigel. Darauf darf keiner landen! Schlagen ist erlaubt. Wer nicht mehr springen kann oder kein Seepferdchen mehr hat, verliert.',
      auftrag: 'Du bist Weiß. Tippe ein Seepferdchen an und spring los!' },
    { id: 'k2-schlagen-bauer', titel: 'Der Bauer schlägt', gruppe: 'Bauer', typ: 'schlagfolge', figur: 'p', schwarz: [1, 2], sprechdemo: 'bauer',
      intro: 'Achtung! Geradeaus zieht der Bauer nur. Er schlägt schräg nach vorn, ein Feld weit.' },
    { id: 'k1-bauer2', titel: 'Der fleißige Bauer', gruppe: 'Bauer', typ: 'mower', figur: 'p', bauern: true, maeuse: [1, 2, 3, 3, 4], help: 1,
      intro: 'Schräg nach vorn, ein Feld! Schlag den schwarzen Bauern.' },
    // Audit 19.12.: kurze Pflichtübung zum Bauerndiplom (Nr. 1); die längere Station bleibt Kür
    // Mike 25.12.: Ein Pflichtstein „Worauf passt die Figur auf?“ reicht (hieß „Felder zählen“); die lange Fassung liegt im Parkplatz
    { id: 'k2-zaehlen-kurz', titel: 'Worauf passt die Figur auf?', gruppe: 'Felder zählen', typ: 'zaehlen', runden: 3, antippen: true, nachbessern: true,
      intro: 'Deine Figur passt auf alle Felder auf, auf die sie ziehen kann. Tippe sie alle an!' },
    // 29.12. (Prüfung von Johannes, Lehrkraft: ja): „angegriffen“ und „beschützt“ kommen vor der Arena dran, im selben Boot wie „Worauf passt die Figur auf?“.
    // Kurz und mit wenigen Figuren; dafür haben Läufer, Dame, Springer und Bauer eine Schlagstufe weniger. Die langen Fassungen liegen im Parkplatz.
    { id: 'k2-angegriffen-kurz', stein: 'k2-zaehlen-kurz', titel: 'Wer wird angegriffen?', gruppe: 'Felder zählen', typ: 'attacked', runden: 3, frage: 'Welche deiner Figuren wird angegriffen?',
      intro: 'Eine Figur wird angegriffen, wenn eine schwarze Figur sie schlagen könnte.' },
    { id: 'k2-beschuetzt-kurz', stein: 'k2-zaehlen-kurz', titel: 'Wer wird beschützt?', gruppe: 'Felder zählen', typ: 'defended', runden: 3, frage: 'Welche deiner Figuren wird beschützt?',
      intro: 'Eine Figur ist beschützt, wenn eine eigene Figur zurückschlagen könnte.' },
    // Neue Prüfung (Lehrkraft 9.12.: „Neue einfache Prüfung“): drei „Lohnt sich?“, drei „Finde den Schlag“. 5 von 6.
    // Lehrkraft 12.12. (abends): Werte und Tausch sind zum Fischmarkt gewandert; die Prüfung fragt nur noch das Schlagen ab.
    // Je Figur eine Stellung mit Königen: Genau ein Schlag ist möglich, die geschlagene Figur ist ungeschützt (tools: siehe Notiz).
    { id: 'k2-boss', sprecher: 'flosse', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'pruefung2', boss: true,
      intro: 'Sechs Bretter, sechs Figuren, keine Tipps! Mit fünf richtigen hast du bestanden.',
      aufgaben: [
        { art: 'schlag', fen: 'K7/7p/8/2r5/6b1/3k4/6R1/8 w - - 0 1', gut: ['g2g4'], text: 'Nur eine Figur kannst du schlagen. Finde sie!', warum: 'Mit dem Turm schlägst du den Läufer.' },
        { art: 'schlag', fen: '8/8/8/2r5/4K3/4B3/8/k3n3 w - - 0 1', gut: ['e3c5'], text: 'Nur eine Figur kannst du schlagen. Finde sie!', warum: 'Mit dem Läufer schlägst du den Turm.' },
        { art: 'schlag', fen: 'k7/2r5/8/8/6b1/K7/5N2/8 w - - 0 1', gut: ['f2g4'], text: 'Nur eine Figur kannst du schlagen. Finde sie!', warum: 'Mit dem Springer schlägst du den Läufer.' },
        { art: 'schlag', fen: 'r7/8/8/8/7K/8/5Q1p/1k6 w - - 0 1', gut: ['f2h2'], text: 'Nur eine Figur kannst du schlagen. Finde sie!', warum: 'Mit der Dame schlägst du den Bauern.' },
        { art: 'schlag', fen: '2k5/8/8/2K5/8/4n3/5P2/4n3 w - - 0 1', gut: ['f2e3'], text: 'Nur eine Figur kannst du schlagen. Finde sie!', warum: 'Mit dem Bauern schlägst du den Springer.' },
        { art: 'schlag', fen: '8/8/1p6/5k2/3r4/2K5/8/8 w - - 0 1', gut: ['c3d4'], text: 'Nur eine Figur kannst du schlagen. Finde sie!', warum: 'Mit dem König schlägst du den Turm.' },
      ] }
  ]
};

// ===== Lehrkraft 22.12.2026: „Die einzelnen Level aufdröseln“ – jede Runde ein eigener Stein auf der Hafenkarte =====
// Wie im Katzendorf ist jeder Stein eine eigene kleine Station mit eigenen Sternen. Die erste Stufe behält die bisherige id
// (Sterne, Kompetenzen, Abzeichen und Nachtraining bleiben gültig); die weiteren Stufen heißen id-2, id-3 … und tragen
// `stufe`, `stufen` und `basis`. `rundeAb` sagt den Stationen, welche Runde der alten Station sie sind (Schwierigkeit wie vorher).
(function () {
  const K = window.KAPITEL2, raus = [];
  const ART = { schlagfolge: 'schwarz', mower: 'maeuse', koenigschlag: 'aufgaben' };
  // Mike 27.12.: neun Boote statt vierzehn. Die leichteste fleißige Stufe ist die letzte Runde im Boot derselben Figur (`stein`), Stufe 2 bis 5 warten auf Flosses Schiff
  const BOOT = { 'k1-turm3': 'k2-schlagen', 'k1-laeufer3': 'k2-schlagen-laeufer', 'k1-dame3': 'k2-schlagen-dame', 'k2-springer-fleiss': 'k2-schlagen-springer', 'k1-bauer2': 'k2-schlagen-bauer' };
  const ZAHL = ['', 'Eine', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs']; // Zahlen als Wort: so werden sie auch gesprochen
  K.stationen.forEach(st => {
    const feld = ART[st.typ] || (st.id === 'k2-zaehlen-kurz' ? 'runden' : null);
    const liste = feld === 'runden' ? Array.from({ length: st.runden }, (_, i) => i) : feld ? st[feld] : null;
    if (!liste || liste.length < 2 || st.bonus || st.boss) { raus.push(st); return; }
    liste.forEach((wert, i) => {
      const n = liste.length, s = Object.assign({}, st, { basis: st.id, stufe: i + 1, stufen: n, rundeAb: i });
      if (feld === 'runden') { s.runden = 1; s.von = n; } else s[feld] = [wert];
      if (i > 0) {
        s.id = st.id + '-' + (i + 1); s.titel = st.titel + ' · Stufe ' + (i + 1);
        if (st.typ === 'schlagfolge' || st.typ === 'koenigschlag') s.vorfuehrung = false;
        if (st.typ === 'schlagfolge') s.intro = `Stufe ${i + 1}! ${ZAHL[wert]} schwarze Figuren. Schlag sie alle!`;
        if (st.typ === 'mower') s.intro = `Stufe ${i + 1}! ${ZAHL[wert]} schwarze Bauern. Kein Zug umsonst!`;
        if (st.typ === 'koenigschlag') s.intro = `Stufe ${i + 1}! Welche Figur darf dein König schlagen?`;
      }
      // „Der fleißige …“: Stufe 1 ist Pflicht und gehört zum Boot der Figur, ab Stufe 2 freiwillig auf Flosses Schiff, offen gleich nach dem Boot (Mike 27.12.)
      if (st.typ === 'mower') { if (i < 1) { s.pflicht = true; s.stein = BOOT[st.id]; } else { s.bonus = true; s.nach = st.id; } }
      raus.push(s);
    });
  });
  K.stationen = raus;
  window.STEIN_VON = x => x.stein || x.basis || x.id; // alle Runden mit demselben Wert liegen auf einem Stein der Karte
})();

// ===== Parkplatz: ausgeklammerte Stationen (Lehrkraft 9.12.2026: „ich weiß noch nicht sicher, wohin“) =====
// Für Kinder unsichtbar, im Testmodus unten auf der Karte. Notizen der Lehrkraft dazu: Vorsicht 1 heißt künftig
// „Die rasenden Figuren“ (7.12.); bei „Angreifen ohne Gefahr“: „auch der König kann angreifen“ (7.12.).
window.PARKPLATZ = {
  id: 'park', titel: 'Parkplatz', name: 'Parkplatz: ausgeklammerte Stationen', untertitel: 'Nur im Testmodus sichtbar. Ihr Platz im Lernpfad steht noch nicht fest.',
  stationen: [
    // Mike 25.12.: Die Nachtwache kommt erst später; bis dahin liegt die fertige Station hier
    { id: 'k2-nachtwache', herkunft: 'bisher Kapitel 2', sprecher: 'flosse', titel: 'Nachtwache im Leuchtturm', gruppe: 'Extra: Nachtwache', typ: 'nachtwache', introFenster: true,
      intro: 'Diebe klauen nachts unseren Fisch! Deine Figur ist das Licht. Sie leuchtet dorthin, wo sie hinziehen kann.' },
    // Mike 25.12.: lange Fassung von „Worauf passt die Figur auf?“ (Mäusehafen, dort drei Aufgaben)
    { id: 'k1-zaehlen', herkunft: 'bisher Kapitel 2', titel: 'Worauf passt die Figur auf?', gruppe: 'Extra: Felder zählen', typ: 'zaehlen', runden: 6,
      antippen: true,
      intro: 'Deine Figur passt auf Felder auf. Im Schach heißt das: Sie kontrolliert sie. Tippe alle Felder an, auf die sie ziehen kann!' },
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

    // Lehrkraft 12.12.: aus Kapitel 5 (Partien zeigen Notation, Unterverwandlung ist eine Sonderregel, Mattbilder-Zusatz verzichtbar)
    { id: 'k5-motive', herkunft: 'bisher Kapitel 5', titel: 'Welches Mattbild?', gruppe: 'Mattbilder', typ: 'mate', mix: ['grundreihe', 'treppe', 'kuss'], anzahl: 5, nennen: true,
      intro: 'Jetzt gemischt. Setz matt und sag dann, welches Mattbild das war.' },
    { id: 'k5-leicht', herkunft: 'bisher Kapitel 5', titel: 'Springer und Läufer', gruppe: 'Mattbilder', typ: 'mate', motiv: 'leicht', anzahl: 5,
      intro: 'Auch Springer und Läufer können matt setzen, wenn der König keinen Platz mehr hat.' },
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
