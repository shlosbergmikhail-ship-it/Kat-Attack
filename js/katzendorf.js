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
      abs: [{ id: 'k1-turm2', form: 'bild', bild: 'karte-lorenbahn', name: 'Lorenrennen', box: [612, 196, 262, 276], wege: [[[700, 170], [700, 262]]] }] },
    { name: 'Läufer-Land', im: 'im Läufer-Land', nom: 'das Läufer-Land', sub: 'Hier gehen alle Wege schräg.', tint: '#ECE8D2', muster: 'schraeg', strasse: ['#B9B08A', '#E2DCB8'], label: [90, 690], bild: 'land-laeufer', belag: 'erde',
      figur: 'den Läufer', gruppen: ['Läufer'], aus: 360,
      weg: [[60, 170], [150, 170], [250, 270], [350, 170], [450, 270], [550, 370], [650, 470], [760, 360], [940, 360]],
      // Lehrkraft 22.12.: Stein 3 ein Labyrinth (hell, hell, dunkel), Stein 4 die Katzen-Disco
      teile: steinFolge(['k1-laeufer1', 'k1-laeufer1b', 'k1-laeufer-lab', 'k1-laeufer-disco'], [[150, 170], [250, 270], [350, 170], [450, 270], [550, 370]], 'lab_raute', [null, 'lab_raute', 'disco']),
      abs: [{ id: 'k1-laeufer2', form: 'bild', bild: 'karte-seilbahn', name: 'Seilbahnrennen', box: [690, 68, 215, 268], wege: [[[908, 360], [880, 290]]] }] },
    { name: 'Damen-Land', im: 'im Damen-Land', nom: 'das Damen-Land', sub: 'Gerade und schräg, so weit sie will.', tint: '#F1E2EA', muster: 'stern', strasse: ['#C29AAE', '#EBD3DF'], label: [70, 88], bild: 'land-dame', belag: 'marmor',
      figur: 'die Dame', gruppen: ['Dame'], aus: 640,
      weg: [[60, 360], [150, 360], [270, 240], [450, 240], [570, 120], [750, 120], [870, 240], [870, 640], [940, 640]],
      teile: steinFolge(['k1-dame1', 'k1-dame1b', 'k1-dame2', 'k1-dame2d'], [[150, 360], [270, 240], [450, 240], [570, 120], [750, 120]], 'lab'),
      abs: [{ id: 'k1-dame-rennen', form: 'bild', bild: 'karte-karussell', name: 'Karussellrennen', box: [595, 372, 215, 356], wege: [[[870, 560], [806, 560]]] }] },
    { name: 'Königs-Land', im: 'im Königs-Land', nom: 'das Königs-Land', sub: 'Immer nur ein Schritt.', tint: '#E6E4F2', muster: 'punkte', strasse: ['#A7A2C6', '#DCD9EE'], label: [90, 88], bild: 'land-koenig', belag: 'platten',
      figur: 'den König', gruppen: ['König'], aus: 180, schritte: true,
      weg: [[60, 640], [150, 640], [260, 560], [370, 560], [480, 480], [590, 480], [700, 400], [860, 400], [860, 180], [940, 180]],
      // Lehrkraft 22.12.: Stein 2 „Zum Thron!“, Stein 3 Hindernisse, Stein 4 ein Labyrinth (hell, hell, dunkel)
      teile: steinFolge(['k1-koenig1', 'k1-koenig-thron', 'k1-koenig1b', 'k1-koenig3'], [[150, 640], [260, 560], [370, 560], [480, 480], [590, 480]], 'lab', ['thron', null, 'lab']),
      abs: [{ id: 'k1-koenig2', form: 'bild', bild: 'karte-schnecke', name: 'Schneckenrennen', box: [655, 462, 290, 330], wege: [[[780, 400], [780, 520]]] }] },
    { name: 'Springer-Wiese', im: 'auf der Springer-Wiese', nom: 'die Springer-Wiese', sub: 'Hier wird im L gesprungen.', tint: '#E3EFD8', muster: 'punkte', strasse: ['#9DBB7E', '#D6E7C4'], label: [600, 88], bild: 'land-springer', belag: 'erde',
      figur: 'den Springer', gruppen: ['Springer'], aus: 540, sprung: true,
      weg: [[60, 180], [150, 180], [270, 240], [330, 360], [450, 420], [570, 480], [690, 540], [940, 540]],
      // Lehrkraft 21.12.: ▶0+1 Fische, 2 Ziele, 3 Parken, 4 Pferderennen; Brezels Buchstabenkekse als Extra-Station daneben
      teile: steinFolge(['k1-springer1', 'k1-springer2', 'k1-springer-parken', 'k1-pferderennen'], [[150, 180], [270, 240], [330, 360], [450, 420], [570, 480]], null, ['ziel', 'park', 'renn']),
      // Lehrkraft 24.12.: Brezels Backhaus als gezeichnetes Gebäude statt Kasten (A.bild); antippen öffnet die Buchstabenkekse
      abs: [{ id: 'k1-kekse', form: 'kekse', bild: 'karte-backhaus', box: [678, 160, 240, 334], wege: [[[798, 540], [798, 494]]] }] },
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
      abs: [{ id: 'k1-erdbeben', form: 'beben', bild: 'karte-erdbeben', box: [90, 226, 262, 262], wege: [] },
        { id: 'k1-nachbeben', form: 'nachbeben', bild: 'karte-nachbeben', box: [90, 506, 262, 262], wege: [] }] }
  ];
  // Lehrkraft 24.12.2026 („Responsive Design“, „die Steinbuttons sind zu klein, zu viele Leerflächen“): Kapitel 1 hat drei Formate.
  // hoch = Handy und Tablet hochkant (die Länder liegen untereinander, die Brücke unten), flach = quer und Laptop, quer = der frühere Aufbau (Grundmaße).
  // Genommen wird, was die Steine am größten zeigt; gewischt wird nicht mehr. Böden und Gebäude: tools/karten-boden.py. haus = [x, y, Breite]. st = Steine in Reihenfolge der teile.
  const FORMATE = { quer: { LW: 1000, HH: 756, oben: 64, gr: 68 }, hoch: { LW: 600, HH: 720, oben: 0, gr: 108 }, flach: { LW: 1060, HH: 420, oben: 0, gr: 98 } };
  const GEO_K1 = {
    hoch: [
      { haus: [352, 462, 248], weg: [[100, 125], [500, 125], [500, 318], [300, 318], [300, 720]], st: [[100, 125], [300, 125], [500, 125], [500, 318], [300, 318]], aus: 300, label: [16, 262], abs: [[18, 422, 236, 244, [[[300, 560], [250, 560]]]]] },
      { haus: [372, 470, 228], weg: [[300, 0], [300, 20], [195, 125], [100, 125], [235, 260], [370, 125], [505, 260], [240, 525], [435, 720]], st: [[100, 125], [235, 260], [370, 125], [505, 260], [370, 395]], aus: 435, label: [16, 372], abs: [[8, 418, 218, 248, [[[262, 548], [215, 590]]]]] },
      { haus: [345, 452, 250], weg: [[435, 0], [435, 65], [495, 125], [105, 125], [280, 300], [485, 300], [300, 485], [300, 720]], st: [[495, 125], [300, 125], [105, 125], [280, 300], [485, 300]], aus: 300, label: [16, 236], abs: [[22, 358, 220, 308, [[[300, 610], [236, 610]]]]] },
      { haus: [2, 72, 232], weg: [[300, 0], [300, 125], [490, 125], [490, 295], [300, 295], [300, 355], [110, 355], [110, 560], [170, 620], [170, 720]], st: [[300, 125], [490, 125], [490, 295], [300, 325], [110, 355]], aus: 170, label: [16, 46], abs: [[238, 418, 340, 248, [[[170, 640], [250, 620]]]]] },
      { haus: [392, 66, 200], weg: [[170, 0], [170, 60], [110, 125], [300, 215], [490, 125], [490, 125], [490, 125]], st: [[110, 125], [300, 215], [490, 308], [300, 412], [110, 500]], aus: 200, label: [330, 58], abs: [[340, 424, 236, 242, [[[172, 612], [348, 612]]]]] },
      { haus: [262, 118, 338], weg: [[200, 0], [200, 62], [102, 62], [102, 534], [470, 534], [470, 720]], st: [[102, 108], [102, 258], [102, 400], [282, 534], [470, 534]], nb: { 4: 112 }, aus: 470, label: [338, 58], abs: [] },
      { weg: [[470, 0], [470, 355], [165, 355], [165, 720]], st: [[470, 135], [165, 450]], aus: 165, label: [16, 262], abs: [[40, 58, 280, 250, []], [300, 410, 280, 250, []]] }
    ],
    flach: [
      { haus: [752, 40, 205], weg: [[90, 105], [90, 290], [255, 290], [255, 105], [420, 105], [420, 290], [1000, 290]], st: [[90, 105], [90, 290], [255, 290], [255, 105], [420, 105]], aus: 290, label: [500, 318], abs: [[510, 14, 230, 228, [[[624, 290], [624, 244]]]]] },
      { haus: [268, 8, 172], weg: [[0, 290], [100, 290], [235, 155], [370, 290], [505, 155], [640, 290], [1000, 290]], st: [[100, 290], [235, 155], [370, 290], [505, 155], [640, 290]], aus: 290, label: [14, 12], abs: [[708, 12, 236, 232, [[[826, 290], [826, 246]]]]] },
      { haus: [24, 20, 240], weg: [[0, 290], [285, 290], [455, 120], [625, 120], [795, 290], [1000, 290]], st: [[100, 290], [285, 290], [455, 120], [625, 120], [795, 290]], aus: 290, label: [390, 320], abs: [[822, 2, 178, 220, [[[911, 290], [911, 224]]]]] },
      { haus: [330, 2, 285], weg: [[0, 290], [100, 290], [180, 235], [260, 235], [340, 290], [430, 290], [510, 235], [600, 235], [680, 290], [1000, 290]], st: [[100, 290], [255, 235], [420, 290], [595, 235], [755, 290]], aus: 290, label: [14, 12], abs: [[788, 4, 212, 210, [[[894, 290], [894, 216]]]]] },
      { haus: [508, 2, 170], weg: [[0, 290], [90, 290], [90, 290], [90, 290]], st: [[90, 290], [240, 215], [390, 140], [505, 290], [655, 215]], aus: 290, label: [14, 12], abs: [[756, 4, 232, 234, [[[872, 290], [872, 240]]]]] },
      { haus: [560, 2, 370], weg: [[0, 290], [1000, 290]], st: [[95, 290], [270, 290], [445, 290], [620, 290], [795, 290]], aus: 290, label: [14, 12], abs: [] },
      { haus: [838, 8, 160], weg: [[0, 290], [1000, 290]], st: [[110, 290], [740, 290]], aus: 290, label: [14, 12], abs: [[205, 40, 240, 218, []], [440, 14, 220, 214, []]] }
    ]
  };
  // Springer: der Weg springt von Stein zu Stein
  GEO_K1.hoch[4].weg = [[170, 0], [110, 125], [300, 215], [490, 308], [300, 412], [110, 500], [200, 665], [200, 720]];
  GEO_K1.flach[4].weg = [[0, 290], [90, 290], [240, 215], [390, 140], [505, 290], [655, 215], [800, 290], [1000, 290]];
  // Lehrkraft 24.12. („grüne Fläche monoton, attraktiver, aber nicht überladen“): gemalte Kleinigkeiten je Land (bilder/deko-*.webp, tools/deko.py)
  // [Breite, Breite durch Höhe]; wohin sie kommen, rechnet deko() aus: nur auf freie Stellen, nie auf Wege, Steine oder Namen
  const DEKO = { mohn: [92, 1.47], margeriten: [60, 1.15], busch: [74, 1.11], fass: [74, 1.00], baum: [88, 0.79], steine: [88, 1.65], korb: [62, 0.87], stumpf: [74, 1.19], lavendel: [74, 1.06], gras: [62, 0.85], mauer: [104, 1.72], blumen: [86, 1.35],
    geranien: [66, 0.94], laterne: [38, 0.52], rosen: [76, 1.07], brunnen: [80, 1.06], heu: [76, 1.08], sonnen: [84, 0.99], kuerbis: [76, 1.48], karre: [84, 1.18], zaun: [92, 1.23], fahne: [54, 0.71], kisten: [76, 0.98], kugel: [54, 0.64] };
  const DEKO_K1 = [['baum', 'mauer', 'steine', 'geranien', 'laterne', 'gras', 'busch', 'margeriten'], ['fass', 'baum', 'mohn', 'korb', 'lavendel', 'margeriten', 'stumpf', 'gras'], ['rosen', 'kugel', 'lavendel', 'brunnen', 'margeriten', 'geranien', 'mohn', 'busch'],
    ['fahne', 'kugel', 'brunnen', 'margeriten', 'laterne', 'busch', 'steine', 'lavendel'], ['baum', 'heu', 'margeriten', 'zaun', 'blumen', 'stumpf', 'mohn', 'gras'], ['sonnen', 'heu', 'kuerbis', 'karre', 'gras', 'blumen', 'baum', 'mohn'], ['karre', 'laterne', 'kisten', 'baum', 'geranien', 'brunnen', 'kugel', 'margeriten']];
  const ANKUNFT_K1 = ['', 'Hier gehen alle Wege schräg, genau wie der Läufer zieht.', 'Die Dame zieht gerade und schräg, darum gibt es hier beide Wege.',
    'Hier geht man immer nur einen Schritt, wie der König.', 'Hier wird im L gesprungen!', 'Hier geht es nur nach vorn, wie beim Bauern.', 'Jetzt kommen alle Figuren zusammen.'];

  // Lehrkraft 22.12.: Kapitel 2 bekommt eine Karte im selben Aufbau. Darum baut karte(cfg) eine Karte für ein beliebiges
  // Kapitel; die Daten (Länder, Texte, Sprecher) kommen aus cfg. Das Katzendorf verhält sich genau wie vorher.
  let aktiv = null; // die Karte, die gerade zu sehen ist (für das Anpassen der Größe)
  function karte(cfg) {
  const { ci, LAENDER, ANKUNFT } = cfg, NL = LAENDER.length, api = {};
  // Format der Karte (siehe FORMATE): px/py rechnen Landkoordinaten in die Welt um; ex, ey = Rand links und oben, wenn mehr Platz ist, als das Land braucht
  let format = 'quer', LW = 1000, HH = 756, OBEN = 64, GR = cfg.geo ? FORMATE.quer.gr : 68, ex = 0, ey = 0;
  const UFER = 50; // so viel vom Bach ist an den Rändern zu sehen
  const hoch = () => format === 'hoch', px = (x, l) => (hoch() ? x + ex : x + l * LW + ex), py = (y, l) => y - OBEN + ey + (hoch() ? l * HH : 0);
  const P = (l, pts) => pts.map(([x, y]) => [format === 'flach' && (x === 0 || x === 1000) ? (l + x / 1000) * LW : px(x, l), hoch() && (y === 0 || y === 720) ? (l + y / 720) * HH : py(y, l)]); // Wege am Rand reichen immer bis zur Brücke
  if (cfg.geo) cfg.geo.quer = LAENDER.map(L => ({ weg: L.weg, st: L.teile.map(T => T.steine[0]), aus: L.aus, label: L.label, abs: L.abs.map(A => [...A.box, A.wege]) }));
  function setzeFormat(f, breite, hoehe) {
    const F = FORMATE[f]; format = f; HH = Math.max(F.HH, hoehe || 0); ey = (HH - F.HH) / 2; OBEN = F.oben; GR = F.gr;
    LW = Math.max(F.LW, breite || 0); ex = (LW - (f === 'hoch' ? 600 : 1000)) / 2;
    cfg.geo[f].forEach((g, l) => { const L = LAENDER[l]; L.weg = g.weg; L.aus = g.aus; L.label = g.label; L.haus = g.haus;
      L.teile.forEach((T, k) => { T.steine = [g.st[k]]; T.nb = (g.nb || {})[k]; }); L.abs.forEach((A, k) => { A.box = g.abs[k].slice(0, 4); A.wege = g.abs[k][4]; }); });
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
  // Lehrkraft 24.12.: drei Fassungen zum Vergleichen: deko (Gegenstände), relief (Terrassen um den Weg), wellen (gemalte Geländekanten); tools/karten-relief.py
  let BODEN = 'deko'; try { BODEN = localStorage.getItem('kat-boden') || 'deko'; } catch (e) { /* kein Speicher */ }
  function boden_(v) { BODEN = v; try { localStorage.setItem('kat-boden', v); } catch (e) { /* kein Speicher */ } if (aktiv === api && ansicht === 'land') neuZeichnen(); }
  // Was in einem Land schon belegt ist, als Rechtecke [x, y, b, h] in Weltkoordinaten: Steine mit Sternen, Namen, Abstecher, Gebäude, Schild
  function belegt(l, ohne) {
    const L = LAENDER[l], R = [];
    L.teile.forEach((T, k) => { const [x, y] = T.steine[0], g = T.symbol === 'pruef' ? GR * 1.41 : HECKE[T.symbol] ? GR * 1.5 : GR, X = px(x, l), Y = py(y, l), t = T.demo ? stat(T.id).demoTitel : stat(T.id).titel, zwei = t.length > 17 || !!T.nb, nb = Math.min(T.nb || NB(), t.length * (hoch() ? 11 : 10));
      if (!(ohne && ohne[0] === x && ohne[1] === y)) R.push([X - g / 2, Y - GR / 2, g, GR + 12]);
      R.push([X - nb / 2, Y + GR / 2 + 12, nb, (zwei ? 50 : 28) + (HECKE[T.symbol] ? 14 : 0)]); if (!T.demo && !(ohne && !sterne(T.id))) R.push([X - 42, Y - GR / 2 - 28, 84, 26]); });
    L.abs.forEach(A => R.push([px(A.box[0], l), py(A.box[1], l), A.box[2], A.box[3]]));
    if (L.haus) R.push([px(L.haus[0], l), py(L.haus[1], l), L.haus[2], L.haus[2] * .9]);
    if (!hoch()) R.push([px(L.label[0], l), py(L.label[1], l) - 10, 210, 70], [(l + 1) * LW - 170, py(L.aus, l) - 40, 170, 105]);
    return R;
  }
  const dekoFertig = {}, dekoOrte = {};
  // Hochkant wird immer im Grundmaß gerechnet und dann verschoben: So steht jedes Bäumchen jedes Mal am selben Platz
  function deko(l) {
    if (!hoch()) return dekoRechnen(l, [format, LW, HH, l].join());
    const alt = [LW, HH, ex, ey]; LW = 600; HH = 720; ex = ey = 0; const s = dekoRechnen(l, 'hoch,' + l); [LW, HH, ex, ey] = alt;
    dekoOrte[[format, LW, HH, l].join()] = dekoOrte['hoch,' + l].map(([x, y, b, h]) => [x + ex, y + ey + l * (HH - 720), b, h]);
    return `<g transform="translate(${ex} ${ey + l * (HH - 720)})">${s}</g>`;
  }
  function dekoRechnen(l, key) {
    if (dekoFertig[key]) return dekoFertig[key];
    const X0 = hoch() ? 0 : l * LW, Y0 = hoch() ? l * HH : 0, R = belegt(l), W = P(l, LAENDER[l].weg), da = [], rand = 58;
    if (LAENDER[l].sprung) for (let i = W.length - 3; i >= 1; i--) { const [x1, y1] = W[i], [x2, y2] = W[i + 1], c = [(x1 + x2) / 2, Math.min(y1, y2) - 60]; W.splice(i + 1, 0, ...[.2, .4, .6, .8].map(t => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * c[0] + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * c[1] + t * t * y2])); }
    LAENDER[l].abs.forEach(A => A.wege.forEach(([p, q]) => W.push(null, [px(p[0], l), py(p[1], l)], [px(q[0], l), py(q[1], l)])));
    const vomWeg = (x, y) => { let m = 1e9; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i]; if (!a || !b) continue; const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); } return m; };
    let z = l * 977 + 13; const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647;
    // auf großen Flächen etwas mehr, aber nie überladen
    const anzahl = hoch() ? 7 : Math.max(7, Math.min(12, Math.round(LW * HH / 80000)));
    for (let n = 0; n < anzahl; n++) {
      const name = DEKO_K1[l][n % DEKO_K1[l].length], [b, v] = DEKO[name], h = b / v; let best = null;
      const xa = X0 + (hoch() ? 8 : l ? rand : 4 - UFER), xe = X0 + LW - (hoch() ? 8 : rand) - b, ya = Y0 + (hoch() ? (l ? rand : 6 - UFER) : 6), ye = Y0 + HH - (hoch() ? rand : 6) - h;
      for (let x = xa; x <= xe; x += 13) for (let y = ya; y <= ye; y += 13) {
        if (R.some(q => x < q[0] + q[2] + 7 && x + b + 7 > q[0] && y < q[1] + q[3] + 5 && y + h + 5 > q[1])) continue;
        const mx = x + b / 2, my = y + h / 2; if (vomWeg(mx, my) < 24 + Math.max(b, h) / 2) continue;
        const frei = Math.min(260, ...da.map(d => Math.hypot(d[0] - mx, d[1] - my))), g = frei + zufall() * 70; if (!best || g > best[0]) best = [g, x, y, mx, my, frei];
      }
      if (best && best[5] > 85) { da.push([best[3], best[4]]); R.push([best[1], best[2], b, h]); da[da.length - 1].bild = [name, Math.round(best[1]), Math.round(best[2]), b, Math.round(h)]; }
    }
    // weiche helle und dunkle Stellen im Boden, dazu Grasbüschel und Blümchen
    let s = ''; for (let k = 0; k < 9; k++) s += `<ellipse cx="${Math.round(X0 + zufall() * LW)}" cy="${Math.round(Y0 + zufall() * HH)}" rx="${Math.round(90 + zufall() * 110)}" ry="${Math.round(45 + zufall() * 55)}" fill="url(#kd-${k % 2 ? 'hell' : 'schatten'})"/>`;
    const farben = [['#fff', '#F2B33D'], ['#fff', '#F2B33D'], ['#F7D6E2', '#B8406A'], ['#EFE9FF', '#7A5FC0'], ['#fff', '#F2B33D'], ['#FFE9A8', '#C0562B'], ['#fff', '#D2453A']][l];
    for (let k = 0; k < anzahl * 5; k++) {
      const x = Math.round(X0 + 14 + zufall() * (LW - 28)), y = Math.round(Y0 + (hoch() ? 60 : 12) + zufall() * (HH - (hoch() ? 120 : 24)));
      if ((!hoch() && (x < X0 + 60 || x > X0 + LW - 60)) || vomWeg(x, y) < 32 || R.some(q => x > q[0] - 9 && x < q[0] + q[2] + 9 && y > q[1] - 9 && y < q[1] + q[3] + 9)) continue;
      s += k % 3 ? `<path d="M${x - 7} ${y}q1 -8 -3 -12M${x - 2} ${y}q0 -10 1 -16M${x + 3} ${y}q1 -8 6 -11" fill="none" stroke="#4A5A1E" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>`
        : `<g transform="translate(${x} ${y})" stroke="#6B4A2C" stroke-opacity=".5" stroke-width=".8"><g fill="${farben[0]}"><circle cy="-4.200" r="3.100"/><circle cx="4" cy="-1.300" r="3.100"/><circle cx="2.500" cy="3.400" r="3.100"/><circle cx="-2.500" cy="3.400" r="3.100"/><circle cx="-4" cy="-1.300" r="3.100"/></g><circle r="2.400" fill="${farben[1]}"/></g>`;
    }
    da.sort((a, b) => a.bild[2] + a.bild[4] - b.bild[2] - b.bild[4]).forEach(({ bild: [n, x, y, b, h] }) => { s += `<ellipse cx="${x + b / 2}" cy="${y + h - 3}" rx="${b * .46}" ry="${Math.max(5, b * .1)}" fill="#3A2A10" opacity=".2"/><image href="bilder/deko-${n}.webp?v=2" x="${x}" y="${y}" width="${b}" height="${h}"/>`; });
    dekoOrte[key] = da.map(d => d.bild.slice(1)); return (dekoFertig[key] = s);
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
      <pattern id="kd-marmor" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#F6E3E3"/><path d="M18 0L36 18L18 36L0 18Z" fill="#E6B7C2" stroke="#C98FA0" stroke-width="1.5"/></pattern>
      <pattern id="kd-platten" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#9A93B8"/><rect x="2" y="2" width="36" height="36" rx="7" fill="#DEDAEC"/><path d="M8 9h12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></pattern>
      <radialGradient id="kd-hell"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".34"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient><radialGradient id="kd-schatten"><stop offset="0" stop-color="#5A5A18" stop-opacity=".2"/><stop offset="1" stop-color="#5A5A18" stop-opacity="0"/></radialGradient>
      <linearGradient id="kd-wasser" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3F8E95"/><stop offset=".45" stop-color="#68B7B6"/><stop offset="1" stop-color="#3F8E95"/></linearGradient></defs>`;
    LAENDER.forEach((L, i) => { const VOR = i === 0 && cfg.geo && format !== 'quer' ? UFER : 0; // vor dem ersten Land gibt es keinen Bach: der Boden reicht bis an den Rand
      const X = hoch() ? 0 : i * LW - VOR, Y = hoch() ? i * HH - VOR : 0, LB = hoch() ? LW : LW + VOR, HB = hoch() ? H + VOR : H;
      s += `<rect x="${X}" y="${Y}" width="${LB}" height="${HB}" fill="${L.tint}"/><rect x="${X}" y="${Y}" width="${LB}" height="${HB}" fill="url(#kd-${L.muster})" opacity=".7"/>`;
      // Lehrkraft 23.12.: gemalter Boden (bilder/<bild>.webp, 1000 × 756; für hoch und flach eigene Fassungen), sonst Farbe mit Muster
      if (L.bild) s += `<image href="bilder/${L.bild}${format === 'quer' ? '' : BODEN === 'relief' || BODEN === 'wellen' ? '-' + BODEN + '-' + format : '-boden'}.webp?v=2" x="${X}" y="${Y}" width="${LB}" height="${HB}" preserveAspectRatio="none"/>`;
      if (cfg.geo && format !== 'quer' && BODEN === 'deko') s += deko(i);
      if (L.haus && format !== 'quer') s += `<image href="bilder/${L.bild}-haus.webp?v=2" x="${px(L.haus[0], i)}" y="${py(L.haus[1], i)}" width="${L.haus[2]}" height="${L.haus[2] * 1.05}" preserveAspectRatio="xMinYMin meet"/>`; });
    if (cfg.bucht) s += `<image href="bilder/${cfg.bucht}.webp?v=1" x="0" y="0" width="1080" height="${H}" preserveAspectRatio="none"/>`;
    else if (hoch()) { s += `<rect x="0" y="${NL * HH}" width="${LW}" height="200" fill="#DDEBF2"/>`;
      for (let i = 0; i < NL; i++) s += `<g transform="translate(${LW} ${(i + 1) * HH}) rotate(90)">${bach(0, LW)}</g>`; }
    else { s += `<rect x="${NL * LW}" y="0" width="200" height="${H}" fill="#DDEBF2"/>`;
      for (let i = 0; i < NL; i++) s += bach(i * LW + LW, H); }
    LAENDER.forEach((L, i) => {
      if (L.steg) { // Holzsteg (Entwurf: Johannes): Schatten, Pfosten, Rand, Bretter; folgt immer dem Weg
        const e = linie(P(i, L.weg)), w = (c, b, x) => `<path d="${e}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linejoin="round" ${x || ''}/>`;
        s += `<g transform="translate(5 11)" opacity=".28">${w('#0E3F6B', 50)}</g>` + w('#5A3518', 60, 'stroke-dasharray="11 74" stroke-dashoffset="-30"') + w('#5A3518', 48) + w('#B9834F', 42) + w('#C99663', 42, 'stroke-dasharray="17 19"') + w('#7A4B26', 42, 'stroke-dasharray="2 16"');
        L.abs.forEach(A => { s += `<path d="${A.wege.map(([p, q]) => `M${px(p[0], i)} ${py(p[1], i)} L${px(q[0], i)} ${py(q[1], i)}`).join(' ')}" fill="none" stroke="#FFF4DC" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round"/>`; });
        return;
      }
      const [a, b] = L.strasse, d = L.sprung ? sprungWeg(P(i, L.weg)) : linie(P(i, L.weg));
      if (L.bild) s += `<path d="${d}" transform="translate(0 5)" fill="none" stroke="#4A2A14" stroke-opacity=".28" stroke-width="42" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6B4A2C" stroke-width="40" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#kd-${L.belag || 'pflaster'})" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/>`;
      else s += `<path d="${d}" fill="none" stroke="${a}" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${b}" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (L.schritte && !L.bild) s += `<path d="${d}" fill="none" stroke="${a}" stroke-width="22" stroke-dasharray="3 20"/>`;
      L.abs.forEach(A => { s += `<path d="${A.wege.map(([p, q]) => `M${px(p[0], i)} ${py(p[1], i)} L${px(q[0], i)} ${py(q[1], i)}`).join(' ')}" fill="none" stroke="#9C7A52" stroke-width="7" stroke-dasharray="2 12" stroke-linecap="round"/>`; });
    });
    return s + '</svg>';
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
    const zeile = Z.n ? STERN(Z.n) : !Z.auf ? 'noch zu' : da ? `${da} von ${alle.length} Stufen` : Z.frei ? 'freiwillig' : 'für die Brücke';
    const cls = ['kd-abs', Z.n ? 'fertig' : '', Z.auf ? '' : 'zu', Z.jetzt ? 'jetzt' : '', wackel === A.id ? 'wackeln' : ''].join(' ');
    const pos = `left:${px(x, l)}px;top:${py(y, l)}px;width:${w}px;height:${h}px`;
    const titel = `aria-label="${esc(A.wahl ? A.name : st.titel)}${Z.auf ? '' : ' (noch zu)'}" data-kd="${A.id}"`;
    if (A.form.startsWith('renn')) {
      const wiese = Z.n ? '#C9DE8E' : Z.auf ? '#9CC36B' : '#C7CDB4', tw = Math.min(w - 70, 130);
      // Lehrkraft 21.12.: Stein 5 (Rennen) hebt sich ab: Bonus-Band, Glitzern, solange es offen und noch nicht geschafft ist
      const bonus = st.bonus ? `<span class="kd-bonus-band" aria-hidden="true">★ Bonus · für Gold</span>` : '';
      return `<button type="button" class="${cls} kd-renn${st.bonus ? ' bonus' : ''}${st.bonus && Z.auf && !Z.n ? ' lockt' : ''}" ${titel} style="${pos}">${rennbahn(A.form, w, h, wiese)}${bonus}<span class="kd-renn-text" style="left:${(w - tw) / 2}px;top:${h / 2 - 30}px;width:${tw}px"><b>Rennbahn</b><small>${zeile}</small></span></button>`;
    }
    // Lehrkraft 24.12.: Wer ein Rennen gespielt hat, sieht hier den eigenen Rekord (leer gesammelte Bretter, wie im Rennen)
    const rek = st.typ === 'race' ? (CA.progress().rekorde || {})[A.id] || 0 : 0;
    const rekord = rek ? `<span class="kd-rekord" aria-label="Dein Rekord: ${rek}"><i aria-hidden="true">🏅</i>Rekord <b>${rek}</b></span>` : '';
    // Abstecher mit eigenem Bild: ein Gebäude auf der Karte, darunter ein Schild mit Name und Stand
    if (A.bild) return `<button type="button" class="${cls} kd-haus${st.bonus ? ' bonus' : ''}${st.bonus && Z.auf && !Z.n ? ' lockt' : ''}" ${titel} style="${pos}"><img src="bilder/${A.bild}.webp?v=1" alt="" draggable="false"><span class="kd-haus-schild"><b>${A.name || NAME_ABS[A.form]}</b><small>${st.bonus ? '★ Bonus · ' : ''}${zeile}</small></span>${rekord}</button>`;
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
      const hecke = HECKE[T.symbol], klein = hecke && !/^lab|thron/.test(T.symbol);
      const inhalt = hecke ? `<img src="bilder/${hecke}.webp?v=1" alt="" draggable="false"><small class="kd-nr">${nr}</small>` : ICON[T.symbol] ? `<svg width="40" height="30" viewBox="0 0 58 44" aria-hidden="true">${ICON[T.symbol]}</svg><small class="kd-nr">${nr}</small>`
        : T.symbol ? SYMBOL[T.symbol] : erster && demo ? SYMBOL.vor : T.krone && letzter ? SYMBOL.krone : `<span>${nr || (demo ? k : k + 1)}</span>`;
      const cls = ['kd-stein', hecke ? 'hecke' + (klein ? ' klein' : '') : '', T.symbol === 'lab_dunkel' ? 'dunkel' : '', Z.n ? 'fertig' : '', Z.auf ? '' : 'zu', Z.jetzt && erster ? 'jetzt' : '', !Z.n && !erster ? 'spaeter' : '', T.symbol === 'pruef' ? 'gross' : '', wackel === T.id ? 'wackeln' : ''].join(' ');
      const aria = erster ? `${T.nr ? 'Stein ' + T.nr[0] + ': ' : ''}${titel}${viele ? `, ${geschafft} von ${T.stufen.length} Stufen geschafft` : ''}${Z.n ? ', ' + Z.n + ' Sterne' : Z.auf ? '' : ' (noch zu)'}` : T.nr ? `Stein ${nr}: ${st.titel}` : `${st.titel}, Runde ${demo ? k : k + 1}`;
      h += `<button type="button" class="${cls}" data-kd="${T.id}" aria-label="${esc(aria)}" style="--gr:${gr}px;left:${X - gr / 2}px;top:${Y - gr / 2}px;width:${gr}px;height:${gr}px">${inhalt}</button>`;
      if (erster && T.name !== false) h += `<span class="kd-name${Z.auf ? '' : ' zu'}" style="${namePos(X, Y, gr, hecke, T.nb)}">${esc(titel)}</span>`;
      // Stufen als kleine Punkte über dem Stein: So sieht man, wie weit man bei diesem Stein ist
      if (viele && !Z.n) h += `<span class="kd-stufen${Z.auf ? '' : ' zu'}" aria-hidden="true" style="left:${X - 60}px;top:${Y - gr / 2 - 21}px">${T.stufen.map(id => `<i class="${sterne(id) ? 'da' : id === T.id && Z.jetzt ? 'dran' : ''}"></i>`).join('')}</span>`;
      // Bei den Steinen 0–4 stehen die Sterne über dem Stein, damit sie nicht in den Namen darunter rutschen
      if (letzter && Z.n) h += `<span class="kd-sterne" style="z-index:2;left:${X - 48}px;top:${T.nr || cfg.geo ? Math.max(4, Y - gr / 2 - (klein ? 28 : hecke ? 40 : 26) * (cfg.geo ? 0.8 : 1)) : Y + gr / 2 + (erster ? (titel.length > 20 ? 42 : 26) : 4)}px">${STERN(Z.n)}</span>`;
    });
    return h;
  }
  function vorfuehrStein(T, l) {
    const st = stat(T.id), auf = offen(T.id), da = I.demoGesehen(st), jetzt = auf && !da && ziel(l) === T.id, [x, y] = T.steine[0], id = DEMO + T.id;
    const cls = ['kd-stein', 'vorfuehrung', da ? 'gesehen' : '', auf ? '' : 'zu', jetzt ? 'jetzt' : '', wackel === id ? 'wackeln' : ''].join(' ');
    return `<button type="button" class="${cls}" data-kd="${id}" aria-label="${esc(`Vorführung: ${st.demoTitel}${da ? ', schon gesehen' : auf ? '' : ' (noch zu)'}`)}" style="--gr:${GR}px;left:${px(x, l) - GR / 2}px;top:${py(y, l) - GR / 2}px;width:${GR}px;height:${GR}px">${SYMBOL.vor}</button>`
      + `<span class="kd-name${auf ? '' : ' zu'}" style="${namePos(px(x, l), py(y, l), GR, false)}">${esc(st.demoTitel)}</span>`;
  }
  function bruecken() {
    let h = '';
    for (let i = 0; i < NL; i++) {
      const H0 = hoch(), y = H0 ? (i + 1) * HH : py(LAENDER[i].aus, i), x = cfg.bucht ? cfg.schildX : H0 ? px(LAENDER[i].aus, i) - 46 : (i + 1) * LW - 64, auf = brueckeOffen(i);
      const zeile = i === NL - 1 ? (auf ? cfg.weiter.zum : 'nach der Prüfung') : land === i + 1 ? 'zurück' : auf ? 'offen: weiter' : 'noch zu';
      h += `<button type="button" class="kd-bruecke${cfg.tor || cfg.bucht ? '' : ' ohne-text'}${auf ? ' auf' : ''}${auf && land === i && !ziel(i) ? ' jetzt' : ''}${wackel === 'b' + i ? ' wackeln' : ''}" data-kdb="${i}" aria-label="${cfg.tor || 'Brücke'}${i === NL - 1 ? ' ' + cfg.weiter.zum : ' ' + (land === i + 1 ? 'zurück ' : 'zum ') + LAENDER[land === i + 1 ? i : i + 1].name}" style="left:${x}px;top:${y - (H0 ? 62 : 30)}px">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4A2A14" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="${auf ? 'M4 14h16M6 14V9M18 14V9M12 14V7M2 18h20' : 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z'}"/></svg>${cfg.tor || cfg.bucht ? `<span>${cfg.tor || 'Brücke'}</span>` : ''}</button>
        <span class="kd-bruecke-zeile" style="${H0 ? (LAENDER[i].aus > 340 ? `left:${x - 202}px;text-align:right` : `left:${x + 106}px`) : `left:${format === 'flach' && land === i ? x - 88 : x - 30}px`};top:${H0 ? y - 14 : y + 36}px">${zeile}</span>`;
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
    if (brueckeOffen(l)) return hoch() ? [L.aus - 10, HH - ey - 40] : format === 'flach' ? [LW - ex - 68, L.aus - 18] : [cfg.bucht ? cfg.schildX - 56 : LW - 120, L.aus];
    const T = L.teile[L.teile.length - 1]; return T.steine[T.steine.length - 1];
  }
  // Das Kätzchen setzt sich neben seinen Stein, und zwar dorthin, wo es am wenigsten verdeckt
  function katzenPlatz([x, y], l) {
    const X = px(x, l), Y = py(y, l); if (cfg.bucht) return [X + 40, Y - 70]; if (!hoch() && format !== 'flach') return [X + 26, Y - 76];
    const g = GR / 2, R = belegt(l, [x, y]).map(q => [...q, q[3] < 80 && q[2] < 200 ? 4 : 1]), xa = hoch() ? 4 : l * LW - 40, xe = hoch() ? LW - 4 : (l + 1) * LW + 46; if (BODEN === 'deko') deko(l); if (BODEN === 'deko') R.push(...dekoOrte[[format, LW, HH, l].join()].map(q => [...q, .3]));
    if (hoch()) R.push([px(LAENDER[l].aus, l) - 46, (l + 1) * HH - 62, 92, 124], [0, (l + 1) * HH - 46, LW, 200, .5], [0, l * HH - 60, LW, 100, .5]);
    return [[g - 8, -g - 42], [-g - 56, -g - 42], [g + 4, -48], [-g - 70, -48], [g - 4, -6], [-g - 60, -6], [-33, -g - 92]].map(([a, b], i) => { const kx = X + a, ky = Y + b, voll = R.reduce((m, q) => m + Math.max(0, Math.min(kx + 60, q[0] + q[2]) - Math.max(kx + 6, q[0])) * Math.max(0, Math.min(ky + 104, q[1] + q[3]) - Math.max(ky - 4, q[1])) * (q[4] || 1), 0);
      return [voll + (kx < xa || kx + 66 > xe ? 9e5 : 0) + i * 60, kx, ky]; }).sort((p, q) => p[0] - q[0])[0].slice(1);
  }
  function katze() {
    const l = land, [x, y] = katzenPlatz(katzenStelle(l), l);
    // Lehrkraft 23.12.: das gewählte Kätzchen, gezeichnet
    const v = (window.KAETZCHEN || []).find(k => k.id === (CA.progress().kaetzchen || {}).variante) || { id: 'rot' };
    return `<span class="kd-katze" aria-hidden="true" style="left:${x}px;top:${y}px"><img src="bilder/kaetzchen-${v.id}.png?v=1" alt="" draggable="false"></span>`;
  }
  function miraText() {
    if (mira) return mira;
    const l = land, L = LAENDER[l], z = ziel(l);
    if (z) {
      const st = stat(z);
      if (st.boss) return cfg.pruefText;
      if (st.typ === 'setup') return 'Alle Figuren kommen auf den Dorfplatz. Stell sie an ihren richtigen Platz!';
      const T = L.teile.find(t => !t.demo && t.id === z);
      if (demoDran(z)) return st.demo === true ? `Willkommen ${L.im}! Tippe auf den leuchtenden Stein mit dem Pfeil. Ich zeige dir, wie ${L.figur.replace(/^den /, 'der ')} zieht.` : `Jetzt zeige ich dir noch etwas: „${st.demoTitel}“. Tippe auf den leuchtenden Stein!`;
      if (T && cfg.startText && l === 0 && T === L.teile[0] && !sterne(z)) return cfg.startText;
      if (T) return `Weiter geht es beim leuchtenden Stein: „${st.titel}“.`;
      const erste = L.teile[0].id;
      return `Jetzt kommt ${st.typ === 'kekse' ? 'Brezels Keksblech' : st.titel === 'Pferdeäpfel' ? 'die Pferdeäpfel-Wiese' : st.typ === 'race' ? 'das Rennen' : st.titel.includes('Ziele') ? 'die Zielscheibe' : 'das Labyrinth'}. Danach geht die Brücke auf.`;
    }
    const offeneFrei = ids(l).filter(id => offen(id) && !sterne(id) && frei(id)).map(id => stat(id).titel);
    if (l === NL - 1 && CA.kapitelGeschafft(ch())) return cfg.fertigText;
    if (brueckeOffen(l)) return `Geschafft! Die Brücke ist offen. Drüben wartet ${LAENDER[l + 1] ? LAENDER[l + 1].nom : cfg.weiter.nom}.` + (offeneFrei.length ? (LAENDER[l].abs.some(a => offeneFrei.includes(stat(a.id).titel) && stat(a.id).typ === 'race') ? ' Und das Rennen wartet auf dich! Es ist eine Extra-Station: freiwillig, aber für den goldenen Orden gehört es dazu.' : ' Die Abstecher mit Pfotenspuren kannst du auch noch besuchen. Sie sind Extra-Stationen: freiwillig, aber für den goldenen Orden gehören sie dazu.') : '');
    return 'Dieses Land liegt noch im Nebel. Erst über die Brücke davor!';
  }

  // ---------- Bildschirme ----------
  function kopf(zurueck, titel) {
    const K = ch(), summe = I.sterneKapitel(K), max = K.stationen.length * 3;
    titel = titel.replace(/· (.+)$/, '· <span>$1</span>');
    return `<div class="kd-kopf"><button class="btn kd-zurueck" id="kd-zurueck">‹ ${zurueck}</button><div class="kd-titel">${titel}</div><div class="kd-summe">⭐ ${summe} von ${max}</div></div>`;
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
    app.innerHTML = `<div class="kd">${kopf('Landkarte', ch().titel + ' · ' + LAENDER[land].name)}<div class="kd-fenster"><div class="kd-rahmen"><div class="kd-welt">${welt()}</div></div></div>
      <div class="kd-mira"><span class="avatar" style="${window.kopfStil((window.SPRECHER || {})[cfg.sprecher], true)}">${esc(window.kopfText((window.SPRECHER || {})[cfg.sprecher], true))}</span><div class="kd-blase"><b>${esc(((window.SPRECHER || {})[cfg.sprecher] || {}).name || 'Meisterin Mira')}</b><p id="kd-mira">${esc(miraText())}</p></div></div></div>`;
    $('#kd-zurueck').addEventListener('click', () => CA.showHome());
    app.querySelector('.kd-welt').addEventListener('click', klick);
    passe(vorher);
    const von = opts.von && landVon(opts.von) === land ? stelle(opts.von, true) : null; // erst nach passe(): dann steht das Format fest
    // Lehrkraft 21.12.: Nach einem Stein läuft das Kätzchen sichtbar zum nächsten Stein (oder zur Brücke)
    const k = app.querySelector('.kd-katze'), [nx, ny] = katzenStelle(land);
    if (von && k && k.animate && (von[0] !== nx || von[1] !== ny)) {
      const dx = von[0] - nx, dy = von[1] - ny;
      try { k.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 34}px)`, offset: 0.5 }, { transform: 'translate(0, 0)' }], { duration: 1100, easing: 'ease-in-out', delay: 250, fill: 'backwards' }); } catch (e) { }
    }
    window.scrollTo(0, 0);
    szene();
  }
  function welt() {
    stufenStellen();
    let h = boden();
    LAENDER.forEach((L, i) => { if (format === 'quer' || i === land) h += `<span class="kd-land-name${L.bild ? ' tafel' : ''}" style="left:${px(L.label[0], i)}px;top:${py(L.label[1], i)}px"><b>${L.name}</b><small>${L.sub}</small></span>`; });
    if (!cfg.bucht) h += `<span class="kd-land-name kd-hafen" style="${hoch() ? `left:16px;top:${NL * HH + 60}px` : `left:${NL * LW + 30}px;top:20px`}"><b>${cfg.weiter.name}</b><small>${cfg.weiter.kap}</small></span>`;
    LAENDER.forEach((L, i) => { L.abs.forEach(A => { h += abstecher(A, i); }); L.teile.forEach(T => { h += steine(T, i); }); });
    h += (cfg.extra ? cfg.extra() : '') + bruecken() + katze();
    for (let l = 0; l < NL; l++) if (!landOffen(l)) h += `<span class="kd-nebel" style="${hoch() ? `left:0;width:${LW}px;top:${l * HH + 64}px;height:${l === NL - 1 ? HH + 136 : HH}px` : `left:${l * LW + 64}px;width:${l === NL - 1 ? LW + 136 : LW}px;height:${HH}px`}"></span>`;
    return h;
  }
  // Größe: ein Land füllt die Breite (höchstens so hoch, dass Mira darunter passt); auf schmalen Handys wird gescrollt
  function passe(vorher) {
    const app = $('#app'), fenster = app.querySelector('.kd-fenster'), rahmen = app.querySelector('.kd-rahmen'), w = app.querySelector('.kd-welt');
    if (!fenster) return;
    if (cfg.geo && fenster.clientWidth) return passeGeo(vorher, app, fenster, rahmen, w);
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
    wackel = id; mira = text; neuZeichnen();
    setTimeout(() => { if (wackel === id) { wackel = null; const e = document.querySelector('.kd-welt .wackeln'); if (e) e.classList.remove('wackeln'); } }, 450);
  }
  function neuZeichnen() {
    const w = document.querySelector('.kd-welt'); if (!w) return;
    w.innerHTML = welt(); const m = $('#kd-mira'); if (m) m.textContent = miraText();
  }
  function klick(e) {
    const b = e.target.closest('[data-kd],[data-kdb]'); if (!b) return;
    if (b.dataset.kdb != null) return bruecke(+b.dataset.kdb);
    const kd = b.dataset.kd, id = ohneDemo(kd), l = landVon(id);
    if (!landOffen(l)) return wackle(kd, 'Dieses Land liegt noch im Nebel. Erst über die Brücke!');
    if (!offen(id)) return wackle(kd, LAENDER[l].abs.some(a => a.id === id) ? 'Dieser Abstecher öffnet sich, wenn du den Weg davor geschafft hast.' : 'Dieser Stein ist noch zu. Erst der leuchtende Stein!');
    if (istDemo(kd)) return CA.openStation(ci, idx(id), { vorfuehrung: true });
    if (demoDran(id)) return wackle(id, `Schau dir zuerst den Stein mit dem Pfeil an: „${stat(id).demoTitel}“.`);
    const T = LAENDER[l].teile.find(t => !t.demo && t.id === id);
    if (T && !sterne(id) && b !== b.parentNode.querySelector(`.kd-stein[data-kd="${id}"]`)) return wackle(id, 'Fang beim ersten Stein an! Die Station hat mehrere Runden, und jeder Stein ist eine Runde.');
    if (T && T.stufen && T.stufen.length > 1 && T.stufen.every(x => sterne(x))) return stufenWahl(T);
    const W = LAENDER[l].abs.find(a => a.id === id && a.wahl); if (W) return figurenWahl(W);
    CA.openStation(ci, idx(id));
  }
  // Alle Stufen geschafft: Welche noch einmal?
  function stufenWahl(T) {
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${esc(T.titel || stat(T.stufen[0]).titel)}"><h3>${esc(T.titel || stat(T.stufen[0]).titel)}</h3><p>Alles geschafft! Welche Stufe willst du noch einmal spielen?</p><div class="kd-wahl">${T.stufen.map((id, k) => `<button class="btn" data-stufe="${id}">Stufe ${stat(id).stufe || k + 1} <span class="stars">${STERN(sterne(id))}</span></button>`).join('')}</div><button class="btn" data-zu="1">Zurück zur Karte</button></div>`;
    o.addEventListener('click', e => { const b = e.target.closest('[data-stufe],[data-zu]'); if (!b && e.target !== o) return; o.remove(); if (b && b.dataset.stufe) CA.openStation(ci, idx(b.dataset.stufe)); });
    document.body.appendChild(o); const b = o.querySelector('button'); if (b) b.focus();
  }
  // Schild „Die Fleißigen“ (24.12.): erst die Figur wählen, dann geht es mit ihrer nächsten offenen Stufe weiter
  function figurenWahl(A) {
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${esc(A.name)}"><h3>${esc(A.name)}</h3><p>Mit welcher Figur willst du weiterüben? Mit jeder Stufe wird es schwerer.</p><div class="kd-wahl">${A.wahl.map((w, k) => {
      const da = w.ids.filter(id => sterne(id)).length, auf = offen(w.ids[0]);
      return `<button class="btn" data-figur="${k}"${auf ? '' : ' disabled style="opacity:.55"'}>${auf ? '' : '🔒 '}${esc(w.name)} ${da === w.ids.length ? `<span class="stars">${STERN(Math.min(...w.ids.map(sterne)))}</span>` : `<small>${da} von ${w.ids.length}</small>`}</button>`;
    }).join('')}</div><button class="btn" data-zu="1">Zurück zur Karte</button></div>`;
    o.addEventListener('click', e => {
      const b = e.target.closest('[data-figur],[data-zu]'); if (!b && e.target !== o) return;
      o.remove(); if (!b || !b.dataset.figur) return;
      const w = A.wahl[+b.dataset.figur], n = w.ids.find(id => !sterne(id));
      if (n) CA.openStation(ci, idx(n)); else stufenWahl({ stufen: w.ids, titel: `${A.name}: ${w.name}` });
    });
    document.body.appendChild(o); const b = o.querySelector('button:not([disabled])'); if (b) b.focus();
  }
  function bruecke(i) {
    if (land === i + 1) return zeigeLand(i, { mira: `Zurück ${LAENDER[i].im}. Hier kannst du alles noch einmal spielen.` });
    if (land !== i) return;
    if (!brueckeOffen(i)) return wackle('b' + i, i === NL - 1 ? `Erst die Prüfung, dann geht es ${cfg.weiter.zum}.` : ziel(i) ? 'Die Brücke öffnet sich, wenn du alles mit „für die Brücke“ geschafft hast.' : 'Die Brücke ist noch zu.');
    if (i === NL - 1) { CA.showHome(); return; }
    zeigeLand(i + 1, { ankunft: true });
  }
  // Aufruf von außen: Karte beim Land einer Station zeigen
  function zeige(id, opts = {}) { zeigeLand(landVon(id), opts); }
  const anderesLand = (a, b) => landVon(a) !== landVon(b);
  let zeitgeber = null;
  window.addEventListener('resize', () => { clearTimeout(zeitgeber); zeitgeber = setTimeout(() => { if (aktiv === api && ansicht === 'land' && document.querySelector('.kd-welt')) passe(); }, 150); });

  return Object.assign(api, { dorf: start, start, dorfKacheln, aktuellesLand, land: zeigeLand, zeige, anderesLand, landVon, LAENDER, ziel, brueckeOffen, landOffen, boden: v => (v ? boden_(v) : BODEN), groesse: () => groesse, format: () => format, masse: f => { setzeFormat(f); return LAENDER.map((L, l) => ({ R: belegt(l).map(([x, y, b, h]) => [x - (hoch() ? 0 : l * LW), y - (hoch() ? l * HH : 0), b, h]), W: P(l, L.weg).map(([x, y]) => [x - (hoch() ? 0 : l * LW), y - (hoch() ? l * HH : 0)]), LW, HH })); }, ci });
  }

  CA.katzendorf = karte({ ci: 0, geo: GEO_K1, LAENDER: LAENDER_K1, ANKUNFT: ANKUNFT_K1, sprecher: 'mira',
    weiter: { name: 'Mäusehafen', kap: 'Kapitel 2', zum: 'zum Mäusehafen', nom: 'der Mäusehafen' },
    pruefText: 'Jetzt die Prüfung des Katzendorfs! Wenn du sie schaffst, bekommst du deinen ersten Orden.',
    fertigText: 'Du kennst alle Figuren! Über die Brücke geht es zum Mäusehafen.' });

  // ---------- Kapitel 2: Hafenkarte (Lehrkraft 22.12.: „identisch wie Kapitel 1 vom Aufbau“) ----------
  // Gleiche Länder, Farben und Gangart-Wege wie im Katzendorf, nur am Hafen: Je Figur erst „… schlägt“, dann „Der fleißige …“.
  // Beim Springer kommen die Pferdeäpfel mit Schlagen dazu. Am Hafenplatz: Felder zählen, die Extra-Station und die Prüfung.
  const k2 = CA.KAPITEL.findIndex(c => c.id === 'k2');
  if (k2 >= 0) {
    // Lehrkraft 23.12.: eine Karte für den ganzen Hafen nach dem Entwurf von Johannes (Bucht, Steg, 14 Steine). Jeder Stein ist eine
    // Station; ihre Stufen (seit 22.12. einzelne Aufgaben mit eigenen Sternen) stehen als Punkte darüber und kommen nacheinander dran.
    const K2 = CA.KAPITEL[k2].stationen, STEINE = [];
    K2.filter(s => !s.bonus).forEach(s => { const b = s.basis || s.id, t = STEINE.find(x => x.basis === b); if (t) t.stufen.push(s.id); else STEINE.push({ basis: b, s, stufen: [s.id] }); });
    // 24.12.: Die Stufen 3 bis 5 der fleißigen Stationen sind freiwillig und liegen gemeinsam auf dem Schild „Die Fleißigen“
    const FLEISS = [];
    K2.filter(s => s.bonus && s.basis).forEach(s => { let w = FLEISS.find(x => x.basis === s.basis); if (!w) FLEISS.push(w = { basis: s.basis, name: s.gruppe, ids: [] }); w.ids.push(s.id); });
    const WEG = [[90, 225], [770, 225], [770, 390], [90, 390], [90, 555], [770, 555], [770, 715], [440, 715]];
    // Steine gleichmäßig auf dem Weg verteilen
    const laengen = WEG.slice(1).map(([x, y], i) => Math.abs(x - WEG[i][0]) + Math.abs(y - WEG[i][1])), ganz = laengen.reduce((a, b) => a + b, 0);
    const punkt = d => { for (let i = 0; i < laengen.length; i++) { if (d <= laengen[i] + 0.01) { const t = d / laengen[i], [a, b] = [WEG[i], WEG[i + 1]]; return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t)]; } d -= laengen[i]; } return WEG[WEG.length - 1]; };
    const HAFEN = { name: 'Mäusehafen', im: 'im Mäusehafen', nom: 'der Mäusehafen', sub: 'Hier lernst du mit allen Figuren schlagen.', tint: '#8CC4EA', muster: 'keins', strasse: ['#B8A27E', '#E9D8B4'], label: [40, 84], figur: 'die Figuren', aus: 560, steg: true,
      gruppen: ['Turm', 'Läufer', 'Dame', 'König', 'Springer', 'Bauer', 'Felder zählen', 'Extra: Felder zählen', 'Prüfung'], weg: WEG,
      teile: STEINE.map((t, i) => ({ id: t.stufen[0], stufen: t.stufen, steine: [punkt(ganz * i / (STEINE.length - 1))], nr: t.s.boss ? undefined : [String(i + 1)],
        symbol: t.s.boss ? 'pruef' : t.s.typ === 'mower' ? 'fleiss' : t.s.typ === 'apples2' ? 'aepfel' : t.s.typ === 'zaehlen' ? 'zaehlen' : undefined })),
      abs: [{ id: 'k1-zaehlen', form: 'zaehlen', box: [70, 640, 220, 140], wege: [[[440, 715], [292, 708]]] },
        ...(FLEISS.length ? [{ id: FLEISS[0].ids[0], form: 'fleiss', name: 'Flosses fleißige Matrosen', box: [838, 238, 232, 145], wege: [[[796, 310], [838, 310]]], wahl: FLEISS }] : [])] };
    const LAENDER_K2 = [HAFEN];
    const naechstes = CA.KAPITEL[k2 + 1];
    CA.maeusehafen = karte({ ci: k2, LAENDER: LAENDER_K2, sprecher: 'flosse', bucht: 'hafen-bucht', schildX: 925, ANKUNFT: [''],
      weiter: naechstes ? { name: naechstes.name.replace(/^Die |^Der |^Das /, ''), kap: naechstes.titel, zum: 'zur ' + naechstes.name.replace(/^Die /, ''), nom: naechstes.name.charAt(0).toLowerCase() + naechstes.name.slice(1) }
        : { name: 'Landkarte', kap: '', zum: 'zur Landkarte', nom: 'die Landkarte' },
      startText: 'Ahoi, willkommen im Mäusehafen! Hier lernst du schlagen. Tippe auf den leuchtenden Stein.',
      pruefText: 'Jetzt meine Prüfung! Sechs Bretter, mit jeder Figur einmal schlagen. Wenn du sie schaffst, bekommst du den nächsten Orden.',
      fertigText: 'Du kannst mit allen Figuren schlagen! Über die Brücke geht es weiter.' });
  }
  // ---------- Kapitel 3: Arena-Karte (Lehrkraft 23.12.2026) ----------
  // Sandplatz von oben, sechs Steine, zwei Extra-Stationen, rechts das Tor zum Königshof. Auf der Bank oben sitzen die Katzen, die schon zuschauen.
  const k3 = CA.KAPITEL.findIndex(c => c.id === 'k3');
  if (k3 >= 0) {
    const ORT = [[215, 308], [440, 308], [665, 308], [800, 450], [560, 450], [530, 610]], P3 = CA.KAPITEL[k3].stationen.filter(s => !s.bonus);
    const ARENA = { name: 'Katzenarena', im: 'in der Katzenarena', nom: 'die Katzenarena', sub: 'Hier spielst du deine ersten Partien.', tint: '#F0D3A0', muster: 'keins', strasse: ['#B8743C', '#E6B36C'], label: [345, 172], figur: 'die Figuren', aus: 440, schritte: true,
      gruppen: [...new Set(CA.KAPITEL[k3].stationen.map(s => s.gruppe))], weg: [[215, 308], [800, 308], [800, 450], [345, 450], [345, 610], [530, 610]],
      teile: P3.map((s, i) => ({ id: s.id, steine: [ORT[i]], nr: s.boss ? undefined : [String(i + 1)], symbol: s.boss ? 'pruef' : undefined })),
      abs: [{ id: 'k3-fangen', form: 'fangen', box: [690, 565, 185, 105], wege: [[[690, 468], [760, 565]]] }, { id: 'k3-kick', form: 'kick', box: [140, 480, 165, 105], wege: [[[345, 530], [305, 530]]] }] };
    CA.arenakarte = karte({ ci: k3, LAENDER: [ARENA], sprecher: 'tatze', bucht: 'arena-karte', tor: 'Tor', schildX: 948, ANKUNFT: [''], extra: () => (window.ARENA_KARTE ? window.ARENA_KARTE() : ''),
      weiter: { name: 'Königshof', kap: 'Kapitel 4', zum: 'zum Königshof', nom: 'der Königshof' },
      startText: 'Willkommen in der Katzenarena! Noch schaut kaum jemand zu. Tippe auf den leuchtenden Stein und zeig, was du kannst!',
      pruefText: 'Jetzt spielst du gegen mich! Ein König und acht Bauern für jeden. Gewinnst du, bekommst du den nächsten Orden.',
      fertigText: 'Was für ein Spiel, die Tribüne tobt! Durch das Tor geht es weiter zum Königshof.' });
  }
  // ---------- Kapitel 4: Schlosskarte (Lehrkraft 24.12.2026) ----------
  // Schlosshof von oben, elf Steine, vier Extra-Stationen, rechts das Tor zum Mattturm; vor der unteren Mauer stehen die Wachen.
  const k4 = CA.KAPITEL.findIndex(c => c.id === 'k4');
  if (k4 >= 0) {
    const ORT = [[185, 298], [355, 298], [525, 298], [695, 298], [695, 440], [525, 440], [355, 440], [185, 440], [185, 595], [355, 595], [530, 595]], P4 = CA.KAPITEL[k4].stationen.filter(s => !s.bonus);
    const HOF = { name: 'Königshof', im: 'am Königshof', nom: 'der Königshof', sub: 'Schach! Hier geht es um den König.', tint: '#DDD0E8', muster: 'keins', strasse: ['#6A4696', '#B79AD6'], label: [370, 158], figur: 'den König', aus: 434, schritte: true,
      gruppen: [...new Set(CA.KAPITEL[k4].stationen.map(s => s.gruppe))], weg: [[185, 298], [695, 298], [695, 440], [185, 440], [185, 595], [530, 595]],
      teile: P4.map((s, i) => ({ id: s.id, steine: [ORT[i]], nr: s.boss ? undefined : [String(i + 1)], symbol: s.boss ? 'pruef' : undefined })),
      abs: [{ id: 'k4-geben1', form: 'sicher', name: 'Sicheres Schach', box: [780, 196, 168, 106], wege: [[[712, 335], [780, 275]]] }, { id: 'k4-blitz1', form: 'blitz', name: 'Blitz: Schach', box: [780, 324, 136, 104], wege: [[[712, 372], [780, 376]]] },
        { id: 'k4-raus2', form: 'wege', name: 'Finde alle Wege', box: [622, 544, 158, 106], wege: [[[578, 596], [625, 598]]] }, { id: 'k4-blitz2', form: 'blitz', name: 'Blitz: Raus!', box: [800, 544, 140, 106], wege: [[[780, 598], [800, 598]]] }] };
    CA.schlosskarte = karte({ ci: k4, LAENDER: [HOF], sprecher: 'koenigin', bucht: 'hof-karte', tor: 'Tor', schildX: 948, ANKUNFT: [''], extra: () => (window.HOF_KARTE ? window.HOF_KARTE() : ''),
      weiter: { name: 'Mattturm', kap: 'Kapitel 5', zum: 'zum Mattturm', nom: 'der Mattturm' },
      startText: 'Willkommen an meinem Hof! Meine Wachen sind völlig durcheinander. Tippe auf den leuchtenden Stein und hilf ihnen!',
      pruefText: 'Jetzt prüfe ich dich persönlich: Gib dreimal Schach und rette dreimal deinen König.',
      fertigText: 'Meine Wachen wissen Bescheid, dank dir! Durch das Tor geht es weiter zum Mattturm.' });
  }
  CA.karten = { 0: CA.katzendorf };
  if (CA.schlosskarte) CA.karten[CA.schlosskarte.ci] = CA.schlosskarte;
  if (CA.arenakarte) CA.karten[CA.arenakarte.ci] = CA.arenakarte;
  if (CA.maeusehafen) CA.karten[CA.maeusehafen.ci] = CA.maeusehafen;
})();
