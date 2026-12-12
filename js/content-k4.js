// ===== Kapitel 4: Schach (Rohbau) =====
// Ziel angreifen → König nie auf angegriffene Felder → Schach erkennen → jedes Schach → sicheres Schach → drei Abwehrwege einzeln, dann gemischt → Blitz.
// Lehrkraft 12.12.: gekürzt auf ein Thema (Schach). Königsduell, „Nutze den Fehler!“, „Schach mit zwei Figuren“, „Finde alle Wege“ im Parkplatz;
// Rochade und en passant am Anfang von Kapitel 6 (Kapitel 5 bleibt ganz beim Matt). Blitz-Runden sind Übungen: freiwillig für Starke (3 Sterne in der ersten Station der Gruppe).
// Entscheidungen: Unsicheres Schach kostet keinen Versuch (nur Hinweis). En passant gibt es erst ab hier.
window.KAPITEL4 = {
  id: 'k4', ueberspringen: true, titel: 'Kapitel 4', name: 'Der Königshof', untertitel: 'Schach',
  stationen: [
    { id: 'k4-ziel', titel: 'Ziel angreifen', gruppe: 'Angreifen', typ: 'attack', vorfuehrung: true, figuren: ['r', 'b', 'q', 'n', 'r', 'q'], help: 2,
      intro: 'Zieh nicht auf die Zielscheibe! Stell deine Figur so hin, dass sie die Zielscheibe angreift.' },
    { id: 'k4-koenig', titel: 'Der König in Sicherheit', gruppe: 'Der König', typ: 'kingwalk', runden: 5,
      intro: 'Der König darf nie auf ein Feld, das angegriffen wird. Bring ihn zum Fisch. Rote Punkte zeigen die gefährlichen Felder.' },
    { id: 'k4-abstand', titel: 'Könige auf Abstand', gruppe: 'Der König', typ: 'collect', figur: 'k', keinWachenHinweis: true,
      intro: 'Zwischen zwei Königen bleibt immer ein Feld frei, sonst gibt’s Fauchkrach! Sie stehen nie direkt nebeneinander, auch nicht schräg, denn sonst würden sie sich gegenseitig angreifen. Sammle die Fische und halte immer ein Feld Abstand zum schwarzen König. Rote Punkte zeigen die verbotenen Felder.',
      auftrag: 'Sammle alle Fische. Nie direkt neben den schwarzen König!',
      runden: [
        { help: 1, gen: { fish: 2, wachen: ['k'], min: 3, max: 5 } },
        { help: 1, gen: { fish: 3, wachen: ['k'], min: 4, max: 6 } },
        { help: 2, gen: { fish: 3, walls: 1, wachen: ['k'], min: 4, max: 7 } }
      ] },
    { id: 'k4-erkennen', titel: 'Schach oder nicht?', gruppe: 'Schach', typ: 'checkquiz', runden: 8,
      intro: 'Wird der König angegriffen, steht er im Schach. Steht der schwarze König im Schach?' },
    { id: 'k4-geben0', titel: 'Gib Schach!', gruppe: 'Schach', typ: 'givecheck', jedesSchach: true, aufgaben: ['R', 'B', 'Q', 'N', 'R'],
      intro: 'Greif den schwarzen König an! Jedes Schach zählt.' },
    { id: 'k4-geben1', titel: 'Sicheres Schach', gruppe: 'Schach', typ: 'givecheck', aufgaben: ['R', 'B', 'Q', 'N', 'R', 'Q'],
      intro: 'Jetzt ein sicheres Schach: so, dass Schwarz deine Figur nicht schlagen kann.' },
    { id: 'k4-blitz1', uebung: true, titel: 'Blitz: Schach geben', gruppe: 'Schach', typ: 'givecheck', blitz: 60, sterne: [4, 7, 10], aufgaben: ['R', 'B', 'Q', 'N', 'RB', 'QN', 'RN'],
      intro: 'Wie oft schaffst du ein sicheres Schach in 60 Sekunden? Du hast 9 Leben wie eine Katze: Jeder Fehler kostet eins.' },
    { id: 'k4-flieht', titel: 'Der König flieht', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'weg', aufgaben: [['R', 'R'], ['B', 'QB'], ['RN', 'R'], ['Q', 'RB']],
      intro: 'Dein König steht im Schach! Erster Rettungsweg 🏃: Zieh ihn auf ein sicheres Feld.' },
    { id: 'k4-schlagen', titel: 'Angreifer schlagen', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'schlagen', aufgaben: [['R', 'R'], ['RN', 'R'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Zweiter Rettungsweg ⚔️: Schlag die Figur, die Schach gibt.' },
    { id: 'k4-dazwischen', titel: 'Dazwischenstellen', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'dazwischen', aufgaben: [['R', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Dritter Rettungsweg 🛡️: Stell eine eigene Figur zwischen den Angreifer und deinen König. Gegen einen Springer geht das nicht: Er springt über alles drüber.' },
    { id: 'k4-raus1', titel: 'Alle drei Wege gemischt', gruppe: 'Aus dem Schach', typ: 'escape', aufgaben: [['R', 'R'], ['RN', 'R'], ['B', 'QB'], ['R', 'RN'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Jetzt gemischt: 🏃 wegziehen, ⚔️ Angreifer schlagen oder 🛡️ dazwischenstellen. Welcher Weg geht hier?' },
    { id: 'k4-blitz2', uebung: true, titel: 'Blitz: Raus aus dem Schach', gruppe: 'Aus dem Schach', typ: 'escape', blitz: 60, sterne: [5, 8, 12], aufgaben: [['R', 'R'], ['RN', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Wie oft rettest du deinen König in 60 Sekunden? Du hast 9 Leben wie eine Katze: Jeder Fehler kostet eins.' },
    { id: 'k4-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss4', boss: true,
      intro: 'Sechs Aufgaben ohne Tipps: dreimal sicheres Schach geben, dreimal den König retten. Der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
