// ===== Kapitel 6: Der Fischmarkt =====
// Figurenwerte in Fischen (Bauer 1, Springer und Läufer 3, Turm 5, Dame 9): Preise, Material zählen, Tausch bewerten,
// genau passend einkaufen, dann eine eigene Armee kaufen und gegen den Baron spielen (nach Fritz & Fertig).
// Spielautomaten als Bonus: Sie kosten Fische vom Fischkonto (jeder Stern bringt einen Fisch).
window.KAPITEL6 = {
  id: 'k6', titel: 'Kapitel 6', name: 'Der Fischmarkt', untertitel: 'Was ist eine Figur wert?',
  stationen: [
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
