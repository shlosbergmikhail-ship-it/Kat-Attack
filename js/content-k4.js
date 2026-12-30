// ===== Kapitel 4: Schach (Rohbau) =====
// Ziel angreifen → König nie auf angegriffene Felder → Schach erkennen → jedes Schach → sicheres Schach → drei Abwehrwege einzeln, dann gemischt → Blitz.
// Lehrkraft 12.12.: gekürzt auf ein Thema (Schach). Königsduell, „Nutze den Fehler!“, „Schach mit zwei Figuren“, „Finde alle Wege“ im Parkplatz;
// Rochade und en passant am Anfang von Kapitel 6 (Kapitel 5 bleibt ganz beim Matt). Blitz-Runden sind Übungen: freiwillig für Starke (3 Sterne in der ersten Station der Gruppe).
// Entscheidungen: Unsicheres Schach kostet keinen Versuch (nur Hinweis). En passant gibt es erst ab hier.
window.KAPITEL4 = {
  id: 'k4', ueberspringen: true, titel: 'Kapitel 4', name: 'Der Königshof', untertitel: 'Schach',
  stationen: [
    { id: 'k4-ziel', titel: 'Ziel angreifen', demoTitel: 'Angreifen', demo: 'angreifen', gruppe: 'Angreifen', typ: 'attack', figuren: ['r', 'b', 'q', 'n', 'r', 'q'], help: 2,
      intro: 'Zieh nicht auf die Zielscheibe! Nimm sie aus der Ferne ins Visier: Stell deine Figur so hin, dass sie die Zielscheibe treffen könnte.' },
    { id: 'k4-koenig', titel: 'Der König in Sicherheit', gruppe: 'Der König', typ: 'kingwalk', runden: 5,
      kurz: 'Bring deinen König auf seinen Thron! Meide die bunten Punkte, dort greift jemand an.',
      intro: 'Der König darf nie auf ein Feld, das angegriffen wird. Bring ihn auf seinen Thron. Bunte Punkte zeigen die gefährlichen Felder, und die Farbe verrät, wer dort angreift: lila die Dame, blau der Turm, orange der Läufer, grün der Springer. Zwei Farben in einem Punkt heißt: Zwei Figuren greifen dieses Feld an.' },
    // Lehrkraft 12.12.: statt „Könige auf Abstand“ ein Duell. Beide Könige sammeln, wer mehr Fische hat, gewinnt.
    { id: 'k4-fischduell', titel: 'Fischduell der Könige', gruppe: 'Der König', typ: 'fischduell', runden: 3,
      kurz: 'Sammle mehr Fische als der schwarze König! Auf die roten Punkte darfst du nicht.',
      intro: 'Fischduell! Beide Könige sammeln Fische, ihr zieht abwechselnd. Aber Vorsicht: Die Könige stehen nie nebeneinander, auch nicht schräg, sonst gibt’s Fauchkrach! Wer am Ende mehr Fische hat, gewinnt. Rote Punkte zeigen die verbotenen Felder.' },
    { id: 'k4-geben0', titel: 'Gib Schach!', gruppe: 'Schach', typ: 'givecheck', jedesSchach: true, aufgaben: ['R', 'B', 'Q', 'N', 'R'],
      intro: 'Jetzt nimmst du den König ins Visier! Greifst du ihn an, heißt das Schach. Jedes Schach zählt.' },
    // Lehrkraft 12.12.: erst Schach geben, dann „Schach oder nicht?“ als Sicherung (mit sichtbarem Zug)
    { id: 'k4-erkennen', titel: 'Schach oder nicht?', gruppe: 'Schach', typ: 'checkquiz', runden: 8,
      intro: 'Jetzt prüfst du: Eine weiße Figur zieht. Greift sie den König an? Dann steht er im Schach. Schau genau hin!', mitZug: true },
    { id: 'k4-geben1', bonus: true, titel: 'Sicheres Schach', gruppe: 'Schach', typ: 'givecheck', vorfuehrung: true, aufgaben: ['R', 'B', 'Q', 'N', 'R', 'Q'],
      intro: 'Jetzt ein sicheres Schach: so, dass Schwarz deine Figur nicht schlagen kann.' },
    { id: 'k4-blitz1', uebung: true, bonus: true, titel: 'Blitz: Schach geben', gruppe: 'Schach', typ: 'givecheck', blitz: 60, sterne: [4, 7, 10], aufgaben: ['R', 'B', 'Q', 'N', 'RB', 'QN', 'RN'],
      intro: 'Wie oft schaffst du ein sicheres Schach in 60 Sekunden? Du hast 9 Leben wie eine Katze: Jeder Fehler kostet eins.' },
    // Johannes 27.12.: freies Bonusspiel, zählt nicht für Gold
    { id: 'k4-jagd', bonus: true, ohneGold: true, titel: 'Königsjagd', gruppe: 'Schach', typ: 'koenigsjagd',
      intro: 'Jag den schwarzen König! Gib bei jedem Zug ein sicheres Schach. Er läuft jedes Mal weg. Drei Pfoten hast du.' },
    { id: 'k4-flieht', titel: 'Der König flieht', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'weg', aufgaben: [['R', 'R'], ['B', 'QB'], ['RN', 'R'], ['Q', 'RB']],
      kurz: 'Schach! Lauf weg: Zieh deinen König auf ein sicheres Feld.',
      intro: 'Dein König steht im Schach! Erster Rettungsweg: Lauf weg! Rette dein Fell! Wie eine Katze, wenn der Hund bellt. Zieh den König auf ein sicheres Feld.' },
    { id: 'k4-schlagen', titel: 'Angreifer schlagen', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'schlagen', aufgaben: [['R', 'R'], ['RN', 'R'], ['RB', 'RN'], ['Q', 'RB']],
      kurz: 'Schach! Rette deinen König: Schlag den Angreifer.',
      intro: 'Zweiter Rettungsweg: Der König kann sich auch wehren! Schau, ob du dich selbst wehren kannst oder ob dir eine Figur hilft: Schlag den Angreifer.' },
    { id: 'k4-dazwischen', titel: 'Dazwischenstellen', gruppe: 'Aus dem Schach', typ: 'escape', weg: 'dazwischen', aufgaben: [['R', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      kurz: 'Schach! Stell eine Figur zwischen den Angreifer und deinen König.',
      intro: 'Dritter Rettungsweg: Stell eine eigene Figur zwischen den Angreifer und deinen König. Gegen einen Springer geht das nicht: Er springt über alles drüber.' },
    { id: 'k4-raus1', titel: 'Alle drei Wege gemischt', gruppe: 'Aus dem Schach', typ: 'escape', aufgaben: [['R', 'R'], ['RN', 'R'], ['B', 'QB'], ['R', 'RN'], ['RB', 'RN'], ['Q', 'RB']],
      kurz: 'Schach! Welcher Weg geht hier: wegziehen, schlagen oder dazwischenstellen?',
      intro: 'Jetzt gemischt: wegziehen, Angreifer schlagen oder dazwischenstellen. Welcher Weg geht hier?' },
    // Audit 19.12.: kurze Pflichtübung zum Bauerndiplom (Nr. 5); „Finde alle Wege“ bleibt Kür
    { id: 'k4-wege-kurz', titel: 'Alle Wege finden', gruppe: 'Aus dem Schach', typ: 'escape', alle: true, aufgaben: [['RN', 'R'], ['B', 'QB']],
      kurz: 'Finde ALLE Züge, die deinen König retten!',
      intro: 'Oft gibt es mehr als einen Weg aus dem Schach. Finde ALLE Züge, die deinen König retten: wegziehen, Angreifer schlagen und dazwischenstellen. Im Bauerndiplom zählt jeder Weg!' },
    { id: 'k4-blitz2', uebung: true, bonus: true, titel: 'Blitz: Raus aus dem Schach', gruppe: 'Aus dem Schach', typ: 'escape', blitz: 60, sterne: [5, 8, 12], aufgaben: [['R', 'R'], ['RN', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      intro: 'Wie oft rettest du deinen König in 60 Sekunden? Du hast 9 Leben wie eine Katze: Jeder Fehler kostet eins.' },
    // Lehrkraft 19.12.: „Finde alle Wege“ (Bauerndiplom Nr. 5) aus dem Parkplatz zurück, als Kür; Wiederholung im Turnierlager
    { id: 'k4-raus2', bonus: true, titel: 'Finde alle Wege', gruppe: 'Aus dem Schach', typ: 'escape', alle: true, aufgaben: [['RN', 'R'], ['B', 'QB'], ['RB', 'RN'], ['Q', 'RB']],
      kurz: 'Finde ALLE Züge, die deinen König retten!',
      intro: 'Oft gibt es mehr als einen Weg aus dem Schach. Finde ALLE Züge, die deinen König retten: wegziehen, Angreifer schlagen und dazwischenstellen. So eine Aufgabe kommt auch im Bauerndiplom vor.' },
    { id: 'k4-boss', sprecher: 'koenigin', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss4', boss: true,
      intro: 'Sechs Aufgaben ohne Tipps: dreimal Schach geben, dreimal den König retten. Der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
