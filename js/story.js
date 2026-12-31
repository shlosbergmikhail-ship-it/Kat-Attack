// ===== Geschichte: Szenen am Kapitelanfang, vor der Prüfung und am Kapitelende =====
// Jede Szene: 2–3 Bilder mit Sprechblase. `bild` ist der feste Dateiname (bilder/<bild>.webp, später aus Scenario),
// `motiv` beschreibt das Bild für die Grafikliste. Kein Text im Bild – der Text steht in der Sprechblase.
// Seit 1.12.2026 roter Faden: das Große Katzenturnier. Jede Kapitelprüfung gibt einen Orden (seit 12.12. Orden statt Stempel).
// Audit 19.12.: Solange die Bilder fehlen, beschreiben die Texte selbst, was gezeigt wird (kein „Siehst du …?“).
// Fehlerliste 18.12. (T1, T2): durchgehend „Orden“. Seit 19.12. (Stern der fünf Orden): elf Orden, sechs auf dem Pflichtweg und
// fünf in den Sternorten. Die Sternorte sind in beliebiger Reihenfolge spielbar, ihre Szenen verweisen deshalb auf keinen anderen Ort.
// Seit dem Testbericht: In jedem Ort gibt es eine Katze, der der Baron Ärger gemacht hat. Sie gibt die Prüfung, ihr Dank ist der Orden.
// Mira war früher dreimal Turniersiegerin; der Baron gewinnt, seit sie nicht mehr spielt, und fürchtet jeden Neuling.
// Lehrkraft 20.12.: Krümel ist eine kleine, freche Hafenmaus. Er taucht im Katzendorf auf, lernt von da an mit dem Kind,
// macht die typischen Fehler zuerst (Mira oder die Ortskatze erklärt) und wird mit jedem Ort besser. Im Turnier spielt er
// als erste Maus mit (Wildcard der Königin) und verliert gegen den Baron.
// `figur` beschreibt die Sprecher für die Grafikliste (Kopfbild = bild).
window.SPRECHER = {
  mira: { name: 'Meisterin Mira', kurz: 'M', farbe: '#7a6a9e', bild: 'kopf-mira', figur: 'alte, freundliche Katze mit Brille und Schal; früher dreimal Siegerin des Großen Katzenturniers' },
  baron: { name: 'Baron von Schnurr', kurz: 'B', farbe: '#a0673a', bild: 'kopf-baron', figur: 'eingebildeter Adelskater mit Monokel und Weste; Turniersieger, seit Mira nicht mehr spielt' },
  brezel: { name: 'Bäckerin Brezel', kurz: 'Br', farbe: '#c58b4a', bild: 'kopf-brezel', figur: 'rundliche, gemütliche Katze mit weißer Schürze und Mehl auf der Nase (Katzendorf)' },
  flosse: { name: 'Kapitän Flosse', kurz: 'F', farbe: '#3f6f8f', bild: 'kopf-flosse', figur: 'alter, wettergegerbter Seekater mit Kapitänsmütze und gestreiftem Pulli (Mäusehafen)' },
  tatze: { name: 'Trainer Tatze', kurz: 'T', farbe: '#4f8a4f', bild: 'kopf-tatze', figur: 'muskulöser, sportlicher Kater mit neongelbem Stirnband, kariertem Handtuch um die Schultern und Trillerpfeife (Katzenarena)' },
  koenigin: { name: 'Königin Samtpfote', kurz: 'K', farbe: '#b08a2e', bild: 'kopf-koenigin', figur: 'elegante Abessinierkatze mit Krone, goldenem Halskragen und violettem Mantel (Königshof)' },
  moos: { name: 'Förster Moos', kurz: 'Mo', farbe: '#4f7a3a', bild: 'kopf-moos', figur: 'riesige, stille alte Waldkatze, fast wie ein Bär, mit tief gezogenem grünem Filzhut, Moos und Pilzen im geflochtenen Bart, Rotkehlchen auf dem Hut und Laterne (Nebelwald)' },
  komet: { name: 'Professorin Komet', kurz: 'Ko', farbe: '#3b4f9c', bild: 'kopf-komet', figur: 'kleine, zerstreute Sternenforscherin mit explodierter weißer Mähne, riesiger runder Brille, zu langem Sternenmantel, roter Fliege und Fernrohr auf dem Rücken (Sternwarte)' },
  pirouette: { name: 'Akrobatin Pirouette', kurz: 'Pi', farbe: '#c2477a', bild: 'kopf-pirouette', figur: 'sehr große, sehr dünne, stolze Siamkatze im pinken Trikot mit Rüschenkragen und Feder, balanciert auf einem Bein auf dem Zirkusball, jongliert mit zwei Bällen (Zirkuswiese)' },
  makrele: { name: 'Fischhändler Makrele', kurz: 'Ma', farbe: '#2f8a86', bild: 'kopf-makrele', figur: 'kräftige, laute Schildpattkatze mit Kopftuch, nasser Schürze, gelben Gummistiefeln, Megafon und Fischkorb auf der Schulter (Fischmarkt)' },
  kruemel: { name: 'Krümel', kurz: 'Kr', farbe: '#d08a3c', bild: 'kopf-kruemel', figur: 'kleine, freche Hafenmaus mit rotem Halstuch aus dem Mäusehafen; lernt von Anfang an mit der neuen Katze Schach und wird dabei immer besser' },
  wolke: { name: 'Turmwächterin Wolke', kurz: 'W', farbe: '#6f7f99', bild: 'kopf-wolke', figur: 'kugelrunde, uralte, verschlafene weiße Perserkatze mit Mütze, Sternentuch und Laterne an einem riesigen krummen Stab (Mattturm)' }
};
// Lehrkraft 22.12.2026: gezeichnete Gesichter statt der Buchstaben, sobald es ein Kopfbild gibt (bilder/kopf-….png). Seit 24.12. haben alle zwölf Figuren eins
['mira', 'kruemel', 'baron', 'brezel', 'flosse', 'tatze', 'koenigin', 'wolke', 'makrele', 'pirouette', 'komet', 'moos'].forEach(k => { if (window.SPRECHER[k]) window.SPRECHER[k].gesicht = true; });
window.kopfStil = (sp, k1) => (k1 && sp && sp.gesicht ? `background:#fbf0df url(bilder/${sp.bild}.png?v=${sp.bild === 'kopf-flosse' ? 5 : /tatze/.test(sp.bild) ? 7 : /koenigin|brezel|wolke/.test(sp.bild) ? 4 : 3}) center/cover no-repeat` : `background:${(sp || {}).farbe || '#777'}`);
window.kopfText = (sp, k1) => (k1 && sp && sp.gesicht ? '' : (sp || {}).kurz || '');
// Lehrkraft 24.12.: Das gewählte Kätzchen spielt in jeder Szene mit. `kz`: Pose (bilder/kz-<kätzchen>-<pose>.webp; „sitzt“ = Auswahlbild), x = linker Rand
// in Prozent, dreh = schaut nach links, breit = Platz für den Ausruf in Prozent, h = Höhe in Prozent, steg = Holzsteg unter dem Kätzchen (Wasser), oben = Ausruf ganz oben,
// sagt = kurzer Ausruf, je Kätzchen passend zu Rasse und Wesen. Begrüßung und Kapitel 1 bis 4.
window.STORY = {
  // Lehrkraft 20.12.2026 („Die Geschichte muss rund sein“): drei Erzählbögen über das ganze Spiel.
  // 1. Der Baron will nicht, dass jemand gut Schach lernt, damit ihn keiner schlägt (Mira sagt es nach dem Katzendorf).
  //    Er stört in jedem Ort genau das, was man dort lernt, gibt aber keine Prüfung und verliert keine Partie:
  //    Prüfungen und Orden kommen von der Katze des Ortes. Er verliert erst im Finale, dann bittet er Mira, wieder bei ihr zu lernen.
  // 2. Mira: früher dreimal Siegerin; ihr Satz „Erst schauen, dann ziehen.“ (Mäusehafen, Arena). Der Baron sagt ihn am Mattturm
//    auch (Krümel wundert sich), verrät beim dritten Sternorden aus Versehen, dass er eine Lehrerin hatte; am Turniertor verrät sie: Er war
//    ihr bester Schüler. Im Finale: „Bis du aufgehört hast, einer zu sein.“ (Rückmeldung 20.12., nur Dialoge, keine neuen Ereignisse)
  // 3. Krümel: Mäuse dürfen nicht mitspielen; Mira lässt ihn mitlernen, die Königin verspricht ihm am Königshof einen
  //    Startplatz, im Turnierlager hält sie Wort, im Turnier wirft ihn der Baron raus. In den Sternorten macht er keine Anfänger-
//    fehler mehr, sondern hat eigene Ideen; am Ende bittet der Baron ihn, ihm die Springergabel zu zeigen.
  // Turnierregel (Plakat): Mitspielen dürfen die Besten aus den Orten, wer neu ist, braucht elf Orden. Die Orte verweisen
  // aufeinander (Flosses Fische für Brezel und Makrele, Wolkes Turmlicht für Flosses Boote); Sternorte nur auf den Pflichtweg.
  // Prolog (Drehbuch PRO, Lehrkraft 12.12.): Begrüßung beim allerersten Start, nach der Kätzchenwahl. {hallo} wird zu „Hallo, <Spitzname>! “ bzw. „Hallo! “.
  prolog: {
    start: [
      { bild: 'pro-1', kz: { pose: 'winkt', eigen: { rot: 'mutig', sw: 'denkt' }, x: 4, sagt: { rot: 'Klar, ich bin dabei!', grau: 'Gibt’s da auch Kekse?', sw: 'Elf Orden? Interessant.', creme: 'Oh! Wie sieht ein Orden aus?', weiss: 'Elf? Wie elf kleine Sonnen!', plauder: 'Das muss ich allen erzählen!' } }, sprecher: 'mira', motiv: 'Dorfplatz im Katzendorf, am Brunnen hängt das Turnierplakat (ohne Schrift, nur Pokal und Katzen); Mira begrüßt die neue Katze', text: '{hallo}Ich bin Mira. Kommst du mit zum Großen Katzenturnier? Dafür brauchst du elf Orden.' },
      { bild: 'pro-2', kz: { pose: 'baron', eigen: { rot: 'mutig', plauder: 'lacht' }, x: 5, sagt: { rot: 'Zweiter? Von wegen!', grau: 'Erst mal frühstücken.', sw: 'Das werden wir ja sehen.', creme: 'Meint er mich?', weiss: 'Meint er die Wolke da?', plauder: 'Zweiter? Guter Witz!' } }, sprecher: 'baron', motiv: 'Der Baron steht am Turnierplakat und stellt sich überheblich vor', text: 'Jemand Neues? Hervorragend! Ich brauche noch jemanden für den zweiten Platz.' },
      { bild: 'pro-3', sprecher: 'mira', motiv: 'Mira lächelt und zeigt Richtung Bäckerei, der Baron stolziert davon', text: 'Das ist Baron von Schnurr. Das sagt er zu allen. Zu mir damals auch.' }
    ]
  },
  k1: {
    // Lehrkraft 21.12.: vor dem großen Pferderennen (Stein 4 im Springer-Land); Krümel ist Gegner, der Baron kommt nicht vor
    // Lehrkraft 21.12. abends: vor Brezels Buchstabenkeksen (Extra-Station im Springer-Land)
    kekse: [
      { bild: 'k1-kekse-1', kz: { pose: 'staunt', x: 1 }, sprecher: 'brezel', motiv: 'Brezel schlägt die Pfoten zusammen, vor ihr ein umgekipptes Backblech; Buchstabenkekse liegen auf dem Dorfbrett verstreut', text: 'Mein Backblech ist umgekippt! Überall Buchstabenkekse! Baron, waren Sie das?' },
      { bild: 'k1-kekse-2', kz: { pose: 'baron', x: 3, sagt: { rot: 'Ha! Erwischt!', grau: 'Kekse? Wo?', sw: 'Und die Krümel da?', creme: 'Mit der Pfote?', weiss: 'Da fliegt ein A!', plauder: 'Ich hab’s scheppern gehört!' } }, sprecher: 'baron', motiv: 'Der Baron schaut unschuldig zur Seite, Kekskrümel auf der Weste', text: 'Ich habe das Blech nur begutachtet. Mit der Pfote.' },
      { bild: 'k1-kekse-3', kz: { pose: 'rennt', x: 0 }, sprecher: 'brezel', motiv: 'Brezel zeigt auf ein weißes Schachpferd neben einem leeren Korb', text: 'Na dann, an die Kekse! Spring die Buchstaben der Reihe nach ab.' }
    ],
    // 24.12.: vor „Zum Thron!“ im Königs-Land.
    thron: [
      { bild: 'k1-thron-1', kz: { pose: 'staunt', x: 35, h: 38, oben: 1, sagt: { rot: 'Ich halte ihn warm!', grau: 'Nur drei Gänge?', sw: 'Dann holen wir ihn her!', creme: 'Was ist unter der Haube?', weiss: 'Vielleicht träumt er noch.', plauder: 'Psst! Sein Magen knurrt!' } }, sprecher: 'brezel', motiv: 'Brezel steht mit einer Schüssel unter einer Haube im Schloss, hinter ihr ein leerer Thron und ein hoher Geschirrschrank', text: 'Das Festessen ist fertig! Drei Gänge! Nur der König sitzt noch nicht auf seinem Thron.' },
      { bild: 'k1-thron-2', kz: { pose: 'staunt', x: 38, h: 38, oben: 1, sagt: { rot: 'Pfoten weg!', grau: 'Nicht den Kuchenteller!', sw: 'Das war kein Versehen.', creme: 'Vorsicht da unten!', weiss: 'Fliegende Teller!', plauder: 'Oje, das klirrt gleich!' } }, sprecher: 'baron', motiv: 'Der Baron liegt auf der gedeckten Tafel und hat gerade mit der Pfote einen Teller mit Essen heruntergeschubst, er schaut dabei unschuldig weg', text: 'Was für ein hübsch gedeckter Tisch. Ob die Teller wohl runterfallen, wenn ich … Hoppla.' },
      { bild: 'k1-thron-3', kz: { pose: 'denkt', x: -8, h: 38 }, sprecher: 'mira', motiv: 'Mira zeigt auf einen runden Schatten auf dem Schlossboden, neben ihr der weiße König', text: 'Immer nur ein Schritt, Majestät! Und dorthin, wo kein Schatten ist.' }
    ],
    pferderennen: [
      { bild: 'k1-rennen-1', kz: { pose: 'jubelt', x: -3 }, sprecher: 'kruemel', motiv: 'Krümel sitzt stolz auf einem Schachspringer mit Startnummer, die Beine reichen kaum bis zu den Steigbügeln; Wimpel über einer Rennbahn auf der Springer-Wiese', text: 'Endlich! Das große Pferderennen! Ich habe wochenlang trainiert!' },
      { bild: 'k1-rennen-2', kz: { pose: 'lacht', x: 2 }, sprecher: 'mira', motiv: 'Mira hebt schmunzelnd eine Augenbraue', text: 'Du hast doch gestern erst erfahren, dass es heute stattfindet.' },
      { bild: 'k1-rennen-3', kz: { pose: 'jubelt', x: 62, dreh: 1 }, sprecher: 'kruemel', motiv: 'Krümel grinst frech und reckt die Pfote in die Luft', text: 'Ich trainiere eben besonders schnell.' }
    ],
    start: [
      { bild: 'k1-start-1', kz: { pose: 'jubelt', x: 1 }, sprecher: 'mira', motiv: 'Ankunft im Katzendorf: Mira hält stolz ihren goldenen Turnierpokal in den Pfoten', text: 'Dreimal hab ich das Turnier gewonnen. Hier im Katzendorf holst du deinen ersten Orden.' },
      { bild: 'k1-start-3', kz: { pose: 'staunt', eigen: { rot: 'mutig' }, x: -1, breit: 34, sagt: { rot: 'Den Baron schnapp ich mir!', grau: 'Die schönen Fische!', sw: 'Das war Absicht!', creme: 'Oh nein, so viele Fische!', weiss: 'Fische können fliegen?', plauder: 'Die sind ja ganz platt!' } }, sprecher: 'brezel', motiv: 'Bäckerin Brezel steht vor ihrer Bäckerei neben einem umgekippten Fischkorb, die Fische liegen über ein großes Schachbrett verstreut; im Hintergrund schleicht der Baron davon', text: 'Der Baron hat meinen Korb umgestoßen! Die Fische liegen auf dem Schachbrett. Hilfst du mir?' },
      { bild: 'k1-start-kruemel', kz: { pose: 'fisch', x: -3, breit: 33, sagt: { rot: 'Mmpf! Fertig, los!', grau: 'Mmpf … lecker.', sw: 'Mmpf! Nummer eins.', creme: 'Mmpf? Hallo, Maus!', weiss: 'Mmpf … Traumfisch.', plauder: 'Mmpf mmpf mmpf! Mmpf!' } }, sprecher: 'kruemel', motiv: 'Eine kleine Maus mit rotem Halstuch (Krümel) schleppt eifrig einen Fisch zurück zu Brezels Korb', text: 'Ich bin Krümel! Darf ich auch Schach lernen? Mäuse dürfen sonst nicht mitspielen.' },
      { bild: 'k1-start-2', kz: { pose: 'winkt', x: 62, dreh: 1, breit: 29, sagt: { rot: 'Klar, komm her!', grau: 'Magst du Käse, Krümel?', sw: 'Zu dritt lernt man besser.', creme: 'Juhu, ein neuer Freund!', weiss: 'Komm auf unsere Wolke!', plauder: 'Komm, ich erzähl dir was!' } }, sprecher: 'mira', motiv: 'Mira beugt sich lächelnd zu Krümel hinunter', text: 'Klar, Krümel! Rückst du ein Stück? Dann passt Krümel noch mit ans Brett.' },
      // Lehrkraft 20.12. (Test Kapitel 1): Was Schach ist, steht in der Geschichte, nicht in einer eigenen Station
      { bild: 'k1-start-frage', kz: { pose: 'denkt', x: 63, dreh: 1 }, sprecher: 'kruemel', motiv: 'Krümel kratzt sich am Kopf und schaut auf das große Dorfbrett', text: 'Und was ist Schach überhaupt?' },
      { bild: 'k1-start-4', kz: { pose: 'sitzt', x: -1 }, sprecher: 'mira', motiv: 'Mira hält einen weißen und einen schwarzen König hoch', text: 'Weiß und Schwarz ziehen abwechselnd. Dein König ist angegriffen und nichts hilft mehr? Schachmatt!' }
    ],
    vorPruefung: [
      { bild: 'k1-baron-1', kz: { pose: 'baron', x: 3, sagt: { rot: 'Nicht mehr lange!', grau: 'Fische sammeln? Lecker!', sw: 'Noch.', creme: 'Wirklich jedes Mal?', weiss: 'Oh, hat er was gesagt?', plauder: 'Das erzählt er jedem!' } }, sprecher: 'baron', motiv: 'Baron von Schnurr (eingebildeter Adelskater, Monokel, Weste) lehnt grinsend an der Bäckerei', text: 'Fische sammeln? Wie niedlich. Seit Mira aufgehört hat, gewinne übrigens ich das Turnier.' },
      { bild: 'k1-baron-2', kz: { pose: 'fisch', x: 1 }, sprecher: 'brezel', motiv: 'Brezel stellt einen leeren Korb neben das Dorfbrett, auf dem noch sechs Fische liegen', text: 'Drei Fische auf jedem Brett. Welchen kriegst du mit einem einzigen Zug?' }
    ],
    ende: [
      { bild: 'k1-dank', kz: { pose: 'jubelt', x: 0, breit: 34, sagt: { rot: 'Mein erster Orden!', grau: 'Riecht nach Brezel.', sw: 'Einer von elf!', creme: 'Der ist ja wirklich warm!', weiss: 'Er glänzt wie ein Stern!', plauder: 'Das erzähl ich meiner Oma!' } }, sprecher: 'brezel', motiv: 'Bäckerin Brezel überreicht der neuen Katze strahlend einen Orden, daneben der volle Fischkorb', text: 'Alle wieder da! Sogar der kleine Hering. Hier, dein erster Orden. Vorsicht, noch warm!' },
      { bild: 'k1-ende-1', kz: { pose: 'winkt', eigen: { plauder: 'lacht' }, x: -1, sagt: { rot: 'Lauf nur!', grau: 'Tschüss. Keks für den Weg?', sw: 'Bis bald, Herr Baron.', creme: 'Gute Reise!', weiss: 'Fährt er mit einem Schiff?', plauder: 'Der redet ja mehr als ich!' } }, sprecher: 'baron', motiv: 'Der Baron verschränkt beleidigt die Arme und stapft Richtung Hafen davon', text: 'Den hast du auch gefunden? Der war doch hinter der … Wir sehen uns im Mäusehafen!' },
      { bild: 'k1-ende-2', kz: { pose: 'rennt', x: 63 }, sprecher: 'mira', motiv: 'Mira läuft los und zeigt den Weg zum Hafen', text: 'Der Baron hat’s eilig. Je mehr Katzen Schach lernen, desto eher schlägt ihn eine. Zum Hafen!' },
      { bild: 'k1-ende-kruemel', kz: { pose: 'rennt', x: -4, breit: 33, sagt: { rot: 'Wer zuerst da ist!', grau: 'Länger? Erst ein Brot.', sw: 'Länger ist keine Abkürzung!', creme: 'Was gibt’s unterwegs?', weiss: 'Vielleicht durch die Wolken?', plauder: 'Unterwegs erzähl ich Witze!' } }, sprecher: 'kruemel', motiv: 'Krümel hüpft aufgeregt voraus und zeigt Richtung Hafen', text: 'Da wohn ich! Kommt, ich kenn eine Abkürzung. Die dauert nur ein bisschen länger.' }
    ]
  },
  k2: {
    start: [
      { bild: 'k2-start-1', kz: { pose: 'winkt', x: 63, dreh: 1, breit: 27, sagt: { rot: 'Ahoi!', grau: 'Hier riecht’s nach Essen.', sw: 'Schicke Boote!', creme: 'So viele Mäuse!', weiss: 'Die Wolken segeln mit!', plauder: 'Ich hör schon die Möwen!' } }, sprecher: 'mira', motiv: 'Hafen mit Booten und Fischer-Katzen; zwischen den Kisten winken kleine Hafenmäuse, Krümel winkt zurück', text: 'Der Mäusehafen. Hier wohnen die Fischerkatzen und Krümels Familie.' },
      { bild: 'k2-start-2', kz: { pose: 'sitzt', x: -8, h: 46 }, sprecher: 'mira', motiv: 'Mira erklärt an einem Brett auf einer Kiste', text: 'Beim Schach heißt Fangen „Schlagen“. Zieh auf das Feld der gegnerischen Figur. Die kommt vom Brett.' },
      { bild: 'k2-start-3', kz: { pose: 'staunt', x: -2, h: 40, steg: 1, oben: 1, sagt: { rot: 'Finger weg vom Fisch!', grau: 'Unser Abendessen!', sw: 'Sechs Diebe. Mindestens.', creme: 'Die armen Fische!', weiss: 'Wohnt hier auch ein Wal?', plauder: 'Ich hör sie schmatzen!' } }, sprecher: 'flosse', motiv: 'Kapitän Flosse am Steg; auf seinem Boot machen sich die Matrosen des Barons (schwarze Schachfiguren mit Matrosenmützen) an den Fischkisten zu schaffen; der Baron lacht in einem Ruderboot im Hintergrund', text: 'Alle Pfoten an Deck! Die Matrosen vom Baron fressen unseren Fang. Was soll ich Brezel liefern? Gräten?' },
      { bild: 'k2-start-kruemel', kz: { pose: 'staunt', eigen: { rot: 'mutig', sw: 'denkt' }, x: 63, dreh: 1, breit: 29, sagt: { rot: 'Ich bin dabei!', grau: 'Erst noch essen?', sw: 'Erst denken, dann zack.', creme: 'Alles? Auch den Kapitän?', weiss: 'Wie ein Blitz!', plauder: 'Zack! Ich hör’s krachen!' } }, sprecher: 'kruemel', motiv: 'Krümel krempelt die Ärmel hoch und will sofort aufs Boot stürmen', text: 'Ich schlage alles, was ich sehe! Zack, zack, zack!' },
      { bild: 'k2-start-4', kz: { pose: 'lacht', x: 70, dreh: 1, h: 46 }, sprecher: 'flosse', motiv: 'Kapitän Flosse hält Krümel lachend am Halstuch fest', text: 'Langsam, Krümel! Der Bauer zieht geradeaus. Zum Schlagen geht er ein Feld schräg nach vorn.' }
    ],
    vorPruefung: [
      { bild: 'k2-baron-1', kz: { pose: 'baron', eigen: { rot: 'mutig' }, x: -2, h: 44, steg: 1, breit: 29, sagt: { rot: 'Komm doch an Land!', grau: 'Lasst uns was übrig!', sw: 'Der Hut ist geliehen.', creme: 'Ist der Hut echt?', weiss: 'Ahoi, Herr Pirat!', plauder: 'Psst! Die kauen ja noch!' } }, sprecher: 'baron', motiv: 'Der Baron steht als Kapitän in einem Ruderboot und feuert seine Matrosen an', text: 'Matrosen, haltet die Stellung! Und hört auf zu kauen, wenn ich rede!' },
      { bild: 'k2-baron-2', kz: { pose: 'denkt', x: 69, dreh: 1, h: 38, steg: 1 }, sprecher: 'flosse', motiv: 'Kapitän Flosse zeigt auf sein Boot, auf dem noch sechs Matrosen stehen', text: 'Sechs Bretter, sechs Figuren. Auf jedem Brett geht nur ein Schlag. Findest du ihn?' }
    ],
    ende: [
      { bild: 'k2-dank', kz: { pose: 'jubelt', x: -4, breit: 28, sagt: { rot: 'Nummer zwei!', grau: 'Riecht nach Fisch.', sw: 'Noch neun!', creme: 'Der glänzt ja wie das Meer!', weiss: 'Da schwimmt ein Stern!', plauder: 'Das hört man bis zum Markt!' } }, sprecher: 'flosse', motiv: 'Kapitän Flosse salutiert auf seinem Boot, die schwarzen Schachfiguren mit Matrosenmützen sind fort, er hält den zweiten Orden hoch', text: 'Deck frei! Die Fische gehen an Brezel und zum Markt. Der zweite Orden geht an dich!' },
      { bild: 'k2-ende-1', kz: { pose: 'lacht', eigen: { creme: 'troestet' }, x: -3, h: 44, steg: 1, breit: 32, sagt: { rot: 'Na, gut gebadet?', grau: 'Der hat Salat auf dem Kopf.', sw: 'Nasser Abgang, Baron.', creme: 'Brauchen Sie ein Handtuch?', weiss: 'Eine schöne Welle!', plauder: 'Platsch! War das laut!' } }, sprecher: 'baron', motiv: 'Der Baron rudert nass und wütend davon, Richtung einer großen Arena', text: 'Über Bord. Alle miteinander. In der Arena traut sich wenigstens keiner mehr gegen mich anzutreten.' },
      { bild: 'k2-ende-kruemel', kz: { pose: 'troestet', x: 64, dreh: 1 }, sprecher: 'kruemel', motiv: 'Krümel tippt sich an die Stirn, vor ihm ein Brett auf einer Kiste, ein Bauer schlägt schräg', text: 'Mein Bauer stand direkt vorm anderen. So nah! Und schlagen konnte er nur schräg.' },
      { bild: 'k2-ende-2', kz: { pose: 'rennt', x: 68, dreh: 1, h: 48 }, sprecher: 'mira', motiv: 'Mira, Krümel und die neue Katze gehen Richtung einer großen Arena', text: 'Erst schauen, dann ziehen. Kommt, wir gehen in die Katzenarena.' }
    ]
  },
  k3: {
    start: [
      { bild: 'k3-start-1', kz: { pose: 'staunt', eigen: { sw: 'denkt' }, x: 67, dreh: 1, h: 48, breit: 27, sagt: { rot: 'Wo sind denn alle?', grau: 'Gibt’s hier einen Imbiss?', sw: 'Hier stimmt was nicht.', creme: 'Hallo? Ist da wer?', weiss: 'So leer wie der Himmel.', plauder: 'Hallo, Echo! … Echo!' } }, sprecher: 'mira', motiv: 'Große runde Arena mit Fahnen, die Zuschauerränge sind fast leer', text: 'Die Katzenarena. Hier trainiert das ganze Viertel. Sonst jedenfalls.' },
      { bild: 'k3-start-2', kz: { pose: 'denkt', x: -4 }, sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett ohne Könige', text: 'Wir starten ohne Könige. Wer alle Figuren der anderen Seite schlägt, gewinnt die Runde.' },
      { bild: 'k3-start-3', kz: { pose: 'mutig', eigen: { grau: 'winkt', weiss: 'staunt' }, x: -4, oben: 1, sagt: { rot: 'Ich! Ich! Ich!', grau: 'Ich. Aber ganz in Ruhe.', sw: 'Ich habe einen Plan.', creme: 'Ich probier’s mal!', weiss: 'Oh, war ich gemeint? Ja!', plauder: 'Endlich fragt mal jemand!' } }, sprecher: 'tatze', motiv: 'Trainer Tatze mit Trillerpfeife vor fast leeren Zuschauerrängen, ein paar ängstliche Katzen lugen hinter einer Bank hervor', text: 'Der Baron sagt, gegen ihn gewinnt eh keiner. Jetzt hab ich eine leere Arena. Wer spielt?' },
      { bild: 'k3-start-kruemel', kz: { pose: 'rennt', x: -6, h: 46 }, sprecher: 'kruemel', motiv: 'Krümel springt in die Arena und schiebt einen Bauern nach vorn', text: 'Klar! Ich ziehe einfach immer nach vorn, dann gewinne ich!' },
      { bild: 'k3-start-4', kz: { pose: 'lacht', x: 70, dreh: 1, h: 46 }, sprecher: 'tatze', motiv: 'Trainer Tatze lacht und hebt die Pfote', text: 'Und während du immer nach vorn ziehst, macht dein Gegner was? Pause?' }
    ],
    vorPruefung: [
      { bild: 'k3-baron-1', kz: { pose: 'baron', eigen: { rot: 'mutig', plauder: 'lacht' }, x: -4, h: 46, breit: 29, sagt: { rot: 'Traust du dich nicht?', grau: 'Hat er Kekse da oben?', sw: 'Das ist eine Ausrede.', creme: 'Hat er etwa Angst?', weiss: 'Von da sieht man Wolken.', plauder: 'Seine Knie zittern!' } }, sprecher: 'baron', motiv: 'Der Baron sitzt breitbeinig ganz oben auf der Tribüne und ruft herunter', text: 'Gegen Tatze? Ich bleibe lieber auf der Tribüne. Wegen der Aussicht.' },
      { bild: 'k3-baron-2', kz: { pose: 'mutig', eigen: { grau: 'denkt' }, x: -2, breit: 33, sagt: { rot: 'Und wie!', grau: 'Gibt es danach Fisch?', sw: 'Bereit seit gestern.', creme: 'Ein bisschen kribbelt’s.', weiss: 'Acht? Eine Parade!', plauder: 'Bereit! Ich bin auch leise.' } }, sprecher: 'tatze', motiv: 'Trainer Tatze stellt König und sechs Bauern auf, die Trillerpfeife um den Hals', text: 'Gegen mich! Ein König und sechs Bauern für jeden. Du hast Weiß. Bereit?' }
    ],
    ende: [
      { bild: 'k3-dank', kz: { pose: 'jubelt', x: -5, breit: 28, sagt: { rot: 'Drei! Drei! Drei!', grau: 'Jetzt gibt’s Popcorn!', sw: 'Gern, jederzeit!', creme: 'Alle sind wieder da!', weiss: 'Klingt wie das Meer!', plauder: 'Ich hör jeden klatschen!' } }, sprecher: 'tatze', motiv: 'Trainer Tatze pfeift begeistert, die Ränge sind wieder voll, jubelnde Katzen; er überreicht den dritten Orden', text: 'Die Tribüne ist voll! Hier, dein dritter Orden. Und beim Turnier krieg ich meine Revanche!' },
      { bild: 'k3-ende-1', kz: { pose: 'baron', eigen: { rot: 'mutig' }, x: 64, dreh: 1, h: 52, breit: 29, sagt: { rot: 'Das werden wir sehen!', grau: 'Nur keine Eile, Baron.', sw: 'Nicht mehr lange.', creme: 'Wirklich alle?', weiss: 'Haben Wachen auch Federn?', plauder: 'Auf mich hört auch keiner!' } }, sprecher: 'baron', motiv: 'Der Baron verlässt die Tribüne und schaut zum Schloss hinauf', text: 'Am Königshof hören alle auf mich. Besonders die Wachen!' },
      { bild: 'k3-ende-kruemel', kz: { pose: 'winkt', x: 65, dreh: 1, h: 52, breit: 29, sagt: { rot: 'Stark, Krümel!', grau: 'Darauf einen Keks!', sw: 'Genau so geht’s.', creme: 'Zeigst du’s mir?', weiss: 'Du kannst Gedanken lesen!', plauder: 'Das erzähl ich weiter!' } }, sprecher: 'kruemel', motiv: 'Krümel sitzt mit Tatze am Brett und zeigt auf eine Figur des Gegners', text: 'Ich hab mich gefragt, was der andere vorhat. Auf einmal wusste ich, was ich ziehen muss!' },
      { bild: 'k3-ende-2', kz: { pose: 'rennt', x: 55, h: 50 }, sprecher: 'mira', motiv: 'Mira zeigt auf ein Schloss mit Krone auf dem Tor', text: 'Erst schauen, dann ziehen. Genau, Krümel. Auf zum Königshof!' }
    ]
  },
  k4: {
    start: [
      { bild: 'k4-start-1', kz: { pose: 'winkt', x: -6, h: 50, oben: 1, sagt: { rot: 'Hallo, Majestät!', grau: 'Wo geht’s zur Küche?', sw: 'Sehr erfreut, Majestät.', creme: 'Ist die Krone echt?', weiss: 'Ein Schloss wie im Märchen!', plauder: 'Hallooo! Das hallt ja toll!' } }, sprecher: 'koenigin', motiv: 'Thronsaal, Königin Samtpfote (elegante Katze mit Krone) begrüßt die neue Katze', text: 'Willkommen am Königshof! Ich bin Königin Samtpfote. Ich leite das Große Katzenturnier. Und hier herrscht gerade … Verwirrung.' },
      { bild: 'k4-start-2', kz: { pose: 'denkt', x: -6, h: 48 }, sprecher: 'mira', motiv: 'Mira neben einem König auf dem Brett, ein Pfeil zeigt auf ihn', text: 'Greift jemand deinen König an, stehst du im Schach. Dann musst du ihn sofort retten.' },
      { bild: 'k4-start-3', kz: { pose: 'staunt', eigen: { rot: 'mutig', sw: 'denkt' }, x: -5, h: 42, oben: 1, sagt: { rot: 'Auseinander, ihr zwei!', grau: 'Die haben bloß Hunger.', sw: 'Da stimmt was nicht.', creme: 'Warum sind die so böse?', weiss: 'Zwei kleine Gewitter!', plauder: 'Die fauchen ja im Chor!' } }, sprecher: 'koenigin', motiv: 'Zwei Katerkönige mit Kronen stehen sich zu nah gegenüber und fauchen sich mit gesträubtem Fell an; die Wachen-Katzen schauen erschrocken', text: 'Der Baron hat meinen Wachen erzählt, zwei Könige dürften direkt nebeneinander stehen.' },
      { bild: 'k4-start-kruemel', kz: { pose: 'troestet', eigen: { plauder: 'staunt' }, x: 64, dreh: 1, h: 50, oben: 1, sagt: { rot: 'Mir fast auch!', grau: 'Kann passieren.', sw: 'Dem glaubt man besser nichts.', creme: 'Nicht traurig sein!', weiss: 'Er hat wohl geträumt.', plauder: 'Und ich hab’s weitererzählt!' } }, sprecher: 'kruemel', motiv: 'Krümel schaut verlegen zu Boden', text: 'Stimmt das etwa nicht? Das hat er mir auch erzählt!' },
      { bild: 'k4-start-4', kz: { pose: 'sitzt', x: -7, h: 40 }, sprecher: 'koenigin', motiv: 'Königin Samtpfote hebt streng die Pfote, zwischen den Königen ist ein freies Feld markiert', text: 'Ausgeschlossen! Könige dürfen nie direkt nebeneinanderstehen. Auch schräg gibt’s Fauchkrach. Zeig das bitte meinen Wachen.' }
    ],
    vorPruefung: [
      { bild: 'k4-baron-1', kz: { pose: 'baron', x: 73, dreh: 1, h: 36 }, sprecher: 'baron', motiv: 'Der Baron verbeugt sich übertrieben vor der Königin und zwinkert den Wachen zu', text: 'Majestät, Ihre Wachen brauchen keine Regeln. Die hören auf mich!' },
      { bild: 'k4-baron-2', kz: { pose: 'mutig', eigen: { weiss: 'denkt' }, x: 0, h: 50, oben: 1, sagt: { rot: 'Kein Problem!', grau: 'Immer mit der Ruhe.', sw: 'Ich habe gut aufgepasst.', creme: 'Ich passe gut auf!', weiss: 'Sechsmal? Wie ein Würfel!', plauder: 'Ich bin ganz Ohr, Majestät!' } }, sprecher: 'koenigin', motiv: 'Die Königin stellt sechs kleine Bretter vor die Wachen', text: 'Dann hören Sie jetzt gut zu, Baron. Und du gibst dreimal Schach und rettest dreimal deinen König.' }
    ],
    ende: [
      { bild: 'k4-dank', kz: { pose: 'jubelt', x: -3, oben: 1, sagt: { rot: 'Vier auf einen Streich!', grau: 'Ist der aus Schokolade?', sw: 'Eine große Ehre!', creme: 'Von Ihnen persönlich? Oh!', weiss: 'Ich träum doch nicht, oder?', plauder: 'Mir fehlen die Worte!' } }, sprecher: 'koenigin', motiv: 'Königin Samtpfote überreicht im Thronsaal feierlich den vierten Orden, die Wachen verbeugen sich, der Baron schleicht zur Tür hinaus', text: 'Meine Wachen wissen Bescheid. Den vierten Orden verleihe ich dir höchstpersönlich.' },
      { bild: 'k4-ende-versprechen', kz: { pose: 'jubelt', x: 71, dreh: 1, h: 44 }, sprecher: 'koenigin', motiv: 'Die Königin beugt sich zu Krümel hinunter, der vor Aufregung die Ohren aufstellt', text: 'Krümel, trainier weiter. Dann halte ich dir einen Platz im Turnier frei. Du hast mein Wort.' },
      { bild: 'k4-ende-kruemel', kz: { pose: 'jubelt', x: 64, dreh: 1, h: 50, oben: 1, sagt: { rot: 'Wir spielen zusammen!', grau: 'Und mit Keksteller!', sw: 'Das hast du verdient.', creme: 'Ich freu mich so!', weiss: 'Ein Stuhl mit Flügeln!', plauder: 'Dann sitz ich neben dir!' } }, sprecher: 'kruemel', motiv: 'Krümel steht stramm wie eine Wache, eine kleine Krone schief auf dem Kopf', text: 'Mir? Einen richtigen Platz? Mit Stuhl und allem?' },
      { bild: 'k4-ende-2', kz: { pose: 'staunt', eigen: { rot: 'mutig', sw: 'denkt' }, x: -3, h: 46, sagt: { rot: 'Ich geh vor!', grau: 'Dunkel? Wo ist mein Keks?', sw: 'Da ist etwas passiert.', creme: 'Huhu! Ist da oben wer?', weiss: 'Schläft der Mond schon?', plauder: 'Psst! Da oben schnarcht wer!' } }, sprecher: 'mira', motiv: 'Mira zeigt auf einen hohen Turm hinter dem Schloss, oben ist das Licht erloschen', text: 'Und mit Schachbrett. Jetzt fehlt uns noch das Matt. Warum ist es denn im Mattturm so dunkel?' }
    ]
  },
  k5: {
    start: [
      { bild: 'k5-start-1', kz: { pose: 'winkt', eigen: { rot: 'mutig', plauder: 'lacht' }, x: -5, h: 48, sagt: { rot: 'Wer zuerst oben ist!', grau: 'So viele Stufen …', sw: 'Was für ein Turm!', creme: 'Hallo, Turm!', weiss: 'Fast bis zu den Wolken!', plauder: 'Ich kenn einen Treppenwitz!' } }, sprecher: 'mira', motiv: 'Hoher Turm mit Wendeltreppe, oben eine erloschene Laterne', text: 'Hier oben lernen wir, wie aus einem Schach ein Matt wird.' },
      { bild: 'k5-start-kruemel', kz: { pose: 'denkt', eigen: { rot: 'mutig', plauder: 'staunt' }, x: -4, h: 52, sagt: { rot: 'Das ist nicht dasselbe!', grau: 'Hm. Gute Frage.', sw: 'Das will ich genau wissen.', creme: 'Ich dachte das auch …', weiss: 'Es klingt fast gleich.', plauder: 'Das hab ich auch gehört!' } }, sprecher: 'kruemel', motiv: 'Krümel schaut die lange Wendeltreppe hinauf', text: 'Schach und Matt, das ist doch dasselbe, oder?' },
      { bild: 'k5-start-2', kz: { pose: 'troestet', eigen: { rot: 'staunt', plauder: 'lacht' }, x: -4, h: 46, oben: 1, sagt: { rot: 'Umgefallen!', grau: 'Dem hilft jetzt Suppe.', sw: 'Armer König.', creme: 'Hat er sich wehgetan?', weiss: 'Gute Nacht, kleiner König.', plauder: 'Schach, matt, platt!' } }, sprecher: 'mira', motiv: 'Mira zeigt einen umgekippten König auf dem Brett', text: 'Schach heißt, dein König wird angegriffen. Kannst du ihn nicht retten, ist er matt.' },
      { bild: 'k5-start-3', kz: { pose: 'troestet', eigen: { rot: 'mutig', sw: 'mutig' }, x: -5, h: 52, oben: 1, sagt: { rot: 'Wir helfen dir!', grau: 'Und ohne Boote kein Fisch!', sw: 'Wir holen dein Licht zurück.', creme: 'Nicht traurig sein!', weiss: 'Die Sterne helfen uns!', plauder: 'Ich hör die Boote tuten!' } }, sprecher: 'wolke', motiv: 'Turmwächterin Wolke mit erloschener Laterne am Fuß der Wendeltreppe, auf jeder Stufe liegt ein kleines Schachbrett', text: 'Auf jeder Stufe ein Rätsel vom Baron! Ohne mein Licht finden Flosses Boote den Hafen nicht.' }
    ],
    vorPruefung: [
      { bild: 'k5-baron-1', kz: { pose: 'baron', eigen: { sw: 'denkt', creme: 'staunt', plauder: 'denkt' }, x: -5, h: 54, oben: 1, sagt: { rot: 'Der spielt sich auf!', grau: 'Ist der bald fertig?', sw: 'Den kenne ich doch …', creme: 'Ist das nicht hoch?', weiss: 'Er steht ja in den Wolken!', plauder: 'Kommt mir bekannt vor!' } }, sprecher: 'baron', motiv: 'Der Baron sitzt oben auf der Turmspitze neben der erloschenen Laterne, Wind im Fell', text: '„Erst schauen, dann ziehen.“ Sag ich immer. Bei meinen Rätseln hilft euch das allerdings wenig.' },
      { bild: 'k5-baron-2', kz: { pose: 'mutig', eigen: { grau: 'winkt', sw: 'denkt' }, x: -5, h: 46, oben: 1, sagt: { rot: 'Fünf? Schaffe ich!', grau: 'Fünf Stufen, fünf Pausen.', sw: 'Eins, zwei, drei …', creme: 'Komm, wir gehen hoch!', weiss: 'Und dann zu den Sternen!', plauder: 'Pst, ich zähl leise mit!' } }, sprecher: 'wolke', motiv: 'Wolke zeigt die letzten fünf Stufen hinauf', text: 'Nur noch fünf Stufen bis zum Licht. Setz auf jeder in einem Zug matt!' }
    ],
    ende: [
      { bild: 'k5-dank', kz: { pose: 'jubelt', x: -3, oben: 1, sagt: { rot: 'Es leuchtet!', grau: 'Jetzt kommt der Fisch!', sw: 'Die Boote sind gerettet!', creme: 'So hell wie der Mond!', weiss: 'Ein Stern zum Anfassen!', plauder: 'Die Boote tuten Danke!' } }, sprecher: 'wolke', motiv: 'Turmwächterin Wolke entzündet oben auf dem Turm ihre Laterne, das Licht leuchtet weit übers Land bis zum Hafen; sie reicht den fünften Orden', text: 'Da! Flosses Boote drehen schon bei. Sie sehen mein Licht! Hier ist dein fünfter Orden.' },
      { bild: 'k5-ende-1', kz: { pose: 'baron', eigen: { rot: 'lacht', creme: 'troestet', plauder: 'lacht' }, x: -5, h: 54, oben: 1, sagt: { rot: 'Fünfmal Zufall? Haha!', grau: 'Zufall macht hungrig.', sw: 'Das war kein Zufall.', creme: 'Nicht böse sein!', weiss: 'So ein schöner Zufall!', plauder: 'Zufall? Der war gut!' } }, sprecher: 'baron', motiv: 'Der Baron stapft beleidigt die Wendeltreppe hinunter', text: 'Alle gelöst? Zufall. Fünf Zufälle hintereinander. Wir sehen uns beim Turnier!' },
      { bild: 'k5-ende-kruemel', kz: { pose: 'denkt', eigen: { rot: 'staunt', creme: 'jubelt', weiss: 'staunt' }, x: -5, h: 52, sagt: { rot: 'Stimmt! Miras Spruch!', grau: 'Sehr verdächtig.', sw: 'Woher kennt er den?', creme: 'Bravo, Krümel!', weiss: 'Ein Rätsel! Wie spannend.', plauder: 'Da spitz ich die Ohren!' } }, sprecher: 'kruemel', motiv: 'Krümel sitzt oben auf dem Turm am Schachbrett und grübelt, die Laterne leuchtet', text: 'Ich hab auch ein Matt! Moment … „Erst schauen, dann ziehen.“ Wieso sagt der Baron deinen Spruch, Mira?' },
      { bild: 'k5-ende-3', kz: { pose: 'winkt', eigen: { weiss: 'denkt' }, x: -5, h: 44, sagt: { rot: 'Zeig schon!', grau: 'Gibt es da Kakao?', sw: 'Ein Café? Wie fein!', creme: 'Das sieht gemütlich aus.', weiss: 'Ein Haus aus Milchschaum?', plauder: 'Ich hör Tassen klappern!' } }, sprecher: 'mira', motiv: 'Mira lächelt Krümel und die neue Katze an; am Fuß des Turms leuchtet ein gemütliches Café', text: 'Du hörst gut zu, Krümel. Wolltest du uns nicht noch was zeigen?' }
    ]
  },
  k5c: {
    start: [
      { bild: 'k5c-start-1', kz: { pose: 'rennt', x: -6, h: 44, oben: 1, sagt: { rot: 'Erster am Tisch!', grau: 'Ich rieche Kuchen!', sw: 'Oh, wie einladend!', creme: 'Sind da viele Katzen?', weiss: 'Ich nehm den Fensterplatz!', plauder: 'Da kann man toll plaudern!' } }, sprecher: 'kruemel', motiv: 'Krümel winkt vor einem gemütlichen Schachcafé, Lichterkette über der Tür', text: 'Im Schachcafé hab ich uns einen Platz freigehalten. Komm, ich rück ein Stück!' },
      { bild: 'k5c-start-2', kz: { pose: 'winkt', eigen: { rot: 'mutig' }, x: -5, h: 48, oben: 1, sagt: { rot: 'Weiß fängt an! Ich!', grau: 'Erst bestellen, dann ziehen.', sw: 'Möge der Bessere gewinnen.', creme: 'Ich bin ganz aufgeregt!', weiss: 'Weiß wie eine Wolke!', plauder: 'Und wer erzählt die Witze?' } }, sprecher: 'kruemel', motiv: 'Im Café sitzen Katzen an kleinen Tischen und spielen Schach; Krümel sitzt vorn an seinem Tisch mit aufgebautem Brett', text: 'Du hast Weiß. Ich hab Schwarz. Und einen eigenen Stuhl!' },
      { bild: 'k5c-start-3', kz: { pose: 'lacht', eigen: { sw: 'staunt', creme: 'staunt' }, x: -4, h: 52, oben: 1, sagt: { rot: 'Krümel? Bist du da drin?', grau: 'Ist das Zuckerwatte?', sw: 'Vorsicht, die Tassen!', creme: 'Fall nicht runter!', weiss: 'Das Kissen ist ein Schaf!', plauder: 'Huhu! Ich hör dich noch!' } }, sprecher: 'kruemel', motiv: 'Krümel steht auf seinem Hocker und stemmt ein Kissen, das größer ist als er', text: 'Mit Kissen. Sonst seh ich nur die Bauern.' }
    ],
    ende: [
      { bild: 'k5c-ende-1', kz: { pose: 'jubelt', x: -5, h: 56, oben: 1, sagt: { rot: 'Noch mal! Noch mal!', grau: 'Gutes Spiel. Guter Kuchen.', sw: 'Danke für die Partie!', creme: 'Das war so schön!', weiss: 'Mein Springer ist geflogen!', plauder: 'Das muss ich Mira erzählen!' } }, sprecher: 'kruemel', motiv: 'Krümel und die neue Katze geben sich am Brett die Pfote', text: 'Unsere erste ganze Partie! Für die nächste weißt du ja, wo ich sitze.' },
      { bild: 'k5c-ende-2', kz: { pose: 'winkt', eigen: { rot: 'mutig', sw: 'mutig', plauder: 'lacht' }, x: -5, h: 46, oben: 1, sagt: { rot: 'Los, zum Turm!', grau: 'Moment, noch ein Schluck.', sw: 'Ich bin bereit.', creme: 'Tschüss, Café!', weiss: 'Mattbilder? Ich mal eins!', plauder: 'Einen Witz noch! Na gut.' } }, sprecher: 'mira', motiv: 'Mira steht vor dem Café und zeigt zurück zum Mattturm', text: 'Zurück zum Mattturm. Diesmal schauen wir, welche Mattbilder du schon auf den ersten Blick erkennst.' }
    ]
  },
  k5t: {
    start: [
      { bild: 'k5t-start-1', kz: { pose: 'denkt', eigen: { rot: 'mutig', plauder: 'lacht' }, x: -6, h: 46, oben: 1, sagt: { rot: 'Probier’s doch aus!', grau: 'Klingt anstrengend.', sw: 'Eine kluge Idee!', creme: 'Der arme König …', weiss: 'Wie zwei Riesen!', plauder: 'Rums! Ein Schritt! Rums!' } }, sprecher: 'kruemel', motiv: 'Krümel sitzt auf der untersten Stufe einer langen Steintreppe, die hinten zu Wolkes Turm hinaufführt (oben leuchtet die Laterne), zwei Türme neben sich', text: 'Wenn der König in der Mitte steht … können die Türme ihn abwechselnd an den Rand schieben?' },
      { bild: 'k5t-start-2', kz: { pose: 'winkt', x: -5, h: 48, oben: 1, sagt: { rot: 'Zack, zack, Treppe!', grau: 'Erst der, dann der.', sw: 'Wie ein Tanz!', creme: 'Da oben steht er!', weiss: 'Wie Tag und Nacht!', plauder: 'Hin und her, her und hin!' } }, sprecher: 'mira', motiv: 'Mira zeigt die Treppe hinauf, oben ein kleiner König', text: 'Genau. Einer sperrt den Rückweg. Der andere gibt Schach. Dann tauschen die Türme die Rollen.' }
    ],
    vorPruefung: [
      { bild: 'k5t-baron-1', kz: { pose: 'baron', eigen: { rot: 'mutig', sw: 'mutig', plauder: 'lacht' }, x: -5, h: 54, oben: 1, sagt: { rot: 'Von wegen!', grau: 'Ohne Abendbrot? Nie!', sw: 'Warten Sie es ab.', creme: 'Er guckt so streng …', weiss: 'Er läuft zum Regenbogen!', plauder: 'Ich hör ihn trippeln!' } }, sprecher: 'baron', motiv: 'Der Baron steht oben auf der langen Steintreppe, die Arme verschränkt, und schaut auf die neue Katze herab', spaet: 'Zwei Türme … Das hat mir meine Lehrerin als Erstes gezeigt. Mal sehen, ob du’s auch kannst.', text: 'Zwei Türme und eine Treppe? Der König läuft euch doch einfach davon!' },
      { bild: 'k5t-mira-1', kz: { pose: 'mutig', eigen: { grau: 'denkt' }, x: -5, h: 48, oben: 1, sagt: { rot: 'Ganz allein? Klar!', grau: 'Ich schau erst mal.', sw: 'Beide Türme. Verstanden.', creme: 'Du schaffst das!', weiss: 'Ich pass auf. Ganz bestimmt!', plauder: 'Ich drück dir die Pfoten!' } }, sprecher: 'mira', motiv: 'Mira stellt zwei Türme und zwei Könige auf ein Brett am Fuß der Treppe', text: 'Jetzt baust du die ganze Treppe allein. Pass auf beide Türme auf!' }
    ],
    ende: [
      { bild: 'k5t-dank', kz: { pose: 'jubelt', x: -4, h: 54, oben: 1, sagt: { rot: 'Alle Stufen geschafft!', grau: 'Endlich oben. Picknick!', sw: 'Welch eine Aussicht!', creme: 'Danke, Wolke!', weiss: 'Jetzt wink ich den Wolken!', plauder: 'Das ruf ich vom Turm! Juhu!' } }, sprecher: 'wolke', motiv: 'Turmwächterin Wolke steht oben an der Treppe vor ihrer Turmtür und überreicht der neuen Katze einen Orden mit einer kleinen Treppe darauf; Mira und Krümel klatschen', text: 'Von hier oben seh ich jede Stufe. Die letzte war deine beste. Hier ist dein Orden!' },
      { bild: 'k5t-ende-kruemel', kz: { pose: 'troestet', eigen: { rot: 'lacht', weiss: 'staunt', plauder: 'lacht' }, x: -5, h: 52, oben: 1, sagt: { rot: 'Nur zweimal?', grau: 'Autsch. Willst du ein Eis?', sw: 'Eine stattliche Beule.', creme: 'Soll ich pusten?', weiss: 'Bist du geflogen?', plauder: 'Darum hat’s so gerumst!' } }, sprecher: 'kruemel', motiv: 'Krümel reibt sich den Kopf und lacht', text: 'Ich bin zweimal von der Treppe gefallen. Aber jetzt kann ich es auch!' }
    ]
  },
  k5b: {
    // Mike 31.12.: Szene unter dem Mattturm (Text und Bild aus der Kartenprobe). Die Karte sagt vorher „Das Bootstor klemmt!“. Die Winde bewegt sich noch nicht, deshalb erwähnt sie hier niemand
    start: [
      { bild: 'k5b-start-1', kz: { pose: 'staunt', eigen: { rot: 'mutig', sw: 'denkt' }, x: -5, h: 48, oben: 1, sagt: { rot: 'Ich klopf auch mal!', grau: 'Wohnt da ein Bäcker?', sw: 'Wie geheimnisvoll!', creme: 'Wer ist denn da?', weiss: 'Ein Echo mit Pfoten!', plauder: 'Klopf, klopf! Wer da?' } }, sprecher: 'kruemel', motiv: 'Krümel winkt vor der Wendeltreppe im Mattturm, eine Stufe klingt hohl', text: 'Hör mal, die Stufe klingt ganz hohl! Und von unten klopft jemand zurück.' },
      { bild: 'k5b-start-2', kz: { pose: 'staunt', eigen: { grau: 'troestet', creme: 'troestet' }, x: -5, h: 44, oben: 1, sagt: { rot: 'Dann drück ich!', grau: 'Oh nein, der Fisch!', sw: 'Guten Tag, Kapitän!', creme: 'Armer Flosse!', weiss: 'Ein Tor am Meer!', plauder: 'Ahoi, ahoi, ahoi!' } }, sprecher: 'flosse', motiv: 'Kapitän Flosse steht aufgeregt im Bootshaus unter dem Mattturm, hinter ihm klemmt das halb offene Bootstor, draußen wartet sein Boot mit Fischkisten', text: 'Ahoi! Das Bootstor klemmt, und meine Fische müssen zum Markt!' },
      { bild: 'k5b-start-3', kz: { pose: 'mutig', eigen: { grau: 'winkt', plauder: 'lacht' }, x: -5, h: 44, oben: 1, sagt: { rot: 'Matt? Kann ich!', grau: 'Für Fisch? Immer!', sw: 'Mit Vergnügen!', creme: 'Klar helfen wir!', weiss: 'Matt wie im Traum!', plauder: 'Matt macht munter!' } }, sprecher: 'flosse', motiv: 'Kapitän Flosse zeigt ins Bootshaus', text: 'Hier warten Mattaufgaben. Hilfst du mir?' },
      { bild: 'k5b-start-4', kz: { pose: 'rennt', x: -6, h: 42, oben: 1, sagt: { rot: 'Wer ist schneller?', grau: 'Ich riech ihn auch!', sw: 'Erst matt, dann Markt.', creme: 'Warte auf mich!', weiss: 'Ich träum den Weg!', plauder: 'Augen auf, Krümel!' } }, sprecher: 'kruemel', motiv: 'Krümel läuft im Bootshaus auf die Tür zum Fischmarkt zu', text: 'Klar! Den Weg zum Fischmarkt find ich mit geschlossenen Augen.' }
    ],
    // Fable 20.12. (K1): Abschluss nach der Prüfung des Mattturms II, ohne Orden
    ende: [
      { bild: 'k5b-ende-1', kz: { pose: 'jubelt', x: -4, h: 54, oben: 1, sagt: { rot: 'Alles leuchtet!', grau: 'Gelb wie Pudding!', sw: 'Ein Meisterwerk!', creme: 'Oh, wie schön!', weiss: 'Wie tausend Sterne!', plauder: 'Sogar der Mond staunt!' } }, sprecher: 'wolke', motiv: 'Turmwächterin Wolke oben im Mattturm, aus jedem Fenster jeder Etage leuchtet Licht', text: 'Jetzt leuchtet der ganze Mattturm. Bis ins letzte Fenster!' },
      { bild: 'k5b-ende-kruemel', kz: { pose: 'winkt', eigen: { plauder: 'lacht' }, x: -5, h: 48, oben: 1, sagt: { rot: 'Noch eins! Noch eins!', grau: 'Kuss? Lieber ein Keks.', sw: 'Sehr gut gemerkt!', creme: 'Bist du schlau!', weiss: 'Todeskuss? Wie im Märchen!', plauder: 'Krümel, du redest wie ich!' } }, sprecher: 'kruemel', motiv: 'Krümel zählt an seinen Pfoten ab, hinter ihm drei kleine Bretter mit Mattbildern', text: 'Grundreihe, Todeskuss, Treppe. Zeig mir noch eins! Ich sag dir, welches es ist.' },
      { bild: 'k5b-ende-2', kz: { pose: 'rennt', x: -6, h: 42, oben: 1, sagt: { rot: 'Auf zum Fischmarkt!', grau: 'Fisch? Ich lauf schon!', sw: 'Was mag der kosten?', creme: 'So viele Lichter!', weiss: 'Passt ein Turm in den Korb?', plauder: 'Den Markt hör ich bis hier!' } }, sprecher: 'mira', motiv: 'Mira zeigt vom Turm hinunter auf einen bunten Markt am Hafen', text: 'Und was ist ein Turm wert? Das finden wir auf dem Fischmarkt raus.' }
    ]
  },
  k5d: {
    start: [
      { bild: 'k5d-start-1', sprecher: 'mira', motiv: 'Ein elegantes Schloss auf einem Hügel, über dem Tor eine große Krone; Mira und die neue Katze gehen den Weg hinauf', text: 'Willkommen im Damenschloss. Heute reichen uns König und Dame zum Matt.' },
      { bild: 'k5d-start-2', sprecher: 'koenigin', motiv: 'Königin Samtpfote steht im Saal vor einem Schachbrett mit nur drei Figuren: weißer König, weiße Dame, schwarzer König; im Hintergrund lacht der Baron', text: 'Der Baron wettet, meine Wachen schaffen das nie. Bisher war es jedes Mal Patt.' },
      { bild: 'k5d-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel hebt warnend die Pfote vor dem Brett mit König und Dame', text: 'Kenn ich aus dem Café. Kein Schach, aber wer dran ist, hat keinen Zug mehr. Patt!' },
      { bild: 'k5d-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf das Brett: Um den schwarzen König leuchtet ein goldener Kasten, die Dame steht daneben', text: 'Erst sperrst du den König mit der Dame ein. Am Rand brauchst du deinen König dazu.' }
    ],
    vorPruefung: [
      { bild: 'k5d-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt frech auf dem Thron der Königin und hält ein Zählbrett mit vielen Strichen hoch', spaet: 'Fünfzig Züge. Früher hätte ich auf Patt gewettet. Heute … mal sehen.', text: 'Fünfzig Züge. Wenn’s Patt wird, gewinne ich die Wette!' },
      { bild: 'k5d-koenigin-1', sprecher: 'koenigin', motiv: 'Die Königin stellt König und Dame auf ein Brett, der schwarze König steht in der Mitte', text: 'Diesmal ohne Hilfskasten und ohne Tipp. Setz den König matt.' }
    ],
    ende: [
      { bild: 'k5d-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote empfängt die neue Katze im Saal des Damenschlosses und überreicht einen Orden mit einer Krone', text: 'Matt. Kein Patt. Meine Wachen hätten gern eine Vorführung. Aber erst einmal dein Orden!' },
      { bild: 'k5d-ende-baron', sprecher: 'baron', motiv: 'Der Baron steigt vom Thron und lässt die Sanduhr fallen', spaet: 'Kein Patt. Hm. Sauber zu Ende gespielt.', text: 'Kein Patt? Dann ist die Wette wohl verloren …' },
      { bild: 'k5d-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel verbeugt sich vor der Königin, eine kleine Dame unter dem Arm', text: 'Fast hätte ich ihm das letzte Feld weggenommen. Und er stand gar nicht im Schach!' }
    ]
  },
  k6: {
    start: [
      { bild: 'k6-start-1', kz: { pose: 'winkt', x: 9, h: 46 }, sprecher: 'mira', motiv: 'Bunter Fischmarkt mit vielen Ständen, Katzen feilschen, Fischkisten aus Flosses Hafen, Waagen, Wimpel', text: 'Auf dem Fischmarkt bezahlen wir mit Fischen. Makrele kennt jeden Preis.' },
      { bild: 'k6-start-2', kz: { pose: 'staunt', x: 28, h: 42 }, sprecher: 'makrele', motiv: 'Fischhändler Makrele (Kopftuch, Gummistiefel) steht ratlos vor ihrem leeren Stand, daneben ein Schild mit durchgestrichenen Preisen (ohne Schrift, nur Fischsymbole)', text: 'Der Baron hat alle Figuren aufgekauft. Jetzt verlangt er zehn Fische für einen einzigen Bauern!' },
      { bild: 'k6-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel zählt begeistert Fische an seinen Pfoten ab', text: 'Zehn Fische? Ist da die ganze Mannschaft in der Tüte?' },
      { bild: 'k6-start-3', kz: { pose: 'denkt', x: 80, dreh: 1, h: 33 }, sprecher: 'mira', motiv: 'Mira hält eine Tafel mit Figuren und Fischsymbolen hoch: ein Fisch beim Bauern, drei bei Springer und Läufer, fünf beim Turm, neun bei der Dame', text: 'Ein Bauer, Krümel. Der kostet sonst einen einzigen Fisch.' }
    ],
    vorPruefung: [
      { bild: 'k6-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt hinter einem Marktstand voller Schachfiguren und hält lächelnd zwei Bauern hin', text: 'Ein Angebot nur für dich. Meine zwei Bauern für deinen einen Turm. Zwei für einen!' },
      { bild: 'k6-baron-2', sprecher: 'makrele', motiv: 'Makrele legt sechs Preisschilder (ohne Schrift) vor die neue Katze', text: 'Halt! Zähl mal die Fische statt der Figuren. Wer macht da das Geschäft?' }
    ],
    ende: [
      { bild: 'k6-dank', sprecher: 'makrele', motiv: 'Fischhändler Makrele hinter ihrem Stand, wieder voller Fische und Schachfiguren, überreicht den sechsten Orden', text: 'Die Preise stimmen wieder! Einmal Orden Nummer sechs. Für dich geht der aufs Haus.' },
      { bild: 'k6-ende-1', sprecher: 'baron', motiv: 'Der Baron räumt beleidigt seinen Stand, Figuren purzeln aus einer Kiste', text: 'Wenn jeder die Preise kennt, verdient man ja nichts mehr. Ich gehe!' },
      { bild: 'k6-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält eine Dame fest an sich gedrückt', text: 'Zwei für einen! Fast hätte ich ihm meinen Turm gegeben.' },
      { bild: 'k6-ende-2', sprecher: 'mira', motiv: 'Mira und die neue Katze stehen am Ende des Markts vor einem Wegweiser mit fünf Schildern (ohne Schrift, nur Bildzeichen); dahinter liegen fünf Orte wie die Zacken eines Sterns um ein großes geschlossenes Tor', text: 'Da ist er, der Stern der fünf Orden! Du wählst, wo du anfängst.' },
      { bild: 'k6-ende-3', sprecher: 'mira', motiv: 'Mira zeigt auf das große Tor in der Mitte des Sterns, darüber fünf leere Plätze für Orden', text: 'Mit allen fünf hast du elf Orden. Dann öffnet sich das Turniertor!' }
    ]
  },
  k7: {
    start: [
      { bild: 'k7-start-1', sprecher: 'mira', motiv: 'Wiese mit großem, bunt gestreiftem Zirkuszelt, Wimpel, Wohnwagen; Mira und die neue Katze kommen an', text: 'Auf der Zirkuswiese braucht ihr gleich zwei Ziele im Blick.' },
      { bild: 'k7-start-2', sprecher: 'pirouette', motiv: 'Akrobatin Pirouette sitzt traurig in der Manege, neben ihr liegen zwei Jonglierbälle; der Baron sitzt grinsend in der ersten Reihe', text: 'Eins, zwei … plumps. Seit der Baron sagt, ich schaffe keine zwei Bälle gleichzeitig, fällt immer einer runter.' },
      { bild: 'k7-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft wie ein Springer und zeigt mit beiden Pfoten in zwei Richtungen', text: 'Zwei auf einmal? Ich glaub, das kann mein Springer.' },
      { bild: 'k7-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: Ein Springer greift zwei schwarze Figuren gleichzeitig an (zwei Pfeile, ohne Schrift)', text: 'Eine Figur greift zwei andere auf einmal an. Das ist eine Gabel. Was kann die Gegenseite retten?' }
    ],
    vorPruefung: [
      { bild: 'k7-baron-1', sprecher: 'baron', motiv: 'Der Baron steht als Zirkusdirektor mit Zylinder in der Manege', spaet: 'Den Trick kenne ich. Aber viermal? Da halte ich dagegen.', text: 'Zwei auf einmal? Ein Zirkustrick. Ich wette, viermal schafft ihr das nie!' },
      { bild: 'k7-baron-2', sprecher: 'pirouette', motiv: 'Pirouette hält sechs Reifen hoch, durch die man springen muss', text: 'Die Wette gilt! Sechs Reifen. Mit vier Gabeln hast du gewonnen. Manege frei!' }
    ],
    ende: [
      { bild: 'k7-dank', sprecher: 'pirouette', motiv: 'Pirouette jongliert strahlend mit zwei Bällen und überreicht dabei einen Orden', text: 'Eins, zwei … beide oben! Nimm dir den Orden. Ich hab gerade keine Pfote frei!' },
      { bild: 'k7-ende-1', sprecher: 'baron', motiv: 'Der Baron versucht selbst zu jonglieren, die Bälle fallen ihm auf den Kopf', spaet: 'Viermal. Wette verloren. Und zwar ehrlich.', text: 'Autsch! Wette verloren … So schwer kann das doch nicht sein!' },
      { bild: 'k7-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft wie ein Springer über die Manege', text: 'Die Springergabel merk ich mir. Nur für den Fall, dass ich mal gegen einen gewissen Kater spiele.' }
    ]
  },
  k8: {
    start: [
      { bild: 'k8-start-1', sprecher: 'mira', motiv: 'Sternwarte mit großer Kuppel auf einem Hügel bei Nacht, Sternenhimmel; Mira und die neue Katze steigen die Treppe hinauf', text: 'Willkommen in der Sternwarte. Professorin Komet sieht mit ihrem Fernrohr noch die fernsten Sterne.' },
      { bild: 'k8-start-2', sprecher: 'komet', motiv: 'Professorin Komet steht ratlos am großen Fernrohr, dessen Linsen verdreht sind; auf dem Boden liegt ein Schraubenschlüssel des Barons', text: 'Der Baron hat mein Fernrohr verstellt! Ich sehe nur den vordersten Stern. Wo sind die anderen?' },
      { bild: 'k8-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel kneift ein Auge zu und peilt mit der Pfote eine lange Linie entlang', text: 'Der Läufer zielt auf die erste Figur. Aber was ist mit der dahinter?' },
      { bild: 'k8-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: ein Läufer, auf seiner Linie zwei schwarze Figuren hintereinander (Pfeil durch beide)', text: 'Gute Frage. Schau hinter die erste Figur. Da verstecken sich gleich zwei Tricks. Spieß und Fesselung.' }
    ],
    vorPruefung: [
      { bild: 'k8-baron-1', sprecher: 'baron', motiv: 'Der Baron schaut verkehrt herum durch ein Fernrohr', spaet: 'Früher hab ich auch gesehen, was dahintersteht. Vielleicht schaue ich nicht mehr genau genug hin.', text: 'Was direkt vor mir steht, sehe ich. Das genügt vollkommen.' },
      { bild: 'k8-baron-2', sprecher: 'komet', motiv: 'Professorin Komet legt sechs Sternenkarten auf einen Tisch', text: 'Drei Spieße, drei Fesselungen. Und wo ist mein Stift? Ach, hinterm Ohr. Los geht’s!' }
    ],
    ende: [
      { bild: 'k8-dank', sprecher: 'komet', motiv: 'Professorin Komet schaut glücklich durch das wieder gerichtete Fernrohr und reicht einen Orden', text: 'Da ist der letzte Stern! Und hier dein Orden. Den hab ich extra festgehalten.' },
      { bild: 'k8-ende-1', sprecher: 'baron', motiv: 'Der Baron rückt sein Monokel zurecht und geht nachdenklich die Treppe der Sternwarte hinunter', text: 'Ich hab das Fernrohr extra verstellt. Und du kommst mir trotzdem dahinter.' },
      { bild: 'k8-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut durch das Fernrohr und staunt', text: 'Wenn mir jetzt einer im Weg steht, schau ich erst mal, wer dahintersteht.' }
    ]
  },
  k9: {
    start: [
      { bild: 'k9-start-1', sprecher: 'mira', motiv: 'Dichter Nebelwald mit hohen Bäumen, nur ein schmaler Pfad ist zu sehen; Mira und die neue Katze gehen vorsichtig hinein', text: 'Im Nebelwald kann man sich leicht verirren. Bleib kurz stehen. Schau noch mal hin.' },
      { bild: 'k9-start-2', sprecher: 'moos', motiv: 'Förster Moos mit Laterne an einem Baumstumpf, auf dem ein Schachbrett steht; im Nebel lauert der Schatten des Barons', text: 'Der Baron sagt, eine schlechte Partie ist verloren. Ich kenne da ein paar Auswege.' },
      { bild: 'k9-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut nachdenklich in den Nebel', text: 'Früher hätte ich schon aufgegeben. Aber was, wenn ich gar nicht gewinnen muss?' },
      { bild: 'k9-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: zwei Könige allein, dazwischen ein Händedruck-Symbol', text: 'Genau. Manchmal kannst du ein Unentschieden retten. Das heißt Remis.' }
    ],
    vorPruefung: [
      { bild: 'k9-baron-1', sprecher: 'baron', motiv: 'Der Baron tritt aus dem Nebel, er hat sich offensichtlich verlaufen und ist voller Blätter', spaet: 'Früher wollte ich nie ein Remis. Inzwischen … na ja.', text: 'Remis? Das gibt es bei mir nicht! Ich gewinne immer … meistens.' },
      { bild: 'k9-baron-2', sprecher: 'moos', motiv: 'Förster Moos stellt sechs kleine Bretter auf einen Baumstamm', text: 'Sechs Stellungen. Viermal fragst du dich: remis oder nicht? Zweimal rettest du dich selbst.' }
    ],
    ende: [
      { bild: 'k9-dank', sprecher: 'moos', motiv: 'Förster Moos leuchtet mit ihrer Laterne den Weg aus dem Wald und reicht einen Orden', text: 'Hier ist dein Orden. Hörst du das Rascheln? Da sucht noch jemand den Weg.' },
      { bild: 'k9-ende-1', sprecher: 'baron', motiv: 'Der Baron sitzt im Nebel auf einem Baumstumpf und schaut ein wenig traurig auf ein Brett', text: 'Remis … So eine Rettung hätte ich früher auch mal gebraucht. Wo geht es hier raus?' },
      { bild: 'k9-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel springt fröhlich aus dem Nebel', text: 'Komm, Baron. Hier geht’s raus. Ich kenn den Weg.' }
    ]
  },
  stern: {
    // Lehrkraft 19.12.: Der Baron taucht während der Ordensjagd auf und gewinnt Respekt. Nach Zahl der Sternorden, nicht nach
    // Ort, damit es zu jeder Reihenfolge passt (app.js nach der Ordensvergabe; der fünfte kommt mit dem Turniertor).
    // Seit 20.12. zu jedem Sternorden eine Szene; beim dritten verrät Mira, dass der Baron ihr Schüler war.
    orden1: [
      { bild: 'stern-baron-1', sprecher: 'baron', motiv: 'Der Baron lehnt am geschlossenen Turniertor in der Mitte des Sterns; eine Zacke leuchtet golden, er betrachtet sie skeptisch durch sein Monokel', text: 'Ein Sternorden? Hm. Vier Orte fehlen dir noch, und die sind viel schwerer.' },
      { bild: 'stern-mira-1', sprecher: 'mira', motiv: 'Mira lächelt die neue Katze an und zeigt auf die übrigen vier Zacken des Sterns', text: 'Lass ihn reden. Du suchst dir aus, wohin du als Nächstes gehst.' }
    ],
    orden2: [
      { bild: 'stern-kruemel-2', sprecher: 'kruemel', motiv: 'Krümel sitzt auf einem Meilenstein am Turniertor, zwei Zacken des Sterns leuchten golden', text: 'Schon zwei Sternorden! Meinst du, die Königin hat meinen Platz wirklich freigehalten?' },
      { bild: 'stern-mira-2', sprecher: 'mira', motiv: 'Mira legt Krümel eine Pfote auf die Schulter, hinter einem Busch lugt der Baron hervor', text: 'Die Königin hält Wort. Und schaut mal, wer uns schon die ganze Zeit folgt.' }
    ],
    orden3: [
      { bild: 'stern-baron-3', sprecher: 'baron', motiv: 'Der Baron steht nachdenklich vor dem Turniertor, drei Zacken des Sterns leuchten golden; er hat das Monokel abgenommen', text: 'Schon drei Sternorden … Erst schauen, dann ziehen. Genau wie meine Lehrerin … äh … wie sich das gehört.' },
      { bild: 'stern-kruemel-3', sprecher: 'kruemel', motiv: 'Krümel zupft Mira am Schal und schaut dem Baron nach, der schnell davongeht', text: 'Seine Lehrerin? Der Baron hatte eine Lehrerin? Wer war das denn?' },
      { bild: 'stern-mira-3', sprecher: 'mira', motiv: 'Mira lächelt geheimnisvoll', text: 'Das erzähle ich euch, wenn das Turniertor aufgeht. Nur noch zwei Orte!' }
    ],
    orden4: [
      { bild: 'stern-baron-4', sprecher: 'baron', motiv: 'Der Baron steht vor dem Turniertor, vier Zacken leuchten golden; er wirkt unsicher', text: 'Vier … Noch ein Ort, dann stehst du vor dem Turniertor. Das hätte ich nicht gedacht.' },
      { bild: 'stern-mira-4', sprecher: 'mira', motiv: 'Mira zwinkert der neuen Katze zu', text: 'Der Baron zählt inzwischen besser mit als wir. Welcher Ort fehlt uns noch?' }
    ]
  },
  kl: {
    start: [
      { bild: 'kl-start-1', sprecher: 'mira', motiv: 'Ein Zeltlager mit Wimpeln hinter dem offenen Turniertor; Katzen schreiben an kleinen Tischen Züge auf, an einer Tafel hängt ein großes Schachbrett', text: 'Willkommen im Turnierlager! Wir fangen mit den Adressen der Felder an.' },
      { bild: 'kl-start-2', sprecher: 'kruemel', motiv: 'Krümel hält stolz eine Startkarte mit Krone hoch, auf dem Tisch liegt ein Partieformular', text: 'Mein Name steht auf der Startkarte! Die Königin hat Wort gehalten. Die erste Maus im Turnier!' }
    ],
    // Fable 20.12. (K2): Nach dem bestandenen Probe-Bauerndiplom bekommt das Kind seine Startkarte.
    ende: [
      { bild: 'kl-ende-1', sprecher: 'mira', motiv: 'Mira überreicht der neuen Katze eine Startkarte mit goldener Krone (ohne Schrift); im Hintergrund das Zeltlager', text: 'Bestanden! Hier ist deine Startkarte für das Große Katzenturnier.' },
      { bild: 'kl-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält seine eigene Startkarte neben die der neuen Katze und strahlt', text: 'Jetzt haben wir beide eine! Meine lag heute Nacht unter meinem Kopfkissen.' }
    ]
  },
  tor: {
    // Lehrkraft 19.12.: Mit allen elf Orden öffnet sich das Turniertor feierlich (nach der fünften Sternprüfung)
    offen: [
      { bild: 'tor-offen-1', sprecher: 'mira', motiv: 'Das große Turniertor in der Mitte des Sterns öffnet sich langsam, die fünf Zacken des Sterns leuchten golden', text: 'Alle elf Orden! Das Turniertor öffnet sich. Dahinter liegt das Turnierlager.' },
      { bild: 'tor-offen-2', sprecher: 'baron', motiv: 'Der Baron steht auf der anderen Seite des Tors, die Arme verschränkt, und nickt widerwillig anerkennend', text: 'Elf Orden? Hm. Nicht schlecht. Wir sehen uns im Finale.' },
      { bild: 'tor-offen-kruemel', sprecher: 'kruemel', motiv: 'Krümel steht mit verschränkten Armen vor Mira und schaut sie erwartungsvoll an', text: 'Das Tor ist offen. Jetzt erzähl! Wer war die Lehrerin vom Baron?' },
      { bild: 'tor-offen-mira', sprecher: 'mira', motiv: 'Mira schaut dem Baron nach; vor ihrem inneren Auge ein junger Kater an einem Schachbrett', text: 'Ich. Schnurr war mein Schüler. Mein bester. Irgendwann wollte er nur noch gewinnen und nichts mehr lernen.' }
    ]
  },
  k10: {
    // Lehrkraft 20.12.2026: K.-o.-Turnier mit drei Partien. Nach der 1. Runde wirft der Baron Krümel raus, nach dem
    // Halbfinale steht er selbst im Finale. Szenen „viertel“ und „halb“ kommen nach der gewonnenen Runde (st.nachSzene).
    // Im Turnierbaum stehen die Besten der Orte (Makrele, Tatze, Pirouette, Komet, Moos), der Baron, Krümel und das Kind.
    start: [
      { bild: 'k10-start-1', sprecher: 'mira', motiv: 'Eine große Turnierhalle; an der Wand hängt ein riesiger Turnierbaum mit acht kleinen Porträts, ohne Schrift', text: 'Acht spielen mit. Wer gewinnt, kommt weiter. Mit elf Orden darfst du hier jede Runde wiederholen.' },
      { bild: 'k10-start-2', sprecher: 'brezel', motiv: 'Auf der Tribüne jubeln Brezel, Kapitän Flosse und Turmwächterin Wolke, in der Mitte sitzt Königin Samtpfote', text: 'Ich hab für alle Brezeln mitgebracht! Flosse, lass den anderen auch welche!' },
      { bild: 'k10-start-3', sprecher: 'kruemel', motiv: 'Krümel steht aufgeregt neben dem Turnierbaum und zeigt auf sein Porträt; gleich daneben hängt das Porträt des Barons (ohne Schrift)', text: 'Gleich in der ersten Runde spiele ich gegen den Baron. Drück mir die Pfoten!' },
      { bild: 'k10-start-baron', sprecher: 'baron', motiv: 'Der Baron schaut Krümel durch sein Monokel von oben herab an', text: 'Eine Maus im Katzenturnier? Ist das ein Druckfehler?' },
      { bild: 'k10-start-4', sprecher: 'mira', motiv: 'Mira zeigt auf den Turnierbaum: drei Spalten bis zum Pokal (ohne Schrift)', text: 'Drei Siege bis zum Pokal. Zuerst spielst du gegen Makrele. Lass dir Zeit.' }
    ],
    viertel: [
      { bild: 'k10-viertel-1', sprecher: 'kruemel', motiv: 'Krümel sitzt traurig vor einem Schachbrett, sein König liegt umgekippt; der Baron steht siegessicher daneben', text: 'Der Baron hat mich rausgeworfen. Aber seinen Turm hab ich gekriegt. Mit einer Springergabel!' },
      { bild: 'k10-viertel-2', sprecher: 'baron', motiv: 'Der Baron hängt Krümels Porträt vom Turnierbaum ab und reibt sich die Pfote', text: 'Diese Gabel … die hab ich wirklich nicht gesehen. Bis zum Finale. Wenn du so weit kommst.' },
      { bild: 'k10-viertel-3', sprecher: 'mira', motiv: 'Mira legt Krümel tröstend eine Pfote auf die Schulter und schaut die neue Katze entschlossen an', text: 'Krümel, du hast ihn überrascht. Und du spielst jetzt gegen Tatze. Auf in die zweite Runde!' }
    ],
    halb: [
      { bild: 'k10-halb-1', sprecher: 'tatze', motiv: 'Trainer Tatze reicht der neuen Katze nach der Partie die Pfote', text: 'Du hast mich ehrlich geschlagen. Schon wieder! Wer hat dich eigentlich trainiert? Ach ja. Ich!' },
      { bild: 'k10-halb-2', sprecher: 'kruemel', motiv: 'Krümel zeigt aufgeregt auf den Turnierbaum: Im Finale stehen die neue Katze und der Baron', text: 'Der Baron hat auch gewonnen. Im Finale also du gegen ihn! Ich sitze in der ersten Reihe.' }
    ],
    vorPruefung: [
      { bild: 'k10-mira-final', sprecher: 'mira', motiv: 'Mira steht am Rand der Halle und schaut auf den Finaltisch', text: 'Hier hab ich früher gesessen. Heute sitzt du hier.' },
      { bild: 'k10-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt am Finaltisch in der Mitte der Halle, das Publikum ist still', text: 'Du hast dir den Platz am Finalbrett verdient. Respekt.' },
      { bild: 'k10-baron-2', sprecher: 'baron', motiv: 'Der Baron stellt die Figuren auf und rückt seinen König zurecht', text: 'Eine ganze Partie. Möge die bessere Katze gewinnen!' }
    ],
    ende: [
      { bild: 'k10-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote überreicht der neuen Katze den großen Pokal; alle Katzen jubeln, Konfetti', text: 'Der Pokal gehört dir! Du hast das Große Katzenturnier gewonnen!' },
      { bild: 'k10-ende-1', sprecher: 'baron', motiv: 'Der Baron starrt fassungslos auf das Brett, das Monokel fällt ihm heraus', text: 'Du hast gewonnen. Ehrlich und verdient. Für den zweiten Platz hab ich jetzt auch jemanden. Mich.' },
      { bild: 'k10-ende-mira', sprecher: 'mira', motiv: 'Mira tritt an den Finaltisch und schaut den Baron ruhig an', text: 'Weißt du noch, Schnurr? Früher hast du nach jeder Niederlage gefragt, wie der Zug ging.' },
      { bild: 'k10-ende-baron2', sprecher: 'baron', motiv: 'Der Baron nimmt das Monokel ab und senkt den Kopf', text: 'Meisterin … würdest du mich wieder unterrichten?' },
      { bild: 'k10-ende-mira2', sprecher: 'mira', motiv: 'Mira lächelt', text: 'Morgen früh. Und bring dein Schachbrett mit.' },
      { bild: 'k10-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft auf den Tisch und streckt dem Baron die Pfote hin', text: 'Du kannst auch gegen mich üben!' },
      { bild: 'k10-ende-baron3', sprecher: 'baron', motiv: 'Der Baron schaut Krümel an und schlägt zögernd ein', text: 'Krümel … zeigst du mir noch mal die Gabel mit meinem Turm?' },
      { bild: 'k10-ende-2', sprecher: 'mira', motiv: 'Mira, Krümel, der Baron und die neue Katze schauen in den Sonnenuntergang, in der Ferne ein großes Gebäude mit vielen Türmen', text: 'Bauerndiplom und Schachuniversität können warten. Heute feiern wir dich!' }
    ]
  }
};
