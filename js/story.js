// ===== Geschichte: Szenen am Kapitelanfang, vor der Prüfung und am Kapitelende =====
// Jede Szene: 2–3 Bilder mit Sprechblase. `bild` ist der feste Dateiname (bilder/<bild>.png, später aus Scenario),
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
  // Lehrkraft 20.12.2026 („Die Geschichte muss rund sein“): drei Erzählbögen über das ganze Spiel.
  // 1. Der Baron will nicht, dass jemand gut Schach lernt, damit ihn keiner schlägt (Mira sagt es nach dem Katzendorf).
  //    Er stört in jedem Ort genau das, was man dort lernt, gibt aber keine Prüfung und verliert keine Partie:
  //    Prüfungen und Orden kommen von der Katze des Ortes. Er verliert erst im Finale, dann bittet er Mira, wieder bei ihr zu lernen.
  // 2. Mira: früher dreimal Siegerin; ihr Satz „Erst schauen, dann ziehen.“ (Mäusehafen, Arena). Der Baron sagt ihn am Mattturm
//    auch (Krümel wundert sich), verrät beim dritten Sternorden aus Versehen, dass er eine Lehrerin hatte; am Turniertor verrät sie: Er war
//    ihr bester Schüler. Im Finale: „Bis du aufgehört hast, einer zu sein.“ (Rückmeldung 20.12., nur Dialoge, keine neuen Ereignisse)
  // 3. Krümel: Mäuse dürfen nicht mitspielen; Mira lässt ihn mitlernen, die Königin verspricht ihm am Königshof einen
  //    Startplatz, im Turnierlager hält sie Wort, im Turnier wirft ihn der Baron raus. In den Sternorten macht er keine Anfänger-
