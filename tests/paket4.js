// Paket 4 (Lehrkraft 19.12.2026): neue Stationen und Turnierlager in drei Zelten, im Browser mit echten Klicks aufs Brett.
// „Achtung, gefesselt!“, „Spieß oder Fesselung?“, „Die letzten zwei Stufen“ (Matt in 2 mit zwei Türmen), Turnierlager.
// Aufruf: node tests/paket4.js
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const errors = [];
  let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(), K = CA.KAPITEL;
  P.kaetzchen = { variante: 'grau', name: '' }; P.seen = { 'prolog-start': 1 };
  K.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const gedreht = el.classList.contains('gedreht'), col = gedreht ? 7 - (sq & 7) : sq & 7, row = gedreht ? sq >> 3 : 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const sag = () => (doc.querySelector('.say') || doc.querySelector('#say') || { textContent: '' }).textContent;
  const oeffne = async id => { weg(); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(300); const los = [...doc.querySelectorAll('.overlay button')].find(b => /^Los!$/.test(b.textContent.trim())); if (los) { los.click(); await sleep(200); } };
  const lies = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const brettFen = () => w.toFEN({ b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }).split(' ')[0];

  // ---------- Achtung, gefesselt! ----------
  await oeffne('k8-gefesselt');
  t(/gefesselt/.test(sag()), 'Achtung, gefesselt!: Auftrag „Eine deiner Figuren ist gefesselt …“');
  let richtig = 0;
  for (let r = 0; r < 6; r++) {
    const aktuell = brettFen();
    const P = w.GEFESSELT.find(x => x.fen.split(' ')[0] === aktuell) || null;
    if (r === 0) { // erst ein falscher Tipp: der König
      const k = P ? P.koenig : -1; if (k >= 0) { tap(k); await sleep(50); t(/Der König selbst ist nie gefesselt/.test(sag()), 'König angetippt: „Der König selbst ist nie gefesselt …“'); }
    }
    if (!P) break;
    tap(P.figur); await sleep(60);
    if (/Richtig!/.test(sag()) && /darf .* die Angriffslinie nicht verlassen/.test(sag())) richtig++;
    await sleep(3800);
  }
  await sleep(400);
  t(richtig === 6, `Achtung, gefesselt!: gefesselte Figur antippen → „Richtig! … darf die Angriffslinie nicht verlassen“ (${richtig} von 6)`);
  t(CA.starsOf('k8-gefesselt') === 3, 'Alle sechs richtig: drei Sterne (' + CA.starsOf('k8-gefesselt') + ')');

  // ---------- Spieß oder Fesselung? ----------
  await oeffne('k8-welches');
  t(!!doc.querySelector('[data-a="spiess"]') && !!doc.querySelector('[data-a="fesselung"]') && doc.querySelectorAll('#board .arrow').length >= 1, 'Spieß oder Fesselung?: Pfeil auf dem Brett, zwei Knöpfe');
  w.document.querySelector('[data-a="spiess"]').click(); await sleep(60);
  t(/Ein Spieß:|Eine Fesselung:/.test(sag()) && /Richtig!|Nicht ganz/.test(sag()), 'Nach der Antwort: Erklärung, was Spieß bzw. Fesselung ist');

  // ---------- Die letzten zwei Stufen ----------
  t(CA.TYPES.gefesselt && CA.TYPES.motivquiz && w.TAKTIK.treppe2.length >= 10 && w.TAKTIK['treppe2.gefahr'].length >= 8, 'Neue Stationsarten und Aufgabentöpfe sind geladen');
  await oeffne('kt-zwei');
  t(/in 2 Zügen matt/.test(sag()) && /Bauerndiplom/.test(sag()), 'Die letzten zwei Stufen: Einführung „Setz in 2 Zügen matt! … Bauerndiplom“');
  { const T2 = [...w.TAKTIK.treppe2, ...w.TAKTIK['treppe2.gefahr']]; let geschafft = 0, gefahr = 0;
    for (let r = 0; r < 6; r++) {
      const P = T2.find(x => x.fen.split(' ')[0] === brettFen()); if (!P) break;
      if (/gefahr/.test(P.id)) gefahr++;
      tap(idx(P.loesung.slice(0, 2))); tap(idx(P.loesung.slice(2, 4))); await sleep(2600);
      const s0 = { b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }, s = w.parseFEN(w.toFEN(s0));
      const m = w.legalMoves(s).find(x => { const n = w.makeMove(s, x); return w.inCheck(n) && !w.legalMoves(n).length; });
      if (!m) break;
      tap(m.from); tap(m.to); await sleep(2200); geschafft++;
    }
    await sleep(800);
    t(geschafft === 6 && gefahr === 3, `Die letzten zwei Stufen: 6 × Matt in 2 gespielt, davon 3 mit Turm in Gefahr (${geschafft}, ${gefahr})`);
    t(CA.starsOf('kt-zwei') === 3, 'Ohne Fehler: drei Sterne (' + CA.starsOf('kt-zwei') + ')'); }

  // ---------- Turnierlager ----------
  CA.showHome(); await sleep(50);
  const text = doc.body.textContent;
  t(/Zelt 1: Notation/.test(text) && /Zelt 2: Sonderregeln/.test(text) && /Zelt 3: Turnierpraxis/.test(text), 'Turnierlager in der Liste: Zelt 1 Notation, Zelt 2 Sonderregeln, Zelt 3 Turnierpraxis');
  const lager = K.find(c => c.id === 'kl'), boss = lager.stationen.find(s => s.boss);
  t(boss.id === 'k10-diplom' && boss.typ === 'diplom', 'Prüfung des Turnierlagers: Probe-Bauerndiplom');
  await oeffne('k10-diplom'); weg();
  doc.querySelector('[data-a="testok"]').click(); await sleep(150);
  t(CA.kapitelGeschafft(lager), 'Probe-Diplom bestanden → Turnierlager geschafft');
  weg();
  // Mäusehafen und Königshof: Kür
  CA.weltkarte.kapitel(K.findIndex(c => c.id === 'k2')); await sleep(30);
  t(/Worauf passt die Figur auf\?/.test(doc.querySelector('.wk-seite').textContent), 'Mäusehafen: „Worauf passt die Figur auf?“ als Kür am Rand');
  CA.weltkarte.kapitel(K.findIndex(c => c.id === 'k4')); await sleep(30);
  t(/Finde alle Wege/.test(doc.querySelector('.wk-seite').textContent), 'Königshof: „Finde alle Wege“ als Kür am Rand');
  CA.weltkarte.kapitel(K.findIndex(c => c.id === 'k5d')); await sleep(30);
  t(/Nicht immer die Dame!/.test(doc.querySelector('.wk-seite').textContent), 'Damenschloss: „Nicht immer die Dame!“ als Kür am Rand');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
