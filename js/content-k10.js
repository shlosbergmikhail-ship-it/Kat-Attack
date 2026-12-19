// ===== Kapitel 10: Das Große Katzenturnier – die ganze Partie =====
window.KAPITEL10 = {
  id: 'k10', titel: 'Kapitel 10', name: 'Das Große Katzenturnier', untertitel: 'Die ganze Partie',
  stationen: [
    // Lehrkraft 14.12.: Die drei goldenen Regeln, Schäfermatt abwehren und das Probe-Bauerndiplom stehen jetzt im Turnierlager (content-kl.js).
    // Lehrkraft 15.12. (nach Codex-Prüfung): Die Partie gegen den Baron kommt zuerst, die Damenmatt-Wiederholung ist freiwillig.
    // Lehrkraft 19.12.: Turmmatt (1–3 und allein) und die Quadratregel sind entfernt (Parkplatz, später Schachuniversität).
    // Das Finale prüft nur Pflichtstoff aus den Sternorten: Gabel, Spieß, Fesselung und Matt in 1.
    // Lehrkraft 19.12.: Baron stärker als Krümel (vorher Stufe 1: Krümels Revanche schlug ihn 17:3), jetzt Stufe 1,5
    { id: 'k10-partie', titel: 'Die ganze Partie', gruppe: 'Turnier', typ: 'partie', level: 1.5, zufall: 0.3, aufgabe: 10,
      intro: 'Jetzt gilt es: eine ganze Partie gegen den Baron, von der Grundstellung an. Denk an die goldenen Regeln, schau vor jedem Zug, was der Baron angreift, und nutze deine Tricks: Gabel, Spieß, Fesselung! Liegst du 10 Fische vorn, gibt der Baron auf.',
      auftrag: 'Du bist Weiß. Viel Glück!' },
    { id: 'k10-damenmatt', bonus: true, titel: 'Damenmatt: Wiederholung', gruppe: 'Wiederholung', typ: 'mattlehrgang', phase: 'Q', hilfen: ['ohne'], ohneVorfuehrung: true,
      intro: 'Kurze Wiederholung aus dem Damenschloss: Setz mit König und Dame matt, ganz ohne Hilfe. Einkasten, an den Rand drängen, König holen, matt.' },
    { id: 'k10-boss', titel: 'Das Finale', gruppe: 'Turnier', typ: 'taktik', boss: true, pools: ['gabel.n', 'gabel.q', 'spiess.b', 'fesselung.b', 'treppe2', 'treppe2.gefahr', 'matt1'], anzahl: 6, bestehen: 4,
      // Audit 19.12.: ein Treppenmatt in 2 (Katzentreppe) statt eines zweiten Matt in 1
      je: [[['gabel.n'], 1], [['gabel.q'], 1], [['spiess.b'], 1], [['fesselung.b'], 1], [['treppe2', 'treppe2.gefahr'], 1], [['matt1'], 1]],
      nachtraining: { gabel: ['k7-springer', 'k7-dame'], spiess: ['k8-spiess'], fesselung: ['k8-fessel'], 'treppe2': ['kt-zwei'], 'treppe2.gefahr': ['kt-zwei'], matt1: ['k5-pfad1-1'] }, bossText: 'Du hast das Große Katzenturnier gewonnen!',
      intro: 'Das Finale gegen den Baron! Sechs Aufgaben aus deinen Orten: Springergabel, Damengabel, Spieß, Fesselung, Treppenmatt in 2 und Matt in 1. Gesucht ist jeweils der erste Zug, der erste Versuch zählt. Mit 4 richtigen gewinnst du das Turnier.' },
  ]
};
// Lehrkraft 19.12.: Turmmatt-Lehrgang und Quadratregel aus der Grundschule des Schachs entfernt (Parkplatz, später Schachuniversität)
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(
  { id: 'k10-turm-1', herkunft: 'bisher Turnier', bonus: true, titel: 'Turmmatt 1: Die Wand', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R1',
      intro: 'König und Turm gegen König, in drei Phasen wie das Damenmatt. Phase 1: Der Turm baut eine Wand und kastet den König ein. Mira zeigt dir zuerst, wie es geht.' },
  { id: 'k10-turm-2', herkunft: 'bisher Turnier', bonus: true, titel: 'Turmmatt 2: Opposition und Wartezug', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R2',
      intro: 'Phase 2: Allein schafft der Turm es nicht. Dein König kommt dazu. Stehen sich die Könige gegenüber, gibt der Turm Schach. Passt es nicht, hilft ein Wartezug.' },
  { id: 'k10-turm-3', herkunft: 'bisher Turnier', bonus: true, titel: 'Turmmatt 3: Matt am Rand', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R3',
      intro: 'Phase 3: Der König steht am Rand. Jetzt setzt du ihn matt, notfalls mit einem Wartezug. Vorsicht vor Patt!' },
  { id: 'k10-turmmatt', herkunft: 'bisher Turnier', bonus: true, titel: 'Turmmatt allein', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: Wand bauen, König holen, Opposition, Schach, matt. Erst mit goldenem Kasten, dann ganz ohne Hilfe.' },
  { id: 'k10-quadrat', herkunft: 'bisher Turnier', bonus: true, titel: 'Bauer zur Dame?', gruppe: 'Endspiel', typ: 'quadrat', runden: 6,
      intro: 'Ein Bauer läuft allein zur Dame, der schwarze König jagt ihn. Schafft er es? Die Quadratregel hilft: Zeichne vom Bauern bis zur letzten Reihe ein Quadrat. Steht der schwarze König darin oder kommt er mit seinem Zug hinein, fängt er den Bauern.',
      auftrag: 'Weiß ist am Zug. Schafft es der Bauer zur Dame?' }
);
