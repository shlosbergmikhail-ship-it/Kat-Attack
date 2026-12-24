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
    { id: 'k1-turm1', titel: 'Turm und Fische', demoTitel: 'Der Turm', kurz: 'Sammle alle Fische! Der Turm zieht gerade, so weit er will.', gruppe: 'Turm', typ: 'collect', figur: 'r', demo: true,
      intro: 'Der Turm zieht gerade: vor, zurück und zur Seite, so weit er will.',
      runden: [
        { help: 1, start: 'b2', fish: ['b6'] },
        { help: 1, start: 'a1', fish: ['a5', 'e5', 'e1'] },
        { help: 1, start: 'h1', fish: ['h7', 'c7', 'c3', 'f3'] } // Lehrkraft 21.12.: vier Fische übers Brett, ohne Hindernis
      ] },
    // Lehrkraft 21.12.: Jede Figur hat Steine auf der Dorfkarte. Stein 0 + 1 = Vorführung und Fische (oben), Stein 2 = Fische mit
    // Hindernissen, Stein 3 = drei Labyrinthe im Hellen, Stein 4 = drei Labyrinthe im Dunkeln (alles Pflicht), Stein 5 = Rennen
    // (Extra-Station, für Gold). Nach jedem Stein geht es zurück auf die Karte. Überspringen gibt es im Katzendorf nicht mehr.
    { id: 'k1-turm1b', titel: 'Turm und Hindernisse', gruppe: 'Turm', typ: 'collect', figur: 'r',
      intro: 'Jetzt stehen Kisten im Weg. Über eine Kiste kann der Turm nicht springen. Such einen Weg drumherum!',
      runden: [
        { help: 1, start: 'd4', fish: ['d8', 'h8'], walls: ['d6'] },
        { help: 2, gen: { fish: 3, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, min: 4, max: 6 } } // Wachen erst später, „angreifen“ ist hier noch nicht erklärt (Fable S11)
      ] },
    // Lehrkraft 22.12.: Stein 3 das eigene Spiel, Stein 4 ein Labyrinth (einfach hell, schwerer hell, dann dunkel).
    // Lehrkraft 23.12.: Der Großputz statt des Farbrollers (die Kennung bleibt, damit gespielte Sterne erhalten bleiben)
    { id: 'k1-turm-farbroller', titel: 'Der Großputz', gruppe: 'Turm', typ: 'wischmopp', figur: 'r',
      intro: 'Hier ist alles verstaubt! Der Turm hat einen Wischmopp dabei: Wo er langfährt, wird es sauber. Wische fünf Räume mit möglichst wenigen Zügen!' },
    { id: 'k1-turm-lab', titel: 'Turm-Labyrinth', gruppe: 'Turm', typ: 'maze', figur: 'r', anzahl: 3, hell: 2, dunkelPflicht: true, bereit: true, stufen: [[8, 3, 4], [12, 4, 6], [9, 3, 4]],
      intro: 'Drei Labyrinthe: Zieh den Turm zum Ziel. Zweimal im Hellen, beim dritten Mal wird es dunkel. Merk dir dann die Kisten!' },
    { id: 'k1-turm2', bonus: true, titel: 'Lorenrennen', gruppe: 'Turm', typ: 'race', figur: 'r', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 3, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-laeufer1', titel: 'Läufer und Fische', demoTitel: 'Der Läufer', kurz: 'Sammle alle Fische! Der Läufer zieht schräg, so weit er will.', gruppe: 'Läufer', typ: 'collect', figur: 'b', demo: true,
      intro: 'Der Läufer zieht schräg, so weit er will. Er bleibt immer auf seiner Farbe.',
      runden: [
        { help: 1, start: 'c1', fish: ['f4'] },
        { help: 1, start: 'c1', fish: ['e3', 'b6', 'd8'] },
        { help: 1, start: 'f8', fish: ['b4', 'd2', 'h2', 'e7'] } // Lehrkraft 21.12.: vier Fische übers Brett, ohne Hindernis
      ] },
    { id: 'k1-laeufer1b', titel: 'Läufer und Hindernisse', gruppe: 'Läufer', typ: 'collect', figur: 'b',
      intro: 'Jetzt stehen Kisten im Weg. Über eine Kiste kann der Läufer nicht springen. Such einen Weg drumherum!',
      runden: [
        { help: 1, start: 'f1', fish: ['a6', 'c8'], walls: ['d3'] },
        { help: 2, gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } },
        { help: 2, gen: { fish: 3, walls: 4, sameColor: true, min: 4, max: 6 } } // Lehrkraft 11.12.: Hindernisse ja, Wachen nein (zu früh)
      ] },
    // Lehrkraft 22.12.: ein Labyrinth-Stein (einfach hell, anspruchsvoller hell, dann dunkel mit „Bereit“), danach die Katzen-Disco
    { id: 'k1-laeufer-lab', titel: 'Läufer-Labyrinth', gruppe: 'Läufer', typ: 'maze', figur: 'b', anzahl: 3, hell: 2, dunkelPflicht: true, bereit: true, stufen: [[8, 3, 4], [12, 4, 6], [9, 3, 4]],
      intro: 'Drei Labyrinthe: Zieh den Läufer zum Ziel. Zweimal im Hellen, beim dritten Mal wird es dunkel. Merk dir dann die Kisten!' },
    { id: 'k1-laeufer-disco', titel: 'Katzen-Disco', gruppe: 'Läufer', typ: 'disco', figur: 'b', sprecher: 'kruemel',
      intro: 'Disco im Katzendorf! Zwei Läufer wollen tanzen. Einer bleibt immer auf den hellen Feldern, einer immer auf den dunklen. Welcher kommt zur leuchtenden Tanzfläche?' },
    { id: 'k1-laeufer2', bonus: true, titel: 'Seilbahnrennen', gruppe: 'Läufer', typ: 'race', figur: 'b', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 3, sameColor: true, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-dame1', titel: 'Dame und Fische', demoTitel: 'Die Dame', kurz: 'Sammle alle Fische! Die Dame zieht gerade und schräg, so weit sie will.', gruppe: 'Dame', typ: 'collect', figur: 'q', demo: true,
      intro: 'Die Dame kennst du eigentlich schon: Sie zieht wie der Turm und wie der Läufer zusammen, also gerade und schräg, so weit sie will. Deshalb ist sie die stärkste Figur.',
      runden: [
        { help: 1, start: 'd1', fish: ['h5'] },
        { help: 1, start: 'd1', fish: ['d6', 'a3', 'c1'] },
        { help: 1, start: 'a8', fish: ['h1', 'h6', 'c6', 'e2'] } // Lehrkraft 21.12.: vier Fische übers Brett, ohne Hindernis
      ] },
    { id: 'k1-dame1b', titel: 'Dame und Hindernisse', gruppe: 'Dame', typ: 'collect', figur: 'q',
      intro: 'Jetzt stehen Kisten im Weg. Über eine Kiste kann die Dame nicht springen. Such einen Weg drumherum!',
      runden: [
        { help: 2, gen: { fish: 4, walls: 3, min: 3, max: 5 } },
        { help: 2, gen: { fish: 4, walls: 5, min: 4, max: 6 } },
        { help: 2, gen: { fish: 4, walls: 7, min: 5, max: 7 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    { id: 'k1-dame2', titel: 'Damen-Labyrinth', gruppe: 'Dame', typ: 'maze', figur: 'q', anzahl: 3, hell: 3, stufen: [[12, 3, 3], [14, 3, 4], [16, 3, 4]],
      intro: 'Drei Labyrinthe: Zieh die Dame zum Ziel. Die Kisten stehen im Weg, du brauchst mehrere Züge.' },
    { id: 'k1-dame2d', titel: 'Damen-Labyrinth im Dunkeln', gruppe: 'Dame', typ: 'maze', figur: 'q', anzahl: 3, bereit: true, stufen: [[8, 2, 2], [11, 2, 3], [14, 3, 3]],
      intro: 'Jetzt im Dunkeln: Merk dir die Kisten und den Weg. Tippe auf „Bereit“, dann wird es dunkel. Es wird von Mal zu Mal schwerer.' },
    { id: 'k1-dame-rennen', bonus: true, titel: 'Karussellrennen', gruppe: 'Dame', typ: 'race', figur: 'q', zeit: 45, sterne: [1, 2, 3],
      intro: 'Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 3, walls: 4, min: 3, max: 5 } },
    { id: 'k1-koenig1', titel: 'König und Fische', demoTitel: 'Der König', kurz: 'Sammle alle Fische! Der König geht immer nur ein Feld, in jede Richtung.', gruppe: 'König', typ: 'collect', figur: 'k', demo: true,
      intro: 'Der König zieht nur ein Feld weit, aber in jede Richtung.',
      runden: [
        { help: 1, start: 'e1', fish: ['e2'] },
        { help: 1, start: 'e1', fish: ['f2', 'f3', 'e4'] },
        { help: 1, start: 'd4', fish: ['b6', 'c2', 'f3', 'f6'] } // Lehrkraft 21.12.: vier Fische verteilt, ohne Hindernis
      ] },
    // Lehrkraft 22.12.: Stein 2 „Zum Thron!“ (statt „Das knackt!“), Stein 3 Hindernisse, Stein 4 ein Labyrinth (hell, hell, dunkel)
    { id: 'k1-koenig-thron', titel: 'Zum Thron!', gruppe: 'König', typ: 'thron', figur: 'k', vorSzene: 'thron',
      intro: 'Der König will zu seinem Thron. Aber der Baron schubst die Teller vom Schrank! Der König geht immer nur einen Schritt. Die Schatten zeigen, wo die Teller gleich landen.' },
    { id: 'k1-koenig1b', titel: 'König und Hindernisse', gruppe: 'König', typ: 'collect', figur: 'k',
      intro: 'Jetzt stehen Kisten im Weg. Der König geht um sie herum, immer nur ein Feld.',
      runden: [
        { help: 2, gen: { fish: 3, walls: 3, min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 5, min: 5, max: 7 } },
        { help: 2, gen: { fish: 3, walls: 7, min: 6, max: 8 } } // ohne Wachen (Lehrkraft 11.12.)
      ] },
    // „Sicherer König“ seit 9.12. im Parkplatz (Lehrkraft: Wachen überflüssig; das Thema kommt in K2 „Auch der König schlägt“)
    { id: 'k1-koenig3', titel: 'Königs-Labyrinth', gruppe: 'König', typ: 'maze', figur: 'k', anzahl: 3, hell: 2, dunkelPflicht: true, bereit: true, stufen: [[10, 3, 5], [12, 4, 6], [10, 3, 5]],
      intro: 'Drei Labyrinthe: Zieh den König zum Ziel. Zweimal im Hellen, beim dritten Mal wird es dunkel. Merk dir dann die Kisten!' },
    { id: 'k1-koenig2', bonus: true, titel: 'Schneckenrennen', gruppe: 'König', typ: 'race', figur: 'k', zeit: 45, sterne: [1, 2, 3],
      intro: 'Immer nur ein Feld! Sammle in 45 Sekunden so viele Fische wie möglich.',
      gen: { fish: 2, walls: 3, min: 3, max: 5 } }, // ohne Wachen (Lehrkraft 11.12.)
    { id: 'k1-springer1', titel: 'Springer und Fische', demoTitel: 'Der Springer', kurz: 'Sammle alle Fische! Der Springer springt wie ein L.', gruppe: 'Springer', typ: 'collect', figur: 'n', demo: true,
      intro: 'Der Springer springt wie ein L: zwei Felder gerade, dann eins zur Seite. Er springt über alles drüber.',
      runden: [
        { help: 1, start: 'b1', fish: ['c3'] },
        { help: 1, start: 'g1', fish: ['f3', 'e5'] },
        { help: 1, start: 'b1', fish: ['c3', 'e4', 'd6'] },
        { help: 1, start: 'd4', fish: ['b7', 'g7', 'f2', 'b3'] } // Lehrkraft 21.12.: vier Fische verteilt, ohne Hindernis
      ] },
    // Lehrkraft 21.12.: Springer-Steine ▶0+1 Fische, 2 Ziele, 3 Parken, 4 Pferderennen gegen Krümel, 5 Brezels Buchstabenkekse (Extra-Station)
    { id: 'k1-springer2', titel: 'Springer-Ziele', gruppe: 'Springer', typ: 'target', figur: 'n', ziele: 5, help: 2,
      intro: 'Spring auf das Zielfeld. Schaffst du es mit wenigen Sprüngen?' },
    { id: 'k1-springer-parken', titel: 'Pferde parken', gruppe: 'Springer', typ: 'target', figur: 'n', nurParken: true,
      intro: 'Parke die Pferde! Bring alle acht Springer von ganz unten in die oberste Reihe, auf jedes Feld einen.' },
    { id: 'k1-pferderennen', titel: 'Das große Pferderennen', gruppe: 'Springer', typ: 'pferderennen', coords: false, sprecher: 'kruemel', // Lehrkraft 23.12.: Rundkurs um den Teich, je ein Pferd, ohne Schlagen (kennen die Kinder hier noch nicht), weder Zahlen noch Buchstaben
      vorSzene: 'pferderennen',
      intro: 'Einmal um den Teich, immer den Pfeilen nach! Wer zuerst wieder am Start ist, gewinnt. Über Heuballen darfst du springen, darauf landen nicht. Und wer eine Karotte erwischt, springt gleich noch einmal!' },
    // Lehrkraft 21.12. abends: Brezels Buchstabenkekse (js/buchstabenkekse.js, von einem Claude-Kollegen) statt der Pferdeäpfel;
    // die Pferdeäpfel mit Schlagen in Kapitel 2 bleiben
    { id: 'k1-kekse', bonus: true, titel: 'Brezels Buchstabenkekse', gruppe: 'Springer', typ: 'kekse', coords: false, sprecher: 'brezel', vorSzene: 'kekse',
      intro: 'Hopp, der erste Keks! Sammle die Buchstaben mit deinem Pferd in der richtigen Reihenfolge. Zu weit weg? Du darfst auch auf andere Felder springen.' },
    { id: 'k1-bauer1', titel: 'Bauer und Fische', demoTitel: 'Der Bauer', kurz: 'Sammle alle Fische! Der Bauer geht nur vorwärts, am Anfang auch zwei Felder.', gruppe: 'Bauer', typ: 'collect', figur: 'p', demo: true,
      intro: 'Der Bauer geht nur vorwärts, ein Feld. Steht er noch auf seinem Startfeld, darf er auch zwei Felder gehen. Zurück geht der Bauer niemals.',
      runden: [
        { help: 1, start: 'e2', fish: ['e4'] },
        { help: 1, start: 'd2', fish: ['d3', 'd5'] },
        { help: 2, start: 'b3', fish: ['b5', 'b7'] }
      ] },
    // Lehrkraft 24.12. (Durchgang Kapitel 1): Die Vorführung „Bauern blockieren sich“ ist ein eigener Stein, danach die frühere Runde 4 des Bauern
    { id: 'k1-bauer-stopp', titel: 'Bauer und Hindernis', demoTitel: 'Bauern blockieren sich', gruppe: 'Bauer', typ: 'collect', figur: 'p', demo: 'zweiBauern',
      intro: 'Sammle alle Fische! Oben steht ein schwarzer Springer im Weg. An ihm kommt der Bauer geradeaus nicht vorbei.',
      runden: [
        { help: 2, start: 'g2', fish: ['g4', 'g6'], stopper: [['g7', 'n']] } // Lehrkraft 6.12.: Figur statt Kiste; sie steht nur im Weg (keine Wache)
      ] },
    // Seit dem Testbericht keine Mischung mehr: Fische sammelt man in beliebiger Reihenfolge, Mäuse fängt man
    // wie beim Rasenmäher mit jedem Zug, eine nach der anderen.,
    { id: 'k1-bauer3', titel: 'Bauer wird Dame', gruppe: 'Bauer', typ: 'collect', figur: 'p', umwandlungWahl: true, zielreihe: true, // Lehrkraft 9.12.: Auswahl mit Tipp, letzte Reihe hervorgehoben
      intro: 'Kommt der Bauer ganz oben an, verwandelt er sich! Du darfst aussuchen, in welche Figur. Die Dame ist die stärkste.', // Lehrkraft 24.12.: gekürzt, keine eigene Vorführung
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
    // Lehrkraft 21.12. (Idee nach „Owlys Überquerung“): zwei freiwillige Stufen zur Grundstellung, ohne Geschichte und ohne Zeit
    { id: 'k1-erdbeben', bonus: true, titel: 'Das große Erdbeben', gruppe: 'Aufstellung', typ: 'erdbeben', stufe: 2,
      intro: 'Die acht weißen Figuren der ersten Reihe purzeln über das ganze Brett. Bring sie mit richtigen Zügen zurück in die Grundstellung! Du entscheidest selbst, welche Figur zuerst zieht. Versuch es mit möglichst wenigen Zügen.' },
    { id: 'k1-nachbeben', bonus: true, titel: 'Das Nachbeben', gruppe: 'Aufstellung', typ: 'erdbeben', stufe: 3,
      intro: 'Jetzt liegen auch noch Felsbrocken, Pfützen, Baumstämme und Kisten herum. Nur der Springer kann darüber springen, alle anderen müssen einen Weg außen herum finden. Überlege, welche Figur zuerst ziehen muss, damit die anderen durchkommen.' },
    { id: 'k1-boss', sprecher: 'brezel', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss', boss: true,
      intro: 'Drei Fische. Welchen erreichst du mit einem Zug? Der erste Zug zählt. Mit 5 von 6 Fischen hast du bestanden.' }
  ]
};
