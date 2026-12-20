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
  id: 'k1', ueberspringen: true, titel: 'Kapitel 1', name: 'Das Katzendorf', untertitel: 'Die Figuren ziehen',
  stationen: [
    { id: 'k1-turm1', titel: 'Der Turm', gruppe: 'Turm', typ: 'collect', figur: 'r', demo: true,
      intro: 'Der Turm zieht gerade: vor, zurück und zur Seite, so weit er will.',
      runden: [
        { help: 1, start: 'b2', fish: ['b6'] },
        { help: 1, start: 'a1', fish: ['a5', 'e5', 'e1'] },
        { help: 1, start: 'd4', fish: ['d8', 'h8'], walls: ['d6'] },
        { help: 2, gen: { fish: 3, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, min: 4, max: 6 } } // Wachen erst später, „angreifen“ ist hier noch nicht erklärt (Fable S11)
      ] },
    // Lehrkraft 11.12. (Nachmittag): bei Turm, Läufer, Dame, König dasselbe Muster – Fische, dann Labyrinth, dann Zeitspiel (alles Pflicht)
    { id: 'k1-turm-lab', pflicht: true, titel: 'Turm-Labyrinth', gruppe: 'Turm', typ: 'maze', figur: 'r', anzahl: 3, walls: 12, min: 3, max: 4, stufen: [[6, 2, 3], [9, 2, 3], [12, 3, 4]], bereit: true, hell: 2,
      intro: 'Erst im Hellen: Zieh den Turm zum Ziel, die Kisten stehen im Weg. Für den dritten Stern findest du den Weg danach im Dunkeln: Merk dir die Kisten, tippe auf „Bereit“, und es wird dunkel.' },
    { id: 'k1-turm2', titel: 'Turm-Rennen', gruppe: 'Turm', typ: 'race', figur: 'r', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 3, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-laeufer1', titel: 'Der Läufer', gruppe: 'Läufer', typ: 'collect', figur: 'b', demo: true,
      intro: 'Der Läufer zieht schräg, so weit er will. Er bleibt immer auf seiner Farbe.',
      runden: [
        { help: 1, start: 'c1', fish: ['f4'] },
        { help: 1, start: 'c1', fish: ['e3', 'b6', 'd8'] },
        { help: 1, start: 'f1', fish: ['a6', 'c8'], walls: ['d3'] },
        { help: 2, gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, sameColor: true, min: 4, max: 6 } } // Lehrkraft 11.12.: Hindernisse ja, Wachen nein (zu früh)
      ] },
    { id: 'k1-laeufer-lab', pflicht: true, titel: 'Läufer-Labyrinth', gruppe: 'Läufer', typ: 'maze', figur: 'b', anzahl: 3, walls: 12, min: 3, max: 4, stufen: [[6, 2, 3], [9, 2, 3], [12, 3, 4]], bereit: true, hell: 2,
      intro: 'Wieder ein Labyrinth, jetzt mit dem Läufer. Erst im Hellen, für den dritten Stern danach im Dunkeln.' },
    { id: 'k1-laeufer2', titel: 'Läufer-Rennen', gruppe: 'Läufer', typ: 'race', figur: 'b', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-dame1', titel: 'Die Dame', gruppe: 'Dame', typ: 'collect', figur: 'q', demo: true,
      intro: 'Die Dame kennst du eigentlich schon: Sie zieht wie der Turm und wie der Läufer zusammen, also gerade und schräg, so weit sie will. Deshalb ist sie die stärkste Figur.',
      runden: [
        { help: 1, start: 'd1', fish: ['h5'] },
        { help: 1, start: 'd1', fish: ['d6', 'a3', 'c1'] },
        { help: 2, gen: { fish: 4, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 4, walls: 5, min: 4, max: 6 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    { id: 'k1-dame2', pflicht: true, titel: 'Damen-Labyrinth', gruppe: 'Dame', typ: 'maze', figur: 'q', anzahl: 4, walls: 12, min: 2, max: 3, stufen: [[6, 2, 2], [9, 2, 2], [12, 2, 3], [12, 3, 3]], bereit: true, hell: 2,
      intro: 'Wieder ein Labyrinth, jetzt mit der Dame. Erst im Hellen, für den dritten Stern danach im Dunkeln.' },
    { id: 'k1-dame-rennen', titel: 'Damen-Rennen', gruppe: 'Dame', typ: 'race', figur: 'q', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 4, min: 3, max: 5 } },
    { id: 'k1-koenig1', titel: 'Der König', gruppe: 'König', typ: 'collect', figur: 'k', demo: true,
      intro: 'Der König zieht nur ein Feld weit, aber in jede Richtung.',
      runden: [
        { help: 1, start: 'e1', fish: ['e2'] },
        { help: 1, start: 'e1', fish: ['f2', 'f3', 'e4'] },
        { help: 2, gen: { fish: 3, walls: 3, min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 5, min: 5, max: 7 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    // „Sicherer König“ seit 9.12. im Parkplatz (Lehrkraft: Wachen überflüssig; das Thema kommt in K2 „Auch der König schlägt“)
    { id: 'k1-koenig3', pflicht: true, titel: 'Königs-Labyrinth', gruppe: 'König', typ: 'maze', figur: 'k', anzahl: 3, walls: 10, min: 3, max: 5, bereit: true, hell: 2,
      intro: 'Wieder ein Labyrinth, jetzt mit dem König. Erst im Hellen, für den dritten Stern danach im Dunkeln.' },
    { id: 'k1-koenig2', titel: 'Königs-Rennen', gruppe: 'König', typ: 'race', figur: 'k', zeit: 45, sterne: [1, 2, 3],
      intro: 'Immer nur ein Feld! Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 2, walls: 3, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-springer1', titel: 'Der Springer', gruppe: 'Springer', typ: 'collect', figur: 'n', demo: true,
      intro: 'Der Springer springt wie ein L: zwei Felder gerade, dann eins zur Seite. Er springt über alles drüber.',
      runden: [
        { help: 1, start: 'b1', fish: ['c3'] },
        { help: 1, start: 'g1', fish: ['f3', 'e5'] },
        { help: 1, start: 'b1', fish: ['c3', 'e4', 'd6'] },
        { help: 2, gen: { fish: 2, walls: 4, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 5, min: 4, max: 6 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    { id: 'k1-springer2', titel: 'Springer-Ziele', gruppe: 'Springer', typ: 'target', figur: 'n', ziele: 5, help: 2, parken: true,
      intro: 'Spring auf das Zielfeld. Schaffst du es mit wenigen Sprüngen? Zum Schluss parkst du acht Pferde.' },
    // Lehrkraft 11.12. (Nachmittag): beim Springer kein Labyrinth und kein Rennen, dafür Pferdeäpfel als Pflicht
    { id: 'k1-springer3', pflicht: true, titel: 'Pferdeäpfel', gruppe: 'Springer', typ: 'apples', stufe: 1,
      intro: 'Jedes Feld, das ein Springer verlässt, bekommt einen Pferdeapfel. Auf Pferdeäpfel darf keiner springen, und auf das Feld des anderen Springers auch nicht. Wer nicht mehr springen kann, verliert. (In Kapitel 2 kommt die Fortsetzung, mit zwei Springern und mit Schlagen!)' },
    { id: 'k1-bauer1', titel: 'Der Bauer', gruppe: 'Bauer', typ: 'collect', figur: 'p', demo: true,
      intro: 'Der Bauer geht nur vorwärts, ein Feld. Steht er noch auf seinem Startfeld, darf er auch zwei Felder gehen. Zurück geht der Bauer niemals.',
      runden: [
        { help: 1, start: 'e2', fish: ['e4'] },
        { help: 1, start: 'd2', fish: ['d3', 'd5'] },
        { help: 2, start: 'b3', fish: ['b5', 'b7'] },
        { help: 2, start: 'g2', fish: ['g4', 'g6'], stopper: [['g7', 'n']], vorfuehrung: 'zweiBauern' } // Lehrkraft 6.12.: Figur statt Kiste, vorher zwei weiße Bauern; seit 11.12. steht sie nur im Weg (keine Wache)
      ] },
    // Seit dem Testbericht keine Mischung mehr: Fische sammelt man in beliebiger Reihenfolge, Mäuse fängt man
    // wie beim Rasenmäher mit jedem Zug, eine nach der anderen.,
    { id: 'k1-bauer3', titel: 'Bauer wird Dame', gruppe: 'Bauer', typ: 'collect', figur: 'p', umwandlungWahl: true, zielreihe: true, // Lehrkraft 9.12.: Auswahl mit Tipp, letzte Reihe hervorgehoben
      intro: 'Kommt der Bauer auf die letzte Reihe, verwandelt er sich: in eine Dame, einen Turm, einen Läufer oder einen Springer. Du darfst aussuchen. Meistens nimmt man die Dame, denn sie ist die stärkste Figur. Ein schwarzer Bauer verwandelt sich ganz unten.', // gekürzt 12.12. (vorher 69 Wörter, „immer zur Dame“ stimmte seit der Auswahl nicht mehr)
      runden: [
        { help: 1, start: 'g6', fish: ['g8'] },
        { help: 1, start: 'b6', fish: ['b8', 'f4'] },
        { help: 2, start: 'f5', fish: ['f8', 'a3'] },
        { help: 2, start: 'c4', fish: ['c8', 'h3'], walls: ['e6'] }
      ] },
    // Brett, Feldnamen und Notation seit 8.12. am Anfang von Kapitel 6 (Gruppe „Brett und Notation“)
    // „Wer fängt den Fisch?“ gestrichen (Lehrkraft 8.12.: sinnlos, da es quasi schon ums Schlagen geht – das übt Kapitel 2)
    { id: 'k1-aufstellung', titel: 'Die Grundstellung', gruppe: 'Aufstellung', typ: 'setup',
      intro: 'Stell alle weißen Figuren auf, auch die Bauern: Tippe unten auf eine Figur, dann auf ihr Feld. Eine Figur, die schon steht, kannst du antippen und woanders hinstellen. Wenn alle stehen, tippe auf „Fertig – prüfen“. Danach kommt Runde 2 auf Zeit.' },
    { id: 'k1-boss', sprecher: 'brezel', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss', boss: true,
      intro: 'Jede Figur einmal: Fang den Fisch mit einem einzigen Zug. Der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
