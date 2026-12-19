// ===== Kapitel 13 (neu, Lehrkraft 14.12.2026): Das Turnierlager =====
// Kurz vor dem Großen Katzenturnier: Feldnamen, einfache Züge lesen, Rochade, en passant und die wichtigsten Entscheidungen
// in der Eröffnung. Die ausführliche Notation und Sonderfälle sind freiwillige Vorbereitung auf das Bauerndiplom.
// Die Stationen behalten ihre Kennungen (gespeicherte Sterne bleiben gültig); sie standen vorher im Fischmarkt bzw. im Turnier.
window.KAPITEL_LAGER = {
  id: 'kl', titel: 'Kapitel 13', name: 'Das Turnierlager', untertitel: 'Bereit fürs Turnier: Felder, Züge, Sonderregeln',
  stationen: [
    { id: 'k1-brett1', titel: 'Felder finden', gruppe: 'Feldnamen und Züge', typ: 'quiz', runden: 6, coords: true, zweiSchritte: 4, vorfuehrung: true, // Lehrkraft 7.12.: erst vorführen
      intro: 'Jedes Feld hat eine Adresse, wie ein Haus: erst die Straße, dann die Hausnummer. Die Straßen sind die Buchstaben a bis h, die ersten acht Buchstaben des Alphabets. Die Hausnummern sind die Zahlen 1 bis 8. c4 heißt also: Straße c, Hausnummer 4. Eine Straße von unten nach oben heißt im Schach Linie, zum Beispiel die e-Linie. Die Felder mit derselben Zahl liegen nebeneinander und heißen Reihe. Weiß steht am Anfang auf den Reihen 1 und 2. Übrigens: Das Feld a1 ist immer dunkel und liegt für Weiß links unten.' },
    { id: 'kc-partiebuch', bonus: true, titel: 'Mein Partiebuch', gruppe: 'Feldnamen und Züge', typ: 'partiebuch', runden: 5,
      intro: 'Im Turnier schreibt man jede Partie auf. Schau dir deine erste Partie gegen Krümel noch einmal an: Jedes Feld hat einen Namen, erst der Buchstabe unten, dann die Zahl am Rand. e2 → e4 heißt: von e2 nach e4.' },
    { id: 'k1-brett2', bonus: true, titel: 'Fische finden', gruppe: 'Feldnamen und Züge', typ: 'quiz', runden: 8, coords: true, fische: true, rekord: true,
      intro: 'Ein paar Fische liegen noch im Dorf verstreut! Bäckerin Brezel ruft dir zu, wo: erst die Straße (der Buchstabe), dann die Hausnummer (die Zahl). Tippe auf das Feld, dann hast du den Fisch. Die Uhr läuft für deinen Rekord mit, aber Sterne gibt es für richtig gefundene Fische.' },
    { id: 'k1-buchstaben', titel: 'Figuren-Buchstaben', gruppe: 'Feldnamen und Züge', typ: 'buchstaben', runden: 6, merkhilfe: true,
      intro: 'Schachspieler schreiben ihre Züge auf. Jede Figur hat dafür einen Buchstaben: K König, D Dame, T Turm, L Läufer, S Springer. Bauern bekommen keinen Buchstaben.' },
    { id: 'k2-zuglesen', titel: 'Züge lesen', gruppe: 'Feldnamen und Züge', typ: 'zuglesen', runden: 6, arten: ['zug', 'schlag'], partien: true, formular: true, // Lehrkraft 7.12.: Formular, echte Partien
      intro: 'Im Turnier schreibt jeder Spieler alle Züge auf ein Partieformular. So schreibt man einen Zug: Buchstabe der Figur, dann das Zielfeld. Ein x heißt „schlägt“. Lf4 heißt also: Läufer zieht nach f4. Sxe5 heißt: Springer schlägt auf e5.' },
    { id: 'k4-rochade', // Lehrkraft 14.12.: gekürzt auf 6 Runden (ausführen + wichtigste Bedingungen), die übrigen in „Rochade: Sonderfälle“
      titel: 'Die Rochade', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Bei der Rochade ziehen König und Turm zusammen: Der König geht zwei Felder zum Turm, der Turm springt über ihn drüber. Das geht nur, wenn König und Turm noch nie gezogen haben.',
      runden: [
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1g1', text: 'Mach die kurze Rochade: Tippe auf den König und dann zwei Felder nach rechts.' },
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1c1', text: 'Jetzt die lange Rochade: König zwei Felder nach links.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: false, pfeile: [['b4', 'e1', 'bad']], text: 'Der schwarze Läufer gibt Schach (roter Pfeil). Darf Weiß kurz rochieren?', erklaerung: 'Nein: Wer im Schach steht, darf nicht rochieren.' },
        { fen: 'r3k2r/ppp2ppp/2n5/2b5/8/8/PPPP2PP/R3K2R w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', pfeileAntwort: [['c5', 'g1', 'bad']], erklaerung: 'Nein: Der schwarze Läufer greift das Feld an, auf das der König ziehen müsste (roter Pfeil). Der König darf nicht über oder auf ein angegriffenes Feld ziehen.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K1NR w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', zeigeAntwort: [['g1', 'threat']], erklaerung: 'Nein: Der Springer steht im Weg.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w kq - 0 1', frage: true, antwort: false, text: 'Der weiße König war vorhin schon einmal ein Feld zur Seite gezogen und ist zurückgegangen. Darf Weiß jetzt kurz rochieren?', erklaerung: 'Nein: Hat der König schon einmal gezogen, ist die Rochade für die ganze Partie vorbei, auch wenn er zurückkommt.' }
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
    // Lehrkraft 18.12.: Remis-Regeln gehören zu den Regeln für echte Partien (Pflicht im Turnierlager), Patt zuerst und mit der
    // Dame gezeigt. Die Remis-Kunst (Dauerschach, retten) bleibt freiwillig im Nebelwald.
    { id: 'k9-regeln', titel: 'Wann ist es unentschieden?', gruppe: 'Remis-Regeln', typ: 'special',
      intro: 'Nicht jede Partie hat einen Sieger. Wann endet sie unentschieden, also remis? Beantworte die Fragen mit Ja oder Nein.',
      runden: [
        { fen: 'k7/8/1Q6/8/8/8/8/K7 b - - 0 1', frage: true, antwort: false, text: 'Schwarz ist am Zug, steht nicht im Schach und kann keinen einzigen Zug machen. Hat Weiß gewonnen?', erklaerung: 'Nein! Das ist Patt, und Patt ist remis (unentschieden). Mit der Dame passiert das schnell, wenn man den König zu eng einsperrt, ohne Schach zu geben. Also aufpassen!' },
        { fen: '8/8/4k3/8/8/3KB3/8/8 w - - 0 1', frage: true, antwort: false, text: 'Weiß hat König und Läufer, Schwarz nur den König. Kann Weiß noch gewinnen?', erklaerung: 'Nein: Mit König und Läufer allein kann man nicht matt setzen. Remis wegen zu wenig Material.' },
        { fen: '8/6kp/6pp/8/7Q/8/2r3PP/qb5K w - - 0 1', frage: true, antwort: true, text: 'Dieselbe Stellung kommt zum dritten Mal aufs Brett, mit demselben Spieler am Zug. Darf man dann Remis verlangen?', erklaerung: 'Ja: Bei dreimaliger Stellungswiederholung darf man Remis verlangen. In unserem Spiel endet die Partie dann sofort mit Remis.' },
        { fen: '8/8/4k3/8/8/3K4/8/7R w - - 0 1', frage: true, antwort: true, text: '50 Züge lang hat keiner einen Bauern gezogen und keiner etwas geschlagen. Darf man dann Remis verlangen?', erklaerung: 'Ja: Das ist die 50-Züge-Regel. Deshalb muss man das Matt mit Turm oder Dame zügig schaffen.' },
        { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', frage: true, antwort: true, text: 'Darf man seinem Gegner Remis anbieten?', erklaerung: 'Ja: Wer ein Remis anbietet, sagt es nach seinem Zug. Nimmt der Gegner an, ist die Partie remis.' },
        { fen: '8/6kp/6pp/8/7Q/8/2r3PP/qb5K w - - 0 1', frage: true, antwort: true, text: 'Weiß gibt immer wieder Schach, und Schwarz kommt nicht heraus. Ist das remis?', erklaerung: 'Ja. Das heißt Dauerschach oder ewiges Schach. Bald steht dieselbe Stellung zum dritten Mal auf dem Brett, und dann ist die Partie remis. Wie man sich so rettet, übst du im Nebelwald.' }
      ] },
    { id: 'k9-remis', titel: 'Ist das Remis?', gruppe: 'Remis-Regeln', typ: 'remisquiz', runden: 6,
      intro: 'Remis heißt unentschieden: Keiner gewinnt, beide bekommen einen halben Punkt. Das passiert zum Beispiel bei Patt, oder wenn niemand mehr genug Figuren hat, um matt zu setzen. Ist es hier remis, oder geht es weiter?' },
    { id: 'k10-regeln', titel: 'Die drei goldenen Regeln', gruppe: 'Eröffnung', typ: 'zugwahl',
      intro: 'Am Anfang einer Partie gelten drei goldene Regeln. 1. Besetze die Mitte mit Bauern. 2. Bring Springer und Läufer schnell ins Spiel, jede Figur möglichst nur einmal ziehen. 3. Bring deinen König mit der Rochade in Sicherheit. Die Dame bleibt am Anfang zu Hause!',
      runden: [
        { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', gut: ['e2e4', 'd2d4', 'g1f3', 'b1c3'], text: 'Dein erster Zug als Weiß. Besetze die Mitte oder greif sie an!', erklaerung: 'Bauern in der Mitte und Springer, die zur Mitte zeigen: so beginnt man gut.' },
        { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', gut: ['g1f3', 'b1c3', 'f1c4', 'f1b5', 'd2d4'], text: 'Bring eine Figur ins Spiel, die die Mitte angreift.', erklaerung: 'Die Figur kommt ins Spiel und kümmert sich um die Mitte.', falsch: { d1h5: 'Die Dame nicht zu früh! Der Baron jagt sie mit seinen Figuren, und er gewinnt dabei Zeit.' } },
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', gut: ['f1c4', 'f1b5', 'b1c3', 'd2d4'], text: 'Entwickle die nächste Figur!', erklaerung: 'Noch eine Figur im Spiel. Bald kannst du rochieren.' },
        { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', gut: ['b1c3', 'd2d3'], text: 'Der Springer f6 greift deinen Bauern e4 an. Schütze ihn!', erklaerung: 'Der Bauer e4 ist beschützt. Sc3 bringt dabei sogar eine neue Figur ins Spiel.', falsch: { f3g5: 'Der Springer deckt von g5 aus zwar e4, aber er zieht schon zum zweiten Mal und greift an, bevor deine anderen Figuren draußen sind. Schütze e4 lieber mit d3 oder Sc3.', e1g1: 'Rochieren ist gut, aber jetzt schlägt der Springer auf e4. Schütze den Bauern zuerst.', d2d4: 'Dann schlägt der Springer auf e4. Schütze den Bauern lieber mit d3 oder Sc3.' } },
        { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5', gut: ['e1g1'], text: 'Springer und Läufer sind draußen. Was jetzt?', erklaerung: '0-0: Der König steht sicher, und der Turm kommt zur Mitte.', tipp: 'Regel 3: Bring deinen König in Sicherheit!' }
      ] },
    { id: 'k10-schaefer', titel: 'Schäfermatt abwehren', gruppe: 'Eröffnung', typ: 'zugwahl',
      intro: 'Das Schäfermatt: Weiß greift mit Dame und Läufer den Bauern f7 an, und Dxf7 ist matt. Viele Anfänger fallen darauf herein. Du nicht! In den meisten Aufgaben bist du Schwarz, das Brett ist dann umgedreht.',
      runden: [
        { fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2', gut: ['b8c6', 'd7d6'], text: 'Du bist Schwarz. Die weiße Dame greift deinen Bauern e5 an. Beschütze ihn!', erklaerung: 'Der Bauer ist beschützt. Am besten mit dem Springer: Der kommt dabei gleich ins Spiel.', falsch: { g7g6: 'Die Dame wird angegriffen, aber dann schlägt sie auf e5, mit Schach!' } },
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', gut: ['g7g6', 'd8e7', 'd8f6'], text: 'Weiß droht Dxf7 matt! Verteidige dich.', erklaerung: 'g6 jagt die Dame weg, De7 oder Df6 beschützen f7. Das Schäfermatt klappt nicht mehr.', falsch: { g8f6: 'Oh nein! Nach Sf6 kommt Dxf7 matt. Der Springer greift zwar die Dame an, aber er schützt f7 nicht.' } },
        { fen: 'rnbqk1nr/pppp1ppp/8/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3', gut: ['g8f6', 'd8f6', 'd8e7'], text: 'Wieder droht Dxf7 matt, diesmal von f3. Verteidige dich!', erklaerung: 'Sf6 stellt sich in den Weg der Dame und kommt dabei ins Spiel. Prima!',
          richtig: { g8f6: 'Sf6 stellt sich in den Weg der Dame und kommt dabei ins Spiel. Prima!', d8f6: 'Df6 stellt sich der weißen Dame in den Weg und beschützt f7. Das Schäfermatt klappt nicht mehr.', d8e7: 'De7 beschützt den Bauern f7. Schlägt die weiße Dame dort, schlägt deine Dame zurück.' } },
        { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', gut: ['h5f7'], text: 'Jetzt bist du Weiß. Der Baron hat nicht aufgepasst. Setz matt!', erklaerung: 'Dxf7 matt! Das ist das Schäfermatt. Merke es dir gut, damit es dir nie passiert.' }
      ] },
    { id: 'k2-zugschreiben', bonus: true, titel: 'Züge aufschreiben', gruppe: 'Für das Bauerndiplom', typ: 'zugschreiben', runden: 6, arten: ['zug', 'schlag'], partien: true,
      intro: 'Jetzt andersherum: Du siehst einen Zug. Wie schreibt man ihn auf? Bei Bauern, die schlagen, schreibt man die Linie vorne dran: exd5.' },
    { id: 'k4-rochade2', bonus: true, titel: 'Rochade: Sonderfälle', gruppe: 'Für das Bauerndiplom', typ: 'special',
      intro: 'Noch mehr Rochade-Fälle für Profis: Darf Weiß rochieren, wenn der Turm schon gezogen hat? Und was ist, wenn nur das Feld neben dem Turm angegriffen wird?',
      runden: [
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: true, text: 'Darf Weiß jetzt kurz rochieren?', erklaerung: 'Ja: Zwischen König und Turm ist frei, und kein Feld auf dem Weg wird angegriffen.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w Qkq - 0 1', frage: true, antwort: false, zeige: [['h1', 'hint']], text: 'Der markierte Turm war schon einmal ein Feld nach vorn gezogen und ist zurückgegangen. Darf Weiß kurz rochieren?', erklaerung: 'Nein: Mit diesem Turm geht die Rochade nicht mehr. Mit dem anderen Turm (lang) ginge es noch.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', frage: true, antwort: true, pfeile: [['b6', 'b1', 'bad']], text: 'Der schwarze Turm greift das Feld neben deinem Turm an (roter Pfeil). Darf Weiß lang rochieren?', erklaerung: 'Ja! Nur der König darf nicht über ein angegriffenes Feld ziehen, und sein Weg führt nicht über dieses Feld. Der Turm darf darüber ziehen, auch wenn es angegriffen ist.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', ziel: 'e1c1', text: 'Dann mach jetzt die lange Rochade!' }
      ] },
    { id: 'k4-notation', bonus: true, titel: 'Züge lesen: + und 0-0', gruppe: 'Für das Bauerndiplom', typ: 'zuglesen', runden: 8, arten: ['schach', 'rochade', 'ep', 'umwandlung'],
      intro: 'Neue Zeichen: + heißt Schach, # heißt matt. 0-0 ist die kurze Rochade, 0-0-0 die lange. e.p. heißt en passant. Bei der Umwandlung steht die neue Figur hinten dran: e8=D.' },
    { id: 'k4-notation2', bonus: true, titel: 'Züge aufschreiben: + und 0-0', gruppe: 'Für das Bauerndiplom', typ: 'zugschreiben', runden: 8, arten: ['schach', 'rochade', 'ep', 'umwandlung'],
      intro: 'Du siehst einen Zug. Wie schreibt man ihn richtig auf, mit allen Zeichen?' },
    { id: 'k1-aufbau', bonus: true, titel: 'Stellung aufbauen', gruppe: 'Für das Bauerndiplom', typ: 'aufbau', runden: 4, bauernAb: 2,
      intro: 'So steht eine Stellung im Schachbuch: erst der Buchstabe der Figur, dann ihr Feld. Bau sie auf! Tippe unten auf eine Figur, dann auf das Feld. Schau genau, ob die Figur unter „Weiß“ oder unter „Schwarz“ steht.' },
    { id: 'k5-umwandlung', bonus: true, titel: 'Nicht immer die Dame!', gruppe: 'Für das Bauerndiplom', typ: 'special',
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
    { id: 'k10-diplom', bonus: true, titel: 'Probe-Bauerndiplom', gruppe: 'Für das Bauerndiplom', typ: 'diplom',
      intro: 'Die Generalprobe für das echte Bauerndiplom des Schachbundes: acht Aufgaben wie in der Prüfung. Felder zählen, Königszüge, en passant, Rochade, Auswege aus dem Schach, Umwandlung, Matt in 2 und Matt in 1. Jede Aufgabe hat nur einen Versuch. Nimm dir Zeit!' },
    { id: 'kl-boss', titel: 'Bereit fürs Turnier?', gruppe: 'Prüfung', typ: 'diplom', boss: true, aufgaben: ['feldname', 'rochade', 'ep', 'feldname'],
      fertigText: ['Du bist bereit fürs Turnier!', 'Übe noch einmal Felder, Rochade und en passant, dann klappt es.'],
      intro: 'Vier kurze Aufgaben, bevor das Turnier beginnt: zweimal ein Feld finden, einmal Rochade, einmal en passant. Jede Aufgabe hat nur einen Versuch. Mit 3 richtigen bist du bereit.' }
  ]
};
