// ===== Sternort: Die Sternwarte – Spieß und Fesselung =====
// Lehrkraft 19.12.2026 (Stern der fünf Orden): nur noch Spieß und Fesselung. Paket 4: „Achtung, gefesselt!“ (Pflicht) und
// „Spieß oder Fesselung?“ (Kür) neu. Abzug und Matt in 2 sind Turmdiplom-Stoff;
// die Stationen liegen im Parkplatz (für die Schachuniversität). „Taktik gemischt“ ist Kür und mischt nur Spieß und Fesselung.
// Einstieg im Linienfeld (mit Königen, jede Aussage geprüft), dann geprüfte Aufgaben aus js/taktik-pools.js (wie in Kapitel 7).
window.KAPITEL8 = {
  id: 'k8', titel: 'Kapitel 8', name: 'Die Sternwarte', untertitel: 'Spieß und Fesselung',
  stationen: [
    { id: 'k8-spiessfeld', titel: 'Der Spieß', gruppe: 'Spieß', typ: 'linienfeld', motiv: 'spiess', runden: 5, help: 1,
      intro: 'Beim Spieß greifst du eine wertvolle Figur an, und auf derselben Linie dahinter steht noch eine. Die wertvolle muss weg, dann schlägst du die dahinter. Am stärksten ist das mit Schach: Der König muss aus der Linie. Zieh deine Figur auf das Feld, von dem aus das klappt.',
      auftrag: 'Stell einen Spieß auf: vorne die wertvollere Figur, dahinter die nächste.' },
    { id: 'k8-spiess', titel: 'Spieß mit König', gruppe: 'Spieß', typ: 'taktik', pools: ['spiess.b', 'spiess.r', 'spiess.q'], anzahl: 5,
      intro: 'Am stärksten ist der Spieß mit Schach: Der König muss aus der Linie, und die Figur dahinter gehört dir. Danach zieht Schwarz, und du holst dir deinen Gewinn.' },
    { id: 'k8-fesselfeld', titel: 'Die Fesselung', gruppe: 'Fesselung', typ: 'linienfeld', motiv: 'fesselung', runden: 5, help: 1,
      intro: 'Bei der Fesselung ist es andersherum: Vorne steht die schwächere Figur, dahinter die wertvollere. Steht dahinter der König, darf die vordere die Linie nicht verlassen, sonst stünde der König im Schach. Steht dahinter eine Dame oder ein Turm, darf sie zwar weg, aber dann schlägst du die wertvolle Figur dahinter. Beides heißt Fesselung!',
      auftrag: 'Fessle eine Figur: vorne die schwächere, dahinter der König oder eine wertvollere Figur.' },
    { id: 'k8-fessel', titel: 'Fesseln und gewinnen', gruppe: 'Fesselung', typ: 'taktik', pools: ['fesselung.b', 'fesselung.r', 'fesselung.q'], anzahl: 5,
      intro: 'Ist eine Figur an den König gefesselt, darf sie die Linie nicht verlassen, sonst stünde der König im Schach. Auf der Linie darf sie aber ziehen und sogar schlagen! Greif die gefesselte Figur an, oder fessle sie so, dass sie verloren ist.' },
    // Lehrkraft 19.12.: eigene gefesselte Figur erkennen (Verteidigung), damit die Sternwarte nicht zu kurz ist
    { id: 'k8-gefesselt', titel: 'Achtung, gefesselt!', gruppe: 'Fesselung', typ: 'gefesselt', runden: 6,
      intro: 'Jetzt andersherum: Diesmal ist eine deiner eigenen Figuren gefesselt! Hinter ihr steht dein König, davor ein schwarzer Läufer, Turm oder eine Dame. Diese Figur darf nicht ziehen, sonst stünde dein König im Schach. Das passiert in echten Partien oft. Finde die gefesselte Figur und tippe sie an.',
      auftrag: 'Eine deiner Figuren ist gefesselt. Tippe sie an!' },
    // Kür: Spieß und Fesselung unterscheiden (erkennen statt lösen)
    { id: 'k8-welches', bonus: true, titel: 'Spieß oder Fesselung?', gruppe: 'Gemischt', typ: 'motivquiz', runden: 8,
      intro: 'Weiß zieht, wie der grüne Pfeil zeigt. Ist das ein Spieß oder eine Fesselung? Beim Spieß steht vorne die wertvollere Figur, bei der Fesselung die schwächere. Schau genau, was hinter der vorderen Figur steht!',
      auftrag: 'Weiß zieht, wie der grüne Pfeil zeigt. Ist das ein Spieß oder eine Fesselung?' },
    { id: 'k8-mix', bonus: true, titel: 'Taktik gemischt', gruppe: 'Gemischt', typ: 'taktik', pools: ['spiess.b', 'spiess.r', 'spiess.q', 'fesselung.b', 'fesselung.r', 'fesselung.q'], anzahl: 6,
      intro: 'Spieß oder Fesselung? Jetzt ist beides gemischt. Schau genau hin, was vorne und was dahinter steht!',
      auftrag: 'Finde den Zug, der Material gewinnt: Spieß oder Fesselung?' },
    { id: 'k8-boss', sprecher: 'komet', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'taktik', boss: true, pools: ['spiess.b', 'spiess.r', 'fesselung.b', 'fesselung.r'], anzahl: 6, bestehen: 4,
      je: [[['spiess.b', 'spiess.r'], 3], [['fesselung.b', 'fesselung.r'], 3]],
      nachtraining: { spiess: ['k8-spiess'], fesselung: ['k8-fessel'] }, bossText: 'Du siehst jede Linie auf dem Brett!',
      intro: 'Sechs Aufgaben: drei Spieße und drei Fesselungen. Gesucht ist jeweils der erste Zug, der erste Versuch zählt. Mit 4 richtigen hast du bestanden, mit allen 6 gibt es drei Sterne.' }
  ]
};
// Lehrkraft 19.12.: Abzug und Matt in 2 aus der Grundschule des Schachs entfernt (Parkplatz, später Schachuniversität)
if (window.PARKPLATZ) window.PARKPLATZ.stationen.push(
  { id: 'k8-abzug', herkunft: 'bisher Sternwarte', titel: 'Der Abzug', gruppe: 'Abzug', typ: 'taktik', pools: ['abzug'], anzahl: 5,
      intro: 'Beim Abzug steht eine deiner Figuren vor einem Turm, Läufer oder einer Dame. Ziehst du sie weg, greift die Figur dahinter an. Am besten greift die abziehende Figur gleichzeitig etwas anderes an oder gibt Schach: ein doppelter Angriff!' },
  { id: 'k8-matt2', herkunft: 'bisher Sternwarte', titel: 'Matt in 2', gruppe: 'Matt in 2', typ: 'taktik', pools: ['matt2'], anzahl: 5,
      intro: 'Matt in 2: Du ziehst, Schwarz antwortet, dann setzt du matt. Der erste Zug ist der schwierige. Oft nimmt er dem König ein Feld weg oder lässt ihm nur einen einzigen Zug.' },
  { id: 'k8-matt2b', herkunft: 'bisher Sternwarte', bonus: true, titel: 'Matt in 2 für Profis', gruppe: 'Matt in 2', typ: 'taktik', pools: ['matt2'], anzahl: 6,
      intro: 'Noch mehr Matt in 2. Denk an alle Antworten von Schwarz!' }
);
