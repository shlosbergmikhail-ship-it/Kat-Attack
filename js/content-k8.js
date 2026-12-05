// ===== Kapitel 8: Die Sternwarte – Spieß, Fesselung, Abzug, Matt in 2 =====
// Einstieg im Linienfeld (mit Königen, jede Aussage geprüft), dann geprüfte Aufgaben aus js/taktik-pools.js (wie in Kapitel 7).
window.KAPITEL8 = {
  id: 'k8', titel: 'Kapitel 8', name: 'Die Sternwarte', untertitel: 'Linien, Strahlen und Matt in 2',
  stationen: [
    { id: 'k8-spiessfeld', titel: 'Der Spieß', gruppe: 'Spieß', typ: 'linienfeld', motiv: 'spiess', runden: 5, help: 1,
      intro: 'Beim Spieß greifst du eine wertvolle Figur an, und auf derselben Linie dahinter steht noch eine. Die wertvolle muss weg, dann schlägst du die dahinter. Am stärksten ist das mit Schach: Der König muss aus der Linie. Zieh deine Figur auf das Feld, von dem aus das klappt.',
      auftrag: 'Stell einen Spieß auf: vorne die wertvollere Figur, dahinter die nächste.' },
    { id: 'k8-spiess', titel: 'Spieß mit König', gruppe: 'Spieß', typ: 'taktik', pools: ['spiess.b', 'spiess.r', 'spiess.q'], anzahl: 5,
      intro: 'Am stärksten ist der Spieß mit Schach: Der König muss aus der Linie, und die Figur dahinter gehört dir. Danach zieht der Baron, und du holst dir deinen Gewinn.' },
    { id: 'k8-fesselfeld', titel: 'Die Fesselung', gruppe: 'Fesselung', typ: 'linienfeld', motiv: 'fesselung', runden: 5, help: 1,
      intro: 'Bei der Fesselung ist es andersherum: Vorne steht die schwächere Figur, dahinter die wertvollere. Steht dahinter der König, darf die vordere gar nicht ziehen, sonst stünde der König im Schach. Steht dahinter eine Dame oder ein Turm, darf sie nicht weg, sonst schlägst du die Figur dahinter. Sie ist gefesselt!',
      auftrag: 'Fessle eine Figur: vorne die schwächere, dahinter der König oder eine wertvollere Figur.' },
    { id: 'k8-fessel', titel: 'Fesseln und gewinnen', gruppe: 'Fesselung', typ: 'taktik', pools: ['fesselung.b', 'fesselung.r', 'fesselung.q'], anzahl: 5,
      intro: 'Ist eine Figur an den König gefesselt, darf sie die Linie nicht verlassen, sonst stünde der König im Schach. Auf der Linie darf sie aber ziehen und sogar schlagen! Greif die gefesselte Figur an, oder fessle sie so, dass sie verloren ist.' },
    { id: 'k8-abzug', titel: 'Der Abzug', gruppe: 'Abzug', typ: 'taktik', pools: ['abzug'], anzahl: 5,
      intro: 'Beim Abzug steht eine deiner Figuren vor einem Turm, Läufer oder einer Dame. Ziehst du sie weg, greift die Figur dahinter an. Am besten greift die abziehende Figur gleichzeitig etwas anderes an oder gibt Schach: ein doppelter Angriff!' },
    { id: 'k8-mix', titel: 'Taktik gemischt', gruppe: 'Gemischt', typ: 'taktik', pools: ['gabel.n', 'gabel.q', 'spiess.b', 'spiess.r', 'fesselung.b', 'fesselung.r', 'abzug'], anzahl: 6,
      intro: 'Gabel, Spieß, Fesselung oder Abzug? Jetzt ist alles gemischt. Schau genau hin!',
      auftrag: 'Finde den Zug, der Material gewinnt: Gabel, Spieß, Fesselung oder Abzug?' },
    { id: 'k8-matt2', titel: 'Matt in 2', gruppe: 'Matt in 2', typ: 'taktik', pools: ['matt2'], anzahl: 5,
      intro: 'Matt in 2: Du ziehst, der Baron antwortet, dann setzt du matt. Der erste Zug ist der schwierige. Oft nimmt er dem König ein Feld weg oder lässt ihm nur einen einzigen Zug.' },
    { id: 'k8-matt2b', bonus: true, titel: 'Matt in 2 für Profis', gruppe: 'Matt in 2', typ: 'taktik', pools: ['matt2'], anzahl: 6,
      intro: 'Noch mehr Matt in 2. Denk an alle Antworten des Barons!' },
    { id: 'k8-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'taktik', boss: true, pools: ['spiess.b', 'spiess.r', 'fesselung.b', 'fesselung.r', 'abzug', 'matt2'], anzahl: 6,
      nachtraining: { spiess: ['k8-spiess'], fesselung: ['k8-fessel'], abzug: ['k8-abzug'], matt2: ['k8-matt2'] }, bossText: 'Du siehst jede Linie auf dem Brett!',
      intro: 'Sechs Aufgaben: Spieß, Fesselung, Abzug und Matt in 2. Gesucht ist jeweils der erste Zug, der erste Versuch zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
