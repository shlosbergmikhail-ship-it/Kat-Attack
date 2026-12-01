// ===== Kapitel 5: Matt in 1 (Rohbau) =====
// Erst erkennen (Matt oder nur Schach?), dann die Mattbilder einzeln (erzeugt, js/mattbilder.js) und gemischt mit Benennen,
// dann der Pflichtweg mit den geprüften Kernaufgaben aus dem Schachpfad (Stationen 01–03, je 15, in Teilen zu 5).
// Bonus und Prüfung aus den übrigen Pfad-Aufgaben; die Prüfung zieht je zwei leichte, mittlere und schwere.
window.KAPITEL5 = {
  id: 'k5', titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Matt in 1',
  stationen: [
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Was ist Matt?', typ: 'flight', runden: 8,
      intro: 'Bevor man matt setzt, schaut man: Wohin kann der König fliehen? Er darf auf kein angegriffenes Feld und nicht auf eigene Figuren.' },
    { id: 'k5-erkennen', titel: 'Matt oder nur Schach?', gruppe: 'Was ist Matt?', typ: 'mattquiz', runden: 8,
      intro: 'Matt heißt: Der König steht im Schach und kann sich nicht mehr retten. Nicht wegziehen, nichts dazwischen, Angreifer nicht schlagen. Ist der schwarze König matt?' },

    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'grundreihe', anzahl: 5,
      intro: 'Grundreihenmatt: Der König steht am Rand, seine eigenen Bauern sperren ihn ein. Ein Turm oder die Dame setzt ihn auf der Randreihe matt.' },
    { id: 'k5-treppe', titel: 'Treppenmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'treppe', anzahl: 5,
      intro: 'Treppenmatt: Eine Figur sperrt die Reihe vor dem König, die andere setzt auf der Randreihe matt.' },
    { id: 'k5-kuss', titel: 'Kussmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'kuss', anzahl: 5,
      intro: 'Kussmatt: Die Dame stellt sich direkt neben den König. Sie muss beschützt sein, sonst schlägt er sie.' },
    { id: 'k5-erstickt', titel: 'Ersticktes Matt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'erstickt', anzahl: 4,
      intro: 'Ersticktes Matt: Der König ist von seinen eigenen Figuren eingesperrt. Nur der Springer kann ihn jetzt noch erreichen.' },
    { id: 'k5-leicht', titel: 'Springer und Läufer', gruppe: 'Mattbilder', typ: 'mate', motiv: 'leicht', anzahl: 5,
      intro: 'Auch Springer und Läufer können matt setzen, wenn der König keinen Platz mehr hat.' },
    { id: 'k5-motive', titel: 'Welches Mattbild?', gruppe: 'Mattbilder', typ: 'mate', mix: ['grundreihe', 'treppe', 'kuss', 'erstickt'], anzahl: 6, nennen: true,
      intro: 'Jetzt gemischt. Setz matt und sag dann, welches Mattbild das war.' },

    { id: 'k5-pfad1-1', titel: 'Teil 1', gruppe: 'Schachpfad 1', typ: 'mate', pfad: 0, von: 0, bis: 5,
      intro: 'Echte Aufgaben aus dem Schachpfad, zuerst die übersichtlichen. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad1-2', titel: 'Teil 2', gruppe: 'Schachpfad 1', typ: 'mate', pfad: 0, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad1-3', titel: 'Teil 3', gruppe: 'Schachpfad 1', typ: 'mate', pfad: 0, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },

    { id: 'k5-pfad2-1', titel: 'Teil 1', gruppe: 'Schachpfad 2', typ: 'mate', pfad: 1, von: 0, bis: 5,
      intro: 'Mehr Figuren auf dem Brett. Schau zuerst: Wohin könnte der schwarze König fliehen?' },
    { id: 'k5-pfad2-2', titel: 'Teil 2', gruppe: 'Schachpfad 2', typ: 'mate', pfad: 1, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad2-3', titel: 'Teil 3', gruppe: 'Schachpfad 2', typ: 'mate', pfad: 1, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },

    { id: 'k5-pfad3-1', titel: 'Teil 1', gruppe: 'Schachpfad 3', typ: 'mate', pfad: 2, von: 0, bis: 5,
      intro: 'Die schwersten, mit vielen Figuren. Am Ende kommen Matts mit Umwandlung: Dann darfst du wählen, in welche Figur sich dein Bauer verwandelt.' },
    { id: 'k5-pfad3-2', titel: 'Teil 2', gruppe: 'Schachpfad 3', typ: 'mate', pfad: 2, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad3-3', titel: 'Teil 3', gruppe: 'Schachpfad 3', typ: 'mate', pfad: 2, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },

    { id: 'k5-mehr', titel: 'Mehr Matt in 1', gruppe: 'Bonus', typ: 'mate', bonus: true, zufall: 10,
      intro: 'Zehn weitere Aufgaben aus dem Schachpfad, jedes Mal andere.' },

    { id: 'k5-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'mate', boss: true, zufall: 6,
      intro: 'Sechs Matt-in-1-Aufgaben: zwei leichte, zwei mittlere, zwei schwere. Keine Tipps, der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
