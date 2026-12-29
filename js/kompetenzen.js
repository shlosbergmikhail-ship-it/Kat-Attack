// ===== Fähigkeiten, Abzeichen und Turnierpass =====
// KOMPETENZ: je Station die Fähigkeit (f, für Miras Trainingsplatz; höchstens eine Übung je Fähigkeit) und ein
// Kann-Satz, der nach dem Bestehen erscheint („Du kannst …“). So erfährt das Kind, WAS es gelernt hat, nicht nur DASS.
// ABZEICHEN: stehen für eine Fähigkeit; verdient, wenn alle genannten Stationen mindestens 2 Sterne haben.
// TURNIER_ORTE: ein Ort je Kapitel (seit 12.12.: dreizehn). Jede bestandene Kapitelprüfung gibt einen Stempel im Turnierpass.
window.KOMPETENZ = {
  // Kapitel 1
  'k1-turm1': { f: 'Turm', kann: 'Du weißt, wie der Turm zieht: gerade, so weit er will.' },
  'k1-brett1': { f: 'Feldnamen', kann: 'Du findest jedes Feld auf dem Brett: erst der Buchstabe, dann die Zahl.' },
  'k1-turm3': { f: 'Turm', kann: 'Du schlägst mit dem Turm mehrere Bauern nacheinander und planst voraus.' },
  'k1-laeufer1': { f: 'Läufer', kann: 'Du weißt, wie der Läufer zieht: schräg, immer auf seiner Farbe.' },
  'k1-laeufer3': { f: 'Läufer', kann: 'Du schlägst mit dem Läufer mehrere Bauern nacheinander und planst voraus.' },
  'k1-dame1': { f: 'Dame', kann: 'Du weißt, wie die Dame zieht: gerade und schräg.' },
  'k1-dame3': { f: 'Dame', kann: 'Du schlägst mit der Dame mehrere Bauern nacheinander und planst voraus.' },
  'k1-koenig1': { f: 'König', kann: 'Du weißt, wie der König zieht: ein Feld in jede Richtung.' },
  'k1-koenig4': { f: 'Sicherer König', kann: 'Du ziehst den König nie auf ein Feld, das angegriffen wird.' },
  'k1-springer1': { f: 'Springer', kann: 'Du weißt, wie der Springer springt: wie ein L, über alles drüber.' },
  'k1-springer2': { f: 'Springer-Wege', kann: 'Du findest mit dem Springer kurze Wege zu jedem Feld.' },
  'k1-erdbeben': { f: 'Großes Erdbeben', kann: 'Du bringst die Figuren mit richtigen Zügen in die Grundstellung zurück.' },
  'k1-nachbeben': { f: 'Nachbeben', kann: 'Du planst, welche Figur zuerst ziehen muss, damit die anderen durchkommen.' },
  'k1-springer-parken': { f: 'Pferde parken', kann: 'Du bringst den Springer mit wenigen Sprüngen auf jedes Feld.' },
  'k1-pferderennen': { f: 'Pferderennen', kann: 'Du springst mit dem Springer um die Wette und findest schnelle Wege.' },
  'k1-bauer1': { f: 'Bauer', kann: 'Du weißt, wie der Bauer zieht: vorwärts, am Anfang auch zwei Felder.' },
  'k1-bauer2': { f: 'Bauer schlägt schräg', kann: 'Du schlägst mit dem Bauern schräg nach vorn, auch mehrmals hintereinander.' },
  'k1-bauer-stopp': { f: 'Bauer blockiert', kann: 'Du weißt: Steht etwas vor dem Bauern, kommt er nicht weiter.' },
  'k1-bauer3': { f: 'Umwandlung', kann: 'Du weißt: Ein Bauer auf der letzten Reihe verwandelt sich.' },
  'k1-aufstellung': { f: 'Grundstellung', kann: 'Du kannst die Grundstellung aufbauen.' },
  'k2-nachtwache': { f: 'Felder bewachen', kann: 'Du stellst deine Figur so, dass sie auf mehrere Felder zugleich aufpasst.' },
  'k1-zaehlen': { f: 'Felder zählen', kann: 'Du zählst genau, auf wie viele Felder eine Figur ziehen kann.' },
  'k1-buchstaben': { f: 'Notation', kann: 'Du kennst die Buchstaben der Figuren: K, D, T, L, S.' },
  'k1-aufbau': { f: 'Stellung aufbauen', kann: 'Du baust eine Stellung auf, die in Buchstaben aufgeschrieben ist.' },
  // Labyrinthe und Zeitspiele (seit 21.12.: Hindernisse, Labyrinth hell, Labyrinth dunkel je Figur; Rennen Extra-Station)
  'k1-turm1b': { f: 'Turm', kann: 'Du findest mit dem Turm einen Weg um Kisten herum.' },
  'k1-turm-lab': { f: 'Wege planen', kann: 'Du findest mit dem Turm einen Weg durchs Labyrinth.' },
  'k1-koenig-thron': { f: 'Zum Thron', kann: 'Du gehst mit dem König Schritt für Schritt und schaust vorher, wo es sicher ist.' },
  'k1-turm-farbroller': { f: 'Großputz', kann: 'Du planst mit dem Turm lange Bahnen und kommst mit wenigen Zügen aus.' },
  'k1-laeufer1b': { f: 'Läufer', kann: 'Du findest mit dem Läufer einen Weg um Kisten herum.' },
  'k1-laeufer-lab': { f: 'Wege planen', kann: 'Du findest mit dem Läufer einen Weg durchs Labyrinth.' },
  'k1-laeufer-disco': { f: 'Katzen-Disco', kann: 'Du weißt: Jeder Läufer bleibt immer auf seiner Feldfarbe.' },
  'k1-dame1b': { f: 'Dame', kann: 'Du findest mit der Dame einen Weg um Kisten herum.' },
  'k1-dame2': { f: 'Wege planen', kann: 'Du findest mit der Dame einen Weg durchs Labyrinth.' },
  'k1-dame2d': { f: 'Im Kopf planen', kann: 'Du merkst dir einen Weg und ziehst die Dame im Dunkeln richtig.' },
  'k1-koenig1b': { f: 'König', kann: 'Du findest mit dem König einen Weg um Kisten herum.' },
  'k1-koenig3': { f: 'Wege planen', kann: 'Du findest mit dem König einen Weg durchs Labyrinth.' },
  'k1-turm2': { f: 'Schnell ziehen', kann: 'Du ziehst den Turm schnell und sicher.' },
  'k1-laeufer2': { f: 'Schnell ziehen', kann: 'Du ziehst den Läufer schnell und sicher.' },
  'k1-dame-rennen': { f: 'Schnell ziehen', kann: 'Du ziehst die Dame schnell und sicher.' },
  'k1-koenig2': { f: 'Vorausschauen', kann: 'Du ziehst den König schnell und sicher.' },
  'k1-kekse': { f: 'Buchstabenkekse', kann: 'Du planst Springerwege über mehrere Sprünge, auch mit Zwischensprüngen.' },
  'k1-boss': { f: 'Alle Figuren', kann: 'Du kennst die Züge aller sechs Figuren.' },
  // Kapitel 2
  'k2-was-schlagen': { f: 'Schlagen', kann: 'Du weißt: Zum Schlagen ziehst du auf das Feld der anderen Figur.' },
  'k2-schlagen': { f: 'Schlagen', kann: 'Du schlägst mit dem Turm: Du ziehst auf das Feld der schwarzen Figur.' },
  'k2-schlagen-laeufer': { f: 'Schlagen', kann: 'Du schlägst mit dem Läufer.' },
  'k2-schlagen-dame': { f: 'Schlagen', kann: 'Du schlägst mit der Dame.' },
  'k2-schlagen-springer': { f: 'Schlagen', kann: 'Du schlägst mit dem Springer.' },
  'k2-schlagen-bauer': { f: 'Schlagen', kann: 'Du schlägst mit dem Bauern schräg nach vorn.' },
  'k2-springer-fleiss': { f: 'Springer', kann: 'Du schlägst mit dem Springer mehrere Bauern nacheinander und planst voraus.' },
  'k2-koenig': { f: 'König schlägt', kann: 'Du schlägst mit dem König nur ungeschützte Figuren und ziehst nie auf ein angegriffenes Feld.' },
  'k2-angegriffen-kurz': { f: 'Angriffe sehen', kann: 'Du siehst, welche deiner Figuren angegriffen wird.' },
  'k2-beschuetzt-kurz': { f: 'Beschützt?', kann: 'Du siehst, welche Figur beschützt ist.' },
  'k2-angegriffen': { f: 'Angriffe sehen', kann: 'Du siehst, welche deiner Figuren angegriffen wird.' },
  'k2-beschuetzt': { f: 'Beschützt?', kann: 'Du siehst, welche Figur beschützt ist.' },
  'k2-angreifen': { f: 'Sicher angreifen', kann: 'Du greifst eine Figur an, ohne selbst geschlagen zu werden.' },
  'k2-kontrolle': { f: 'Felder erobern', kann: 'Du greifst ein Feld an, ohne dich in Gefahr zu bringen.' },
  'k2-werte': { f: 'Figurenwerte', kann: 'Du kennst die Werte der Figuren.' },
  'k2-sicher': { f: 'Figuren retten', kann: 'Du rettest eine angegriffene Figur: wegziehen oder beschützen.' },
  'k2-tausch': { f: 'Tauschen', kann: 'Du erkennst, ob sich ein Tausch lohnt.' },
  'k6-wippe': { f: 'Figuren wiegen', kann: 'Du vergleichst, welche Figur mehr wert ist.' },
  'k2-vorsicht1': { f: 'Vorsichtig schlagen', kann: 'Du schlägst, ohne eine eigene Figur zu verlieren.' },
  'k2-vorsicht2': { f: 'Vorsichtig schlagen', kann: 'Du findest auch Umwege, um sicher zu schlagen.' },
  'k2-armee1': { f: 'Armee', kann: 'Du schlägst eine ganze Armee, ohne etwas zu verlieren.' },
  'k2-armee2': { f: 'Armee', kann: 'Du erkennst, welche schwarzen Figuren sich gegenseitig beschützen.' },
  'k2-zuglesen': { f: 'Notation', kann: 'Du liest Züge wie Sf3 oder Lxe5 und spielst sie auf dem Brett.' },
  'k2-zugschreiben': { f: 'Notation', kann: 'Du schreibst Züge richtig auf, auch Schlagzüge.' },
  'k2-aepfel': { f: 'Springer', kann: 'Du springst mit zwei Seepferdchen wie mit Springern und schlägst, wenn es geht.' },
  'k2-bedroht': { f: 'Angriffe sehen', kann: 'Du siehst schnell, welche Figuren auf dem Brett bedroht sind.' },
  'k2-boss': { f: 'Schlagen', kann: 'Du schlägst mit jeder Figur, auch mit dem Bauern und dem König.' },
  // Kapitel 3
  'k3-bauernschlacht': { f: 'Bauernkampf', kann: 'Du holst dir mit deinen Bauern eine Dame und lässt sie dabei zusammen laufen.' },
  'k3-damejagd': { f: 'Bauern stoppen', kann: 'Du stoppst mit der Dame viele Bauern, bevor sie unten ankommen.' },
  'k3-tuerme': { f: 'Zusammenspiel', kann: 'Deine Türme helfen sich gegenseitig.' },
  'k3-springer': { f: 'Figurenwahl', kann: 'Du überlegst bei jedem Zug, ob Springer, Läufer oder Bauer ziehen soll.' },
  'k3-koenige': { f: 'Aktiver König', kann: 'Dein König kämpft mit, ohne auf ein angegriffenes Feld zu ziehen.' },
  'k3-fangen': { f: 'Figuren fangen', kann: 'Du fängst eine Figur, indem du ihr die Felder wegnimmst.' },
  'k3-torwart': { f: 'Felder bewachen', kann: 'Du schlägst Bauern rechtzeitig und stellst dich nie auf ein Feld, das sie angreifen.' },
  'k3-sturm': { f: 'Bauern führen', kann: 'Du lässt Bauern zusammen laufen und bringst einen durch, auch gegen Turm und Dame.' },
  'k3-kick': { f: 'Passwege', kann: 'Du erkennst, welche Figur den Ball am Hindernis vorbei zum Ziel spielen kann.' },
  'k3-baron': { f: 'Könige und Bauern', kann: 'Du gewinnst mit König und Bauern gegen Tatze und denkst dabei an ihre Züge.' },
  // Kapitel 4
  'k4-ziel': { f: 'Ziel angreifen', kann: 'Du greifst ein Ziel an, ohne draufzuziehen.' },
  'k4-koenig': { f: 'Sicherer König', kann: 'Du bringst den König über sichere Felder ans Ziel.' },
  'k4-fischduell': { f: 'Könige auf Abstand', kann: 'Du weißt: Zwei Könige stehen nie direkt nebeneinander.' },
  'k4-duell': { f: 'Königsduell', kann: 'Du kommst mit deinem König am gegnerischen König vorbei.' },
  'k4-duell2': { f: 'Königsduell', kann: 'Du erkennst Fehler des Gegners und nutzt sie sofort aus.' },
  'k4-erkennen': { f: 'Schach erkennen', kann: 'Du erkennst, ob ein König im Schach steht.' },
  'k4-geben0': { f: 'Schach geben', kann: 'Du gibst mit jeder Figur Schach.' },
  'k4-geben1': { f: 'Sicheres Schach', kann: 'Du gibst ein Schach, bei dem deine Figur nicht geschlagen wird.' },
  'k4-geben2': { f: 'Sicheres Schach', kann: 'Du wählst die richtige Figur für ein sicheres Schach.' },
  'k4-flieht': { f: 'König wegziehen', kann: 'Du rettest den König, indem du ihn auf ein sicheres Feld ziehst.' },
  'k4-schlagen': { f: 'Angreifer schlagen', kann: 'Du rettest den König, indem du den Angreifer schlägst.' },
  'k4-dazwischen': { f: 'Dazwischenstellen', kann: 'Du rettest den König, indem du eine Figur dazwischenstellst.' },
  'k4-raus1': { f: 'Aus dem Schach', kann: 'Du findest den richtigen der drei Rettungswege.' },
  'k4-jagd': { f: 'Sicheres Schach', kann: 'Du gibst dem König immer wieder ein sicheres Schach.' },
  'k4-raus2': { f: 'Aus dem Schach', kann: 'Du findest alle Züge, die deinen König retten.' },
  'k4-rochade': { f: 'Rochade', kann: 'Du kannst rochieren und weißt, wann es nicht erlaubt ist.' },
  'k4-ep': { f: 'En passant', kann: 'Du schlägst en passant und weißt, dass es nur sofort geht.' },
  'k4-notation': { f: 'Notation', kann: 'Du liest Züge mit +, 0-0, e.p. und Umwandlung.' },
  'k4-notation2': { f: 'Notation', kann: 'Du schreibst auch Schach, Rochade und Umwandlung richtig auf.' },
  'k4-boss': { f: 'Schach', kann: 'Du gibst sicheres Schach und rettest deinen König auf alle drei Arten.' },
  // Kapitel 5
  'k5-mattbilder': { f: 'Mattbilder', kann: 'Du kennst Grundreihenmatt, Todeskuss, Treppenmatt und Matt am Rand.' },
  'k5-flucht': { f: 'Fluchtfelder', kann: 'Du findest alle Fluchtfelder des Königs.' },
  'k5-mattfalle': { f: 'Matt bauen', kann: 'Du stellst eine Figur so auf, dass der König matt ist.' },
  'k5-turmsturm': { f: 'Matt in 1', kann: 'Du findest ein Matt in einem Zug auch, wenn die Zeit läuft.' },
  'k5-matt-schach': { f: 'Matt erkennen', kann: 'Du erkennst, ob ein König matt ist oder sich noch retten kann.' },
  'k5-erkennen': { f: 'Matt erkennen', kann: 'Du unterscheidest Matt, Patt und Schach.' },
  'k5-pattfalle': { f: 'Patt vermeiden', kann: 'Du setzt matt, ohne aus Versehen patt zu setzen.' },
  'k5-damen-1': { f: 'Damenmatt 1', kann: 'Du drängst den König mit der Dame an den Rand (Springerabstand).' },
  'k5-damen-2': { f: 'Damenmatt 2', kann: 'Du lässt dem König zwei Felder und vermeidest Patt.' },
  'k5-damen-3': { f: 'Damenmatt 3', kann: 'Du holst deinen König heran und setzt mit der Dame matt.' },
  'k5-damenmatt': { f: 'Damenmatt', kann: 'Du setzt mit König und Dame matt, auch ohne Hilfe.' },
  'k5-umwandlung': { f: 'Umwandlung', kann: 'Du wählst bei der Umwandlung die richtige Figur, auch einmal Turm oder Springer.' },
  'k5-seekadett': { f: 'Partie nachspielen', kann: 'Du spielst eine aufgeschriebene Partie Zug für Zug nach.' },
  'k5-oper': { f: 'Partie nachspielen', kann: 'Du spielst sogar eine lange Meisterpartie nach.' },
  'k5-kuss': { f: 'Todeskuss', kann: 'Du setzt mit der beschützten Dame matt: der Todeskuss (Kussmatt).' },
  'k5-erstickt': { f: 'Ersticktes Matt', kann: 'Du findest das erstickte Matt mit dem Springer.' },
  'k5-leicht': { f: 'Matt mit Leichtfiguren', kann: 'Du setzt auch mit Springer oder Läufer matt.' },
  'k5-motive': { f: 'Mattbilder erkennen', kann: 'Du erkennst die Mattbilder und kannst sie benennen.' },
  'k5-pfad1-1': { f: 'Matt in 1', kann: 'Du findest das Matt in einem Zug.' },
  'k5-mehr': { f: 'Matt in 1', kann: 'Du findest das Matt auch in schweren Stellungen mit vielen Figuren.' },
  // Kapitel 6
  'k6-preise': { f: 'Figurenwerte', kann: 'Du kennst die Werte: Bauer 1, Springer und Läufer 3, Turm 5, Dame 9.' },
  'k6-rechnen': { f: 'Material zählen', kann: 'Du zählst, wer mehr Material auf dem Brett hat.' },
  'k6-rechnen2': { f: 'Material zählen', kann: 'Du rechnest aus, um wie viel eine Seite vorn liegt.' },
  'k6-tausch': { f: 'Tausch bewerten', kann: 'Du erkennst, ob sich ein Tausch für dich lohnt.' },
  'k6-einkauf': { f: 'Werte rechnen', kann: 'Du stellst Figuren für einen bestimmten Wert zusammen.' },
  'k6-markt1': { f: 'Armee führen', kann: 'Du spielst mit deiner eigenen Armee und gewinnst Material.' },
  'k6-markt2': { f: 'Armee führen', kann: 'Du kaufst klug ein und schlägst Makrele mit gleich viel Material.' },
  'k6-boss': { f: 'Figurenwerte', kann: 'Du rechnest mit Figurenwerten wie ein Händler.' },
  // Kapitel 7
  'k7-gabelfeld1': { f: 'Gabel', kann: 'Du findest das Feld, von dem aus der Springer zwei Figuren angreift.' },
  'k7-springer': { f: 'Springergabel', kann: 'Du findest Springergabeln und gewinnst damit Material.' },
  'k7-familie': { f: 'Familienschach', kann: 'Du erkennst Familienschach: König, Dame und Turm auf einmal.' },
  'k7-bauer': { f: 'Bauerngabel', kann: 'Du gabelst mit dem Bauern.' },
  'k7-gabelfeld2': { f: 'Damengabel', kann: 'Du findest das Gabelfeld für die Dame.' },
  'k7-dame': { f: 'Damengabel', kann: 'Du findest Damengabeln, ohne die Dame zu verlieren.' },
  'k7-linie': { f: 'Gabel', kann: 'Du gabelst auch mit Läufer und Turm.' },
  'k7-mix': { f: 'Gabel', kann: 'Du findest Gabeln mit Springer, Bauer und Dame, auch Familienschach.' },
  'k7-boss': { f: 'Doppelangriff', kann: 'Du gewinnst Material mit einem Doppelangriff.' },
  // Kapitel 8
  'k8-spiessfeld': { f: 'Spieß', kann: 'Du stellst einen Spieß auf: vorne die wertvollere Figur, dahinter die nächste.' },
  'k8-spiess': { f: 'Spieß', kann: 'Du gewinnst Material mit einem Spieß, auch mit Schach.' },
  'k8-fesselfeld': { f: 'Fesselung', kann: 'Du fesselst eine Figur an eine wertvollere.' },
  'k8-fessel': { f: 'Fesselung', kann: 'Du gewinnst eine gefesselte Figur.' },
  'k8-abzug': { f: 'Abzug', kann: 'Du nutzt einen Abzug für einen doppelten Angriff.' },
  'k8-mix': { f: 'Taktik', kann: 'Du erkennst Spieß und Fesselung.' },
  'k8-matt2': { f: 'Matt in 2', kann: 'Du findest Matt in 2 Zügen.' },
  'k8-matt2b': { f: 'Matt in 2', kann: 'Du findest auch schwere Matt-in-2-Aufgaben.' },
  'k8-boss': { f: 'Spieß und Fesselung', kann: 'Du gewinnst Figuren mit Spieß und Fesselung.' },
  // Kapitel 9
  'k9-remis': { f: 'Remis', kann: 'Du erkennst Patt und zu wenig Material.' },
  'k9-regeln': { f: 'Remis', kann: 'Du kennst Dauerschach, Stellungswiederholung, 50-Züge-Regel und Remisangebot.' },
  'k9-dauerschach': { f: 'Dauerschach', kann: 'Du rettest eine verlorene Partie mit Dauerschach.' },
  'k9-schwarz-matt': { f: 'Schwarz am Zug', kann: 'Du setzt auch mit Schwarz matt, auf dem umgedrehten Brett.' },
  'k9-schwarz-gabel': { f: 'Schwarz am Zug', kann: 'Du findest auch mit Schwarz eine Gabel.' },
  'k9-alleschach': { f: 'Genau hinschauen', kann: 'Du findest alle Schachgebote in einer Stellung.' },
  'k9-boss': { f: 'Remis', kann: 'Du weißt, wann eine Partie remis ist.' },
  // Kapitel 10
  'k10-regeln': { f: 'Eröffnung', kann: 'Du kennst die drei goldenen Regeln der Eröffnung.' },
  'k10-schaefer': { f: 'Eröffnung', kann: 'Du wehrst das Schäfermatt ab und erkennst es.' },
  'k10-damenmatt': { f: 'Damenmatt', kann: 'Du setzt mit König und Dame matt, ganz ohne Hilfe, auch lange nach dem Damenschloss.' },
  'k10-turm-1': { f: 'Turmmatt 1', kann: 'Du kastest den König mit dem Turm ein.' },
  'k10-turm-2': { f: 'Turmmatt 2', kann: 'Du nutzt Opposition und Wartezug.' },
  'k10-turm-3': { f: 'Turmmatt 3', kann: 'Du setzt den König am Rand mit König und Turm matt.' },
  'k10-turmmatt': { f: 'Turmmatt', kann: 'Du setzt mit König und Turm matt, auch ohne Hilfe.' },
  'k10-quadrat': { f: 'Quadratregel', kann: 'Du weißt mit der Quadratregel, ob ein Bauer durchläuft.' },
  'k10-viertel': { f: 'Turnier: erste Runde', kann: 'Du gewinnst eine ganze Partie gegen Makrele.' },
  'k10-halb': { f: 'Turnier: zweite Runde', kann: 'Du gewinnst eine ganze Partie gegen Trainerin Tatze.' },
  'k10-partie': { f: 'Turniersieg', kann: 'Du gewinnst das Finale gegen den Baron und damit das Große Katzenturnier.' },
  'k10-boss': { f: 'Turnier', kann: 'Du hast das Große Katzenturnier gewonnen.' },
  'k10-diplom': { f: 'Bauerndiplom', kann: 'Du hast die Probe zum Bauerndiplom gemacht.' },
  'k5-boss': { f: 'Mattturm-Prüfung', kann: 'Du findest das Matt in einem Zug.' },
  'k5-matt-turm': { f: 'Matt mit dem Turm', kann: 'Du setzt mit dem Turm matt.' },
  'k5-matt-laeufer': { f: 'Matt mit dem Läufer', kann: 'Du setzt mit dem Läufer matt.' },
  'k5-matt-dame': { f: 'Matt mit der Dame', kann: 'Du setzt mit der Dame matt.' },
  'k5-matt-springer': { f: 'Matt mit dem Springer', kann: 'Du setzt mit dem Springer matt.' },
  'k5-matt-bauer': { f: 'Matt mit dem Bauern', kann: 'Du setzt mit einem Bauern matt.' },
  'k5b-mattbilder': { f: 'Mattbilder erkennen', kann: 'Du setzt matt und erkennst Grundreihenmatt, Todeskuss und Treppenmatt.' },
  'k5b-boss': { f: 'Mattturm II', kann: 'Du setzt mit verschiedenen Figuren in einem Zug matt.' },
  'kt-treppe': { f: 'Riegel und Schubs', kann: 'Du baust mit Riegel-Turm und Schubs-Turm eine Treppe zum Rand.' },
  'kt-gefahr': { f: 'Turm in Gefahr', kann: 'Kommt der König einem Turm zu nahe, ziehst du ihn ans andere Ende.' },
  'kt-ganz': { f: 'Die ganze Treppe', kann: 'Du setzt mit zwei Türmen von Anfang an matt.' },
  'kt-allein': { f: 'Drei Treppen allein', kann: 'Du setzt mit zwei Türmen matt, von jedem Rand aus und ohne Hilfe.' },
  'kt-zwei': { f: 'Treppenmatt in 2', kann: 'Du setzt mit zwei Türmen in 2 Zügen matt, auch wenn ein Turm in Gefahr ist.' },
  'k8-gefesselt': { f: 'Gefesselt', kann: 'Du erkennst, wenn deine eigene Figur gefesselt ist und nicht ziehen darf.' },
  'k8-welches': { f: 'Spieß oder Fesselung', kann: 'Du unterscheidest Spieß und Fesselung.' },
  'k2-zaehlen-kurz': { f: 'Felder zählen', kann: 'Du zählst, auf wie viele Felder eine Figur aufpasst.' },
  'k4-wege-kurz': { f: 'Alle Wege', kann: 'Du findest alle Züge, die deinen König aus dem Schach retten.' },
  'k5-umwandlung-kurz': { f: 'Umwandlung', kann: 'Du wählst bei der Umwandlung die richtige Figur: Turm gegen Patt, Springer fürs Matt.' },
  'kc-mira': { f: 'Training mit Mira', kann: 'Du spielst ganze Partien gegen Mira, die stärker ist als Krümel.' },
  'kl-generalprobe': { f: 'Generalprobe', kann: 'Du spielst eine ganze Partie gegen Mira wie im Turnier.' },
  'kl-wiederholung': { f: 'Wiederholung', kann: 'Du kannst alle Aufgaben aus dem Bauerndiplom: Felder zählen, Königszüge, Wege aus dem Schach, Umwandlung, Matt in 2.' },
  'kt-boss': { f: 'Treppenmatt allein', kann: 'Du setzt mit zwei Türmen von Anfang an matt, ganz ohne Hilfe.' },
  'kd-boss': { f: 'Damenmatt-Prüfung', kann: 'Du setzt mit König und Dame matt, ganz allein.' },
  'kc-platz': { f: 'Am Brett', kann: 'Du weißt, wie eine ganze Partie abläuft.' },
  'kc-partie': { f: 'Erste ganze Partie', kann: 'Du hast deine erste ganze Schachpartie gespielt.' },
  'k4-rochade2': { f: 'Rochade für Profis', kann: 'Du kennst auch die Sonderfälle der Rochade.' },
  'k1-brett2': { f: 'Feldnamen', kann: 'Du findest Felder schnell nach ihrem Namen.' },
  'kc-partiebuch': { f: 'Partiebuch', kann: 'Du findest die Felder deiner eigenen Züge: e2 → e4.' },
  'kl-boss': { f: 'Bereit fürs Turnier', kann: 'Du findest Felder nach ihrem Namen und kennst Rochade und en passant.' },
  'kc-frei': { f: 'Revanche', kann: 'Du spielst ganze Partien gegen Krümel.' }
};

