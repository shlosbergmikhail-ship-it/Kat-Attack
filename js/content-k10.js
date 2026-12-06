// ===== Kapitel 10: Das Große Katzenturnier – die ganze Partie =====
window.KAPITEL10 = {
  id: 'k10', titel: 'Kapitel 10', name: 'Das Große Katzenturnier', untertitel: 'Die ganze Partie',
  stationen: [
    { id: 'k10-regeln', titel: 'Die drei goldenen Regeln', gruppe: 'Eröffnung', typ: 'zugwahl',
      intro: 'Am Anfang einer Partie gelten drei goldene Regeln. 1. Besetze die Mitte mit Bauern. 2. Bring Springer und Läufer schnell ins Spiel, jede Figur möglichst nur einmal ziehen. 3. Bring deinen König mit der Rochade in Sicherheit. Die Dame bleibt am Anfang zu Hause!',
      runden: [
        { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', gut: ['e2e4', 'd2d4', 'g1f3', 'b1c3'], text: 'Dein erster Zug als Weiß. Besetze die Mitte oder greif sie an!', erklaerung: 'Bauern in der Mitte und Springer, die zur Mitte zeigen: so beginnt man gut.' },
        { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', gut: ['g1f3', 'b1c3', 'f1c4', 'f1b5', 'd2d4'], text: 'Bring eine Figur ins Spiel, die die Mitte angreift.', erklaerung: 'Die Figur kommt ins Spiel und kümmert sich um die Mitte.', falsch: { d1h5: 'Die Dame nicht zu früh! Der Baron jagt sie mit seinen Figuren, und er gewinnt dabei Zeit.' } },
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', gut: ['f1c4', 'f1b5', 'b1c3', 'd2d4'], text: 'Entwickle die nächste Figur!', erklaerung: 'Noch eine Figur im Spiel. Bald kannst du rochieren.' },
        { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', gut: ['b1c3', 'd2d3'], text: 'Der Springer f6 greift deinen Bauern e4 an. Schütze ihn!', erklaerung: 'Der Bauer e4 ist beschützt. Sc3 bringt dabei sogar eine neue Figur ins Spiel.', falsch: { f3g5: 'Das geht, aber du ziehst denselben Springer zweimal, und e4 bleibt ungeschützt.', e1g1: 'Rochieren ist gut, aber jetzt schlägt der Springer auf e4. Schütze den Bauern zuerst.', d2d4: 'Dann schlägt der Springer auf e4. Schütze den Bauern lieber mit d3 oder Sc3.' } },
        { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5', gut: ['e1g1'], text: 'Springer und Läufer sind draußen. Was jetzt?', erklaerung: '0-0: Der König steht sicher, und der Turm kommt zur Mitte.', tipp: 'Regel 3: Bring deinen König in Sicherheit!' }
      ] },
    { id: 'k10-schaefer', titel: 'Schäfermatt abwehren', gruppe: 'Eröffnung', typ: 'zugwahl',
      intro: 'Das Schäfermatt: Weiß greift mit Dame und Läufer den Bauern f7 an, und Dxf7 ist matt. Viele Anfänger fallen darauf herein. Du nicht! In den meisten Aufgaben bist du Schwarz, das Brett ist dann umgedreht.',
      runden: [
        { fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2', gut: ['b8c6', 'd7d6'], text: 'Du bist Schwarz. Die weiße Dame greift deinen Bauern e5 an. Beschütze ihn!', erklaerung: 'Der Bauer ist beschützt. Am besten mit dem Springer: Der kommt dabei gleich ins Spiel.', falsch: { g7g6: 'Die Dame wird angegriffen, aber dann schlägt sie auf e5, mit Schach!' } },
        { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', gut: ['g7g6', 'd8e7', 'd8f6'], text: 'Weiß droht Dxf7 matt! Verteidige dich.', erklaerung: 'g6 jagt die Dame weg, De7 oder Df6 beschützen f7. Das Schäfermatt klappt nicht mehr.', falsch: { g8f6: 'Oh nein! Nach Sf6 kommt Dxf7 matt. Der Springer greift zwar die Dame an, aber er schützt f7 nicht.' } },
        { fen: 'rnbqk1nr/pppp1ppp/8/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3', gut: ['g8f6', 'd8f6', 'd8e7'], text: 'Wieder droht Dxf7 matt, diesmal von f3. Verteidige dich!', erklaerung: 'Sf6 stellt sich in den Weg der Dame und kommt dabei ins Spiel. Prima!' },
        { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', gut: ['h5f7'], text: 'Jetzt bist du Weiß. Der Baron hat nicht aufgepasst. Setz matt!', erklaerung: 'Dxf7 matt! Das ist das Schäfermatt. Merke es dir gut, damit es dir nie passiert.' }
      ] },
    { id: 'k10-damen-1', titel: 'Damenmatt 1: Einkasten', gruppe: 'Endspiel: Damenmatt', typ: 'mattlehrgang', phase: 'Q1',
      intro: 'König und Dame gegen König: Das musst du im Turnier sicher können. Wir lernen es in drei Phasen. Phase 1: Die Dame kastet den König ein und drängt ihn an den Rand. Mira zeigt dir zuerst, wie es geht.' },
    { id: 'k10-damen-2', titel: 'Damenmatt 2: Vorsicht, Patt!', gruppe: 'Endspiel: Damenmatt', typ: 'mattlehrgang', phase: 'Q2',
      intro: 'Phase 2: Der König steht am Rand. Die Dame macht den Kasten kleiner, bis er nur noch zwei Felder hat. Dann Stopp, denn noch enger wäre Patt.' },
    { id: 'k10-damen-3', titel: 'Damenmatt 3: Der König hilft', gruppe: 'Endspiel: Damenmatt', typ: 'mattlehrgang', phase: 'Q3',
      intro: 'Phase 3: Die Dame hält den König fest. Dein König kommt dazu und hilft beim Matt, zum Beispiel beim Todeskuss.' },
    { id: 'k10-damenmatt', titel: 'Damenmatt allein', gruppe: 'Endspiel: Damenmatt', typ: 'mattlehrgang', phase: 'Q', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: einkasten, an den Rand drängen, König holen, matt. Erst mit goldenem Kasten, dann ganz ohne Hilfe.' },
    { id: 'k10-turm-1', titel: 'Turmmatt 1: Die Wand', gruppe: 'Endspiel: Turmmatt', typ: 'mattlehrgang', phase: 'R1',
      intro: 'König und Turm gegen König, ebenfalls in drei Phasen. Phase 1: Der Turm baut eine Wand und kastet den König ein. Mira zeigt dir zuerst, wie es geht.' },
    { id: 'k10-turm-2', titel: 'Turmmatt 2: Opposition und Wartezug', gruppe: 'Endspiel: Turmmatt', typ: 'mattlehrgang', phase: 'R2',
      intro: 'Phase 2: Allein schafft der Turm es nicht. Dein König kommt dazu. Stehen sich die Könige gegenüber, gibt der Turm Schach. Passt es nicht, hilft ein Wartezug.' },
    { id: 'k10-turm-3', titel: 'Turmmatt 3: Matt am Rand', gruppe: 'Endspiel: Turmmatt', typ: 'mattlehrgang', phase: 'R3',
      intro: 'Phase 3: Der König steht am Rand. Jetzt setzt du ihn matt, notfalls mit einem Wartezug. Vorsicht vor Patt!' },
    { id: 'k10-turmmatt', titel: 'Turmmatt allein', gruppe: 'Endspiel: Turmmatt', typ: 'mattlehrgang', phase: 'R', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: Wand bauen, König holen, Opposition, Schach, matt. Erst mit goldenem Kasten, dann ganz ohne Hilfe.' },
    { id: 'k10-quadrat', bonus: true, titel: 'Bauer zur Dame?', gruppe: 'Endspiel', typ: 'quadrat', runden: 6,
      intro: 'Ein Bauer läuft allein zur Dame, der schwarze König jagt ihn. Schafft er es? Die Quadratregel hilft: Zeichne vom Bauern bis zur letzten Reihe ein Quadrat. Steht der schwarze König darin oder kommt er mit seinem Zug hinein, fängt er den Bauern.',
      auftrag: 'Weiß ist am Zug. Schafft es der Bauer zur Dame?' },
    { id: 'k10-partie', titel: 'Die ganze Partie', gruppe: 'Turnier', typ: 'partie', level: 1, zufall: 0.3, aufgabe: 10,
      intro: 'Jetzt gilt es: eine ganze Partie gegen den Baron, von der Grundstellung an. Denk an die goldenen Regeln, schau vor jedem Zug, was der Baron angreift, und nutze deine Tricks: Gabel, Spieß, Fesselung! Liegst du 10 Fische vorn, gibt der Baron auf.',
      auftrag: 'Du bist Weiß. Viel Glück!' },
    { id: 'k10-boss', titel: 'Das Finale', gruppe: 'Turnier', typ: 'taktik', boss: true, pools: ['gabel.n', 'gabel.q', 'spiess.b', 'fesselung.b', 'abzug', 'matt1', 'matt2'], anzahl: 6,
      nachtraining: { gabel: ['k7-mix'], spiess: ['k8-spiess'], fesselung: ['k8-fessel'], abzug: ['k8-abzug'], matt1: ['k5-motive'], matt2: ['k8-matt2'] }, bossText: 'Du hast das Große Katzenturnier gewonnen!',
      intro: 'Das Finale gegen den Baron! Sechs Aufgaben aus allem, was du gelernt hast. Gesucht ist jeweils der erste Zug, der erste Versuch zählt. Mit 5 richtigen gewinnst du das Turnier.' },
    { id: 'k10-diplom', bonus: true, titel: 'Probe-Bauerndiplom', gruppe: 'Bauerndiplom', typ: 'diplom',
      intro: 'Die Generalprobe für das echte Bauerndiplom des Schachbundes: acht Aufgaben wie in der Prüfung. Felder zählen, Königszüge, en passant, Rochade, Auswege aus dem Schach, Umwandlung, Matt in 2 und Matt in 1. Jede Aufgabe hat nur einen Versuch. Nimm dir Zeit!' }
  ]
};
