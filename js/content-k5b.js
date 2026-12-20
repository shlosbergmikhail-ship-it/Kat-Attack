// ===== Kapitel 7 (neu, Lehrkraft 18.12.2026): Der Mattturm II – Matt vertiefen =====
// Nach der ersten ganzen Partie: Mattbilder wiederholen und mit jeder Figur matt setzen. Die Stationen „Matt mit …“ und
// „Matt in 1 aus dem Schachpfad“ standen vorher im Mattturm (Kapitel 5) und behalten ihre Kennungen.
// Danach kommt die Katzentreppe (Treppenmatt von Anfang an).
window.KAPITEL_MATT2 = {
  id: 'k5b', titel: 'Kapitel 7', name: 'Der Mattturm II', untertitel: 'Matt mit jeder Figur',
  stationen: [
    { id: 'k5b-mattbilder', titel: 'Welches Mattbild?', gruppe: 'Erdgeschoss: Wiederholen', typ: 'mate', mix: ['grundreihe', 'kuss', 'treppe'], anzahl: 6, nennen: true,
      intro: 'Weißt du noch? Grundreihenmatt, Todeskuss, Treppenmatt. Setz matt, und sag danach, welches Mattbild es war.' },
    { id: 'k5-matt-turm', titel: 'Matt mit dem Turm', gruppe: '1. Stock: Matt mit jeder Figur', typ: 'mate',
      fest: [['3k4/8/3K4/6R1/8/8/8/8', 'g5g8'], ['4k3/7R/3KN3/8/8/8/8/8', 'h7e7'], ['k7/pp6/8/8/8/8/8/1K5R', 'h1h8'], ['6k1/5ppp/8/8/5K2/8/8/2R5', 'c1c8'], ['6r1/6pk/6p1/8/8/8/6K1/3R4', 'd1h1']],
      intro: 'In jeder Aufgabe setzt der Turm matt. Finde den Zug!' },
    { id: 'k5-matt-dame', titel: 'Matt mit der Dame', gruppe: '1. Stock: Matt mit jeder Figur', typ: 'mate',
      fest: [['8/8/8/3Q4/5K2/7k/8/8', 'd5h1'], ['7b/8/8/8/2K5/k7/8/3Q4', 'd1b3'], ['6K1/1Q6/6k1/8/6P1/8/8/8', 'b7g7'], ['1Q6/8/k7/2K5/2n5/8/8/8', 'b8a8'], ['k7/b1K5/5n2/8/2Q5/8/8/8', 'c4c6']],
      intro: 'In jeder Aufgabe setzt die Dame matt. Sie zieht gerade und schräg.' },
    { id: 'k5-matt-laeufer', titel: 'Matt mit dem Läufer', gruppe: '1. Stock: Matt mit jeder Figur', typ: 'mate', bonus: true, // Lehrkraft 18.12.: Läufer und Springer freiwillig, Mattturm II kürzer
      fest: [['k1K5/p7/8/8/8/3B4/8/8', 'd3e4'], ['3k4/3P4/4K3/8/8/8/8/4B3', 'e1a5'], ['3k4/5K2/8/8/4q3/7B/8/4B3', 'e1a5'], ['7k/5K1p/6p1/2n5/8/6B1/8/8', 'g3e5']],
      intro: 'Extra-Station: In jeder Aufgabe setzt der Läufer matt. Er zieht schräg, so weit er will.' },
    { id: 'k5-matt-springer', titel: 'Matt mit dem Springer', gruppe: '1. Stock: Matt mit jeder Figur', typ: 'mate', bonus: true,
      fest: [['k7/8/K7/3N4/5B2/8/8/8', 'd5b6'], ['8/8/8/3N4/8/8/2R2K2/3k4', 'd5e3'], ['3k4/2N1b3/2KN4/8/8/8/8/8', 'c7e6'], ['7k/4N1pp/3N4/8/8/8/6K1/8', 'd6f7']],
      intro: 'Extra-Station: In jeder Aufgabe setzt der Springer matt. Denk an seinen Sprung: zwei geradeaus, einen zur Seite.' },
    { id: 'k5-matt-bauer', titel: 'Matt mit dem Bauern', gruppe: '1. Stock: Matt mit jeder Figur', typ: 'mate', bonus: true,
      fest: [['7k/5K1p/6P1/8/8/8/8/8', 'g6g7'], ['7k/5Kp1/5PP1/8/8/8/8/8', 'f6g7'], ['k7/1pK5/PP6/8/8/8/8/8', 'a6b7'], ['4k3/4Pp2/4K1P1/8/8/8/8/8', 'g6f7']],
      intro: 'Extra-Station: In jeder Aufgabe setzt ein Bauer matt. Er schlägt schräg nach vorn, ein Feld.' },
    { id: 'k5-pfad1-1', titel: 'Matt in 1 aus dem Schachpfad', gruppe: '2. Stock: Echte Aufgaben', typ: 'mate',
      liste: ['4k3/8/4K3/8/8/8/R7/8', '4k3/7R/8/8/8/3K4/8/R7', '5k2/p7/5K2/8/8/8/Q7/8', '5qk1/Q7/6K1/8/8/8/8/8', 'kr6/7Q/1P6/8/2K5/8/8/8', '6k1/5ppp/8/8/8/6P1/5PK1/R7', 'kbK5/p7/pP6/8/8/8/8/8', 'R7/8/8/8/8/5K2/7p/6k1', '8/kppN4/8/8/8/1P6/1KP5/2R5', '4k3/7R/3KN3/8/8/8/8/q7'],
      intro: 'Echte Aufgaben aus dem Schachpfad. Schau zuerst: Welche Felder hat der schwarze König noch? Dann finde das Matt in einem Zug!' },
    { id: 'k5b-boss', sprecher: 'wolke', titel: 'Prüfung des Mattturms II', gruppe: 'Prüfung', typ: 'mate', boss: true, pruefung: 'II',
      intro: 'Fünf Matt-in-1-Aufgaben: Mattbilder und Matt mit verschiedenen Figuren. Ohne Tipps, der erste Zug zählt. Mit 4 richtigen hast du bestanden.' }
  ]
};
