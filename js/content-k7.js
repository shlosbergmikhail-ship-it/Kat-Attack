// ===== Sternort: Die Zirkuswiese – Doppelangriff (Gabel) =====
// Lehrkraft 19.12.2026 (Stern der fünf Orden): Pflicht sind die Gabeln mit Springer, Bauer und Dame; Familienschach,
// „Wohin mit der Dame?“, Läufer- und Turmgabel und „Gabeln gemischt“ sind Kür. Die Prüfung prüft nur den Pflichtstoff.
// Einstieg ohne Könige (Gabelfeld finden), dann echte Aufgaben mit Königen aus js/taktik-pools.js:
// erster Zug = Gabel, der Baron antwortet, dann holt das Kind den Gewinn. Alle Aufgaben sind vorab durchgerechnet.
window.KAPITEL7 = {
  id: 'k7', titel: 'Kapitel 7', name: 'Die Zirkuswiese', untertitel: 'Zwei auf einmal: die Gabel',
  stationen: [
    // Lehrkraft 14.12.: Feldkontrolle als freiwilliges Aufwärmen vor der Gabel (vorher im Fischmarkt). Wer ein Feld kontrolliert,
    // kann von dort aus angreifen – die Gabel ist ein Feld, von dem aus man zwei Figuren angreift.
    { id: 'k1-zaehlen', bonus: true, titel: 'Worauf passt die Figur auf?', gruppe: 'Aufwärmen: Felder kontrollieren', typ: 'zaehlen', runden: 6,
      antippen: true,
      intro: 'Eine Figur steht auf einem Feld, aber sie passt auf viele Felder auf: Auf jedes davon könnte sie ziehen. Schachspieler sagen: Sie kontrolliert diese Felder. Tippe alle Felder an, auf die die Figur aufpasst, auch an den Rändern! Wenn du fertig bist, tippe auf „Fertig“.' },
    { id: 'k2-kontrolle', bonus: true, titel: 'Das Feld erobern', gruppe: 'Aufwärmen: Felder kontrollieren', typ: 'aim', modus: 'feld', help: 2,
      runden: [['r', ['b']], ['b', ['r']], ['q', ['n']]], // seit 1.12.2026 Pflicht, drei kurze Aufgaben
      intro: 'Jetzt greifst du keine Figur an, sondern ein Feld: die Zielscheibe. Wer ein Feld angreift, dem gehört es. Greif sie an, ohne dass eine Wache dich schlagen kann. Nicht draufziehen!' },
    // Didaktik-Pilot: Ziele des Springers sind nur Turm und Dame (das klassische Bild; jede Gabel gewinnt wirklich etwas).
    { id: 'k7-gabelfeld1', titel: 'Zwei auf einmal', gruppe: 'Die Gabel', typ: 'gabelfeld', figur: 'n', runden: 5, help: 1, ziele: ['r', 'q', 'r'],
      intro: 'Eine Gabel ist ein Doppelangriff: Eine Figur greift zwei gegnerische Figuren auf einmal an. Schwarz kann nur eine retten, die andere schlägst du! Der Springer ist der Meister der Gabel: Turm und Dame können ihn von dort nicht schlagen. Zieh ihn auf das Feld, von dem aus er beide schwarzen Figuren angreift.',
      auftrag: 'Zieh den Springer auf das Feld, von dem aus er beide schwarzen Figuren angreift.' },
    { id: 'k7-springer', titel: 'Die Springergabel', gruppe: 'Die Gabel', typ: 'taktik', pools: ['gabel.n'], anzahl: 5,
      intro: 'Jetzt mit Königen! Finde die Springergabel. Am stärksten ist sie mit Schach: Dann muss der König weg, und du schlägst die andere Figur. Danach zieht der Baron, und du holst dir deinen Gewinn.' },
    { id: 'k7-familie', bonus: true, titel: 'Familienschach', gruppe: 'Die Gabel', typ: 'taktik', pools: ['gabel.familie'], anzahl: 4,
      intro: 'Familienschach: Der Springer greift König, Dame und Turm auf einmal an, die ganze Familie! Der König muss weg, und die Dame ist verloren.' },
    { id: 'k7-bauer', titel: 'Die Bauerngabel', gruppe: 'Gabel mit anderen Figuren', typ: 'taktik', pools: ['gabel.p'], anzahl: 5,
      intro: 'Auch der kleine Bauer kann gabeln: Er schlägt schräg nach vorn, nach links und nach rechts. Zieh ihn so, dass er zwei Figuren auf einmal angreift.' },
    { id: 'k7-gabelfeld2', bonus: true, titel: 'Wohin mit der Dame?', gruppe: 'Gabel mit anderen Figuren', typ: 'gabelfeld', figur: 'q', runden: 5, help: 2, ziele: ['r', 'b', 'n', 'r', 'n'],
      intro: 'Die Dame greift in acht Richtungen an. Finde das Feld, von dem aus sie beide schwarzen Figuren angreift, ohne selbst geschlagen zu werden. Das gewinnt eine Figur, wenn beide ungeschützt sind und sich nicht gegenseitig beschützen können.',
      auftrag: 'Zieh die Dame auf das Feld, von dem aus sie beide schwarzen Figuren angreift.' },
    { id: 'k7-dame', titel: 'Die Damengabel', gruppe: 'Gabel mit anderen Figuren', typ: 'taktik', pools: ['gabel.q'], anzahl: 5,
      intro: 'Die Damengabel: oft mit Schach und einem ungeschützten Turm, Läufer oder Springer. Achtung: Die Dame ist viel wert, stell sie nicht dorthin, wo sie geschlagen wird!' },
    { id: 'k7-linie', bonus: true, titel: 'Läufer- und Turmgabel', gruppe: 'Gabel mit anderen Figuren', typ: 'taktik', pools: ['gabel.b', 'gabel.r'], anzahl: 5,
      intro: 'Auch Läufer und Turm können gabeln. Such zwei Figuren, die der Läufer oder Turm von einem Feld aus angreifen kann.' },
    { id: 'k7-mix', bonus: true, titel: 'Gabeln gemischt', gruppe: 'Gemischt', typ: 'taktik', pools: ['gabel.n', 'gabel.p', 'gabel.q', 'gabel.familie'], anzahl: 6,
      intro: 'Jetzt gemischt: Springer, Bauer oder Dame. Wer gabelt hier?' },
    { id: 'k7-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'taktik', boss: true, pools: ['gabel.n', 'gabel.p', 'gabel.q'], anzahl: 6, bestehen: 4,
      je: [[['gabel.n'], 2], [['gabel.p'], 2], [['gabel.q'], 2]],
      nachtraining: { 'gabel.n': ['k7-springer'], 'gabel.p': ['k7-bauer'], 'gabel.q': ['k7-dame'] }, bossText: 'Du bist ein Meister der Gabel!',
      intro: 'Sechs Gabeln: zwei mit dem Springer, zwei mit dem Bauern, zwei mit der Dame. Gesucht ist jeweils der erste Zug, und der erste Versuch zählt. Mit 4 richtigen hast du bestanden, mit allen 6 gibt es drei Sterne.' }
  ]
};
