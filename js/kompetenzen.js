// ===== Fähigkeiten, Abzeichen und Turnierpass =====
// KOMPETENZ: je Station die Fähigkeit (f, für Miras Trainingsplatz; höchstens eine Übung je Fähigkeit) und ein
// Kann-Satz, der nach dem Bestehen erscheint („Du kannst …“). So erfährt das Kind, WAS es gelernt hat, nicht nur DASS.
// ABZEICHEN: stehen für eine Fähigkeit; verdient, wenn alle genannten Stationen mindestens 2 Sterne haben.
// TURNIER_ORTE: die zehn Orte von Klasse 5. Jede bestandene Kapitelprüfung gibt einen Stempel im Turnierpass.
window.KOMPETENZ = {
  // Kapitel 1
  'k1-turm1': { f: 'Turm', kann: 'Du weißt, wie der Turm zieht: gerade, so weit er will.' },
  'k1-brett1': { f: 'Feldnamen', kann: 'Du findest jedes Feld auf dem Brett: erst der Buchstabe, dann die Zahl.' },
  'k1-turm3': { f: 'Turm', kann: 'Du planst mit dem Turm mehrere Züge im Voraus.' },
  'k1-laeufer1': { f: 'Läufer', kann: 'Du weißt, wie der Läufer zieht: schräg, immer auf seiner Farbe.' },
  'k1-laeufer3': { f: 'Läufer', kann: 'Du planst mit dem Läufer mehrere Züge im Voraus.' },
  'k1-dame1': { f: 'Dame', kann: 'Du weißt, wie die Dame zieht: gerade und schräg.' },
  'k1-dame3': { f: 'Dame', kann: 'Du planst mit der Dame mehrere Züge im Voraus.' },
  'k1-koenig1': { f: 'König', kann: 'Du weißt, wie der König zieht: ein Feld in jede Richtung.' },
  'k1-koenig4': { f: 'Sicherer König', kann: 'Du ziehst den König nie auf ein Feld, das angegriffen wird.' },
  'k1-springer1': { f: 'Springer', kann: 'Du weißt, wie der Springer springt: wie ein L, über alles drüber.' },
  'k1-springer2': { f: 'Springer-Wege', kann: 'Du findest mit dem Springer kurze Wege zu jedem Feld.' },
  'k1-bauer1': { f: 'Bauer', kann: 'Du weißt, wie der Bauer zieht: vorwärts, am Anfang auch zwei Felder.' },
  'k1-bauer2': { f: 'Bauer schlägt schräg', kann: 'Du weißt: Der Bauer schlägt schräg nach vorn.' },
  'k1-bauer3': { f: 'Umwandlung', kann: 'Du weißt: Ein Bauer auf der letzten Reihe verwandelt sich.' },
  'k1-wer': { f: 'Alle Figuren', kann: 'Du erkennst, welche Figur ein Feld mit einem Zug erreicht.' },
  'k1-aufstellung': { f: 'Grundstellung', kann: 'Du kannst die Grundstellung aufbauen.' },
  'k1-boss': { f: 'Alle Figuren', kann: 'Du kennst die Züge aller sechs Figuren.' },
  // Kapitel 2
  'k2-schlagen': { f: 'Schlagen', kann: 'Du schlägst mit jeder Figur.' },
  'k2-angegriffen': { f: 'Angriffe sehen', kann: 'Du siehst, welche deiner Figuren angegriffen wird.' },
  'k2-beschuetzt': { f: 'Beschützt?', kann: 'Du siehst, welche Figur beschützt ist.' },
  'k2-angreifen': { f: 'Sicher angreifen', kann: 'Du greifst eine Figur an, ohne selbst geschlagen zu werden.' },
  'k2-kontrolle': { f: 'Felder erobern', kann: 'Du greifst ein Feld an, ohne dich in Gefahr zu bringen.' },
  'k2-werte': { f: 'Figurenwerte', kann: 'Du kennst die Werte der Figuren.' },
  'k2-sicher': { f: 'Figuren retten', kann: 'Du rettest eine angegriffene Figur: wegziehen oder beschützen.' },
  'k2-tausch': { f: 'Tauschen', kann: 'Du erkennst, ob sich ein Tausch lohnt.' },
  'k2-vorsicht1': { f: 'Vorsichtig schlagen', kann: 'Du schlägst, ohne eine eigene Figur zu verlieren.' },
  'k2-vorsicht2': { f: 'Vorsichtig schlagen', kann: 'Du findest auch Umwege, um sicher zu schlagen.' },
  'k2-armee1': { f: 'Armee', kann: 'Du schlägst eine ganze Armee, ohne etwas zu verlieren.' },
  'k2-armee2': { f: 'Armee', kann: 'Du erkennst, welche schwarzen Figuren sich gegenseitig beschützen.' },
  'k2-armee3': { f: 'Armee', kann: 'Du schlägst sicher, auch ganz ohne Hilfe.' },
  'k2-boss': { f: 'Sicher schlagen', kann: 'Du weißt, was sicher ist und was nicht.' },
  // Kapitel 3
  'k3-bauern3': { f: 'Bauernkampf', kann: 'Du lässt deine Bauern zusammen laufen, damit sie sich beschützen.' },
  'k3-dame2': { f: 'Bauern stoppen', kann: 'Du stoppst Bauern, bevor sie unten ankommen.' },
  'k3-dame5': { f: 'Bauern stoppen', kann: 'Du behältst viele Bauern gleichzeitig im Blick.' },
  'k3-tuerme': { f: 'Zusammenspiel', kann: 'Deine Türme helfen sich gegenseitig.' },
  'k3-armee': { f: 'Figurenwahl', kann: 'Du überlegst bei jedem Zug, welche Figur ziehen soll.' },
  'k3-mini': { f: 'Mini-Partie', kann: 'Du gewinnst eine kleine Partie mit mehreren Figuren.' },
  'k3-baron': { f: 'Mini-Partie', kann: 'Du denkst in der Partie an die Züge deines Gegners.' },
  // Kapitel 4
  'k4-ziel': { f: 'Ziel angreifen', kann: 'Du greifst ein Ziel an, ohne draufzuziehen.' },
  'k4-koenig': { f: 'Sicherer König', kann: 'Du bringst den König über sichere Felder ans Ziel.' },
  'k4-abstand': { f: 'Könige auf Abstand', kann: 'Du weißt: Zwei Könige stehen nie direkt nebeneinander.' },
  'k4-duell': { f: 'Königsduell', kann: 'Du kommst mit deinem König am gegnerischen König vorbei.' },
  'k4-erkennen': { f: 'Schach erkennen', kann: 'Du erkennst, ob ein König im Schach steht.' },
  'k4-geben0': { f: 'Schach geben', kann: 'Du gibst mit jeder Figur Schach.' },
  'k4-geben1': { f: 'Sicheres Schach', kann: 'Du gibst ein Schach, bei dem deine Figur nicht geschlagen wird.' },
  'k4-geben2': { f: 'Sicheres Schach', kann: 'Du wählst die richtige Figur für ein sicheres Schach.' },
  'k4-flieht': { f: 'König wegziehen', kann: 'Du rettest den König, indem du ihn auf ein sicheres Feld ziehst.' },
  'k4-schlagen': { f: 'Angreifer schlagen', kann: 'Du rettest den König, indem du den Angreifer schlägst.' },
  'k4-dazwischen': { f: 'Dazwischenstellen', kann: 'Du rettest den König, indem du eine Figur dazwischenstellst.' },
  'k4-raus1': { f: 'Aus dem Schach', kann: 'Du findest den richtigen der drei Rettungswege.' },
  'k4-raus2': { f: 'Aus dem Schach', kann: 'Du findest alle Züge, die deinen König retten.' },
  'k4-boss': { f: 'Schach', kann: 'Du gibst sicheres Schach und rettest deinen König auf alle drei Arten.' },
  // Kapitel 5
  'k5-flucht': { f: 'Fluchtfelder', kann: 'Du findest alle Fluchtfelder des Königs.' },
  'k5-erkennen': { f: 'Matt erkennen', kann: 'Du unterscheidest Matt und Schach.' },
  'k5-grundreihe': { f: 'Grundreihenmatt', kann: 'Du erkennst das Grundreihenmatt und setzt es.' },
  'k5-treppe': { f: 'Treppenmatt', kann: 'Du setzt mit zwei Figuren ein Treppenmatt.' },
  'k5-kuss': { f: 'Kussmatt', kann: 'Du setzt mit der beschützten Dame ein Kussmatt.' },
  'k5-erstickt': { f: 'Ersticktes Matt', kann: 'Du findest das erstickte Matt mit dem Springer.' },
  'k5-leicht': { f: 'Matt mit Leichtfiguren', kann: 'Du setzt auch mit Springer oder Läufer matt.' },
  'k5-motive': { f: 'Mattbilder erkennen', kann: 'Du erkennst die Mattbilder und kannst sie benennen.' },
  'k5-pfad1-1': { f: 'Matt in 1', kann: 'Du findest das Matt in einem Zug.' },
  'k5-pfad1-2': { f: 'Matt in 1', kann: 'Du findest das Matt in einem Zug.' },
  'k5-pfad1-3': { f: 'Matt in 1', kann: 'Du findest das Matt in einem Zug.' },
  'k5-pfad2-1': { f: 'Matt in 1', kann: 'Du findest das Matt auch mit vielen Figuren auf dem Brett.' },
  'k5-pfad2-2': { f: 'Matt in 1', kann: 'Du findest das Matt auch mit vielen Figuren auf dem Brett.' },
  'k5-pfad2-3': { f: 'Matt in 1', kann: 'Du findest das Matt auch mit vielen Figuren auf dem Brett.' },
  'k5-pfad3-1': { f: 'Matt in 1', kann: 'Du findest das Matt auch in schweren Stellungen.' },
  'k5-pfad3-2': { f: 'Matt in 1', kann: 'Du findest das Matt auch in schweren Stellungen.' },
  'k5-pfad3-3': { f: 'Matt in 1', kann: 'Du findest das Matt auch mit Umwandlung.' },
  'k5-boss': { f: 'Matt in 1', kann: 'Du setzt in leichten und schweren Stellungen matt.' }
};