window.ABZEICHEN = [
  { id: 'figuren', icon: '♟️', name: 'Figurenkenner', text: 'Du kennst die Züge aller Figuren.', stationen: ['k1-turm1', 'k1-laeufer1', 'k1-dame1', 'k1-koenig1', 'k1-springer1', 'k1-bauer1', 'k1-bauer3'] },
  { id: 'springer', icon: '🐴', name: 'Springerspezialist', text: 'Du springst mit dem Springer überall hin.', stationen: ['k1-springer1', 'k1-springer2'] },
  { id: 'faenger', icon: '🪤', name: 'Kluger Fänger', text: 'Du schlägst mit jeder Figur, auch mit dem König.', stationen: ['k2-schlagen', 'k2-schlagen-laeufer', 'k2-schlagen-dame', 'k2-koenig', 'k2-schlagen-springer', 'k2-schlagen-bauer'] }, // Vorsicht 1/2 im Parkplatz (9.12.)
  { id: 'verteidigung', icon: '🛡️', name: 'Meister der Verteidigung', text: 'Du beschützt deine Figuren und deinen König.', stationen: ['k4-flieht', 'k4-schlagen', 'k4-dazwischen'] }, // Beschützt/In Sicherheit im Parkplatz (9.12.)
  { id: 'tausch', icon: '⚖️', name: 'Tauschprofi', text: 'Du weißt, was eine Figur wert ist und ob ein Tausch sich lohnt.', stationen: ['k2-werte', 'k2-tausch'] },
  { id: 'arena', icon: '🏟️', name: 'Arenakämpfer', text: 'Du gewinnst die Mini-Partien der Arena.', stationen: ['k3-bauernschlacht', 'k3-damejagd', 'k3-tuerme', 'k3-springer', 'k3-koenige'] },
  { id: 'schach', icon: '⚔️', name: 'Schachgeber', text: 'Du gibst sicheres Schach.', stationen: ['k4-geben0', 'k4-geben1'] },
  { id: 'matt', icon: '👑', name: 'Mattmeister', text: 'Du kennst die wichtigsten Mattbilder.', stationen: ['k5-mattbilder'] },
  { id: 'treppe', icon: '🪜', name: 'Treppenbauer', text: 'Du setzt mit zwei Türmen matt, Stufe für Stufe.', stationen: ['kt-treppe', 'kt-gefahr', 'kt-boss'] },
  { id: 'einkasten', icon: '📦', name: 'Damenmatt-Profi', text: 'Du setzt mit König und Dame matt, auch ohne Hilfe.', stationen: ['k5-damen-1', 'k5-damen-2', 'k5-damen-3', 'k5-damenmatt'] },
  { id: 'haendler', icon: '🐟', name: 'Fischhändler', text: 'Du kennst die Werte der Figuren und tauschst klug.', stationen: ['k6-preise', 'k6-rechnen2', 'k6-tausch', 'k6-einkauf'] },
  { id: 'gabel', icon: '🤹', name: 'Gabelmeister', text: 'Du greifst zwei Figuren auf einmal an.', stationen: ['k7-springer', 'k7-bauer', 'k7-dame'] },
  { id: 'linien', icon: '🔭', name: 'Linienseher', text: 'Du siehst Spieß und Fesselung.', stationen: ['k8-spiess', 'k8-fessel'] },
  { id: 'retter', icon: '🛟', name: 'Retter', text: 'Du rettest schwierige Partien und kennst alle Remis-Regeln.', stationen: ['k9-remis', 'k9-regeln', 'k9-dauerschach'] },
  { id: 'diplom', icon: '🎓', name: 'Bereit fürs Diplom', text: 'Du hast das Probe-Bauerndiplom bestanden.', stationen: ['k10-diplom'] },
  { id: 'pfad', icon: '🧭', name: 'Pfadfinder', text: 'Du hast alle Matt-Aufgaben aus dem Schachpfad gelöst.', stationen: ['k5-pfad1-1'] },
  { id: 'feldkenner', icon: '🗺️', name: 'Feldkenner', text: 'Du kennst alle Feldnamen.', stationen: ['k1-brett1'] },
  { id: 'schreiber', icon: '✍️', name: 'Schachschreiber', text: 'Du liest und schreibst Schachzüge wie ein Turnierspieler.', stationen: ['k1-buchstaben', 'k1-aufbau', 'k2-zuglesen', 'k2-zugschreiben', 'k4-notation', 'k4-notation2'] },
  { id: 'sonderregeln', icon: '🏰', name: 'Regelkenner', text: 'Du kennst Rochade, en passant und Umwandlung.', stationen: ['k4-rochade', 'k4-ep', 'k1-bauer3'] } // Lehrkraft 14.12.: diese drei Abzeichen gehören zu den Stationen im Turnierlager
];

