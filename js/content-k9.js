// ===== Kapitel 9: Der Nebelwald – Remis und Verteidigung, Schwarz am Zug =====
window.KAPITEL9 = {
  id: 'k9', titel: 'Kapitel 9', name: 'Der Nebelwald', untertitel: 'Remis, Rettung und Schwarz am Zug',
  stationen: [
    { id: 'k9-remis', titel: 'Ist das Remis?', gruppe: 'Remis', typ: 'remisquiz', runden: 9,
      intro: 'Remis heißt unentschieden: Keiner gewinnt, beide bekommen einen halben Punkt. Das passiert zum Beispiel bei Patt, oder wenn niemand mehr genug Figuren hat, um matt zu setzen. Ist es hier remis, oder geht es weiter?' },
    { id: 'k9-regeln', titel: 'Remis-Regeln', gruppe: 'Remis', typ: 'special',
      intro: 'Es gibt noch mehr Wege zum Remis. Hör gut zu und beantworte die Fragen mit Ja oder Nein.',
      runden: [
        { fen: '8/6kp/6pp/8/7Q/8/2r3PP/qb5K w - - 0 1', frage: true, antwort: true, text: 'Weiß gibt immer wieder Schach, und Schwarz kommt nicht heraus. Ist das remis?', erklaerung: 'Ja. Das heißt Dauerschach oder ewiges Schach. Bald steht dieselbe Stellung zum dritten Mal auf dem Brett, und dann ist die Partie remis.' },
        { fen: '8/6kp/6pp/8/7Q/8/2r3PP/qb5K w - - 0 1', frage: true, antwort: true, text: 'Dieselbe Stellung kommt zum dritten Mal aufs Brett, mit demselben Spieler am Zug. Darf man dann Remis verlangen?', erklaerung: 'Ja: Bei dreimaliger Stellungswiederholung darf man Remis verlangen. In unserem Spiel endet die Partie dann sofort mit Remis.' },
        { fen: '8/8/4k3/8/8/3K4/8/7R w - - 0 1', frage: true, antwort: true, text: '50 Züge lang hat keiner einen Bauern gezogen und keiner etwas geschlagen. Darf man dann Remis verlangen?', erklaerung: 'Ja: Das ist die 50-Züge-Regel. Deshalb muss man das Matt mit Turm oder Dame zügig schaffen.' },
        { fen: 'k7/8/1Q6/8/8/8/8/K7 b - - 0 1', frage: true, antwort: false, text: 'Schwarz ist am Zug, steht nicht im Schach und kann nicht ziehen. Hat Weiß gewonnen?', erklaerung: 'Nein: Das ist Patt, und Patt ist remis. Weiß hätte aufpassen müssen!' },
        { fen: '8/8/4k3/8/8/3KB3/8/8 w - - 0 1', frage: true, antwort: false, text: 'Weiß hat König und Läufer, Schwarz nur den König. Kann Weiß noch gewinnen?', erklaerung: 'Nein: Mit König und Läufer allein kann man nicht matt setzen. Remis wegen zu wenig Material.' },
        { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', frage: true, antwort: true, text: 'Darf man seinem Gegner Remis anbieten?', erklaerung: 'Ja: Wer ein Remis anbietet, sagt es nach seinem Zug. Nimmt der Gegner an, ist die Partie remis.' }
      ] },
    { id: 'k9-dauerschach', titel: 'Rette dich mit Dauerschach', gruppe: 'Rettung', typ: 'dauerschach', anzahl: 3,
      intro: 'Der Baron hat viel mehr Figuren als du. Aber du hast eine Dame! Gib immer wieder Schach, ohne Pause, sodass der König nicht entkommt. Steht dieselbe Stellung zum dritten Mal auf dem Brett, ist die Partie gerettet: Remis!',
      auftrag: 'Gib Schach, immer wieder, bis die Partie remis ist!' },
    { id: 'k9-schwarz-matt', titel: 'Schwarz am Zug: Matt', gruppe: 'Schwarz am Zug', typ: 'taktik', schwarz: true, pools: ['matt1'], anzahl: 5,
      intro: 'Jetzt bist du Schwarz! Das Brett ist umgedreht, deine Figuren stehen unten. Finde den Mattzug.', auftrag: 'Du bist Schwarz. Finde den Mattzug!' },
    { id: 'k9-schwarz-gabel', titel: 'Schwarz am Zug: Gabel', gruppe: 'Schwarz am Zug', typ: 'taktik', schwarz: true, pools: ['gabel.n', 'gabel.p', 'gabel.q'], anzahl: 4,
      intro: 'Auch als Schwarz kannst du gabeln. Finde den Doppelangriff, dann holst du dir den Gewinn.', auftrag: 'Du bist Schwarz. Finde die Gabel!' },
    { id: 'k9-alleschach', titel: 'Finde alle Schachgebote', gruppe: 'Genau hinschauen', typ: 'alleschach', runden: 5, min: 2, max: 5,
      intro: 'Im Turnier musst du jeden Zug sehen, den der Gegner machen kann, und jeden, den du selbst hast. Finde alle Züge, mit denen Weiß Schach geben kann. Jeder gefundene Zug bekommt einen grünen Pfeil.',
      auftrag: 'Finde alle Züge, mit denen Weiß Schach gibt.' },
    { id: 'k9-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'remisquiz', boss: true, runden: 6, bossText: 'Du weißt, wann eine Partie remis ist!',
      intro: 'Sechs Stellungen: Patt, zu wenig Material, oder geht es weiter? Die erste Antwort zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
