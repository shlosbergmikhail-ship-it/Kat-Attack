// Aufruf: node tests/torwart.js – „Tatze im Tor“ (k3-torwart): Regeln, Strafraum und ein ganzes Spiel im Browser (jsdom)
const path = require('path'), { JSDOM } = require('jsdom'), T = require('../js/torwart.js');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const S = (c, r, B, art = 'R') => ({ ...T.neu(), art, c, r, bauern: B.map(([c, r], i) => ({ id: i + 1, c, r })) });
  t(T.ziele(S(3, 1, [])).length === 9 && T.ziele(S(3, 1, [])).every(z => z.r <= 3) && T.ziele(S(3, 1, [], 'Q')).every(z => z.r <= 3), 'Turm und Dame bleiben im Strafraum');
  t(!T.ziele(S(3, 3, [[3, 4]])).some(z => z.b) && T.ziele(S(3, 1, [[3, 3]])).some(z => z.b && z.r === 3), 'Geschlagen wird erst im Strafraum');
  t(!T.ziele(S(0, 1, [[2, 1]])).some(z => z.r === 1 && z.c > 2), 'Niemand springt über einen Bauern');
  { const s = S(3, 2, [[4, 3]]), e = T.lauf(s); t(!!e.umgerannt && s.tore === 1 && s.r === 1 && !s.bauern.length, 'Auf einem bedrohten Feld wird der Torwart umgerannt'); }
  { const s = S(3, 2, [[3, 3]]), e = T.lauf(s); t(!e.umgerannt && s.tore === 0 && s.bauern[0].r === 3, 'Direkt vor dem Bauern: Er kommt nicht weiter'); }
  { const s = S(3, 1, [[7, 1], [0, 5]]), e = T.lauf(s); t(e.tore.length === 1 && s.tore === 1 && s.bauern[0].r === 4, 'Von der Torlinie ins Tor, die anderen laufen ein Feld'); }
  { // stur oben warten darf nicht reichen (Johannes 26.12.), vorausschauend spielen schon
    let saat = 7; const rnd = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
    const spiel = w => { const s = S(3, 1, [[5, 4], [2, 7]]); s.nr = 2; s.vorrat = 0; let n = 0; while (s.tore < T.LEBEN && n++ < 1000) { const z = w(s); T.ziehe(s, z.c, z.r); if (s.gehalten >= T.WECHSEL) s.art = 'Q'; T.lauf(s); T.kommt(s, rnd); if (!s.bauern.length) { s.vorrat = 1; T.kommt(s, rnd); } } return s.tore >= T.LEBEN ? s.gehalten : 9999; };
    const mittel = w => { const L = Array.from({ length: 80 }, () => spiel(w)).sort((a, b) => a - b); return [L[40], L[79]]; };
    const oben = mittel(s => { const Z = T.ziele(s), b = Z.filter(z => z.b); return b[0] || Z.filter(z => z.r === 3)[0] || Z[0]; }), gut = mittel(T.rat);
    t(oben[0] < 15 && gut[0] >= 25 && gut[1] < 200, `Oben warten hält ${oben[0]}, vorausschauen ${gut[0]}; jedes Spiel endet`);
  }
  t(T.sterne(9) === 1 && T.sterne(10) === 2 && T.sterne(24) === 2 && T.sterne(25) === 3, 'Sterne ab 1, 10 und 25');

  const errors = [], dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = q => ({ matches: /reduce/.test(q), addListener() {}, addEventListener() {} }); w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); } });
  const w = dom.window, doc = w.document; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, P = CA.progress(), f = CA.findStation('k3-torwart'); P.seen = P.seen || {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; })); CA.openStation(f.ci, f.i); await sleep(300);
  const e = doc.querySelector('.ti-platz'), sag = () => doc.querySelector('.say').textContent, frei = async () => { for (let i = 0; i < 100 && !e.frei(); i++) await sleep(10); };
  t(!!e && f.st.bonus && f.st.ohneGold && e.querySelector('#board') && e.querySelectorAll('.sq').length === 64 && e.querySelectorAll('.sq.m-dot').length === 9 && e.querySelectorAll('.sq.sel').length === 1 && e.querySelectorAll('.co-f').length === 8, 'Station offen: normales Brett mit Feldnamen, Turm gelb, neun Züge');
  await e.tippe(3, 7); t(/Strafraum/.test(sag()) && e.pruef().r === 1, 'Zu weit oben getippt: Tatze erklärt den Strafraum');
  let n = 0; while (e.pruef().tore < T.LEBEN && n++ < 400) { const z = w.Torwart.ziele(e.pruef()); const m = e.pruef().gehalten < 11 ? w.Torwart.rat(e.pruef()) : z[n % z.length]; await e.tippe(m.c, m.r); if (e.pruef().tore < T.LEBEN) await frei(); }
  const g = e.pruef().gehalten; await sleep(1900); const o = doc.querySelector('.overlay');
  t(!!o && o.textContent.includes(`${g} B`) && P.rekorde['k3-torwart-gehalten'] === g && CA.starsOf('k3-torwart') === T.sterne(g), `Ganzes Spiel: ${g} gehalten, Rekord und Sterne gespeichert`);
  t(g < 10 || e.pruef().art === 'Q', 'Nach zehn gehaltenen Bällen steht die Dame im Tor');
  t(!errors.length, 'keine Skriptfehler' + (errors.length ? ': ' + errors[0] : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();
