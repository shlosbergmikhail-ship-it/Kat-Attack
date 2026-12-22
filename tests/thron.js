// Lehrkraft 22.12.: „Zum Thron!“, das eigene Spiel des Königs (Stein 2 im Königs-Land, statt „Das knackt!“).
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const T = require(path.join(root, 'js/thron.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln
  t(T.schritte(0).sort((a, b) => a - b).join() === '1,8,9' && T.schritte(27).length === 8, 'Der König geht einen Schritt in jede Richtung');
  { const s = { gang: 0, thron: 60, koenig: 3, teller: [19], treffer: 0 };
    t(!T.sicher(s, 11) && !T.sicher(s, 19) && T.sicher(s, 12), 'Sicher ist ein Feld ohne Teller und ohne Schatten (dort, wo ein Teller gleich landet)');
    const r = T.gehe(s, 11, () => 0.99); t(r.getroffen && r.s.koenig === 3 && r.s.treffer === 1, 'Unter einen fallenden Teller gelaufen: Klirr, der König geht einen Schritt zurück');
    const r2 = T.gehe({ ...s, teller: [] }, 12, () => 0.99); t(!r2.getroffen && r2.s.koenig === 12, 'Sicherer Schritt: kein Treffer'); }
  { let ohne = 0, an = 0, treffer = 0;
    for (const g of [0, 1, 2]) for (let i = 0; i < 2000; i++) {
      let s = T.start(g), n = 0, am = false; if (!T.sichereSchritte(s).length) ohne++;
      while (!am && n < 120) { const z = T.tipp(s); if (z == null) { ohne++; break; } const r = T.gehe(s, z); s = r.s; am = r.amThron; if (r.getroffen) treffer++; if (!am && !T.sichereSchritte(s).length) ohne++; n++; }
      if (am) an++;
    }
    t(ohne === 0 && treffer === 0 && an >= 5990, `6000 Gänge: immer ein sicherer Schritt, wer den Tipps folgt, wird nie getroffen und kommt an (${an}/6000)`); }
  t(T.sterne(0, false) === 3 && T.sterne(2, false) === 2 && T.sterne(5, false) === 1 && T.sterne(0, true) === 2, 'Sterne nach Treffern, mit Tipp höchstens 2');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const ids = CA.KAPITEL[0].stationen.map(s => s.id), i0 = ids.indexOf('k1-koenig1');
  t(ids.slice(i0, i0 + 5).join() === 'k1-koenig1,k1-koenig-thron,k1-koenig1b,k1-koenig3,k1-koenig2' && !ids.includes('k1-koenig3d') && CA.findStation('k1-koenig3').st.hell === 2 && CA.findStation('k1-koenig3').st.dunkelPflicht
    && w.CatAttack.katzendorf.LAENDER[3].teile.map(x => x.id).join() === 'k1-koenig1,k1-koenig-thron,k1-koenig1b,k1-koenig3',
    'Königs-Land: ▶1 Fische, 2 Zum Thron, 3 Hindernisse, 4 Labyrinth (hell, hell, dunkel), dann die Rennbahn');
  const o = CA.findStation('k1-koenig-thron'); CA.openStation(o.ci, o.i); await sleep(200);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(300);
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const lage = () => ({ koenig: S(doc.querySelector('#board [data-p="K"]').dataset.sq), thron: S(doc.querySelector('#board [data-kind="thron"]').dataset.sq),
    teller: [...doc.querySelectorAll('#board [data-kind="teller"]')].map(e => S(e.dataset.sq)), gang: 0, treffer: 0 });
  { const L = lage(); t((L.koenig >> 3) === 0 && (L.thron >> 3) === 7 && L.teller.length > 0 && doc.querySelectorAll('#board .sq.m-schatten').length > 0 && !doc.querySelector('.timer:not([hidden])') && /Geschirr von oben/.test(doc.querySelector('.say').textContent),
      'König unten, Thron oben, Teller mit Schatten, keine Uhr'); }
  let n = 0;
  while (!doc.querySelector('.overlay') && n < 200) {
    const L = lage(), z = T.tipp(L); if (z == null) { await sleep(300); n++; continue; }
    tap(z); await sleep(L.thron === z ? 1900 : 40); n++;
  }
  await sleep(1900);
  const ov = doc.querySelector('.overlay');
  t(!!ov && CA.starsOf('k1-koenig-thron') === 3 && /Dreimal zum Thron/.test(ov.textContent), 'Dreimal zum Thron ohne Treffer: 3 Sterne – ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 90) : 'kein Fenster'));
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
