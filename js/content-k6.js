// ===== Kapitel 6: Der Fischmarkt =====
// Figurenwerte in Fischen (Bauer 1, Springer und Läufer 3, Turm 5, Dame 9): Preise, Material zählen, Tausch bewerten,
// genau passend einkaufen, dann eine eigene Armee kaufen und gegen den Baron spielen (nach Fritz & Fertig).
// Spielautomaten als Bonus: Sie kosten Fische vom Fischkonto (jeder Stern bringt einen Fisch).
window.KAPITEL6 = {
  id: 'k6', titel: 'Kapitel 6', name: 'Der Fischmarkt', untertitel: 'Was ist eine Figur wert?',
  stationen: [
    // Lehrkraft 12.12. (abends): „Was ist mehr wert?“ und „Lohnt sich der Tausch?“ kommen aus Kapitel 2 hierher (Kennungen bleiben)
    { id: 'k2-werte', titel: 'Was ist mehr wert?', gruppe: 'Preise', typ: 'values', // seit 7.12. als Memory (Lehrkraft)
      intro: 'Jede Figur hat einen Wert. Je mehr sie kann, desto mehr ist sie wert: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9. Ein Turm ist also so viel wert wie fünf Bauern. Deck zwei Karten auf: Sie passen, wenn sie gleich viel wert sind, zum Beispiel der Turm und die Zahl 5.' }, // Johannes 7.12.: Werte vorher erklären
    // Lehrkraft 14.12.: Figuren-Wippe (Idee aus einem Übungsheft, eigene Umsetzung): Werte vergleichen, bevor es ums Tauschen geht
    { id: 'k6-wippe', titel: 'Die Figuren-Wippe', gruppe: 'Preise', typ: 'wippe', wertetafel: true, raten: 3, suchen: 5,
      intro: 'Auf der Wippe sitzen zwei Figuren. Die Figur, die mehr wert ist, ist schwerer: Ihre Seite geht runter. Sind beide gleich viel wert, bleibt die Wippe gerade. Wohin kippt die Wippe?' },
    // Lehrkraft 9.12. („Lohn sich das Schlagen“): ganz einfache Stellungen, immer dieselbe Lage mit anderen Figuren.
    // 18 Stellungen der Lehrkraft (Lichess-Bilder) + 2 nach ihrer Liste ergänzt (Läufer nimmt Springer, Springer nimmt Dame).
    // Die ersten beiden dienen als Vorführung. Schwarz schlägt mit der billigsten Figur zurück.
    { id: 'k2-tausch', wertetafel: true, titel: 'Lohnt sich der Tausch?', gruppe: 'Preise', typ: 'trade',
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
    { id: 'k6-preise', titel: 'Was kostet was?', gruppe: 'Preise', typ: 'preise', runden: 6,
      intro: 'Auf dem Fischmarkt bezahlt man mit Fischen. Ein Bauer kostet 1 Fisch, Springer und Läufer je 3, ein Turm 5 und die Dame 9. Was kostet diese Figur?' },
    { id: 'k6-rechnen', titel: 'Wer hat mehr Fische?', gruppe: 'Rechnen', typ: 'material', art: 'wer', runden: 8,
      intro: 'Zähl die Fische von Weiß und von Schwarz zusammen. Die Könige zählen nicht mit. Wer hat mehr?' },
    { id: 'k6-rechnen2', titel: 'Um wie viel?', gruppe: 'Rechnen', typ: 'material', art: 'wieviel', runden: 6,
      intro: 'Jetzt genauer: Um wie viele Fische liegt eine Seite vorn? Rechne beide Seiten aus und zieh ab.' },
    { id: 'k6-tausch', titel: 'Guter Tausch?', gruppe: 'Rechnen', typ: 'material', art: 'tausch', runden: 8,
      intro: 'Du gibst Figuren her und bekommst andere dafür. Lohnt sich das? Zähl die Fische auf beiden Seiten.' },
    { id: 'k6-einkauf', titel: 'Genau passend', gruppe: 'Einkaufen', typ: 'einkauf',
      intro: 'Marktfrau Makrele hat kein Wechselgeld. Kauf genau passend ein! Tippe auf eine Figur im Laden, dann kommt sie in deinen Korb.',
      runden: [
        { summe: 8, text: 'Kauf für genau 8 Fische ein.' },
        { summe: 9, ohne: ['q'], text: 'Kauf für genau 9 Fische ein, aber ohne Dame.', lob: 'So viel wie eine Dame, nur in kleinen Stücken!' },
        { summe: 8, anzahl: 2, text: 'Kauf genau 2 Figuren für zusammen 8 Fische.' },
        { summe: 10, anzahl: 2, text: 'Kauf genau 2 Figuren für zusammen 10 Fische. Es gibt zwei Möglichkeiten!', lob: 'Zwei Türme oder Dame und Bauer: beides kostet 10.' },
        { summe: 11, anzahl: 3, text: 'Kauf genau 3 Figuren für zusammen 11 Fische.' },
        { summe: 13, ohne: ['p'], text: 'Kauf für genau 13 Fische ein, aber ohne Bauern.' }
      ] },
    { id: 'k6-markt1', titel: 'Kleiner Markttag', gruppe: 'Gegen den Baron', typ: 'markt', budget: 10, zuege: 15, level: 1, zufall: 0.35,
      intro: 'Du hast 10 Fische. Kauf dir eine Armee: Tippe unten auf eine Figur und dann auf ein Feld in deinen ersten beiden Reihen. Der Baron kauft für genauso viel ein. Wer nach 15 Zügen mehr Fische auf dem Brett hat, gewinnt.',
      tipp: 'Schlag nur Figuren, die nicht beschützt sind, und lass deine eigenen nicht ungeschützt stehen.' },
    { id: 'k6-markt2', titel: 'Großer Markttag', gruppe: 'Gegen den Baron', typ: 'markt', budget: 20, zuege: 20, level: 1, zufall: 0.15,
      intro: 'Jetzt hast du 20 Fische. Kauf klug ein und stell deine Armee gut auf! Wer nach 20 Zügen mehr Fische auf dem Brett hat, gewinnt. Matt gewinnt sofort.',
      tipp: 'Bevor du ziehst: Was greift der Baron gerade an? Und lohnt sich der Tausch für dich?' },
    { id: 'k6-automaten', titel: 'Spielautomaten', gruppe: 'Bonus', typ: 'automat', bonus: true,
      intro: 'Die Spielautomaten von Marktfrau Makrele! Jedes Spiel kostet ein paar Fische von deinem Fischkonto. Neue Fische bekommst du für jeden neuen Stern, egal in welchem Kapitel.' },
    { id: 'k6-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'material', boss: true, runden: 6, mix: ['wer', 'wieviel', 'tausch'],
      intro: 'Sechs Rechenaufgaben vom Fischmarkt: Wer hat mehr, um wie viel, lohnt sich der Tausch? Die erste Antwort zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};

// Lehrkraft 14.12.: Im Fischmarkt steht nur noch der Wert der Figuren und was damit zusammenhängt. Rochade, en passant und
// „Brett und Notation“ kommen später an einen anderen Ort (noch offen) und warten bis dahin im Parkplatz (nur Testmodus).
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(...[
    // Lehrkraft 12.12.: Rochade und en passant aus Kapitel 4 hierher, an den Anfang von Kapitel 6 (Kapitel 5 bleibt ganz beim Matt)
    { id: 'k4-rochade', titel: 'Die Rochade', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Bei der Rochade ziehen König und Turm zusammen: Der König geht zwei Felder zum Turm, der Turm springt über ihn drüber. Das geht nur, wenn König und Turm noch nie gezogen haben.',
      runden: [
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1g1', text: 'Mach die kurze Rochade: Tippe auf den König und dann zwei Felder nach rechts.' },
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1c1', text: 'Jetzt die lange Rochade: König zwei Felder nach links.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: true, text: 'Darf Weiß jetzt kurz rochieren?', erklaerung: 'Ja: Zwischen König und Turm ist frei, und kein Feld auf dem Weg wird angegriffen.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: false, pfeile: [['b4', 'e1', 'bad']], text: 'Der schwarze Läufer gibt Schach (roter Pfeil). Darf Weiß kurz rochieren?', erklaerung: 'Nein: Wer im Schach steht, darf nicht rochieren.' },
        { fen: 'r3k2r/ppp2ppp/2n5/2b5/8/8/PPPP2PP/R3K2R w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', pfeileAntwort: [['c5', 'g1', 'bad']], erklaerung: 'Nein: Der schwarze Läufer greift das Feld an, auf das der König ziehen müsste (roter Pfeil). Der König darf nicht über oder auf ein angegriffenes Feld ziehen.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K1NR w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', zeigeAntwort: [['g1', 'threat']], erklaerung: 'Nein: Der Springer steht im Weg.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w kq - 0 1', frage: true, antwort: false, text: 'Der weiße König war vorhin schon einmal ein Feld zur Seite gezogen und ist zurückgegangen. Darf Weiß jetzt kurz rochieren?', erklaerung: 'Nein: Hat der König schon einmal gezogen, ist die Rochade für die ganze Partie vorbei, auch wenn er zurückkommt.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w Qkq - 0 1', frage: true, antwort: false, zeige: [['h1', 'hint']], text: 'Der markierte Turm war schon einmal ein Feld nach vorn gezogen und ist zurückgegangen. Darf Weiß kurz rochieren?', erklaerung: 'Nein: Mit diesem Turm geht die Rochade nicht mehr. Mit dem anderen Turm (lang) ginge es noch.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', frage: true, antwort: true, pfeile: [['b6', 'b1', 'bad']], text: 'Der schwarze Turm greift das Feld neben deinem Turm an (roter Pfeil). Darf Weiß lang rochieren?', erklaerung: 'Ja! Nur der König darf nicht über ein angegriffenes Feld ziehen, und sein Weg führt nicht über dieses Feld. Der Turm darf darüber ziehen, auch wenn es angegriffen ist.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', ziel: 'e1c1', text: 'Dann mach jetzt die lange Rochade!' }
      ] },

    { id: 'k4-ep', titel: 'En passant', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Zieht ein Bauer zwei Felder und landet direkt neben deinem Bauern, darfst du ihn sofort schräg schlagen, als wäre er nur ein Feld gegangen. Das heißt „en passant“ (im Vorbeigehen).',
      runden: [
        { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd7d5', ziel: 'e5d6', text: 'Schwarz zieht seinen Bauern zwei Felder vor (Pfeil). Schlag ihn en passant!' },
        { fen: '4k3/5p2/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'f7f5', ziel: 'e5f6', text: 'Schwarz zieht zwei Felder. Schlag en passant!' },
        { fen: '4k3/1p6/8/P7/8/8/8/4K3 b - - 0 1', vorzug: 'b7b5', ziel: 'a5b6', text: 'Und hier?' },
        { fen: '4k3/8/3p4/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd6d5', frage: true, antwort: false, text: 'Schwarz zieht seinen Bauern nur ein Feld vor. Darfst du en passant schlagen?', erklaerung: 'Nein: En passant geht nur, wenn der Bauer zwei Felder gezogen ist.' },
        { fen: '4k3/2p5/8/3P4/8/8/8/4K3 b - - 0 1', vorzug: 'c7c5', ziel: 'd5c6', text: 'Noch einmal!' },
        { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', frage: true, antwort: false, zeige: [['d5', 'hint']], text: 'Der markierte schwarze Bauer ist schon vor einem Zug zwei Felder vorgezogen. Weiß hat danach den König gezogen, Schwarz auch. Darf Weiß jetzt noch en passant schlagen?', erklaerung: 'Nein: En passant geht nur sofort, im Zug direkt danach. Wer wartet, verpasst die Chance.' }
      ] },
    // ===== Brett und Notation (seit 8.12.2026, Lehrkraft: „so schnell wie möglich zur ersten Partie“) =====
    // Feldnamen, Feldkontrolle und Notation kommen erst, wenn das Kind selbstständig spielt (nach Kapitel 5). Hierher verlegt aus
    // Kapitel 1 (Felder finden, Fische finden, Worauf passt die Figur auf?, Figuren-Buchstaben, Stellung aufbauen),
    // Kapitel 2 (Das Feld erobern, Züge lesen, Züge aufschreiben) und Kapitel 4 (+ und 0-0). Die ids bleiben gleich.
    { id: 'k1-brett1', titel: 'Felder finden', gruppe: 'Brett und Notation', typ: 'quiz', runden: 8, coords: true, zweiSchritte: 4, vorfuehrung: true, // Lehrkraft 7.12.: erst vorführen
      intro: 'Jedes Feld hat eine Adresse, wie ein Haus: erst die Straße, dann die Hausnummer. Die Straßen sind die Buchstaben a bis h, die ersten acht Buchstaben des Alphabets. Die Hausnummern sind die Zahlen 1 bis 8. c4 heißt also: Straße c, Hausnummer 4. Eine Straße von unten nach oben heißt im Schach Linie, zum Beispiel die e-Linie. Die Felder mit derselben Zahl liegen nebeneinander und heißen Reihe. Weiß steht am Anfang auf den Reihen 1 und 2. Übrigens: Das Feld a1 ist immer dunkel und liegt für Weiß links unten.' },
    { id: 'k1-brett2', bonus: true, titel: 'Fische finden', gruppe: 'Brett und Notation', typ: 'quiz', runden: 8, coords: true, fische: true, rekord: true,
      intro: 'Ein paar Fische liegen noch im Dorf verstreut! Bäckerin Brezel ruft dir zu, wo: erst die Straße (der Buchstabe), dann die Hausnummer (die Zahl). Tippe auf das Feld, dann hast du den Fisch. Die Uhr läuft für deinen Rekord mit, aber Sterne gibt es für richtig gefundene Fische.' },
    { id: 'k1-zaehlen', titel: 'Worauf passt die Figur auf?', gruppe: 'Brett und Notation', typ: 'zaehlen', runden: 6,
      antippen: true,
      intro: 'Eine Figur steht auf einem Feld, aber sie passt auf viele Felder auf: Auf jedes davon könnte sie ziehen. Schachspieler sagen: Sie kontrolliert diese Felder. Tippe alle Felder an, auf die die Figur aufpasst, auch an den Rändern! Wenn du fertig bist, tippe auf „Fertig“.' },
    { id: 'k2-kontrolle', titel: 'Das Feld erobern', gruppe: 'Brett und Notation', typ: 'aim', modus: 'feld', help: 2,
      runden: [['r', ['b']], ['b', ['r']], ['q', ['n']]], // seit 1.12.2026 Pflicht, drei kurze Aufgaben
      intro: 'Jetzt greifst du keine Figur an, sondern ein Feld: die Zielscheibe. Wer ein Feld angreift, dem gehört es. Greif sie an, ohne dass eine Wache dich schlagen kann. Nicht draufziehen!' }, // Johannes 7.12.: Unterschied zu „Angreifen ohne Gefahr“
    { id: 'k1-buchstaben', titel: 'Figuren-Buchstaben', gruppe: 'Brett und Notation', typ: 'buchstaben', runden: 8, merkhilfe: true,
      intro: 'Schachspieler schreiben ihre Züge auf. Jede Figur hat dafür einen Buchstaben: K König, D Dame, T Turm, L Läufer, S Springer. Bauern bekommen keinen Buchstaben.' },
    { id: 'k1-aufbau', titel: 'Stellung aufbauen', gruppe: 'Brett und Notation', typ: 'aufbau', runden: 4, bauernAb: 2,
      intro: 'So steht eine Stellung im Schachbuch: erst der Buchstabe der Figur, dann ihr Feld. Bau sie auf! Tippe unten auf eine Figur, dann auf das Feld. Schau genau, ob die Figur unter „Weiß“ oder unter „Schwarz“ steht.' },
    { id: 'k2-zuglesen', titel: 'Züge lesen', gruppe: 'Brett und Notation', typ: 'zuglesen', runden: 6, arten: ['zug', 'schlag'], partien: true, formular: true, // Lehrkraft 7.12.: Formular, echte Partien
      intro: 'Im Turnier schreibt jeder Spieler alle Züge auf ein Partieformular. So schreibt man einen Zug: Buchstabe der Figur, dann das Zielfeld. Ein x heißt „schlägt“. Lf4 heißt also: Läufer zieht nach f4. Sxe5 heißt: Springer schlägt auf e5.' },
    { id: 'k2-zugschreiben', titel: 'Züge aufschreiben', gruppe: 'Brett und Notation', typ: 'zugschreiben', runden: 6, arten: ['zug', 'schlag'], partien: true,
      intro: 'Jetzt andersherum: Du siehst einen Zug. Wie schreibt man ihn auf? Bei Bauern, die schlagen, schreibt man die Linie vorne dran: exd5.' },

    { id: 'k4-notation', titel: 'Züge lesen: + und 0-0', gruppe: 'Brett und Notation', typ: 'zuglesen', runden: 8, arten: ['schach', 'rochade', 'ep', 'umwandlung'],
      intro: 'Neue Zeichen: + heißt Schach, # heißt matt. 0-0 ist die kurze Rochade, 0-0-0 die lange. e.p. heißt en passant. Bei der Umwandlung steht die neue Figur hinten dran: e8=D.' },
    { id: 'k4-notation2', titel: 'Züge aufschreiben: + und 0-0', gruppe: 'Brett und Notation', typ: 'zugschreiben', runden: 8, arten: ['schach', 'rochade', 'ep', 'umwandlung'],
      intro: 'Du siehst einen Zug. Wie schreibt man ihn richtig auf, mit allen Zeichen?' },
].map(s => ({ ...s, herkunft: 'bisher Fischmarkt' })));
