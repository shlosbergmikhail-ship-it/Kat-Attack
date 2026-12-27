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
      intro: 'Der schwarze König steht im Schach und muss weg. Tippe alle Felder an, auf die er fliehen darf. Aufgepasst: Manche freien Felder sind angegriffen, dort steht er wieder im Schach.' },
    // Johannes 27.12.: Grundreihenmatt, Todeskuss, Treppenmatt und Matt am Rand sind eine Station mit fünf Beispielen. Das Kind macht jeden Mattzug selbst;
    // jedes neue Bild (einleitung, ab dem zweiten) stellt sich kurz vor. Wer mittendrin aufhört, macht beim selben Bild weiter (js/k5.js, mattbilder).
    { id: 'k5-mattbilder', titel: 'Die Mattbilder', gruppe: '1. Stock: Mattbilder', typ: 'mate',
      erklaeren: ['grundreihe', 'kuss', 'treppe', 'einfach'], fertigText: 'Jetzt kennst du vier Mattbilder.',
      einleitung: {
        grundreihe: ['Grundreihenmatt', 'Der König hat sich hinter seinen eigenen Bauern versteckt. Doch jetzt versperren sie ihm den Fluchtweg.'],
        kuss: ['Todeskuss', 'Die Dame stellt sich direkt vor den König, und dein König beschützt sie.'],
        treppe: ['Treppenmatt', 'Zwei Türme setzen matt, wie zwei Stufen einer Treppe.'],
        einfach: ['Matt am Rand', 'Nur die beiden Könige stehen sich gegenüber, dazu deine Dame oder dein Turm.']
      },
      intro: 'Vier Mattbilder solltest du kennen. Ich zeige sie dir, und du machst jeden Mattzug selbst. Los geht es mit dem Grundreihenmatt: Der König hat sich hinter seinen eigenen Bauern versteckt. Doch jetzt versperren sie ihm den Fluchtweg.' },
    // Johannes 27.12.: zwei Bonuslevel (js/turmbonus.js), freiwillig, bis zu drei Sterne, für Gold nicht nötig
    { id: 'k5-mattfalle', bonus: true, ohneGold: true, introFenster: true, titel: 'Mattfalle', gruppe: '1. Stock: Mattbilder', typ: 'mattfalle',
      intro: 'Bau dem schwarzen König eine Falle! Eine Figur fehlt noch. Tippe auf das Feld, auf dem sie ihn matt setzt.' },
    { id: 'k5-matt-schach', titel: 'Matt oder nur Schach?', gruppe: '2. Stock: Matt oder nicht?', typ: 'pattquiz', arten: ['matt', 'schach'], runden: 6, demo: true, einstieg: ['matt', 'schach'], mattCheck: 3, koenigeErinnern: true,
      // Lehrkraft 14.12.: wieder mit dem Grundreihenmatt anfangen (König hinter seinen Bauern), dann eindeutige Beispiele;
      // das dritte zeigt, warum die Könige nie nebeneinander stehen
      fest: [
        ['1k1R4/ppp5/8/8/8/8/5PPP/6K1 b - - 0 1', 'matt', 'Matt! Der König steht hinter seinen eigenen Bauern. Sie versperren ihm alle Fluchtfelder, und der Turm gibt auf der Grundreihe Schach. Das ist ein Grundreihenmatt.'],
        ['1k1R4/p1p5/1p6/8/8/8/5PPP/6K1 b - - 0 1', 'schach', 'Nur Schach! Ein Bauer ist ein Feld vorgezogen. Dadurch ist das Feld direkt vor dem König frei, und er flieht dorthin.'],
        ['k7/1Q6/1K6/8/8/8/8/8 b - - 0 1', 'matt', 'Matt! Der schwarze König möchte die Dame schlagen. Aber dann steht er direkt neben dem weißen König, und die Könige stehen nie nebeneinander. Also kann er nicht schlagen und nicht fliehen.']
      ],
      intro: 'Erinnerst du dich an die drei Rettungswege? Wegziehen, schlagen, dazwischenstellen. Hilft keiner davon, ist es Matt. Hilft einer, ist es nur Schach. Und vergiss nicht: Die Könige stehen nie nebeneinander, der König darf also nicht neben den anderen König fliehen. Schwarz ist am Zug: Was ist es?' },
    { id: 'k5-turmsturm', bonus: true, ohneGold: true, titel: 'Turmsturm', gruppe: '2. Stock: Matt oder nicht?', typ: 'turmsturm', sterne: [3, 6, 10],
      intro: '60 Sekunden! Setz den König matt, so oft du kannst. Jedes Matt bringt dich ein Stockwerk höher, jeder Fehler eins hinunter.' },
    { id: 'k5-boss', sprecher: 'wolke', titel: 'Prüfung des Mattturms', gruppe: 'Prüfung', typ: 'mate', boss: true,
      intro: 'Fünf Matt-in-1-Aufgaben mit Dame und Turm, ohne Tipps, der erste Zug zählt. Mit 4 richtigen hast du bestanden.' }
  ]
};
