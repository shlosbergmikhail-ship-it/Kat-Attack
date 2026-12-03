// ===== Kapitel 5: Matt in 1 (Rohbau) =====
// Erst erkennen (Matt oder nur Schach?), dann die Mattbilder einzeln (erzeugt, js/mattbilder.js) und gemischt mit Benennen,
// dann der Pflichtweg mit den geprüften Kernaufgaben aus dem Schachpfad (Stationen 01–03, je 15, in Teilen zu 5).
// Bonus und Prüfung aus den übrigen Pfad-Aufgaben; die Prüfung zieht je zwei leichte, mittlere und schwere.
window.KAPITEL5 = {
  id: 'k5', titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Matt in 1',
  stationen: [
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Was ist Matt?', typ: 'flight', runden: 6,
      intro: 'Der schwarze König steht im Schach. Wohin kann er fliehen? Nicht auf angegriffene Felder, nicht auf eigene Figuren – und Vorsicht: Manche freien Felder sind trotzdem angegriffen. Und: Eine ungeschützte weiße Figur darf der König schlagen. Dieses Feld zählt auch!' },
    { id: 'k5-erkennen', titel: 'Matt, Patt oder nur Schach?', gruppe: 'Was ist Matt?', typ: 'pattquiz', arten: ['matt', 'patt', 'schach'], runden: 9,
      intro: 'Matt: Der König steht im Schach und kann sich nicht retten. Nur Schach: Er kann sich noch retten. Patt: Er steht NICHT im Schach, aber Schwarz kann gar nicht ziehen – dann ist es unentschieden! Schwarz ist am Zug: Was ist es?' },

    { id: 'k5-pattfalle', titel: 'Vorsicht, Patt!', gruppe: 'Was ist Matt?', typ: 'pattfalle', anzahl: 5,
      intro: 'Hier kannst du matt setzen. Aber ein Zug sieht gut aus und ist trotzdem nur Patt. Lass dich nicht reinlegen!' },

    { id: 'k5-umwandlung', titel: 'Springer statt Dame!', gruppe: 'Was ist Matt?', typ: 'special',
      intro: 'Kommt ein Bauer auf die letzte Reihe, darfst du dir eine Figur aussuchen: Dame, Turm, Läufer oder Springer. Meistens ist die Dame am besten. Aber nicht immer! Zieh den Bauern nach vorn und wähl die Figur.',
      falsch: 'Hier geht es um den Bauern. Zieh ihn auf die letzte Reihe!',
      runden: [
        { fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'c7c8r', text: 'Mach aus dem Bauern eine starke Figur. Aber Vorsicht vor Patt!', gut: 'Richtig, ein Turm! Eine Dame wäre hier Patt gewesen. Mit dem Turm setzt du bald matt.' },
        { fen: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'f7f8r', text: 'Noch einmal: Welche Figur gewinnt, ohne Patt zu setzen?', gut: 'Genau! Mit der Dame wäre es Patt gewesen.' },
        { fen: '4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1', ziel: 'd7d8n', text: 'Hier setzt nur eine einzige Figur matt. Welche?', gut: 'Springer-Matt! Eine Dame auf d8 gibt kein Schach. Das nennt man Unterverwandlung.' },
        { fen: '8/6Pp/5K1k/7p/8/8/8/8 w - - 0 1', ziel: 'g7g8n', text: 'Matt mit Umwandlung! Welche Figur?', gut: 'Springer-Matt! Er springt dem König direkt ins Gesicht.' },
        { fen: '8/pP6/k1K5/p7/8/8/8/8 w - - 0 1', ziel: 'b7b8n', text: 'Und hier?', gut: 'Wieder der Springer! Du hast es raus.' },
        { fen: '1K6/2P5/pk6/pp6/8/2R5/8/8 w - - 0 1', ziel: 'c7c8n', text: 'Die letzte: Welche Figur setzt matt?', gut: 'Springer-Matt! Du weißt jetzt: Bei der Umwandlung immer kurz nachdenken.' }
      ] },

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
      intro: 'Jetzt ohne goldenen Kasten: Setz mit König und Turm matt. Denk an die 50-Züge-Regel: Wer 50 Züge lang nicht matt setzt (und nichts schlägt), hat nur Remis!' },

    { id: 'k5-mehr', titel: 'Mehr Matt in 1', gruppe: 'Bonus', typ: 'mate', bonus: true, zufall: 10,
      intro: 'Zehn weitere Aufgaben aus dem Schachpfad, jedes Mal andere.' },

    { id: 'k5-seekadett', titel: 'Der gierige Baron', gruppe: 'Partien nachspielen', typ: 'nachspielen', letzterSelbst: true,
      partie: ['e4', 'e5', 'Lc4', 'd6', 'Sf3', 'Lg4', 'Sc3', 'g6', 'Sxe5', 'Lxd1', 'Lxf7+', 'Ke7', 'Sd5#'],
      intro: 'Mira erzählt: „Das war meine erste Partie gegen den Baron. Ich hab sie aufgeschrieben, Zug für Zug. Lies mit und spiel sie nach, du ziehst für beide Seiten!“',
      kommentare: {
        0: 'Mira spielt Weiß, der Baron Schwarz.',
        5: 'Der Baron greift Miras Springer an. Er denkt: Der Springer kann nicht weg, sonst ist die Dame dahinter weg!',
        8: 'Jetzt kommt Miras Trick: Sie zieht den Springer trotzdem weg und lässt die Dame einfach stehen!',
        9: 'Der gierige Baron sieht nur die Dame … und schnappt zu!',
        10: 'Großer Fehler! Jetzt schlagen Miras kleine Figuren zu.'
      },
      tippLetzter: 'Der Springer auf c3 kann noch einmal springen …',
      schluss: 'Matt! Drei kleine Figuren gegen den König, und die Dame des Barons hilft ihm gar nicht. Das heißt Seekadettenmatt. Merke: Wer gierig die Dame schlägt, kann matt werden!' },
    { id: 'k5-oper', titel: 'Das Finale in der Oper', gruppe: 'Partien nachspielen', typ: 'nachspielen', bonus: true, letzterSelbst: true,
      partie: ['e4', 'e5', 'Sf3', 'd6', 'd4', 'Lg4', 'dxe5', 'Lxf3', 'Dxf3', 'dxe5', 'Lc4', 'Sf6', 'Db3', 'De7', 'Sc3', 'c6', 'Lg5', 'b5', 'Sxb5', 'cxb5', 'Lxb5+', 'Sbd7', '0-0-0', 'Td8', 'Txd7', 'Txd7', 'Td1', 'De6', 'Lxd7+', 'Sxd7', 'Db8+', 'Sxb8', 'Td8#'],
      intro: 'Mira erzählt: „Vor zehn Jahren, im großen Finale in der Oper: Ich gegen den Baron. Diese Partie erzählen sich die Katzen heute noch!“ Spiel sie nach, du ziehst für beide Seiten.',
      kommentare: {
        0: 'Mira spielt Weiß, der Baron Schwarz. Achte genau auf die Buchstaben!',
        7: 'Der Baron tauscht seinen Läufer gegen Miras Springer. Mira holt dafür ihre Dame ins Spiel.',
        10: 'Mira bringt eine Figur nach der anderen heraus. Der Baron trödelt.',
        12: 'Die Dame greift f7 und b7 gleichzeitig an!',
        18: 'Mira opfert ihren Springer! Sie will die Linien öffnen.',
        22: 'Lange Rochade, 0-0-0: Der König ist sicher und der Turm steht sofort auf der offenen Linie.',
        24: 'Noch ein Opfer! Mira gibt einen Turm, damit der andere kommen kann.',
        30: 'Und jetzt das Schönste: Mira opfert sogar ihre Dame!'
      },
      tippLetzter: 'Ein Turm kann noch ziehen … und die letzte Reihe ist offen.',
      schluss: 'Matt! Mira hat Springer, Turm und Dame geopfert und trotzdem gewonnen, weil ihre Figuren schneller im Spiel waren. Diese Partie hat wirklich jemand so gespielt: Paul Morphy, 1858 in der Oper von Paris.' },

    { id: 'k5-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'mate', boss: true, zufall: 6,
      intro: 'Sechs Matt-in-1-Aufgaben: zwei leichte, zwei mittlere, zwei schwere. Keine Tipps, der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
