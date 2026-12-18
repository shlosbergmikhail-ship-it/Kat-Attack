// ===== Kapitel 9: Der Nebelwald – Remis und Verteidigung, Schwarz am Zug =====
window.KAPITEL9 = {
  id: 'k9', titel: 'Kapitel 9', name: 'Der Nebelwald', untertitel: 'Remis, Rettung und Schwarz am Zug',
  stationen: [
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
