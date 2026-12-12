// ===== Kapitel 5: Matt in 1 (Rohbau) =====
// Neugewichtung vom 6.12.2026 (Entscheidung der Lehrkraft): Ziel von Kapitel 5 ist, eine ganze Partie selbstständig zu
// spielen und König und Dame gegen König sicher zu verwerten. Pflichtweg (12 Stationen und Prüfung):
// Fluchtfelder · Grundreihenmatt, Treppenmatt, Todeskuss · Matt in 1, Teil 1 und 2 · Matt, Patt oder Schach · Vorsicht, Patt!
// · Damenmatt 1 bis 3 und Damenmatt allein · Prüfung in zwei Teilen (Matt in 1, dann Damenmatt ohne Hilfe).
// Bonus: Welches Mattbild?, Matt in 1 Teil 3, Unterverwandlung als Mattmotiv, Partien nachspielen, Schachpfad für Starke.
// Das Turmmatt steht ganz in Kapitel 10. Die Regel, dass ein Bauer sich in Dame, Turm, Läufer oder Springer verwandelt,
// lehren Kapitel 1 und die Notation in Kapitel 4; in jeder ganzen Partie wählt das Kind die Figur selbst.
// Stationskennungen bleiben, gespeicherte Sterne bleiben gültig. Die Prüfung zieht nur Aufgaben, die mit dem Stoff lösbar sind.
window.KAPITEL5 = {
  id: 'k5', titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Matt in 1 und Damenmatt',
  stationen: [
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Schach und Matt', typ: 'flight', runden: 6, demo: true,
      intro: 'Der schwarze König steht im Schach und muss weg. Tippe alle Felder an, auf die er fliehen darf. Aufgepasst: Manche freien Felder sind angegriffen, dort stünde er wieder im Schach.' },
    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'grundreihe', anzahl: 3, demo: true,
      intro: 'Grundreihenmatt: Der König steht hinter seinen eigenen Bauern, wie nach der Rochade. Kommt ein Turm oder die Dame auf die letzte Reihe, hat er kein Fluchtfeld mehr. In der Schachschrift steht für Matt das Zeichen #, zum Beispiel Te8#.' },
    { id: 'k5-treppe', titel: 'Treppenmatt', gruppe: 'Mattbilder', typ: 'mate', motiv: 'treppe', anzahl: 3, demo: true,
      intro: 'Treppenmatt: Ein Turm sperrt die Reihe vor dem König, der andere setzt auf der Randreihe matt, wie zwei Stufen einer Treppe. Erst mit zwei Türmen, zum Schluss hilft die Dame.' },
    { id: 'k5-kuss', titel: 'Todeskuss', gruppe: 'Mattbilder', typ: 'mate', motiv: 'kuss', anzahl: 3, demo: true,
      intro: 'Todeskuss (auch Kussmatt genannt): Die Dame stellt sich direkt vor den König. Sie muss beschützt sein, sonst schlägt er sie. Zuerst beschützt sie dein König, danach eine andere Figur.' },
    { id: 'k5-motive', titel: 'Welches Mattbild?', gruppe: 'Mattbilder', bonus: true, typ: 'mate', mix: ['grundreihe', 'treppe', 'kuss'], anzahl: 5, nennen: true,
      intro: 'Jetzt gemischt. Setz matt und sag dann, welches Mattbild das war.' },
    { id: 'k5-erstickt', titel: 'Ersticktes Matt', gruppe: 'Mattbilder', typ: 'mate', bonus: true, motiv: 'erstickt', anzahl: 4, stufen: [1, 1, 2, 3],
      intro: 'Ersticktes Matt: Der König ist von seinen eigenen Figuren eingesperrt. Nur der Springer kann ihn jetzt noch erreichen.' },
    { id: 'k5-leicht', titel: 'Springer und Läufer', gruppe: 'Mattbilder', typ: 'mate', bonus: true, motiv: 'leicht', anzahl: 5,
      intro: 'Auch Springer und Läufer können matt setzen, wenn der König keinen Platz mehr hat.' },
    { id: 'k5-pfad1-1', titel: 'Teil 1', gruppe: 'Schachpfad 1', typ: 'mate',
      liste: ['4k3/8/4K3/8/8/8/R7/8', '4k3/7R/8/8/8/3K4/8/R7', '5k2/p7/5K2/8/8/8/Q7/8', '5qk1/Q7/6K1/8/8/8/8/8', 'kr6/7Q/1P6/8/2K5/8/8/8'],
      intro: 'Echte Aufgaben aus dem Schachpfad, zuerst die übersichtlichen: Turm und Dame setzen matt, dein König hilft. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad1-2', titel: 'Teil 2', gruppe: 'Schachpfad 1', typ: 'mate',
      liste: ['6k1/5ppp/8/8/8/6P1/5PK1/R7', 'kbK5/p7/pP6/8/8/8/8/8', 'R7/8/8/8/8/5K2/7p/6k1', '8/kppN4/8/8/8/1P6/1KP5/2R5', '4k3/7R/3KN3/8/8/8/8/q7'],
      intro: 'Fünf weitere Aufgaben. Schau zuerst: Welche Felder hat der schwarze König noch? Dann finde das Matt in einem Zug!' },
    { id: 'k5-pfad1-3', titel: 'Teil 3', gruppe: 'Schachpfad 1', bonus: true, typ: 'mate',
      liste: ['4qrk1/5ppp/8/8/8/6P1/1Q4K1/B7', '1N3rk1/5p2/1Q3Bp1/8/8/8/6K1/7R', 'k1b5/p2R4/1pN5/8/8/1K6/8/8', '6k1/5p1p/1r4N1/8/8/1P2P2q/1Q3P1P/6K1', '5rk1/5N1p/6p1/8/8/8/6K1/B7'],
      intro: 'Jetzt stehen mehr Figuren auf dem Brett, und einmal setzt der Springer matt. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad2-1', titel: 'Pfad 2 · Teil 1', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 1, von: 0, bis: 5,
      intro: 'Für Starke: mehr Figuren auf dem Brett, und manche Aufgabe braucht einen Trick, den du erst später lernst. Steht „Profi-Aufgabe“ dabei, hilft dir der Tipp-Knopf weiter.' },
    { id: 'k5-pfad2-2', titel: 'Pfad 2 · Teil 2', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 1, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad2-3', titel: 'Pfad 2 · Teil 3', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 1, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad3-1', titel: 'Pfad 3 · Teil 1', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 2, von: 0, bis: 5,
      intro: 'Die schwersten, mit vielen Figuren und oft mit einem Trick aus späteren Kapiteln (Profi-Aufgaben). Am Ende kommen Matts mit Umwandlung: Dann darfst du wählen, in welche Figur sich dein Bauer verwandelt.' },
    { id: 'k5-pfad3-2', titel: 'Pfad 3 · Teil 2', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 2, von: 5, bis: 10,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-pfad3-3', titel: 'Pfad 3 · Teil 3', gruppe: 'Schachpfad für Starke', typ: 'mate', bonus: true, pfad: 2, von: 10, bis: 15,
      intro: 'Fünf weitere Aufgaben. Finde das Matt in einem Zug!' },
    { id: 'k5-mehr', titel: 'Mehr Matt in 1', gruppe: 'Bonus', typ: 'mate', bonus: true, zufall: 10,
      intro: 'Zehn weitere Aufgaben aus dem Schachpfad, jedes Mal andere. Steht „Profi-Aufgabe“ dabei, braucht sie einen Trick aus einem späteren Kapitel. Der Tipp-Knopf hilft.' },
    { id: 'k5-erkennen', titel: 'Matt, Patt oder nur Schach?', gruppe: 'Matt oder Patt?', typ: 'pattquiz', arten: ['matt', 'patt', 'schach'], runden: 9, demo: true, einstieg: ['matt', 'schach', 'patt'],
      intro: 'Matt: Der König steht im Schach und kann sich nicht retten. Nur Schach: Er kann sich noch retten. Patt: Er steht NICHT im Schach, aber Schwarz kann gar nicht ziehen – dann ist es unentschieden! Schwarz ist am Zug: Was ist es?' },
    { id: 'k5-pattfalle', titel: 'Vorsicht, Patt!', gruppe: 'Matt oder Patt?', typ: 'pattfalle', anzahl: 5,
      intro: 'Hier kannst du matt setzen. Aber ein Zug sieht gut aus und ist trotzdem nur Patt. Lass dich nicht reinlegen!' },
    { id: 'k5-umwandlung', titel: 'Nicht immer die Dame!', gruppe: 'Für Profis: Besondere Umwandlung', bonus: true, typ: 'special',
      intro: 'Kommt ein Bauer auf die letzte Reihe, darfst du dir eine Figur aussuchen: Dame, Turm, Läufer oder Springer. Meistens ist die Dame am besten. Aber nicht immer: Manchmal setzt die Dame patt, dann ist der Turm besser. Und manchmal setzt nur der Springer matt! Zieh den Bauern nach vorn und wähl die Figur.',
      falsch: 'Hier geht es um den Bauern. Zieh ihn auf die letzte Reihe!',
      runden: [
        { fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'c7c8r', text: 'Mach aus dem Bauern eine starke Figur. Aber Vorsicht vor Patt!', gut: 'Richtig, ein Turm! Eine Dame wäre hier Patt gewesen. Mit dem Turm setzt du bald matt.' },
        { fen: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'f7f8r', text: 'Noch einmal: Welche Figur gewinnt, ohne Patt zu setzen?', gut: 'Genau! Mit der Dame wäre es Patt gewesen.' },
        { fen: '4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1', ziel: 'd7d8n', text: 'Hier setzt nur eine einzige Figur matt. Welche?', gut: 'Springer-Matt! Eine Dame auf d8 gibt kein Schach. Das nennt man Unterverwandlung.' },
        { fen: '8/6Pp/5K1k/7p/8/8/8/8 w - - 0 1', ziel: 'g7g8n', text: 'Matt mit Umwandlung! Welche Figur?', gut: 'Springer-Matt! Er springt dem König direkt ins Gesicht.' },
        { fen: '8/pP6/k1K5/p7/8/8/8/8 w - - 0 1', ziel: 'b7b8n', text: 'Und hier?', gut: 'Wieder der Springer! Du hast es raus.' },
        { fen: '1K6/2P5/pk6/pp6/8/2R5/8/8 w - - 0 1', ziel: 'c7c8n', text: 'Die letzte: Welche Figur setzt matt?', gut: 'Springer-Matt! Du weißt jetzt: Bei der Umwandlung immer kurz nachdenken.' }
      ] },
    { id: 'k5-damen-1', titel: 'Damenmatt 1: Einkasten', gruppe: 'Damenmatt', typ: 'mattlehrgang', phase: 'Q1', hilfen: ['voll', 'kasten'],
      intro: 'König und Dame gegen König: Damit gewinnst du eine ganze Partie, wenn nur noch wenige Figuren übrig sind. Wir lernen es in drei Phasen. Phase 1: Die Dame kastet den König ein und drängt ihn an den Rand. Mira zeigt dir zuerst, wie es geht.' },
    { id: 'k5-damen-2', titel: 'Damenmatt 2: Stopp vor dem Patt', gruppe: 'Damenmatt', typ: 'mattlehrgang', phase: 'Q2', hilfen: ['voll', 'kasten'],
      intro: 'Phase 2: Der König steht am Rand. Die Dame macht den Kasten kleiner, bis er nur noch zwei Felder hat. Dann Stopp, denn noch enger wäre Patt.' },
    { id: 'k5-damen-3', titel: 'Damenmatt 3: Der König hilft', gruppe: 'Damenmatt', typ: 'mattlehrgang', phase: 'Q3', hilfen: ['voll', 'kasten'],
      intro: 'Phase 3: Die Dame hält den König fest. Dein König kommt dazu und hilft beim Matt, zum Beispiel beim Todeskuss.' },
    { id: 'k5-damenmatt', titel: 'Damenmatt allein', gruppe: 'Damenmatt', typ: 'mattlehrgang', phase: 'Q', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: einkasten, an den Rand drängen, König holen, matt. Erst mit goldenem Kasten, dann ganz ohne Hilfe. So kommt es auch in der Prüfung.' },
    { id: 'k5-seekadett', titel: 'Die Falle mit der Dame', gruppe: 'Partien nachspielen', bonus: true, typ: 'nachspielen', letzterSelbst: true,
      partie: ['e4', 'e5', 'Lc4', 'd6', 'Sf3', 'Lg4', 'Sc3', 'g6', 'Sxe5', 'Lxd1', 'Lxf7+', 'Ke7', 'Sd5#'],
      intro: 'Mira erzählt: „Diesen uralten Trick zeige ich jedem, der Schach lernt. Lies mit und spiel ihn nach, du ziehst für beide Seiten!“',
      kommentare: {
        0: 'Weiß fängt an, Schwarz antwortet. Lies jeden Zug genau!',
        5: 'Schwarz greift den Springer an und denkt: Der Springer kann nicht weg, sonst ist die Dame dahinter weg!',
        8: 'Jetzt kommt der Trick: Weiß zieht den Springer trotzdem weg und lässt die Dame einfach stehen!',
        9: 'Schwarz sieht nur die Dame … und schnappt zu!',
        10: 'Großer Fehler! Jetzt schlagen die kleinen weißen Figuren zu.'
      },
      tippLetzter: 'Der Springer auf c3 kann noch einmal springen …',
      schluss: 'Matt! Drei kleine Figuren gegen den König, und die schwarze Dame hilft gar nicht. Das heißt Seekadettenmatt. Merke: Wer gierig die Dame schlägt, kann matt werden!' },
    { id: 'k5-oper', titel: 'Morphys Partie in der Oper', gruppe: 'Partien nachspielen', typ: 'nachspielen', bonus: true, letzterSelbst: true,
      partie: ['e4', 'e5', 'Sf3', 'd6', 'd4', 'Lg4', 'dxe5', 'Lxf3', 'Dxf3', 'dxe5', 'Lc4', 'Sf6', 'Db3', 'De7', 'Sc3', 'c6', 'Lg5', 'b5', 'Sxb5', 'cxb5', 'Lxb5+', 'Sbd7', '0-0-0', 'Td8', 'Txd7', 'Txd7', 'Td1', 'De6', 'Lxd7+', 'Sxd7', 'Db8+', 'Sxb8', 'Td8#'],
      intro: 'Mira erzählt: „Das ist eine der berühmtesten Partien der Welt. Paul Morphy hat sie 1858 in der Oper von Paris gespielt, mitten in einer Vorstellung!“ Spiel sie nach, du ziehst für beide Seiten.',
      kommentare: {
        0: 'Morphy spielt Weiß. Achte genau auf die Buchstaben!',
        7: 'Schwarz tauscht seinen Läufer gegen den Springer. Weiß holt dafür die Dame ins Spiel.',
        10: 'Morphy bringt eine Figur nach der anderen heraus. Schwarz trödelt.',
        12: 'Die Dame greift f7 und b7 gleichzeitig an!',
        18: 'Morphy opfert seinen Springer! Er will die Linien öffnen.',
        22: 'Lange Rochade, 0-0-0: Der König ist sicher und der Turm steht sofort auf der offenen Linie.',
        24: 'Noch ein Opfer! Morphy gibt einen Turm, damit der andere kommen kann.',
        30: 'Und jetzt das Schönste: Morphy opfert sogar seine Dame!'
      },
      tippLetzter: 'Ein Turm kann noch ziehen … und die letzte Reihe ist offen.',
      schluss: 'Matt! Mira hat Springer, Turm und Dame geopfert und trotzdem gewonnen, weil ihre Figuren schneller im Spiel waren. Diese Partie hat wirklich jemand so gespielt: Paul Morphy, 1858 in der Oper von Paris.' },
    // Lehrkraft 12.12.: Rochade und en passant aus Kapitel 4 hierher, nach dem Matt (eigener kleiner Block)
    { id: 'k4-rochade', titel: 'Die Rochade', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Bei der Rochade ziehen König und Turm zusammen: Der König geht zwei Felder zum Turm, der Turm springt über ihn drüber. Das geht nur, wenn König und Turm noch nie gezogen haben.',
      runden: [
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1g1', text: 'Mach die kurze Rochade: Tippe auf den König und dann zwei Felder nach rechts.' },
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1c1', text: 'Jetzt die lange Rochade: König zwei Felder nach links.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: true, text: 'Darf Weiß jetzt kurz rochieren?', erklaerung: 'Ja: Zwischen König und Turm ist frei, und kein Feld auf dem Weg wird angegriffen.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: false, pfeile: [['b4', 'e1', 'bad']], text: 'Der schwarze Läufer gibt Schach (roter Pfeil). Darf Weiß kurz rochieren?', erklaerung: 'Nein: Wer im Schach steht, darf nicht rochieren.' },
        { fen: 'r3k2r/ppp2ppp/2n5/2b5/8/8/PPPP2PP/R3K2R w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', pfeileAntwort: [['c5', 'g1', 'bad']], erklaerung: 'Nein: Der schwarze Läufer greift das Feld an, auf das der König ziehen müsste (roter Pfeil). Der König darf nicht über oder auf ein angegriffenes Feld ziehen.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K1NR w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', zeigeAntwort: [['g1', 'threat']], erklaerung: 'Nein: Der Springer steht im Weg.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w kq - 0 1', frage: true, antwort: false, text: 'Der weiße König war vorhin schon einmal ein Feld zur Seite gezogen und ist zurückgegangen. Darf Weiß jetzt kurz rochieren?', erklaerung: 'Nein: Hat der König schon einmal gezogen, ist die Rochade für die ganze Partie vorbei, auch wenn er zurückkommt.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w Qkq - 0 1', frage: true, antwort: false, zeige: [['h1', 'hint']], text: 'Der markierte Turm war schon einmal ein Feld nach vorn gezogen und ist zurückgegangen. Darf Weiß kurz rochieren?', erklaerung: 'Nein: Mit diesem Turm geht die Rochade nicht mehr. Mit dem anderen Turm (lang) ginge es noch.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', frage: true, antwort: true, pfeile: [['b6', 'b1', 'bad']], text: 'Der schwarze Turm greift das Feld neben deinem Turm an (roter Pfeil). Darf Weiß lang rochieren?', erklaerung: 'Ja! Nur der König darf nicht über ein angegriffenes Feld ziehen, und sein Weg führt nicht über dieses Feld. Der Turm darf darüber ziehen, auch wenn es angegriffen ist.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', ziel: 'e1c1', text: 'Dann mach jetzt die lange Rochade!' }
      ] },

    { id: 'k4-ep', titel: 'En passant', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Zieht ein Bauer zwei Felder und landet direkt neben deinem Bauern, darfst du ihn sofort schräg schlagen, als wäre er nur ein Feld gegangen. Das heißt „en passant“ (im Vorbeigehen).',
      runden: [
        { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd7d5', ziel: 'e5d6', text: 'Schwarz zieht seinen Bauern zwei Felder vor (Pfeil). Schlag ihn en passant!' },
        { fen: '4k3/5p2/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'f7f5', ziel: 'e5f6', text: 'Schwarz zieht zwei Felder. Schlag en passant!' },
        { fen: '4k3/1p6/8/P7/8/8/8/4K3 b - - 0 1', vorzug: 'b7b5', ziel: 'a5b6', text: 'Und hier?' },
        { fen: '4k3/8/3p4/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd6d5', frage: true, antwort: false, text: 'Schwarz zieht seinen Bauern nur ein Feld vor. Darfst du en passant schlagen?', erklaerung: 'Nein: En passant geht nur, wenn der Bauer zwei Felder gezogen ist.' },
        { fen: '4k3/2p5/8/3P4/8/8/8/4K3 b - - 0 1', vorzug: 'c7c5', ziel: 'd5c6', text: 'Noch einmal!' },
        { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', frage: true, antwort: false, zeige: [['d5', 'hint']], text: 'Der markierte schwarze Bauer ist schon vor einem Zug zwei Felder vorgezogen. Weiß hat danach den König gezogen, Schwarz auch. Darf Weiß jetzt noch en passant schlagen?', erklaerung: 'Nein: En passant geht nur sofort, im Zug direkt danach. Wer wartet, verpasst die Chance.' }
      ] },
    { id: 'k5-boss', titel: 'Prüfung des Mattturms', gruppe: 'Prüfung', typ: 'mattturm', boss: true,
      intro: 'Die Prüfung hat zwei Teile. Teil 1: vier Matt-in-1-Aufgaben, ohne Tipps, der erste Zug zählt; mit 3 richtigen ist er bestanden. Teil 2: König und Dame gegen König, ohne Hilfe; setz innerhalb von 50 Zügen matt, ohne Patt. Wer einen Teil schon bestanden hat, muss ihn nicht noch einmal machen.' }
  ]
};
