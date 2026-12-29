// Aufruf: npm run test:browser (läuft mit jsdom)
// Das Schachcafé (Lehrkraft 12.12.2026 abends): erste ganze Partie gegen Krümel, Weiterspielen, Rochade-Hinweis, freies Spiel.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document;
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const sag = () => doc.querySelector('.say').textContent;
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!$/); if (los) los.click(); await sleep(150); const ganz = knopf(/^Ganze Partie$/); if (ganz) { ganz.click(); await sleep(150); } await sleep(ms); };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const gedreht = el.classList.contains('gedreht'), col = gedreht ? 7 - (sq & 7) : sq & 7, row = gedreht ? sq >> 3 : 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }

  const K = CA.KAPITEL, ci = K.findIndex(c => c.id === 'k5c');
  t(K.length === 15 && ci === 5 && K[ci].titel === 'Kapitel 6' && K[ci].name === 'Das Schachcafé' && K[ci + 1].id === 'k5b', 'Schachcafé ist Kapitel 6, direkt nach dem Mattturm, danach Mattturm II (15 Kapitel)');
  t(K[ci].stationen.map(s => s.id).join() === 'kc-platz,kc-partie,kc-frei,kc-mira' && K[ci].stationen[1].boss && K[ci].stationen[2].bonus, 'Nimm Platz! → Krümel gegen dich (Prüfung) → Revanche (freiwillig)');
  t(['k2-werte', 'k2-tausch'].every(id => K[CA.findStation(id).ci].id === 'k6') && CA.findStation('kt-boss').st.runden === 1 && CA.findStation('kt-boss').st.titel === 'Treppenmatt allein', 'Werte und Tausch im Fischmarkt; Treppenmatt allein ist die Prüfung (Lehrkraft 14.12.)');
  t(/versperren ihm seine eigenen Bauern/.test(CA.k5gefuehrt.grundreihe[0].matt) && /ganze letzte Reihe/.test(CA.k5gefuehrt.grundreihe[0].matt), 'Grundreihenmatt: die geführte Erklärung sagt genau, warum es Matt ist (seit #67)');

  // Nimm Platz!
  await oeffne('kc-platz', 200);
  t(doc.querySelectorAll('#board [data-p]').length === 32 && /Krümel: Du spielst mit Weiß/.test(sag()), 'Nimm Platz!: ganzes Brett, Krümel erklärt');
  for (let i = 0; i < 4; i++) { const k = knopf(/^Weiter$|^Los geht/); if (k) { k.click(); await sleep(150); } }
  await sleep(300);
  t(CA.starsOf('kc-platz') === 3, 'Nimm Platz!: erledigt');

  // Vorgabe (Lehrkraft 18.12.): Krümel bietet an, mit weniger Figuren zu spielen
  { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation('kc-partie'); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!$/); if (los) los.click(); await sleep(200);
    const ov = (doc.querySelector('.overlay') || {}).textContent || '';
    t(/Wie spielen wir\?/.test(ov) && /Ganze Partie/.test(ov) && /nur mit einem Springer/.test(ov) && /ohne Dame und Türme/.test(ov), 'Vor der Partie: „Wie spielen wir?“ mit drei Vorgaben');
    knopf(/nur mit einem Springer/).click(); await sleep(300);
    const sw = [...doc.querySelectorAll('#board [data-p]')].map(d => d.dataset.p).filter(p => p === p.toLowerCase());
    t(sw.length === 10 && sw.filter(p => p === 'n').length === 1 && /nur meinen König, meine Bauern und einen Springer/.test(sag()), 'Vorgabe Springer: Krümel hat König, 8 Bauern und einen Springer (' + sw.join('') + ')');
    t(P.cafeVorgabe && P.cafeVorgabe['kc-partie'] === 'springer', 'Die Vorgabe wird gemerkt');
    P.cafe = {}; P.cafeVorgabe = {}; }

  // Die Partie: das Kind zieht irgendwelche erlaubten Züge, bis die Partie endet oder „Gemeinsam beenden“ erscheint
  await oeffne('kc-partie', 300);
  t(/Du spielst Weiß/.test(sag()) && !!knopf(/Zurück/) && !!knopf(/Zugfelder aus/), 'Partie: Start mit Zurück und Punkte-Knopf');
  const stellung = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  let erster = '', zurueckOk = false;
  for (let z = 0; z < 120 && CA.starsOf('kc-partie') === 0; z++) {
    const ov = doc.querySelector('.overlay'); if (ov) { const b = [...ov.querySelectorAll('button')].find(x => /Später/.test(x.textContent)); if (b) { b.click(); await sleep(200); continue; } }
    const be = knopf(/Gemeinsam beenden/); if (be) { be.click(); await sleep(2500); break; }
    const s = w.parseFEN(w.toFEN({ b: stellung(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
    const ms = w.legalMoves(s).filter(m => !m.promo || m.promo === 'q'); if (!ms.length) { await sleep(500); continue; }
    const m = ms[Math.floor(Math.random() * ms.length)];
    tap(m.from); tap(m.to); await sleep(950);
    if (z === 0) erster = sag();
    if (z === 2) { const vor = stellung().join(); for (let n = 0; n < 20 && !zurueckOk; n++) { if (n % 5 === 0) { const k = knopf(/Zurück/); if (k) k.click(); } await sleep(200); zurueckOk = stellung().join() !== vor; } } // überlegt Krümel gerade noch, gleich noch einmal tippen
    const u = knopf(/^Dame$/); if (u) { u.click(); await sleep(900); }
  }
  await sleep(2500);
  t(/Und schon spielen wir Schach/.test(erster) || /Krümel/.test(erster), 'Krümel kommentiert den ersten Zug');
  t(zurueckOk, 'Zug zurücknehmen funktioniert');
  t(CA.starsOf('kc-partie') >= 2, 'Partie zu Ende gespielt: Kapitel bestanden (' + CA.starsOf('kc-partie') + ' Sterne), egal mit welchem Ergebnis');
  doc.querySelectorAll('.overlay').forEach(o => o.remove()); CA.showHome(); await sleep(200);
  t(!!doc.getElementById('freispiel'), 'Startseite: Knopf „Freie Partie gegen Krümel“ ist freigeschaltet');

  // Weiterspielen und Rochade-Hinweis
  P.cafe = { 'kc-frei': ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6'] }; P.cafeHinweis = {};
  doc.getElementById('freispiel').click(); // bis zu 6 s warten: bei ausgelastetem Rechner kommt das Fenster später
  for (let i = 0; i < 40 && !/Eure Partie wartet/.test((doc.querySelector('.overlay') || {}).textContent || ''); i++) { await sleep(150); const los = knopf(/^Los!$/); if (los) los.click(); }
  t(/Eure Partie wartet/.test((doc.querySelector('.overlay') || {}).textContent || ''), 'Gespeicherte Partie: „Weiterspielen oder neu anfangen?“');
  knopf(/Weiterspielen/).click(); await sleep(400);
  t(/besonderer Zug/.test((doc.querySelector('.overlay') || {}).textContent || ''), 'Rochade möglich: Krümel bietet an, den besonderen Zug zu zeigen');
  knopf(/Ja, zeig mal/).click(); await sleep(300);
  t(/Rochade/.test(sag()) && doc.querySelectorAll('#board [data-p]').length === 32, 'Rochade wird erklärt, die Partie steht weiter');
  tap(idx('e1')); tap(idx('g1')); await sleep(1500);
  const b2 = stellung();
  t(b2[idx('g1')] === 'K' && b2[idx('f1')] === 'R', 'Rochade gespielt: König g1, Turm f1');

  // Café-Welt (Johannes 28.12.): Karte mit Tischen, Krümel und Mira gegenüber, Beute, Tortenstück
  doc.querySelectorAll('.overlay').forEach(o => o.remove()); delete CA.progress().stars['kc-partie']; CA.cafekarte.dorf(); await sleep(100);
  const tische = [...doc.querySelectorAll('.ck-tisch')];
  t(CA.karten[ci] === CA.cafekarte && tische.map(x => x.dataset.kd).join() === 'kc-platz,kc-partie,kc-frei,kc-mira' && tische[1].classList.contains('jetzt') && tische[2].classList.contains('zu') && doc.querySelector('.ck-katze').dataset.id === 'kc-partie', 'Karte: vier Tische, der nächste leuchtet, das Kätzchen steht daneben');
  tische[2].click(); t(/noch besetzt/.test(doc.querySelector('#kd-mira').textContent) && !doc.querySelector('#board'), 'Karte: ein Tisch, der noch zu ist, öffnet nichts und sagt, warum');
  await oeffne('kc-partie', 200);
  t(doc.querySelectorAll('.cf-gast img').length === 5 && /cafe-kr-/.test(doc.querySelector('.cf-gast img').src) && doc.querySelector('[data-a="tip"]').classList.contains('cf-pfote'), 'Krümel sitzt gegenüber, der Tipp ist seine Pfote');
  w.CAFE.miene('denkt'); t(doc.querySelector('.cf-gast').dataset.miene === 'denkt', 'Krümel wechselt die Miene');
  const S0 = w.parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').b;
  t(w.CAFE.fehlt(S0, w.parseFEN('rnb1kbnr/ppp1pppp/8/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 1').b, false).join('') === 'pq' && w.CAFE.fehlt(S0, w.parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPP1/RNBQKBNQ w Qkq - 0 1').b, true).join('') === 'R', 'Beute: geschlagene Figuren richtig gezählt, ein verwandelter Bauer zählt nicht mit');
  w.CAFE.stueck(S0.map((p, q) => (q === 7 ? '' : p))); t(doc.querySelector('#board').dataset.schnitt === 'ur' && !!doc.querySelector('.cf-schnitt.ur'), 'Nach der Partie: die freie Ecke der Torte wird angeschnitten');
  await oeffne('kc-mira', 200); t(/cafe-mi-/.test(doc.querySelector('.cf-gast img').src) && !doc.querySelector('.cf-pfote'), 'Training mit Mira: Mira sitzt gegenüber');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