// Lehrkraft 19.12.: Die Abzeichen „Matt in 2“ (k8-matt2) und „Turmmatt-Profi“ (k10-turm-1 … k10-turmmatt) sind entfernt;
// die Stationen liegen im Parkplatz und bleiben für die Schachuniversität erhalten.

// Ein Ort je Kapitel, in der Reihenfolge der Kapitel (seit 12.12. mit Katzentreppe und Damenschloss)
window.TURNIER_ORTE = ['Katzendorf', 'Mäusehafen', 'Katzenarena', 'Königshof', 'Mattturm', 'Schachcafé', 'Katzentreppe', 'Damenschloss', 'Fischmarkt', 'Zirkuswiese', 'Sternwarte', 'Nebelwald', 'Großes Turnier'];

// Orden (UX-Konzept 1, Lehrkraft 12.12.: Orden statt Stempel). Seit 19.12. (Stern der fünf Orden) elf Orden: sechs auf dem
// Pflichtweg und je einer für die fünf Sternorte; Schachcafé, Mattturm II und Turnierlager haben keinen. Ein Orden gehört
// dem Kind, sobald die Kapitelprüfung bestanden ist. Namen für Katzentreppe und Damenschloss: Lehrkraft 19.12.
// Titel: [Kater, Katze]. Symbol vorerst als Schriftzeichen, bis es die Ordensbilder gibt.
window.ORDEN = [
  { kap: 'k1', ort: 'Katzendorf', titel: ['Figurenkenner', 'Figurenkennerin'], symbol: '♞', kann: 'Ich kenne alle Figuren und weiß, wie sie ziehen.' },
  { kap: 'k2', ort: 'Mäusehafen', titel: ['Brettwächter', 'Brettwächterin'], symbol: '🛡️', kann: 'Ich schlage mit jeder Figur. Mein König schlägt nur, was nicht beschützt ist.' },
  { kap: 'k3', ort: 'Katzenarena', titel: ['Duellant', 'Duellantin'], symbol: '⚔️', kann: 'Ich spiele kleine Partien und achte darauf, was mein Gegner vorhat.' },
  { kap: 'k4', ort: 'Königshof', titel: ['Königswächter', 'Königswächterin'], symbol: '👑', kann: 'Ich gebe Schach und rette meinen König aus dem Schach.' },
  { kap: 'k5', ort: 'Mattturm', titel: ['Mattjäger', 'Mattjägerin'], symbol: '#', kann: 'Ich erkenne Matt und setze in einem Zug matt.' },
  { kap: 'k6', ort: 'Fischmarkt', titel: ['Tauschmeister', 'Tauschmeisterin'], symbol: '⚖️', kann: 'Ich weiß, was die Figuren wert sind, und tausche klug.' },
  { kap: 'k5t', ort: 'Katzentreppe', titel: ['Turmmeister', 'Turmmeisterin'], symbol: '🪜', kann: 'Ich setze mit zwei Türmen matt, Stufe für Stufe.' },
  { kap: 'k5d', ort: 'Damenschloss', titel: ['Kronenhüter', 'Kronenhüterin'], symbol: '♛', kann: 'Ich setze mit König und Dame matt und vermeide das Patt.' },
  { kap: 'k7', ort: 'Zirkuswiese', titel: ['Gabelmeister', 'Gabelmeisterin'], symbol: '⚡', kann: 'Ich greife zwei Figuren auf einmal an.' },
  { kap: 'k8', ort: 'Sternwarte', titel: ['Taktiker', 'Taktikerin'], symbol: '👁️', kann: 'Ich finde Spieß und Fesselung.' },
  { kap: 'k9', ort: 'Nebelwald', titel: ['Rettungskünstler', 'Rettungskünstlerin'], symbol: '∞', kann: 'Ich rette schwierige Stellungen ins Remis.' }
];
// Vier feste Kätzchen (UX-Konzept 1). Vorerst nur Farbe und Name, die Bilder kommen mit der Grafik.
// Lehrkraft 21.12.: Erinnerungsstücke aus den Orten, „damit das Kind eine emotionale Bindung hat“. Wer einen Ort schafft,
// bekommt von der Katze des Ortes ein Geschenk. Im Schrank kann das Kätzchen es tragen: je Platz (Kopf, Augen, Hals, Pfote)
// ein Stück. Bis die Bilder aus Scenario kommen, stehen Zeichen (Emoji) dafür. Die Sätze enthalten keinen Spitznamen (Aufnahme).
const MONOKEL = '<svg viewBox="0 0 44 42" width="1em" height="1em" aria-hidden="true"><circle cx="31" cy="15" r="9.5" fill="rgba(255,255,255,.35)" stroke="#C9A227" stroke-width="3"/><path d="M31 23.5 Q30 33 18 38" stroke="#C9A227" stroke-width="1.8" fill="none"/></svg>';
window.ERINNERUNGEN = [
  { kap: 'k1', woher: 'aus dem Katzendorf', id: 'brezel', slot: 'pfote', symbol: '🥨', name: 'Glücksbrezel', von: 'brezel', satz: 'Deine Glücksbrezel! Die ist für den Schrank. Ja, ich weiß, wie gut die riecht. Trotzdem.' },
  { kap: 'k2', woher: 'aus dem Mäusehafen', id: 'muetze', slot: 'kopf', symbol: '🧢', name: 'Matrosenmütze', von: 'flosse', satz: 'Wer den Hafen rettet, gehört zur Mannschaft. Hier ist deine Matrosenmütze!' },
  { kap: 'k3', woher: 'aus der Katzenarena', id: 'schleife', slot: 'hals', symbol: '🎀', name: 'Arenaschleife', von: 'tatze', satz: 'Hier, die rote Schleife! Damit ich dich auf der Tribüne gleich finde.' },
  { kap: 'k4', woher: 'vom Königshof', id: 'krone', slot: 'kopf', symbol: '👑', name: 'Kleine Krone', von: 'koenigin', satz: 'Eine kleine Krone für dich. Bei dir ist ein König in guten Pfoten.' },
  { kap: 'k5', woher: 'aus dem Mattturm', id: 'laterne', slot: 'pfote', symbol: '🏮', name: 'Turmlaterne', von: 'wolke', satz: 'Meine kleine Laterne für dich. Manchmal fehlt nur ein bisschen Licht, dann sieht man das Matt.' },
  { kap: 'k5c', woher: 'aus dem Schachcafé', id: 'halstuch', slot: 'hals', symbol: '🧣', name: 'Rotes Halstuch', von: 'kruemel', satz: 'Ein Halstuch wie meins! Jetzt sieht jeder, dass wir Freunde sind.' },
  { kap: 'k5b', woher: 'aus dem Mattturm II', id: 'rolle', slot: 'pfote', symbol: '📜', name: 'Mattbilder-Rolle', von: 'wolke', satz: 'Grundreihe, Todeskuss und Treppe. Der ganze Mattturm passt auf diese kleine Rolle.' },
  { kap: 'k6', woher: 'vom Fischmarkt', id: 'fisch', slot: 'hals', symbol: '🐟', name: 'Fischanhänger', von: 'makrele', satz: 'Der Fisch zum Umhängen geht aufs Haus. Und falls jemand fragt, der ist unverkäuflich.' },
  { kap: 'k7', woher: 'von der Zirkuswiese', id: 'zirkushut', slot: 'kopf', symbol: '🎩', name: 'Zirkushut', von: 'pirouette', satz: 'Einmal den Hut ab vor dir! Hier, behalt ihn gleich.' },
  { kap: 'k5t', woher: 'von der Katzentreppe', id: 'schluessel', slot: 'pfote', symbol: '🗝️', name: 'Turmschlüssel', von: 'wolke', satz: 'Der Schlüssel zu meinem Turm. Du bist die Treppe ganz hinaufgekommen. Komm jederzeit wieder!' },
  { kap: 'k5d', woher: 'aus dem Damenschloss', id: 'kette', slot: 'hals', symbol: '📿', name: 'Perlenkette', von: 'koenigin', satz: 'Eine Perlenkette aus dem Damenschloss. Für jemanden, der die Dame so sicher führt.' },
  { kap: 'k8', woher: 'aus der Sternwarte', id: 'brille', slot: 'augen', symbol: '👓', name: 'Sternenbrille', von: 'komet', satz: 'Meine Ersatzbrille für dich! Falls du die andere siehst … sag Bescheid.' },
  { kap: 'k9', woher: 'aus dem Nebelwald', id: 'klee', slot: 'pfote', symbol: '🍀', name: 'Glücksklee', von: 'moos', satz: 'Vier Blätter. Das vierte hab ich auch erst beim zweiten Hinsehen entdeckt.' },
  { kap: 'kl', woher: 'aus dem Turnierlager', id: 'startkarte', slot: 'pfote', symbol: '🎫', name: 'Startkarte', von: 'mira', satz: 'Deine Startkarte. Heb sie gut auf, auch nach dem Turnier.' },
  { kap: 'k10', woher: 'vom Großen Katzenturnier', id: 'monokel', slot: 'augen', symbol: MONOKEL, name: 'Monokel des Barons', von: 'baron', satz: 'Mein Monokel für dich. Vielleicht siehst du damit die Gabel, die ich übersehen hab.' }
];
window.ERINNERUNG_PLATZ = { kopf: 'Kopf', augen: 'Augen', hals: 'Hals', pfote: 'Pfote' };