//    fehler mehr, sondern hat eigene Ideen; am Ende nennt ihn der Baron einen richtigen Schachspieler.
  // Turnierregel (Plakat): Mitspielen dürfen die Besten aus den Orten, wer neu ist, braucht elf Orden. Die Orte verweisen
  // aufeinander (Flosses Fische für Brezel und Makrele, Wolkes Turmlicht für Flosses Boote); Sternorte nur auf den Pflichtweg.
  // Prolog (Drehbuch PRO, Lehrkraft 12.12.): Begrüßung beim allerersten Start, nach der Kätzchenwahl. {hallo} wird zu „Hallo, <Spitzname>! “ bzw. „Hallo! “.
  prolog: {
    start: [
      { bild: 'pro-1', sprecher: 'mira', motiv: 'Dorfplatz im Katzendorf, am Brunnen hängt das Turnierplakat (ohne Schrift, nur Pokal und Katzen); Mira begrüßt die neue Katze', text: '{hallo}Du willst Schach lernen? Wunderbar! Ich bin Meisterin Mira. Bald ist das Große Katzenturnier, und wer neu ist, braucht dafür elf Orden. Ich helfe dir.' },
      { bild: 'pro-2', sprecher: 'baron', motiv: 'Der Baron steht am Turnierplakat und stellt sich überheblich vor', text: 'Jemand Neues? Hervorragend! Ich brauche noch jemanden für den zweiten Platz.' },
      { bild: 'pro-3', sprecher: 'mira', motiv: 'Mira lächelt und zeigt Richtung Bäckerei, der Baron stolziert davon', text: 'Das ist Baron von Schnurr. Er sagt das zu allen. Dein erstes Abenteuer wartet gleich hier im Katzendorf.' }
    ]
  },
  k1: {
    // Lehrkraft 21.12.: vor dem großen Pferderennen (Stein 4 im Springer-Land); Krümel ist Gegner, der Baron kommt nicht vor
    // Lehrkraft 21.12. abends: vor Brezels Buchstabenkeksen (Extra-Station im Springer-Land)
    kekse: [
      { bild: 'k1-kekse-1', sprecher: 'brezel', motiv: 'Brezel schlägt die Pfoten zusammen, vor ihr ein umgekipptes Backblech; Buchstabenkekse liegen auf dem Dorfbrett verstreut', text: 'Nicht schon wieder! Mein Backblech ist umgekippt, und die Buchstabenkekse liegen auf dem ganzen Dorfbrett!' },
      { bild: 'k1-kekse-2', sprecher: 'baron', motiv: 'Der Baron schaut unschuldig zur Seite, Kekskrümel auf der Weste', text: 'Ich habe das Blech nur begutachtet. Mit der Pfote.' },
      { bild: 'k1-kekse-3', sprecher: 'brezel', motiv: 'Brezel zeigt auf ein weißes Schachpferd neben einem leeren Korb', text: 'Hilfst du mir? Spring mit deinem Pferd von Keks zu Keks. Immer der Reihe nach, dann wird ein Wort daraus!' }
    ],
    pferderennen: [
      { bild: 'k1-rennen-1', sprecher: 'kruemel', motiv: 'Krümel sitzt stolz auf einem Schachspringer mit Startnummer, die Beine reichen kaum bis zu den Steigbügeln; Wimpel über einer Rennbahn auf der Springer-Wiese', text: 'Endlich! Das große Pferderennen! Ich habe wochenlang trainiert!' },
      { bild: 'k1-rennen-2', sprecher: 'mira', motiv: 'Mira hebt schmunzelnd eine Augenbraue', text: 'Du hast doch gestern erst erfahren, dass es heute stattfindet.' },
      { bild: 'k1-rennen-3', sprecher: 'kruemel', motiv: 'Krümel grinst frech und reckt die Pfote in die Luft', text: 'Ich trainiere eben besonders schnell.' }
    ],
    start: [
      { bild: 'k1-start-1', sprecher: 'mira', motiv: 'Ankunft im Katzendorf: kleine Häuser, überall Katzen an Schachbrettern; Mira zeigt auf das Turnierplakat am Dorfplatz (ohne Schrift)', text: 'Willkommen im Katzendorf! Früher habe ich das Große Katzenturnier dreimal gewonnen. Auf dem Plakat steht: Wer neu ist, muss vorher elf Orden sammeln.' },
      { bild: 'k1-start-3', sprecher: 'brezel', motiv: 'Bäckerin Brezel steht vor ihrer Bäckerei neben einem umgekippten Fischkorb, die Fische liegen über ein großes Schachbrett verstreut; im Hintergrund schleicht der Baron davon', text: 'Hilfe! Der Baron hat meinen Fischkorb umgestoßen, und jetzt liegen alle Fische auf dem Dorfbrett! Hilfst du mir beim Einsammeln? Jede Figur zieht anders, so lernst du sie kennen.' },
      { bild: 'k1-start-kruemel', sprecher: 'kruemel', motiv: 'Eine kleine Maus mit rotem Halstuch (Krümel) schleppt eifrig einen Fisch zurück zu Brezels Korb', text: 'Ich helfe auch! Ich bin Krümel aus dem Mäusehafen. Lernst du Schach? Ich will auch! Aber Mäuse lässt nie jemand mitspielen.' },
      { bild: 'k1-start-2', sprecher: 'mira', motiv: 'Mira beugt sich lächelnd zu Krümel hinunter', text: 'Bei mir darf jeder Schach lernen, auch eine Maus. Dann lernt ihr zwei zusammen!' },
      // Lehrkraft 20.12. (Test Kapitel 1): Was Schach ist, steht in der Geschichte, nicht in einer eigenen Station
      { bild: 'k1-start-frage', sprecher: 'kruemel', motiv: 'Krümel kratzt sich am Kopf und schaut auf das große Dorfbrett', text: 'Und was ist Schach überhaupt?' },
      { bild: 'k1-start-4', sprecher: 'mira', motiv: 'Mira zeigt auf das Dorfbrett: unten weiße, oben schwarze Figuren, in der Mitte je ein König mit Krone', text: 'Zwei spielen gegeneinander, Weiß und Schwarz, und ziehen abwechselnd. Jeder versucht, den König des anderen so anzugreifen, dass er sich nicht mehr retten kann. Das heißt Schachmatt. Zuerst lernt ihr, wie jede Figur zieht.' }
    ],
    vorPruefung: [
      { bild: 'k1-baron-1', sprecher: 'baron', motiv: 'Baron von Schnurr (eingebildeter Adelskater, Monokel, Weste) lehnt grinsend an der Bäckerei', text: 'Fische sammeln? Pah! Das Große Turnier gewinne ich, seit Mira nicht mehr spielt. Und das bleibt so!' },
      { bild: 'k1-baron-2', sprecher: 'brezel', motiv: 'Brezel stellt einen leeren Korb neben das Dorfbrett, auf dem noch sechs Fische liegen', text: 'Lass dich nicht ärgern. Zeig mir lieber, dass du jede Figur kennst: Fang mit jeder Figur einen Fisch, mit einem einzigen Zug!' }
    ],
    ende: [
      { bild: 'k1-dank', sprecher: 'brezel', motiv: 'Bäckerin Brezel überreicht der neuen Katze strahlend einen Orden, daneben der volle Fischkorb', text: 'Alle Fische wieder da! Danke! Und weil du so geholfen hast: der erste Orden für dich.' },
      { bild: 'k1-ende-1', sprecher: 'baron', motiv: 'Der Baron verschränkt beleidigt die Arme und stapft Richtung Hafen davon', text: 'Was? Alle Fische wieder im Korb? Na warte. Im Mäusehafen ist das nicht so einfach!' },
      { bild: 'k1-ende-2', sprecher: 'mira', motiv: 'Mira schaut dem Baron nach, im Hintergrund der Weg zum Hafen', text: 'Merkt ihr was? Der Baron will nicht, dass hier jemand gut Schach lernt. Dann kann ihn ja keiner schlagen. Kommt, schnell zum Mäusehafen!' },
      { bild: 'k1-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft aufgeregt voraus und zeigt Richtung Hafen', text: 'Da wohne ich! Und ich kenne jetzt auch alle Figuren. Nur der Springer ist komisch: Der hüpft einfach über alle drüber!' }
    ]
  },
  k2: {
    start: [
      { bild: 'k2-start-1', sprecher: 'mira', motiv: 'Hafen mit Booten und Fischer-Katzen; zwischen den Kisten winken kleine Hafenmäuse, Krümel winkt zurück', text: 'Das ist der Mäusehafen. Hier wohnen die Fischer-Katzen und die Hafenmäuse, Krümels Familie.' },
      { bild: 'k2-start-2', sprecher: 'mira', motiv: 'Mira erklärt an einem Brett auf einer Kiste', text: 'Im Schach heißt fangen: schlagen. Du ziehst auf das Feld einer fremden Figur und nimmst sie vom Brett.' },
      { bild: 'k2-start-3', sprecher: 'flosse', motiv: 'Kapitän Flosse am Steg; auf seinem Boot machen sich die Matrosen des Barons (schwarze Schachfiguren mit Matrosenmützen) an den Fischkisten zu schaffen; der Baron lacht in einem Ruderboot im Hintergrund', text: 'Ahoi! Der Baron hat seine Matrosen auf meine Boote geschickt, und die fressen meinen Fang! Ohne Fische gibt es nichts für Brezels Bäckerei und nichts für den Fischmarkt. Schlagt sie vom Deck!' },
      { bild: 'k2-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel krempelt die Ärmel hoch und will sofort aufs Boot stürmen', text: 'Ich schlage alles, was ich sehe! Zack, zack, zack!' },
      { bild: 'k2-start-4', sprecher: 'flosse', motiv: 'Kapitän Flosse hält Krümel lachend am Halstuch fest', text: 'Langsam, kleine Maus! Jede Figur schlägt so, wie sie zieht. Nur der Bauer nicht: Er schlägt schräg. Schau erst, dann schlag.' }
    ],
    vorPruefung: [
      { bild: 'k2-baron-1', sprecher: 'baron', motiv: 'Der Baron steht als Kapitän in einem Ruderboot und feuert seine Matrosen an', text: 'Matrosen, haltet die Stellung! Die schlägt keiner vom Deck.' },
      { bild: 'k2-baron-2', sprecher: 'flosse', motiv: 'Kapitän Flosse zeigt auf sein Boot, auf dem noch sechs Matrosen stehen', text: 'Jetzt du: Schlag mit jeder Figur einmal. Auf jedem Brett geht nur ein Schlag. Finde ihn!' }
    ],
    ende: [
      { bild: 'k2-dank', sprecher: 'flosse', motiv: 'Kapitän Flosse salutiert auf seinem Boot, die schwarzen Schachfiguren mit Matrosenmützen sind fort, er hält den zweiten Orden hoch', text: 'Kein Matrose des Barons mehr an Bord! Du hast den Hafen gerettet. Hier, der zweite Orden!' },
      { bild: 'k2-ende-1', sprecher: 'baron', motiv: 'Der Baron rudert nass und wütend davon, Richtung einer großen Arena', text: 'Hmpf! Alle Matrosen über Bord. Dann eben in der Arena. Da traut sich sowieso keiner mehr hin.' },
      { bild: 'k2-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel tippt sich an die Stirn, vor ihm ein Brett auf einer Kiste, ein Bauer schlägt schräg', text: 'Vorhin wollte ich mit dem Bauern geradeaus schlagen. Jetzt weiß ich: Der Bauer schlägt schräg!' },
      { bild: 'k2-ende-2', sprecher: 'mira', motiv: 'Mira, Krümel und die neue Katze gehen Richtung einer großen Arena', text: 'Ihr schlagt jetzt mit jeder Figur. Merkt euch: Erst schauen, dann ziehen. Auf zur Katzenarena!' }
    ]
  },
  k3: {
    start: [
      { bild: 'k3-start-1', sprecher: 'mira', motiv: 'Große runde Arena mit Fahnen, die Zuschauerränge sind fast leer', text: 'Das ist die Katzenarena. Hier trainieren die Spielerinnen und Spieler für das Große Katzenturnier.' },
      { bild: 'k3-start-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett ohne Könige', text: 'Erst kämpfen wir ohne König. Ein Bauer auf der letzten Reihe verwandelt sich, am liebsten in eine Dame. Gewonnen hat, wer alle gegnerischen Figuren schlägt.' },
      { bild: 'k3-start-3', sprecher: 'tatze', motiv: 'Trainerin Tatze mit Trillerpfeife vor fast leeren Zuschauerrängen, ein paar ängstliche Katzen lugen hinter einer Bank hervor', text: 'Der Baron hat allen erzählt, dass niemand gegen ihn gewinnen kann. Jetzt traut sich keiner mehr in die Arena! Spielt ihr mit?' },
      { bild: 'k3-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel springt in die Arena und schiebt einen Bauern nach vorn', text: 'Klar! Ich ziehe einfach immer nach vorn, dann gewinne ich!' },
      { bild: 'k3-start-4', sprecher: 'tatze', motiv: 'Trainerin Tatze lacht und hebt die Pfote', text: 'Hier zieht dein Gegner auch, Krümel. Denkt vor jedem Zug: Was hat er vor?' }
    ],
    vorPruefung: [
      { bild: 'k3-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt breitbeinig ganz oben auf der Tribüne und ruft herunter', text: 'Gegen Tatze? Die verliert doch nie. Ich schau mir das von hier oben an!' },
      { bild: 'k3-baron-2', sprecher: 'tatze', motiv: 'Trainerin Tatze stellt König und acht Bauern auf, die Trillerpfeife um den Hals', text: 'Jetzt spielst du gegen mich: König und acht Bauern auf jeder Seite. Zeig allen, dass man in dieser Arena gewinnen kann!' }
    ],
    ende: [
      { bild: 'k3-dank', sprecher: 'tatze', motiv: 'Trainerin Tatze pfeift begeistert, die Ränge sind wieder voll, jubelnde Katzen; sie überreicht den dritten Orden', text: 'Die Zuschauer sind zurück, und alle wollen wieder spielen! Training geschafft, hier ist Orden Nummer drei. Beim Turnier will ich eine Revanche!' },
      { bild: 'k3-ende-1', sprecher: 'baron', motiv: 'Der Baron verlässt die Tribüne und schaut zum Schloss hinauf', text: 'Na und? Am Königshof glaubt mir jeder. Die Wachen tun, was ich sage!' },
      { bild: 'k3-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel sitzt mit Tatze am Brett und zeigt auf eine Figur des Gegners', text: 'Ich habe immer nur auf meine eigenen Figuren geschaut. Jetzt schaue ich auch, was der andere vorhat!' },
      { bild: 'k3-ende-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein Schloss mit Krone auf dem Tor', text: 'Erst schauen, dann ziehen, ihr habt es geschafft! Jetzt dürft ihr an den Königshof. Dort wartet die wichtigste Figur, und die Königin, die das Turnier veranstaltet.' }
    ]
  },
  k4: {
    start: [
      { bild: 'k4-start-1', sprecher: 'koenigin', motiv: 'Thronsaal, Königin Samtpfote (elegante Katze mit Krone) begrüßt die neue Katze', text: 'Willkommen am Königshof! Ich bin Königin Samtpfote und lade jedes Jahr zum Großen Katzenturnier ein. Hier dreht sich alles um den König.' },
      { bild: 'k4-start-2', sprecher: 'mira', motiv: 'Mira neben einem König auf dem Brett, ein Pfeil zeigt auf ihn', text: 'Wird der König angegriffen, heißt das Schach. Dann muss er sofort gerettet werden.' },
      { bild: 'k4-start-3', sprecher: 'koenigin', motiv: 'Zwei Katerkönige mit Kronen stehen sich zu nah gegenüber und fauchen sich mit gesträubtem Fell an; die Wachen-Katzen schauen erschrocken', text: 'Der Baron hat meinen Wachen erzählt, Könige dürften nebeneinander stehen.' },
      { bild: 'k4-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut verlegen zu Boden', text: 'Stimmt das etwa nicht? Das hat er mir auch erzählt!' },
      { bild: 'k4-start-4', sprecher: 'koenigin', motiv: 'Königin Samtpfote hebt streng die Pfote, zwischen den Königen ist ein freies Feld markiert', text: 'Unsinn! Zwischen zwei Königen bleibt immer ein Feld frei, sonst gibt’s Fauchkrach! Hilfst du mir, den Wachen die echten Regeln beizubringen: Schach geben, den König retten?' }
    ],
    vorPruefung: [
      { bild: 'k4-baron-1', sprecher: 'baron', motiv: 'Der Baron verbeugt sich übertrieben vor der Königin und zwinkert den Wachen zu', text: 'Majestät, Ihre Wachen brauchen keine Regeln. Die hören auf mich!' },
      { bild: 'k4-baron-2', sprecher: 'koenigin', motiv: 'Die Königin stellt sechs kleine Bretter vor die Wachen', text: 'Das werden wir sehen. Zeig meinen Wachen, wie es richtig geht: dreimal Schach geben, dreimal den König retten.' }
    ],
    ende: [
      { bild: 'k4-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote überreicht im Thronsaal feierlich den vierten Orden, die Wachen verbeugen sich, der Baron schleicht zur Tür hinaus', text: 'Meine Wachen kennen jetzt alle Regeln, und der Baron hat hier nichts mehr zu sagen. Nimm den vierten Orden, mit königlichem Gruß.' },
      { bild: 'k4-ende-versprechen', sprecher: 'koenigin', motiv: 'Die Königin beugt sich zu Krümel hinunter, der vor Aufregung die Ohren aufstellt', text: 'Und du, kleine Maus? Eine Maus, die Schach lernt, habe ich noch nie gesehen. Lern weiter so fleißig, dann bekommst du von mir einen Platz im Turnier.' },
      { bild: 'k4-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel steht stramm wie eine Wache, eine kleine Krone schief auf dem Kopf', text: 'Wirklich? Dann lerne ich alles! Schach heißt: Der König ist in Gefahr, und dann muss er sofort gerettet werden. Hab ich mir gemerkt!' },
      { bild: 'k4-ende-2', sprecher: 'mira', motiv: 'Mira zeigt auf einen hohen Turm hinter dem Schloss, oben ist das Licht erloschen', text: 'Jetzt fehlt nur noch ein Schritt: das Matt. Und schaut, oben auf dem Mattturm ist das Licht aus. Da war bestimmt wieder der Baron!' }
    ]
  },
  k5: {
    start: [
      { bild: 'k5-start-1', sprecher: 'mira', motiv: 'Hoher Turm mit Wendeltreppe, oben eine erloschene Laterne', text: 'Das ist der Mattturm. Ganz oben lernt man das Wichtigste im Schach.' },
      { bild: 'k5-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut die lange Wendeltreppe hinauf', text: 'Schach und Matt, das ist doch dasselbe, oder?' },
      { bild: 'k5-start-2', sprecher: 'mira', motiv: 'Mira zeigt einen umgekippten König auf dem Brett', text: 'Nein, Krümel. Matt heißt: Der König steht im Schach und kann sich nicht mehr retten. Dann ist die Partie gewonnen.' },
      { bild: 'k5-start-3', sprecher: 'wolke', motiv: 'Turmwächterin Wolke mit erloschener Laterne am Fuß der Wendeltreppe, auf jeder Stufe liegt ein kleines Schachbrett', text: 'Der Baron hat auf jede Stufe ein Rätsel gelegt, und ich komme nicht mehr hinauf zu meinem Turmlicht! Ohne Licht finden Flosses Boote nachts nicht in den Hafen. Findest du auf jeder Stufe den Zug, der matt setzt?' }
    ],
    vorPruefung: [
      { bild: 'k5-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt oben auf der Turmspitze neben der erloschenen Laterne, Wind im Fell', text: 'Meine Rätsel löst keiner! Erst schauen, dann ziehen, sage ich immer. Aber hier hilft nicht einmal das.' },
      { bild: 'k5-baron-2', sprecher: 'wolke', motiv: 'Wolke zeigt die letzten fünf Stufen hinauf', text: 'Die letzten fünf Stufen bis zum Licht. Auf jeder wartet ein Matt in einem Zug.' }
    ],
    ende: [
      { bild: 'k5-dank', sprecher: 'wolke', motiv: 'Turmwächterin Wolke entzündet oben auf dem Turm ihre Laterne, das Licht leuchtet weit übers Land bis zum Hafen; sie reicht den fünften Orden', text: 'Mein Turmlicht leuchtet wieder, bis hinunter zum Hafen! Danke. Hier ist der fünfte Orden.' },
      { bild: 'k5-ende-1', sprecher: 'baron', motiv: 'Der Baron stapft beleidigt die Wendeltreppe hinunter', text: 'Alle meine schönen Rätsel gelöst? Das war Zufall! Wir sehen uns beim Turnier!' },
      { bild: 'k5-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält stolz ein kleines Brett hoch, darauf ein Matt', text: 'Ich habe auch ein Matt gefunden! Ganz allein, auf der letzten Stufe! Aber komisch: Der Baron sagt genau dasselbe wie Mira. Erst schauen, dann ziehen.' },
      { bild: 'k5-ende-3', sprecher: 'mira', motiv: 'Mira lächelt Krümel und die neue Katze an; am Fuß des Turms leuchtet ein gemütliches Café', text: 'Jetzt wisst ihr beide, wie man mattsetzt. Damit könnt ihr schon eine ganze Partie spielen. Krümel, du wolltest doch etwas zeigen?' }
    ]
  },
  k5c: {
    start: [
      { bild: 'k5c-start-1', sprecher: 'kruemel', motiv: 'Krümel winkt vor einem gemütlichen Schachcafé, Lichterkette über der Tür', text: 'Komm mit! Ich habe uns einen Tisch im Schachcafé freigehalten.' },
      { bild: 'k5c-start-2', sprecher: 'kruemel', motiv: 'Im Café sitzen Katzen an kleinen Tischen und spielen Schach; ein freier Tisch mit zwei Stühlen und aufgebautem Brett', text: 'Wir haben alles zusammen gelernt: die Figuren, das Schlagen, Schach und Matt. Jetzt spielen wir zum ersten Mal gegeneinander.' },
      { bild: 'k5c-start-3', sprecher: 'kruemel', motiv: 'Krümel klettert auf seinen Stuhl, stapelt ein Kissen darunter und schiebt das Brett zurecht', text: 'Eine ganze Partie! Aber Vorsicht: Seit die Königin mir den Platz im Turnier versprochen hat, übe ich jeden Abend.' }
    ],
    ende: [
      { bild: 'k5c-ende-1', sprecher: 'kruemel', motiv: 'Krümel und die neue Katze geben sich am Brett die Pfote', text: 'Das war unsere erste ganze Partie! Ab jetzt können wir jederzeit spielen. Du findest mich auf der Landkarte.' },
      { bild: 'k5c-ende-2', sprecher: 'mira', motiv: 'Mira steht in der Café-Tür und lächelt', text: 'Jetzt spielt ihr Schach. Kommt noch einmal mit in den Mattturm: Im zweiten Teil übt ihr die Mattbilder, bis ihr sie sofort erkennt.' }
    ]
  },
  k5t: {
    start: [
      { bild: 'k5t-start-1', sprecher: 'kruemel', motiv: 'Krümel sitzt auf der untersten Stufe einer langen Steintreppe, die hinten zu Wolkes Turm hinaufführt (oben leuchtet die Laterne), zwei Türme neben sich', text: 'Die Treppe führt hinten hinauf zu Wolkes Turm! Das Treppenmatt kennen wir schon aus dem Mattturm. Aber wenn der König mitten auf dem Brett steht? Vielleicht schieben ihn die Türme abwechselnd an den Rand?' },
      { bild: 'k5t-start-2', sprecher: 'mira', motiv: 'Mira zeigt die Treppe hinauf, oben ein kleiner König', text: 'Genau, Krümel! Das ist die Treppe: Die zwei Türme schieben den König Stufe für Stufe an den Rand. Ich zeige euch, wie.' }
    ],
    vorPruefung: [
      { bild: 'k5t-baron-1', sprecher: 'baron', motiv: 'Der Baron steht oben auf der langen Steintreppe, die Arme verschränkt, und schaut auf die neue Katze herab', spaet: 'Zwei Türme … Das Treppenmatt war das Erste, was ich bei meiner Lehrerin gelernt habe. Mal sehen, ob du es auch kannst.', text: 'Zwei Türme und eine Treppe? Der König läuft euch doch einfach davon!' },
      { bild: 'k5t-mira-1', sprecher: 'mira', motiv: 'Mira stellt zwei Türme und zwei Könige auf ein Brett am Fuß der Treppe', text: 'Lass ihn reden. Jetzt ganz allein: ein Treppenmatt von Anfang an. Pass auf deine Türme auf!' }
    ],
    ende: [
      { bild: 'k5t-dank', sprecher: 'wolke', motiv: 'Turmwächterin Wolke steht oben an der Treppe vor ihrer Turmtür und überreicht der neuen Katze einen Orden mit einer kleinen Treppe darauf; Mira und Krümel klatschen', text: 'Stufe für Stufe bis nach oben! So sicher setzt kaum jemand mit zwei Türmen matt. Hier ist mein Orden für dich.' },
      { bild: 'k5t-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel reibt sich den Kopf und lacht', text: 'Ich bin zweimal von der Treppe gefallen. Aber jetzt kann ich es auch!' }
    ]
  },
  k5b: {
    // Fable 20.12. (K1): Abschluss nach der Prüfung des Mattturms II, ohne Orden
    ende: [
      { bild: 'k5b-ende-1', sprecher: 'wolke', motiv: 'Turmwächterin Wolke oben im Mattturm, aus jedem Fenster jeder Etage leuchtet Licht', text: 'Jetzt brennt mein Licht auf jeder Etage!' },
      { bild: 'k5b-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel zählt an seinen Pfoten ab, hinter ihm drei kleine Bretter mit Mattbildern', text: 'Grundreihe, Todeskuss, Treppe: Ich erkenne sie jetzt alle drei!' },
      { bild: 'k5b-ende-2', sprecher: 'mira', motiv: 'Mira zeigt vom Turm hinunter auf einen bunten Markt am Hafen', text: 'Dann auf zum Fischmarkt. Dort lernt ihr, was eure Figuren wert sind.' }
    ]
  },
  k5d: {
    start: [
      { bild: 'k5d-start-1', sprecher: 'mira', motiv: 'Ein elegantes Schloss auf einem Hügel, über dem Tor eine große Krone; Mira und die neue Katze gehen den Weg hinauf', text: 'Das Damenschloss! Hier lernt ihr, mit König und Dame matt zu setzen. Damit gewinnt man viele Partien.' },
      { bild: 'k5d-start-2', sprecher: 'koenigin', motiv: 'Königin Samtpfote steht im Saal vor einem Schachbrett mit nur drei Figuren: weißer König, weiße Dame, schwarzer König; im Hintergrund lacht der Baron', text: 'Der Baron hat gewettet, dass meine Wachen mit König und Dame nicht mattsetzen können. Und wirklich: Am Ende war es jedes Mal Patt!' },
      { bild: 'k5d-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel hebt warnend die Pfote vor dem Brett mit König und Dame', text: 'Vorsicht mit der Dame! Steht der König nicht im Schach, und Schwarz hat trotzdem keinen Zug mehr, ist es Patt. Das ist mir im Café schon passiert.' },
      { bild: 'k5d-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf das Brett: Um den schwarzen König leuchtet ein goldener Kasten, die Dame steht daneben', text: 'Gut aufgepasst, Krümel! Die Dame braucht einen Plan: den König einkasten, an den Rand drängen und dann mattsetzen.' }
    ],
    vorPruefung: [
      { bild: 'k5d-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt frech auf dem Thron der Königin und hält ein Zählbrett mit vielen Strichen hoch', spaet: 'Fünfzig Züge. Früher hätte ich gewettet, dass du ins Patt läufst. Heute bin ich mir da nicht mehr so sicher.', text: 'Fünfzig Züge, mehr hast du nicht. Und wenn es Patt wird, gehört die Wette mir!' },
      { bild: 'k5d-koenigin-1', sprecher: 'koenigin', motiv: 'Die Königin stellt König und Dame auf ein Brett, der schwarze König steht in der Mitte', text: 'Zeig ihm, wie man mit der Dame mattsetzt. Diesmal ohne Kasten und ohne Hilfe.' }
    ],
    ende: [
      { bild: 'k5d-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote empfängt die neue Katze im Saal des Damenschlosses und überreicht einen Orden mit einer Krone', text: 'Du hast die Dame klug geführt und mattgesetzt, ganz ohne Patt. Dafür bekommst du diesen Orden.' },
      { bild: 'k5d-ende-baron', sprecher: 'baron', motiv: 'Der Baron steigt vom Thron und lässt die Sanduhr fallen', spaet: 'Kein Patt. Hm. Sauber zu Ende gespielt.', text: 'Kein Patt? Dann ist die Wette wohl verloren …' },
      { bild: 'k5d-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel verbeugt sich vor der Königin, eine kleine Dame unter dem Arm', text: 'Einkasten, an den Rand, matt. Und dem König nie das letzte Feld wegnehmen, wenn er nicht im Schach steht!' }
    ]
  },
  k6: {
    start: [
      { bild: 'k6-start-1', sprecher: 'mira', motiv: 'Bunter Fischmarkt mit vielen Ständen, Katzen feilschen, Fischkisten aus Flosses Hafen, Waagen, Wimpel', text: 'Willkommen auf dem großen Fischmarkt! Hier verkauft Makrele die Fische aus Flosses Hafen, und man bezahlt mit Fischen. Hier lernt ihr, was jede Schachfigur wert ist.' },
      { bild: 'k6-start-2', sprecher: 'makrele', motiv: 'Marktfrau Makrele (Kopftuch, Gummistiefel) steht ratlos vor ihrem leeren Stand, daneben ein Schild mit durchgestrichenen Preisen (ohne Schrift, nur Fischsymbole)', text: 'Ach, gut, dass ihr kommt! Der Baron hat alle Schachfiguren auf dem Markt aufgekauft. Jetzt verkauft er sie viel zu teuer: einen Bauern für zehn Fische! So kann sich bald keiner mehr ein Schachspiel leisten.' },
      { bild: 'k6-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel zählt begeistert Fische an seinen Pfoten ab', text: 'Ein Bauer für zehn Fische? Das ist doch billig!' },
      { bild: 'k6-start-3', sprecher: 'mira', motiv: 'Mira hält eine Tafel mit Figuren und Fischsymbolen hoch: ein Fisch beim Bauern, drei bei Springer und Läufer, fünf beim Turm, neun bei der Dame', text: 'Gar nicht, Krümel. Lernt die echten Preise, dann kann euch niemand übers Ohr hauen. Bauer 1, Springer und Läufer 3, Turm 5, Dame 9. Und der König? Der ist unbezahlbar.' }
    ],
    vorPruefung: [
      { bild: 'k6-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt hinter einem Marktstand voller Schachfiguren und hält lächelnd zwei Bauern hin', text: 'Soso, du willst auf meinem Markt mitreden? Ich mache dir ein Angebot: zwei Figuren für eine! Meine zwei Bauern für deinen Turm. Ein tolles Geschäft, oder?' },
      { bild: 'k6-baron-2', sprecher: 'makrele', motiv: 'Makrele legt sechs Preisschilder (ohne Schrift) vor die neue Katze', text: 'Vorsicht, das klingt nur gut! Wer gierig schlägt, wird selbst geschlagen. Rechne erst nach: Wer hat mehr, und lohnt sich der Tausch?' }
    ],
    ende: [
      { bild: 'k6-dank', sprecher: 'makrele', motiv: 'Marktfrau Makrele hinter ihrem Stand, wieder voller Fische und Schachfiguren, überreicht den sechsten Orden', text: 'Jetzt gibt es wieder ehrliche Preise auf dem Markt! Danke dir. Hier ist dein sechster Orden!' },
      { bild: 'k6-ende-1', sprecher: 'baron', motiv: 'Der Baron räumt beleidigt seinen Stand, Figuren purzeln aus einer Kiste', text: 'Wenn jeder die Preise kennt, verdient man ja nichts mehr. Ich gehe!' },
      { bild: 'k6-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält eine Dame fest an sich gedrückt', text: 'Ich tausche nie wieder meine Dame gegen einen Bauern!' },
      { bild: 'k6-ende-2', sprecher: 'mira', motiv: 'Mira und die neue Katze stehen am Ende des Markts vor einem Wegweiser mit fünf Schildern (ohne Schrift, nur Bildzeichen); dahinter liegen fünf Orte wie die Zacken eines Sterns um ein großes geschlossenes Tor', text: 'Wer die Werte kennt, tauscht klug. Jetzt öffnet sich der Stern der fünf Orden: fünf Orte, und ihr wählt selbst, wo ihr anfangt. Der Baron war schon überall.' },
      { bild: 'k6-ende-3', sprecher: 'mira', motiv: 'Mira zeigt auf das große Tor in der Mitte des Sterns, darüber fünf leere Plätze für Orden', text: 'In der Mitte steht das Turniertor. Es öffnet sich, wenn du alle elf Orden hast. Ich würde mit der Zirkuswiese anfangen.' }
    ]
  },
  k7: {
    start: [
      { bild: 'k7-start-1', sprecher: 'mira', motiv: 'Wiese mit großem, bunt gestreiftem Zirkuszelt, Wimpel, Wohnwagen; Mira und die neue Katze kommen an', text: 'Die Zirkuswiese! Hier üben die besten Akrobatenkatzen. Und hier lernt ihr einen der stärksten Tricks im Schach.' },
      { bild: 'k7-start-2', sprecher: 'pirouette', motiv: 'Akrobatin Pirouette sitzt traurig in der Manege, neben ihr liegen zwei Jonglierbälle; der Baron sitzt grinsend in der ersten Reihe', text: 'Der Baron hat gewettet, dass niemand zwei Dinge auf einmal schafft. Seitdem fallen mir die Bälle herunter. Kannst du es mir zeigen?' },
      { bild: 'k7-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft wie ein Springer und zeigt mit beiden Pfoten in zwei Richtungen', text: 'Zwei Dinge auf einmal? Ich glaube, das kann der Springer! Der springt doch in alle Richtungen.' },
      { bild: 'k7-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: Ein Springer greift zwei schwarze Figuren gleichzeitig an (zwei Pfeile, ohne Schrift)', text: 'Gut gedacht, Krümel! Im Schach heißt das Gabel: Eine Figur greift zwei auf einmal an. Der Gegner kann nur eine retten.' }
    ],
    vorPruefung: [
      { bild: 'k7-baron-1', sprecher: 'baron', motiv: 'Der Baron steht als Zirkusdirektor mit Zylinder in der Manege', spaet: 'Zwei auf einmal. Den Trick kenne ich. Ich wette trotzdem: Viermal schaffst du das nicht.', text: 'Zwei auf einmal? Das ist doch nur ein Zirkustrick! Ich wette, das schafft keiner viermal.' },
      { bild: 'k7-baron-2', sprecher: 'pirouette', motiv: 'Pirouette hält sechs Reifen hoch, durch die man springen muss', text: 'Die Wette gilt! Sechs Reifen. Mit vier Gabeln hast du gewonnen. Manege frei!' }
    ],
    ende: [
      { bild: 'k7-dank', sprecher: 'pirouette', motiv: 'Pirouette jongliert strahlend mit zwei Bällen und überreicht dabei einen Orden', text: 'Zwei auf einmal, ich kann es wieder! Danke dir. Hier ist mein Orden für dich.' },
      { bild: 'k7-ende-1', sprecher: 'baron', motiv: 'Der Baron versucht selbst zu jonglieren, die Bälle fallen ihm auf den Kopf', spaet: 'Autsch! Viermal … Ich hätte es wissen müssen. Wette verloren, ehrlich verloren.', text: 'Autsch! Wette verloren … So schwer kann das doch nicht sein!' },
      { bild: 'k7-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft wie ein Springer über die Manege', text: 'Gabel! Mit dem Springer geht das am besten. Das probiere ich gleich aus!' }
    ]
  },
  k8: {
    start: [
      { bild: 'k8-start-1', sprecher: 'mira', motiv: 'Sternwarte mit großer Kuppel auf einem Hügel bei Nacht, Sternenhimmel; Mira und die neue Katze steigen die Treppe hinauf', text: 'Die Sternwarte. Von hier sieht man die Sterne in langen Linien stehen, wie die Figuren auf dem Schachbrett.' },
      { bild: 'k8-start-2', sprecher: 'komet', motiv: 'Professorin Komet steht ratlos am großen Fernrohr, dessen Linsen verdreht sind; auf dem Boden liegt ein Schraubenschlüssel des Barons', text: 'Der Baron hat mein Fernrohr verstellt! Jetzt sehe ich nur noch den vordersten Stern und nicht, was dahinter steht.' },
      { bild: 'k8-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel kneift ein Auge zu und peilt mit der Pfote eine lange Linie entlang', text: 'Der Läufer zielt auf die erste Figur. Aber was ist mit der dahinter?' },
      { bild: 'k8-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: ein Läufer, auf seiner Linie zwei schwarze Figuren hintereinander (Pfeil durch beide)', text: 'Genau das ist die Frage, Krümel. Im Schach muss man auch sehen, was hinter einer Figur steht. Daraus entstehen Spieß und Fesselung.' }
    ],
    vorPruefung: [
      { bild: 'k8-baron-1', sprecher: 'baron', motiv: 'Der Baron schaut verkehrt herum durch ein Fernrohr', spaet: 'Linien, Strahlen, Sterne … Früher habe ich so etwas auch gesehen. Heute schaue ich wohl nicht mehr genau genug hin.', text: 'Linien, Strahlen, Sterne … pah! Ich sehe nur, was direkt vor mir steht, und das reicht.' },
      { bild: 'k8-baron-2', sprecher: 'komet', motiv: 'Professorin Komet legt sechs Sternenkarten auf einen Tisch', text: 'Dann schauen wir gemeinsam genauer hin: drei Spieße und drei Fesselungen.' }
    ],
    ende: [
      { bild: 'k8-dank', sprecher: 'komet', motiv: 'Professorin Komet schaut glücklich durch das wieder gerichtete Fernrohr und reicht einen Orden', text: 'Jetzt sehe ich wieder bis zum letzten Stern! Danke dir. Hier ist mein Orden für dich.' },
      { bild: 'k8-ende-1', sprecher: 'baron', motiv: 'Der Baron rückt sein Monokel zurecht und geht nachdenklich die Treppe der Sternwarte hinunter', text: 'Hm. Ich habe das Fernrohr nur verstellt, damit keiner sieht, was ich vorhabe. Aber du schaust trotzdem dahinter.' },
      { bild: 'k8-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut durch das Fernrohr und staunt', text: 'Ab jetzt schaue ich immer auch dahinter!' }
    ]
  },
  k9: {
    start: [
      { bild: 'k9-start-1', sprecher: 'mira', motiv: 'Dichter Nebelwald mit hohen Bäumen, nur ein schmaler Pfad ist zu sehen; Mira und die neue Katze gehen vorsichtig hinein', text: 'Der Nebelwald. Hier verirrt sich jeder einmal. Aber wer ruhig bleibt, findet immer einen Weg heraus.' },
      { bild: 'k9-start-2', sprecher: 'moos', motiv: 'Försterin Moos mit Laterne an einem Baumstumpf, auf dem ein Schachbrett steht; im Nebel lauert der Schatten des Barons', text: 'Der Baron erzählt allen, eine schlechte Partie sei immer verloren. Unsinn! Manchmal kann man sie noch retten.' },
      { bild: 'k9-start-kruemel', sprecher: 'kruemel', motiv: 'Krümel schaut nachdenklich in den Nebel', text: 'Früher hätte ich in so einer Lage gleich aufgegeben. Aber vielleicht gibt es ja einen Ausweg?' },
      { bild: 'k9-start-3', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett: zwei Könige allein, dazwischen ein Händedruck-Symbol', text: 'Gut so, Krümel! Wenn keiner gewinnt, heißt das Remis: unentschieden. Und wer Remis kennt, verliert viel seltener.' }
    ],
    vorPruefung: [
      { bild: 'k9-baron-1', sprecher: 'baron', motiv: 'Der Baron tritt aus dem Nebel, er hat sich offensichtlich verlaufen und ist voller Blätter', spaet: 'Remis? Früher hätte ich gesagt: Das gibt es bei mir nicht. Heute weiß ich das nicht mehr so genau.', text: 'Remis? Das gibt es bei mir nicht! Ich gewinne immer … meistens.' },
      { bild: 'k9-baron-2', sprecher: 'moos', motiv: 'Försterin Moos stellt sechs kleine Bretter auf einen Baumstamm', text: 'Sechs Stellungen. Viermal fragst du dich: remis oder nicht? Zweimal rettest du dich selbst.' }
    ],
    ende: [
      { bild: 'k9-dank', sprecher: 'moos', motiv: 'Försterin Moos leuchtet mit ihrer Laterne den Weg aus dem Wald und reicht einen Orden', text: 'Du findest immer einen Ausweg. Danke dir! Hier ist mein Orden für dich.' },
      { bild: 'k9-ende-1', sprecher: 'baron', motiv: 'Der Baron sitzt im Nebel auf einem Baumstumpf und schaut ein wenig traurig auf ein Brett', text: 'Remis … So eine Rettung hätte ich früher auch mal gebraucht. Wo geht es hier raus?' },
      { bild: 'k9-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel springt fröhlich aus dem Nebel', text: 'Sogar ein Patt kann einen retten! Ich gebe nie wieder zu früh auf. Komm mit, Baron, hier geht es raus!' }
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
      { bild: 'stern-kruemel-2', sprecher: 'kruemel', motiv: 'Krümel sitzt auf einem Meilenstein am Turniertor, zwei Zacken des Sterns leuchten golden', text: 'Schon zwei Sternorden! Und ich lerne jedes Mal mit. Ob ich wirklich im Turnier mitspielen darf?' },
      { bild: 'stern-mira-2', sprecher: 'mira', motiv: 'Mira legt Krümel eine Pfote auf die Schulter, hinter einem Busch lugt der Baron hervor', text: 'Ganz bestimmt. Und schaut mal, wer uns heimlich nachschleicht: Der Baron will sehen, wie ihr lernt.' }
    ],
    orden3: [
      { bild: 'stern-baron-3', sprecher: 'baron', motiv: 'Der Baron steht nachdenklich vor dem Turniertor, drei Zacken des Sterns leuchten golden; er hat das Monokel abgenommen', text: 'Schon drei Sternorden … Ich habe dir zugeschaut. Du denkst nach, bevor du ziehst. Genau wie es meine Lehrerin immer wollte … ähm. Wie es sich gehört.' },
      { bild: 'stern-kruemel-3', sprecher: 'kruemel', motiv: 'Krümel zupft Mira am Schal und schaut dem Baron nach, der schnell davongeht', text: 'Seine Lehrerin? Der Baron hatte eine Lehrerin? Wer war das denn?' },
      { bild: 'stern-mira-3', sprecher: 'mira', motiv: 'Mira lächelt geheimnisvoll', text: 'Das erzähle ich euch, wenn das Turniertor aufgeht. Nur noch zwei Orte!' }
    ],
    orden4: [
      { bild: 'stern-baron-4', sprecher: 'baron', motiv: 'Der Baron steht vor dem Turniertor, vier Zacken leuchten golden; er wirkt unsicher', text: 'Vier … Noch ein Ort, dann stehst du vor dem Turniertor. Das hätte ich nicht gedacht.' },
      { bild: 'stern-mira-4', sprecher: 'mira', motiv: 'Mira zwinkert der neuen Katze zu', text: 'Er klingt gar nicht mehr so sicher. Nur noch ein Ort!' }
    ]
  },
  kl: {
    start: [
      { bild: 'kl-start-1', sprecher: 'mira', motiv: 'Ein Zeltlager mit Wimpeln hinter dem offenen Turniertor; Katzen schreiben an kleinen Tischen Züge auf, an einer Tafel hängt ein großes Schachbrett', text: 'Das Turnierlager! Hier macht ihr euch bereit: Züge aufschreiben, Rochade, en passant und die goldenen Regeln für den Anfang einer Partie.' },
      { bild: 'kl-start-2', sprecher: 'kruemel', motiv: 'Krümel hält stolz eine Startkarte mit Krone hoch, auf dem Tisch liegt ein Partieformular', text: 'Die Königin hat Wort gehalten: Ich habe einen Startplatz! Ich bin die erste Maus im Großen Katzenturnier. Und im Turnier schreibt man jede Partie auf, das lernen wir hier.' }
    ],
    // Fable 20.12. (K2): Nach dem bestandenen Probe-Bauerndiplom bekommt das Kind seine Startkarte.
    ende: [
      { bild: 'kl-ende-1', sprecher: 'mira', motiv: 'Mira überreicht der neuen Katze eine Startkarte mit goldener Krone (ohne Schrift); im Hintergrund das Zeltlager', text: 'Bestanden! Hier ist deine Startkarte für das Große Katzenturnier.' },
      { bild: 'kl-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hält seine eigene Startkarte neben die der neuen Katze und strahlt', text: 'Jetzt haben wir beide eine! Meine hängt schon über meinem Bett.' }
    ]
  },
  tor: {
    // Lehrkraft 19.12.: Mit allen elf Orden öffnet sich das Turniertor feierlich (nach der fünften Sternprüfung)
    offen: [
      { bild: 'tor-offen-1', sprecher: 'mira', motiv: 'Das große Turniertor in der Mitte des Sterns öffnet sich langsam, die fünf Zacken des Sterns leuchten golden', text: 'Alle elf Orden! Schau, das Turniertor öffnet sich. Dahinter liegt das Turnierlager. Dort macht ihr euch bereit für das Große Katzenturnier.' },
      { bild: 'tor-offen-2', sprecher: 'baron', motiv: 'Der Baron steht auf der anderen Seite des Tors, die Arme verschränkt, und nickt widerwillig anerkennend', text: 'Elf Orden? Hm. Nicht schlecht. Wir sehen uns im Finale.' },
      { bild: 'tor-offen-kruemel', sprecher: 'kruemel', motiv: 'Krümel steht mit verschränkten Armen vor Mira und schaut sie erwartungsvoll an', text: 'Das Tor ist offen. Jetzt erzähl! Wer war die Lehrerin vom Baron?' },
      { bild: 'tor-offen-mira', sprecher: 'mira', motiv: 'Mira schaut dem Baron nach; vor ihrem inneren Auge ein junger Kater an einem Schachbrett', text: 'Das war ich. Der Baron war früher mein Schüler, mein bester. Von mir hat er „Erst schauen, dann ziehen“. Aber irgendwann wollte er nur noch gewinnen und nicht mehr lernen. Seitdem hat er Angst, dass ihn einer schlägt.' }
    ]
  },
  k10: {
    // Lehrkraft 20.12.2026: K.-o.-Turnier mit drei Partien. Nach der 1. Runde wirft der Baron Krümel raus, nach dem
    // Halbfinale steht er selbst im Finale. Szenen „viertel“ und „halb“ kommen nach der gewonnenen Runde (st.nachSzene).
    // Im Turnierbaum stehen die Besten der Orte (Makrele, Tatze, Pirouette, Komet, Moos), der Baron, Krümel und das Kind.
    start: [
      { bild: 'k10-start-1', sprecher: 'mira', motiv: 'Eine große Turnierhalle; an der Wand hängt ein riesiger Turnierbaum mit acht kleinen Porträts, ohne Schrift', text: 'Das Große Katzenturnier! Acht spielen mit: die Besten aus den Orten, der Baron, Krümel und du. Wer gewinnt, kommt eine Runde weiter, wer verliert, scheidet aus. Das heißt K.-o.-System.' },
      { bild: 'k10-start-2', sprecher: 'brezel', motiv: 'Auf der Tribüne jubeln Brezel, Kapitän Flosse und Turmwächterin Wolke, in der Mitte sitzt Königin Samtpfote', text: 'Wir sind alle gekommen, um euch anzufeuern!' },
      { bild: 'k10-start-3', sprecher: 'kruemel', motiv: 'Krümel steht aufgeregt neben dem Turnierbaum und zeigt auf sein Porträt; gleich daneben hängt das Porträt des Barons (ohne Schrift)', text: 'Gleich in der ersten Runde spiele ich gegen den Baron. Drück mir die Pfoten!' },
      { bild: 'k10-start-baron', sprecher: 'baron', motiv: 'Der Baron schaut Krümel durch sein Monokel von oben herab an', text: 'Eine Maus im Katzenturnier? Lächerlich.' },
      { bild: 'k10-start-4', sprecher: 'mira', motiv: 'Mira zeigt auf den Turnierbaum: drei Spalten bis zum Pokal (ohne Schrift)', text: 'Drei Partien bis zum Pokal: erst gegen Makrele, dann wahrscheinlich gegen Tatze, und im Finale wartet vielleicht der Baron. Denk an die goldenen Regeln!' }
    ],
    viertel: [
      { bild: 'k10-viertel-1', sprecher: 'kruemel', motiv: 'Krümel sitzt traurig vor einem Schachbrett, sein König liegt umgekippt; der Baron steht siegessicher daneben', text: 'Der Baron hat mich rausgeworfen. Aber mit einer Springergabel habe ich ihm einen Turm abgenommen!' },
      { bild: 'k10-viertel-2', sprecher: 'baron', motiv: 'Der Baron hängt Krümels Porträt vom Turnierbaum ab und reibt sich die Pfote', text: 'Einer weniger! Die Gabel habe ich nicht kommen sehen. Und du bist die Nächste oder der Nächste. Wir sehen uns im Finale, falls du so weit kommst.' },
      { bild: 'k10-viertel-3', sprecher: 'mira', motiv: 'Mira legt Krümel tröstend eine Pfote auf die Schulter und schaut die neue Katze entschlossen an', text: 'Kopf hoch, Krümel. Du hast alles gegeben und tapfer gekämpft. Jetzt spielt jemand für dich weiter. Auf in die zweite Runde!' }
    ],
    halb: [
      { bild: 'k10-halb-1', sprecher: 'tatze', motiv: 'Trainerin Tatze reicht der neuen Katze nach der Partie die Pfote', text: 'Gut gespielt! Du hast mich ehrlich geschlagen, schon wieder, wie in der Arena. Im Finale musst du genauso aufmerksam sein.' },
      { bild: 'k10-halb-2', sprecher: 'kruemel', motiv: 'Krümel zeigt aufgeregt auf den Turnierbaum: Im Finale stehen die neue Katze und der Baron', text: 'Der Baron hat seine zweite Runde auch gewonnen. Jetzt heißt es: du gegen ihn! Zeig es ihm, für uns alle!' }
    ],
    vorPruefung: [
      { bild: 'k10-mira-final', sprecher: 'mira', motiv: 'Mira steht am Rand der Halle und schaut auf den Finaltisch', text: 'Hier habe ich früher auch gesessen. Dann wollte ich lieber unterrichten als gewinnen. Heute bist du dran. Spiel ruhig, so wie wir es geübt haben.' },
      { bild: 'k10-baron-1', sprecher: 'baron', motiv: 'Der Baron sitzt am Finaltisch in der Mitte der Halle, das Publikum ist still', text: 'Du bist also bis ins Finale gekommen. Respekt. Aber jetzt spielst du gegen mich, den Turniersieger.' },
      { bild: 'k10-baron-2', sprecher: 'baron', motiv: 'Der Baron stellt die Figuren auf und rückt seinen König zurecht', text: 'Eine ganze Partie. Möge die bessere Katze gewinnen!' }
    ],
    ende: [
      { bild: 'k10-dank', sprecher: 'koenigin', motiv: 'Königin Samtpfote überreicht der neuen Katze den großen Pokal; alle Katzen jubeln, Konfetti', text: 'Der Pokal des Großen Katzenturniers gehört dir! Du bist Siegerin oder Sieger.' },
      { bild: 'k10-ende-1', sprecher: 'baron', motiv: 'Der Baron starrt fassungslos auf das Brett, das Monokel fällt ihm heraus', text: 'Du hast gewonnen, ehrlich und verdient. Aber wie hast du das geschafft? Ich war doch der Beste!' },
      { bild: 'k10-ende-mira', sprecher: 'mira', motiv: 'Mira tritt an den Finaltisch und schaut den Baron ruhig an', text: 'Du warst mein bester Schüler, Schnurr. Bis du nicht mehr lernen wolltest.' },
      { bild: 'k10-ende-baron2', sprecher: 'baron', motiv: 'Der Baron nimmt das Monokel ab und senkt den Kopf', text: 'Meisterin … würdest du mich wieder unterrichten?' },
      { bild: 'k10-ende-mira2', sprecher: 'mira', motiv: 'Mira lächelt', text: 'Morgen früh. Und bring dein Schachbrett mit.' },
      { bild: 'k10-ende-kruemel', sprecher: 'kruemel', motiv: 'Krümel hüpft auf den Tisch und streckt dem Baron die Pfote hin', text: 'Du kannst auch gegen mich üben!' },
      { bild: 'k10-ende-baron3', sprecher: 'baron', motiv: 'Der Baron schaut Krümel an und schlägt zögernd ein', text: 'Gegen eine Maus? … Na schön. Du hast vorhin tapfer gekämpft. Du bist ein richtiger Schachspieler.' },
      { bild: 'k10-ende-2', sprecher: 'mira', motiv: 'Mira, Krümel, der Baron und die neue Katze schauen in den Sonnenuntergang, in der Ferne ein großes Gebäude mit vielen Türmen', text: 'Und für dich geht es weiter: erst das echte Bauerndiplom, dann die Schachuniversität. Aber jetzt wird gefeiert!' }
    ]
  }
};
