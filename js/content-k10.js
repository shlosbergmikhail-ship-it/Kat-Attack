// ===== Kapitel 10: Das Große Katzenturnier – die ganze Partie =====
window.KAPITEL10 = {
  id: 'k10', titel: 'Kapitel 10', name: 'Das Große Katzenturnier', untertitel: 'Die ganze Partie',
  stationen: [
    // Lehrkraft 14.12.: Die drei goldenen Regeln, Schäfermatt abwehren und das Probe-Bauerndiplom stehen jetzt im Turnierlager (content-kl.js).
    // Lehrkraft 15.12. (nach Codex-Prüfung): Die Partie gegen den Baron kommt zuerst. Damenmatt-Wiederholung und Turmmatt
    // (1–3 und allein) sind freiwillig – Turmmatt als Meisterstück für Fortgeschrittene.
    { id: 'k10-partie', titel: 'Die ganze Partie', gruppe: 'Turnier', typ: 'partie', level: 1, zufall: 0.3, aufgabe: 10,
      intro: 'Jetzt gilt es: eine ganze Partie gegen den Baron, von der Grundstellung an. Denk an die goldenen Regeln, schau vor jedem Zug, was der Baron angreift, und nutze deine Tricks: Gabel, Spieß, Fesselung! Liegst du 10 Fische vorn, gibt der Baron auf.',
      auftrag: 'Du bist Weiß. Viel Glück!' },
    { id: 'k10-damenmatt', bonus: true, titel: 'Damenmatt: Wiederholung', gruppe: 'Wiederholung', typ: 'mattlehrgang', phase: 'Q', hilfen: ['ohne'], ohneVorfuehrung: true,
      intro: 'Kurze Wiederholung aus dem Mattturm: Setz mit König und Dame matt, ganz ohne Hilfe. Einkasten, an den Rand drängen, König holen, matt.' },
    { id: 'k10-turm-1', bonus: true, titel: 'Turmmatt 1: Die Wand', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R1',
      intro: 'König und Turm gegen König, in drei Phasen wie das Damenmatt. Phase 1: Der Turm baut eine Wand und kastet den König ein. Mira zeigt dir zuerst, wie es geht.' },
    { id: 'k10-turm-2', bonus: true, titel: 'Turmmatt 2: Opposition und Wartezug', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R2',
      intro: 'Phase 2: Allein schafft der Turm es nicht. Dein König kommt dazu. Stehen sich die Könige gegenüber, gibt der Turm Schach. Passt es nicht, hilft ein Wartezug.' },
    { id: 'k10-turm-3', bonus: true, titel: 'Turmmatt 3: Matt am Rand', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R3',
      intro: 'Phase 3: Der König steht am Rand. Jetzt setzt du ihn matt, notfalls mit einem Wartezug. Vorsicht vor Patt!' },
    { id: 'k10-turmmatt', bonus: true, titel: 'Turmmatt allein', gruppe: 'Meisterstück: Turmmatt', typ: 'mattlehrgang', phase: 'R', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: Wand bauen, König holen, Opposition, Schach, matt. Erst mit goldenem Kasten, dann ganz ohne Hilfe.' },
    { id: 'k10-quadrat', bonus: true, titel: 'Bauer zur Dame?', gruppe: 'Endspiel', typ: 'quadrat', runden: 6,
      intro: 'Ein Bauer läuft allein zur Dame, der schwarze König jagt ihn. Schafft er es? Die Quadratregel hilft: Zeichne vom Bauern bis zur letzten Reihe ein Quadrat. Steht der schwarze König darin oder kommt er mit seinem Zug hinein, fängt er den Bauern.',
      auftrag: 'Weiß ist am Zug. Schafft es der Bauer zur Dame?' },
    { id: 'k10-boss', titel: 'Das Finale', gruppe: 'Turnier', typ: 'taktik', boss: true, pools: ['gabel.n', 'gabel.q', 'spiess.b', 'fesselung.b', 'abzug', 'matt1', 'matt2'], anzahl: 6,
      nachtraining: { gabel: ['k7-mix'], spiess: ['k8-spiess'], fesselung: ['k8-fessel'], abzug: ['k8-abzug'], matt1: ['k5-pfad1-1'], matt2: ['k8-matt2'] }, bossText: 'Du hast das Große Katzenturnier gewonnen!',
      intro: 'Das Finale gegen den Baron! Sechs Aufgaben aus allem, was du gelernt hast. Gesucht ist jeweils der erste Zug, der erste Versuch zählt. Mit 5 richtigen gewinnst du das Turnier.' },
  ]
};
