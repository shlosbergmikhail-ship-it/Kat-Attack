// Aufruf: npm run test:browser (läuft mit jsdom)
// Überarbeitung Kapitel 1 nach der Prüfung der Lehrkraft (6.12.2026): Hindernisregel, Zeitspiele 45 s, Brett nach den
// Figuren mit Adressen-Bild, Briefe austragen erst mit Rand, Grundstellung mit „Fertig – prüfen“ und Erdbeben-Runde,
// Bauer mit Figur statt Kiste und Vorführung, Felder antippen, Merkhilfe „T wie Turm“, Wachen-Meldung,
// Stellung aufbauen ohne Schach.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K1 = CA.KAPITEL[0];
  new w.MutationObserver(() => { const e = doc.querySelector('.overlay .einfuehrung'); if (e) { const b = [...e.closest('.overlay').querySelectorAll('button')].find(x => x.textContent === 'Los!'); if (b) b.click(); } }).observe(doc.body, { childList: true, subtree: true });
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const nm = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const sag = () => doc.querySelector('.say').textContent;
  const oeffne = async (id, ms = 300) => { CA.openStation(0, K1.stationen.findIndex(s => s.id === id)); await sleep(ms); };
  const figuren = () => [...doc.querySelectorAll('#board [data-p]')].map(d => ({ p: d.dataset.p, sq: idx(d.dataset.sq) }));
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));

  // 1. Hindernisregel: in allen Sammel- und Rennstationen stehen Kisten im Weg
  {
    const leer = new w.Set();
    let n = 0, mitKisten = 0, imWeg = 0, laenger = 0, farbe = 0, farbeN = 0;
    for (const ch of CA.KAPITEL) for (const st of ch.stationen) {
      const gens = st.typ === 'collect' ? (st.runden || []).filter(r => r.gen).map(r => [r.figur || st.figur, r.gen]) : st.typ === 'race' && st.gen ? [[st.figur, st.gen]] : [];
      for (const [typ, g] of gens) {
        if (!g.walls) continue;
        for (let i = 0; i < 40; i++) {
          const R = CA.genCollect(typ, g); n++;
          if (!R.walls.length) continue; mitKisten++;
          const punkte = [R.start, ...R.fish, ...R.mice];
          if (R.walls.every(q => punkte.some(s => w.soloMoves(typ, s, leer, leer).includes(q)))) imWeg++;
          const ohne = CA.plan(typ, R.start, R.fish, R.mice, new w.Set(), new w.Map(R.guards));
          if (!ohne || ohne.moves < R.opt) laenger++;
          if (g.sameColor) { farbeN++; const col = s => ((s & 7) + (s >> 3)) % 2; if (R.walls.every(q => col(q) === col(R.start))) farbe++; }
        }
      }
    }
    t(mitKisten >= n * 0.97, `Hindernisse: ${mitKisten} von ${n} Brettern haben Kisten (Ausweichlösung ohne Kisten höchstens 3 %)`);
    t(imWeg === mitKisten, `Jede Kiste liegt auf einer Zuglinie vom Start oder von einem Tier (${imWeg}/${mitKisten})`);
    t(laenger === mitKisten, `Die Kisten machen den kürzesten Weg immer länger (${laenger}/${mitKisten})`);
    t(farbe === farbeN && farbeN > 0, `Läufer: Kisten nur auf der Feldfarbe des Läufers (${farbe}/${farbeN})`);
  }
  // 2. Zeitspiele 45 s
  {
    const rennen = K1.stationen.filter(s => s.typ === 'race'), bedroht = CA.KAPITEL[1].stationen.find(s => s.id === 'k2-bedroht');
    t(rennen.length === 3 && rennen.every(s => s.zeit === 45 && /45 Sekunden/.test(s.intro)), 'Turm-, Läufer- und Königs-Rennen: 45 Sekunden');
    t(bedroht.zeit === 45 && /45 Sekunden/.test(bedroht.intro), '„Wer ist bedroht?“: 45 Sekunden');
  }
  // 3. Reihenfolge und Texte
  {
    const ids = K1.stationen.map(s => s.id), pos = id => ids.indexOf(id);
    t(pos('k1-brett1') > pos('k1-wer') && pos('k1-brett1') < pos('k1-aufstellung') && pos('k1-brett2') === pos('k1-brett1') + 1, 'Brett nach allen Figuren, vor der Grundstellung');
    const vorher = K1.stationen.slice(0, pos('k1-brett1'));
    t(vorher.every(s => !/\b[a-h][1-8]\b/.test(s.intro || '')), 'Vor dem Brett nennt kein Einführungstext einen Feldnamen');
    const b1 = K1.stationen[pos('k1-brett1')].intro;
    t(/Straße/.test(b1) && /Hausnummer/.test(b1) && /a1 ist immer dunkel/.test(b1) && /links unten/.test(b1) && /Reihen 1 und 2/.test(b1), 'Felder finden: Adressen-Bild, a1 dunkel links unten, Weiß auf den Reihen 1 und 2');
    t(/niemals/.test(K1.stationen[pos('k1-bauer1')].intro), 'Der Bauer: „Zurück geht der Bauer niemals.“');
    t(/schwarzer Bauer verwandelt sich genauso/.test(K1.stationen[pos('k1-bauer3')].intro), 'Bauer wird Dame: schwarzer Bauer verwandelt sich genauso');
  }
  // 4. Briefe austragen: erst sechs mit Rand, dann ohne
  {
    await oeffne('k1-brett2', 300);
    { const los = knopf(/^Los!$/); if (los) los.click(); await sleep(100); }
    const randAn = () => doc.querySelectorAll('#board .co').length > 0;
    t(randAn() && /Brief für [a-h][1-8]: Straße [a-h], Hausnummer [1-8]/.test(sag()), 'Briefe austragen: Straßenschilder am Rand, Auftrag als Adresse: ' + sag());
    let ohneRand = null;
    for (let k = 0; k < 12; k++) {
      const m = sag().match(/([a-h][1-8])\b/); tap(idx(m[1])); await sleep(30);
      if (k === 5) ohneRand = !randAn() && /ohne Straßenschilder/.test(sag());
    }
    await sleep(300);
    t(ohneRand, 'Ab dem siebten Brief ohne Rand');
    t(doc.querySelector('.overlay') && /Sekunden/.test(doc.querySelector('.overlay').textContent), 'Alle zwölf Briefe zugestellt');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 5. Sicherer König: Schlagen einer Wache bekommt eine eigene Meldung
  {
    let gefunden = false;
    for (let v = 0; v < 120 && !gefunden; v++) {
      await oeffne('k1-koenig4', 120);
      const F = figuren(), K = F.find(f => f.p === 'K'), wachen = F.filter(f => f.p !== 'K');
      const W = wachen.find(f => Math.max(Math.abs((f.sq & 7) - (K.sq & 7)), Math.abs((f.sq >> 3) - (K.sq >> 3))) === 1);
      if (!W) continue;
      tap(K.sq); tap(W.sq); await sleep(60);
      gefunden = true;
      t(/Die Wachen darfst du hier nicht schlagen/.test(sag()), 'Sicherer König: Wache schlagen → ' + sag());
    }
    if (!gefunden) t(false, 'Sicherer König: keine Stellung mit Wache neben dem König gefunden');
  }
  // 6. Der Bauer: Runde 4 mit schwarzer Figur, davor die Vorführung mit zwei weißen Bauern
  {
    const r4 = K1.stationen.find(s => s.id === 'k1-bauer1').runden[3];
    t(!r4.walls && r4.wachen && r4.wachen[0][1] === 'n' && r4.vorfuehrung === 'zweiBauern', 'Der Bauer, Runde 4: schwarzer Springer statt Kiste, Vorführung davor');
    await oeffne('k1-bauer1', 100);
    const ziehe = async (a, b) => { tap(idx(a)); tap(idx(b)); await sleep(60); };
    for (let i = 0; i < 100 && !/Runde 1\/4/.test(doc.querySelector('.counter').textContent); i++) await sleep(150); // Vorführung der Gangart
    await sleep(200);
    await ziehe('e2', 'e4'); await sleep(1000);
    await ziehe('d2', 'd3'); await ziehe('d3', 'd4'); await ziehe('d4', 'd5'); await sleep(1000);
    await ziehe('b3', 'b4'); await ziehe('b4', 'b5'); await ziehe('b5', 'b6'); await ziehe('b6', 'b7'); await sleep(1100);
    const zwei = figuren().filter(f => f.p === 'P').length === 2;
    t(zwei && /Zwei weiße Bauern/.test(sag()), 'Vorführung: zwei weiße Bauern hintereinander');
    for (let i = 0; i < 120 && !/Runde 4\/4/.test(doc.querySelector('.counter').textContent); i++) await sleep(150);
    await sleep(200);
    const F = figuren();
    t(F.some(f => f.p === 'n' && f.sq === idx('g7')) && F.some(f => f.p === 'P' && f.sq === idx('g2')), 'Runde 4: Bauer auf g2, schwarzer Springer auf g7');
    await ziehe('g2', 'g4'); await ziehe('g4', 'g5'); await ziehe('g5', 'g6'); await sleep(1300);
    t(doc.querySelector('.overlay') && CA.starsOf('k1-bauer1') >= 2, 'Der Bauer geschafft (' + CA.starsOf('k1-bauer1') + ' Sterne)');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 7. Die Grundstellung: alles weggefegt, erst prüfen am Ende, dann Erdbeben auf Zeit
  {
    const HOME = { R: ['a1', 'h1'], N: ['b1', 'g1'], B: ['c1', 'f1'], Q: ['d1'], K: ['e1'], P: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'] };
    await oeffne('k1-aufstellung', 300);
    await sleep(6700);
    t(figuren().length === 0, 'Grundstellung: alles weggefegt, auch die Bauern');
    const pruefKnopf = () => doc.querySelector('.tray [data-pruefen]');
    t(doc.querySelectorAll('.tray [data-t]').length === 6 && pruefKnopf() && pruefKnopf().disabled, 'Sechs Figurenarten unten, „Fertig – prüfen“ erst gesperrt');
    // absichtlich Springer und Läufer vertauscht
    const plan = { ...HOME, N: ['c1', 'f1'], B: ['b1', 'g1'] };
    for (const [typ, felder] of Object.entries(plan)) { doc.querySelector(`.tray [data-t="${typ}"]`).click(); for (const f of felder) { tap(idx(f)); await sleep(5); } }
    t(!pruefKnopf().disabled, 'Alle 16 Figuren stehen, „Fertig – prüfen“ ist frei');
    pruefKnopf().click(); await sleep(50);
    t(/4 Figuren stehen noch falsch/.test(sag()) && doc.querySelectorAll('#board .m-bad').length === 4, 'Prüfen: vier Figuren rot markiert: ' + sag());
    // umstellen durch Tauschen: Figur antippen, dann Ziel antippen
    for (const [a, b] of [['c1', 'b1'], ['f1', 'g1']]) { tap(idx(a)); tap(idx(b)); await sleep(5); }
    pruefKnopf().click(); await sleep(3600);
    const ov = doc.querySelector('.overlay');
    t(ov && /Erdbeben/.test(ov.textContent), 'Runde 2: Erdbeben wird angekündigt');
    knopf(/^Los!$/).click(); await sleep(1800);
    const F = figuren().filter(f => f.p === f.p.toUpperCase());
    t(F.length === 16 && F.every(f => (f.sq >> 3) >= 2 && (f.sq >> 3) <= 5), 'Nach dem Erdbeben: alle 16 weißen Figuren durcheinander auf den Reihen 3 bis 6');
    // aufräumen: jede Figur auf ein freies Zielfeld ihrer Art
    for (let n = 0; n < 40; n++) {
      const jetzt = figuren(), belegt = new Map(jetzt.map(f => [f.sq, f.p]));
      const falsch = jetzt.find(f => !HOME[f.p].map(idx).includes(f.sq));
      if (!falsch) break;
      const ziel = HOME[falsch.p].map(idx).find(q => belegt.get(q) !== falsch.p);
      tap(falsch.sq); tap(ziel); await sleep(5);
    }
    pruefKnopf().click(); await sleep(1500);
    const ov2 = doc.querySelector('.overlay');
    t(ov2 && /Erdbeben in \d+ Sekunden aufgeräumt/.test(ov2.textContent) && CA.starsOf('k1-aufstellung') === 2, 'Grundstellung fertig: ' + (ov2 && ov2.textContent.replace(/\s+/g, ' ').slice(0, 120)) + ' (' + CA.starsOf('k1-aufstellung') + ' Sterne)');
    t(typeof CA.progress().rekorde['k1-aufstellung'] === 'number', 'Rekord gespeichert: ' + CA.progress().rekorde['k1-aufstellung'] + ' s');
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
  }
  // 8. Wie viele Felder: antippen statt zählen
  {
    await oeffne('k1-zaehlen', 300);
    const F = figuren(), fig = F[0], typ = fig.p.toLowerCase();
    const ziele = w.soloMoves(typ, fig.sq, new w.Set(), new w.Set());
    t(doc.querySelector('.tray [data-a="fertig"]') && /Tippe alle an/.test(sag()), 'Wie viele Felder: Felder antippen, Knopf „Fertig“');
    for (const z of ziele) { tap(z); await sleep(3); }
    doc.querySelector('.tray [data-a="fertig"]').click(); await sleep(50);
    t(new RegExp(`Richtig, alle ${ziele.length} Felder`).test(sag()), 'Alle Felder angetippt: ' + sag());
    await sleep(2000);
    const G = figuren()[0]; tap(w.soloMoves(G.p.toLowerCase(), G.sq, new w.Set(), new w.Set())[0]);
    doc.querySelector('.tray [data-a="fertig"]').click(); await sleep(50);
    t(/vergessen/.test(sag()) && doc.querySelectorAll('#board .m-hint').length > 0, 'Felder vergessen: gelb markiert: ' + sag());
  }
  // 9. Figuren-Buchstaben: Merkhilfe
  {
    await oeffne('k1-buchstaben', 200);
    const karte = () => (doc.querySelector('.tray .merk') || {}).textContent || '';
    t(/K wie König/.test(karte()), 'Merkhilfe beginnt: ' + karte());
    await sleep(1800 * 2);
    t(/T wie Turm/.test(karte()), 'Merkhilfe: ' + karte());
    await sleep(1800 * 3 + 2000);
    t(!doc.querySelector('.tray .merk') && /Welche|Buchstabe|Tippe|Schachspieler/.test(sag()), 'Danach beginnen die Fragen: ' + sag().slice(0, 60));
  }
  // 10. Stellung aufbauen: kein König im Schach
  {
    let schach = 0; for (let i = 0; i < 400; i++) { const s = CA.notation.zufallsStellung(2 + (i % 4), 'w', { ohneSchach: true }); if (w.inCheck(s, 'w') || w.inCheck(s, 'b')) schach++; }
    t(schach === 0, `Stellung aufbauen: 400 Zufallsstellungen, kein König im Schach (${schach})`);
  }
  if (errors.length) { fehl++; console.log('FEHL Skriptfehler:\n  ' + errors.slice(0, 5).join('\n  ')); }
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
