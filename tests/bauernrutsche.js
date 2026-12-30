// Lehrkraft 26.12.: Die Bauernrutsche – der König fängt Bauern auf, die links und rechts herunterrutschen (Bonus im Königs-Land).
const path = require('path'), { JSDOM } = require('jsdom'), root = path.join(__dirname, '..'), B = require(path.join(root, 'js/bauernrutsche.js')), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  t([0, 1, 2, 3, 4, 5].map(B.feld).join() === '0,3,6,2,5,8' && [0, 1, 2, 3, 4, 5].every(r => B.schritte(4, B.feld(r)) === 1), 'Sechs Rutschen, drei je Seite; aus der Mitte erreicht der König jedes Ende mit einem Schritt');
  { let schlecht = 0; for (let i = 0; i < 3000; i++) for (let k = 0; k <= 8; k++) { let o = 4, z = 0; for (const b of B.plan(k)) { if (B.schritte(o, B.feld(b.r)) * 560 + 100 > b.an - z + 1) schlecht++; o = B.feld(b.r); z = b.an; } } t(!schlecht, '27000 Runden: Jeder Bauer ist zu schaffen, auch in der letzten Welle bleibt je Schritt über eine halbe Sekunde'); }
  t(B.sterne(0) === 1 && B.LEBEN === 8 && B.sterne(20) === 2 && B.sterne(40) === 3 && [1, 2, 3, 4, 5, 6].every(w => B.zeiten(w + 2).abstand < B.zeiten(w).abstand) && B.WELLEN * B.JE === 64 && [0, 1, 2, 3, 4].map(B.stufeVon).join('') === '01212', 'Sterne: niemand geht leer aus; jede Welle wird knapper, nach 64 Bauern ist der Baron leer');
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; } });
  const w = dom.window, doc = w.document; await new Promise(r => w.addEventListener('load', r)); await sleep(300); const CA = w.CatAttack, P = CA.progress(); P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; })); CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const s = CA.findStation('k1-koenig2'); CA.openStation(s.ci, s.i); await sleep(300);
  const e = doc.querySelector('.br-buehne'), sag = () => doc.querySelector('.say').textContent; t(!!e && s.st.bonus && s.st.typ === 'rutsche' && e.querySelectorAll('.br-f').length === 9 && e.querySelectorAll('.br-rutsche').length === 6, 'Station: 3x3-Brett, sechs Rutschen, weiter freiwillig');
  e.gehe(0); t(e.pruef().koenig === 0, 'Ein Schritt schräg geht'); e.gehe(8); t(e.pruef().koenig === 0 && /immer nur einen Schritt/.test(sag()), 'Zwei Schritte auf einmal gehen nicht, Mira sagt warum'); e.gehe(4);
  await sleep(3200); t(e.pruef().laeuft && e.querySelectorAll('.br-bauer').length >= 1 && !!e.querySelector('.br-f.ziel'), 'Der erste Bauer rutscht, sein Feld leuchtet');
  e.gehe(B.feld(e.pruef().L[0].r)); await sleep(4200); t(e.pruef().gefangen === 1 && e.querySelectorAll('.br-drin .da').length === 1, 'König steht davor: aufgefangen, der Bauer sitzt im Korb');
  await sleep(3600); t(e.pruef().verfehlt === 0 && e.pruef().L.filter(b => b.weg).length >= 2, 'Übungsrunde: Wer ins Heu plumpst, zählt noch nicht');
  for (let i = 0; i < 260 && !doc.querySelector('.overlay'); i++) await sleep(300);
  const o = doc.querySelector('.overlay'); t(!!o && e.pruef().verfehlt === 8 && /Bauern aufgefangen/.test(o.textContent) && P.rekorde['k1-koenig2-bauern'] === e.pruef().gefangen, 'Acht im Heu (ein König hat acht Bauern): Schluss, Rekord gemerkt');
  CA.showHome(); await sleep(400); t(!errors.length, 'keine Skriptfehler ' + errors.join(' | ')); console.log(`\n${ok} OK, ${fail} FEHL`); process.exit(fail ? 1 : 0);
})();
