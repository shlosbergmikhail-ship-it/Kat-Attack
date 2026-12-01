// ===== Kapitel 5: Matt in 1 (Rohbau) =====
// Erst erkennen (Matt oder nur Schach?), dann die Mattbilder einzeln (erzeugt, js/mattbilder.js) und gemischt mit Benennen,
// dann der Pflichtweg mit den geprüften Kernaufgaben aus dem Schachpfad (Stationen 01–03, je 15, in Teilen zu 5).
// Bonus und Prüfung aus den übrigen Pfad-Aufgaben; die Prüfung zieht je zwei leichte, mittlere und schwere.
window.KAPITEL5 = {
  id: 'k5', titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Matt in 1',
  stationen: [
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Was ist Matt?', typ: 'flight', runden: 6,
      intro: 'Der schwarze König steht im Schach. Wohin kann er fliehen? Nicht auf angegriffene Felder, nicht auf eigene Figuren – und Vorsicht: Manche freien Felder sind trotzdem angegriffen.' },
    { id: 'k5-erkennen', titel: 'Matt, Patt oder nur Schach?', gruppe: 'Was ist Matt?', typ: 'pattquiz', arten: ['matt', 'patt', 'schach'], runden: 9,
      intro: 'Matt: Der König steht im Schach und kann sich nicht retten. Nur Schach: Er kann sich noch retten. Patt: Er steht NICHT im Schach, aber Schwarz kann gar nicht ziehen – dann ist es unentschieden! Schwarz ist am Zug: Was ist es?' },

    { id: 'k5-pattfalle', titel: 'Vorsicht, Patt!', gruppe: 'Was ist Matt?', typ: 'pattfalle', anzahl: 5,
      intro: 'Hier kannst du matt setzen. Aber ein Zug sieht gut aus und ist trotzdem nur Patt. Lass dich nicht reinlegen!' },

    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'grundreihe', anzahl: 3, demo: true,
      intro: 'Grundreihenmatt: Der König steht am Rand, seine eigenen Bauern sperren ihn ein. Ein Turm oder die Dame setzt ihn auf der Randreihe matt.' },
    { id: 'k5-treppe', titel: 'Treppenmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'treppe', anzahl: 3, demo: true,
      intro: 'Treppenmatt: Eine Figur sperrt die Reihe vor dem König, die andere setzt auf der Randreihe matt.' },
    { id: 'k5-kuss', titel: 'Kussmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'kuss', anzahl: 3, demo: true,
      intro: 'Kussmatt: Die Dame stellt sich direkt neben den König. Sie muss beschützt sein, sonst schlägt er sie.' },
    { id: 'k5-erstickt', titel: 'Ersticktes Matt', gruppe: 'Mattbilder', typ: 'mate', bonus: true, motiv: 'erstickt', anzahl: 4,
      intro: 'Ersticktes Matt: Der König ist von seinen eigenen Figuren eingesperrt. Nur der Springer kann ihn jetzt noch erreichen.' },
    { id: 'k5-leicht', titel: 'Springer und Läufer', gruppe: 'Mattbilder', typ: 'mate', bonus: true, motiv: 'leicht', anzahl: 5,
      intro: 'Auch Springer und Läufer können matt setzen, wenn der König keinen Platz mehr hat.' },
    { id: 'k5-motive', titel: 'Welches Mattbild?', gruppe: 'Mattbilder', typ: 'mate', mix: ['grundreihe', 'treppe', 'kuss'], anzahl: 5, nennen: true,
      intro: 'Jetzt gemischt. Setz matt und sag dann, welches Mattbild das war.' },

    { id: 'k5-pfad1-1', titel: 'Teil 1', gruppe: 'Schachpfad 1', typ: 'mate', pfad: 0, von: 0, bis: 5,
      intro: 'Echte Aufgaben aus dem Schachpfad, zuerst die übersichtlichen. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad1-2', titel: 'Teil 2', gruppe: 'Schachpfad 1', typ: 'mate', pfad: 0, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad1-3', titel: 'Teil 3', gruppe: 'Schachpfad 1', typ: 'mate', pfad: 0, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },

    { id: 'k5-pfad2-1', titel: 'Pfad 2 · Teil 1', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 1, von: 0, bis: 5,
      intro: 'Mehr Figuren auf dem Brett. Schau zuerst: Wohin könnte der schwarze König fliehen?' },
    { id: 'k5-pfad2-2', titel: 'Pfad 2 · Teil 2', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 1, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad2-3', titel: 'Pfad 2 · Teil 3', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 1, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },

    { id: 'k5-pfad3-1', titel: 'Pfad 3 · Teil 1', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 2, von: 0, bis: 5,
      intro: 'Die schwersten, mit vielen Figuren. Am Ende kommen Matts mit Umwandlung: Dann darfst du wählen, in welche Figur sich dein Bauer verwandelt.' },
    { id: 'k5-pfad3-2', titel: 'Pfad 3 · Teil 2', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 2, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad3-3', titel: 'Pfad 3 · Teil 3', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 2, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },

    { id: 'k5-damenkasten', titel: 'Damenmatt: Einkasten', gruppe: 'Für Profis: Einkasten (Pflicht in Kapitel 10)', typ: 'boxmate', bonus: true, figur: 'Q', runden: 2,
      intro: 'König und Dame gegen König. Der goldene Kasten zeigt, wohin der schwarze König noch kann. Mach den Kasten mit jedem Zug kleiner, hol deinen König dazu und setz matt. Vorsicht vor Patt!' },
    { id: 'k5-turmkasten', titel: 'Turmmatt: Einkasten', gruppe: 'Für Profis: Einkasten (Pflicht in Kapitel 10)', typ: 'boxmate', bonus: true, figur: 'R', runden: 2,
      intro: 'König und Turm gegen König. Der Turm baut die Wand, dein König drückt nach. Mach den goldenen Kasten immer kleiner und setz am Rand matt.' },
    { id: 'k5-turmmatt', titel: 'Turmmatt ohne Hilfe', gruppe: 'Für Profis: Einkasten (Pflicht in Kapitel 10)', typ: 'boxmate', bonus: true, figur: 'R', runden: 2, kasten: false,
      intro: 'Jetzt ohne goldenen Kasten: Setz mit König und Turm matt. Denk an die 50-Züge-Regel!' },

    { id: 'k5-mehr', titel: 'Mehr Matt in 1', gruppe: 'Bonus', typ: 'mate', bonus: true, zufall: 10,
      intro: 'Zehn weitere Aufgaben aus dem Schachpfad, jedes Mal andere.' },

    { id: 'k5-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'mate', boss: true, zufall: 6,
      intro: 'Sechs Matt-in-1-Aufgaben: zwei leichte, zwei mittlere, zwei schwere. Keine Tipps, der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
