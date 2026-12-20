// ===== Kapitel 6: Der Fischmarkt =====
// Figurenwerte in Fischen (Bauer 1, Springer und Läufer 3, Turm 5, Dame 9): Preise, Material zählen, Tausch bewerten,
// genau passend einkaufen, dann eine eigene Armee kaufen und gegen Händlerin Makrele spielen (nach Fritz & Fertig).
// Audit 19.12.: früher gegen den Baron; der Baron ist nur noch Gegner im Finale.
// Spielautomaten als Bonus: Sie kosten Fische vom Fischkonto (jeder Stern bringt einen Fisch).
// Lehrkraft 14.12. (Lernpfad-Umbau): nur Figurenwerte, Materialvorteil und Tauschen. Pflicht: Werte, Wippe, Lohnt sich der
// Tausch?, Wer hat mehr?, Genau passend (Einkaufen), Kleiner Markttag, Prüfung. Rechenvarianten (Was kostet was?, Um wie viel?,
// Guter Tausch?) und der Große Markttag sind freiwillige Vertiefung; nichts wird gelöscht.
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
      beispiele: [{ fen: '5nk1/ppp2p1p/5np1/3p4/4q3/Q2P3P/PPP2PP1/5RK1 w - - 0 1', zug: 'd3e4' }, { fen: '4q1k1/ppp2p1p/6p1/1N6/1Q2b3/7P/PPP2PP1/6K1 w - - 0 1', zug: 'b4e4' }], // erst Gewinn, dann Verlust (Codex-Prüfung 15.12.)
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
    { id: 'k6-preise', bonus: true, titel: 'Was kostet was?', gruppe: 'Preise', typ: 'preise', runden: 6,
      intro: 'Auf dem Fischmarkt bezahlt man mit Fischen. Ein Bauer kostet 1 Fisch, Springer und Läufer je 3, ein Turm 5 und die Dame 9. Was kostet diese Figur?' },
    { id: 'k6-rechnen', titel: 'Wer hat mehr Fische?', gruppe: 'Rechnen', typ: 'material', art: 'wer', runden: 8,
      intro: 'Zähl die Fische von Weiß und von Schwarz zusammen. Die Könige zählen nicht mit. Wer hat mehr?' },
    { id: 'k6-rechnen2', bonus: true, titel: 'Um wie viel?', gruppe: 'Rechnen', typ: 'material', art: 'wieviel', runden: 6,
      intro: 'Jetzt genauer: Um wie viele Fische liegt eine Seite vorn? Rechne beide Seiten aus und zieh ab.' },
    { id: 'k6-tausch', bonus: true, titel: 'Guter Tausch?', gruppe: 'Rechnen', typ: 'material', art: 'tausch', runden: 8,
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
    { id: 'k6-markt1', titel: 'Kleiner Markttag', gruppe: 'Markttag mit Makrele', sprecher: 'makrele', typ: 'markt', budget: 10, zuege: 15, level: 1, zufall: 0.35,
      intro: 'Du hast 10 Fische. Kauf dir eine Armee: Tippe unten auf eine Figur und dann auf ein Feld in deinen ersten beiden Reihen. Händlerin Makrele kauft für genauso viel ein. Wer nach 15 Zügen mehr Fische auf dem Brett hat, gewinnt.',
      tipp: 'Schlag nur Figuren, die nicht beschützt sind, und lass deine eigenen nicht ungeschützt stehen.' },
    { id: 'k6-markt2', bonus: true, titel: 'Großer Markttag', gruppe: 'Markttag mit Makrele', sprecher: 'makrele', typ: 'markt', budget: 20, zuege: 20, level: 1, zufall: 0.15,
      intro: 'Jetzt hast du 20 Fische. Kauf klug ein und stell deine Armee gut auf! Wer nach 20 Zügen mehr Fische auf dem Brett hat, gewinnt. Matt gewinnt sofort.',
      tipp: 'Bevor du ziehst: Was greift Makrele gerade an? Und lohnt sich der Tausch für dich?' },
    { id: 'k6-automaten', titel: 'Spielautomaten', gruppe: 'Extra: Spielautomaten', typ: 'automat', bonus: true,
      intro: 'Die Spielautomaten von Marktfrau Makrele! Jedes Spiel kostet ein paar Fische von deinem Fischkonto. Neue Fische bekommst du für jeden neuen Stern, egal in welchem Kapitel.' },
    { id: 'k6-boss', sprecher: 'makrele', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'material', boss: true, runden: 6, mix: ['wer', 'schlag'], // nur Pflichtstoff; „schlag“ = Brett-Tausch wie in „Lohnt sich der Tausch?“ (Codex-Prüfung 15.12.)
      intro: 'Sechs Rechenaufgaben vom Fischmarkt: Wer hat mehr, und lohnt sich der Tausch? Die erste Antwort zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};

// Lehrkraft 14.12.: Im Fischmarkt steht nur noch der Wert der Figuren und was damit zusammenhängt. Rochade, en passant und
// „Brett und Notation“ stehen seit dem Lernpfad-Umbau im Turnierlager (content-kl.js). „Worauf passt die Figur auf?“ und
// „Das Feld erobern“ (Feldkontrolle) sind freiwillige Aufwärmübungen am Anfang der Zirkuswiese (content-k7.js).
