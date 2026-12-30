// Dorfkarte für Kapitel 1 „Katzendorf“ (Lehrkraft 18.12.2026, nach dem Prototyp auf dem Lernpfad-Entwurf):
// Jede Figur hat ihr eigenes Land, und die Wege haben die Gangart der Figur (Turm gerade, Läufer schräg, Dame beides,
// König in kleinen Schritten, Springer in L-Sprüngen, Bauer nur nach vorn). Die Steine auf dem Weg sind die Runden der
// Figuren-Station; Labyrinth, Rennbahn, Zielscheiben und Pferdeäpfel hängen als Abstecher am Weg. Brücken verbinden die
// Länder, noch nicht erreichte Länder liegen im Nebel. Am Ende steht der Dorfplatz mit Grundstellung und Prüfung.
// Pflicht und freiwillig kommen unverändert aus der App: Labyrinth, Rennen usw. sind Pflicht, bis das Kind in der ersten
// Station der Figur 3 Sterne holt (Überspringen für Starke, seit PR #42). Seit 20.12. bleibt je Figur eine Übung Pflicht
// (`pflicht: true`: Labyrinth, beim Springer die Pferdeäpfel). Die Brücke öffnet sich, wenn die nächste Station
// freigeschaltet ist. Inhalte und Reihenfolge der Stationen ändert die Karte nicht.
(function () {
  const CA = window.CatAttack;
  if (!CA || !CA.intern) return;
  const I = CA.intern, $ = s => document.querySelector(s);
  // Kapitel 2 bis 4 und Kapitel 1 im Format quer: Koordinaten wie im Prototyp: y von 64 bis 820, ein Land ist 1000 breit

  // Lehrkraft 24.12. (Durchgang Kapitel 1): Der ▶-Stein (T.demo) zeigt nur die Vorführung der Station, ohne Sterne; Stein 1 startet
  // gleich mit den Fischen und geht auf, wenn man die Vorführung einmal gesehen hat.
  // Lehrkraft 21.12.: Bei Turm, Läufer, Dame und König ist jeder Stein eine eigene Station: 1 = Fische, 2 = Fische mit Hindernissen, 3 = Labyrinth im Hellen, 4 = Labyrinth im Dunkeln. Das Rennen (Stein 5) ist eine
  // Extra-Station neben dem Weg und hebt sich als Rennbahn mit Bonus-Band ab. Nach jedem Stein geht es zurück auf die Karte.
  function steinFolge(ids, p, lab, symbole = [null, lab, 'lab_dunkel']) {
    return [{ id: ids[0], demo: true, steine: [p[0]], nr: ['▶'] }, { id: ids[0], steine: [p[1]], nr: ['1'] }, { id: ids[1], steine: [p[2]], nr: ['2'], symbol: symbole[0] || undefined },
      { id: ids[2], steine: [p[3]], nr: ['3'], symbol: symbole[1] }, { id: ids[3], steine: [p[4]], nr: ['4'], symbol: symbole[2] }];
  }
  const LAENDER_K1 = [
    { name: 'Turm-Land', im: 'im Turm-Land', nom: 'das Turm-Land', sub: 'Hier gehen alle Wege gerade.', tint: '#EFE2CC', muster: 'gitter', strasse: ['#C9A46E', '#EAD3A8'], label: [330, 84], bild: 'land-turm',
      figur: 'den Turm', gruppen: ['Turm'], aus: 170,
      weg: [[110, 700], [110, 560], [250, 560], [250, 420], [390, 420], [390, 280], [560, 280], [560, 170], [940, 170]],
      // Lehrkraft 22.12.: Stein 3 der Großputz (seit 23.12., vorher Farbroller), Stein 4 ein Labyrinth (hell, hell, dunkel); bewusst andere Reihenfolge als beim Läufer
      teile: steinFolge(['k1-turm1', 'k1-turm1b', 'k1-turm-farbroller', 'k1-turm-lab'], [[110, 700], [110, 560], [250, 560], [250, 420], [390, 420]], 'lab', [null, 'mopp', 'lab']),
      abs: [{ id: 'k1-turm2', form: 'bild', bild: 'karte-lorenbahn', v: 2, name: 'Lorenrennen', box: [612, 196, 262, 276], wege: [[[700, 170], [700, 262]]] }] },
    { name: 'Läufer-Land', im: 'im Läufer-Land', nom: 'das Läufer-Land', sub: 'Hier gehen alle Wege schräg.', tint: '#ECE8D2', muster: 'schraeg', strasse: ['#B9B08A', '#E2DCB8'], label: [90, 690], bild: 'land-laeufer', belag: 'erde',
      figur: 'den Läufer', gruppen: ['Läufer'], aus: 360,
      weg: [[60, 170], [150, 170], [250, 270], [350, 170], [450, 270], [550, 370], [650, 470], [760, 360], [940, 360]],
      // Lehrkraft 22.12.: Stein 3 ein Labyrinth (hell, hell, dunkel), Stein 4 die Katzen-Disco
      teile: steinFolge(['k1-laeufer1', 'k1-laeufer1b', 'k1-laeufer-lab', 'k1-laeufer-disco'], [[150, 170], [250, 270], [350, 170], [450, 270], [550, 370]], 'lab_raute', [null, 'lab_raute', 'disco']),
      abs: [{ id: 'k1-laeufer2', form: 'bild', bild: 'karte-seilbahn', v: 2, name: 'Seilbahnrennen', box: [690, 68, 215, 268], wege: [[[908, 360], [880, 290]]] }] },
    { name: 'Damen-Land', im: 'im Damen-Land', nom: 'das Damen-Land', sub: 'Gerade und schräg, so weit sie will.', tint: '#F0E2C6', muster: 'stern', strasse: ['#7E2236', '#E9DCC3'], label: [70, 88], bild: 'land-dame', belag: 'marmor', rand: '#7E2236',
      figur: 'die Dame', gruppen: ['Dame'], aus: 640,
      weg: [[60, 360], [150, 360], [270, 240], [450, 240], [570, 120], [750, 120], [870, 240], [870, 640], [940, 640]],
      teile: steinFolge(['k1-dame1', 'k1-dame1b', 'k1-dame2', 'k1-dame2d'], [[150, 360], [270, 240], [450, 240], [570, 120], [750, 120]], 'lab'),
      abs: [{ id: 'k1-dame-rennen', form: 'bild', bild: 'karte-karussell', v: 2, name: 'Karussellrennen', box: [595, 372, 215, 356], wege: [[[870, 560], [806, 560]]] }] },
    { name: 'Königs-Land', im: 'im Königs-Land', nom: 'das Königs-Land', sub: 'Immer nur ein Schritt.', tint: '#E6E4F2', muster: 'punkte', strasse: ['#A7A2C6', '#DCD9EE'], label: [90, 88], bild: 'land-koenig', belag: 'platten',
      figur: 'den König', gruppen: ['König'], aus: 180, schritte: true,
      weg: [[60, 640], [150, 640], [260, 560], [370, 560], [480, 480], [590, 480], [700, 400], [860, 400], [860, 180], [940, 180]],
      // Lehrkraft 22.12.: Stein 2 „Zum Thron!“, Stein 3 Hindernisse, Stein 4 ein Labyrinth (hell, hell, dunkel)
      teile: steinFolge(['k1-koenig1', 'k1-koenig-thron', 'k1-koenig1b', 'k1-koenig3'], [[150, 640], [260, 560], [370, 560], [480, 480], [590, 480]], 'lab', ['thron', null, 'lab']),
      abs: [{ id: 'k1-koenig2', form: 'bild', bild: 'karte-rutsche', name: 'Bauernrutsche', box: [655, 462, 290, 330], wege: [[[780, 400], [780, 520]]] }] },
    { name: 'Springer-Wiese', im: 'auf der Springer-Wiese', nom: 'die Springer-Wiese', sub: 'Hier wird im L gesprungen.', tint: '#E3EFD8', muster: 'punkte', strasse: ['#9DBB7E', '#D6E7C4'], label: [600, 88], bild: 'land-springer', belag: 'erde',
      figur: 'den Springer', gruppen: ['Springer'], aus: 540, sprung: true,
      weg: [[60, 180], [150, 180], [270, 240], [330, 360], [450, 420], [570, 480], [690, 540], [940, 540]],
      // Lehrkraft 21.12.: ▶0+1 Fische, 2 Ziele, 3 Parken, 4 Pferderennen; Brezels Buchstabenkekse als Extra-Station daneben
      teile: steinFolge(['k1-springer1', 'k1-springer2', 'k1-springer-parken', 'k1-pferderennen'], [[150, 180], [270, 240], [330, 360], [450, 420], [570, 480]], null, ['ziel', 'park', 'renn']),
      // Lehrkraft 24.12.: Brezels Backhaus als gezeichnetes Gebäude statt Kasten (A.bild); antippen öffnet die Buchstabenkekse
      abs: [{ id: 'k1-kekse', form: 'kekse', bild: 'karte-backhaus', v: 2, box: [678, 160, 240, 334], wege: [[[798, 540], [798, 494]]] }] },
    { name: 'Bauern-Feld', im: 'auf dem Bauern-Feld', nom: 'das Bauern-Feld', sub: 'Immer nur nach vorn.', tint: '#F3EBC9', muster: 'streifen', strasse: ['#C8B36E', '#EEDFA9'], label: [260, 300], bild: 'land-bauer', belag: 'erde',
      figur: 'den Bauern', gruppen: ['Bauer'], aus: 150,
      weg: [[60, 540], [100, 540], [100, 680], [150, 680], [150, 150], [940, 150]],
      // Lehrkraft 24.12.: fünf Steine: ▶ Bauer, 1 Fische, ▶ blockieren, 2 Hindernis, 3 Bauer wird Dame
      teile: [{ id: 'k1-bauer1', demo: true, steine: [[150, 680]], nr: ['▶'] }, { id: 'k1-bauer1', steine: [[150, 520]], nr: ['1'] },
        { id: 'k1-bauer-stopp', demo: true, steine: [[150, 350]], nr: ['▶'] }, { id: 'k1-bauer-stopp', steine: [[330, 150]], nr: ['2'] },
        { id: 'k1-bauer3', steine: [[600, 150]], nr: ['3'], symbol: 'krone' }],
      abs: [] },
    { name: 'Dorfplatz', im: 'auf dem Dorfplatz', nom: 'der Dorfplatz', sub: 'Alle Figuren zusammen.', tint: '#F2E6D8', muster: 'gitter', strasse: ['#C9A46E', '#EAD3A8'], label: [490, 88], bild: 'land-dorfplatz',
      gruppen: ['Aufstellung', 'Prüfung'], aus: 400,
      weg: [[60, 150], [220, 150], [440, 150], [440, 400], [940, 400]],
      teile: [{ id: 'k1-aufstellung', steine: [[220, 150]], symbol: 'grund' }, { id: 'k1-boss', steine: [[440, 400]], symbol: 'pruef' }],
      // Lehrkraft 21.12.: großes Erdbeben und Nachbeben als Extra-Stationen neben der Grundstellung
      // Johannes 26.12.: ein Gebäude für beide. Erst das Beben, danach fragt Mira nach dem Nachbeben (danach in content-k1.js); später wählt das Kind hier aus
      abs: [{ id: 'k1-erdbeben', form: 'beben', bild: 'karte-erdbeben', v: 2, name: 'Das große Erdbeben', beben: true, box: [90, 260, 300, 300], wege: [], wahl: [{ name: 'Das große Erdbeben', ids: ['k1-erdbeben'] }, { name: 'Das Nachbeben', ids: ['k1-nachbeben'] }] }] }
  ];
  // Lehrkraft 24.12.2026 („Responsive Design“, „die Steinbuttons sind zu klein, zu viele Leerflächen“): Kapitel 1 hat drei Formate.
  // hoch = Handy und Tablet hochkant (die Länder liegen untereinander, die Brücke unten), flach = quer und Laptop, quer = der frühere Aufbau (Grundmaße).
  // Genommen wird, was die Steine am größten zeigt; gewischt wird nicht mehr. Böden und Gebäude: tools/karten-boden.py. haus = [x, y, Breite]. st = Steine in Reihenfolge der teile.
  const FORMATE = { quer: { LW: 1000, HH: 756, oben: 64, gr: 68 }, hoch: { LW: 600, HH: 720, oben: 0, gr: 108 }, flach: { LW: 1060, HH: 420, oben: 0, gr: 98 } };
  const GEO_K1 = { // seit 25.12. führt in Kapitel 1 ein Stadttor ins nächste Land: rechts (flach) und unten (hoch) bleibt dafür Platz
    hoch: [
      { haus: [396, 440, 204], weg: [[100, 125], [500, 125], [500, 318], [300, 318], [300, 720]], st: [[100, 125], [300, 125], [500, 125], [500, 318], [300, 318]], aus: 300, label: [16, 262], abs: [[0, 392, 206, 226, [[[300, 516], [216, 516]]]]] },
      { haus: [128, 462, 205], weg: [[300, 0], [300, 20], [195, 125], [100, 125], [235, 260], [370, 125], [505, 260], [370, 395], [435, 460], [435, 720]], st: [[100, 125], [235, 260], [370, 125], [505, 260], [370, 395]], aus: 435, label: [16, 232], abs: [[2, 312, 196, 222, [[[318, 395], [204, 395]]]]] },
      { haus: [406, 440, 190], weg: [[435, 0], [435, 65], [495, 125], [105, 125], [280, 300], [505, 300], [300, 505], [300, 720]], st: [[495, 125], [300, 125], [105, 125], [240, 300], [506, 300]], aus: 300, label: [16, 236], abs: [[0, 380, 198, 270, [[[300, 520], [204, 520]]]]] },
      { haus: [2, 72, 232], weg: [[300, 0], [300, 125], [490, 125], [490, 295], [300, 295], [300, 355], [110, 355], [110, 488], [170, 488], [170, 720]], st: [[300, 125], [490, 125], [490, 312], [300, 325], [110, 355]], aus: 170, label: [16, 46], abs: [[288, 400, 304, 232, [[[170, 520], [292, 520]]]]] },
      { haus: [392, 66, 200], weg: [[170, 0], [110, 125], [300, 215], [490, 308], [278, 418], [110, 492], [300, 532], [300, 720]], st: [[110, 125], [300, 215], [490, 308], [278, 418], [110, 492]], aus: 300, label: [330, 58], abs: [[404, 440, 194, 212, [[[300, 530], [404, 530]]]]] },
      { haus: [262, 90, 338], weg: [[300, 0], [300, 62], [102, 62], [102, 440], [470, 440], [470, 720]], st: [[102, 84], [102, 262], [98, 440], [260, 440], [410, 440]], nb: { 3: 128, 4: 128 }, aus: 470, label: [338, 58], abs: [] },
      { weg: [[470, 0], [470, 452], [165, 452], [165, 720]], st: [[470, 164], [165, 496]], aus: 165, label: [16, 262], abs: [[16, 14, 296, 262, []]],
        extra: [['ort-rathaus', 226, 262, 192], ['ort-brunnen', 428, 290, 136], ['ort-stand-gruen', 4, 592, 98], ['ort-baron', 334, 474, 226]] }
    ],
    flach: [
      { haus: [654, -4, 160], weg: [[90, 105], [90, 290], [265, 290], [265, 105], [465, 105], [465, 324], [1000, 324]], st: [[90, 105], [90, 290], [265, 290], [265, 105], [465, 105]], aus: 290, label: [500, 352], abs: [[508, 40, 200, 220, [[[608, 324], [608, 262]]]]] },
      { haus: [268, 8, 172], weg: [[0, 290], [100, 290], [235, 155], [370, 290], [505, 155], [640, 290], [1000, 290]], st: [[100, 290], [235, 155], [370, 290], [505, 155], [640, 290]], aus: 290, label: [14, 12], abs: [[606, 0, 212, 210, [[[728, 290], [728, 216]]]]] },
      { haus: [20, 18, 226], weg: [[0, 290], [250, 290], [405, 135], [555, 135], [710, 290], [1000, 290]], st: [[100, 290], [250, 290], [405, 135], [555, 135], [710, 290]], aus: 290, label: [352, 322], abs: [[630, -6, 178, 208, [[[719, 240], [719, 206]]]]] },
      { haus: [262, 0, 260], weg: [[0, 290], [120, 290], [185, 240], [300, 240], [350, 290], [440, 290], [490, 240], [600, 240], [645, 290], [1000, 290]], st: [[95, 290], [245, 240], [395, 290], [545, 240], [690, 290]], aus: 290, label: [14, 12], abs: [[628, -8, 180, 192, [[[776, 290], [776, 190]]]]] },
      { haus: [14, 0, 170], weg: [[0, 290], [90, 290], [235, 215], [380, 140], [490, 290], [630, 215], [760, 290], [1000, 290]], st: [[90, 290], [235, 215], [380, 140], [490, 290], [630, 215]], aus: 290, label: [574, 338], abs: [[654, -14, 170, 184, [[[760, 290], [760, 174]]]]] },
      { haus: [300, 2, 410], weg: [[0, 290], [1000, 290]], st: [[90, 290], [229, 290], [408, 290], [566, 290], [712, 290]], aus: 290, label: [14, 12], abs: [] },
      { haus: [838, 8, 160], weg: [[0, 290], [1000, 290]], st: [[100, 290], [648, 290]], aus: 290, label: [14, 12], abs: [[262, -14, 262, 238, []]],
        extra: [['ort-rathaus', 628, 26, 190], ['ort-stand-rot', 200, 308, 112], ['ort-brunnen', 334, 236, 130], ['ort-stand-gruen', 462, 314, 96], ['ort-baron', 728, 240, 206]] }
    ]
  };
  const ANKUNFT_K1 = ['', 'Hier gehen alle Wege schräg.', 'Hier gehen die Wege gerade und schräg.',
    'Hier geht man immer nur einen Schritt.', 'Hier wird im L gesprungen!', 'Hier geht es nur nach vorn.', 'Jetzt kommen alle Figuren zusammen.'];

  // Lehrkraft 22.12.: Kapitel 2 bekommt eine Karte im selben Aufbau. Darum baut karte(cfg) eine Karte für ein beliebiges
  // Kapitel; die Daten (Länder, Texte, Sprecher) kommen aus cfg. Das Katzendorf verhält sich genau wie vorher.
  let aktiv = null; // die Karte, die gerade zu sehen ist (für das Anpassen der Größe)
  function karte(cfg) {
  const { ci, LAENDER, ANKUNFT } = cfg, NL = LAENDER.length, api = {};
  // Format der Karte (siehe FORMATE): px/py rechnen Landkoordinaten in die Welt um; ex, ey = Rand links und oben, wenn mehr Platz ist, als das Land braucht
  let format = 'quer', LW = 1000, HH = 756, OBEN = 64, GR = cfg.geo ? FORMATE.quer.gr : 68, ex = 0, ey = 0;
  const UFER = 50; // so viel vom Bach ist an den Rändern zu sehen
  const hoch = () => format === 'hoch', px = (x, l) => (hoch() ? x + ex : x + l * LW + ex + (format === 'lang' && LG.spreizen ? (x - LG.LW / 2) * LG.spreizen * ex / LG.rand : 0)), py = (y, l) => y - OBEN + ey + (hoch() ? l * HH : 0) + (format === 'lang' && LG.streck ? (y - LG.HH / 2) * 2 * ey / LG.HH * LG.streck : 0); // streck: Reihen rücken auf hohen Fenstern auseinander
  const P = (l, pts) => pts.map(([x, y]) => [format === 'flach' && (x === 0 || x === 1000) ? (l + x / 1000) * LW : px(x, l), hoch() && (y === 0 || y === 720) ? (l + y / 720) * HH : py(y, l)]); // Wege am Rand reichen immer bis zur Brücke
  if (cfg.geo) cfg.geo.quer = LAENDER.map(L => ({ weg: L.weg, st: L.teile.map(T => T.steine[0]), aus: L.aus, label: L.label, abs: L.abs.map(A => [...A.box, A.wege]) }));
  function setzeFormat(f, breite, hoehe) {
    const F = FORMATE[f]; format = f; HH = Math.max(F.HH, hoehe || 0); ey = (HH - F.HH) / 2; OBEN = F.oben; GR = F.gr;
    LW = Math.max(F.LW, breite || 0); ex = (LW - (f === 'hoch' ? 600 : 1000)) / 2;
    cfg.geo[f].forEach((g, l) => { const L = LAENDER[l];
      L.weg = g.weg; L.aus = g.aus; L.label = g.label; L.haus = g.haus; L.extra = g.extra;
      L.teile.forEach((T, k) => { T.steine = [g.st[k]]; T.nb = (g.nb || {})[k]; }); L.abs.forEach((A, k) => { A.box = g.abs[k].slice(0, 4); A.wege = g.abs[k][4]; }); });
  }
  // Hafenkarte hochkant (Johannes 27.12.): cfg.lang = eigene Anordnung für Handy und Tablet hochkant, damit niemand mehr seitlich wischen muss
  // Breit (Mike 27.12.): cfg.breit = dieselbe Technik für Laptop und Tablet quer; LG ist die Anordnung, die gerade gilt
  let LG = cfg.lang;
  const lang = () => format === 'lang', breitwand = () => lang() && LG === cfg.breit, schildX = () => (!lang() ? cfg.schildX : breitwand() && LG.scheiben ? bildX() + (LG.schildX + LG.rand) * bildB() / LG.breit : LG.schildR ? LW - LG.schildR : LG.links ? LG.schildX : LG.schildX + ex); // schildR: Abstand vom rechten Rand
  const bildB = () => Math.max(LG.breit, LW), bildX = () => (LW > LG.breit ? 0 : ex - LG.rand); // Bande und Mauer reichen immer bis an den Fensterrand
  function setzeLang(an, breite, hoehe) {
    LG = an || cfg.lang; const A = LG, L = LAENDER[0]; if (!cfg.quer) cfg.quer = { weg: L.weg, aus: L.aus, label: L.label, teile: L.teile.map(T => [T.steine[0], T.pfosten]), abs: L.abs.map(a => ({ box: a.box, anleger: a.anleger, pfad: a.pfad, kaiY: a.kaiY, wege: a.wege })) };
    const G = an ? A : cfg.quer; format = an ? 'lang' : 'quer'; HH = an ? Math.max(A.HH, Math.min(A.HH + 2 * (A.randY || 0), hoehe || 0)) : FORMATE.quer.HH; ey = an ? (HH - A.HH) / 2 : 0; OBEN = an ? 0 : FORMATE.quer.oben; GR = an ? Math.round(A.gr * (1 + Math.min(A.wachs || 0, ey / A.HH))) : 68; LW = an ? Math.max(A.LW, Math.min(A.breit * (A.scheiben ? 1.2 : 1), breite)) : 1000; ex = an ? Math.min(A.scheiben ? 1e4 : A.rand, (LW - A.LW) / 2) : 0;
    Object.assign(L, { weg: G.weg, aus: G.aus, label: G.label }); L.teile.forEach((T, k) => { T.steine = [G.teile[k][0]]; T.pfosten = G.teile[k][1]; T.nb = G.teile[k][2]; }); L.abs.forEach((a, k) => Object.assign(a, { anleger: undefined, pfad: undefined, kaiY: undefined }, G.abs[k]));
  }
  // Breite Arena und breiter Schlosshof (Mike 27.12.): ringsum läuft eine Bande oder Mauer, darum bleibt oben und unten das Bild, wie es ist, und das Tor sitzt in der Mitte.
  // LG.scheiben = [bis, ab]: oberhalb und unterhalb des Tors wird je ein schmaler Streifen gedehnt, bis die Höhe stimmt. In der Arena liegt darauf der Schachrasen
  function scheiben() {
    const A = LG, [a, b] = A.scheiben, B = A.breit, x = bildX(), teil = (von, bis, y, h) => `<svg x="${x}" y="${y}" width="${bildB()}" height="${h}" viewBox="0 ${von} ${B} ${bis - von}" preserveAspectRatio="none"><use href="#kd-breit"/></svg>`;
    const [rx, rb] = A.rasen || [], g = rb + ey * .9;
    return `<defs><image id="kd-breit" href="${`bilder/${A.bild}.webp?v=1`}" x="0" y="0" width="${B}" height="${A.HH}" preserveAspectRatio="none"/></defs>`
      + teil(0, A.HH, 0, HH) + (ey > 0 ? teil(a - 1, a + 1, a - 1, ey + 2) + teil(b - 1, b + 1, b + ey - 1, ey + 2) : '') + teil(0, a, 0, a) + teil(a, b, a + ey, b - a) + teil(b, A.HH, b + 2 * ey, A.HH - b)
      + (A.rasen ? `<image href="bilder/arena-rasen.webp?v=1" x="${px(rx, 0) - g / 2}" y="${HH / 2 - g * .468 + 4}" width="${g}"/>` : '');
  }
  // Zuschauer Nummer i auf der Bank der hohen Arena: Die Plätze folgen dem Bogen, von der Mitte aus gleichmäßig verteilt (Johannes 27.12.)
  function bankplatz(i) {
    if (breitwand()) return [LW / 2 + (i - 4.5) * LG.bank[1] - 26, LG.bank[0]]; // gerade Bank
    const A = cfg.lang, ab = Math.max(0, (A.LW + 60 - LW) / 2), l = A.bank.map(([x, y]) => [x < A.breit / 2 ? x - ab : x + LW - A.breit + ab, y, x < A.breit / 2]).filter(([x, , links]) => (links ? x < LW / 2 : x > LW / 2)), d = l.slice(1).map((p, k) => Math.hypot(p[0] - l[k][0], p[1] - l[k][1]));
    let s = d.reduce((a, b) => a + b, 0) / 2 + (i - 4.5) * 60, k = 0; while (k < d.length - 1 && s > d[k]) s -= d[k++];
    const t = s / d[k]; return [l[k][0] + (l[k + 1][0] - l[k][0]) * t - 26, l[k][1] + (l[k + 1][1] - l[k][1]) * t - 42];
  }
  const ch = () => CA.KAPITEL[ci];
  const idx = id => ch().stationen.findIndex(s => s.id === String(id).replace('demo:', ''));
  const stat = id => ch().stationen[idx(id)];
  const sterne = id => CA.starsOf(id);
  const offen = id => CA.kapitelOffen(ci) && I.unlocked(ch(), idx(id));
  const frei = id => I.freiwillig(ch(), idx(id));
  const landVon = id0 => { const id = ohneDemo(id0), g = (stat(id) || {}).gruppe; const l = LAENDER.findIndex(L => L.gruppen.includes(g)); return l < 0 ? 0 : l; };
  // Ein Stein kann mehrere Stufen haben (T.stufen, Lehrkraft 23.12.: Hafenkarte mit 14 Steinen). T.id ist die Stufe, die gerade dran ist.
  function stufenStellen() { LAENDER.forEach(L => L.teile.forEach(T => { if (T.stufen) T.id = T.stufen.find(id => !sterne(id)) || T.stufen[0]; })); }
  // Vorführ-Steine (T.demo): data-kd="demo:<Station>"; gesehen = ohne Sterne erledigt
  const DEMO = 'demo:', ohneDemo = id => String(id).replace(DEMO, ''), istDemo = id => String(id).startsWith(DEMO);
  const demoStein = id => LAENDER.flatMap(L => L.teile).find(t => t.demo && t.id === ohneDemo(id));
  const demoDran = id => !!demoStein(id) && I.demoOffen(stat(id)); // die Vorführung davor fehlt noch
  const ids = l => [...LAENDER[l].teile.filter(t => !t.demo).flatMap(t => t.stufen || [t.id]), ...LAENDER[l].abs.flatMap(a => (a.wahl ? a.wahl.flatMap(w => w.ids) : [a.id]))].sort((a, b) => idx(a) - idx(b));
  const landOffen = l => offen(ids(l)[0]);
  const ziel = l => ids(l).find(id => offen(id) && !sterne(id) && !frei(id)) || null; // nächste Pflichtstation im Land
  const brueckeOffen = l => (l < NL - 1 ? landOffen(l + 1) : CA.kapitelGeschafft(ch()));
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const STERN = n => '★'.repeat(n);
  // Gemalter Stationsstein (js/stationsbilder.js, 25.12.): Maße in Kartenpunkten; null = runder Stein wie bisher
  const NEU = l => { const S = window.STATIONSBILDER; return !!(S && S.an && cfg.geo && S.laender.includes(LAENDER[l].name)); };
  const ort = (T, l) => { const O = T.ortBild || (NEU(l) && window.STATIONSBILDER.bilder[(T.demo ? DEMO : '') + T.id]); const br = O && (lang() && T.symbol === 'pruef' && LG.podest || lang() && LG.boot || O.breite); return O ? { bild: O.bild, b: br * GR, h: br * O.seite * GR, stand: O.stand, y: O.y } : null; };

  let land = 0, ansicht = 'dorf', mira = '', wackel = null, groesse = null;

  // ---------- Zeichnung der Welt (SVG für Boden und Wege, Knöpfe für alles Antippbare) ----------
  const linie = pts => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
  function sprungWeg(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]}`;
    for (let k = 1; k < pts.length - 2; k++) {
      const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
      d += ` Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 60} ${x2} ${y2}`;
    }
    const z = pts[pts.length - 1]; return d + ` L${z[0]} ${z[1]}`;
  }
  // Bach zwischen zwei Ländern: geschwungenes Ufer, Wasser mit Wellen
  function bach(x, H) {
    const ufer = (b, w) => { let l = `M${x - b} -10`, r = ''; for (let y = 0; y < H + 60; y += 120) { l += ` Q${x - b - w} ${y + 30} ${x - b} ${y + 60} Q${x - b + w} ${y + 90} ${x - b} ${y + 120}`; }
      const e = Math.ceil((H + 60) / 120) * 120; r = ` L${x + b} ${e}`; for (let y = e; y > 0; y -= 120) r += ` Q${x + b + w} ${y - 30} ${x + b} ${y - 60} Q${x + b - w} ${y - 90} ${x + b} ${y - 120}`; return l + r + ' Z'; };
    let s = `<path d="${ufer(46, 9)}" fill="#8FA04A"/><path d="${ufer(40, 9)}" fill="#6B4A2C"/><path d="${ufer(35, 9)}" fill="url(#kd-wasser)"/>`;
    for (let y = 26, k = 0; y < H; y += 46, k++) s += `<path d="M${x - 20 + (k % 3) * 9} ${y} q7 -5 14 0 t14 0" fill="none" stroke="#E6F5EF" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    return s;
  }
  // Was in einem Land schon belegt ist, als Rechtecke [x, y, b, h] in Weltkoordinaten: Steine mit Sternen, Namen, Abstecher, Gebäude, Schild
  function belegt(l, ohne) {
    const L = LAENDER[l], R = [];
    L.teile.forEach((T, k) => { const O = ort(T, l), gk = T.symbol === 'pruef' ? GR * 1.41 : GR, [x, y] = T.steine[0], g = O ? O.b : T.symbol === 'pruef' ? GR * 1.41 : HECKE[T.symbol] ? GR * 1.5 : GR, X = px(x, l), Y = py(y, l), t = T.demo ? stat(T.id).demoTitel : stat(T.id).titel, zwei = t.length > 17 || !!T.nb, nb = Math.min(T.nb || NB(), t.length * (hoch() ? 12 : 10));
      if (O || !(ohne && ohne[0] === x && ohne[1] === y)) R.push(O ? [X - g / 2, Y + gk / 2 - O.h, g, O.h + 12] : [X - g / 2, Y - GR / 2, g, GR + 12]);
      R.push([X - nb / 2, Y + GR / 2 + 12, nb, (zwei ? 50 : 28) + (HECKE[T.symbol] && !O ? 14 : 0)]); if (!T.demo && !(ohne && !sterne(T.id))) R.push([X - 42, Y + (O ? gk / 2 - O.h : -GR / 2) - 28, 84, 26]); });
    L.abs.forEach(A => R.push([px(A.box[0], l), py(A.box[1], l), A.box[2], A.box[3]]));
    (L.extra || []).forEach(([, x, y, b]) => R.push([px(x, l), py(y, l), b, b * .95]));
    if (L.haus) R.push([px(L.haus[0], l), py(L.haus[1], l), L.haus[2], L.haus[2] * .9]);
    if (!hoch()) R.push([px(L.label[0], l), py(L.label[1], l) - 10, 210, 70], [(l + 1) * LW - 170, py(L.aus, l) - 40, 170, 105]);
    return R;
  }
  // ---------- Stadttor statt Brücke (25.12., alle Übergänge in Kapitel 1 bis zum Dorfplatz; zum Mäusehafen führt weiter die Zugbrücke. window.UEBERGANG.art = 'zug' zeigt überall Zugbrücken) ----------
  // Ein Tor je Übergang: cfg.wappen[Land] = Figur auf dem Wappen (Vorschau auf das nächste Land). Der Stand kommt nur aus den Sternen, nichts wird extra gespeichert.
  const TOR = { b: 201, h: 223, schwelle: 171 }, TORS = { b: 260, h: 269, x: 235, y: 196 }; // TOR: von vorn (hochkant), schwelle = Unterkante der Torflügel im Bild; TORS: schräg (quer), linke obere Ecke so weit links vom Landrand und über dem Weg des nächsten Landes
  const torArt = () => (window.UEBERGANG || {}).art || 'felder', torLand = i => torArt() !== 'zug' && !!(cfg.wappen || [])[i], torHier = i => !!cfg.geo && format !== 'quer' && torLand(i); // torLand gilt für die Texte, torHier auch fürs Bild (jsdom zeichnet „quer“, dort ohne Tor)
  const torMitte = i => (hoch() ? [px(LAENDER[i].aus, i), (i + 1) * HH + 4] : [(i + 1) * LW - TORS.x + 108, py(LAENDER[i].aus, i) + 28]); // Mitte und Schwelle in der Welt
  const torEcke = i => (hoch() ? [torMitte(i)[0] - TOR.b / 2, torMitte(i)[1] - TOR.schwelle] : [(i + 1) * LW - TORS.x, py(LAENDER[i].aus, i) - TORS.y]);
  // Tor offen: wie die Brücke. Nur im Testmodus (alles frei) zeigt es trotzdem den echten Stand, solange in keinem späteren Land schon gespielt wurde
  const torOffen = i => brueckeOffen(i) && (pflichtIds(i).every(id => sterne(id)) || LAENDER.some((L, k) => k > i && ids(k).some(id => sterne(id))));
  // Jedes Tor passt zum Land dahinter (Johannes 25.12.): Dach, Stein, Dachschmuck und Pflanzen stehen in den Bildern (tools/stationsbilder.py), hier nur die Farben der Mauer: [oben, vorn, Lichtkante]
  const MAUER = { laeufer: [['#E6C096', '#DDB488', '#ECCAA2', '#E1B98D', '#D8AD80'], ['#CB9C6C', '#C09060', '#D3A676'], '#FAE3C2'], dame: [['#F3E8DA', '#EADCCB', '#F7EEE2', '#EFE2D2', '#E6D6C4'], ['#D8C4B0', '#CDB7A2', '#E0CFBD'], '#FFFBF4'],
    koenig: [['#D5D4E6', '#C9C8DD', '#DEDDEC', '#CFCEE2', '#C2C1D8'], ['#AEACC8', '#A2A0BE', '#B8B6D0'], '#F3F3FB'], springer: [['#CBA277', '#C0956A', '#D3AC82', '#C69C70', '#B98D61'], ['#A87B50', '#9B6F46', '#B2865A'], '#EACBA2'],
    bauer: [['#EBB48A', '#E2A87D', '#F0BE98', '#E6AE84', '#DCA074'], ['#CE8C62', '#C38056', '#D6976E'], '#FBDCC0'], dorfplatz: [['#E6E0D2', '#DCD6C7', '#ECE7DB', '#E1DBCD', '#D5CFBF'], ['#C3BCAB', '#B8B09F', '#CCC5B5'], '#FBF8F0'] };
  const pflichtIds = l => ids(l).filter(id => !frei(id)), torStand = i => { const F = pflichtIds(i); return [torOffen(i) ? F.length : F.filter(id => sterne(id)).length, F.length]; };
  const busch = (n, x, y, g, sp) => `<ellipse cx="${x}" cy="${y + g * .4}" rx="${g * .52}" ry="${g * .16}" fill="url(#kd-fuss)"/><image href="bilder/busch-${n}.webp?v=1" x="${x - g / 2}" y="${y - g / 2}" width="${g}" height="${g}"${sp ? ` transform="translate(${2 * x} 0) scale(-1 1)"` : ''}/>`;
  // Verlauf der Mauer; genau darunter wechselt der Boden (das nächste Land ragt gespiegelt herüber, damit es keine Kante gibt)
  const grenze = (i, x) => { const [mx, my] = torMitte(i); return my - 26 + 7 * Math.sin((x - mx) / 58) * Math.min(1, Math.max(0, Math.abs(x - mx) - 60) / 60); };
  // Quer: die gemalten Mauerstücke am schrägen Torhaus laufen links nach oben und rechts nach unten weiter
  function mauerlauf(i) {
    const [x, y] = torEcke(i), A = [x + 6, y + 149], B = [x + 254, y + 236], oben = [A, [A[0] + 18, A[1] + 6]], unten = [[B[0] - 18, B[1] - 6], B];
    [[-13, -5], [-22, -24], [-14, -56], [14, -92], [42, -132]].forEach(([p, q]) => oben.unshift([A[0] + p, A[1] + q])); for (let k = 0, h = A[1] - 176; h > -90; h -= 46, k++) oben.unshift([A[0] + (k % 2 ? 44 : 62), h]);
    [[12, 6], [20, 27], [12, 60], [-6, 94], [-14, 132]].forEach(([p, q]) => unten.push([B[0] + p, B[1] + q])); for (let k = 0, h = B[1] + 176; h < HH + 60; h += 46, k++) unten.push([B[0] + (k % 2 ? -12 : 4), h]);
    return { oben, unten };
  }
  function landsaum(i) {
    const H0 = hoch(), G = H0 ? (i + 1) * HH : (i + 1) * LW; let d;
    if (H0) { d = `M0 ${G}`; for (let t = 0; t <= LW + 12; t += 12) d += ` L${t} ${grenze(i, t) + 14}`; d += ` L${LW + 12} ${G} Z`; }
    else { const { oben, unten } = mauerlauf(i), K = [...glatt(oben), ...glatt(unten)].map(([x, y]) => [x, y + 10]); d = `M${G} -200 L` + K.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + ` L${G} ${HH + 200} Z`; }
    const bild = l => `<image href="bilder/${LAENDER[l].bild}-relief-${format}.webp?v=9" x="${H0 ? 0 : l * LW}" y="${H0 ? l * HH : 0}" width="${LW}" height="${HH}" preserveAspectRatio="none" transform="${H0 ? `translate(0 ${2 * G}) scale(1 -1)` : `translate(${2 * G} 0) scale(-1 1)`}"/>`;
    return `<clipPath id="kd-saum${i}"><path d="${d}"/></clipPath><g clip-path="url(#kd-saum${i})">${bild(i)}${bild(i + 1)}</g>`; // links der Kante liegt das nächste Land, rechts davon dieses
  }
  function glatt(pts) { // weiche Kurve durch die Punkte
    const K = [];
    for (let k = 0; k < pts.length - 1; k++) { const p = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]];
      for (let t = 0; t < 1; t += 0.04) K.push([0, 1].map(c => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t * t * t))); }
    K.push(pts[pts.length - 1]); return K;
  }
  // Eine durchgehende Mauer entlang der Punkte: jeder Block hat Deckstein und Vorderseite, gezeichnet von hinten nach vorn (keine Bildstücke, darum keine Nähte)
  function steinmauer(pts, breit, hoehe, saat, stein = 19, farben) {
    let z = saat; const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647, K = glatt(pts);
    const S = [0]; K.slice(1).forEach((q, k) => S.push(S[k] + Math.hypot(q[0] - K[k][0], q[1] - K[k][1]))); const len = S[S.length - 1];
    const bei = d => { let k = 1; while (k < S.length - 1 && S[k] < d) k++; const f = (d - S[k - 1]) / (S[k] - S[k - 1] || 1), [x1, y1] = K[k - 1], [x2, y2] = K[k], n = Math.hypot(x2 - x1, y2 - y1) || 1; return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, -(y2 - y1) / n, (x2 - x1) / n]; };
    const [F, V, LICHT] = farben, B = [], f = q => q.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L'), h2 = hoehe / 2;
    for (let d = 0; d < len - 6;) {
      let e = d + stein * (1 + zufall() * 0.65); if (len - e < stein * 0.65) e = len; const p = bei(d), m = bei((d + e) / 2), q = bei(e), w = breit / 2, rand = (r, v) => [r[0] + r[2] * w * v, r[1] + r[3] * w * v];
      const oben = [rand(p, -1), rand(m, -1), rand(q, -1), rand(q, 1), rand(m, 1), rand(p, 1)], unten = oben.map(([x, y]) => [x, y + hoehe]), front = [rand(p, 1), rand(m, 1), rand(q, 1)].map(r => r[1]).reduce((s2, y) => s2 + y, 0) >= [rand(p, -1), rand(m, -1), rand(q, -1)].map(r => r[1]).reduce((s2, y) => s2 + y, 0) ? 1 : -1;
      const kante = [rand(p, front), rand(m, front), rand(q, front)], c = F[Math.floor(zufall() * F.length)], v = V[Math.floor(zufall() * V.length)], v2 = V[Math.floor(zufall() * V.length)], tief = g => kante.map(([x, y]) => [x, y + g]), [ml, mr] = [kante[1], [kante[1][0], kante[1][1]]];
      const schmal = Math.abs(kante[2][0] - kante[0][0]) < 9;
      B.push([m[1], `<path d="M${f(oben)}Z M${f(unten)}Z M${f([oben[0], unten[0], unten[2], oben[2]])}Z M${f([oben[3], unten[3], unten[5], oben[5]])}Z M${f([oben[2], unten[2], unten[3], oben[3]])}Z M${f([oben[0], unten[0], unten[5], oben[5]])}Z" fill="${v}" stroke="#4A2A14" stroke-width="2.2" stroke-linejoin="round"/><path d="M${f([...kante, ...tief(h2).reverse()])}Z" fill="${v2}"/><path d="M${f(tief(h2))}${schmal ? '' : ` M${ml[0].toFixed(1)} ${(ml[1] + h2).toFixed(1)}V${(mr[1] + hoehe).toFixed(1)}`}" fill="none" stroke="#6B4022" stroke-width="1.3"/><path d="M${f(oben)}Z" fill="${c}" stroke="#4A2A14" stroke-width="1.9" stroke-linejoin="round"/><path d="M${f([oben[0], oben[1], oben[2]].map(([x, y], k) => { const r = [p, m, q][k]; return [x + r[2] * 3.4, y + r[3] * 3.4]; }))}" fill="none" stroke="${LICHT}" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>`]);
      d = e;
    }
    const schatten = K.map(([x, y]) => [x + 5, y + hoehe + 3]);
    return [`<path d="M${f(schatten)}" fill="none" stroke="#321C0A" stroke-width="${breit + 8}" stroke-linecap="round" opacity=".16"/>`, B];
  }
  function mauer(i) {
    const [mx, my] = torMitte(i), D = []; let s = '';
    const setze = (pts, breit, hoehe, saat) => { const [sch, B] = steinmauer(pts, breit, hoehe, saat, undefined, MAUER[(cfg.wappen || [])[i]] || MAUER.laeufer); s += sch; D.push(...B); };
    if (hoch()) { // hochkant läuft die Mauer links und rechts vom Torhaus weg
      for (const v of [-1, 1]) { const q = []; for (let a = 58; a < (v < 0 ? mx : LW - mx) + 90; a += 40) q.push([mx + v * a, grenze(i, mx + v * a)]); setze(v < 0 ? q.reverse() : q, 14, 26, v < 0 ? 11 : 29, 17); }
      for (const [d, n, g, u, sp] of [[-112, 2, 40, 12], [-236, 1, 38, 10], [-264, 2, 28, 17, 1], [118, 2, 34, 13, 1], [214, 2, 30, 12], [240, 1, 42, 9, 1]]) D.push([my + 40, busch(n, mx + d, my - 8 + u, g, sp)]);
    } else { // quer: vom schrägen Torhaus nach oben und nach unten weiter
      const { oben, unten } = mauerlauf(i); setze(oben, 18, 27, 7, 14); setze(unten, 18, 27, 19, 14);
      const [ox, oy] = oben[oben.length - 6], [ux, uy] = unten[Math.min(4, unten.length - 1)]; D.push([oy + 40, busch(1, ox + 34, oy + 30, 34)], [oy + 52, busch(2, ox + 54, oy + 44, 24, 1)], [uy + 30, busch(2, ux - 24, uy + 34, 28)]);
    }
    return s + D.sort((p, q) => p[0] - q[0]).map(q => q[1]).join('');
  }
  function torBild(i) {
    const [n, von] = torStand(i), auf = torOffen(i), N = LAENDER[i + 1], fig = (cfg.wappen || [])[i], im = (k, n) => `<img class="${k}" src="bilder/tor-${n}-${fig}.webp?v=1" alt="" draggable="false">`, zier = im('schmuck' + (fig === 'dorfplatz' ? ' seite' : ''), 'schmuck') + im('pf p1', 'pflanze') + im('pf p2', 'pflanze'), w = `<img class="wappen" src="bilder/wappen-${(cfg.wappen || [])[i]}.webp?v=2" alt="" draggable="false">`;
    const plaetze = Array.from({ length: von }, (_, k) => `<i class="${k < n ? 'da' : ''} ${k % 2 ? 'dunkel' : 'hell'}"></i>`).join('');
    const fluegel = ['links', 'rechts'].map(n => `<i class="fluegel ${n}"><img src="bilder/tor-${n}.webp?v=1" alt="" draggable="false">${w}</i>`).join('');
    if (!hoch()) return `<i class="kd-tor-bild felder schraeg${auf ? ' offen' : ''}" aria-hidden="true">${im('rahmen', 'schraeg')}<i class="tuer">${fluegel}</i><i class="plaetze">${plaetze}</i><img class="b1" src="bilder/busch-2.webp?v=1" alt="" draggable="false"><img class="b2" src="bilder/busch-1.webp?v=1" alt="" draggable="false">${zier}</i>`;
    return `<i class="kd-tor-bild felder${auf ? ' offen' : ''}" aria-hidden="true"><i class="blick" style="--land:${N.tint}"><svg viewBox="0 0 70 90" preserveAspectRatio="none"><path d="M0 34Q20 24 38 32T70 29V90H0z" fill="${N.nah || '#A9B45C'}"/><path d="M29 34h12l22 56H7z" fill="#DDB982" stroke="#6B4A2C" stroke-width="3"/></svg></i>${fluegel}${im('rahmen', 'rahmen')}<i class="plaetze">${plaetze}</i>${zier}</i>`;
  }
  // Leise Klänge ohne Dateien; aus, solange window.UEBERGANG.ton nicht gesetzt ist
  let ac = null;
  function klang(was) {
    if (ci === 0 && window.K1Klang) {
      if (was === 'auf') window.K1Klang.spiel(6);
      return;
    }
    if (!(window.UEBERGANG || {}).ton) return;
    try {
      ac = window.TON.kontext(); if (ac.state === 'suspended') ac.resume();
      const t = (f, d, art, laut, w = 0, f2) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + w; o.type = art; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.linearRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(laut, z); g.gain.exponentialRampToValueAtTime(0.0001, z + d); o.connect(g); g.connect(ac.destination); o.start(z); o.stop(z + d + 0.02); };
      if (was === 'klack') { t(210, 0.07, 'triangle', 0.12); t(130, 0.1, 'sine', 0.12, 0.02); } else { t(62, 0.75, 'triangle', 0.09, 0, 48); t(523, 0.22, 'sine', 0.04, 0.7); t(784, 0.4, 'sine', 0.04, 0.84); }
    } catch (e) { /* dann ohne Ton */ }
  }
  // Nach einer erstmals geschafften Pflichtstation (Entscheidung 25.12., Variante C): Die Platte rastet direkt am Tor ein. Nur beim allerersten
  // Pflichtstein von Kapitel 1 fliegt sie vom Stein herüber, damit das Kind den Zusammenhang sieht. Nach der letzten geht das Tor auf.
  // Sofort nach dem Zeichnen aufrufen: stellt den Stand davor her. platte(ms) und auf() spielen die beiden Schritte, fertig() springt ans Ende.
  function torSchritt(id, flug) {
    const l = landVon(id), stein = steinEl(id), T = document.querySelector(`#app .kd-tor[data-kdb="${l}"] .kd-tor-bild`); if (!torHier(l) || land !== l || frei(id) || !stein || !T || !T.animate) return null;
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null; } catch (e) { return null; }
    const da = [...T.querySelectorAll('.plaetze i.da')], p = da[da.length - 1], oeffnet = T.classList.contains('offen'); if (!p) return null;
    const fliegt = flug != null ? flug : !I.seen('k1-torflug') && ch().stationen.filter((s, k) => !I.freiwillig(ch(), k) && sterne(s.id)).length === 1; if (fliegt && flug == null) I.markSeen('k1-torflug');
    const kopie = p.cloneNode(true); let f = null, drin = false, offen = false; p.classList.remove('da'); T.classList.add('sofort'); T.classList.remove('offen'); void T.offsetWidth; // ohne Bewegung zurück auf „zu“
    const rein = laut => { if (drin) return; drin = true; if (f) f.remove(); p.classList.add('da'); if (laut) { klang('klack'); p.animate([{ transform: 'translateY(-6px) scale(1.16)' }, { transform: 'translateY(-1px)', offset: 0.75 }, { transform: 'translateY(-2px)' }], { duration: 170, easing: 'ease-in' }); } };
    const auf = laut => { if (offen || !oeffnet) return; offen = true; T.classList.remove('sofort'); void T.offsetWidth; T.classList.add('offen'); if (laut) klang('auf'); };
    return { fliegt, oeffnet, auf, fertig: () => { rein(false); auf(false); T.classList.remove('sofort'); },
      platte: ms => {
        if (drin) return; if (!fliegt || !T.isConnected) return rein(true);
        const w = document.querySelector('#app .kd-welt'), g = groesse || 1, W = w.getBoundingClientRect(), a = stein.getBoundingClientRect(), b = p.getBoundingClientRect(), dx = (a.left + a.width / 2 - b.left - b.width / 2) / g, dy = (a.top + a.height / 2 - b.top - b.height / 2) / g;
        f = document.createElement('i'); f.className = 'kd-tor-flug felder' + (hoch() ? '' : ' schraeg'); f.style.cssText = `left:${(b.left - W.left) / g}px;top:${(b.top - W.top) / g}px`; f.appendChild(kopie); w.appendChild(f);
        f.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0 }, { transform: `translate(${dx}px, ${dy - 34}px) scale(1.7)`, opacity: 1, offset: 0.2, easing: 'ease-in-out' }, { transform: 'none', opacity: 1 }], { duration: ms, fill: 'both' }).onfinish = () => rein(true);
      } };
  }
  function boden() {
    const H = HH, W = hoch() ? LW : LW * NL + 200, HG = hoch() ? HH * NL + 200 : HH;
    let s = `<svg class="kd-boden" width="${W}" height="${HG}" viewBox="0 0 ${W} ${HG}" aria-hidden="true"><defs>
      <pattern id="kd-gitter" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#DCC7A4" stroke-width="1.5"/></pattern>
      <pattern id="kd-schraeg" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 60L60 0M-15 15L15 -15M45 75L75 45" fill="none" stroke="#D3CBA6" stroke-width="1.5"/></pattern>
      <pattern id="kd-stern" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 0V60M0 30H60M0 0L60 60M60 0L0 60" fill="none" stroke="#E2C7D4" stroke-width="1.2"/></pattern>
      <pattern id="kd-punkte" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="3" fill="#C9C5E0"/></pattern>
      <pattern id="kd-streifen" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M15 0V60M45 0V60" fill="none" stroke="#E2D49E" stroke-width="2"/></pattern>
      <pattern id="kd-pflaster" width="34" height="26" patternUnits="userSpaceOnUse"><rect width="34" height="26" fill="#A58A68"/><g fill="#D9C4A0"><rect x="1" y="1" width="15" height="11" rx="4"/><rect x="18" y="1" width="15" height="11" rx="4" fill="#CDB591"/><rect x="-8" y="14" width="15" height="11" rx="4" fill="#D2BB96"/><rect x="9" y="14" width="16" height="11" rx="4" fill="#E2CFAE"/><rect x="27" y="14" width="15" height="11" rx="4" fill="#D2BB96"/></g></pattern>
      <pattern id="kd-erde" width="46" height="34" patternUnits="userSpaceOnUse"><rect width="46" height="34" fill="#DDB982"/><g fill="#C69C62"><ellipse cx="9" cy="8" rx="4" ry="2.4"/><ellipse cx="33" cy="5" rx="2.6" ry="1.8"/><ellipse cx="22" cy="19" rx="3.4" ry="2.2"/><ellipse cx="40" cy="25" rx="4" ry="2.4"/><ellipse cx="6" cy="28" rx="2.8" ry="1.8"/></g><g fill="#EFD3A3"><ellipse cx="18" cy="6" rx="3" ry="1.7"/><ellipse cx="35" cy="15" rx="3.6" ry="2"/><ellipse cx="14" cy="26" rx="3" ry="1.7"/></g></pattern>
      <pattern id="kd-marmor" width="42" height="30" patternUnits="userSpaceOnUse"><rect width="42" height="30" fill="#B7A37F"/><g fill="#E9DCC3"><path d="M2 2h17l2 11-3 1H2z"/><path d="M23 2h16l1 9-4 3H25z" fill="#DDCDAE"/><path d="M-6 17h16l1 11H-6z" fill="#E1D3B6"/><path d="M13 17h15l2 11H14z" fill="#F1E7D2"/><path d="M32 17h16v11H33z" fill="#E1D3B6"/></g></pattern>
      <radialGradient id="kd-fuss"><stop offset="0" stop-color="#321C0A" stop-opacity=".45"/><stop offset=".6" stop-color="#321C0A" stop-opacity=".22"/><stop offset="1" stop-color="#321C0A" stop-opacity="0"/></radialGradient>
      <pattern id="kd-platten" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#9A93B8"/><rect x="2" y="2" width="36" height="36" rx="7" fill="#DEDAEC"/><path d="M8 9h12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></pattern>
      <linearGradient id="kd-wasser" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3F8E95"/><stop offset=".45" stop-color="#68B7B6"/><stop offset="1" stop-color="#3F8E95"/></linearGradient></defs>`;
    LAENDER.forEach((L, i) => { const VOR = i === 0 && cfg.geo && format !== 'quer' ? UFER : 0; // vor dem ersten Land gibt es keinen Bach: der Boden reicht bis an den Rand
      const X = hoch() ? 0 : i * LW - VOR, Y = hoch() ? i * HH - VOR : 0, LB = hoch() ? LW : LW + VOR, HB = hoch() ? H + VOR : H;
      s += `<rect x="${X}" y="${Y}" width="${LB}" height="${HB}" fill="${L.tint}"/><rect x="${X}" y="${Y}" width="${LB}" height="${HB}" fill="url(#kd-${L.muster})" opacity=".7"/>`;
      // Lehrkraft 23.12.: gemalter Boden (bilder/<bild>.webp, 1000 × 756). Seit 24.12. für hoch und flach mit Relief: Terrassen, die sich um Weg und Steine legen (tools/karten-relief.py; wer Steine verschiebt, muss es neu laufen lassen), sonst Farbe mit Muster
      if (L.bild) s += `<image href="bilder/${L.bild}${format === 'quer' ? '' : '-relief-' + format}.webp?v=7" x="${X}" y="${Y}" width="${LB}" height="${HB}" preserveAspectRatio="none"/>`;
      if (L.haus && format !== 'quer') s += `<image href="bilder/${L.bild}-haus.webp?v=3" x="${px(L.haus[0], i)}" y="${py(L.haus[1], i)}" width="${L.haus[2]}" height="${L.haus[2] * 1.05}" preserveAspectRatio="xMinYMin meet"/>`; });
    // Der Baron sitzt am Ende des Dorfplatzes neben der Brücke und spielt gegen sich selbst, auch nach der Prüfung (Lehrkraft 25.12.). Gebäude ohne Knopf stehen auf dem Weg (Marktplatz, 25.12.): [Bild, x, y, Breite], hinten zuerst; gezeichnet wird nach den Wegen
    const markt = LAENDER.map((L, i) => (L.extra || []).map(([n, x, y, b]) => `<ellipse cx="${px(x, i) + b * .53}" cy="${py(y, i) + b * (n.includes('stand') ? .82 : .92)}" rx="${b * .5}" ry="${b * .13}" fill="url(#kd-fuss)"/><image href="bilder/${n}.webp?v=1" x="${px(x, i)}" y="${py(y, i)}" width="${b}" height="${b}" preserveAspectRatio="xMidYMin meet"/>`).join('')).join('');
    LAENDER.forEach((L, i) => { if (torHier(i)) s += landsaum(i); });
    let baeche = ''; // Kapitel 1: der Bach liegt über den Wegen, damit bei hochgeklappter Brücke kein Weg über das Wasser führt
    if (breitwand() && LG.scheiben) s += scheiben();
    else if (lang() && cfg.lang.halb) { // Arena und Schlosshof: linke und rechte Hälfte desselben Bildes, je nach Breite weit auseinander oder zusammengeschoben, in der Mitte weich überblendet; in der Arena darauf der Rasen
      const A = cfg.lang, ab = Math.max(0, (A.LW + (A.schnitt || 60) - LW) / 2), m = LW / 2, [rx, ry, rb] = A.rasen || [], b = (x, t) => `<image href="bilder/${A.bild}.webp?v=2" x="${x}" y="0" width="${A.breit}" height="${H}" preserveAspectRatio="none"${t}/>`;
      s += `<defs><linearGradient id="kd-naht"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="kd-halb" maskUnits="userSpaceOnUse" x="0" y="0" width="${LW}" height="${H}"><rect x="${m - 40}" y="${A.kante || 0}" width="80.5" height="${H}" fill="url(#kd-naht)"/>${A.kante ? `<rect x="${m - 4}" y="0" width="50" height="${A.kante}" fill="#fff"/>` : ''}<rect x="${m + 40}" y="0" width="${m}" height="${H}" fill="#fff"/></mask></defs>${b(-ab, '')}<g mask="url(#kd-halb)">${b(LW - A.breit + ab, '')}</g>${A.rasen ? `<image href="bilder/arena-rasen.webp?v=1" x="${rx + ex}" y="${py(ry, 0)}" width="${rb}"/>` : ''}`;
    } else if (lang()) s += `<image href="bilder/${LG.bild}.webp?v=4" x="${ex - LG.rand}" y="${ey - (LG.randY || 0)}" width="${LG.breit}" height="${LG.HH + 2 * (LG.randY || 0)}" preserveAspectRatio="none"/>`; // Wasser, Ufer, Stege und Trittsteine in einem Bild (tools/hafen-neu/hoch.py)
    else if (cfg.bucht) s += `<image href="bilder/${cfg.bucht}.webp?v=4" x="0" y="0" width="1080" height="${H}" preserveAspectRatio="none"/>`;
    else if (hoch()) { s += `<rect x="0" y="${NL * HH}" width="${LW}" height="200" fill="#DDEBF2"/>`;
      for (let i = 0; i < NL; i++) baeche += torHier(i) ? mauer(i) : `<g transform="translate(${LW} ${(i + 1) * HH}) rotate(90)">${bach(0, LW)}</g>`; }
    else { s += `<rect x="${NL * LW}" y="0" width="200" height="${H}" fill="#DDEBF2"/>`;
      for (let i = 0; i < NL; i++) baeche += torHier(i) ? mauer(i) : bach(i * LW + LW, H); if (!cfg.geo) { s += baeche; baeche = ''; } }
    LAENDER.forEach((L, i) => {
      if (lang() && L.steg) return;
      if (L.steg) { // Holzsteg (Entwurf: Johannes): Schatten, Pfosten, Rand, Bretter; folgt immer dem Weg
        const A0 = L.abs.filter(A => A.anleger).map(A => linie(P(i, A.anleger))).join(' '); // Anlegestelle: ein Stück Steg zum Schiff
        const e = linie(P(i, L.weg)) + (A0 ? ' ' + A0 : ''), w = (c, b, x) => `<path d="${e}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linejoin="round" ${x || ''}/>`;
        if (L.stegBild) s += `<image href="bilder/${L.stegBild}.webp?v=4" x="0" y="0" width="1080" height="${H}" preserveAspectRatio="none"/>`; // gemalter Steg: das Bild folgt genau diesem Weg, wer den Weg ändert, muss es neu bauen
        else s += `<g transform="translate(5 11)" opacity=".28">${w('#0E3F6B', 50)}</g>` + w('#5A3518', 60, 'stroke-dasharray="11 74" stroke-dashoffset="-30"') + w('#5A3518', 48) + w('#B9834F', 42) + w('#C99663', 42, 'stroke-dasharray="17 19"') + w('#7A4B26', 42, 'stroke-dasharray="2 16"');
        L.abs.forEach(A => { s += `<path d="${A.wege.map(([p, q]) => `M${px(p[0], i)} ${py(p[1], i)} L${px(q[0], i)} ${py(q[1], i)}`).join(' ')}" fill="none" stroke="#FFF4DC" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round"/>`; if (A.pfad) s += `<image href="bilder/${A.pfad[0]}.webp?v=1" x="${px(A.pfad[1], i)}" y="${py(A.pfad[2], i)}" width="${A.pfad[3]}"/>`; }); // pfad: Trittsteine vom Kai zum Seepferdchen-Duell (Johannes 27.12.)
        return;
      }
      const W0 = P(i, L.weg); if (!hoch() && torHier(i)) W0[W0.length - 1] = [torMitte(i)[0] - 14, W0[W0.length - 1][1]]; if (!hoch() && i > 0 && torHier(i - 1)) W0.unshift([i * LW - 122, W0[0][1] + 2]);
      const [a, b] = L.strasse, d = L.sprung ? sprungWeg(W0) : linie(W0);
      if (L.bild) s += `<path d="${d}" transform="translate(0 5)" fill="none" stroke="#4A2A14" stroke-opacity=".28" stroke-width="42" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${L.rand || '#6B4A2C'}" stroke-width="${L.rand ? 44 : 40}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#kd-${L.belag || 'pflaster'})" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>`;
      else s += `<path d="${d}" fill="none" stroke="${a}" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${b}" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (L.schritte && !L.bild) s += `<path d="${d}" fill="none" stroke="${a}" stroke-width="22" stroke-dasharray="3 20"/>`;
      L.abs.forEach(A => { s += `<path d="${A.wege.map(([p, q]) => `M${px(p[0], i)} ${py(p[1], i)} L${px(q[0], i)} ${py(q[1], i)}`).join(' ')}" fill="none" stroke="#9C7A52" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round"/>`; });
    });
    return s + baeche + markt + '</svg>';
  }
  const ICON = {
    lab: '<path d="M3 3H55V41H3ZM15 3V29M15 29H29M29 15V41M41 3V29M41 15H55" fill="none" stroke="#7A4E2A" stroke-width="4" stroke-linejoin="round"/>',
    lab_raute: '<path d="M3 22L22 3L41 22L22 41ZM22 3L55 36M30 11L13 28" fill="none" stroke="#5E5A3A" stroke-width="4" stroke-linejoin="round"/>',
    lab_dunkel: '<rect x="2" y="2" width="54" height="40" rx="4" fill="#3A2A44"/><path d="M8 8H50V36H8ZM20 8V28M34 16V36" fill="none" stroke="#C9B6DA" stroke-width="3.5" stroke-linejoin="round"/>',
    ziel: '<circle cx="29" cy="22" r="19" fill="#FFFDF8" stroke="#C0392B" stroke-width="4"/><circle cx="29" cy="22" r="11" fill="none" stroke="#C0392B" stroke-width="4"/><circle cx="29" cy="22" r="4" fill="#C0392B"/>',
    park: '<rect x="11" y="2" width="36" height="40" rx="7" fill="#2F6FB0" stroke="#4A2A14" stroke-width="3"/><path d="M23 34V10h9a7 7 0 0 1 0 14h-9" fill="none" stroke="#FFFDF8" stroke-width="5" stroke-linejoin="round"/>',
    renn: '<path d="M8 40V4" stroke="#4A2A14" stroke-width="3.5"/><path d="M10 5h40v22H10z" fill="#FFFDF8" stroke="#4A2A14" stroke-width="2.5"/><path d="M10 5h10v5.5H10zM30 5h10v5.5H30zM20 10.5h10V16H20zM40 10.5h10V16H40zM10 16h10v5.5H10zM30 16h10v5.5H30zM20 21.5h10V27H20zM40 21.5h10V27H40z" fill="#2E2A2A"/>',
    kekse: '<path d="M20 4c3 0 4 2 6.7 2.7s5-.2 6.8 2 .8 4.4 2 6.8 3 3.3 2.5 6-2.7 3.5-3 6.2.3 5-2 6.8-4.3.6-6.8 1.9S23 39 20 39s-4-2-6.4-2.7-5 .3-6.9-2-.6-4.3-1.8-6.7S2 24.5 2 21.5s2.2-3.6 2.9-6.2-.2-4.9 1.9-6.6 4.4-.7 6.8-1.9S17 4 20 4z" fill="#F3CF8E" stroke="#4A2A14" stroke-width="2"/><text x="20" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#4A2A14" font-family="system-ui,sans-serif">A</text><path d="M44 18c2 0 2.5 1.3 4.2 1.7s3.1-.1 4.3 1.3.5 2.8 1.3 4.3 1.9 2.1 1.6 3.8-1.7 2.2-1.9 3.9.2 3.2-1.3 4.3-2.7.4-4.3 1.2S46 41 44 41s-2.5-1.3-4-1.7-3.2.2-4.4-1.3-.4-2.7-1.1-4.2S33 31.9 33 30s1.4-2.3 1.8-3.9-.1-3.1 1.2-4.2 2.8-.4 4.3-1.2S42 18 44 18z" fill="#F3CF8E" stroke="#4A2A14" stroke-width="2"/><text x="44" y="35" text-anchor="middle" font-size="12" font-weight="800" fill="#4A2A14" font-family="system-ui,sans-serif">B</text>',
    beben: '<path d="M4 38h50" stroke="#4A2A14" stroke-width="3"/><path d="M8 30l6-6 5 5 6-9 5 7 6-10 5 8 6-6 5 5" fill="none" stroke="#D2453A" stroke-width="3" stroke-linejoin="round"/><path d="M20 6v9M29 4v10M38 6v9" stroke="#4A2A14" stroke-width="2.5" stroke-linecap="round"/>',
    nachbeben: '<path d="M4 38h50" stroke="#4A2A14" stroke-width="3"/><path d="M8 34l4-9 6-5 7 1 5 6 1 7z" fill="#9A958C" stroke="#4A2A14" stroke-width="2"/><rect x="32" y="24" width="20" height="9" rx="4" fill="#A0693A" stroke="#4A2A14" stroke-width="2"/><path d="M14 10l5 4-5 4 5 4" fill="none" stroke="#D2453A" stroke-width="3" stroke-linejoin="round"/>',
    thron: '<path d="M21 4h16v20H21z" fill="#C0392B" stroke="#4A2A14" stroke-width="2"/><path d="M21 4l3-3 2.5 3 2.5-3 2.5 3 2.5-3 3 3" fill="#F2B33D" stroke="#4A2A14" stroke-width="1.5"/><rect x="17" y="23" width="24" height="8" rx="2" fill="#F2B33D" stroke="#4A2A14" stroke-width="2"/><path d="M19 31v9M39 31v9" stroke="#4A2A14" stroke-width="3"/><ellipse cx="8" cy="12" rx="6" ry="4" fill="#fff" stroke="#2F6FB0" stroke-width="1.6"/><ellipse cx="50" cy="20" rx="6" ry="4" fill="#fff" stroke="#2F6FB0" stroke-width="1.6"/>',
    mopp: '<path d="M46 5L28 32" stroke="#4A2A14" stroke-width="7" stroke-linecap="round"/><path d="M46 5L28 32" stroke="#E2A24B" stroke-width="3.5" stroke-linecap="round"/><path d="M19 28l15 8-3 5-15-8z" fill="#2A9D8F" stroke="#4A2A14" stroke-width="2" stroke-linejoin="round"/><path d="M16 33l15 8c0 5-3 7-6 6-1 3-5 3-6 0-3 1-5 0-5-3-4 0-5-3-4-5s3-5 6-6z" fill="#FFFDF6" stroke="#4A2A14" stroke-width="2" stroke-linejoin="round"/>',
    disco: '<path d="M29 2v6" stroke="#4A2A14" stroke-width="2"/><circle cx="29" cy="20" r="12" fill="#B0BEC5" stroke="#4A2A14" stroke-width="2"/><path d="M17 20h24M29 8v24M20 12l18 16M38 12L20 28" stroke="#78909C" stroke-width="1.3"/><circle cx="25" cy="15" r="2.5" fill="#fff"/><path d="M8 40l6-6M50 40l-6-6M29 37v5" stroke="#FF3FA4" stroke-width="2.5" stroke-linecap="round"/>',
    fleiss: '<path d="M10 40h10l-1.5-5h-7zM12 34a3.500 3.500 0 1 1 6 0zM25 40h10l-1.5-5h-7zM27 34a3.500 3.500 0 1 1 6 0zM40 40h10l-1.5-5h-7zM42 34a3.500 3.500 0 1 1 6 0z" fill="#2E2A2A"/><path d="M8 20h42M38 13l12 7-12 7" fill="none" stroke="#C0392B" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/>',
    zaehlen: '<path d="M8 4h42v36H8z" fill="#FFFDF8" stroke="#4A2A14" stroke-width="2.500"/><path d="M8 13h42M8 22h42M8 31h42M18.500 4v36M29 4v36M39.500 4v36" stroke="#C9B48E" stroke-width="1.500"/><circle cx="24" cy="17.500" r="3.200" fill="#2F8F46"/><circle cx="34" cy="17.500" r="3.200" fill="#2F8F46"/><circle cx="24" cy="26.500" r="3.200" fill="#2F8F46"/><circle cx="13" cy="26.500" r="3.200" fill="#2F8F46"/><circle cx="44" cy="8.500" r="3.200" fill="#2F8F46"/>',
    aepfel: '<circle cx="16" cy="26" r="11" fill="#D2453A"/><path d="M16 15 Q18 8 23 6" stroke="#4A2A14" stroke-width="2.5" fill="none"/><circle cx="40" cy="28" r="11" fill="#7DB04F"/><path d="M40 17 Q42 10 47 8" stroke="#4A2A14" stroke-width="2.5" fill="none"/>'
  };
  ICON.krone = '<path d="M8 36h42l5-29-14 12L29 2 17 19 3 7z" fill="#F2B33D" stroke="#4A2A14" stroke-width="3" stroke-linejoin="round"/>';
  // Lehrkraft 24.12.: gemalte Heckenlabyrinthe statt der Strichzeichnung (nur auf Steinen)
  const HECKE = { lab: 'karte-hecke', lab_raute: 'karte-hecke', lab_dunkel: 'karte-hecke-nacht', thron: 'karte-thron', mopp: 'karte-putz', disco: 'karte-disco', ziel: 'karte-ziel', renn: 'karte-renn' };
  ICON.sicher = '<path d="M29 4l15 5v12c0 9-7 15-15 19-8-4-15-10-15-19V9z" fill="#8E6BC0" stroke="#33204F" stroke-width="2.500" stroke-linejoin="round"/><path d="M22 21l5 6 10-11" fill="none" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  ICON.blitz = '<path d="M33 3L16 24h11l-4 17 19-23H30z" fill="#F2B33D" stroke="#7A4A10" stroke-width="2.500" stroke-linejoin="round"/>';
  ICON.wege = '<path d="M29 40V24M29 24L13 10M29 24l16-14M29 24V8" fill="none" stroke="#33204F" stroke-width="5" stroke-linecap="round"/><g fill="#F2B33D" stroke="#33204F" stroke-width="2"><circle cx="12" cy="9" r="5"/><circle cx="29" cy="7" r="5"/><circle cx="46" cy="9" r="5"/></g>';
  ICON.kick = '<circle cx="29" cy="22" r="18" fill="#FFFDF8" stroke="#2E2A2A" stroke-width="2.5"/><path d="M29 14l7.500 5.500-2.900 8.800h-9.200l-2.900-8.800z" fill="#2E2A2A"/><path d="M29 14V5M36.500 19.500l9-2.500M33.600 28.300l5.500 7.500M24.400 28.300l-5.500 7.500M21.500 19.500l-9-2.500" stroke="#2E2A2A" stroke-width="2.500"/>';
  ICON.fangen = '<path d="M8 38Q6 10 29 5q23 5 21 33z" fill="#FFFDF8" stroke="#8A5A2B" stroke-width="3"/><path d="M17 10v28M29 5v33M41 10v28M9 20h40M8 30h42" stroke="#C9A878" stroke-width="1.800"/><text x="29" y="35" text-anchor="middle" font-size="30" fill="#2E2A2A">♞\uFE0E</text>';
  const RAND = { fleiss: '#B9874E', sicher: '#8E6BC0', blitz: '#D9962B', wege: '#8E6BC0', kick: '#58A55C', fangen: '#B9874E', zaehlen: '#9C9468', kekse: '#C58B4A', beben: '#B9874E', nachbeben: '#8C7A64', lab: '#B9874E', lab_raute: '#9C9468', lab_dunkel: '#8A6A9A', ziel: '#9DBB7E', aepfel: '#9DBB7E' };
  function rennbahn(form, w, h, wiese) {
    const asph = '#7C6A5C';
    let aussen, flagge = `translate(${w / 2 - 5} 4)`;
    if (form === 'renn_rechteck') aussen = `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="46" fill="${asph}" stroke="#4A2A14" stroke-width="3"/><rect x="17" y="17" width="${w - 34}" height="${h - 34}" rx="36" fill="none" stroke="#FFFDF8" stroke-width="2.5" stroke-dasharray="10 8"/><rect x="30" y="30" width="${w - 60}" height="${h - 60}" rx="26" fill="${wiese}" stroke="#FFFDF8" stroke-width="3"/>`;
    else if (form === 'renn_raute') {
      const c = w / 2, r = m => `M${c} ${m} L${w - m} ${c} L${c} ${w - m} L${m} ${c} Z`;
      aussen = `<path d="${r(3)}" fill="${asph}" stroke="#4A2A14" stroke-width="3" stroke-linejoin="round"/><path d="${r(20)}" fill="none" stroke="#FFFDF8" stroke-width="2.5" stroke-dasharray="10 8"/><path d="${r(36)}" fill="${wiese}" stroke="#FFFDF8" stroke-width="3"/>`;
      flagge = `translate(${c} 3) rotate(45)`;
    } else if (form === 'renn_acht') {
      const o = m => { const e = 50 - m * 0.4; return `M${e} ${m} L${w - e} ${m} L${w - m} ${e} L${w - m} ${h - e} L${w - e} ${h - m} L${e} ${h - m} L${m} ${h - e} L${m} ${e} Z`; };
      aussen = `<path d="${o(3)}" fill="${asph}" stroke="#4A2A14" stroke-width="3" stroke-linejoin="round"/><path d="${o(18)}" fill="none" stroke="#FFFDF8" stroke-width="2.5" stroke-dasharray="10 8"/><path d="${o(32)}" fill="${wiese}" stroke="#FFFDF8" stroke-width="3"/>`;
    } else aussen = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 3}" ry="${h / 2 - 3}" fill="${asph}" stroke="#4A2A14" stroke-width="3"/><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 16}" ry="${h / 2 - 16}" fill="none" stroke="#FFFDF8" stroke-width="2.5" stroke-dasharray="10 8"/><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 30}" ry="${h / 2 - 30}" fill="${wiese}" stroke="#FFFDF8" stroke-width="3"/>`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${aussen}<g transform="${flagge}"><rect width="9" height="26" fill="#FFFDF8"/><rect width="4.5" height="6.5" fill="#2E2A2A"/><rect x="4.5" y="6.5" width="4.5" height="6.5" fill="#2E2A2A"/><rect y="13" width="4.5" height="6.5" fill="#2E2A2A"/><rect x="4.5" y="19.5" width="4.5" height="6.5" fill="#2E2A2A"/></g></svg>`;
  }
  const NAME_ABS = { kick: 'Katzenkick', fangen: 'Springer fangen', zaehlen: 'Worauf passt sie auf?', kekse: 'Buchstabenkekse', beben: 'Das große Erdbeben', nachbeben: 'Das Nachbeben', lab: 'Labyrinth', lab_raute: 'Labyrinth', lab_dunkel: 'Labyrinth', ziel: 'Zielscheiben', aepfel: 'Pferdeäpfel' };

  function zustand(id) {
    const n = sterne(id), auf = offen(id), z = ziel(landVon(id)) === id;
    return { n, auf, jetzt: auf && z, frei: frei(id) };
  }
  function abstecher(A, l) {
    const [x, y, w, h] = A.box, Z = zustand(A.id), st = stat(A.id);
    // Schild mit Figurenwahl (A.wahl, 24.12.: „Die Fleißigen“ im Mäusehafen): Sterne erst, wenn alle Stufen geschafft sind
    const alle = A.wahl ? A.wahl.flatMap(k => k.ids) : null, da = alle ? alle.filter(id => sterne(id)).length : 0;
    if (alle) Z.n = da === alle.length ? Math.min(...alle.map(sterne)) : 0;
    const zeile = Z.n ? STERN(Z.n) : !Z.auf ? 'noch zu' : da ? `${da} von ${alle.length} ${A.paar ? A.paar.wort : A.beben ? 'Beben' : 'Stufen'}` : Z.frei ? 'freiwillig' : 'für die Brücke';
    const cls = ['kd-abs', Z.n ? 'fertig' : '', Z.auf ? '' : 'zu', Z.jetzt ? 'jetzt' : '', wackel === A.id ? 'wackeln' : ''].join(' ');
    const pos = `left:${px(x, l)}px;top:${py(y, l)}px;width:${w}px;height:${h}px`;
    const titel = `aria-label="${esc(A.wahl ? A.name : st.titel)}${Z.auf ? '' : ' (noch zu)'}" data-kd="${A.id}"`;
    if (A.form.startsWith('renn')) {
      const wiese = Z.n ? '#C9DE8E' : Z.auf ? '#9CC36B' : '#C7CDB4', tw = Math.min(w - 70, 130);
      // Lehrkraft 21.12.: Stein 5 (Rennen) hebt sich ab: Bonus-Band, Glitzern, solange es offen und noch nicht geschafft ist
      const bonus = st.bonus ? `<span class="kd-bonus-band" aria-hidden="true">★ Bonus · für Gold</span>` : '';
      return `<button type="button" class="${cls} kd-renn${st.bonus ? ' bonus' : ''}${st.bonus && Z.auf && !Z.n ? ' lockt' : ''}" ${titel} style="${pos}">${rennbahn(A.form, w, h, wiese)}${bonus}<span class="kd-renn-text" style="left:${(w - tw) / 2}px;top:${h / 2 - 30}px;width:${tw}px"><b>Rennbahn</b><small>${zeile}</small></span></button>`;
    }
    // Lehrkraft 24.12.: Wer ein Rennen gespielt hat, sieht hier den eigenen Rekord (gefangene Fische, wie im Rennen)
    const rek = st.typ === 'race' ? CA.fischRekord(st) : st.typ === 'rutsche' ? (CA.progress().rekorde || {})[A.id + '-bauern'] || 0 : st.typ === 'koenigsjagd' ? (CA.progress().rekorde || {})[A.id + '-serie'] || 0 : st.typ === 'torwart' ? (CA.progress().rekorde || {})[A.id + '-gehalten'] || 0 : 0;
    const rekord = rek ? `<span class="kd-rekord" aria-label="Dein Rekord: ${rek}"><i aria-hidden="true">🏅</i>Rekord <b>${rek}</b></span>` : '';
    // Abstecher mit eigenem Bild: ein Gebäude auf der Karte, darunter ein Schild mit Name und Stand
    if (A.schiff && window.SCHIFF) return `<button type="button" class="${cls} kd-schiff${A.kai ? ' mit-kai' : ''}${Z.auf && !Z.n ? ' lockt' : ''}" ${titel} style="${pos}">${SCHIFF.bild(SCHIFF.zaehle(matrosen(A)))}${A.kai ? `<img class="kd-kai" src="bilder/hafen-kai.webp?v=2" alt="" draggable="false" style="left:-38px;top:${(A.kaiY || 555) + ey - py(y, l)}px">` : ''}<svg class="kd-schiff-wasser" viewBox="0 0 250 34" aria-hidden="true"><path d="M14 13q14-9 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0v5q-60 16-112 16T14 18z" fill="#6FB2E0"/><path d="M14 13q14-9 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0" fill="none" stroke="#DDF1FB" stroke-width="3" stroke-linecap="round"/></svg><span class="kd-haus-schild"><b>${A.name}</b><small>★ Bonus · ${zeile}</small></span></button>`;
    if (A.bild) return `<button type="button" class="${cls} kd-haus${NEU(l) ? ' ort' : ''}${st.bonus ? ' bonus' : ''}${st.bonus && Z.auf && !Z.n ? ' lockt' : ''}" ${titel} style="${pos}">${A.teil == null ? `<img src="bilder/${A.bild}.webp?v=${A.v || 1}" alt="" draggable="false">` : `<i class="kd-teil" aria-hidden="true" style="background-image:url(bilder/${A.bild}.webp?v=${A.v || 1});background-position:${A.teil * 50}% 0"></i>`}<span class="kd-haus-schild"><b>${A.name || NAME_ABS[A.form]}</b><small>${st.bonus ? '★ Bonus · ' : ''}${zeile}</small></span>${rekord}</button>`;
    const band = st.bonus ? `<span class="kd-bonus-band" aria-hidden="true">★ Bonus${st.ohneGold ? '' : ' · für Gold'}</span>` : '';
    return `<button type="button" class="${cls} kd-kasten${st.bonus ? ' bonus' : ''}${st.bonus && Z.auf && !Z.n ? ' lockt' : ''}" ${titel} style="${pos};border-color:${RAND[A.form]}">${band}<svg width="58" height="44" viewBox="0 0 58 44" aria-hidden="true">${ICON[A.form]}</svg><b>${A.name || NAME_ABS[A.form]}</b><small>${zeile}</small></button>`;
  }
  const SYMBOL = {
    vor: '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    krone: '<svg width="36" height="30" viewBox="0 0 36 30" aria-hidden="true"><path d="M3 27h30l3-21-9 9-9-14-9 14-9-9z" fill="currentColor"/></svg>',
    pruef: '<svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.3l6.6-.8z" fill="currentColor"/></svg>',
    grund: '<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 2h7v7H2zM16 2h7v7h-7zM9 9h7v7H9zM23 9h7v7h-7zM2 16h7v7H2zM16 16h7v7h-7zM9 23h7v7H9zM23 23h7v7h-7z" fill="currentColor"/></svg>'
  };
  const NB = () => (cfg.geo ? { quer: 170, hoch: 196, flach: 176 }[format] : 160); // Breite der Namen unter den Steinen
  const namePos = (X, Y, gr, hecke, nb = NB()) => `left:${X - nb / 2}px;top:${Y + gr / 2 + (hecke ? gr / 4 : cfg.geo ? 15 : 10)}px;width:${nb}px`;
  function steine(T, l) {
    if (T.demo) return vorfuehrStein(T, l);
    const st = stat(T.id), Z = zustand(T.id), demo = !!st.demo && !T.nr, viele = T.stufen && T.stufen.length > 1;
    const geschafft = viele ? T.stufen.filter(id => sterne(id)).length : 0, titel = viele ? stat(T.stufen[0]).titel : st.titel;
    if (viele) Z.n = geschafft === T.stufen.length ? Math.min(...T.stufen.map(sterne)) : 0;
    if (demoDran(T.id)) { Z.auf = false; Z.jetzt = false; }
    let h = '';
    T.steine.forEach(([x, y], k) => {
      const gr = T.symbol === 'pruef' ? Math.round(GR * 1.41) : GR, X = px(x, l), Y = py(y, l), erster = k === 0, letzter = k === T.steine.length - 1;
      const nr = T.nr ? T.nr[k] : null;
      const O = ort(T, l), hecke = !O && HECKE[T.symbol], klein = hecke && !/^lab|thron/.test(T.symbol);
      const inhalt = O ? ortBild(O) + (nr ? `<small class="kd-nr">${nr}</small>` : '') : hecke ? `<img src="bilder/${hecke}.webp?v=2" alt="" draggable="false"><small class="kd-nr">${nr}</small>` : ICON[T.symbol] ? `<svg width="40" height="30" viewBox="0 0 58 44" aria-hidden="true">${ICON[T.symbol]}</svg><small class="kd-nr">${nr}</small>`
        : T.symbol ? SYMBOL[T.symbol] : erster && demo ? SYMBOL.vor : T.krone && letzter ? SYMBOL.krone : `<span>${nr || (demo ? k : k + 1)}</span>`;
      const cls = ['kd-stein', O ? 'ort' : '', T.ortBild ? 'allein' : '', T.pfosten ? 'boot' : O && O.y != null ? 'sammel' : '', hecke ? 'hecke' + (klein ? ' klein' : '') : '', T.symbol === 'lab_dunkel' ? 'dunkel' : '', Z.n ? 'fertig' : '', Z.auf ? '' : 'zu', Z.jetzt && erster ? 'jetzt' : '', !Z.n && !erster ? 'spaeter' : '', T.symbol === 'pruef' ? 'gross' : '', wackel === T.id ? 'wackeln' : ''].join(' ');
      const aria = erster ? `${T.nr ? 'Stein ' + T.nr[0] + ': ' : ''}${titel}${viele ? `, ${geschafft} von ${T.stufen.length} Stufen geschafft` : ''}${Z.n ? ', ' + Z.n + ' Sterne' : Z.auf ? '' : ' (noch zu)'}` : T.nr ? `Stein ${nr}: ${st.titel}` : `${st.titel}, Runde ${demo ? k : k + 1}`;
      if (T.pfosten) { // Pfosten auf dem Steg, daran ist das Boot festgebunden
        const PX = px(T.pfosten[0], l), PY = py(T.pfosten[1], l), hb = (T.symbol === 'pruef' ? 1.8 : 1.62) * GR, bx = X + hb * .475, by = Y + gr / 2 - hb * .3;
        const seil = `M${bx - PX} ${by - PY}Q${(bx - PX) * .5} ${by - PY + 12} -8 -14`;
        h += `<div class="kd-pfosten" aria-hidden="true" style="left:${PX}px;top:${PY}px"><img src="bilder/hafen-pfosten.webp?v=2" alt="" draggable="false"><svg width="1" height="1"><path d="${seil}" fill="none" stroke="#4A2A14" stroke-width="6.5" stroke-linecap="round"/><path d="${seil}" fill="none" stroke="#E9CB8E" stroke-width="3.6" stroke-linecap="round"/></svg></div>`;
      }
      h += `<button type="button" class="${cls}" data-kd="${T.id}" aria-label="${esc(aria)}" style="--gr:${gr}px;${O ? `--b:${O.b}px;` : ''}${T.pfosten ? `--w:${(-(x * 7 + y) % 40) / 10}s;` : ''}left:${X - gr / 2}px;top:${Y - gr / 2}px;width:${gr}px;height:${gr}px">${inhalt}</button>`;
      if (erster && T.name !== false) h += `<span class="kd-name${Z.auf ? '' : ' zu'}" style="${namePos(X, Y, gr, hecke, T.nb)}">${esc(titel)}</span>`;
      // Stufen als kleine Pfoten über dem Stein (Mike 25.12.): Jede geschaffte Stufe färbt eine Pfote golden
      if (viele && !Z.n) h += `<span class="kd-stufen${Z.auf ? '' : ' zu'}" aria-hidden="true" style="left:${X - 60}px;top:${T.ortBild ? Y + gr / 2 - O.h - 26 : Y - gr / 2 - 27}px">${T.stufen.map(id => `<i class="${sterne(id) ? 'da' : id === T.id && Z.jetzt ? 'dran' : ''}">${(window.BUEHNE || {}).PFOTE || ''}</i>`).join('')}</span>`;
      // Bei den Steinen 0–4 stehen die Sterne über dem Stein, damit sie nicht in den Namen darunter rutschen
      if (letzter && Z.n) h += `<span class="kd-sterne${O ? ' ort' : ''}" style="z-index:2;left:${X - 48}px;top:${T.pfosten && T.symbol === 'pruef' ? Y + gr / 2 + 34 : O ? Y + gr / 2 - O.h - 22 : T.nr || cfg.geo ? Math.max(4, Y - gr / 2 - (klein ? 28 : hecke ? 40 : 26) * (cfg.geo ? 0.8 : 1)) : Y + gr / 2 + (erster ? (titel.length > 20 ? 42 : 26) : 4)}px">${STERN(Z.n)}</span>`;
    });
    return h;
  }
  const ortBild = O => `<img src="bilder/${O.bild}.webp?v=${O.stand || window.STATIONSBILDER.stand}" alt="" draggable="false" style="width:${O.b * (O.y == null ? 1 : 2)}px;height:${O.h * (O.y == null ? 1 : 2)}px${O.y == null ? '' : `;object-fit:cover;object-position:0 ${O.y}%`}">`; // y: Ausschnitt aus einem Sammelbild (alle Boote untereinander), doppelt groß angelegt und per Stil halbiert, damit es auf dem iPad beim Schaukeln scharf bleibt
  function vorfuehrStein(T, l) {
    const O = ort(T, l);
    const st = stat(T.id), auf = offen(T.id), da = I.demoGesehen(st), jetzt = auf && !da && ziel(l) === T.id, [x, y] = T.steine[0], id = DEMO + T.id;
    const cls = ['kd-stein', 'vorfuehrung', O ? 'ort' : '', T.ortBild ? 'allein sammel' : '', da ? 'gesehen' : '', auf ? '' : 'zu', jetzt ? 'jetzt' : '', wackel === id ? 'wackeln' : ''].join(' ');
    return `<button type="button" class="${cls}" data-kd="${id}" aria-label="${esc(`Vorführung: ${st.demoTitel}${da ? ', schon gesehen' : auf ? '' : ' (noch zu)'}`)}" style="--gr:${GR}px;${O ? `--b:${O.b}px;` : ''}left:${px(x, l) - GR / 2}px;top:${py(y, l) - GR / 2}px;width:${GR}px;height:${GR}px">${O ? ortBild(O) + (da ? '<small class="kd-nr da">✓</small>' : T.ortBild ? '<small class="kd-nr">▶</small>' : '') : SYMBOL.vor}</button>`
      + `<span class="kd-name${auf ? '' : ' zu'}" style="${namePos(px(x, l), py(y, l), GR, false)}">${esc(st.demoTitel)}</span>`;
  }
  // Zugbrücke (Lehrkraft 25.12.): Solange das Land nicht geschafft ist, steht sie hochgeklappt; sobald sie aufgeht, senkt sie sich einmal
  const warZu = {}, gesenkt = {};
  function zugbruecke(i, auf) {
    if (!cfg.geo || format === 'quer') return ['', ''];
    if (!auf) { warZu[i] = 1; delete gesenkt[i]; } else if (warZu[i] && land === i) { delete warZu[i]; gesenkt[i] = Date.now(); }
    if (auf && !(Date.now() - (gesenkt[i] || 0) < 2400)) return ['', ''];
    const b = n => `<img class="${n}" src="bilder/bruecke-${n}.webp?v=1" alt="" draggable="false">`;
    return [auf ? ' senkt' : ' hoch', `<i class="kd-zug" aria-hidden="true">${hoch() ? b('hoch') : b('links') + b('rechts')}</i>`];
  }
  // Johannes 30.12.: Ein Pfeil zeigt auf das offene Tor, sobald das Kind hier fertig ist. Er schwebt klein im Torbogen und wippt in die Richtung, in die es weitergeht.
  const pfeil = (x, y, dreh) => `<i class="kd-pfeil" aria-hidden="true" style="left:${x}px;top:${y}px;--dreh:${dreh}deg"><svg viewBox="0 0 84 70"><path d="M7 25h36V8l34 27-34 27V45H7q-4 0-4-4V29q0-4 4-4Z" fill="#8A4A14" transform="translate(0 5)"/><path d="M7 25h36V8l34 27-34 27V45H7q-4 0-4-4V29q0-4 4-4Z" fill="#FFC83D" stroke="#4A2A14" stroke-width="5" stroke-linejoin="round"/><path d="M10 31h38V19l18 14" fill="none" stroke="#FFF3C4" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`;
  function torKnopf(i) {
    const [mx, my] = torMitte(i), [ex0, ey0] = torEcke(i), G = hoch() ? TOR : TORS, auf = torOffen(i), zur = land === i + 1, [n, von] = torStand(i), text = zur ? 'zurück' : auf ? 'offen: weiter' : 'noch zu';
    return `<button type="button" class="kd-bruecke ohne-text kd-tor${auf ? ' auf' : ''}${auf && land === i && !ziel(i) ? ' jetzt' : ''}${wackel === 'b' + i ? ' wackeln' : ''}" data-kdb="${i}" aria-label="Tor ${zur ? 'zurück zum ' + LAENDER[i].name : 'zum ' + LAENDER[i + 1].name + (auf ? ', offen' : `, noch zu: ${n} von ${von} geschafft`)}" style="left:${ex0}px;top:${ey0}px;width:${G.b}px;height:${G.h}px">${torBild(i)}</button>${auf && land === i && !ziel(i) ? (hoch() ? pfeil(ex0 + 101, ey0 + 136, 90) : pfeil(ex0 + 110, ey0 + 160, 19)) : ''}
        <span class="kd-bruecke-zeile" style="${hoch() ? (zur ? `left:${mx - 60}px;width:120px;text-align:center;top:${my + 40}px` : mx > LW * .6 ? `right:auto;left:${mx - 262}px;width:160px;text-align:right;top:${my - 66}px` : `left:${mx + 98}px;top:${my - 66}px`) : `left:${zur ? (i + 1) * LW - 82 : mx - 62}px;top:${my + 48}px`}">${text}</span>`;
  }
  function bruecken() {
    let h = '';
    for (let i = 0; i < NL; i++) {
      if (torHier(i)) { h += torKnopf(i); continue; }
      const H0 = hoch(), y = H0 ? (i + 1) * HH : py(LAENDER[i].aus, i), x = cfg.bucht ? schildX() : H0 ? px(LAENDER[i].aus, i) - 46 : (i + 1) * LW - 64, auf = brueckeOffen(i);
      const zeile = i === NL - 1 ? (auf ? cfg.weiter.zum : 'nach der Prüfung') : land === i + 1 ? 'zurück' : auf ? 'offen: weiter' : 'noch zu';
      const [zk, zug] = zugbruecke(i, auf);
      h += `<button type="button" class="kd-bruecke${zk}${lang() && LG.gemalt ? ' gemalt' : ''}${cfg.tor ? '' : ' ohne-text'}${auf ? ' auf' : ''}${auf && land === i && !ziel(i) ? ' jetzt' : ''}${wackel === 'b' + i ? ' wackeln' : ''}" data-kdb="${i}" aria-label="${cfg.tor || 'Brücke'}${i === NL - 1 ? ' ' + cfg.weiter.zum : ' ' + (land === i + 1 ? 'zurück ' : 'zum ') + LAENDER[land === i + 1 ? i : i + 1].name}" style="left:${x}px;top:${y - (H0 ? 62 : 30)}px">${zug}
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4A2A14" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="${auf ? 'M4 14h16M6 14V9M18 14V9M12 14V7M2 18h20' : 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z'}"/></svg>${cfg.tor ? `<span>${cfg.tor}</span>` : ''}</button>
        <span class="kd-bruecke-zeile" style="${H0 ? (LAENDER[i].aus > 340 ? `left:${x - (zug ? 214 : 202)}px;text-align:right` : `left:${x + (zug ? 118 : 106)}px`) : `left:${format === 'flach' && land === i ? x - 88 : breitwand() || lang() && LG.links ? x - 6 : x - 30}px`};top:${H0 ? y - 14 : y + 36}px">${zeile}</span>`;
    }
    return h;
  }
  function stelle(id0, ende = false) {
    const id = ohneDemo(id0), D = demoStein(id); if (D && (istDemo(id0) || !ende && demoDran(id))) return D.steine[0];
    const L = LAENDER[landVon(id)], T = L.teile.find(t => !t.demo && (t.id === id || (t.stufen || []).includes(id))), A = L.abs.find(a => a.id === id || (a.wahl || []).some(w => w.ids.includes(id)));
    if (T) { const [x, y] = T.steine[ende ? T.steine.length - 1 : 0]; return [x, y - (T.symbol === 'pruef' ? 20 : 0)]; }
    if (A) return [A.box[0] + A.box[2] / 2 - 40, A.box[1] + 10];
    return null;
  }
  function katzenStelle(l) {
    const z = ziel(l), L = LAENDER[l];
    if (z) return stelle(z);
    if (brueckeOffen(l) && lang() && LG.links) return [LG.LW / 2 + (schildX() + 44 - LW / 2) / (1 + (LG.spreizen || 0) * ex / LG.rand), L.aus]; // Tor an der linken Mauer, egal wie breit der Hof ist
    if (brueckeOffen(l)) return hoch() ? [L.aus - 10, HH - ey - 40] : format === 'flach' ? [LW - ex - 68, L.aus - 18] : [cfg.bucht ? (lang() ? schildX() - ex - (breitwand() ? -44 : 52) - (LG.spreizen ? 90 * ex / LG.rand : 0) : cfg.schildX - 56) : LW - 120, L.aus];
    const T = L.teile[L.teile.length - 1]; return T.steine[T.steine.length - 1];
  }
  // Das Kätzchen setzt sich neben seinen Stein, und zwar dorthin, wo es am wenigsten verdeckt
  function katzenPlatz([x, y], l) {
    const X = px(x, l), Y = py(y, l);
    { const T = LAENDER[l].teile.find(t => t.pfosten && t.steine[0][0] === x && Math.abs(t.steine[0][1] - y) < 21); if (T) return [px(T.pfosten[0], l) - (breitwand() ? 10 : -4), py(T.pfosten[1], l) - 62]; } // Hafen: neben dem Pfosten auf dem Steg
    if (cfg.neugier || cfg.krone) { // Arena und Königshof (Johannes 26.12.): Das Kätzchen steht rechts neben der Bühne auf dem Boden, so verdeckt es keinen Namen und kommt mit der Tatze hin
      const T = LAENDER[l].teile.find(t => t.steine[0][0] === x && Math.abs(t.steine[0][1] - y) < 21), O = T && ort(T, l); if (O) return [lang() && X > LW / 2 && LW < 760 ? X - O.b / 2 - 62 : X + O.b / 2 + 2, Y + (T.symbol === 'pruef' ? 20 + GR * 0.705 : GR / 2) - 78];
    }
    if (cfg.bucht) return [X + 40, Y - (lang() ? 54 : 70)]; if (!hoch() && format !== 'flach') return [X + 26, Y - 76];
    const g = GR / 2, R = belegt(l, [x, y]).map(q => [...q, q[3] < 80 && q[2] < 200 ? 4 : 1]), xa = hoch() ? 4 : l * LW - 40, xe = hoch() ? LW - 4 : (l + 1) * LW + 46; if (hoch()) R.push([px(LAENDER[l].aus, l) - 46, (l + 1) * HH - 62, 92, 124], [0, (l + 1) * HH - 46, LW, 200, .5], [0, l * HH - 60, LW, 100, .5], ...(l > 0 ? [[px(LAENDER[l - 1].aus, l) - 52, l * HH - 62, 104, 128, 3]] : [])); else if (l > 0) R.push([l * LW - 64, py(LAENDER[l - 1].aus, l) - 34, 128, 72]);
    const T = LAENDER[l].teile.find(t => t.steine[0][0] === x && t.steine[0][1] === y), O = T && ort(T, l), w = O ? O.b / 2 : g; if (!T && torHier(l) && !ziel(l) && brueckeOffen(l)) { const [mx, my] = torMitte(l); const unten = hoch() && LAENDER[l].teile.some(q => Math.abs(px(q.steine[0][0], l) - mx) < 80 && my - TOR.schwelle - py(q.steine[0][1], l) < 130); return hoch() ? (unten ? [mx - 290, my - 138] : [mx + 30, my - TOR.schwelle - 66]) : [mx - 166, my - 104]; } if (!T && !hoch()) return [X - 62, Y - 72]; // vor der offenen Brücke: auf dem Weg, nicht im Wasser
    return [[w - 2, -52], [-w - 64, -52], [w - 2, -20], [-w - 64, -20], [w - 2, 4], [-w - 64, 4], [-w - 62, 20], [w - 4, 20], [g - 8, -g - 42], [-g - 56, -g - 42], [g + 4, -48], [g + 12, -26], [-g - 70, -48], [g - 4, -6], [-g - 60, -6], [-33, -g - 92]].map(([a, b], i) => { const kx = X + a, ky = Y + b, voll = R.reduce((m, q) => m + Math.max(0, Math.min(kx + 72, q[0] + q[2]) - Math.max(kx - 6, q[0])) * Math.max(0, Math.min(ky + 104, q[1] + q[3]) - Math.max(ky - 4, q[1])) * (q[4] || 1), 0);
      return [voll + (kx < xa || kx + 66 > xe || !hoch() && ky < 4 ? 9e5 : 0) + i * 60, kx, ky]; }).sort((p, q) => p[0] - q[0])[0].slice(1);
  }
  function katze() {
    const l = land, [x, y] = katzenPlatz(katzenStelle(l), l);
    // Lehrkraft 23.12.: das gewählte Kätzchen, gezeichnet
    const v = (window.KAETZCHEN || []).find(k => k.id === (CA.progress().kaetzchen || {}).variante) || { id: 'rot' };
    return `<span class="kd-katze" aria-hidden="true" style="left:${x}px;top:${y}px"><img src="bilder/kaetzchen-${v.id}.png?v=2" alt="" draggable="false">${cfg.wappen || cfg.neugier || cfg.wasser || cfg.krone ? `<span class="kd-tatze"><img src="bilder/kz-${v.id}-schnuppert.webp?v=2" alt="" draggable="false"><img src="bilder/kz-${v.id}-tatzt.webp?v=2" alt="" draggable="false"></span>` : ''}${cfg.wasser ? `<span class="kd-nass"><img src="bilder/kz-${v.id}-staunt.webp?v=2" alt="" draggable="false"><b>Nass!</b></span>` : ''}${cfg.neugier ? `<span class="kd-kampf"><img src="bilder/kz-${v.id}-rennt.webp?v=2" alt="" draggable="false"><img src="bilder/kz-${v.id}-jubelt.webp?v=2" alt="" draggable="false"></span>` : ''}${cfg.krone ? '<span class="kd-krone"><img src="bilder/stueck-krone.webp?v=1" alt="" draggable="false"><b>Ich, der König!</b></span>' : ''}</span>`;
  }
  // Lehrkraft 26.12.: Das Kätzchen ist neugierig auf den nächsten Stein: erst beschnuppern, dann dreimal mit der Tatze antippen und zurückhüpfen.
  // Es wartet, bis auf der Karte alles ruhig ist, hält nichts auf und macht es höchstens viermal, damit es nicht ablenkt.
  let neugierNr = 0;
  function neugier() {
    const nr = ++neugierNr, z = (cfg.wappen || cfg.neugier || cfg.wasser || cfg.krone) && ziel(land); let ruhe = false; try { ruhe = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { ruhe = true; }
    if (!z || ruhe || !Element.prototype.animate) return;
    const da = () => nr === neugierNr && aktiv === api && ansicht === 'land' && !!document.querySelector('#app .kd-katze'), warte = ms => new Promise(w => setTimeout(w, ms));
    const still = k => !document.hidden && !document.querySelector('.overlay, .bn-ebene, .bn-noch-zu, .bn-stern, .bn-unfertig') && !geht && !k.getAnimations().length && !k.closest('.kd-welt').getAnimations().length;
    (async () => {
      await warte(700);
      for (let mal = 0; mal < 4; mal++) {
        while (da() && !still(document.querySelector('#app .kd-katze'))) await warte(300);
        await warte(350); if (!da()) return;
        const k = document.querySelector('#app .kd-katze'), stein = steinEl(demoDran(z) ? DEMO + z : z), t = k.querySelector('.kd-tatze'); if (!stein || !t) return;
        if (!still(k)) { mal--; continue; }
        const a = k.getBoundingClientRect(), b = stein.getBoundingClientRect(), g = groesse || 1, weit = (b.left + b.width / 2 - a.left - a.width / 2) / g, nach = weit < 0 ? -1 : 1;
        const vor = Math.max(-12, Math.min(34, Math.abs(weit) - 0.3 * (cfg.neugier || cfg.wasser || cfg.krone ? stein.querySelector('img') || stein : stein).getBoundingClientRect().width / g - 58)), hin = d => `translate(${d * nach}px, ${cfg.wasser ? 17 : 0}px) scaleX(${nach})`, [nase, pfote] = t.children;
        const spiel = (el, bilder, ms) => { const x = el.animate(bilder, { duration: ms, easing: 'ease-in-out' }); return warte(ms); };
        if (cfg.neugier) { await kampf(k, stein, t, nach, weit, vor, da, warte); await warte(10000); continue; }
        t.style.transform = hin(vor); k.classList.add('schnuppert');
        t.animate([{ transform: hin(vor - 16) }, { transform: hin(vor) }], { duration: 260, easing: 'ease-out' });
        await spiel(nase, [0, 5, 1, 6, 2, 5, 0].map((x, i) => ({ transform: `translateX(${x}px) rotate(${i % 2 ? 1.5 : 0}deg)` })), 1050);
        for (let i = 0; i < 3 && da() && k.isConnected; i++) {
          k.classList.replace('schnuppert', 'tatzt');
          setTimeout(() => { if (stein.isConnected) stein.animate([{ transform: 'none' }, { transform: `translateX(${3 * nach}px) rotate(${2.5 * nach}deg)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); }, 90);
          await spiel(pfote, [{ transform: 'rotate(-7deg)' }, { transform: `rotate(${cfg.wasser ? 17 : 9}deg) translateX(3px)`, offset: 0.45 }, { transform: 'rotate(-5deg)' }], i === 1 ? 320 : 230);
        }
        if (cfg.krone) { await kroenung(k, t, nach, da, warte); await warte(11000); continue; }
        if (cfg.wasser) { await nass(k, stein, t, nach, da, warte); await warte(11000); continue; }
        k.classList.remove('schnuppert', 'tatzt'); t.style.transform = '';
        if (k.isConnected && !k.getAnimations().length) k.firstElementChild.animate([{ transform: `translateX(${vor * nach / 2}px)` }, { transform: `translate(${-5 * nach}px, -12px)`, offset: 0.45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
        await warte(9000);
      }
    })();
  }
  // Hafen (Johannes 26.12.): Katzen mögen kein Wasser. Das angestupste Boot schwankt, es spritzt, das Kätzchen macht einen Satz zurück und schüttelt sich trocken.
  function tropfen(k, x, y, n, weite, hoehe) {
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'), q = n > 1 ? i / (n - 1) * 2 - 1 : 0, dx = q * weite, h = hoehe * (1 - 0.45 * q * q) * (i % 2 ? 0.75 : 1), g = 5 + (i * 7) % 5; d.className = 'kd-tropfen'; d.style.cssText = `left:${x}px;top:${y}px;width:${g}px;height:${g * 1.3}px`; k.appendChild(d);
      d.animate([{ transform: 'translate(0, 0) scale(.5)', opacity: 1 }, { transform: `translate(${dx * 0.6}px, ${-h}px) scale(1.1)`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${dx}px, ${hoehe * 0.35}px) scale(.8)`, opacity: 0 }], { duration: 620 + (i % 3) * 90, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => d.remove(), 850);
    }
  }
  async function nass(k, stein, t, nach, da, warte) {
    const aus = () => { k.classList.remove('schnuppert', 'tatzt', 'nass'); t.style.transform = ''; }; if (!da() || !k.isConnected) return aus();
    const sitz = k.firstElementChild, w = k.querySelector('.kd-nass'), B = 66;
    stein.animate([{ transform: 'none' }, { transform: `translateY(7px) rotate(${9 * nach}deg)`, offset: 0.25 }, { transform: `translateY(-3px) rotate(${-7 * nach}deg)`, offset: 0.55 }, { transform: `rotate(${4 * nach}deg)`, offset: 0.8 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
    await warte(170); tropfen(k, B / 2 + 32 * nach, 104, 11, 34, 74); await warte(190); if (!da() || !k.isConnected) return aus();
    k.classList.remove('schnuppert', 'tatzt'); t.style.transform = ''; k.classList.add('nass'); // Schreck: hoher Satz weg vom Boot
    w.animate([{ transform: `translate(${10 * nach}px, 0) scale(1.05, .9)` }, { transform: `translate(${-8 * nach}px, -44px) scale(.95, 1.08)`, offset: 0.42, easing: 'ease-in' }, { transform: `translate(${-14 * nach}px, 0) scale(1.1, .86)`, offset: 0.82 }, { transform: `translate(${-14 * nach}px, 0)` }], { duration: 620, easing: 'ease-out', fill: 'forwards' });
    await warte(1150); if (!da() || !k.isConnected) return aus();
    w.getAnimations().forEach(a => a.cancel()); k.classList.remove('nass'); sitz.style.transformOrigin = '50% 96%'; // zurück im Sitzen: trocken schütteln
    sitz.animate(Array.from({ length: 15 }, (_, i) => ({ transform: i === 0 || i === 14 ? 'none' : `rotate(${(i % 2 ? 7 : -7) * (1 - i / 20)}deg) scale(${i % 2 ? 1.05 : 0.97}, .98)` })), { duration: 1000 });
    for (let i = 0; i < 3; i++) { if (!k.isConnected) return; tropfen(k, B / 2 - 3, 46, 8, 58, 26); await warte(260); }
    await warte(300); aus();
  }
  // Königshof (Johannes 27.12.): Dem Kätzchen plumpst eine viel zu große Krone auf den Kopf und rutscht über die Augen. Es stolziert, die Wachen grüßen, dann kullert die Krone davon.
  async function kroenung(k, t, nach, da, warte) {
    const w = k.querySelector('.kd-krone'), [kr, ruf] = w.children, sitz = k.firstElementChild, wachen = document.querySelector('#app .ho-karte'), weiter = () => da() && k.isConnected;
    const aus = () => { k.classList.remove('schnuppert', 'tatzt', 'gekroent', 'ruft'); t.style.transform = ''; [kr, sitz].forEach(e => e.getAnimations().forEach(a => a.cancel())); if (wachen) wachen.classList.remove('gruss'); };
    if (!weiter()) return aus();
    k.classList.remove('schnuppert', 'tatzt'); t.style.transform = ''; k.classList.add('gekroent'); sitz.style.transformOrigin = '50% 96%';
    kr.animate([{ transform: 'translateY(-150px) rotate(-14deg)', opacity: 0 }, { transform: 'translateY(-110px) rotate(-10deg)', opacity: 1, offset: 0.2 }, { transform: 'translateY(-15px)', opacity: 1, offset: 0.7, easing: 'ease-out' }, { transform: 'translateY(-26px) rotate(5deg)', offset: 0.84, easing: 'ease-in' }, { transform: 'translateY(-15px)' }], { duration: 760, easing: 'ease-in', fill: 'forwards' });
    await warte(530); if (!weiter()) return aus();
    sitz.animate([{ transform: 'none' }, { transform: 'scale(1.1, .86)' }, { transform: 'scale(.97, 1.04)' }, { transform: 'none' }], { duration: 380 });
    await warte(560); if (!weiter()) return aus();
    kr.animate([{ transform: 'translateY(-15px)' }, { transform: 'translateY(0) rotate(-5deg)', offset: 0.7 }, { transform: 'translateY(0) rotate(-3deg)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); // rutscht über die Augen
    await warte(620); if (!weiter()) return aus();
    k.classList.add('ruft'); if (wachen) wachen.classList.add('gruss');
    const gang = Array.from({ length: 13 }, (_, i) => { const e = i === 0 || i === 12, x = e ? 0 : [7, 13, 8, 0, -7, -3][i % 6] * -nach; return [x, i % 2 ? -7 : 0, e ? 0 : i % 2 ? 5 : -5]; }), an = z => gang.map(([x, y, d]) => ({ transform: `translate(${x}px, ${y}px) rotate(${d}deg)${z}` }));
    sitz.animate(an(''), { duration: 2300, easing: 'ease-in-out' }); kr.style.transformOrigin = '50% 145%'; kr.animate(an(' rotate(-3deg)'), { duration: 2300, easing: 'ease-in-out', fill: 'forwards' });
    await warte(2450); if (!weiter()) { kr.style.transformOrigin = ''; return aus(); }
    k.classList.remove('ruft'); kr.style.transformOrigin = '50% 65%'; const v = -nach; // kullert vom Stein weg
    kr.animate([{ transform: 'rotate(-3deg)', opacity: 1 }, { transform: `translate(${16 * v}px, -12px) rotate(${50 * v}deg)`, offset: 0.2 }, { transform: `translate(${34 * v}px, 58px) rotate(${170 * v}deg)`, offset: 0.5 }, { transform: `translate(${46 * v}px, 46px) rotate(${250 * v}deg)`, offset: 0.65 }, { transform: `translate(${62 * v}px, 58px) rotate(${360 * v}deg)`, opacity: 1, offset: 0.85 }, { transform: `translate(${70 * v}px, 58px) rotate(${400 * v}deg)`, opacity: 0 }], { duration: 1250, easing: 'ease-in-out', fill: 'forwards' });
    await warte(1300); kr.style.transformOrigin = ''; aus();
  }
  // Arena (Johannes 26.12.): Das Kätzchen will auch kämpfen. Es lauert und wackelt mit dem Po, saust zur Bühne, verschwindet in einer Staubwolke und kommt jubelnd zurück.
  function staub(k, x, y, wort) {
    const s = document.createElement('span'); s.className = 'kd-staub'; s.style.cssText = `left:${x}px;top:${y}px`;
    s.innerHTML = [[0, 0, 46], [-30, 8, 34], [30, 6, 36], [-16, -20, 34], [18, -22, 32], [-40, -12, 22], [42, -14, 24], [4, 18, 34]].map(([a, b, g]) => `<i style="left:${a - g / 2}px;top:${b - g / 2}px;width:${g}px;height:${g}px"></i>`).join('') + (wort ? `<b>${wort}</b>` : ''); k.appendChild(s);
    [...s.children].forEach((c, i) => c.animate(c.tagName === 'B' ? [{ transform: 'translate(-50%, -50%) scale(.2) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(1.15) rotate(-8deg)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%, -50%) scale(1) rotate(-8deg)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%, -50%) scale(1) rotate(-8deg)', opacity: 0 }]
      : [{ transform: 'scale(.2)', opacity: 0.9 }, ...[0, 1, 2, 3].map(n => ({ transform: `translate(${((i + n) % 3 - 1) * 6}px, ${((i * 2 + n) % 3 - 1) * 5}px) scale(${n % 2 ? 1.12 : 0.92})`, opacity: 1 })), { transform: 'scale(1.35)', opacity: 0 }], { duration: 1150, easing: 'ease-out', fill: 'forwards' }));
    setTimeout(() => s.remove(), 1150);
  }
  async function kampf(k, stein, t, nach, weit, vor, da, warte) {
    const aus = () => { k.classList.remove('schnuppert', 'rennt', 'jubelt', 'weg'); t.style.transform = ''; }, weiter = () => da() && k.isConnected;
    const w = k.querySelector('.kd-kampf'), lauer = -30, ziel = Math.max(20, Math.abs(weit) - 52), bei = (d, x = '') => `translateX(${d * nach}px) scaleX(${nach}) ${x}`;
    t.style.transform = bei(lauer, 'scale(1.03, .9)'); k.classList.add('schnuppert'); // ducken und mit dem Po wackeln
    t.animate(Array.from({ length: 13 }, (_, i) => ({ transform: bei(lauer, `scale(1.03, ${i < 2 ? 0.96 : 0.9}) rotate(${i < 3 ? 0 : i % 2 ? 2.5 : -2.5}deg)`) })), { duration: 1300 });
    await warte(1300); if (!weiter()) return aus();
    k.classList.replace('schnuppert', 'rennt'); t.style.transform = '';
    w.animate([{ transform: bei(lauer) }, { transform: `translate(${ziel * nach * 0.55}px, -30px) scaleX(${nach}) rotate(-8deg)`, offset: 0.55 }, { transform: bei(ziel) }], { duration: 340, easing: 'ease-in', fill: 'forwards' });
    await warte(320); if (!weiter()) { w.getAnimations().forEach(a => a.cancel()); return aus(); }
    k.classList.replace('rennt', 'weg'); staub(k, 33 + (ziel + 8) * nach, 62, 'Paff!');
    stein.animate(Array.from({ length: 11 }, (_, i) => ({ transform: i === 0 || i === 10 ? 'none' : `translateX(${i % 2 ? 3 : -3}px) rotate(${i % 2 ? 1.6 : -1.6}deg)` })), { duration: 800 });
    await warte(850); w.getAnimations().forEach(a => a.cancel()); if (!weiter()) return aus();
    k.classList.replace('weg', 'jubelt'); // Sieg! Zurück an den Platz und zweimal hüpfen
    w.animate([{ transform: `translateX(${ziel * nach}px)` }, { transform: `translate(${ziel * nach * 0.5}px, -34px)`, offset: 0.17 }, { transform: 'none', offset: 0.36 }, { transform: 'scale(1.06, .92)', offset: 0.42 }, { transform: 'translateY(-22px)', offset: 0.55 }, { transform: 'scale(1.06, .92)', offset: 0.68 }, { transform: 'translateY(-18px)', offset: 0.8 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    await warte(2000); aus();
  }
  function miraText() {
    if (mira) return mira;
    const l = land, L = LAENDER[l], z = ziel(l);
    if (z) {
      const st = stat(z);
      if (st.boss) return cfg.pruefText;
      if (st.typ === 'setup') return 'Stell alle Figuren an ihren richtigen Platz!';
      const T = L.teile.find(t => !t.demo && t.id === z), titel = st.titel.replace(/ · Stufe \d+$/, '');
      if (demoDran(z)) return st.demo === true ? `Willkommen ${L.im}! Tippe auf den Stein mit dem Pfeil.` : cfg.startText && demoStein(z) === L.teile[0] ? cfg.startText : 'Jetzt zeige ich dir noch etwas. Tippe auf den leuchtenden Stein!';
      if (T && cfg.startText && l === 0 && T === L.teile[0] && !sterne(z)) return cfg.startText;
      // Das erste Fleißige ist geschafft: Flosse zeigt einmal auf sein Schiff (Mike 27.12.); ein Satz, eine Aufnahme (k2-schiff-mehr)
      if (T && z === 'k2-schlagen-laeufer' && !LAENDER[l].abs.some(a => a.schiff && a.wahl.some(w => w.ids.some(id => sterne(id))))) return 'Mehr davon gibt’s auf meinem Schiff! Oder komm zum leuchtenden Stein: „Der Läufer schlägt“.';
      if (T) return ch().id === 'k1' ? 'Weiter geht’s beim leuchtenden Stein!' : `Weiter geht es beim leuchtenden Stein: „${titel}“.`; // Kapitel 1: ein Satz, eine Aufnahme (25.12.); der Titel steht am Stein
      const erste = L.teile[0].id;
      return `Jetzt kommt ${st.typ === 'kekse' ? 'Brezels Keksblech' : st.titel === 'Pferdeäpfel' ? 'die Pferdeäpfel-Wiese' : st.typ === 'race' ? 'das Rennen' : st.titel.includes('Ziele') ? 'die Zielscheibe' : 'das Labyrinth'}. Danach geht die Brücke auf.`;
    }
    const offeneFrei = ids(l).filter(id => offen(id) && !sterne(id) && frei(id)).map(id => stat(id).titel);
    if (l === NL - 1 && CA.kapitelGeschafft(ch())) return cfg.fertigText;
    if (brueckeOffen(l)) return `Geschafft! ${torLand(l) ? 'Das Tor' : 'Die Brücke'} ist offen. Drüben wartet ${LAENDER[l + 1] ? LAENDER[l + 1].nom : cfg.weiter.nom}.` + (offeneFrei.length ? (LAENDER[l].abs.some(a => offeneFrei.includes(stat(a.id).titel) && stat(a.id).typ === 'race') ? ' Und das Rennen wartet auf dich! Es ist eine Extra-Station: freiwillig, aber für den goldenen Orden gehört es dazu.' : ' Die Abstecher mit Pfotenspuren kannst du auch noch besuchen. Sie sind Extra-Stationen: freiwillig, aber für den goldenen Orden gehören sie dazu.') : '');
    return `Dieses Land liegt noch im Nebel. Erst ${torLand(l - 1) ? 'durch das Tor' : 'über die Brücke'} davor!`;
  }

  // ---------- Bildschirme ----------
  function kopf(zurueck, titel) {
    const K = ch(), summe = I.sterneKapitel(K), max = K.stationen.length * 3;
    titel = titel.replace(/· (.+)$/, '· <span>$1</span>');
    return `<div class="kd-kopf"><button class="btn kd-zurueck" id="kd-zurueck">‹ ${zurueck}</button><div class="kd-titel">${titel}</div><div class="kd-summe">⭐ ${summe}<i> von </i>${max}</div></div>`;
  }
  async function szene() { const k = ch().id; if (!I.seen(k + '-start')) { await I.showScene(k, 'start'); I.markSeen(k + '-start'); } }
  function seite() { const app = $('#app'); app.classList.remove('station-view', 'wk-view'); app.classList.add('kd-view'); return app; }

  // Lehrkraft 18.12. (nachmittags): „Diesen Zwischenschritt braucht es nicht“ – kein Kachel-Bildschirm mehr, die Karte
  // öffnet direkt das Land, in dem das Kind gerade ist (nächste Pflichtstation), sonst das letzte offene Land.
  function aktuellesLand() { for (let l = 0; l < NL; l++) if (landOffen(l) && ziel(l)) return l; let m = 0; for (let l = 0; l < NL; l++) if (landOffen(l)) m = l; return m; }
  function start() { ansicht = 'start'; zeigeLand(aktuellesLand()); }
  function dorfKacheln() {
    ansicht = 'dorf'; mira = '';
    const app = seite();
    const kacheln = [['turm', 'Turm', 0], ['laeufer', 'Läufer', 1], ['dame', 'Dame', 2], ['koenig', 'König', 3], ['springer', 'Springer', 4], ['bauer', 'Bauer', 5], ['grund', 'Grundstellung', 6], ['pruef', 'Prüfung', 6]];
    const ziffern = { turm: '♜', laeufer: '♝', dame: '♛', koenig: '♚', springer: '♞', bauer: '♟' };
    const naechstes = (() => { for (let l = 0; l < NL; l++) if (ziel(l)) return l; return -1; })();
    app.innerHTML = `<div class="kd">${kopf('Landkarte', 'Kapitel 1 · Katzendorf')}<div class="kd-dorf"><h1>Welche Figur lernst du kennen?</h1><p>Jede Figur hat ihr eigenes Land. Tippe auf eine offene Figur, dann geht es los.</p><div class="kd-kacheln">` +
      kacheln.map(([k, name, l]) => {
        const auf = landOffen(l), list = k === 'grund' ? ['k1-aufstellung'] : k === 'pruef' ? ['k1-boss'] : ids(l).filter(id => !stat(id).bonus);
        const fertig = list.filter(id => sterne(id)).length, pflicht = list.filter(id => !frei(id)).length;
        const zeile = !auf ? '🔒 noch zu' : list.every(id => sterne(id) || frei(id)) && fertig ? '✓ geschafft' : `${fertig} von ${list.length} Stationen`;
        const symb = ziffern[k] ? `<span class="kd-fig">${ziffern[k]}</span>` : `<span class="kd-fig kd-fig-svg">${SYMBOL[k]}</span>`;
        return `<button type="button" class="kd-kachel${auf ? '' : ' zu'}${l === naechstes && (k !== 'pruef' || ziel(6) === 'k1-boss') && (k !== 'grund' || ziel(6) === 'k1-aufstellung') ? ' jetzt' : ''}" data-land="${l}" ${auf ? '' : 'aria-disabled="true"'} data-pflicht="${pflicht}">${symb}<b>${name}</b><small>${zeile}</small></button>`;
      }).join('') + '</div></div></div>';
    $('#kd-zurueck').addEventListener('click', CA.showHome);
    app.querySelectorAll('.kd-kachel').forEach(b => b.addEventListener('click', () => { if (!b.classList.contains('zu')) zeigeLand(+b.dataset.land); }));
    window.scrollTo(0, 0);
    szene();
  }

  function zeigeLand(l, opts = {}) {
    const vorher = ansicht === 'land' ? land : null;
    ansicht = 'land'; land = Math.max(0, Math.min(NL - 1, l)); wackel = null; aktiv = api;
    mira = opts.ankunft ? `Willkommen ${LAENDER[land].im}! ${ANKUNFT[land]}` : opts.mira || '';
    const app = seite();
    app.innerHTML = `<div class="kd">${kopf('Landkarte', ch().titel + ' · ' + LAENDER[land].name)}<div class="kd-fenster"><div class="kd-rahmen"><div class="kd-welt"></div></div></div>
      <div class="kd-mira"><span class="avatar" style="${window.kopfStil((window.SPRECHER || {})[cfg.sprecher], true)}">${esc(window.kopfText((window.SPRECHER || {})[cfg.sprecher], true))}</span><div class="kd-blase"><b>${esc(((window.SPRECHER || {})[cfg.sprecher] || {}).name || 'Meisterin Mira')}</b><p id="kd-mira">${esc(miraText())}</p></div></div></div>`;
    $('#kd-zurueck').addEventListener('click', () => CA.showHome());
    if (ch().id === 'k2') window.HafenKlang?.karte(app.querySelector('.kd'));
    app.querySelector('.kd-welt').addEventListener('click', klick);
    if (!sparsam()) app.querySelector('.kd-welt').innerHTML = welt(); // sonst zeichnet passe() gleich im richtigen Format
    passe(vorher);
    const von = opts.von && landVon(opts.von) === land ? stelle(opts.von, true) : null; // erst nach passe(): dann steht das Format fest
    // Lehrkraft 21.12.: Nach einem Stein läuft das Kätzchen sichtbar zum nächsten Stein (oder zur Brücke)
    const k = app.querySelector('.kd-katze'), [nx, ny] = katzenStelle(land);
    if (von && !opts.still && k && k.animate && (von[0] !== nx || von[1] !== ny)) {
      const dx = von[0] - nx, dy = von[1] - ny;
      try { k.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 34}px)`, offset: 0.5 }, { transform: 'translate(0, 0)' }], { duration: 1100, easing: 'ease-in-out', delay: 250, fill: 'backwards' }); } catch (e) { }
    }
    window.scrollTo(0, 0); sprich(miraText());
    szene(); neugier();
  }
  function welt() {
    stufenStellen();
    let h = boden();
    LAENDER.forEach((L, i) => { if (format === 'quer' || i === land) h += `<span class="kd-land-name${L.bild || L.tafel && !lang() ? ' tafel' : ''}" style="left:${px(L.label[0], i)}px;top:${py(L.label[1], i)}px"><b>${L.name}</b><small>${L.sub}</small></span>`; });
    if (!cfg.bucht) h += `<span class="kd-land-name kd-hafen" style="${hoch() ? `left:16px;top:${NL * HH + 60}px` : `left:${NL * LW + 30}px;top:20px`}"><b>${cfg.weiter.name}</b><small>${cfg.weiter.kap}</small></span>`;
    LAENDER.forEach((L, i) => { L.abs.forEach(A => { h += abstecher(A, i); }); L.teile.forEach(T => { h += steine(T, i); }); });
    h += (cfg.extra ? cfg.extra(lang() && LG.bank ? bankplatz : undefined, lang() ? [LW, HH, LG.wachen] : null) : '') + bruecken() + katze();
    for (let l = 0; l < NL; l++) if (!landOffen(l)) h += `<span class="kd-nebel" style="${hoch() ? `left:0;width:${LW}px;top:${l * HH + 64}px;height:${l === NL - 1 ? HH + 136 : HH}px` : `left:${l * LW + 64}px;width:${l === NL - 1 ? LW + 136 : LW}px;height:${HH}px`}"></span>`;
    return h;
  }
  // Größe: ein Land füllt die Breite (höchstens so hoch, dass Mira darunter passt); auf schmalen Handys wird gescrollt
  function passe(vorher) {
    const app = $('#app'), fenster = app.querySelector('.kd-fenster'), rahmen = app.querySelector('.kd-rahmen'), w = app.querySelector('.kd-welt');
    if (!fenster) return;
    if (cfg.geo && fenster.clientWidth) return passeGeo(vorher, app, fenster, rahmen, w);
    if (cfg.lang && fenster.clientWidth) {
      // Hochkant: genommen wird die Anordnung mit den größeren Booten. Am Handy füllt sie die Breite, nach unten rollt die Seite wie gewohnt; auf dem Tablet passt alles auf einmal hinein
      const A = cfg.lang, B = fenster.clientWidth, kopfH = (app.querySelector('.kd-kopf') || {}).offsetHeight || 64, miraH = (app.querySelector('.kd-mira') || {}).offsetHeight || 110, steht = window.innerHeight > window.innerWidth;
      const frei = window.innerHeight - kopfH - miraH, sl = steht && B < 700 ? Math.max(B / A.LW * (A.mindest || 1), Math.min(B / A.LW, frei / A.HH)) : Math.min(1.2, B / A.LW, frei / A.HH) /* Handy: etwas kleiner, wenn dadurch alles ohne Scrollen passt (Mike 27.12.) */, sq = Math.max(B < 700 ? 0 : 0.55, Math.min(1.15, B / 1080, (window.innerHeight - 184) / 756)), an = steht && sl * A.gr * (A.vorzug || 1) > sq * 68;
      // Quer und Laptop: die breite Anordnung füllt das ganze Fenster und passt samt Sprechblase ohne Rollen hinein
      const MI = app.querySelector('.kd-mira'), platz = Math.max(220, MI && MI.getBoundingClientRect().top < kopfH - 4 ? window.innerHeight - kopfH : frei); // Handy quer: die Sprechblase sitzt in der Kopfzeile
      const C = !steht && cfg.breit, sb = C ? Math.min(1.7, B / C.LW, platz / C.HH) : 0, weit = !!C && sb * C.gr * (1 + Math.min(C.wachs || 0, Math.max(0, platz / sb / C.HH - 1) / 2)) >= Math.min(sq, 1.15) * 68, bw = weit ? B / sb : 0, bh = weit ? platz / sb : 0;
      const neu = an ? 'lang' + Math.round(B / sl) + (A.randY ? ',' + Math.round(frei / sl) : '') : weit ? 'breit' + [bw, bh].map(Math.round) : 'quer';
      if ((w.dataset.format || (lang() ? '' : 'quer')) !== neu) { if (weit) setzeLang(C, bw, bh); else setzeLang(an && A, B / sl, frei / sl); neuZeichnen(); w.dataset.format = neu; }
      w.classList.toggle('lang', an || weit); w.classList.toggle('breit', weit); w.classList.toggle('eng', an && !!A.eng); app.querySelector('.kd').classList.toggle('kd-lang', an);
      if (weit) { groesse = sb; rahmen.style.width = Math.min(B, LW * sb) + 'px'; rahmen.style.height = HH * sb + 'px'; w.style.transform = `scale(${sb})`; return; }
      if (an) {
        groesse = sl; rahmen.style.width = LW * sl + 'px'; rahmen.style.height = HH * sl + 'px'; w.style.transform = `scale(${sl})`;
        const k = app.querySelector('.kd-katze'); if (k && HH * sl > frei + 4) setTimeout(() => { if (aktiv === api && k.isConnected) window.scrollTo(0, Math.max(0, parseFloat(k.style.top) * sl + 60 - frei / 2)); }, 0);
        return;
      }
    }
    // Sichtbar ist das Land mit einem Rand links und rechts, damit beide Brücken ganz zu sehen sind
    const RAND = cfg.bucht ? 0 : 80, SICHT = cfg.bucht ? 1080 : LW + 2 * RAND;
    const B = fenster.clientWidth || SICHT, schmal = B < 700, H = (window.innerHeight || 900) - 64 - (schmal ? 190 : 120);
    // Handy hochkant: lieber größer und seitlich wischen, als alles winzig in die Breite zu quetschen (Kapitel 2 bis 4)
    const s = schmal ? Math.max(0.55, Math.min(0.85, H / HH)) : Math.max(0.55, Math.min(1.15, B / SICHT, H / HH));
    groesse = s;
    rahmen.style.width = SICHT * s + 'px'; rahmen.style.height = HH * s + 'px';
    const ziel = l => `translateX(${-(l * LW - RAND) * s}px) scale(${s})`;
    schiebe(ziel, vorher, w);
    // Auf schmalen Bildschirmen: zur Katze scrollen
    const k = app.querySelector('.kd-katze');
    if (k && SICHT * s > B) fenster.scrollLeft = Math.max(0, (parseFloat(k.style.left) - land * LW + RAND) * s - B / 2);
  }
  function schiebe(ziel, vorher, w) {
    if (vorher != null && vorher !== land && w.animate) {
      w.style.transform = ziel(land);
      try { w.animate([{ transform: ziel(vorher) }, { transform: ziel(land) }], { duration: 650, easing: 'ease-in-out' }); } catch (e) { }
    } else w.style.transform = ziel(land);
  }
  // Kapitel 1: das Format nehmen, in dem die Steine am größten sind; ein Land passt immer ganz ins Fenster
  function passeGeo(vorher, app, fenster, rahmen, w) {
    const B = fenster.clientWidth, kopfH = (app.querySelector('.kd-kopf') || {}).offsetHeight || 64, m = app.querySelector('.kd-mira'), niedrig = window.innerHeight < 480;
    const H = Math.max(220, window.innerHeight - kopfH - (niedrig || !m ? 0 : m.offsetHeight));
    const wahl = ['hoch', 'flach'].map(f => { const F = FORMATE[f], sb = f === 'hoch' ? F.LW : F.LW + 2 * UFER, sh = f === 'hoch' ? F.HH + 2 * UFER : F.HH; return { f, sb, sh, s: Math.min(1.2, B / sb, H / sh) }; })
      .sort((a, b) => b.s * FORMATE[b.f].gr - a.s * FORMATE[a.f].gr)[0];
    const s = wahl.s; groesse = s;
    // Rest der Fläche mit Boden füllen statt mit leerem Rand
    const F = FORMATE[wahl.f], H0 = wahl.f === 'hoch', breite = wahl.f === 'quer' ? 0 : Math.round(Math.min(F.LW * 1.5, B / s - (H0 ? 0 : 2 * UFER))), hoehe = wahl.f === 'quer' ? 0 : Math.round(Math.min(F.HH * 1.5, H / s - (H0 ? 2 * UFER : 0)));
    const neu = [wahl.f, breite, hoehe].join();
    if (w.dataset.format !== neu) { setzeFormat(wahl.f, breite, hoehe); neuZeichnen(); w.dataset.format = neu; w.className = 'kd-welt f-' + wahl.f; }
    const sicht = hoch() ? [LW, HH + 2 * UFER] : [LW + 2 * UFER, HH];
    rahmen.style.width = Math.min(B, sicht[0] * s) + 'px'; rahmen.style.height = sicht[1] * s + 'px';
    // Vor dem ersten Land gibt es kein Ufer: dort beginnt das Bild am Rand des Landes
    const ziel = l => (hoch() ? `translate(0px, ${-(l * HH - UFER) * s}px)` : `translate(${-(l * LW - UFER) * s}px, 0px)`) + ` scale(${s})`;
    fenster.style.background = LAENDER[land].tint; 
    schiebe(ziel, vorher, w);
  }
  function wackle(id, text) {
    wackel = id; mira = text; neuZeichnen(); sprich(text);
    setTimeout(() => { if (wackel === id) { wackel = null; const e = document.querySelector('.kd-welt .wackeln'); if (e) e.classList.remove('wackeln'); } }, 450);
  }
  function sprich(t) { const S = window.STIMME, e = $('#kd-mira'); if (!S || !e) return; const id = S.zu(t, cfg.sprecher); if (id) e.dataset.spruch = id; S.spiele(id); }
  function neuZeichnen() {
    const w = document.querySelector('.kd-welt'); if (!w) return;
    if (sparsam()) BILDER.setze(w, welt(), nah, kulissen); else w.innerHTML = welt();
    const m = $('#kd-mira'); if (m) m.textContent = miraText();
  }
  // Bilder sparsam laden (js/bilder.js): zuerst das gezeigte Land, dann die Kulissen seiner Stationen, dann die anderen Länder
  const sparsam = () => !!window.BILDER && !!cfg.geo && !!(document.querySelector('.kd-fenster') || document.documentElement).clientWidth;
  function nah(e) { // 0 = im gezeigten Land oder an seinem Rand zu sehen, sonst Abstand in Ländern
    const svg = e.localName !== 'img', H = hoch(), mass = H ? HH : LW; let a, b;
    if (svg) { a = +e.getAttribute(H ? 'y' : 'x'); b = a + +e.getAttribute(H ? 'height' : 'width'); }
    else { let o = e; while (o.parentElement) o = o.parentElement; a = parseFloat(H ? o.style.top : o.style.left); b = a + (parseFloat(H ? o.style.height : o.style.width) || 80); }
    if (!(b >= a)) return 0; const von = land * mass - UFER, bis = (land + 1) * mass + UFER;
    return b < von ? (von - b) / mass + .01 : a > bis ? (a - bis) / mass + .01 : 0;
  }
  const kulissen = () => { const S = ids(land).map(stat).filter(Boolean).sort((x, y) => !!sterne(x.id) - !!sterne(y.id)); return [...new Set(S.map(s => CA.kulisse(ci, s)))].flatMap(BILDER.kulisse); };
  // Schon im Zimmer vorausladen: Startgeschichte, das Land, in dem es weitergeht, und seine Kulissen
  function vorab() {
    if (!sparsam() || document.querySelector('.kd-welt')) return; const alt = land; land = aktuellesLand(); setzeFormat(window.innerHeight > window.innerWidth ? 'hoch' : 'flach', 0, 0);
    const k = ch().id, T = I.seen(k + '-start') ? [] : ((window.STORY || {})[k] || {}).start || [];
    BILDER.vorrat([...T.map(p => `bilder/${p.bild}.webp?v=1`), ...BILDER.adressen(welt(), nah), ...kulissen()]); land = alt;
  }
  function klick(e) {
    const b = e.target.closest('[data-kd],[data-kdb]'); if (!b) return;
    if (b.dataset.kdb != null) return bruecke(+b.dataset.kdb);
    if (ch().id === 'k2' && b.matches('.boot, .kd-schiff')) window.HafenKlang?.spiel('boot'); // das angetippte Boot knarzt und schaukelt
    const kd = b.dataset.kd, id = ohneDemo(kd), l = landVon(id);
    if (!landOffen(l)) return wackle(kd, 'Dieses Land liegt noch im Nebel. Erst ' + (torLand(l - 1) ? 'durch das Tor' : 'über die Brücke') + '!');
    if (!offen(id)) return wackle(kd, LAENDER[l].abs.some(a => a.id === id) ? 'Dieser Abstecher öffnet sich, wenn du den Weg davor geschafft hast.' : 'Dieser Stein ist noch zu. Erst der leuchtende Stein!');
    if (istDemo(kd)) return CA.openStation(ci, idx(id), { vorfuehrung: true });
    if (demoDran(id)) return wackle(id, `Schau dir zuerst den Stein mit dem Pfeil an: „${stat(id).demoTitel}“.`);
    const T = LAENDER[l].teile.find(t => !t.demo && t.id === id);
    if (T && !sterne(id) && b !== b.parentNode.querySelector(`.kd-stein[data-kd="${id}"]`)) return wackle(id, 'Fang beim ersten Stein an! Die Station hat mehrere Runden, und jeder Stein ist eine Runde.');
    if (T && T.stufen && T.stufen.length > 1 && T.stufen.every(x => sterne(x))) return stufenWahl(T);
    const W = LAENDER[l].abs.find(a => a.id === id && a.wahl); if (W && !(W.beben && !W.wahl.some(w => sterne(w.ids[0])))) return figurenWahl(W); // Erdbeben: beim ersten Mal gleich los
    CA.openStation(ci, idx(id));
  }
  // Alle Stufen geschafft: Welche noch einmal?
  function stufenWahl(T) {
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${esc(T.titel || stat(T.stufen[0]).titel)}"><h3>${esc(T.titel || stat(T.stufen[0]).titel)}</h3><p>Alles geschafft! Welche Stufe willst du noch einmal spielen?</p><div class="kd-wahl">${T.stufen.map((id, k) => `<button class="btn" data-stufe="${id}">Stufe ${(!T.steine && stat(id).stufe) || k + 1} <span class="stars">${STERN(sterne(id))}</span></button>`).join('')}</div><button class="btn" data-zu="1">Zurück zur Karte</button></div>`;
    o.addEventListener('click', e => { const b = e.target.closest('[data-stufe],[data-zu]'); if (!b && e.target !== o) return; o.remove(); if (b && b.dataset.stufe) CA.openStation(ci, idx(b.dataset.stufe)); });
    document.body.appendChild(o); const b = o.querySelector('button'); if (b) b.focus();
  }
  // Flosses Schiff (24.12.): erst die Figur wählen, dann geht es mit ihrer nächsten offenen Stufe weiter
  const matrosen = A => A.wahl.map(w => ({ name: w.name, da: w.ids.filter(id => sterne(id)).length, von: w.ids.length, auf: offen(w.ids[0]) }));
  function figurenWahl(A) {
    const los = k => { const w = A.wahl[k], n = A.beben || A.paar ? w.ids[0] : w.ids.find(id => !sterne(id)); if (n) CA.openStation(ci, idx(n)); else stufenWahl({ stufen: w.ids, titel: `${A.name}: ${w.name}` }); };
    if (A.schiff && window.SCHIFF) return SCHIFF.zeige({ name: A.name, figuren: matrosen(A), waehle: los });
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${esc(A.name)}"><h3>${esc(A.name)}</h3><p>${A.paar ? A.paar.frage : A.beben ? 'Welches Beben möchtest du spielen?' : 'Mit welcher Figur willst du weiterüben? Mit jeder Stufe wird es schwerer.'}</p><div class="kd-wahl">${A.wahl.map((w, k) => {
      const da = w.ids.filter(id => sterne(id)).length, auf = offen(w.ids[0]);
      return `<button class="btn" data-figur="${k}"${auf ? '' : ' disabled style="opacity:.55"'}>${auf ? '' : '🔒 '}${esc(w.name)} ${da === w.ids.length ? `<span class="stars">${STERN(Math.min(...w.ids.map(sterne)))}</span>` : `<small>${A.beben || A.paar ? 'noch nicht geschafft' : `${da} von ${w.ids.length}`}</small>`}</button>`;
    }).join('')}</div><button class="btn" data-zu="1">Zurück zur Karte</button></div>`;
    o.addEventListener('click', e => {
      const b = e.target.closest('[data-figur],[data-zu]'); if (!b && e.target !== o) return;
      o.remove(); if (!b || !b.dataset.figur) return;
      los(+b.dataset.figur);
    });
    document.body.appendChild(o); const b = o.querySelector('button:not([disabled])'); if (b) b.focus();
  }
  // Mira sagt genau, was vor der Brücke noch fehlt (25.12.); alle Sätze stehen im Sprechbuch (karte-fehlt-…)
  function fehltNoch(l) {
    const F = ids(l).filter(id => !sterne(id) && !frei(id)), t = F.length === 1 ? stat(F[0]).titel : '';
    const was = /Labyrinth/.test(t) ? 'das ' + t : /-Disco$/.test(t) ? 'die ' + t : /^(Der|Die|Das) /.test(t) ? t[0].toLowerCase() + t.slice(1) : `„${t}“`;
    return (t ? `Nur noch ${was}, dann ` : `Noch ${['', '', 'zwei', 'drei', 'vier', 'fünf'][F.length] || F.length} Stationen, dann `) + (torLand(l) ? 'geht das Tor auf!' : 'geht’s über die Brücke!');
  }
  let geht = false; // das Kätzchen läuft gerade durch das Tor
  function durchsTor(i) {
    const k = document.querySelector('#app .kd-katze'), [mx, my] = torMitte(i), weiter = () => { geht = false; zeigeLand(i + 1, { ankunft: true }); };
    if (!k || !k.animate) return weiter(); let ruhe = false; try { ruhe = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { } if (ruhe) return weiter();
    const dx = mx - 33 - parseFloat(k.style.left), dy = my - 92 - parseFloat(k.style.top); geht = true;
    k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 12}px)`, offset: 0.3 }, { transform: `translate(${dx}px, ${dy}px)`, offset: 0.6 }, { transform: `translate(${dx}px, ${dy - 14}px) scale(.6)`, opacity: 0 }], { duration: 760, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(weiter, 760);
  }
  function bruecke(i) {
    if (geht) return;
    if (land === i + 1) return zeigeLand(i, { mira: `Zurück ${LAENDER[i].im}. Hier kannst du alles noch einmal spielen.` });
    if (land !== i) return;
    if (!brueckeOffen(i)) return wackle('b' + i, i === NL - 1 ? `Erst die Prüfung, dann geht es ${cfg.weiter.zum}.` : ziel(i) ? fehltNoch(i) : torLand(i) ? 'Das Tor ist noch zu.' : 'Die Brücke ist noch zu.');
    if (i === NL - 1) { CA.showHome(); return; }
    if (torHier(i) && torOffen(i)) return durchsTor(i);
    zeigeLand(i + 1, { ankunft: true });
  }
  // Nach einer Stufe der Matrosen: zurück auf die Karte und gleich ans Schiff, damit man das neue Teil sieht
  function schiff(id) { const A = LAENDER.flatMap(L => L.abs).find(a => a.schiff && (a.wahl || []).some(w => w.ids.includes(id))); if (!A || !window.SCHIFF) return false; zeige(id); figurenWahl(A); return true; }
  // Aufruf von außen: Karte beim Land einer Station zeigen
  function zeige(id, opts = {}) { zeigeLand(landVon(id), opts); }
  // ---------- für die Übergänge (js/buehne.js, 24.12.) ----------
  const teil = id => LAENDER[landVon(id)].teile.find(t => !t.demo && (t.id === id || (t.stufen || []).includes(id)));
  const steinEl = id => { if (istDemo(id)) return document.querySelector(`#app .kd-stein[data-kd="${id}"]`); const T = teil(id) || LAENDER[landVon(id)].abs.find(a => a.id === id || (a.wahl || []).some(w => w.ids.includes(id))); return T ? document.querySelector(`#app .kd-stein[data-kd="${T.id}"], #app .kd-abs[data-kd="${T.id}"]`) : null; };
  const steinNr = id => { const T = teil(id); return T && T.nr ? T.nr[0] : ''; };
  // Stück des gemalten Wegs zwischen zwei Steinen, in Kartenpunkten; null, wenn einer nicht am Weg liegt
  function wegZwischen(a, b) {
    const l = landVon(ohneDemo(a)), A = stelle(a, true), B = stelle(b); if (!A || !B || landVon(ohneDemo(b)) !== l || LAENDER[l].sprung) return null;
    const W = P(l, LAENDER[l].weg), ort = ([x, y]) => {
      let best = null, vor = 0;
      W.slice(1).forEach(([x2, y2], i) => {
        const [x1, y1] = W[i], dx = x2 - x1, dy = y2 - y1, n = Math.hypot(dx, dy) || 1, q = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (n * n))), p = [x1 + dx * q, y1 + dy * q], ab = Math.hypot(p[0] - x, p[1] - y);
        if (!best || ab < best.ab) best = { ab, p, i, d: vor + n * q }; vor += n;
      });
      return best;
    };
    const s = ort(P(l, [A])[0]), e = ort(P(l, [B])[0]); if (s.ab > 60 || e.ab > 60) return null; const vorwaerts = s.d <= e.d, [u, v] = vorwaerts ? [s, e] : [e, s];
    const pts = [u.p, ...W.slice(u.i + 1, v.i + 1), v.p]; return vorwaerts ? pts : pts.reverse();
  }
  // Das Kätzchen hüpft auf dem Weg vom gespielten Stein zu seinem Platz; Rückgabe: Dauer in ms (0 = es sitzt schon dort)
  function laufe(k, vonId, L, warte, max = 800) {
    const z = ziel(land), a = stelle(vonId, true), e = katzenStelle(land); if (!k || !a || (a[0] === e[0] && a[1] === e[1])) return 0;
    const weg = z ? wegZwischen(vonId, z) : null, len = weg ? weg.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - weg[i][0], p[1] - weg[i][1]), 0) : 0, nah = weg && len < 700, bilder = [];
    if (nah) {
      // Das Kätzchen sitzt neben seinem Stein, und zwar dort, wo Platz ist: Dieser Abstand wandert auf dem Weg mit
      const neben = p => { const [kx, ky] = katzenPlatz(p, land); return [kx - px(p[0], land), ky - py(p[1], land)]; }, oa = neben(a), oe = neben(e);
      const [ex, ey] = weg[weg.length - 1], n = Math.max(2, Math.round(len / 75));
      const bei = d => { for (let i = 1; i < weg.length; i++) { const [p, q] = [weg[i - 1], weg[i]], s = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d <= s || i === weg.length - 1) { const t = s ? Math.min(1, d / s) : 0; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; } d -= s; } return weg[0]; };
      for (let j = 0; j <= 2 * n; j++) { const [x, y] = bei(len * j / (2 * n)); const t = j / (2 * n); bilder.push({ transform: `translate(${x - ex + (oa[0] - oe[0]) * (1 - t)}px, ${y - ey + (oa[1] - oe[1]) * (1 - t) - (j % 2 ? 20 : 0)}px)`, easing: j % 2 ? 'ease-in' : 'ease-out' }); }
    } else { const dx = px(a[0], land) - px(e[0], land), dy = py(a[1], land) - py(e[1], land); bilder.push({ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 34}px)` }, { transform: 'none' }); }
    const dauer = nah ? Math.min(max, 260 + len * 1.7) : max;
    L.spiel(k, bilder, { delay: warte, duration: dauer, easing: 'linear' }); return dauer;
  }
  const anderesLand = (a, b) => landVon(a) !== landVon(b);
  let zeitgeber = null;
  window.addEventListener('resize', () => { clearTimeout(zeitgeber); zeitgeber = setTimeout(() => { if (aktiv === api && ansicht === 'land' && document.querySelector('.kd-welt')) passe(); }, 150); });

  return Object.assign(api, { vorab, torSchritt, torHier, pflichtStein: id => !frei(id), knapp: !!cfg.wappen, male: neuZeichnen, dorf: start, start, dorfKacheln, aktuellesLand, land: zeigeLand, schiff, zeige, steinEl, steinNr, zielStein: l => { const z = ziel(l); return z ? (demoDran(z) ? DEMO + z : z) : null; }, wegZwischen, laufe, anderesLand, landVon, LAENDER, ziel, brueckeOffen, landOffen, groesse: () => groesse, format: () => format, masse: f => { setzeFormat(f); return LAENDER.map((L, l) => ({ R: belegt(l).map(([x, y, b, h]) => [x - (hoch() ? 0 : l * LW), y - (hoch() ? l * HH : 0), b, h]), W: P(l, L.weg).map(([x, y]) => [x - (hoch() ? 0 : l * LW), y - (hoch() ? l * HH : 0)]), LW, HH })); }, ci });
  }

  CA.katzendorf = karte({ ci: 0, geo: GEO_K1, wappen: ['laeufer', 'dame', 'koenig', 'springer', 'bauer', 'dorfplatz'], LAENDER: LAENDER_K1, ANKUNFT: ANKUNFT_K1, sprecher: 'mira',
    weiter: { name: 'Mäusehafen', kap: 'Kapitel 2', zum: 'zum Mäusehafen', nom: 'der Mäusehafen' },
    pruefText: 'Jetzt kommt die Prüfung! Dafür gibt es deinen ersten Orden.',
    fertigText: 'Du kennst alle Figuren! Über die Brücke geht es zum Mäusehafen.' });

  // ---------- Kapitel 2: Hafenkarte (Lehrkraft 22.12.: „identisch wie Kapitel 1 vom Aufbau“) ----------
  // Gleiche Länder, Farben und Gangart-Wege wie im Katzendorf, nur am Hafen: Je Figur erst „… schlägt“, dann „Der fleißige …“.
  // Beim Springer kommen die Pferdeäpfel mit Schlagen dazu. Am Hafenplatz: Felder zählen, die Extra-Station und die Prüfung.
  const k2 = CA.KAPITEL.findIndex(c => c.id === 'k2');
  if (k2 >= 0) {
    // Lehrkraft 23.12.: eine Karte für den ganzen Hafen nach dem Entwurf von Johannes (Bucht, Steg, 14 Steine). Jeder Stein ist eine
    // Station; ihre Stufen (seit 22.12. einzelne Aufgaben mit eigenen Sternen) stehen als Punkte darüber und kommen nacheinander dran.
    const K2 = CA.KAPITEL[k2].stationen, STEINE = [];
    K2.filter(s => !s.bonus).forEach(s => { const b = window.STEIN_VON(s), t = STEINE.find(x => x.basis === b); if (t) t.stufen.push(s.id); else STEINE.push({ basis: b, s, stufen: [s.id] }); });
    // Die Stufen 2 bis 5 der fleißigen Stationen sind freiwillig und liegen gemeinsam auf Flosses Schiff (Mike 27.12.; Stufe 1 ist die letzte Runde im Boot der Figur)
    const FLEISS = [];
    K2.filter(s => s.bonus && s.basis).forEach(s => { let w = FLEISS.find(x => x.basis === s.basis); if (!w) FLEISS.push(w = { basis: s.basis, name: s.gruppe, ids: [] }); w.ids.push(s.id); });
    // Johannes 25.12.: drei Reihen statt vier. Der Steg endet mit der Prüfung am Ufer und geht direkt in die Brücke über. An der Ecke unten
    // links zweigt die Anlegestelle für Flosses Schiff ab, im freien Wasser darunter liegt das Seepferdchen-Duell.
    const R1 = 214, R2 = 372, R3 = 526, WEG = [[60, R1], [848, R1], [848, R2], [34, R2], [34, R3], [935, R3]], X4 = [170, 370, 570, 760]; // die senkrechten Stücke liegen ganz außen, damit kein Boot und kein Name darauf liegt; Bild dazu: hafen-steg
    // Seit 27.12. neun Boote: vier, drei und zwei (die Prüfung zuletzt); Bilder aus tools/hafen-neu/boote-ruhig.py
    const ORT = [...X4.map(x => [x, R1]), [710, R2], [440, R2], [170, R2], [340, R3], [700, R3]], BOOT_H = [0.6763, 0.6275, 0.6534, 0.6656, 0.6824, 0.5786, 0.5786, 0.7008, 0.8122], BOOT_Y = [0.0, 12.646, 24.498, 36.86, 49.553, 61.245, 71.966, 84.602, 100.0];
    const HAFEN = { name: 'Mäusehafen', im: 'im Mäusehafen', nom: 'der Mäusehafen', sub: 'Hier lernst du mit allen Figuren schlagen.', tint: '#8CC4EA', muster: 'keins', strasse: ['#B8A27E', '#E9D8B4'], label: [40, 84], figur: 'die Figuren', aus: R3, steg: true, stegBild: 'hafen-steg',
      gruppen: ['Schlagen', 'Turm', 'Läufer', 'Dame', 'König', 'Springer', 'Bauer', 'Felder zählen', 'Extra: Seepferdchen', 'Prüfung'], weg: WEG,
      teile: STEINE.map((t, i) => ({ id: t.stufen[0], stufen: t.stufen, steine: [[ORT[i][0] - 20, ORT[i][1] + (t.s.boss ? 16 : 28)]], pfosten: [ORT[i][0] + 46, ORT[i][1]], nr: t.s.boss ? undefined : [String(i + 1)],
        symbol: t.s.boss ? 'pruef' : undefined, nb: 150, ortBild: { bild: 'hafen-boote', breite: t.s.boss ? 2.11 : 1.58, seite: BOOT_H[i], y: BOOT_Y[i], stand: 4 } })),
      abs: [{ id: 'k2-aepfel', form: 'aepfel', bild: 'karte-seepferdchen', v: 3, name: 'Seepferdchen-Duell', box: [496, 620, 230, 200], wege: [], pfad: ['hafen-trittsteine', 407, 696, 106] },
        ...(FLEISS.length ? [{ id: FLEISS[0].ids[0], form: 'fleiss', name: 'Flosses fleißige Matrosen', schiff: true, kai: true, box: [38, 592, 310, 216], anleger: [[34, R3], [34, 742], [180, 742]], wege: [], wahl: FLEISS }] : [])] };
    // Hochkant (Johannes 27.12., seit neun Booten kürzer): drei Reihen zu drei Booten, unten Flosses Schiff und die Seepferdchen-Insel. Wer hier etwas verschiebt, muss bilder/hafen-hoch.webp neu bauen (tools/hafen-neu/hoch.py)
    const Q = [90, 260, 438], XL = [146, 312, 478], OL = [...XL.map(x => [x, Q[0]]), ...XL.slice().reverse().map(x => [x, Q[1]]), [132, Q[2]], [264, Q[2]], [406, Q[2]]];
    const HAFEN_LANG = { bild: 'hafen-hoch', gemalt: true, LW: 600, HH: 830, gr: 88, podest: 1.72, breit: 1120, rand: 260, randY: 120, mindest: .86, schildX: 462, aus: Q[2], label: [0, -900], weg: [[50, Q[0]], [574, Q[0]], [574, Q[1]], [26, Q[1]], [26, Q[2]], [590, Q[2]]],
      teile: STEINE.map((t, i) => [[OL[i][0] - 26, OL[i][1] + (t.s.boss ? 26 : 36)], [OL[i][0] + 60 - (i === 6 ? 4 : 0), OL[i][1]], [134, 156, 170][i - 6]]),
      abs: [{ box: [376, 640, 206, 184] }, { box: [38, 570, 310, 216], anleger: [[26, Q[2]], [26, 710], [180, 710]], kaiY: 597 }] };
    // Breit für Laptop und Tablet quer (Mike 27.12.): zwei lange Stege, oben fünf Boote, unten drei und das Prüfungsboot. Sie beginnen links am Ufer und führen dorthin zurück, rechts Flosses Schiff und die Seepferdchen-Insel.
    // Wer hier etwas verschiebt, muss bilder/hafen-breit.webp neu bauen (tools/hafen-neu/breit.py)
    const B1 = 92, B2 = 266, OB = [...[0, 1, 2, 3, 4].map(k => [280 + k * 188, B1]), [1026, B2], [820, B2], [610, B2], [372, B2]];
    const HAFEN_BREIT = { bild: 'hafen-breit', gemalt: true, LW: 1500, HH: 440, gr: 84, podest: 2.1, boot: 1.9, breit: 2020, rand: 260, randY: 230, schildX: 12, aus: B2, label: [0, -400], weg: [[170, B1], [1118, B1], [1118, B2], [170, B2]],
      teile: STEINE.map((t, i) => [[OB[i][0] - 24, OB[i][1] + (t.s.boss ? 21 : 36)], [OB[i][0] + (t.s.boss ? 78 : 72), OB[i][1]], 184]),
      abs: [{ box: [1236, 6, 228, 204] }, { box: [1130, 226, 310, 216], anleger: [[1118, B2], [1118, 366], [1270, 366]], kaiY: 253 }] };
    const LAENDER_K2 = [HAFEN];
    const naechstes = CA.KAPITEL[k2 + 1];
    CA.maeusehafen = karte({ ci: k2, LAENDER: LAENDER_K2, sprecher: 'flosse', bucht: 'hafen-bucht', wasser: true, schildX: 925, lang: HAFEN_LANG, breit: HAFEN_BREIT, ANKUNFT: [''],
      weiter: naechstes ? { name: naechstes.name.replace(/^Die |^Der |^Das /, ''), kap: naechstes.titel, zum: 'zur ' + naechstes.name.replace(/^Die /, ''), nom: naechstes.name.charAt(0).toLowerCase() + naechstes.name.slice(1) }
        : { name: 'Landkarte', kap: '', zum: 'zur Landkarte', nom: 'die Landkarte' },
      startText: 'Ahoi! Willkommen in meinem Hafen. Hier lernst du schlagen. Tippe auf den leuchtenden Stein!',
      pruefText: 'Alle Pfoten an Deck! Jetzt kommt meine Prüfung. Schaffst du sie, gehört dir der zweite Orden.',
      fertigText: 'Donnerwetter! Du schlägst mit allen Figuren. Über die Brücke geht es weiter.' });
  }
  // ---------- Kapitel 3: Arena-Karte (Lehrkraft 23.12.2026) ----------
  // Sandplatz von oben, sechs Steine, zwei Extra-Stationen (Katzenkick, Tatze im Tor), rechts das Tor zum Königshof. Auf der Bank oben sitzen die Katzen, die schon zuschauen.
  const k3 = CA.KAPITEL.findIndex(c => c.id === 'k3');
  if (k3 >= 0) {
    const HOCH = [377, 367, 367, 367, 367], ORT = [[215, 320], [440, 320], [665, 320], [800, 452], [560, 452], [530, 612]], P3 = CA.KAPITEL[k3].stationen.filter(s => !s.bonus);
    const BUEHNE = ['k3-bauernschlacht', 'k3-damejagd', 'k3-tuerme', 'k3-springer', 'k3-koenige'], bn = s => BUEHNE.indexOf(s.id); // welches Bild (arena-stein-1 bis -5) zu welcher Station gehört, unabhängig von der Reihenfolge
    const ARENA = { name: 'Katzenarena', im: 'in der Katzenarena', nom: 'die Katzenarena', sub: 'Hier spielst du deine ersten Partien.', tint: '#F0D3A0', muster: 'keins', strasse: ['#B8743C', '#E6B36C'], label: [345, 172], figur: 'die Figuren', aus: 440, schritte: true,
      gruppen: [...new Set(CA.KAPITEL[k3].stationen.map(s => s.gruppe))], weg: [[215, 320], [800, 320], [800, 452], [345, 452], [345, 612], [530, 612]],
      teile: P3.map((s, i) => ({ id: s.id, steine: [ORT[i]], nr: s.boss ? undefined : [String(i + 1)], symbol: s.boss ? 'pruef' : undefined, ortBild: s.boss ? { bild: 'karte-podest', breite: 1.9, seite: 390 / 420, stand: 'neu1' } : { bild: 'arena-stein-' + (bn(s) + 1), breite: 1.7, seite: HOCH[bn(s)] / 440, stand: 'neu1' } })), // Johannes 26.12.: gemalte Holzbühnen, die Prüfung ist ein Siegerpodest
      abs: [{ id: 'k3-kick', form: 'kick', bild: 'karte-katzenkick', v: 2, name: 'Katzenkick', box: [98, 440, 232, 226], wege: [[[345, 548], [318, 548]]] }, { id: 'k3-torwart', form: 'kick', bild: 'karte-torwart', v: 5, name: 'Tatze im Tor', box: [694, 526, 216, 202], wege: [[[616, 610], [708, 610]]], paar: { frage: 'Willst du halten oder stürmen?', wort: 'Spielen' }, wahl: [{ name: 'Tatze im Tor', ids: ['k3-torwart'] }, { name: 'Du stürmst', ids: ['k3-sturm'] }] }] };
    // Hochkant (Johannes 27.12.): zwei Bühnen je Reihe, unten die beiden Tore. Das Tor zum Königshof sitzt im Bild auf der Höhe von AQ[2] (tools/arena-neu/hoch.py)
    const AQ = [198, 368, 540], ARENA_LANG = { bild: 'arena-hoch', halb: true, rasen: [130, 196, 340], LW: 600, HH: 930, gr: 84, randY: 70, streck: 1, mindest: .77, breit: 1080, rand: 240, schildR: 134, podest: 1.7, bank: [[62, 262], [75, 215], [97, 170], [130, 128], [180, 98], [230, 80], [280, 73], [340, 68], [480, 64], [600, 64], [700, 67], [780, 72], [850, 88], [905, 118], [945, 158], [975, 210], [992, 262]], aus: AQ[2] + 4, label: [0, -900], weg: [[160, AQ[0]], [440, AQ[0]], [440, AQ[1]], [160, AQ[1]], [160, AQ[2]], [330, AQ[2]]],
      teile: [[[160, AQ[0]], undefined, 200], [[440, AQ[0]]], [[440, AQ[1]]], [[160, AQ[1]]], [[148, AQ[2]]], [[338, AQ[2]]]], abs: [{ box: [82, 640, 206, 198], wege: [] }, { box: [310, 640, 204, 196], wege: [] }] };
    // Breit für Laptop und Tablet quer (Mike 27.12.): zwei Reihen zu drei Bühnen, rechts die beiden Tore, links das Tor zum Königshof. Bild: tools/arena-neu/breit.py
    const AB = [154, 340], ARENA_BREIT = { bild: 'arena-breit', LW: 1560, HH: 470, gr: 84, boot: 1.8, podest: 1.62, breit: 1600, rand: 20, randY: 260, scheiben: [160, 310], streck: .55, rasen: [640, 300], bank: [16, 66], wachs: .24, schildX: 4, aus: 235, label: [0, -900],
      weg: [[340, AB[0]], [1060, AB[0]], [1060, AB[1]], [160, AB[1]], [160, 235], [40, 235]],
      teile: [[340, AB[0]], [640, AB[0]], [940, AB[0]], [940, AB[1]], [640, AB[1]], [340, AB[1] - 8]].map(p => [p, undefined, 250]), abs: [{ box: [1112, 88, 196, 190], wege: [] }, { box: [1300, 184, 196, 190], wege: [] }] };
    CA.arenakarte = karte({ ci: k3, LAENDER: [ARENA], sprecher: 'tatze', bucht: 'arena-schachrasen', neugier: true, tor: 'Tor', schildX: 948, ANKUNFT: [''], lang: ARENA_LANG, breit: ARENA_BREIT, extra: o => (window.ARENA_KARTE ? window.ARENA_KARTE(o) : ''),
      weiter: { name: 'Königshof', kap: 'Kapitel 4', zum: 'zum Königshof', nom: 'der Königshof' },
      startText: 'Willkommen in der Katzenarena! Noch schaut kaum jemand zu. Tippe auf den leuchtenden Stein und zeig, was du kannst!',
      pruefText: 'Jetzt spielst du gegen mich! Ein König und acht Bauern für jeden. Gewinnst du, bekommst du den nächsten Orden.',
      fertigText: 'Was für ein Spiel, die Tribüne tobt! Durch das Tor geht es weiter zum Königshof.' });
  }
  // ---------- Kapitel 4: Schlosskarte (Lehrkraft 24.12.2026) ----------
  // Schlosshof von oben, elf Steine, zwei Bonuskarten mit je zwei Übungen, dazu die Königsjagd, rechts das Tor zum Mattturm; vor der unteren Mauer stehen die Wachen.
  const k4 = CA.KAPITEL.findIndex(c => c.id === 'k4');
  if (k4 >= 0) {
    const ORT = [[150, 288], [290, 288], [430, 288], [570, 288], [710, 288], [710, 444], [524, 444], [337, 444], [150, 444], [150, 604], [318, 604], [492, 598]], P4 = CA.KAPITEL[k4].stationen.filter(s => !s.bonus);
    // Gemalte Steine (Johannes 27.12.): ein Sammelbild mit zwölf Teilen untereinander, Höhen und Lagen kommen aus tools/hof-steine/steine.py
    const HOF_H = [0.9337, 1.0051, 0.977, 0.8878, 0.8214, 0.9413, 0.773, 0.9311, 0.8265, 0.9286, 0.8571, 0.9541], HOF_Y = [0.0, 9.497, 19.664, 29.308, 37.978, 46.739, 55.311, 63.997, 72.63, 81.72, 90.44, 100.0], steinBild = i => ({ bild: 'hof-steine', breite: i === 11 ? 1.95 : 1.62, seite: HOF_H[i], y: HOF_Y[i], stand: 1 });
    const HOF = { name: 'Königshof', im: 'am Königshof', nom: 'der Königshof', sub: 'Schach! Hier geht es um den König.', tint: '#DDD0E8', muster: 'keins', strasse: ['#6A4696', '#B79AD6'], label: [408, 98], tafel: true, figur: 'den König', aus: 434, schritte: true,
      gruppen: [...new Set(CA.KAPITEL[k4].stationen.map(s => s.gruppe))], weg: [[150, 288], [710, 288], [710, 444], [150, 444], [150, 604], [492, 604]],
      teile: [{ id: P4[0].id, demo: true, steine: [ORT[0]], nb: 132, nr: ['▶'], ortBild: steinBild(0) }, ...P4.map((s, i) => ({ id: s.id, steine: [ORT[i + 1]], nb: i < 4 ? 132 : undefined, nr: s.boss ? undefined : [String(i + 1)], symbol: s.boss ? 'pruef' : undefined, ortBild: steinBild(i + 1) }))], // ▶ zuerst: die Vorführung zum Angreifen (Johannes 27.12.)
      // Je zwei Übungen teilen sich eine Bonuskarte mit Auswahl, wie „Tatze im Tor“ und „Du stürmst“ (Johannes 27.12.)
      abs: [{ id: 'k4-geben1', form: 'sicher', bild: 'karte-hofbonus', v: 2, teil: 0, name: 'Schach geben', box: [764, 176, 186, 190], wege: [[[738, 424], [800, 366]]], paar: { frage: 'Willst du in Ruhe üben oder gegen die Uhr spielen?', wort: 'Übungen' }, wahl: [{ name: 'Sicheres Schach', ids: ['k4-geben1'] }, { name: 'Blitz: Schach geben', ids: ['k4-blitz1'] }] },
        { id: 'k4-raus2', form: 'wege', bild: 'karte-hofbonus', v: 2, teil: 1, name: 'Raus aus dem Schach', box: [594, 482, 196, 186], wege: [[[548, 604], [622, 604]]], paar: { frage: 'Willst du in Ruhe üben oder gegen die Uhr spielen?', wort: 'Übungen' }, wahl: [{ name: 'Finde alle Wege', ids: ['k4-raus2'] }, { name: 'Blitz: Raus aus dem Schach', ids: ['k4-blitz2'] }] },
        { id: 'k4-jagd', form: 'jagd', bild: 'karte-hofbonus', v: 2, teil: 2, name: 'Königsjagd', box: [800, 484, 176, 184], wege: [[[742, 458], [846, 526]]] }] };
    // Hochkant (Johannes 27.12., abends kürzer, damit am Handy alles ohne Scrollen passt): je drei Steine nebeneinander, die Prüfung neben dem Tor links, unten die Bonusbilder und die Wachen. Bild und Maße: tools/hof-steine/hoch.py 1080 690
    const HQ = [190, 354, 518, 690], HX = [128, 300, 472], HOF_LANG = { bild: 'hof-hoch', halb: true, links: true, eng: true, LW: 600, HH: 1080, gr: 84, boot: 1.45, breit: 1080, rand: 240, randY: 40, streck: 1, mindest: .8, spreizen: .6, schnitt: 100, kante: 140, vorzug: 1.12, schildX: 2, podest: 1.7, aus: 690, label: [0, -900], weg: [[HX[0], HQ[0]], [HX[2], HQ[0]], [HX[2], HQ[1]], [HX[0], HQ[1]], [HX[0], HQ[2]], [508, HQ[2]], [508, HQ[3]], [-240, HQ[3]]],
      teile: [...HX.map(x => [x, HQ[0]]), ...HX.slice().reverse().map(x => [x, HQ[1]]), ...HX.map(x => [x, HQ[2]]), [508, HQ[3]], [368, HQ[3]], [216, HQ[3]]].map(([x, y], i) => [[x, y], undefined, i > 8 ? 146 : 168]),
      abs: [{ box: [46, 800, 166, 164], wege: [] }, { box: [217, 800, 166, 164], wege: [] }, { box: [388, 800, 166, 164], wege: [] }] };
    // Breit für Laptop und Tablet quer (Mike 27.12.): zwei Reihen zu sechs Steinen, rechts die drei Bonusbilder, links das Tor zum Mattturm, unten die Wachen. Bild: tools/hof-steine/breit.py
    const HB = [172, 378], HOF_BREIT = { bild: 'hof-breit', LW: 1800, HH: 540, gr: 84, boot: 1.6, podest: 1.85, breit: 1840, rand: 20, randY: 260, scheiben: [200, 340], streck: .6, wachs: .24, wachen: 68, schildX: 4, aus: 270, label: [0, -900],
      weg: [[290, HB[0]], [1352, HB[0]], [1352, HB[1]], [166, HB[1]], [166, 270], [30, 270]],
      teile: [...[0, 1, 2, 3, 4, 5].map(k => [290 + k * 190, HB[0]]), ...[5, 4, 3, 2, 1, 0].map(k => [290 + k * 190, HB[1] - (k ? 0 : 6)])].map(p => [p, undefined, 190]),
      abs: [{ box: [1392, 92, 186, 184], wege: [] }, { box: [1572, 186, 186, 178], wege: [] }, { box: [1392, 284, 186, 180], wege: [] }] };
    CA.schlosskarte = karte({ ci: k4, LAENDER: [HOF], sprecher: 'koenigin', bucht: 'hof-karte', krone: true, tor: 'Tor', schildX: 948, ANKUNFT: [''], lang: HOF_LANG, breit: HOF_BREIT, extra: (o, lang) => (window.HOF_KARTE ? window.HOF_KARTE(lang) : ''),
      weiter: { name: 'Mattturm', kap: 'Kapitel 5', zum: 'zum Mattturm', nom: 'der Mattturm' },
      startText: 'Willkommen an meinem Hof! Meine Wachen sind völlig durcheinander. Tippe auf den leuchtenden Stein und hilf ihnen!',
      pruefText: 'Jetzt prüfe ich dich persönlich: Gib dreimal Schach und rette dreimal deinen König.',
      fertigText: 'Meine Wachen wissen Bescheid, dank dir! Durch das Tor geht es weiter zum Mattturm.' });
  }
  // Vorausladen, sobald das Zimmer da ist oder der Vorspann fertig geladen hat (vorher gehört die Leitung dem Film)
  if (window.BILDER && !CA.kapitelGeschafft(CA.KAPITEL[0])) { const uhr = setInterval(() => {
    const v = document.querySelector('.vorspann video'), film = !!v && v.duration > 0 && v.buffered.length > 0 && v.buffered.end(v.buffered.length - 1) > v.duration - .5;
    if (document.querySelector('.kd-welt')) return clearInterval(uhr); if (film || (!v && document.querySelector('#app .zimmer'))) { clearInterval(uhr); CA.katzendorf.vorab(); }
  }, 500); }
  CA.karten = { 0: CA.katzendorf };
  if (CA.schlosskarte) CA.karten[CA.schlosskarte.ci] = CA.schlosskarte;
  if (CA.arenakarte) CA.karten[CA.arenakarte.ci] = CA.arenakarte;
  if (CA.maeusehafen) CA.karten[CA.maeusehafen.ci] = CA.maeusehafen;
})();
