// ===== Kapitel 1: Brett und Figuren (Rohbau) =====
// Seit 6.12.2026 (Lehrkraft): erst alle Figuren, dann die Feldnamen (mit Adressen-Bild: Buchstabe = Straße, Zahl = Hausnummer),
// dann Grundstellung und Notation. Bis zum Brett nennt kein Text einen Feldnamen. Zeitspiele 45 Sekunden.
// Pro Figur: 1× Lernen (Fische sammeln, mit Vorführung) und 2× Festigen.
// help: 1 = erlaubte Felder leuchten sofort, falsche Züge gehen nicht
//       2 = erlaubte Felder leuchten erst nach einem Fehlversuch
//       3 = keine Hilfe; bei einem falschen Zug zeigt ein roter Pfeil, was nicht geht
// Fische blockieren nicht (man sammelt sie, wenn man darauf stehen bleibt).
// Mäuse blockieren wie Figuren und werden gefangen (Bauer: nur schräg).
// Kisten blockieren. Wachen (wachen: Figurtypen): schwarze Figuren, die stehen bleiben; sie blockieren,
// und auf einem Feld, das eine Wache angreift, darf man nicht stehen bleiben (Suchin: „Überliste die Wachen“).
// Als Wachen kommen nur Figuren vor, die das Kind schon kennt.
window.KAPITEL1 = {
  id: 'k1', titel: 'Kapitel 1', name: 'Das Katzendorf', untertitel: 'Brett und Figuren',
  stationen: [
    { id: 'k1-turm1', titel: 'Der Turm', gruppe: 'Der erste Fisch', typ: 'collect', figur: 'r', demo: true,
      intro: 'Der Turm zieht gerade: vor, zurück und zur Seite, so weit er will.',
      runden: [
        { help: 1, start: 'b2', fish: ['b6'] },
        { help: 1, start: 'a1', fish: ['a5', 'e5', 'e1'] },
        { help: 1, start: 'd4', fish: ['d8', 'h8'], walls: ['d6'] },
        { help: 2, gen: { fish: 3, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, min: 4, max: 6 } } // Wachen erst später, „angreifen“ ist hier noch nicht erklärt (Fable S11)
      ] },
    { id: 'k1-turm2', bonus: true, titel: 'Turm-Rennen', gruppe: 'Turm üben', typ: 'race', figur: 'r', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 3, min: 3, max: 5 } }, // ohne Wachen: die werden erst beim Läufer erklärt (Johannes 6.12.)
    { id: 'k1-turm3', titel: 'Der fleißige Turm', gruppe: 'Turm üben', typ: 'mower', figur: 'r', maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du eine Maus fangen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Maus da!' },
    { id: 'k1-laeufer1', titel: 'Der Läufer', gruppe: 'Läufer', typ: 'collect', figur: 'b', demo: true,
      intro: 'Der Läufer zieht schräg, so weit er will. Er bleibt immer auf seiner Farbe.',
      runden: [
        { help: 1, start: 'c1', fish: ['f4'] },
        { help: 1, start: 'c1', fish: ['e3', 'b6', 'd8'] },
        { help: 1, start: 'f1', fish: ['a6', 'c8'], walls: ['d3'] },
        { help: 2, gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, wachen: ['r', 'b'], sameColor: true, min: 4, max: 6 } }
      ] },
    { id: 'k1-laeufer2', bonus: true, titel: 'Läufer-Rennen', gruppe: 'Läufer', typ: 'race', figur: 'b', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 3, wachen: ['b', 'r'], sameColor: true, min: 3, max: 5 } },
    { id: 'k1-laeufer3', titel: 'Der fleißige Läufer', gruppe: 'Läufer', typ: 'mower', figur: 'b', maeuse: [3, 4, 4, 5, 5], help: 2,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du eine Maus fangen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Maus da!' },
    { id: 'k1-dame1', titel: 'Die Dame', gruppe: 'Dame', typ: 'collect', figur: 'q', demo: true,
      intro: 'Die Dame kennst du eigentlich schon: Sie zieht wie der Turm und wie der Läufer zusammen, also gerade und schräg, so weit sie will. Deshalb ist sie die stärkste Figur.',
      runden: [
        { help: 1, start: 'd1', fish: ['h5'] },
        { help: 1, start: 'd1', fish: ['d6', 'a3', 'c1'] },
        { help: 2, gen: { fish: 4, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 4, walls: 5, wachen: ['r', 'b'], min: 4, max: 6 } }
      ] },
    { id: 'k1-dame2', bonus: true, titel: 'Dunkles Labyrinth', gruppe: 'Dame', typ: 'maze', figur: 'q', anzahl: 4, walls: 12, min: 2, max: 3, stufen: [[6, 2, 2], [9, 2, 2], [12, 2, 3], [12, 3, 3]], bereit: true,
      intro: 'Merk dir die Kisten und den Weg zum Ziel. Wenn du bereit bist, tippe auf „Bereit“: Dann wird es dunkel, und du musst den Weg aus dem Kopf finden. Es fängt leicht an!' },
    { id: 'k1-dame3', titel: 'Die fleißige Dame', gruppe: 'Dame', typ: 'mower', figur: 'q', maeuse: [4, 5, 5, 6, 6], help: 3,
      intro: 'Kein Zug umsonst: Mit jedem Zug musst du eine Maus fangen. Überleg dir vorher die Reihenfolge, sonst stehst du am Ende ohne Maus da!' },
    { id: 'k1-koenig1', titel: 'Der König', gruppe: 'König', typ: 'collect', figur: 'k', demo: true,
      intro: 'Der König zieht nur ein Feld weit, aber in jede Richtung.',
      runden: [
        { help: 1, start: 'e1', fish: ['e2'] },
        { help: 1, start: 'e1', fish: ['f2', 'f3', 'e4'] },
        { help: 2, gen: { fish: 3, walls: 3, min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 5, wachen: ['r', 'b'], min: 5, max: 7 } }
      ] },
    { id: 'k1-koenig4', titel: 'Sicherer König', gruppe: 'König', typ: 'collect', figur: 'k',
      intro: 'Der König darf nie auf ein Feld, das eine schwarze Figur angreift. Rote Punkte zeigen solche Felder.',
      auftrag: 'Sammle alle Fische, ohne auf ein angegriffenes Feld zu treten.',
      runden: [
        { help: 1, gen: { fish: 2, walls: 1, wachen: ['r'], min: 3, max: 5 } },
        { help: 1, gen: { fish: 2, walls: 2, wachen: ['b'], min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 2, wachen: ['r', 'b'], min: 4, max: 6 } },
        { help: 2, gen: { fish: 2, walls: 2, wachen: ['q'], min: 3, max: 6 } }
      ] },
    { id: 'k1-koenig2', bonus: true, titel: 'Königs-Rennen', gruppe: 'König', typ: 'race', figur: 'k', zeit: 45, sterne: [1, 2, 3],
      intro: 'Immer nur ein Feld! Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 2, walls: 3, wachen: ['r'], min: 3, max: 5 } },
    { id: 'k1-koenig3', bonus: true, titel: 'Königs-Labyrinth', gruppe: 'König', typ: 'maze', figur: 'k', anzahl: 3, walls: 10, min: 3, max: 5, bereit: true,
      intro: 'Merk dir die Kisten und den Weg zum Ziel. Wenn du bereit bist, tippe auf „Bereit“: Dann wird es dunkel, und du musst den Weg aus dem Kopf finden.' },
    { id: 'k1-springer1', titel: 'Der Springer', gruppe: 'Springer', typ: 'collect', figur: 'n', demo: true,
      intro: 'Der Springer springt wie ein L: zwei Felder gerade, dann eins zur Seite. Er springt über alles drüber.',
      runden: [
        { help: 1, start: 'b1', fish: ['c3'] },
        { help: 1, start: 'g1', fish: ['f3', 'e5'] },
        { help: 1, start: 'b1', fish: ['c3', 'e4', 'd6'] },
        { help: 2, gen: { fish: 2, walls: 4, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 5, wachen: ['r', 'n'], min: 4, max: 6 } }
      ] },
    { id: 'k1-springer2', titel: 'Springer-Ziele', gruppe: 'Springer', typ: 'target', figur: 'n', ziele: 5, help: 2, parken: true,
      intro: 'Spring auf das Zielfeld. Schaffst du es mit wenigen Sprüngen? Zum Schluss parkst du acht Pferde.' },
    { id: 'k1-springer3', bonus: true, titel: 'Pferdeäpfel', gruppe: 'Springer', typ: 'apples', stufe: 1,
      intro: 'Jedes Feld, das ein Springer verlässt, bekommt einen Pferdeapfel. Auf Pferdeäpfel darf keiner springen, und hier wird auch noch nicht geschlagen: Auf das Feld des anderen Springers darf keiner. Wer nicht mehr springen kann, verliert. (In Kapitel 2 kommt die Fortsetzung, mit zwei Springern und mit Schlagen!)' },
    { id: 'k1-bauer1', titel: 'Der Bauer', gruppe: 'Bauer', typ: 'collect', figur: 'p', demo: true,
      intro: 'Der Bauer geht nur vorwärts, ein Feld. Beim allerersten Zug darf er auch zwei Felder. Zurück geht der Bauer niemals.',
      runden: [
        { help: 1, start: 'e2', fish: ['e4'] },
        { help: 1, start: 'd2', fish: ['d3', 'd5'] },
        { help: 2, start: 'b3', fish: ['b5', 'b7'] },
        { help: 2, start: 'g2', fish: ['g4', 'g6'], wachen: [['g7', 'n']], vorfuehrung: 'zweiBauern' } // Lehrkraft 6.12.: Figur statt Kiste, vorher zwei weiße Bauern
      ] },
    // Seit dem Testbericht keine Mischung mehr: Fische sammelt man in beliebiger Reihenfolge, Mäuse fängt man
    // wie beim Rasenmäher mit jedem Zug, eine nach der anderen.,
    { id: 'k1-bauer2', titel: 'Bauer fängt schräg', gruppe: 'Bauer', typ: 'mower', figur: 'p', maeuse: [1, 2, 3, 3, 4], help: 1,
      intro: 'Mäuse fängt der Bauer nur schräg nach vorn. Mit jedem Zug musst du eine Maus fangen, eine nach der anderen!' },
    { id: 'k1-bauer3', titel: 'Bauer wird Dame', gruppe: 'Bauer', typ: 'collect', figur: 'p',
      intro: 'Kommt der Bauer auf die letzte Reihe, verwandelt er sich: in eine Dame, einen Turm, einen Läufer oder einen Springer, ganz wie du willst. Er darf aber kein Bauer bleiben und kein König werden. Meistens nimmt man die Dame, weil sie die stärkste und mächtigste Figur ist. Ein schwarzer Bauer verwandelt sich genauso, wenn er auf der anderen Seite ankommt, also ganz unten. Hier wird er immer zur Dame.',
      runden: [
        { help: 1, start: 'g6', fish: ['g8'] },
        { help: 1, start: 'b6', fish: ['b8', 'f4'] },
        { help: 2, start: 'f5', fish: ['f8', 'a3'] },
        { help: 2, start: 'c4', fish: ['c8', 'h3'], walls: ['e6'] }
      ] },
    { id: 'k1-wer', titel: 'Wer fängt den Fisch?', gruppe: 'Alle Figuren', typ: 'whofish', runden: 8,
      intro: 'Jetzt hast du drei Figuren. Nur eine kann den Fisch mit einem Zug fangen. Welche?' },
    { id: 'k1-brett1', titel: 'Felder finden', gruppe: 'Brett', typ: 'quiz', runden: 8, coords: true, zweiSchritte: 4, vorfuehrung: true, // Lehrkraft 7.12.: erst vorführen
      intro: 'Jedes Feld hat eine Adresse, wie ein Haus: erst die Straße, dann die Hausnummer. Die Straßen sind die Buchstaben a bis h, die ersten acht Buchstaben des Alphabets. Die Hausnummern sind die Zahlen 1 bis 8. c4 heißt also: Straße c, Hausnummer 4. Eine Straße von unten nach oben heißt im Schach Linie, zum Beispiel die e-Linie. Die Felder mit derselben Zahl liegen nebeneinander und heißen Reihe. Weiß steht am Anfang auf den Reihen 1 und 2. Übrigens: Das Feld a1 ist immer dunkel und liegt für Weiß links unten.' },
    { id: 'k1-brett2', bonus: true, titel: 'Fische finden', gruppe: 'Brett', typ: 'quiz', runden: 8, coords: true, fische: true, rekord: true,
      intro: 'Ein paar Fische liegen noch im Dorf verstreut! Bäckerin Brezel ruft dir zu, wo: erst die Straße (der Buchstabe), dann die Hausnummer (die Zahl). Tippe auf das Feld, dann hast du den Fisch. Die Uhr läuft für deinen Rekord mit, aber Sterne gibt es für richtig gefundene Fische.' },
    { id: 'k1-aufstellung', titel: 'Die Grundstellung', gruppe: 'Aufstellung', typ: 'setup',
      intro: 'Stell alle weißen Figuren auf, auch die Bauern: Tippe unten auf eine Figur, dann auf ihr Feld. Eine Figur, die schon steht, kannst du antippen und woanders hinstellen. Wenn alle stehen, tippe auf „Fertig – prüfen“. Danach kommt Runde 2 auf Zeit.' },
    { id: 'k1-zaehlen', titel: 'Worauf passt die Figur auf?', gruppe: 'Notation', typ: 'zaehlen', runden: 6,
      antippen: true,
      intro: 'Eine Figur steht auf einem Feld, aber sie passt auf viele Felder auf: Auf jedes davon könnte sie ziehen. Schachspieler sagen: Sie kontrolliert diese Felder. Tippe alle Felder an, auf die die Figur aufpasst, auch an den Rändern! Wenn du fertig bist, tippe auf „Fertig“.' },
    { id: 'k1-buchstaben', titel: 'Figuren-Buchstaben', gruppe: 'Notation', typ: 'buchstaben', runden: 8, merkhilfe: true,
      intro: 'Schachspieler schreiben ihre Züge auf. Jede Figur hat dafür einen Buchstaben: K König, D Dame, T Turm, L Läufer, S Springer. Bauern bekommen keinen Buchstaben.' },
    { id: 'k1-aufbau', titel: 'Stellung aufbauen', gruppe: 'Notation', typ: 'aufbau', runden: 4, bauernAb: 2,
      intro: 'So steht eine Stellung im Schachbuch: erst der Buchstabe der Figur, dann ihr Feld. Bau sie auf! Tippe unten auf eine Figur, dann auf das Feld. Schau genau, ob die Figur unter „Weiß“ oder unter „Schwarz“ steht.' },
    { id: 'k1-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss', boss: true,
      intro: 'Jede Figur einmal: Fang den Fisch mit einem einzigen Zug. Der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
