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
    t(!T.sicher(s, 11) && T.sicher(s, 19) && T.sicher(s, 12), 'Sicher ist jedes Feld ohne Schatten, auch das, auf dem gerade noch ein Teller ist');
    { const x = T.gehe({ ...s, koenig: 10 }, 19, () => 0.99); t(!x.getroffen && x.s.koenig === 19 && x.s.teller.includes(11), 'Zieht der König auf das Feld eines Tellers, ist der schon eins tiefer: kein Treffer'); }
    { const y = { gang: 0, thron: 60, koenig: 3, teller: [], treffer: 0, wurf: [4] }; t(T.kippelt(y).join() === '52' && !T.sicher(y, 52) && T.sicher(y, 60), 'Über dem Thron prallt der Teller ab und landet ein Feld davor, der Thron bleibt sicher'); }
    const r = T.gehe(s, 11, () => 0.99); t(r.getroffen && r.s.koenig === 3 && r.s.treffer === 1, 'Unter einen fallenden Teller gelaufen: Klirr, der König geht einen Schritt zurück');
    const r2 = T.gehe({ ...s, teller: [] }, 12, () => 0.99); t(!r2.getroffen && r2.s.koenig === 12, 'Sicherer Schritt: kein Treffer'); }
  { let ohne = 0, an = 0, treffer = 0;
    for (const g of [0, 1, 2]) for (let i = 0; i < 1000; i++) {
      let s = T.start(g), n = 0, am = false; if (!T.sichereSchritte(s).length) ohne++;
      while (!am && n < 60) { const z = T.tipp(s); if (z == null) { ohne++; break; } const r = T.gehe(s, z); s = r.s; am = r.amThron; if (r.getroffen) treffer++; if (!am && !T.sichereSchritte(s).length) ohne++; n++; }
      if (am) an++;
    }
    t(ohne === 0 && treffer === 0 && an === 3000, `3000 Gänge: immer ein sicherer Schritt, wer den Tipps folgt, wird nie getroffen und kommt an (${an}/3000)`); }
  { const s = { gang: 0, thron: 63, koenig: 0, teller: [], treffer: 0, wurf: [2, 5] }, r = T.gehe(s, 1);
    t(r.s.teller.slice().sort().join() === '58,61' && !T.sicher(s, 58) && !r.s.wurf.includes(2) && !r.s.wurf.includes(5), 'Was kippelt, fällt beim nächsten Schritt; in dieselbe Spalte fällt nie zweimal nacheinander ein Teller');
    const max = [0, 0, 0]; let thron = 0, davor = 0;
    for (const g of [0, 1, 2]) for (let i = 0; i < 400; i++) { let q = T.start(g); for (let k = 0; k < 5; k++) { max[g] = Math.max(max[g], q.wurf.length); if (T.schatten(q).includes(q.thron)) thron++; if (q.wurf.includes(q.thron & 7)) davor++; const x = T.gehe(q, T.tipp(q)); if (x.amThron) break; q = x.s; } }
    t(davor > 50, 'Auch in die Spalte mit dem Thron fallen Teller (' + davor + ')'); t(max.join() === '2,3,4' && !thron, 'Vorspeise bis zu 2, Hauptgang bis zu 3, Nachtisch bis zu 4 Teller auf einmal, nie auf den Thron (' + max + ')'); }
  { let nah = 9; const seiten = new Set(); for (let i = 0; i < 600; i++) { const q = T.start(i % 3); nah = Math.min(nah, Math.abs((q.thron & 7) - q.koenig)); seiten.add((q.thron & 7) > 3); }
    t(nah === 5 && seiten.size === 2, 'Es geht immer quer über das Brett: König und Thron stehen mindestens fünf Spalten auseinander, mal links, mal rechts'); }
  t(T.sterne(0, false) === 3 && T.sterne(2, false) === 2 && T.sterne(5, false) === 1 && T.sterne(0, true) === 2, 'Sterne nach Treffern, mit Tipp höchstens 2');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1, 'k1-thron': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const ids = CA.KAPITEL[0].stationen.map(s => s.id), i0 = ids.indexOf('k1-koenig1');
  t(ids.slice(i0, i0 + 5).join() === 'k1-koenig1,k1-koenig-thron,k1-koenig1b,k1-koenig3,k1-koenig2' && !ids.includes('k1-koenig3d') && CA.findStation('k1-koenig3').st.hell === 2 && CA.findStation('k1-koenig3').st.dunkelPflicht
    && w.CatAttack.katzendorf.LAENDER[3].teile.filter(x => !x.demo).map(x => x.id).join() === 'k1-koenig1,k1-koenig-thron,k1-koenig1b,k1-koenig3',
    'Königs-Land: ▶1 Fische, 2 Zum Thron, 3 Hindernisse, 4 Labyrinth (hell, hell, dunkel), dann die Rennbahn');
  const o = CA.findStation('k1-koenig-thron'); CA.openStation(o.ci, o.i); await sleep(200);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(300);
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const lage = () => ({ koenig: S(doc.querySelector('#board [data-p="K"]').dataset.sq), thron: S(doc.querySelector('#board [data-kind="thron"]').dataset.sq),
    teller: [...doc.querySelectorAll('#board [data-kind="teller"]')].map(e => S(e.dataset.sq)), gang: +doc.querySelector('.board-wrap').dataset.menue, wurf: (doc.querySelector('.thron-baron').dataset.wurf || '').split(',').filter(Boolean).map(Number), treffer: 0 });
  { const L = lage(); t((L.koenig >> 3) === 0 && (L.thron >> 3) === 7 && L.teller.length > 0 && doc.querySelectorAll('#board .sq.m-schatten').length > 0 && !doc.querySelector('.timer:not([hidden])') && /Geschirr von oben/.test(doc.querySelector('.say').textContent),
      'König unten, Thron oben, Teller mit Schatten, keine Uhr'); }
  t(!!doc.querySelector('.thron-baron img') && doc.querySelector('.board-wrap').dataset.menue === '0' && /Vorspeise 1\/3/.test(doc.querySelector('.counter').textContent) && w.STORY.k1.thron.length === 3, 'Der Baron lugt über den Brettrand, der erste Gang ist die Vorspeise, davor eine kurze Szene (24.12.)');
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