// Lehrkraft 24.12.: Jedes Kätzchen hat eine Rasse; ihr Wesen (zug) bestimmt, wie es in der Geschichte reagiert (kz in js/story.js)
// Johannes und Mike 28.12.: sechs Kätzchen im Papier-Stil der anderen Katzen, mit neutralen Namen. Mädchen oder Junge wählt das Kind
// (progress.kaetzchen.geschlecht 'w' oder 'm'). `alt` = Geschlecht des alten Kätzchens mit dieser Kennung, gilt für Spielstände von vorher.
window.KAETZCHEN = [
  { id: 'rot', alt: 'm', name: 'rotbraun', rasse: 'Toyger', zug: 'mutig und verspielt', wesen: 'Wirbelwind', satz: 'Springt los und denkt danach. Verlieren ist doof, aber nur kurz.', spruch: 'Zack, und schon bin ich da!', farbe: '#B8431D' },
  { id: 'grau', alt: 'm', name: 'dreifarbig', rasse: 'Britisch Kurzhaar', zug: 'ruhig und verfressen', wesen: 'Schleckermaul', satz: 'Lässt sich von nichts hetzen, nicht einmal vom Baron.', spruch: 'Erst ein Keks, dann der König.', farbe: '#E08A2B' },
  { id: 'sw', alt: 'w', name: 'creme mit dunkler Maske', rasse: 'Siam', zug: 'klug und selbstsicher', wesen: 'Schlaukopf', satz: 'Hat zu allem eine Theorie und liegt manchmal herrlich daneben.', spruch: 'War mir gleich klar!', farbe: '#3E2A20' },
  { id: 'creme', alt: 'w', name: 'sandfarben', rasse: 'Singapura', zug: 'schüchtern und neugierig', wesen: 'Spürnase', satz: 'Ganz klein, mit riesigen Augen. Muss alles ganz genau wissen.', spruch: 'Was ist denn hinter der Kiste da?', farbe: '#D9B77C' },
  { id: 'weiss', name: 'weiß', rasse: 'Türkisch Angora', zug: 'verträumt und fantasievoll', wesen: 'Wolkengucker', satz: 'Sieht im Springer ein echtes Pferd und hat plötzlich die beste Idee.', spruch: 'Oh, war ich dran?', farbe: '#F4F1FA' },
  { id: 'plauder', name: 'schwarz-weiß', rasse: 'Orientalisch Kurzhaar', zug: 'gesprächig und lustig', wesen: 'Plaudertasche', satz: 'Hört mit den Riesenohren alles und erzählt es sofort weiter. Meist mit einem Witz.', spruch: 'Psst! Ich hab da was gehört!', farbe: '#2E2A2A' }
];

// Lehrkraft 22.12.: Die Stufen einer aufgeteilten Station (Kapitel 2, `basis`) üben dieselbe Fähigkeit wie Stufe 1
(window.KAPITEL2 ? window.KAPITEL2.stationen : []).forEach(st => {
  if (st.basis && st.id !== st.basis && window.KOMPETENZ[st.basis] && !window.KOMPETENZ[st.id]) window.KOMPETENZ[st.id] = window.KOMPETENZ[st.basis];
});
