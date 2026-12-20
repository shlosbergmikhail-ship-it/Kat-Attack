// ===== Geschichte: Szenen am Kapitelanfang, vor der Prüfung und am Kapitelende =====
// Jede Szene: 2–3 Bilder mit Sprechblase. `bild` ist der feste Dateiname (bilder/<bild>.png, später aus Scenario),
// `motiv` beschreibt das Bild für die Grafikliste. Kein Text im Bild – der Text steht in der Sprechblase.
// Seit 1.12.2026 roter Faden: das Große Katzenturnier. Jede Kapitelprüfung gibt einen Orden (seit 12.12. Orden statt Stempel).
// Audit 19.12.: Solange die Bilder fehlen, beschreiben die Texte selbst, was gezeigt wird (kein „Siehst du …?“).
// Fehlerliste 18.12. (T1, T2): durchgehend „Orden“. Seit 19.12. (Stern der fünf Orden): elf Orden, sechs auf dem Pflichtweg und
// fünf in den Sternorten. Die Sternorte sind in beliebiger Reihenfolge spielbar, ihre Szenen verweisen deshalb auf keinen anderen Ort.
// Seit dem Testbericht: In jedem Ort gibt es eine Katze, der der Baron Ärger gemacht hat. Ihr Dank ist der Orden.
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
  tatze: { name: 'Trainerin Tatze', kurz: 'T', farbe: '#4f8a4f', bild: 'kopf-tatze', figur: 'sportliche, flinke Katze mit Stirnband und Trillerpfeife (Katzenarena)' },
  koenigin: { name: 'Königin Samtpfote', kurz: 'K', farbe: '#b08a2e', bild: 'kopf-koenigin', figur: 'elegante Katze mit Krone (Königshof)' },
  moos: { name: 'Försterin Moos', kurz: 'Mo', farbe: '#4f7a3a', bild: 'kopf-moos', figur: 'ruhige, alte Waldkatze mit grünem Filzhut, Moos im Fell und einer Laterne (Nebelwald)' },
  komet: { name: 'Professorin Komet', kurz: 'Ko', farbe: '#3b4f9c', bild: 'kopf-komet', figur: 'zerstreute Sternenforscherin mit runder Brille, Sternenumhang und kleinem Fernrohr unter dem Arm (Sternwarte)' },
  pirouette: { name: 'Akrobatin Pirouette', kurz: 'Pi', farbe: '#c2477a', bild: 'kopf-pirouette', figur: 'schlanke, gelenkige Zirkuskatze im glitzernden Trikot, jongliert mit zwei Bällen (Zirkuswiese)' },
  makrele: { name: 'Marktfrau Makrele', kurz: 'Ma', farbe: '#2f8a86', bild: 'kopf-makrele', figur: 'flinke, gesprächige Katze mit Kopftuch, Gummistiefeln und Geldbeutel am Gürtel (Fischmarkt)' },
  kruemel: { name: 'Krümel', kurz: 'Kr', farbe: '#d08a3c', bild: 'kopf-kruemel', figur: 'kleine, freche Hafenmaus mit rotem Halstuch aus dem Mäusehafen; lernt von Anfang an mit der neuen Katze Schach und wird dabei immer besser' },
  wolke: { name: 'Turmwächterin Wolke', kurz: 'W', farbe: '#6f7f99', bild: 'kopf-wolke', figur: 'graue, weise Katze mit Laterne und langem Umhang (Mattturm)' }
};
window.STORY = {
  // Prolog (Drehbuch PRO, Lehrkraft 12.12.): Begrüßung beim allerersten Start, nach der Kätzchenwahl. {hallo} wird zu „Hallo, <Spitzname>! “ bzw. „Hallo! “.
  prolog: {
    start: [
      { bild: 'pro-1', sprecher: 'mira', motiv: 'Dorfplatz im Katzendorf, am Brunnen hängt das Turnierplakat; Mira begrüßt die neue Katze', text: '{hallo}Du willst Schach lernen? Für das Große Katzenturnier brauchst du elf Orden. Ich helfe dir.' },
      { bild: 'pro-2', sprecher: 'baron', motiv: 'Der Baron steht am Turnierplakat und stellt sich überheblich vor', text: 'Ein neuer Herausforderer? Hervorragend! Ich brauche noch jemanden für den zweiten Platz.' },
      { bild: 'pro-3', sprecher: 'mira', motiv: 'Mira lächelt und zeigt Richtung Bäckerei', text: 'Das sagt er zu allen. Dein erstes Abenteuer wartet gleich hier im Katzendorf.' }
    ]
  },
  k1: {
    start: [
      { bild: 'k1-start-1', sprecher: 'mira', motiv: 'Ankunft im Katzendorf: kleine Häuser, überall Katzen an Schachbrettern; Mira (alte Katze, Brille, Schal) begrüßt die neue Katze, am Dorfplatz hängt das Turnierplakat (ohne Schrift)', text: 'Willkommen im Katzendorf! Ich bin Meisterin Mira. Früher habe ich das Große Katzenturnier dreimal gewonnen. Bald ist es wieder so weit: Mitspielen darf, wer auf dem Weg dorthin elf Orden sammelt.' },
      { bild: 'k1-start-3', sprecher: 'brezel', motiv: 'Bäckerin Brezel steht vor ihrer Bäckerei neben einem umgekippten Fischkorb, die Fische liegen über ein großes Schachbrett verstreut; im Hintergrund schleicht der Baron davon', text: 'Hilfe! Der Baron hat meinen Fischkorb umgestoßen, und jetzt liegen alle Fische auf dem Dorfbrett! Hilfst du mir beim Einsammeln? Jede Figur zieht anders, so lernst du sie kennen.' },
      { bild: 'k1-start-kruemel', sprecher: 'kruemel', motiv: 'Aus dem umgekippten Fischkorb krabbelt eine kleine Maus mit rotem Halstuch (Krümel), einen Fisch im Maul', text: 'Hihi, erwischt! Ich bin Krümel aus dem Mäusehafen. Ich wollte nur einen Fisch probieren … Lernst du Schach? Ich will auch! Aber Mäuse lässt nie jemand mitspielen.' },
      { bild: 'k1-start-2', sprecher: 'mira', motiv: 'Mira beugt sich lächelnd zu Krümel hinunter', text: 'Bei mir darf jeder Schach lernen, auch eine Maus. Dann lernt ihr zwei zusammen!' },
      // Lehrkraft 20.12. (Test Kapitel 1): Was Schach ist, steht in der Geschichte, nicht in einer eigenen Station
      { bild: 'k1-start-frage', sprecher: 'kruemel', motiv: 'Krümel kratzt sich am Kopf und schaut auf das große Dorfbrett', text: 'Und was ist Schach überhaupt?' },
      { bild: 'k1-start-4', sprecher: 'mira', motiv: 'Mira zeigt auf das Dorfbrett: unten weiße, oben schwarze Figuren, in der Mitte je ein König mit Krone', text: 'Zwei spielen gegeneinander, Weiß und Schwarz, und ziehen abwechselnd. Wer den König des anderen fängt, gewinnt. Zuerst lernt ihr, wie jede Figur zieht.' }
    ],
    vorPruefung: [
      { bild: 'k1-baron-1', sprecher: 'baron', motiv: 'Baron von Schnurr (eingebildeter Adelskater, Monokel, Weste) taucht hochnäsig auf', text: 'Na so was, ein Neuling! Ich bin Baron von Schnurr. Das Große Turnier gewinne ich, seit Mira nicht mehr spielt. Und das bleibt so!' },
      { bild: 'k1-baron-2', sprecher: 'baron', motiv: 'Der Baron zeigt mit der Pfote auf die neue Katze, grinst', text: 'Niemand im Katzendorf springt so elegant wie ich. Jetzt zeig mal, was du kannst!' }
    ],
    ende: [
      { bild: 'k1-ende-1', sprecher: 'baron', motiv: 'Der Baron verschränkt beleidigt die Arme, Monokel rutscht', text: 'Pah! Anfängerglück. Beim nächsten Mal bin ich vorbereitet!' },
      { bild: 'k1-dank', sprecher: 'brezel', motiv: 'Bäckerin Brezel überreicht der neuen Katze strahlend einen Orden, daneben der volle Fischkorb', text: 'Alle Fische wieder da! Danke! Und weil du so geholfen hast: der erste Orden für dich.' },
      { bild: 'k1-ende-2', sprecher: 'mira', motiv: 'Mira lächelt, im Hintergrund der Weg zum Hafen', text: 'Lass den Baron reden. Du kennst jetzt alle Figuren. Als Nächstes gehen wir zum Mäusehafen.' },
      { bild: 'k1-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft aufgeregt über das Dorfbrett und zeigt auf einen Springer', text: 'Da wohne ich! Und ich kenne jetzt auch alle Figuren. Nur der Springer ist komisch: Der hüpft einfach über alle drüber!' }
    ]
  },
  k2: {
    start: [
      { bild: 'k2-start-1', sprecher: 'mira', motiv: 'Hafen mit Booten und Fischer-Katzen; zwischen den Kisten winken kleine Hafenmäuse, Krümel winkt zurück', text: 'Das ist der Mäusehafen. Hier wohnen die Fischer-Katzen und die Hafenmäuse, Krümels Familie.' },
      { bild: 'k2-start-2', sprecher: 'mira', motiv: 'Mira erklärt an einem Brett auf einer Kiste', text: 'Im Schach heißt fangen: schlagen. Du ziehst auf das Feld einer fremden Figur und nimmst sie vom Brett.' },
      { bild: 'k2-start-3', sprecher: 'flosse', motiv: 'Kapitän Flosse am Steg, auf seinem Boot machen sich die Matrosen des Barons (freche Kater in Ringelshirts) an den Fischkisten zu schaffen; der Baron lacht in einem Ruderboot im Hintergrund', text: 'Ahoi! Der Baron hat seine Matrosen auf meine Boote geschickt, und die fressen meinen Fang! Schlagt sie vom Deck!' },
      { bild: 'k2-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel krempelt die Ärmel hoch und will sofort aufs Boot stürmen', text: 'Ich schlage alles, was ich sehe! Zack, zack, zack!' },
      { bild: 'k2-start-4', sprecher: 'flosse', motiv: 'Kapitän Flosse hält Krümel lachend am Halstuch fest', text: 'Langsam, kleine Maus! Wer gierig schlägt, wird selbst geschlagen. Schau erst, ob die Figur geschützt ist.' }
    ],
    vorPruefung: [
      { bild: 'k2-baron-1', sprecher: 'baron', motiv: 'Der Baron steht als Kapitän auf einem Boot', text: 'Da bist du ja wieder! Meine Matrosen warten schon auf dich.' },
      { bild: 'k2-baron-2', sprecher: 'baron', motiv: 'Der Baron zeigt auf seine Mannschaft', text: 'Mal sehen, ob du weißt, wann sich Schlagen lohnt!' }
    ],
    ende: [
      { bild: 'k2-ende-1', sprecher: 'baron', motiv: 'Der Baron sitzt nass auf dem Steg', text: 'Hmpf. Meine Matrosen waren heute müde.' },
      { bild: 'k2-dank', sprecher: 'flosse', motiv: 'Kapitän Flosse salutiert auf seinem Boot, die Matrosen des Barons sind fort, er hält den zweiten Orden hoch', text: 'Kein einziger Matrose des Barons mehr an Bord! Du bist ein echter Hafenheld. Hier, der zweite Orden!' },
      { bild: 'k2-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel tippt sich nachdenklich an die Stirn, vor ihm ein Brett auf einer Kiste', text: 'Vorhin hätte ich fast meinen Turm verschenkt. Jetzt schaue ich immer erst: Ist die Figur geschützt?' },
      { bild: 'k2-ende-2', sprecher: 'mira', motiv: 'Mira, Krümel und die neue Katze gehen Richtung einer großen Arena', text: 'Ihr schlagt mit jeder Figur und wisst, wann es sich lohnt. Jetzt seid ihr bereit für die Katzenarena.' }
    ]
  },
  k3: {
    start: [
      { bild: 'k3-start-1', sprecher: 'mira', motiv: 'Große runde Arena mit Zuschauer-Katzen und Fahnen', text: 'Das ist die Katzenarena. Hier trainieren die Spielerinnen und Spieler für das Große Katzenturnier.' },
      { bild: 'k3-start-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett ohne Könige', text: 'Erst kämpfen wir ohne König. Ein Bauer auf der letzten Reihe verwandelt sich, am liebsten in eine Dame. Gewonnen hat, wer alle gegnerischen Figuren schlägt.' },
      { bild: 'k3-start-3', sprecher: 'tatze', motiv: 'Trainerin Tatze mit Trillerpfeife vor fast leeren Zuschauerrängen, ein paar ängstliche Katzen lugen hinter einer Bank hervor', text: 'Der Baron hat allen erzählt, dass niemand gegen ihn gewinnen kann. Jetzt traut sich keiner mehr in die Arena! Spielt ihr mit?' },
      { bild: 'k3-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel springt in die Arena und schiebt einen Bauern nach vorn', text: 'Klar! Ich ziehe einfach immer nach vorn, dann gewinne ich!' },
      { bild: 'k3-start-4', sprecher: 'tatze', motiv: 'Trainerin Tatze lacht und hebt die Pfote', text: 'Hier zieht dein Gegner auch, Krümel. Denkt vor jedem Zug: Was hat er vor?' }
    ],
    vorPruefung: [
      { bild: 'k3-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt breitbeinig ganz oben auf der Tribüne und ruft herunter', text: 'Gegen mich hättest du sowieso keine Chance. Spiel ruhig erst gegen die Trainerin!' },
      { bild: 'k3-baron-2', sprecher: 'tatze', motiv: 'Trainerin Tatze stellt König und acht Bauern auf, die Trillerpfeife um den Hals', text: 'Jetzt spielst du gegen mich: König und acht Bauern auf jeder Seite. Zeig allen, dass man in dieser Arena gewinnen kann!' }
    ],
    ende: [
      { bild: 'k3-ende-1', sprecher: 'baron', motiv: 'Der Baron steht auf der Tribüne auf und schnaubt', text: 'Gegen die Trainerin gewonnen? Pah. Im Großen Katzenturnier spielst du gegen mich, und dann sieht das ganz anders aus!' },
      { bild: 'k3-dank', sprecher: 'tatze', motiv: 'Trainerin Tatze pfeift begeistert, die Ränge sind wieder voll, jubelnde Katzen; sie überreicht den dritten Orden', text: 'Die Zuschauer sind zurück, und alle wollen wieder spielen! Training geschafft, hier ist Orden Nummer drei.' },
      { bild: 'k3-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel sitzt mit Tatze am Brett und zeigt auf eine Figur des Gegners', text: 'Ich habe immer nur auf meine eigenen Figuren geschaut. Jetzt schaue ich auch, was der andere vorhat!' },
      { bild: 'k3-ende-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein Schloss mit Krone auf dem Tor', text: 'Jetzt dürft ihr an den Königshof. Dort wartet die wichtigste Figur.' }
    ]
  },
  k4: {
    start: [
      { bild: 'k4-start-1', sprecher: 'koenigin', motiv: 'Thronsaal, Königin Samtpfote (elegante Katze mit Krone) begrüßt die neue Katze', text: 'Willkommen am Königshof, junge Katze! Ich bin Königin Samtpfote und lade jedes Jahr zum Großen Katzenturnier ein. Hier dreht sich alles um den König.' },
      { bild: 'k4-start-2', sprecher: 'mira', motiv: 'Mira neben einem König auf dem Brett, ein Pfeil zeigt auf ihn', text: 'Wird der König angegriffen, heißt das Schach. Dann muss er sofort gerettet werden.' },
      { bild: 'k4-start-3', sprecher: 'koenigin', motiv: 'Zwei Katerkönige mit Kronen stehen sich zu nah gegenüber und fauchen sich mit gesträubtem Fell an; die Wachen-Katzen schauen erschrocken', text: 'Der Baron hat meinen Wachen erzählt, Könige dürften nebeneinander stehen.' },
      { bild: 'k4-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut verlegen zu Boden', text: 'Stimmt das etwa nicht? Das hat er mir auch erzählt!' },
      { bild: 'k4-start-4', sprecher: 'koenigin', motiv: 'Königin Samtpfote hebt streng die Pfote, zwischen den Königen ist ein freies Feld markiert', text: 'Unsinn! Zwischen zwei Königen bleibt immer ein Feld frei, sonst gibt’s Fauchkrach! Hilfst du mir, den Wachen die echten Regeln beizubringen: Schach geben, den König retten?' }
    ],
    vorPruefung: [
      { bild: 'k4-baron-1', sprecher: 'baron', motiv: 'Der Baron verbeugt sich übertrieben vor der Königin', text: 'Mein König steht immer sicher! Den kriegst du nie.' },
      { bild: 'k4-baron-2', sprecher: 'baron', motiv: 'Der Baron grinst listig', text: 'Aber deinen König werde ich jagen. Pass gut auf!' }
    ],
    ende: [
      { bild: 'k4-ende-1', sprecher: 'baron', motiv: 'Der Baron springt empört auf, Monokel fällt heraus', text: 'Schach? Mir? Das ist ja unerhört!' },
      { bild: 'k4-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote überreicht im Thronsaal feierlich den vierten Orden, die Wachen verbeugen sich', text: 'Meine Wachen kennen jetzt alle Regeln. Danke, junge Katze! Nimm den vierten Orden, mit königlichem Gruß.' },
      { bild: 'k4-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel steht stramm wie eine Wache, eine kleine Krone schief auf dem Kopf', text: 'Schach heißt: Der König ist in Gefahr. Dann muss er sofort gerettet werden. Hab ich mir gemerkt!' },
      { bild: 'k4-ende-2', sprecher: 'mira', motiv: 'Mira zeigt auf einen hohen Turm hinter dem Schloss', text: 'Jetzt fehlt nur noch ein Schritt: das Matt. Wir steigen auf den Mattturm.' }
    ]
  },
  k5: {
    start: [
      { bild: 'k5-start-1', sprecher: 'mira', motiv: 'Hoher Turm mit Wendeltreppe, oben eine Fahne', text: 'Das ist der Mattturm. Ganz oben lernt man das Wichtigste im Schach.' },
      { bild: 'k5-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut die lange Wendeltreppe hinauf', text: 'Schach und Matt, das ist doch dasselbe, oder?' },
      { bild: 'k5-start-2', sprecher: 'mira', motiv: 'Mira zeigt einen umgekippten König auf dem Brett', text: 'Nein, Krümel. Matt heißt: Der König steht im Schach und kann sich nicht mehr retten. Dann ist die Partie gewonnen.' },
      { bild: 'k5-start-3', sprecher: 'wolke', motiv: 'Turmwächterin Wolke mit erloschener Laterne am Fuß der Wendeltreppe, auf jeder Stufe liegt ein kleines Schachbrett', text: 'Der Baron hat auf jede Stufe ein Rätsel gelegt, und ich komme nicht mehr hinauf zu meinem Turmlicht! Hilfst du mir? Finde auf jeder Stufe den Zug, der matt setzt.' }
    ],
    vorPruefung: [
      { bild: 'k5-baron-1', sprecher: 'baron', motiv: 'Der Baron wartet oben auf der Turmspitze, Wind im Fell', text: 'Ganz oben treffen wir uns wieder! Diesmal setze ICH dich matt.' },
      { bild: 'k5-baron-2', sprecher: 'baron', motiv: 'Der Baron hält fünf Rätselkarten hoch', text: 'Fünf Matt-Rätsel. Wer sie löst, bekommt den Orden vom Mattturm. Die Rätsel habe ich mir selbst ausgedacht!' }
    ],
    ende: [
      { bild: 'k5-ende-1', sprecher: 'baron', motiv: 'Der Baron stapft beleidigt die Wendeltreppe hinunter', text: 'Matt? Ich bin matt? Das war Zufall! Wir sehen uns beim Turnier!' },
      { bild: 'k5-dank', sprecher: 'wolke', motiv: 'Turmwächterin Wolke entzündet oben auf dem Turm ihre Laterne, das Licht leuchtet weit übers Land; sie reicht den fünften Orden', text: 'Mein Turmlicht leuchtet wieder! Danke. Hier ist der fünfte Orden.' },
      { bild: 'k5-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält stolz ein kleines Brett hoch, darauf ein Matt', text: 'Ich habe auch ein Matt gefunden! Ganz allein, auf der letzten Stufe!' },
      { bild: 'k5-ende-3', sprecher: 'mira', motiv: 'Mira lächelt Krümel und die neue Katze an; am Fuß des Turms leuchtet ein gemütliches Café', text: 'Jetzt wisst ihr beide, wie man mattsetzt. Damit könnt ihr schon eine ganze Partie spielen. Krümel, du wolltest doch etwas zeigen?' }
    ]
  },
  k5c: {
    start: [
      { bild: 'k5c-start-1', sprecher: 'kruemel', motiv: 'Krümel winkt vor einem gemütlichen Schachcafé, Lichterkette über der Tür', text: 'Komm mit! Ich habe uns einen Tisch im Schachcafé freigehalten.' },
      { bild: 'k5c-start-2', sprecher: 'kruemel', motiv: 'Im Café sitzen Katzen an kleinen Tischen und spielen Schach; ein freier Tisch mit zwei Stühlen und aufgebautem Brett', text: 'Wir haben alles zusammen gelernt: die Figuren, das Schlagen, Schach und Matt. Jetzt spielen wir zum ersten Mal gegeneinander.' },
      { bild: 'k5c-start-3', sprecher: 'kruemel', motiv: 'Krümel klettert auf seinen Stuhl, stapelt ein Kissen darunter und schiebt das Brett zurecht', text: 'Eine ganze Partie! Aber Vorsicht: Ich habe heimlich geübt.' }
    ],
    ende: [
      { bild: 'k5c-ende-1', sprecher: 'kruemel', motiv: 'Krümel und die neue Katze geben sich am Brett die Pfote', text: 'Das war unsere erste ganze Partie! Ab jetzt können wir jederzeit spielen. Du findest mich auf der Startseite.' },
      { bild: 'k5c-ende-2', sprecher: 'mira', motiv: 'Mira steht in der Café-Tür und lächelt', text: 'Jetzt spielst du Schach. Komm noch einmal mit in den Mattturm: Im zweiten Teil setzt du mit jeder Figur matt.' }
    ]
  },
  k5t: {
    start: [
      { bild: 'k5t-start-1', sprecher: 'kruemel', motiv: 'Krümel sitzt auf der untersten Stufe einer langen Steintreppe, zwei Türme neben sich', text: 'Das Treppenmatt kennen wir schon aus dem Mattturm. Aber wenn der König mitten auf dem Brett steht? Ich jage ihn einfach hin und her …' },
      { bild: 'k5t-start-2', sprecher: 'mira', motiv: 'Mira zeigt die Treppe hinauf, oben ein kleiner König', text: 'Mit einer Treppe geht es besser! Die zwei Türme schieben den König Stufe für Stufe an den Rand. Ich zeige euch, wie.' }
    ],
    vorPruefung: [
      { bild: 'k5t-baron-1', sprecher: 'baron', motiv: 'Der Baron steht oben auf der langen Steintreppe, die Arme verschränkt, und schaut auf die neue Katze herab', text: 'Zwei Türme und eine Treppe? Lächerlich. Mein König läuft dir davon, und deine Türme schnappe ich mir!' }
    ],
    ende: [
      { bild: 'k5t-dank', sprecher: 'kruemel', motiv: 'Krümel und die neue Katze stehen oben auf der Treppe, Krümel überreicht einen Orden mit einer kleinen Treppe darauf', text: 'Ganz nach oben, Stufe für Stufe! So sicher setzt kaum jemand mit zwei Türmen matt. Hier ist dein Orden.' }
    ]
  },
  k5d: {
    start: [
      { bild: 'k5d-start-1', sprecher: 'mira', motiv: 'Ein elegantes Schloss auf einem Hügel, über dem Tor eine große Krone; Mira und die neue Katze gehen den Weg hinauf', text: 'Das Damenschloss! Hier lernst du, mit König und Dame matt zu setzen. Damit gewinnst du viele Partien.' },
      { bild: 'k5d-start-2', sprecher: 'koenigin', motiv: 'Königin Samtpfote steht im Thronsaal vor einem Schachbrett mit nur drei Figuren: weißer König, weiße Dame, schwarzer König; im Hintergrund lacht der Baron', text: 'Der Baron hat gewettet, dass meine Wachen mit König und Dame keinen König fangen. Und wirklich: Am Ende war es jedes Mal Patt!' },
      { bild: 'k5d-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel zeigt eifrig auf das Brett mit König und Dame', text: 'Ich nehme dem König mit der Dame einfach alle Felder weg!' },
      { bild: 'k5d-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf das Brett: Um den schwarzen König leuchtet ein goldener Kasten, die Dame steht daneben', text: 'Vorsicht, Krümel! Hat der König kein Feld mehr, steht aber nicht im Schach, ist er patt. Die Dame braucht einen Plan: den König einkasten, an den Rand drängen und dann mattsetzen.' }
    ],
    vorPruefung: [
      { bild: 'k5d-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt frech auf dem Thron der Königin und hält eine Sanduhr hoch', text: 'Fünfzig Züge, mehr hast du nicht. Und wenn es Patt wird, gehört die Wette mir!' }
    ],
    ende: [
      { bild: 'k5d-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote empfängt die neue Katze im Saal des Damenschlosses und überreicht einen Orden mit einer Krone', text: 'Du hast die Dame klug geführt und den König gefangen, ganz ohne Patt. Dafür bekommst du diesen Orden.' },
      { bild: 'k5d-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel verbeugt sich vor der Königin, eine kleine Dame unter dem Arm', text: 'Einkasten, an den Rand, matt. Und dem König nie das letzte Feld wegnehmen, wenn er nicht im Schach steht!' }
    ]
  },
  k6: {
    start: [
      { bild: 'k6-start-1', sprecher: 'mira', motiv: 'Bunter Fischmarkt mit vielen Ständen, Katzen feilschen, Fischkisten, Waagen, Wimpel', text: 'Willkommen auf dem großen Fischmarkt! Hier bezahlt man mit Fischen. Und hier lernst du, was jede Schachfigur wert ist.' },
      { bild: 'k6-start-2', sprecher: 'makrele', motiv: 'Marktfrau Makrele (Kopftuch, Gummistiefel) steht ratlos vor ihrem leeren Stand, daneben ein Schild mit durchgestrichenen Preisen (ohne Schrift, nur Fischsymbole)', text: 'Ach, gut, dass ihr kommt! Der Baron hat alle Schachfiguren auf dem Markt aufgekauft. Jetzt verkauft er sie zu Wucherpreisen: einen Bauern für zehn Fische!' },
      { bild: 'k6-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel zählt begeistert Fische an seinen Pfoten ab', text: 'Ein Bauer für zehn Fische? Das ist doch billig!' },
      { bild: 'k6-start-3', sprecher: 'mira', motiv: 'Mira hält eine Tafel mit Figuren und Fischsymbolen hoch: ein Fisch beim Bauern, drei bei Springer und Läufer, fünf beim Turm, neun bei der Dame', text: 'Gar nicht, Krümel. Lernt die echten Preise, dann kann euch niemand übers Ohr hauen. Bauer 1, Springer und Läufer 3, Turm 5, Dame 9. Und der König? Der ist unbezahlbar.' }
    ],
    vorPruefung: [
      { bild: 'k6-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt hinter einem Marktstand voller Schachfiguren und zählt gierig Fische', text: 'Soso, du willst auf meinem Markt mitreden? Hier rechnet niemand schneller als ich!' },
      { bild: 'k6-baron-2', sprecher: 'baron', motiv: 'Der Baron hält sechs Preisschilder hoch (Schilder ohne Schrift)', text: 'Sechs Rechenaufgaben. Ich löse so etwas im Schlaf. Jetzt bist du dran.' }
    ],
    ende: [
      { bild: 'k6-ende-1', sprecher: 'baron', motiv: 'Der Baron räumt beleidigt seinen Stand, Figuren purzeln aus einer Kiste', text: 'Pah! Wenn jeder die Preise kennt, verdient man ja nichts mehr. Ich gehe!' },
      { bild: 'k6-dank', sprecher: 'makrele', motiv: 'Marktfrau Makrele hinter ihrem Stand, wieder voller Fische und Schachfiguren, überreicht den sechsten Orden', text: 'Jetzt gibt es wieder ehrliche Preise auf dem Markt! Danke dir. Hier ist dein sechster Orden!' },
      { bild: 'k6-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält eine Dame fest an sich gedrückt', text: 'Ich tausche nie wieder meine Dame gegen einen Bauern!' },
      { bild: 'k6-ende-2', sprecher: 'mira', motiv: 'Mira und die neue Katze stehen am Ende des Markts vor einem Wegweiser mit fünf Schildern; dahinter liegen fünf Orte wie die Zacken eines Sterns um ein großes geschlossenes Tor', text: 'Wer die Werte kennt, tauscht klug. Jetzt öffnet sich der Stern der fünf Orden: fünf Orte, und du wählst selbst, wo du anfängst.' },
      { bild: 'k6-ende-3', sprecher: 'mira', motiv: 'Mira zeigt auf das große Tor in der Mitte des Sterns, darüber fünf leere Plätze für Orden', text: 'In der Mitte steht das Turniertor. Es öffnet sich, wenn du alle elf Orden hast. Ich würde mit der Zirkuswiese anfangen.' }
    ]
  },
  k7: {
    start: [
      { bild: 'k7-start-1', sprecher: 'mira', motiv: 'Wiese mit großem, bunt gestreiftem Zirkuszelt, Wimpel, Wohnwagen; Mira und die neue Katze kommen an', text: 'Die Zirkuswiese! Hier üben die besten Akrobatenkatzen. Und hier lernst du einen der stärksten Tricks im Schach.' },
      { bild: 'k7-start-2', sprecher: 'pirouette', motiv: 'Akrobatin Pirouette sitzt traurig in der Manege, neben ihr liegen zwei Jonglierbälle; der Baron sitzt grinsend in der ersten Reihe', text: 'Der Baron hat gewettet, dass niemand zwei Dinge auf einmal schafft. Seitdem fallen mir die Bälle herunter. Kannst du es mir zeigen?' },
      { bild: 'k7-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel versucht zwei Bälle zu halten, einer kullert weg', text: 'Zwei Dinge auf einmal? Ich kann ja nicht mal zwei Bälle halten!' },
      { bild: 'k7-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: Ein Springer greift zwei schwarze Figuren gleichzeitig an (zwei Pfeile, ohne Schrift)', text: 'Im Schach heißt das Gabel: Eine Figur greift zwei auf einmal an. Der Gegner kann nur eine retten.' }
    ],
    vorPruefung: [
      { bild: 'k7-baron-1', sprecher: 'baron', motiv: 'Der Baron steht als Zirkusdirektor mit Zylinder in der Manege', text: 'Zwei auf einmal? Das ist doch nur ein Zirkustrick! Zeig mir das sechsmal hintereinander.' },
      { bild: 'k7-baron-2', sprecher: 'baron', motiv: 'Der Baron hält sechs Reifen hoch, durch die man springen muss', text: 'Sechs Reifen, sechs Kunststücke. Ich springe durch alle! Manege frei!' }
    ],
    ende: [
      { bild: 'k7-ende-1', sprecher: 'baron', motiv: 'Der Baron versucht selbst zu jonglieren, die Bälle fallen ihm auf den Kopf', text: 'Autsch! So schwer kann das doch nicht sein …' },
      { bild: 'k7-dank', sprecher: 'pirouette', motiv: 'Pirouette jongliert strahlend mit zwei Bällen und überreicht dabei einen Orden', text: 'Zwei auf einmal, ich kann es wieder! Danke dir. Hier ist mein Orden für dich.' },
      { bild: 'k7-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft wie ein Springer über die Manege', text: 'Gabel! Mit dem Springer geht das am besten. Das probiere ich gleich aus!' }
    ]
  },
  k8: {
    start: [
      { bild: 'k8-start-1', sprecher: 'mira', motiv: 'Sternwarte mit großer Kuppel auf einem Hügel bei Nacht, Sternenhimmel; Mira und die neue Katze steigen die Treppe hinauf', text: 'Die Sternwarte. Von hier sieht man die Sterne in langen Linien stehen, wie die Figuren auf dem Schachbrett.' },
      { bild: 'k8-start-2', sprecher: 'komet', motiv: 'Professorin Komet steht ratlos am großen Fernrohr, dessen Linsen verdreht sind; auf dem Boden liegt ein Schraubenschlüssel des Barons', text: 'Der Baron hat mein Fernrohr verstellt! Jetzt sehe ich nur noch den vordersten Stern und nicht, was dahinter steht.' },
      { bild: 'k8-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel kneift ein Auge zu und schaut durch ein Pappröhrchen', text: 'Hinter einer Figur? Da kann doch keiner durchschauen!' },
      { bild: 'k8-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: ein Läufer, auf seiner Linie zwei schwarze Figuren hintereinander (Pfeil durch beide)', text: 'Die Figur nicht, Krümel, aber du. Im Schach muss man auch sehen, was hinter einer Figur steht. Daraus entstehen Spieß und Fesselung.' }
    ],
    vorPruefung: [
      { bild: 'k8-baron-1', sprecher: 'baron', motiv: 'Der Baron schaut verkehrt herum durch ein Fernrohr', text: 'Linien, Strahlen, Sterne … pah! Ich sehe nur, was direkt vor mir steht, und das reicht.' },
      { bild: 'k8-baron-2', sprecher: 'baron', motiv: 'Der Baron legt sechs Sternenkarten auf einen Tisch', text: 'Sechs Aufgaben. Mal sehen, ob du hinter die Figuren schauen kannst.' }
    ],
    ende: [
      { bild: 'k8-ende-1', sprecher: 'baron', motiv: 'Der Baron stolpert im Dunkeln über einen Teleskopfuß', text: 'Hätte ich mal genauer hingeschaut …' },
      { bild: 'k8-dank', sprecher: 'komet', motiv: 'Professorin Komet schaut glücklich durch das wieder gerichtete Fernrohr und reicht einen Orden', text: 'Jetzt sehe ich wieder bis zum letzten Stern! Danke dir. Hier ist mein Orden für dich.' },
      { bild: 'k8-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut durch das Fernrohr und staunt', text: 'Ab jetzt schaue ich immer auch dahinter!' }
    ]
  },
  k9: {
    start: [
      { bild: 'k9-start-1', sprecher: 'mira', motiv: 'Dichter Nebelwald mit hohen Bäumen, nur ein schmaler Pfad ist zu sehen; Mira und die neue Katze gehen vorsichtig hinein', text: 'Der Nebelwald. Hier verirrt sich jeder einmal. Aber wer ruhig bleibt, findet immer einen Weg heraus.' },
      { bild: 'k9-start-2', sprecher: 'moos', motiv: 'Försterin Moos mit Laterne an einem Baumstumpf, auf dem ein Schachbrett steht; im Nebel lauert der Schatten des Barons', text: 'Der Baron erzählt allen, eine schlechte Partie sei immer verloren. Unsinn! Manchmal kann man sie noch retten.' },
      { bild: 'k9-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel lässt die Ohren hängen', text: 'Oh. Ich gebe immer gleich auf, wenn ich schlechter stehe.' },
      { bild: 'k9-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: zwei Könige allein, dazwischen ein Händedruck-Symbol', text: 'Nicht so schnell, Krümel! Wenn keiner gewinnen kann, heißt das Remis. Und wer Remis kennt, verliert viel seltener.' }
    ],
    vorPruefung: [
      { bild: 'k9-baron-1', sprecher: 'baron', motiv: 'Der Baron tritt aus dem Nebel, er hat sich offensichtlich verlaufen und ist voller Blätter', text: 'Remis? Das gibt es bei mir nicht! Ich gewinne immer … meistens.' },
      { bild: 'k9-baron-2', sprecher: 'baron', motiv: 'Der Baron stellt sechs kleine Bretter auf einen Baumstamm', text: 'Sechs Stellungen. Sag mir, ob da noch einer gewinnen kann!' }
    ],
    ende: [
      { bild: 'k9-ende-1', sprecher: 'baron', motiv: 'Der Baron sitzt im Nebel und sucht vergeblich den Weg', text: 'Dann ist das eben remis … Wo geht es hier raus?' },
      { bild: 'k9-dank', sprecher: 'moos', motiv: 'Försterin Moos leuchtet mit ihrer Laterne den Weg aus dem Wald und reicht einen Orden', text: 'Du findest immer einen Ausweg. Danke dir! Hier ist mein Orden für dich.' },
      { bild: 'k9-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel springt fröhlich aus dem Nebel', text: 'Sogar ein Patt kann einen retten! Ich gebe nie wieder zu früh auf.' }
    ]
  },
  stern: {
    // Lehrkraft 19.12.: Der Baron taucht während der Ordensjagd auf und gewinnt Respekt. Nach Zahl der Sternorden, nicht nach
    // Ort, damit es zu jeder Reihenfolge passt (app.js nach der Ordensvergabe; der fünfte kommt mit dem Turniertor).
    orden1: [
      { bild: 'stern-baron-1', sprecher: 'baron', motiv: 'Der Baron lehnt am geschlossenen Turniertor in der Mitte des Sterns; eine Zacke leuchtet golden, er betrachtet sie skeptisch durch sein Monokel', text: 'Ein Sternorden? Pah, das war Glück. Vier Orte fehlen dir noch, und die sind viel schwerer.' },
      { bild: 'stern-mira-1', sprecher: 'mira', motiv: 'Mira lächelt die neue Katze an und zeigt auf die übrigen vier Zacken des Sterns', text: 'Lass ihn reden. Du suchst dir aus, wohin du als Nächstes gehst.' }
    ],
    orden3: [
      { bild: 'stern-baron-3', sprecher: 'baron', motiv: 'Der Baron steht nachdenklich vor dem Turniertor, drei Zacken des Sterns leuchten golden; er hat das Monokel abgenommen', text: 'Schon drei Sternorden … Ich habe dir zugeschaut. Du denkst nach, bevor du ziehst. Das tun nicht viele.' },
      { bild: 'stern-mira-3', sprecher: 'mira', motiv: 'Mira zwinkert der neuen Katze zu, im Hintergrund geht der Baron grübelnd davon', text: 'Hast du das gehört? Der Baron macht sich Sorgen. Nur noch zwei Orte!' }
    ]
  },
  kl: {
    start: [
      { bild: 'kl-start-1', sprecher: 'mira', motiv: 'Ein Zeltlager mit Wimpeln hinter dem offenen Turniertor; Katzen schreiben an kleinen Tischen Züge auf, an einer Tafel hängt ein großes Schachbrett', text: 'Das Turnierlager! Hier machst du dich bereit: Züge aufschreiben, Rochade, en passant und die goldenen Regeln für den Anfang einer Partie.' },
      { bild: 'kl-start-2', sprecher: 'kruemel', motiv: 'Krümel sitzt an einem Tisch im Lager und hält ein Partieformular hoch', text: 'Im Turnier schreibt man jede Partie auf. Dann kann man sie später nachspielen. Das wird lustig!' }
    ]
  },
  tor: {
    // Lehrkraft 19.12.: Mit allen elf Orden öffnet sich das Turniertor feierlich (nach der fünften Sternprüfung)
    offen: [
      { bild: 'tor-offen-1', sprecher: 'mira', motiv: 'Das große Turniertor in der Mitte des Sterns öffnet sich langsam, die fünf Zacken des Sterns leuchten golden', text: 'Alle elf Orden! Schau, das Turniertor öffnet sich. Dahinter liegt das Turnierlager. Dort machst du dich bereit für das Große Katzenturnier.' },
      { bild: 'tor-offen-2', sprecher: 'baron', motiv: 'Der Baron steht auf der anderen Seite des Tors, die Arme verschränkt, und nickt widerwillig anerkennend', text: 'Elf Orden? Hm. Nicht schlecht. Wir sehen uns im Finale.' }
    ]
  },
  k10: {
    // Lehrkraft 20.12.2026: K.-o.-Turnier mit drei Partien. Nach dem Viertelfinale wirft der Baron Krümel raus, nach dem
    // Halbfinale steht er selbst im Finale. Szenen „viertel“ und „halb“ kommen nach der gewonnenen Runde (st.nachSzene).
    start: [
      { bild: 'k10-start-1', sprecher: 'mira', motiv: 'Eine große Turnierhalle voller Katzen; an der Wand hängt ein riesiger Turnierbaum mit acht Namen', text: 'Das Große Katzenturnier! Deine Orden hast du zusammen. Gespielt wird im K.-o.-System: Wer gewinnt, kommt eine Runde weiter, wer verliert, scheidet aus.' },
      { bild: 'k10-start-2', sprecher: 'brezel', motiv: 'Brezel, Pirouette, Professorin Komet, Försterin Moos und die anderen Katzen jubeln auf der Tribüne', text: 'Wir sind alle gekommen, um dich anzufeuern!' },
      { bild: 'k10-start-3', sprecher: 'kruemel', motiv: 'Krümel steht aufgeregt neben dem Turnierbaum und zeigt auf seinen Namen, gleich daneben steht „Baron“', text: 'Die Königin hat mir eine Wildcard gegeben! Ich bin die erste Maus, die beim Großen Katzenturnier mitspielt. Im Viertelfinale gegen den Baron. Drück mir die Pfoten!' },
      { bild: 'k10-start-baron', sprecher: 'baron', motiv: 'Der Baron schaut Krümel durch sein Monokel von oben herab an', text: 'Eine Maus im Katzenturnier? Lächerlich.' },
      { bild: 'k10-start-4', sprecher: 'mira', motiv: 'Mira zeigt auf den Turnierbaum: Viertelfinale, Halbfinale, Finale', text: 'Drei Partien bis zum Pokal: erst gegen Makrele, dann gegen Tatze, und im Finale wartet vielleicht der Baron. Denk an die goldenen Regeln!' }
    ],
    viertel: [
      { bild: 'k10-viertel-1', sprecher: 'kruemel', motiv: 'Krümel sitzt traurig vor einem Schachbrett, sein König liegt umgekippt; der Baron steht siegessicher daneben', text: 'Der Baron hat mich rausgeworfen. Aber zwei Figuren habe ich ihm abgenommen!' },
      { bild: 'k10-viertel-2', sprecher: 'baron', motiv: 'Der Baron streicht Krümels Namen auf dem Turnierbaum durch und reibt sich die Pfote', text: 'Einer weniger! Für eine Maus gar nicht schlecht. Und du bist die Nächste oder der Nächste. Wir sehen uns im Finale, falls du so weit kommst.' },
      { bild: 'k10-viertel-3', sprecher: 'mira', motiv: 'Mira legt Krümel tröstend eine Pfote auf die Schulter und schaut die neue Katze entschlossen an', text: 'Kopf hoch, Krümel. Du hast alles gegeben und tapfer gekämpft. Jetzt spielt jemand für dich weiter. Auf ins Halbfinale!' }
    ],
    halb: [
      { bild: 'k10-halb-1', sprecher: 'tatze', motiv: 'Trainerin Tatze reicht der neuen Katze nach der Partie die Pfote', text: 'Gut gespielt! Du hast mich ehrlich geschlagen. Im Finale musst du genauso aufmerksam sein.' },
      { bild: 'k10-halb-2', sprecher: 'kruemel', motiv: 'Krümel zeigt aufgeregt auf den Turnierbaum: Im Finale stehen die neue Katze und der Baron', text: 'Der Baron hat sein Halbfinale auch gewonnen. Jetzt heißt es: du gegen ihn! Zeig es ihm, für uns alle!' }
    ],
    vorPruefung: [
      { bild: 'k10-mira-final', sprecher: 'mira', motiv: 'Mira steht am Rand der Halle und schaut auf den Finaltisch', text: 'Hier habe ich früher auch gesessen. Heute bist du dran. Spiel ruhig, so wie wir es geübt haben.' },
      { bild: 'k10-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt am Finaltisch in der Mitte der Halle, das Publikum ist still', text: 'Du bist also bis ins Finale gekommen. Respekt. Aber jetzt spielst du gegen mich, den Turniersieger.' },
      { bild: 'k10-baron-2', sprecher: 'baron', motiv: 'Der Baron stellt die Figuren auf und rückt seinen König zurecht', text: 'Eine ganze Partie. Wer besser spielt, gewinnt das Turnier. Möge die bessere Katze gewinnen!' }
    ],
    ende: [
      { bild: 'k10-ende-1', sprecher: 'baron', motiv: 'Der Baron nimmt sein Monokel ab und lächelt zum ersten Mal ehrlich', text: 'Du hast gewonnen. Ehrlich und verdient. Ich habe viel von dir gelernt, und ich glaube, ich muss noch viel üben. Und sag Krümel: Er hat tapfer gekämpft.' },
      { bild: 'k10-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel springt jubelnd auf den Tisch und umarmt die neue Katze', text: 'Wir haben es geschafft! Also, du hast es geschafft. Aber ich war von Anfang an dabei!' },
      { bild: 'k10-dank', sprecher: 'mira', motiv: 'Mira überreicht der neuen Katze den großen Pokal; alle Katzen jubeln, Konfetti', text: 'Der Pokal gehört dir! Du bist Siegerin oder Sieger des Großen Katzenturniers. Jetzt bist du bereit für das echte Bauerndiplom!' },
      { bild: 'k10-ende-2', sprecher: 'mira', motiv: 'Mira, Krümel und die neue Katze schauen in den Sonnenuntergang, in der Ferne ein großes Gebäude mit vielen Türmen', text: 'Und danach? Dann wartet die Schachuniversität. Aber jetzt wird erst einmal gefeiert!' }
    ]
  }
};
