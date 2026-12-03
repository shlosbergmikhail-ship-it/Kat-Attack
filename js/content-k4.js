// ===== Kapitel 4: Schach (Rohbau) =====
// Ziel angreifen → König nie auf angegriffene Felder → Schach erkennen → jedes Schach → sicheres Schach → drei Abwehrwege einzeln, dann gemischt → Blitz.
// Rochade und en passant als Pflicht am Ende (seit 1.12.2026), dazu Notation mit +, #, 0-0, e.p. und Umwandlung.
// Entscheidungen: Unsicheres Schach kostet keinen Versuch (nur Hinweis). En passant gibt es erst ab hier.
window.KAPITEL4 = {
  id: 'k4', titel: 'Kapitel 4', name: 'Der Königshof', untertitel: 'Schach',
  stationen: [
    { id: 'k4-ziel', titel: 'Ziel angreifen', gruppe: 'Angreifen', typ: 'attack', figuren: ['r', 'b', 'q', 'n', 'r', 'q'], help: 2,
      intro: 'Zieh nicht auf die Zielscheibe! Stell deine Figur so hin, dass sie die Zielscheibe angreift.' },
    { id: 'k4-koenig', titel: 'Der König in Sicherheit', gruppe: 'Der König', typ: 'kingwalk', runden: 5,
      intro: 'Der König darf nie auf ein Feld, das angegriffen wird. Bring ihn zum Fisch. Rote Punkte zeigen die gefährlichen Felder.' },
    { id: 'k4-abstand', titel: 'Könige auf Abstand', gruppe: 'Die Könige treffen sich nie', typ: 'collect', figur: 'k', keinWachenHinweis: true,
      intro: 'Zwischen zwei Königen bleibt immer ein Feld frei, sonst gibt’s Fauchkrach! Sie stehen nie direkt nebeneinander, auch nicht schräg, denn sonst würden sie sich gegenseitig angreifen. Sammle die Fische und halte immer ein Feld Abstand zum schwarzen König. Rote Punkte zeigen die verbotenen Felder.',
      auftrag: 'Sammle alle Fische. Nie direkt neben den schwarzen König!',
      runden: [
        { help: 1, gen: { fish: 2, wachen: ['k'], min: 3, max: 5 } },
        { help: 1, gen: { fish: 3, wachen: ['k'], min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 1, wachen: ['k'], min: 4, max: 7 } }
      ] },
    { id: 'k4-duell', titel: 'Königsduell', gruppe: 'Die Könige treffen sich nie', typ: 'kingduel', runden: 4, help: 1,
      stufen: [[3, 4, 1], [3, 5, 1], [4, 6, 2], [5, 7, 2]],
      intro: 'Königsduell! Bring deinen König auf die letzte Reihe (golden markiert). Der schwarze König stellt sich dir in den Weg. Und denk dran: Die Könige treffen sich nie. Lauf an ihm vorbei!' },
    { id: 'k4-duell2', titel: 'Nutze den Fehler!', gruppe: 'Die Könige treffen sich nie', typ: 'kingduel', runden: 3, fehler: 3,
      stufen: [[4, 6, 1], [5, 7, 2], [5, 7, 2]],
      intro: 'Diesmal macht der schwarze König ab und zu einen Fehler. Merkst du es? Dann nutz ihn sofort aus und lauf an ihm vorbei!' },
    { id: 'k4-erkennen', titel: 'Schach oder nicht?', gruppe: 'Schach', typ: 'checkquiz', runden: 8,
      intro: 'Wird der König angegriffen, steht er im Schach. Steht der schwarze König im Schach?' },
    { id: 'k4-geben0', titel: 'Gib Schach!', gruppe: 'Schach', typ: 'givecheck', jedesSchach: true, aufgaben: ['R', 'B', 'Q', 'N', 'R'],
      intro: 'Greif den schwarzen König an! Jedes Schach zählt.' },
    { id: 'k4-geben1', titel: 'Sicheres Schach', gruppe: 'Schach', typ: 'givecheck', aufgaben: ['R', 'B', 'Q', 'N', 'R', 'Q'],
      intro: 'Jetzt ein sicheres Schach: so, dass Schwarz deine Figur nicht schlagen kann.' },
    { id: 'k4-geben2', titel: 'Schach mit zwei Figuren', gruppe: 'Schach', typ: 'givecheck', aufgaben: ['RB', 'QN', 'RN', 'BN', 'RB', 'QN'],
      intro: 'Jetzt hast du zwei Figuren. Welche kann sicher Schach geben?' },
    { id: 'k4-blitz1', bonus: true, titel: 'Blitz: Schach geben', gruppe: 'Schach', typ: 'givecheck', blitz: 60, sterne: [4, 7, 10], aufgaben: ['R', 'B', 'Q', 'N', 'RB', 'QN', 'RN'],
      intro: 'Wie oft schaffst du ein sicheres Schach in 60 Sekunden? Du hast 9 Leben wie eine Katze: Jeder Fehler kostet eins.' },
    { id: 'k4-flieht', titel: 'Der König flieht', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'weg', aufgaben: [['R', 'R'], ['B', 'QB'], ['RN', 'R'], ['Q', 'RB']],
      intro: 'Dein König steht im Schach! Erster Rettungsweg: Zieh ihn auf ein sicheres Feld.' },
    { id: 'k4-schlagen', titel: 'Angreifer schlagen', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'schlagen', aufgaben: [['R', 'R'], ['RN', 'R'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Zweiter Rettungsweg: Schlag die Figur, die Schach gibt.' },
    { id: 'k4-dazwischen', titel: 'Dazwischenstellen', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'dazwischen', aufgaben: [['R', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Dritter Rettungsweg: Stell eine eigene Figur zwischen den Angreifer und deinen König.' },
    { id: 'k4-raus1', titel: 'Alle drei Wege gemischt', gruppe: 'Aus dem Schach', typ: 'escape', aufgaben: [['R', 'R'], ['RN', 'R'], ['B', 'QB'], ['R', 'RN'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Jetzt gemischt: wegziehen, Angreifer schlagen oder dazwischenstellen. Welcher Weg geht hier?' },
    { id: 'k4-raus2', titel: 'Finde alle Wege', gruppe: 'Aus dem Schach', typ: 'escape', alle: true, aufgaben: [['RN', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Finde ALLE Züge, die deinen König retten.' },
    { id: 'k4-blitz2', bonus: true, titel: 'Blitz: Raus aus dem Schach', gruppe: 'Aus dem Schach', typ: 'escape', blitz: 60, sterne: [5, 8, 12], aufgaben: [['R', 'R'], ['RN', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Wie oft rettest du deinen König in 60 Sekunden? Du hast 9 Leben wie eine Katze: Jeder Fehler kostet eins.' },
    { id: 'k4-rochade', titel: 'Die Rochade', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Bei der Rochade ziehen König und Turm zusammen: Der König geht zwei Felder zum Turm, der Turm springt über ihn drüber. Das geht nur, wenn König und Turm noch nie gezogen haben.',
      runden: [
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1g1', text: 'Mach die kurze Rochade: Tippe auf den König und dann zwei Felder nach rechts.' },
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', ziel: 'e1c1', text: 'Jetzt die lange Rochade: König zwei Felder nach links.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/2N2N2/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: true, text: 'Darf Weiß jetzt kurz rochieren?', erklaerung: 'Ja: Zwischen König und Turm ist frei, und kein Feld auf dem Weg wird angegriffen.' },
        { fen: 'r3k2r/ppp2ppp/2n2n2/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1', frage: true, antwort: false, text: 'Der Läufer auf b4 gibt Schach. Darf Weiß kurz rochieren?', erklaerung: 'Nein: Wer im Schach steht, darf nicht rochieren.' },
        { fen: 'r3k2r/ppp2ppp/2n5/2b5/8/8/PPPP2PP/R3K2R w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', erklaerung: 'Nein: Der Läufer auf c5 greift g1 an. Der König darf nicht über oder auf ein angegriffenes Feld ziehen.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K1NR w KQkq - 0 1', frage: true, antwort: false, text: 'Darf Weiß kurz rochieren?', erklaerung: 'Nein: Der Springer auf g1 steht im Weg.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w kq - 0 1', frage: true, antwort: false, text: 'Der weiße König war vorhin schon einmal auf f1 und ist zurückgegangen. Darf Weiß jetzt kurz rochieren?', erklaerung: 'Nein: Hat der König schon einmal gezogen, ist die Rochade für die ganze Partie vorbei, auch wenn er zurückkommt.' },
        { fen: 'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w Qkq - 0 1', frage: true, antwort: false, text: 'Der Turm auf h1 war schon einmal auf h2 und ist zurückgegangen. Darf Weiß kurz rochieren?', erklaerung: 'Nein: Mit diesem Turm geht die Rochade nicht mehr. Mit dem anderen Turm (lang) ginge es noch.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', frage: true, antwort: true, text: 'Der schwarze Turm greift b1 an. Darf Weiß lang rochieren?', erklaerung: 'Ja! Nur der König darf nicht über ein angegriffenes Feld ziehen, und er geht nur über d1 nach c1. Der Turm darf über b1 ziehen, auch wenn es angegriffen ist.' },
        { fen: 'r3k3/p1p2ppp/1r6/8/8/8/P1P2PPP/R3K2R w KQ - 0 1', ziel: 'e1c1', text: 'Dann mach jetzt die lange Rochade!' }
      ] },
    { id: 'k4-ep', titel: 'En passant', gruppe: 'Sonderregeln', typ: 'special',
      intro: 'Zieht ein Bauer zwei Felder und landet direkt neben deinem Bauern, darfst du ihn sofort schräg schlagen, als wäre er nur ein Feld gegangen. Das heißt „en passant“ (im Vorbeigehen).',
      runden: [
        { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd7d5', ziel: 'e5d6', text: 'Schwarz zieht d7–d5. Schlag den Bauern en passant!' },
        { fen: '4k3/5p2/8/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'f7f5', ziel: 'e5f6', text: 'Schwarz zieht zwei Felder. Schlag en passant!' },
        { fen: '4k3/1p6/8/P7/8/8/8/4K3 b - - 0 1', vorzug: 'b7b5', ziel: 'a5b6', text: 'Und hier?' },
        { fen: '4k3/8/3p4/4P3/8/8/8/4K3 b - - 0 1', vorzug: 'd6d5', frage: true, antwort: false, text: 'Schwarz zieht d6–d5, nur ein Feld. Darfst du en passant schlagen?', erklaerung: 'Nein: En passant geht nur, wenn der Bauer zwei Felder gezogen ist.' },
        { fen: '4k3/2p5/8/3P4/8/8/8/4K3 b - - 0 1', vorzug: 'c7c5', ziel: 'd5c6', text: 'Noch einmal!' },
        { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1', frage: true, antwort: false, text: 'Schwarz hat d7–d5 schon vor einem Zug gespielt. Weiß hat danach den König gezogen, Schwarz auch. Darf Weiß jetzt noch en passant schlagen?', erklaerung: 'Nein: En passant geht nur sofort, im Zug direkt danach. Wer wartet, verpasst die Chance.' }
      ] },
    { id: 'k4-notation', titel: 'Züge lesen: + und 0-0', gruppe: 'Notation', typ: 'zuglesen', runden: 8, arten: ['schach', 'rochade', 'ep', 'umwandlung'],
      intro: 'Neue Zeichen: + heißt Schach, # heißt matt (das lernst du im nächsten Kapitel). 0-0 ist die kurze Rochade, 0-0-0 die lange. e.p. heißt en passant. Bei der Umwandlung steht die neue Figur hinten dran: e8=D.' },
    { id: 'k4-notation2', titel: 'Züge aufschreiben: + und 0-0', gruppe: 'Notation', typ: 'zugschreiben', runden: 8, arten: ['schach', 'rochade', 'ep', 'umwandlung'],
      intro: 'Du siehst einen Zug. Wie schreibt man ihn richtig auf, mit allen Zeichen?' },
    { id: 'k4-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss4', boss: true,
      intro: 'Sechs Aufgaben ohne Tipps: dreimal sicheres Schach geben, dreimal den König retten. Der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
