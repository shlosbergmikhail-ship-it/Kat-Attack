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
    { id: 'k5-matt-schach', titel: 'Matt oder nur Schach?', gruppe: 'Erdgeschoss: Was ist Matt?', typ: 'pattquiz', arten: ['matt', 'schach'], runden: 6, demo: true, einstieg: ['matt', 'schach'], mattCheck: 3,
      intro: 'Erinnerst du dich an die drei Rettungswege? Wegziehen, schlagen, dazwischenstellen. Hilft keiner davon, ist es Matt. Hilft einer, ist es nur Schach. Und vergiss nicht: Die Könige stehen nie nebeneinander, der König darf also nicht neben den anderen König fliehen. Schwarz ist am Zug: Was ist es?' },
    // Lehrkraft 12.12.: erst ganz einfache Matt-in-1-Aufgaben – eine Figur zieht und setzt matt (Effektwissen)
    { id: 'k5-einfach', titel: 'Eine Figur setzt matt', gruppe: '1. Stock: Matt setzen', typ: 'mate', demo: true, einfach: [['Q', 0], ['Q', 0], ['R', 0], ['R', 0], ['Q', 1], ['R', 1]],
      intro: 'Jetzt setzt du selbst matt! Es stehen nur wenige Figuren auf dem Brett. Eine Figur zieht und setzt matt. Schau vorher: Wohin kann der König noch? Und denk daran: Die Könige stehen nie nebeneinander.' },
    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: '1. Stock: Matt setzen', typ: 'mate', motiv: 'grundreihe', anzahl: 3, demo: true,
      intro: 'Grundreihenmatt: Der König hat sich hinter seinen eigenen Bauern versteckt. Doch jetzt versperren sie ihm den Fluchtweg. Gibt ein Turm oder die Dame auf der letzten Reihe Schach, ist er matt, aber nur, wenn nichts dazwischen kann und niemand deine Figur schlagen kann.' },
    { id: 'k5-pfad1-1', titel: 'Matt in 1 aus dem Schachpfad', gruppe: '1. Stock: Matt setzen', typ: 'mate', uebung: true,
      liste: ['4k3/8/4K3/8/8/8/R7/8', '4k3/7R/8/8/8/3K4/8/R7', '5k2/p7/5K2/8/8/8/Q7/8', '5qk1/Q7/6K1/8/8/8/8/8', 'kr6/7Q/1P6/8/2K5/8/8/8', '6k1/5ppp/8/8/8/6P1/5PK1/R7', 'kbK5/p7/pP6/8/8/8/8/8', 'R7/8/8/8/8/5K2/7p/6k1', '8/kppN4/8/8/8/1P6/1KP5/2R5', '4k3/7R/3KN3/8/8/8/8/q7'],
      intro: 'Echte Aufgaben aus dem Schachpfad. Schau zuerst: Welche Felder hat der schwarze König noch? Dann finde das Matt in einem Zug!' },
    { id: 'k5-boss', titel: 'Prüfung des Mattturms', gruppe: 'Prüfung', typ: 'mate', boss: true,
      intro: 'Fünf Matt-in-1-Aufgaben, ohne Tipps, der erste Zug zählt. Mit 4 richtigen hast du bestanden.' }
  ]
};
