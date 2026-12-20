// ===== Kapitel 5: Der Mattturm – Was ist Matt? Die wichtigsten Mattbilder =====
// Neuordnung vom 18.12.2026 (Lehrkraft): Nach den Fluchtfeldern werden vier Mattbilder vorgeführt und mit wenigen leichten
// Aufgaben (Dame, Turm) geübt: Grundreihenmatt (so simpel wie möglich), Todeskuss, Treppenmatt und König mit Dame oder Turm,
// bei dem nur die Könige in Opposition stehen. Dann „Matt oder nur Schach?“ und die Prüfung – und schon geht es zur ersten
// Partie im Schachcafé. Die Vertiefung (Matt mit jeder Figur, Schachpfad-Aufgaben) steht danach im Mattturm II
// (content-k5b.js). Stationskennungen bleiben, gespeicherte Sterne bleiben gültig.
window.KAPITEL5 = {
  id: 'k5', ueberspringen: true, titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Was ist Matt? Die wichtigsten Mattbilder',
  stationen: [
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Erdgeschoss: Was ist Matt?', typ: 'flight', runden: 6, demo: true,
      intro: 'Der schwarze König steht im Schach und muss weg. Tippe alle Felder an, auf die er fliehen darf. Aufgepasst: Manche freien Felder sind angegriffen, dort stünde er wieder im Schach.' },
    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: '1. Stock: Mattbilder', typ: 'mate', motiv: 'grundreihe', erklaeren: 'grundreihe', anzahl: 3, stufen: [1, 1, 1], // Lehrkraft 18.12.: nur erklären, das Kind macht den Mattzug selbst (anzahl/stufen: Training)
      intro: 'Grundreihenmatt: Der König hat sich hinter seinen eigenen Bauern versteckt. Doch jetzt versperren sie ihm den Fluchtweg. Ich zeige es dir, du machst den Mattzug selbst, und dann prüfen wir zusammen: Ist das wirklich Matt?' },
    { id: 'k5-todeskuss', titel: 'Todeskuss', gruppe: '1. Stock: Mattbilder', typ: 'mate', motiv: 'kuss', erklaeren: 'kuss', anzahl: 3, stufen: [1, 1, 'schraeg'],
      intro: 'Todeskuss: Die Dame stellt sich direkt vor den König, und dein König beschützt sie. Ich zeige es dir, du machst den Mattzug selbst, und dann prüfen wir zusammen: Ist das wirklich Matt?' },
    { id: 'k5-treppe', titel: 'Treppenmatt', gruppe: '1. Stock: Mattbilder', typ: 'mate', motiv: 'treppe', erklaeren: 'treppe', anzahl: 3,
      intro: 'Treppenmatt: Zwei Türme setzen matt, wie zwei Stufen einer Treppe. Ich zeige es dir, und du machst den Mattzug selbst. Später, in der Katzentreppe, baust du die ganze Treppe selbst.' },
    { id: 'k5-einfach', titel: 'Matt am Rand', gruppe: '1. Stock: Mattbilder', typ: 'mate', erklaeren: 'einfach', einfach: [['Q', 0], ['R', 0], ['Q', 0], ['R', 0]], // Lehrkraft 18.12.: nur die Könige in Opposition, sonst keine Figuren
      intro: 'Matt am Rand: Nur die beiden Könige stehen sich gegenüber, dazu deine Dame oder dein Turm. Ich zeige es dir mit der Dame und mit dem Turm, und du machst den Mattzug selbst.' },
    { id: 'k5-matt-schach', titel: 'Matt oder nur Schach?', gruppe: '2. Stock: Matt oder nicht?', typ: 'pattquiz', arten: ['matt', 'schach'], runden: 6, demo: true, einstieg: ['matt', 'schach'], mattCheck: 3, koenigeErinnern: true,
      // Lehrkraft 14.12.: wieder mit dem Grundreihenmatt anfangen (König hinter seinen Bauern), dann eindeutige Beispiele;
      // das dritte zeigt, warum die Könige nie nebeneinander stehen
      fest: [
        ['1k1R4/ppp5/8/8/8/8/5PPP/6K1 b - - 0 1', 'matt', 'Matt! Der König steht hinter seinen eigenen Bauern. Sie versperren ihm alle Fluchtfelder, und der Turm gibt auf der Grundreihe Schach. Das ist ein Grundreihenmatt.'],
        ['1k1R4/p1p5/1p6/8/8/8/5PPP/6K1 b - - 0 1', 'schach', 'Nur Schach! Ein Bauer ist ein Feld vorgezogen. Dadurch ist das Feld direkt vor dem König frei, und er flieht dorthin.'],
        ['k7/1Q6/1K6/8/8/8/8/8 b - - 0 1', 'matt', 'Matt! Der schwarze König möchte die Dame schlagen. Aber dann stünde er direkt neben dem weißen König, und die Könige stehen nie nebeneinander. Also kann er nicht schlagen und nicht fliehen.']
      ],
      intro: 'Erinnerst du dich an die drei Rettungswege? Wegziehen, schlagen, dazwischenstellen. Hilft keiner davon, ist es Matt. Hilft einer, ist es nur Schach. Und vergiss nicht: Die Könige stehen nie nebeneinander, der König darf also nicht neben den anderen König fliehen. Schwarz ist am Zug: Was ist es?' },
    { id: 'k5-boss', sprecher: 'wolke', titel: 'Prüfung des Mattturms', gruppe: 'Prüfung', typ: 'mate', boss: true,
      intro: 'Fünf Matt-in-1-Aufgaben mit Dame und Turm, ohne Tipps, der erste Zug zählt. Mit 4 richtigen hast du bestanden.' }
  ]
};
