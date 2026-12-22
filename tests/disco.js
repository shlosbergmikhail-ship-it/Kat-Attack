// Lehrkraft 22.12.: Katzen-Disco, das eigene Spiel des Läufers (Stein 4 im Läufer-Land).
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const D = require(path.join(root, 'js/disco.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln
  t(D.ziele(0).length === 7 && D.ziele(0, new Set([18])).join() === '9', 'Läufer zieht schräg und wird aufgehalten');
  { let schlecht = 0;
    for (const teil of [1, 2, 3]) for (let i = 0; i < 1000; i++) {
      const x = D.tanz(teil), L = x.L, Dd = x.D;
      if (!D.hell(L) || D.hell(Dd)) schlecht++;
      const wer = f => (D.hell(f) ? L : Dd), anderer = f => (D.hell(f) ? Dd : L);
      if (teil === 1 && !D.ziele(wer(x.flaechen[0]), new Set([anderer(x.flaechen[0])])).includes(x.flaechen[0])) schlecht++;
      if (teil === 2 && (x.flaechen.length !== 2 || !D.hell(x.flaechen[0]) || D.hell(x.flaechen[1]))) schlecht++;
      if (teil === 3) { const f = x.flaechen[0], z = D.ziele(wer(f), new Set([anderer(f)])); if (z.includes(f) || !z.some(m => D.ziele(m, new Set([anderer(f)])).includes(f))) schlecht++; }
    }
    t(schlecht === 0, '3000 Tänze: ein heller und ein dunkler Läufer; Teil 1 mit einem Zug, Teil 2 je eine helle und dunkle Fläche, Teil 3 nur mit Zwischenstopp'); }
  t(D.PLAN.join() === '1,1,1,2,2,3,3' && D.sterne(0, false) === 3 && D.sterne(0, true) === 2 && D.sterne(5, false) === 1, 'Steigerung 3 + 2 + 2 Tänze; Sterne nach Fehltritten, Tipp höchstens 2');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const o = CA.findStation('k1-laeufer-disco'); CA.openStation(o.ci, o.i); await sleep(200);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(1700);
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const sag = () => doc.querySelector('.say').textContent;
  const lage = () => ({ b: [...doc.querySelectorAll('#board [data-p="B"]')].map(e => S(e.dataset.sq)), f: [...doc.querySelectorAll('#board .sq.m-disco')].map(e => S(e.dataset.sq)) });
  t(doc.querySelector('.disco-kugel') && doc.querySelectorAll('.disco-kegel').length === 3 && doc.querySelectorAll('.disco-tanz .disco-katze').length === 4 && /Musik/.test(doc.querySelector('.tray').textContent) && !doc.querySelector('.timer:not([hidden])'),
    'Disco: Kugel, drei Lichtkegel, tanzende Katzen, Musikknopf, keine Uhr');
  { const L = lage(); t(L.b.length === 2 && L.b.filter(D.hell).length === 1 && L.f.length === 1 && /Welcher Läufer/.test(sag()), 'Teil 1: zwei Läufer (hell und dunkel), eine leuchtende Tanzfläche');
    // falscher Läufer: freundliche Erklärung, kein Zug, weiter im selben Tanz
    const f = L.f[0], falsch = L.b.find(q => D.hell(q) !== D.hell(f)), z = D.ziele(falsch, new Set(L.b.filter(q => q !== falsch)));
    tap(falsch); tap(z[0]); await sleep(50);
    t(/Tanzfläche ist (hell|dunkel)/.test(sag()) && lage().b.includes(falsch) && lage().f.length === 1, 'Falscher Läufer: Erklärung zur Farbe, kein Zug, derselbe Tanz bleibt'); }
  let n = 0;
  while (!doc.querySelector('.overlay') && n < 40) {
    const L = lage(); if (!L.f.length) { await sleep(400); n++; continue; }
    const f = L.f[0], wer = L.b.find(q => D.hell(q) === D.hell(f)), anderer = L.b.find(q => q !== wer), z = D.ziele(wer, new Set([anderer]));
    const nach = z.includes(f) ? f : z.find(m => D.ziele(m, new Set([anderer])).includes(f));
    tap(wer); tap(nach); await sleep(L.f.length === 1 && nach === f ? 1700 : 60); n++;
  }
  await sleep(1800);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-laeufer-disco') === 2 && /Fehltritt/.test(ov.textContent) && /auf seiner Farbe/.test(ov.textContent), 'Sieben Tänze geschafft, ein Fehltritt: 2 Sterne – ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 100) : 'kein Fenster'));
  // --- Labyrinth-Stein: zweimal hell, dann gehört der dunkle Durchgang dazu (Lehrkraft 22.12.)
  doc.querySelectorAll('.overlay').forEach(x => x.remove());
  { const m = CA.findStation('k1-laeufer-lab'); CA.openStation(m.ci, m.i); await sleep(200);
    const l2 = doc.querySelector('.overlay [data-k]'); if (l2) l2.click(); await sleep(400);
    let dunkelFenster = null;
    for (let runde = 0; runde < 3; runde++) {
      const kisten = new Set([...doc.querySelectorAll('#board .item-layer [data-kind="wall"]')].map(e => S(e.dataset.sq)));
      const ziel = S(doc.querySelector('#board .item-layer [data-kind="target"]').dataset.sq), start = S(doc.querySelector('#board [data-p="B"]').dataset.sq);
      if (runde === 2) { // erst merken, dann „Bereit“
        const b = [...doc.querySelectorAll('.tray button')].find(x => /Bereit/.test(x.textContent)); if (b) b.click(); await sleep(300);
      }
      const vor = new Map([[start, -1]]), Q = [start];
      while (Q.length) { const q = Q.shift(); if (q === ziel) break; for (const z of D.ziele(q, kisten)) if (!vor.has(z)) { vor.set(z, q); Q.push(z); } }
      const weg = []; for (let q = ziel; q !== start; q = vor.get(q)) weg.unshift(q);
      let von = start; for (const q of weg) { tap(von); tap(q); von = q; await sleep(30); }
      await sleep(1300);
      if (runde === 1) { dunkelFenster = doc.querySelector('.overlay'); if (dunkelFenster) { t(/Jetzt wird es dunkel/.test(dunkelFenster.textContent) && dunkelFenster.querySelectorAll('[data-k]').length === 1, 'Nach zwei hellen Labyrinthen: „Jetzt wird es dunkel!“ mit nur einem Knopf, der dunkle Durchgang gehört dazu'); dunkelFenster.querySelector('[data-k]').click(); await sleep(400); } }
    }
    await sleep(800);
    const ov = doc.querySelector('.overlay');
    t(!!dunkelFenster && !!ov && CA.starsOf('k1-laeufer-lab') >= 2 && /Dunkeln/.test(ov.textContent), 'Labyrinth-Stein nach dem dunklen Durchgang geschafft: ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 80) : 'kein Fenster'));
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
