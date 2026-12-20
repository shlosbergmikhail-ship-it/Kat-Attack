// ===== Sternort: Der Nebelwald – Patt, Remis und Dauerschach =====
// Lehrkraft 19.12.2026 (Stern der fünf Orden): Die Remis-Regeln sind zurück aus dem Turnierlager und Pflicht. Patt wird hier
// aus der Sicht dessen gezeigt, der sich retten will (im Damenschloss aus der Sicht des Gewinners: Patt vermeiden).
// Kür: Schwarz am Zug (Matt) und Alle Schachgebote. „Schwarz am Zug: Gabel“ setzt die Zirkuswiese voraus und liegt im Parkplatz.
window.KAPITEL9 = {
  id: 'k9', titel: 'Kapitel 9', name: 'Der Nebelwald', untertitel: 'Patt, Remis und Dauerschach',
  stationen: [
    { id: 'k9-regeln', titel: 'Wann ist es unentschieden?', gruppe: 'Wann ist es remis?', typ: 'special',
      intro: 'Nicht jede Partie hat einen Sieger. Wann endet sie unentschieden, also remis? Beantworte die Fragen mit Ja oder Nein.',
      runden: [
        { fen: 'k7/8/1Q6/8/8/8/8/K7 b - - 0 1', frage: true, antwort: false, text: 'Schwarz ist am Zug, steht nicht im Schach und kann keinen einzigen Zug machen. Hat Weiß gewonnen?', erklaerung: 'Nein! Das ist Patt, und Patt ist remis (unentschieden). Wer fast verloren hat, kann sich so retten: Patt ist ein Ausweg. Und wer gewinnt, muss aufpassen, dass es ihm nicht passiert.' },
        { fen: '8/8/4k3/8/8/3KB3/8/8 w - - 0 1', frage: true, antwort: false, text: 'Weiß hat König und Läufer, Schwarz nur den König. Kann Weiß noch gewinnen?', erklaerung: 'Nein: Mit König und Läufer allein kann man nicht matt setzen. Remis wegen zu wenig Material.' },
        { fen: '8/6kp/6pp/8/7Q/8/2r3PP/qb5K w - - 0 1', frage: true, antwort: true, text: 'Dieselbe Stellung kommt zum dritten Mal aufs Brett, mit demselben Spieler am Zug. Darf man dann Remis verlangen?', erklaerung: 'Ja: Bei dreimaliger Stellungswiederholung darf man Remis verlangen. In unserem Spiel endet die Partie dann sofort mit Remis.' },
        { fen: '8/8/4k3/8/8/3K4/8/7R w - - 0 1', frage: true, antwort: true, text: '50 Züge lang hat keiner einen Bauern gezogen und keiner etwas geschlagen. Darf man dann Remis verlangen?', erklaerung: 'Ja: Das ist die 50-Züge-Regel. Deshalb muss man das Matt mit der Dame oder den zwei Türmen zügig schaffen.' },
        { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', frage: true, antwort: true, text: 'Darf man seinem Gegner Remis anbieten?', erklaerung: 'Ja: Wer ein Remis anbietet, sagt es nach seinem Zug. Nimmt der Gegner an, ist die Partie remis.' },
        { fen: '8/6kp/6pp/8/7Q/8/2r3PP/qb5K w - - 0 1', frage: true, antwort: true, text: 'Weiß gibt immer wieder Schach, und Schwarz kommt nicht heraus. Ist das remis?', erklaerung: 'Ja. Das heißt Dauerschach oder ewiges Schach. Bald steht dieselbe Stellung zum dritten Mal auf dem Brett, und dann ist die Partie remis. Wie man sich so rettet, übst du gleich hier im Nebelwald.' }
      ] },
    { id: 'k9-remis', titel: 'Ist das Remis?', gruppe: 'Wann ist es remis?', typ: 'remisquiz', runden: 6,
      intro: 'Remis heißt unentschieden: Keiner gewinnt, beide bekommen einen halben Punkt. Das passiert zum Beispiel bei Patt, oder wenn niemand mehr genug Figuren hat, um matt zu setzen. Ist es hier remis, oder geht es weiter?' },
    { id: 'k9-dauerschach', titel: 'Rette dich mit Dauerschach', gruppe: 'Rettung', typ: 'dauerschach', anzahl: 3,
      intro: 'Schwarz hat viel mehr Figuren als du. Aber du hast eine Dame! Gib immer wieder Schach, ohne Pause, sodass der König nicht entkommt. Steht dieselbe Stellung zum dritten Mal auf dem Brett, ist die Partie gerettet: Remis!',
      auftrag: 'Gib Schach, immer wieder, bis die Partie remis ist!' },
    { id: 'k9-schwarz-matt', bonus: true, titel: 'Schwarz am Zug: Matt', gruppe: 'Schwarz am Zug', typ: 'taktik', schwarz: true, pools: ['matt1'], anzahl: 5,
      intro: 'Jetzt bist du Schwarz! Das Brett ist umgedreht, deine Figuren stehen unten. Finde den Mattzug.', auftrag: 'Du bist Schwarz. Finde den Mattzug!' },
    { id: 'k9-alleschach', bonus: true, titel: 'Finde alle Schachgebote', gruppe: 'Genau hinschauen', typ: 'alleschach', runden: 5, min: 2, max: 5,
      intro: 'Im Turnier musst du jeden Zug sehen, den der Gegner machen kann, und jeden, den du selbst hast. Finde alle Züge, mit denen Weiß Schach geben kann. Jeder gefundene Zug bekommt einen grünen Pfeil.',
      auftrag: 'Finde alle Züge, mit denen Weiß Schach gibt.' },
    // Audit 19.12.: Die Prüfung deckt alle Pflichtziele ab: 2 × Patt, 1 × zu wenig Material, 1 × geht weiter, 2 × Dauerschach
    { id: 'k9-boss', sprecher: 'moos', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'remisquiz', boss: true, runden: 6, bestehen: 4, arten: ['patt', 'material', 'weiter', 'dauer', 'dauer', 'patt'], bossText: 'Du weißt, wann eine Partie remis ist!',
      intro: 'Sechs Aufgaben: Viermal entscheidest du, ob die Partie remis ist (Patt, zu wenig Material) oder weitergeht. Zweimal rettest du dich selbst mit Dauerschach: Gib das Schach, das den König nicht mehr loslässt. Die erste Antwort zählt. Mit 4 richtigen hast du bestanden, mit allen 6 gibt es drei Sterne.' }
  ]
};
// Lehrkraft 19.12.: setzt die Gabel aus der Zirkuswiese voraus; die Sternorte sollen unabhängig voneinander sein
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(
  { id: 'k9-schwarz-gabel', herkunft: 'bisher Nebelwald', titel: 'Schwarz am Zug: Gabel', gruppe: 'Schwarz am Zug', typ: 'taktik', schwarz: true, pools: ['gabel.n', 'gabel.p', 'gabel.q'], anzahl: 4,
      intro: 'Auch als Schwarz kannst du gabeln. Finde den Doppelangriff, dann holst du dir den Gewinn.', auftrag: 'Du bist Schwarz. Finde die Gabel!' }
);
