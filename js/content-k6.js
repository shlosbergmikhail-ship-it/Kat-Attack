// ===== Kapitel 6: Der Fischmarkt =====
// Figurenwerte in Fischen (Bauer 1, Springer und Läufer 3, Turm 5, Dame 9): Preise, Material zählen, Tausch bewerten,
// genau passend einkaufen, dann eine eigene Armee kaufen und gegen den Baron spielen (nach Fritz & Fertig).
// Spielautomaten als Bonus: Sie kosten Fische vom Fischkonto (jeder Stern bringt einen Fisch).
window.KAPITEL6 = {
  id: 'k6', titel: 'Kapitel 6', name: 'Der Fischmarkt', untertitel: 'Was ist eine Figur wert?',
  stationen: [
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
