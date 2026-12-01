// ===== Kapitel 5: Matt in 1 (Rohbau) =====
// Erst erkennen (Matt oder nur Schach?), dann Matt mit erzeugten Stellungen, dann der Pflichtweg mit den
// geprüften Kernaufgaben aus dem Schachpfad (Stationen 01–03, je 15). Bonus und Prüfung aus den übrigen Pfad-Aufgaben.
window.KAPITEL5 = {
  id: 'k5', titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Matt in 1',
  stationen: [
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Was ist Matt?', typ: 'flight', runden: 8,
      intro: 'Bevor man matt setzt, schaut man: Wohin kann der König fliehen? Er darf auf kein angegriffenes Feld und nicht auf eigene Figuren.' },
    { id: 'k5-erkennen', titel: 'Matt oder nur Schach?', gruppe: 'Was ist Matt?', typ: 'mattquiz', runden: 8,
      intro: 'Matt heißt: Der König steht im Schach und kann sich nicht mehr retten. Nicht wegziehen, nichts dazwischen, Angreifer nicht schlagen. Ist der schwarze König matt?' },

    { id: 'k5-turm', titel: 'Matt mit dem Turm', gruppe: 'Mattbilder', typ: 'mate', figuren: [['R', 2, true, 'R'], ['R', 2, true, 'R'], ['R', 2, true, 'R'], ['R', 2, true, 'R'], ['R', 2, true, 'R']],
      intro: 'Der Turm setzt meistens am Rand matt: Er gibt Schach auf der ganzen Reihe, und die anderen Fluchtfelder sind besetzt oder bewacht.' },
    { id: 'k5-tuerme', titel: 'Matt mit zwei Türmen', gruppe: 'Mattbilder', typ: 'mate', figuren: [['RR', 0, true, 'R'], ['RR', 0, true, 'R'], ['RR', 0, true, 'R'], ['RR', 1, true, 'R'], ['RR', 1, true, 'R']],
      intro: 'Treppenmatt: Ein Turm sperrt eine Reihe, der andere gibt Schach auf der nächsten.' },
    { id: 'k5-dame', titel: 'Matt mit der Dame', gruppe: 'Mattbilder', typ: 'mate', figuren: [['Q', 2, true, 'Q'], ['Q', 2, true, 'Q'], ['Q', 1, true, 'Q'], ['Q', 2, true, 'Q'], ['Q', 1, true, 'Q']],
      intro: 'Die Dame setzt oft direkt vor dem König matt, wenn dein eigener König sie beschützt.' },
    { id: 'k5-leicht', titel: 'Matt mit Springer und Läufer', gruppe: 'Mattbilder', typ: 'mate', figuren: [['N', 3, true, 'N'], ['B', 3, true, 'B'], ['NB', 2, true, 'NB'], ['N', 3, true, 'N'], ['BN', 3, true, 'NB']],
      intro: 'Auch Springer und Läufer können matt setzen, wenn der König keinen Platz mehr hat. Hier setzt immer der Springer oder der Läufer matt.' },

    { id: 'k5-pfad1', titel: 'Schachpfad 1', gruppe: 'Schachpfad', typ: 'mate', pfad: 0,
      intro: 'Jetzt kommen echte Aufgaben aus dem Schachpfad, zuerst die übersichtlichen. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad2', titel: 'Schachpfad 2', gruppe: 'Schachpfad', typ: 'mate', pfad: 1,
      intro: 'Weiter geht es. Schau zuerst: Wohin könnte der schwarze König fliehen?' },
    { id: 'k5-pfad3', titel: 'Schachpfad 3', gruppe: 'Schachpfad', typ: 'mate', pfad: 2,
      intro: 'Die letzten 15 mit vielen Figuren. Am Ende kommen Matts mit Umwandlung: Dann darfst du wählen, in welche Figur sich dein Bauer verwandelt.' },
    { id: 'k5-mehr', titel: 'Mehr Matt in 1', gruppe: 'Schachpfad', typ: 'mate', bonus: true, zufall: 10,
      intro: 'Zehn weitere Aufgaben aus dem Schachpfad, jedes Mal andere.' },

    { id: 'k5-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'mate', boss: true, zufall: 6,
      intro: 'Sechs Matt-in-1-Aufgaben, 5 Herzen, keine Tipps.' }
  ]
};