window.ABZEICHEN = [
  { id: 'feldkenner', icon: '🗺️', name: 'Feldkenner', text: 'Du kennst alle Feldnamen.', stationen: ['k1-brett1'] },
  { id: 'figuren', icon: '♟️', name: 'Figurenkenner', text: 'Du kennst die Züge aller Figuren.', stationen: ['k1-turm1', 'k1-laeufer1', 'k1-dame1', 'k1-koenig1', 'k1-springer1', 'k1-bauer1', 'k1-bauer2'] },
  { id: 'springer', icon: '🐴', name: 'Springerspezialist', text: 'Du springst mit dem Springer überall hin.', stationen: ['k1-springer1', 'k1-springer2'] },
  { id: 'faenger', icon: '🪤', name: 'Kluger Fänger', text: 'Du schlägst, ohne etwas zu verlieren.', stationen: ['k2-schlagen', 'k2-vorsicht1', 'k2-vorsicht2'] },
  { id: 'verteidigung', icon: '🛡️', name: 'Meister der Verteidigung', text: 'Du beschützt deine Figuren und deinen König.', stationen: ['k2-beschuetzt', 'k2-sicher', 'k4-flieht', 'k4-schlagen', 'k4-dazwischen'] },
  { id: 'tausch', icon: '⚖️', name: 'Tauschprofi', text: 'Du weißt, was eine Figur wert ist und ob ein Tausch sich lohnt.', stationen: ['k2-werte', 'k2-tausch'] },
  { id: 'arena', icon: '🏟️', name: 'Arenakämpfer', text: 'Du gewinnst die Mini-Partien der Arena.', stationen: ['k3-bauern3', 'k3-dame2', 'k3-dame5', 'k3-tuerme', 'k3-armee', 'k3-mini'] },
  { id: 'schach', icon: '⚔️', name: 'Schachgeber', text: 'Du gibst sicheres Schach.', stationen: ['k4-geben0', 'k4-geben1', 'k4-geben2'] },
  { id: 'matt', icon: '👑', name: 'Mattmeister', text: 'Du kennst die wichtigsten Mattbilder.', stationen: ['k5-grundreihe', 'k5-treppe', 'k5-kuss', 'k5-erstickt', 'k5-motive'] },
  { id: 'pfad', icon: '🧭', name: 'Pfadfinder', text: 'Du hast alle Matt-Aufgaben aus dem Schachpfad gelöst.', stationen: ['k5-pfad1-1', 'k5-pfad1-2', 'k5-pfad1-3', 'k5-pfad2-1', 'k5-pfad2-2', 'k5-pfad2-3', 'k5-pfad3-1', 'k5-pfad3-2', 'k5-pfad3-3'] }
];

// Orte 6–10 stehen noch nicht fest (Kapitel 6–10 in Planung)
window.TURNIER_ORTE = ['Katzendorf', 'Mäusehafen', 'Katzenarena', 'Königshof', 'Mattturm', '?', '?', '?', '?', '?'];
