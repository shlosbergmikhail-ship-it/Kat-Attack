// ===== Kapitel 1: Die Figuren ziehen (Rohbau) =====
// Seit 6.12.2026 (Lehrkraft): erst alle Figuren, dann die Feldnamen (mit Adressen-Bild: Buchstabe = Straße, Zahl = Hausnummer),
// dann Grundstellung und Notation. Bis zum Brett nennt kein Text einen Feldnamen. Zeitspiele 45 Sekunden.
// Pro Figur: 1× Lernen (Fische sammeln, mit Vorführung) und 2× Festigen.
// help: 1 = erlaubte Felder leuchten sofort, falsche Züge gehen nicht
//       2 = erlaubte Felder leuchten erst nach einem Fehlversuch
//       3 = keine Hilfe; bei einem falschen Zug zeigt ein roter Pfeil, was nicht geht
// Fische blockieren nicht (man sammelt sie, wenn man darauf stehen bleibt).
// Mäuse blockieren wie Figuren und werden gefangen (Bauer: nur schräg).
// Lehrkraft 20.12. (Test Kapitel 1): je Figur bleibt eine Übung Pflicht (`pflicht: true`), auch nach 3 Sternen in der ersten
// Station: bei Turm, Läufer, Dame und König das Labyrinth, beim Springer die Pferdeäpfel. Rennen und Springer-Ziele bleiben überspringbar.
// Kisten blockieren. Wachen (wachen: Figurtypen): schwarze Figuren, die stehen bleiben; sie blockieren,
// und auf einem Feld, das eine Wache angreift, darf man nicht stehen bleiben (Suchin: „Überliste die Wachen“).
// Als Wachen kommen nur Figuren vor, die das Kind schon kennt.
window.KAPITEL1 = {
  id: 'k1', titel: 'Kapitel 1', name: 'Das Katzendorf', untertitel: 'Die Figuren ziehen',
  stationen: [
    { id: 'k1-turm1', titel: 'Turm und Fische', demoTitel: 'Der Turm', gruppe: 'Turm', typ: 'collect', figur: 'r', demo: true,
      intro: 'Jetzt du! Schnapp dir die Fische!',
      runden: [
        { help: 1, start: 'b2', fish: ['b6'] },
        { help: 1, start: 'a1', fish: ['a5', 'e5', 'e1'] },
        { help: 1, start: 'h1', fish: ['h7', 'c7', 'c3', 'f3'] } // Lehrkraft 21.12.: vier Fische übers Brett, ohne Hindernis
      ] },
    // Lehrkraft 21.12.: Jede Figur hat Steine auf der Dorfkarte. Stein 0 + 1 = Vorführung und Fische (oben), Stein 2 = Fische mit
    // Hindernissen, Stein 3 = drei Labyrinthe im Hellen, Stein 4 = drei Labyrinthe im Dunkeln (alles Pflicht), Stein 5 = Rennen
    // (Extra-Station, für Gold). Nach jedem Stein geht es zurück auf die Karte. Überspringen gibt es im Katzendorf nicht mehr.
    { id: 'k1-turm1b', titel: 'Turm und Hindernisse', gruppe: 'Turm', typ: 'collect', figur: 'r',
      intro: 'Kisten im Weg! Kommst du trotzdem zu den Fischen?',
      runden: [
        { help: 1, start: 'd4', fish: ['d8', 'h8'], walls: ['d6'] },
        { help: 2, gen: { fish: 3, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, min: 4, max: 6 } } // Wachen erst später, „angreifen“ ist hier noch nicht erklärt (Fable S11)
      ] },
    // Lehrkraft 22.12.: Stein 3 das eigene Spiel, Stein 4 ein Labyrinth (einfach hell, schwerer hell, dann dunkel).
    // Lehrkraft 23.12.: Der Großputz statt des Farbrollers (die Kennung bleibt, damit gespielte Sterne erhalten bleiben)
    { id: 'k1-turm-farbroller', titel: 'Der Großputz', gruppe: 'Turm', typ: 'wischmopp', figur: 'r',
      intro: 'Hatschi! Wisch mit dem Turm den ganzen Staub weg.' },
    { id: 'k1-turm-lab', titel: 'Turm-Labyrinth', gruppe: 'Turm', typ: 'maze', figur: 'r', anzahl: 3, hell: 2, dunkelPflicht: true, bereit: true, stufen: [[8, 3, 4], [12, 4, 6], [9, 3, 4]],
      intro: 'Such den Weg durchs Labyrinth! Später wird es dunkel.' },
    { id: 'k1-turm2', bonus: true, titel: 'Lorenrennen', gruppe: 'Turm', typ: 'race', figur: 'r', zeit: 45, sterne: [1, 2, 3],
      intro: 'Wie viele Fische fängst du in 45 Sekunden?',
      gen: { fish: 3, walls: 3, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-laeufer1', titel: 'Läufer und Fische', demoTitel: 'Der Läufer', gruppe: 'Läufer', typ: 'collect', figur: 'b', demo: true,
      intro: 'Jetzt du! Schnapp dir die Fische!',
      runden: [
        { help: 1, start: 'c1', fish: ['f4'] },
        { help: 1, start: 'c1', fish: ['e3', 'b6', 'd8'] },
        { help: 1, start: 'f8', fish: ['b4', 'd2', 'h2', 'e7'] } // Lehrkraft 21.12.: vier Fische übers Brett, ohne Hindernis
      ] },
    { id: 'k1-laeufer1b', titel: 'Läufer und Hindernisse', gruppe: 'Läufer', typ: 'collect', figur: 'b',
      intro: 'Kisten im Weg! Kommst du trotzdem zu den Fischen?',
      runden: [
        { help: 1, start: 'f1', fish: ['a6', 'c8'], walls: ['d3'] },
        { help: 2, gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, sameColor: true, min: 4, max: 6 } } // Lehrkraft 11.12.: Hindernisse ja, Wachen nein (zu früh)
      ] },
    // Lehrkraft 22.12.: ein Labyrinth-Stein (einfach hell, anspruchsvoller hell, dann dunkel mit „Bereit“), danach die Katzen-Disco
    { id: 'k1-laeufer-lab', titel: 'Läufer-Labyrinth', gruppe: 'Läufer', typ: 'maze', figur: 'b', anzahl: 3, hell: 2, dunkelPflicht: true, bereit: true, stufen: [[8, 3, 4], [12, 4, 6], [9, 3, 4]],
      intro: 'Such den Weg durchs Labyrinth! Später wird es dunkel.' },
    { id: 'k1-laeufer-disco', titel: 'Katzen-Disco', gruppe: 'Läufer', typ: 'disco', figur: 'b', sprecher: 'kruemel',
      intro: 'Discozeit! Bring die Läufer auf die Tanzflächen.' },
    { id: 'k1-laeufer2', bonus: true, titel: 'Seilbahnrennen', gruppe: 'Läufer', typ: 'race', figur: 'b', zeit: 45, sterne: [1, 2, 3],
      intro: 'Wie viele Fische fängst du in 45 Sekunden?',
      gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-dame1', titel: 'Dame und Fische', demoTitel: 'Die Dame', gruppe: 'Dame', typ: 'collect', figur: 'q', demo: true,
      intro: 'Jetzt du! Schnapp dir die Fische!',
      runden: [
        { help: 1, start: 'd1', fish: ['h5'] },
        { help: 1, start: 'd1', fish: ['d6', 'a3', 'c1'] },
        { help: 1, start: 'a8', fish: ['h1', 'h6', 'c6', 'e2'] } // Lehrkraft 21.12.: vier Fische übers Brett, ohne Hindernis
      ] },
    { id: 'k1-dame1b', titel: 'Dame und Hindernisse', gruppe: 'Dame', typ: 'collect', figur: 'q',
      intro: 'Kisten im Weg! Kommst du trotzdem zu den Fischen?',
      runden: [
        { help: 2, gen: { fish: 4, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 4, walls: 5, min: 4, max: 6 } },
        { help: 2, gen: { fish: 4, walls: 7, min: 5, max: 7 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    // beides (Johannes 30.12.): Nur wer gerade und schräg zieht, kommt schnell ans Ziel; so spielt sich die Dame nicht wie ein zweiter Turm
    { id: 'k1-dame2', titel: 'Damen-Labyrinth', gruppe: 'Dame', typ: 'maze', figur: 'q', anzahl: 3, hell: 3, beides: true, stufen: [[12, 3, 3], [14, 3, 4], [16, 3, 4]],
      intro: 'Such den Weg durchs Labyrinth!' },
    { id: 'k1-dame2d', titel: 'Damen-Labyrinth im Dunkeln', gruppe: 'Dame', typ: 'maze', figur: 'q', anzahl: 3, bereit: true, beides: true, stufen: [[8, 2, 2], [11, 2, 3], [14, 3, 3]],
      intro: 'Merk dir die Kisten! Gleich wird es dunkel.' },
    { id: 'k1-dame-rennen', bonus: true, titel: 'Karussellrennen', gruppe: 'Dame', typ: 'race', figur: 'q', zeit: 45, sterne: [1, 2, 3],
      intro: 'Wie viele Fische fängst du in 45 Sekunden?',
      gen: { fish: 3, walls: 4, min: 3, max: 5 } },
    { id: 'k1-koenig1', titel: 'König und Fische', demoTitel: 'Der König', gruppe: 'König', typ: 'collect', figur: 'k', demo: true,
      intro: 'Jetzt du! Schnapp dir die Fische!',
      runden: [
        { help: 1, start: 'e1', fish: ['e2'] },
        { help: 1, start: 'e1', fish: ['f2', 'f3', 'e4'] },
        { help: 1, start: 'd4', fish: ['b6', 'c2', 'f3', 'f6'] } // Lehrkraft 21.12.: vier Fische verteilt, ohne Hindernis
      ] },
    // Lehrkraft 22.12.: Stein 2 „Zum Thron!“ (statt „Das knackt!“), Stein 3 Hindernisse, Stein 4 ein Labyrinth (hell, hell, dunkel)
    { id: 'k1-koenig-thron', titel: 'Zum Thron!', gruppe: 'König', typ: 'thron', figur: 'k', vorSzene: 'thron',
      introFenster: true, intro: 'Bring den König zum Thron! Wo Schatten sind, landen gleich Teller.' },
    { id: 'k1-koenig1b', titel: 'König und Hindernisse', gruppe: 'König', typ: 'collect', figur: 'k',
      intro: 'Kisten im Weg! Kommst du trotzdem zu den Fischen?',
      runden: [
        { help: 2, gen: { fish: 3, walls: 3, min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 5, min: 5, max: 7 } },
        { help: 2, gen: { fish: 3, walls: 7, min: 6, max: 8 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    // „Sicherer König“ seit 9.12. im Parkplatz (Lehrkraft: Wachen überflüssig; das Thema kommt in K2 „Auch der König schlägt“)
    { id: 'k1-koenig3', titel: 'Königs-Labyrinth', gruppe: 'König', typ: 'maze', figur: 'k', anzahl: 3, hell: 2, dunkelPflicht: true, bereit: true, stufen: [[10, 3, 5], [12, 4, 6], [10, 3, 5]],
      intro: 'Such den Weg durchs Labyrinth! Später wird es dunkel.' },
    { id: 'k1-koenig2', bonus: true, titel: 'Die Bauernrutsche', gruppe: 'König', typ: 'rutsche', figur: 'k', // Lehrkraft 26.12.: Prototyp statt „Schneckenrennen“ (js/bauernrutsche.js)
      intro: 'Der Baron wirft die Bauern aus der Burg! Fang sie mit dem König auf.' },
    { id: 'k1-springer1', titel: 'Springer und Fische', demoTitel: 'Der Springer', gruppe: 'Springer', typ: 'collect', figur: 'n', demo: true,
      intro: 'Jetzt du! Schnapp dir die Fische!',
      runden: [
        { help: 1, start: 'b1', fish: ['c3'] },
        { help: 1, start: 'g1', fish: ['f3', 'e5'] },
        { help: 1, start: 'b1', fish: ['c3', 'e4', 'd6'] },
        { help: 1, start: 'd4', fish: ['b7', 'g7', 'f2', 'b3'] } // Lehrkraft 21.12.: vier Fische verteilt, ohne Hindernis
      ] },
    // Lehrkraft 21.12.: Springer-Steine ▶0+1 Fische, 2 Ziele, 3 Parken, 4 Pferderennen gegen Krümel, 5 Brezels Buchstabenkekse (Extra-Station)
    { id: 'k1-springer2', titel: 'Springer-Ziele', gruppe: 'Springer', typ: 'target', figur: 'n', ziele: 5, help: 2,
      intro: 'Spring ins Ziel! Schaffst du es mit wenigen Sprüngen?' },
    { id: 'k1-springer-parken', titel: 'Pferde parken', gruppe: 'Springer', typ: 'target', figur: 'n', nurParken: true,
      intro: 'Parke alle acht Springer ganz oben!' },
    { id: 'k1-pferderennen', titel: 'Das große Pferderennen', gruppe: 'Springer', typ: 'pferderennen', coords: false, sprecher: 'kruemel', // Lehrkraft 23.12.: Rundkurs um den Teich, je ein Pferd, ohne Schlagen (kennen die Kinder hier noch nicht), weder Zahlen noch Buchstaben
      vorSzene: 'pferderennen',
      introFenster: true, intro: 'Wer ist zuerst um den Teich? Karotten bringen Extrasprünge!' },
    // Lehrkraft 21.12. abends: Brezels Buchstabenkekse (js/buchstabenkekse.js, von einem Claude-Kollegen) statt der Pferdeäpfel;
    // die Pferdeäpfel mit Schlagen in Kapitel 2 bleiben
    { id: 'k1-kekse', bonus: true, titel: 'Brezels Buchstabenkekse', gruppe: 'Springer', typ: 'kekse', coords: false, sprecher: 'brezel', vorSzene: 'kekse',
      intro: 'Sammle die Buchstaben der Reihe nach!' },
    { id: 'k1-bauer1', titel: 'Bauer und Fische', demoTitel: 'Der Bauer', gruppe: 'Bauer', typ: 'collect', figur: 'p', demo: true,
      intro: 'Jetzt du! Schnapp dir die Fische!',
      runden: [
        { help: 1, start: 'e2', fish: ['e4'] },
        { help: 1, start: 'd2', fish: ['d3', 'd5'] },
        { help: 2, start: 'b3', fish: ['b5', 'b7'] }
      ] },
    // Lehrkraft 24.12. (Durchgang Kapitel 1): Die Vorführung „Bauern blockieren sich“ ist ein eigener Stein, danach die frühere Runde 4 des Bauern
    { id: 'k1-bauer-stopp', titel: 'Bauer und Hindernis', demoTitel: 'Bauern blockieren sich', gruppe: 'Bauer', typ: 'bauernwahl', figur: 'p', demo: 'zweiBauern', // Rückmeldung 29.12.: Das Kind erlebt jetzt, dass ein Bauer feststeckt
      intro: 'Achtung, der Springer steht im Weg! Hol dir beide Fische.',
      runden: [
        { bauern: ['c2', 'g2'], fish: ['c4', 'c5'], stopper: [['g3', 'n']] }, // Lehrkraft 6.12.: Figur statt Kiste; sie steht nur im Weg (keine Wache)
        { bauern: ['e2', 'e3', 'b2'], fish: ['b4', 'b6'], stopper: [['e4', 'n']] } // wie in der Vorführung: hinter dem eigenen Bauern geht es auch nicht weiter
      ] },
    // Seit dem Testbericht keine Mischung mehr: Fische sammelt man in beliebiger Reihenfolge, Mäuse fängt man
    // wie beim Rasenmäher mit jedem Zug, eine nach der anderen.,
    { id: 'k1-bauer3', titel: 'Bauer wird Dame', gruppe: 'Bauer', typ: 'collect', figur: 'p', umwandlungWahl: true, zielreihe: true, // Lehrkraft 9.12.: Auswahl mit Tipp, letzte Reihe hervorgehoben
      intro: 'Lauf mit dem Bauern bis ganz nach oben. Dort passiert etwas!', // Lehrkraft 24.12.: gekürzt, keine eigene Vorführung
      runden: [
        { help: 1, start: 'g6', fish: ['g8'] },
        { help: 1, start: 'b6', fish: ['b8', 'f4'] },
        { help: 2, start: 'f5', fish: ['f8', 'a3'] },
        { help: 2, start: 'c4', fish: ['c8', 'h3'], walls: ['e6'] }
      ] },
    // Brett, Feldnamen und Notation seit 8.12. am Anfang von Kapitel 6 (Gruppe „Brett und Notation“)
    // „Wer fängt den Fisch?“ gestrichen (Lehrkraft 8.12.: sinnlos, da es quasi schon ums Schlagen geht – das übt Kapitel 2)
    { id: 'k1-aufstellung', titel: 'Die Grundstellung', gruppe: 'Aufstellung', typ: 'setup',
      introFenster: true, intro: 'Stell alle weißen Figuren an ihren Platz!' },
    // Lehrkraft 21.12. (Idee nach „Owlys Überquerung“): zwei freiwillige Stufen zur Grundstellung, ohne Geschichte und ohne Zeit
    { id: 'k1-erdbeben', bonus: true, titel: 'Das große Erdbeben', gruppe: 'Aufstellung', typ: 'erdbeben', stufe: 2, danach: { id: 'k1-nachbeben', frage: 'Oh, ein Nachbeben! Traust du dich?' }, // Johannes 26.12.: Sterne sind schon sicher, das Nachbeben ist freiwillig
      introFenster: true, intro: 'Alles durcheinander! Bring die Figuren wieder nach Hause.' },
    { id: 'k1-nachbeben', bonus: true, titel: 'Das Nachbeben', gruppe: 'Aufstellung', typ: 'erdbeben', stufe: 3,
      introFenster: true, intro: 'Bring alle nach Hause! Über Trümmer springt nur der Springer.' },
    { id: 'k1-boss', sprecher: 'brezel', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss', boss: true,
      intro: 'Dein erster Zug zählt! Fünf von sechs Fischen musst du fangen.' }
  ]
};
