// ===== Kapitel 5: Der Mattturm – Was ist Matt? Matt in 1 =====
// Neuordnung vom 12.12.2026 (Lehrkraft): Kapitel 5 führt das Matt ein (Fluchtfelder, Matt oder nur Schach) und lässt ganz
// einfache Matt-in-1-Aufgaben lösen: wenige Figuren, eine Figur zieht und setzt matt (Effektwissen). Dazu das Grundreihenmatt.
// Treppenmatt und Damenmatt sind eigene Kapitel (content-k5t.js „Die Katzentreppe“, content-k5d.js „Das Damenschloss“),
// weil die Kinder diese Techniken voll beherrschen sollen. Patt kommt erst im Damenmatt-Kapitel, wo es wirklich droht.
// Ersticktes Matt und „Matt in 1 für Starke“ stehen im Parkplatz. Stationskennungen bleiben, gespeicherte Sterne bleiben gültig.
window.KAPITEL5 = {
  id: 'k5', ueberspringen: true, titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Was ist Matt? Matt in 1',
  stationen: [
    // Lehrkraft 12.12.: Matt harmonisch einführen – erst verstehen (Was ist Matt?), dann setzen, dann vom Patt abgrenzen, dann Damenmatt
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Erdgeschoss: Was ist Matt?', typ: 'flight', runden: 6, demo: true,
      intro: 'Der schwarze König steht im Schach und muss weg. Tippe alle Felder an, auf die er fliehen darf. Aufgepasst: Manche freien Felder sind angegriffen, dort stünde er wieder im Schach.' },
    { id: 'k5-matt-schach', titel: 'Matt oder nur Schach?', gruppe: 'Erdgeschoss: Was ist Matt?', typ: 'pattquiz', arten: ['matt', 'schach'], runden: 6, demo: true, einstieg: ['matt', 'schach'], mattCheck: 3, koenigeErinnern: true,
      // Lehrkraft 14.12.: wieder mit dem Grundreihenmatt anfangen (König hinter seinen Bauern), dann eindeutige Beispiele;
      // das dritte zeigt, warum die Könige nie nebeneinander stehen
      fest: [
        ['1k1R4/ppp5/8/8/8/8/5PPP/6K1 b - - 0 1', 'matt', 'Matt! Der König steht hinter seinen eigenen Bauern. Sie versperren ihm alle Fluchtfelder, und der Turm gibt auf der Grundreihe Schach. Das ist ein Grundreihenmatt.'],
        ['1k1R4/p1p5/1p6/8/8/8/5PPP/6K1 b - - 0 1', 'schach', 'Nur Schach! Ein Bauer ist ein Feld vorgezogen. Dadurch ist das Feld direkt vor dem König frei, und er flieht dorthin.'],
        ['k7/1Q6/1K6/8/8/8/8/8 b - - 0 1', 'matt', 'Matt! Der schwarze König möchte die Dame schlagen. Aber dann stünde er direkt neben dem weißen König, und die Könige stehen nie nebeneinander. Also kann er nicht schlagen und nicht fliehen.']
      ],
      intro: 'Erinnerst du dich an die drei Rettungswege? Wegziehen, schlagen, dazwischenstellen. Hilft keiner davon, ist es Matt. Hilft einer, ist es nur Schach. Und vergiss nicht: Die Könige stehen nie nebeneinander, der König darf also nicht neben den anderen König fliehen. Schwarz ist am Zug: Was ist es?' },
    // Lehrkraft 12.12.: erst ganz einfache Matt-in-1-Aufgaben – eine Figur zieht und setzt matt (Effektwissen)
    { id: 'k5-einfach', titel: 'Eine Figur setzt matt', gruppe: '1. Stock: Matt setzen', typ: 'mate', demo: true, einfach: [['Q', 0], ['Q', 0], ['R', 0], ['R', 0], ['Q', 1], ['R', 1]],
      intro: 'Jetzt setzt du selbst matt! Es stehen nur wenige Figuren auf dem Brett. Eine Figur zieht und setzt matt. Schau vorher: Wohin kann der König noch? Und denk daran: Die Könige stehen nie nebeneinander.' },
    // Lehrkraft 12.12. (abends): je Figur 4–5 sehr leichte Aufgaben, in denen genau diese Figur matt setzt – freiwillige
    // Vertiefung am Seitenweg („die Kinder sollen einfach mal checken, was Matt ist, und es anwenden“). Höchstens 6 Figuren.
    // Quellen: A. Reschetnikow / A. Jerofejew, „Schachmatnyj trenazhjor. Mat w 1 chod“ (Kapitel „Prostye maty“, Weiß am Zug)
    // und A. Geller (Kapitel „Ladja“, Nr. 218/219/223). Die Bauern-Aufgaben und zwei Läufer-Aufgaben aus dem Buch hatten zu
    // viele Figuren und sind durch selbst gesuchte, ganz leichte Stellungen ersetzt (alle Stellungen mit 4–5 Figuren durchsucht).
    // Jede Stellung ist geprüft: regelgerecht, genau eine Lösung, nur die genannte Figur setzt matt (tests/test-k5-didaktik.js).
    { id: 'k5-matt-turm', titel: 'Matt mit dem Turm', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true,
      fest: [['3k4/8/3K4/6R1/8/8/8/8', 'g5g8'], ['4k3/7R/3KN3/8/8/8/8/8', 'h7e7'], ['k7/pp6/8/8/8/8/8/1K5R', 'h1h8'], ['6k1/5ppp/8/8/5K2/8/8/2R5', 'c1c8'], ['6r1/6pk/6p1/8/8/8/6K1/3R4', 'd1h1']],
      intro: 'Freiwillig: In jeder Aufgabe setzt der Turm matt. Finde den Zug!' },
    { id: 'k5-matt-laeufer', titel: 'Matt mit dem Läufer', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true,
      fest: [['k1K5/p7/8/8/8/3B4/8/8', 'd3e4'], ['3k4/3P4/4K3/8/8/8/8/4B3', 'e1a5'], ['3k4/5K2/8/8/4q3/7B/8/4B3', 'e1a5'], ['7k/5K1p/6p1/2n5/8/6B1/8/8', 'g3e5']],
      intro: 'Freiwillig: In jeder Aufgabe setzt der Läufer matt. Er zieht schräg, so weit er will.' },
    { id: 'k5-matt-dame', titel: 'Matt mit der Dame', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true,
      fest: [['8/8/8/3Q4/5K2/7k/8/8', 'd5h1'], ['7b/8/8/8/2K5/k7/8/3Q4', 'd1b3'], ['6K1/1Q6/6k1/8/6P1/8/8/8', 'b7g7'], ['1Q6/8/k7/2K5/2n5/8/8/8', 'b8a8'], ['k7/b1K5/5n2/8/2Q5/8/8/8', 'c4c6']],
      intro: 'Freiwillig: In jeder Aufgabe setzt die Dame matt. Sie zieht gerade und schräg.' },
    { id: 'k5-matt-springer', titel: 'Matt mit dem Springer', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true,
      fest: [['k7/8/K7/3N4/5B2/8/8/8', 'd5b6'], ['8/8/8/3N4/8/8/2R2K2/3k4', 'd5e3'], ['3k4/2N1b3/2KN4/8/8/8/8/8', 'c7e6'], ['7k/4N1pp/3N4/8/8/8/6K1/8', 'd6f7']],
      intro: 'Freiwillig: In jeder Aufgabe setzt der Springer matt. Denk an seinen Sprung: zwei geradeaus, einen zur Seite.' },
    { id: 'k5-matt-bauer', titel: 'Matt mit dem Bauern', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true,
      fest: [['7k/5K1p/6P1/8/8/8/8/8', 'g6g7'], ['7k/5Kp1/5PP1/8/8/8/8/8', 'f6g7'], ['k7/1pK5/PP6/8/8/8/8/8', 'a6b7'], ['4k3/4Pp2/4K1P1/8/8/8/8/8', 'g6f7']],
      intro: 'Freiwillig: In jeder Aufgabe setzt ein Bauer matt. Er schlägt schräg nach vorn, ein Feld.' },
    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: '1. Stock: Matt setzen', typ: 'mate', motiv: 'grundreihe', anzahl: 3, demo: true,
      intro: 'Grundreihenmatt: Der König hat sich hinter seinen eigenen Bauern versteckt. Doch jetzt versperren sie ihm den Fluchtweg. Gibt ein Turm oder die Dame auf der letzten Reihe Schach, ist er matt, aber nur, wenn nichts dazwischen kann und niemand deine Figur schlagen kann.' },
    { id: 'k5-pfad1-1', titel: 'Matt in 1 aus dem Schachpfad', gruppe: '1. Stock: Matt setzen', typ: 'mate', uebung: true,
      liste: ['4k3/8/4K3/8/8/8/R7/8', '4k3/7R/8/8/8/3K4/8/R7', '5k2/p7/5K2/8/8/8/Q7/8', '5qk1/Q7/6K1/8/8/8/8/8', 'kr6/7Q/1P6/8/2K5/8/8/8', '6k1/5ppp/8/8/8/6P1/5PK1/R7', 'kbK5/p7/pP6/8/8/8/8/8', 'R7/8/8/8/8/5K2/7p/6k1', '8/kppN4/8/8/8/1P6/1KP5/2R5', '4k3/7R/3KN3/8/8/8/8/q7'],
      intro: 'Echte Aufgaben aus dem Schachpfad. Schau zuerst: Welche Felder hat der schwarze König noch? Dann finde das Matt in einem Zug!' },
    { id: 'k5-boss', titel: 'Prüfung des Mattturms', gruppe: 'Prüfung', typ: 'mate', boss: true,
      intro: 'Fünf Matt-in-1-Aufgaben, ohne Tipps, der erste Zug zählt. Mit 4 richtigen hast du bestanden.' }
  ]
};
