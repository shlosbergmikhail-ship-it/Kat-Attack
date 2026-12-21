// Lehrkraft 21.12.: Das große Erdbeben und das Nachbeben (Extra-Stationen auf dem Dorfplatz, Idee nach „Owlys Überquerung“).
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const E = require(path.join(root, 'js/erdbeben.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln und Erzeugung
  { const z = E.ziele('R', 0, new Set([16])); t(z.includes(8) && !z.includes(16) && !z.includes(24) && z.includes(7), 'Turm: ein Hindernis hält ihn auf, darüber geht es nicht');
    const n = E.ziele('N', 1, new Set([9, 10, 17, 16])); t(n.includes(18) && n.includes(11) && !n.includes(16), 'Springer: springt über Hindernisse, landet aber nicht darauf'); }
  for (const stufe of [2, 3]) {
    let schlecht = 0, lbs = [];
    for (let i = 0; i < 200; i++) {
      const a = E.aufgabe(stufe); if (!a) { schlecht++; continue; }
      lbs.push(a.untergrenze);
      let f = a.figuren.map(x => ({ ...x })); const ball = new Set(a.hindernisse);
      for (const z of a.weg.slice().reverse()) { const k = f.findIndex(x => x.sq === z.nach); const bes = new Set([...ball, ...f.filter((_, j) => j !== k).map(x => x.sq)]); if (k < 0 || !E.ziele(f[k].p, z.nach, bes).includes(z.von)) { schlecht++; break; } f[k] = { ...f[k], sq: z.von }; }
      if (!E.geloest(f) || a.figuren.length !== 8 || a.figuren.some(x => (x.sq >> 3) < 2) || a.hindernisse.some(q => q < 8) || a.hindernisse.length !== (stufe === 3 ? 9 : 0) || a.weg.length < a.untergrenze) schlecht++;
    }
    t(schlecht === 0, `Stufe ${stufe}: 200 Aufgaben, alle lösbar (Rückweg führt in die Grundstellung), alle acht Figuren ab Reihe 3, ${stufe === 3 ? 'neun Hindernisse' : 'keine Hindernisse'}; Untergrenze ${Math.min(...lbs)} bis ${Math.max(...lbs)} Züge`);
  }
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const sag = () => doc.querySelector('.say').textContent;
  const K1 = CA.KAPITEL[0], ids = K1.stationen.map(s => s.id);
  t(ids.indexOf('k1-erdbeben') === ids.indexOf('k1-aufstellung') + 1 && ids.indexOf('k1-nachbeben') === ids.indexOf('k1-erdbeben') + 1 && ids.indexOf('k1-boss') === ids.indexOf('k1-nachbeben') + 1
    && ['k1-erdbeben', 'k1-nachbeben'].every(id => CA.findStation(id).st.bonus && CA.findStation(id).st.typ === 'erdbeben'), 'Dorfplatz: großes Erdbeben und Nachbeben als Extra-Stationen zwischen Grundstellung und Prüfung');
  t(w.CatAttack.katzendorf.LAENDER[6].abs.map(a => a.id).join() === 'k1-erdbeben,k1-nachbeben', 'Dorfkarte: zwei Kästen neben der Grundstellung');
  for (const id of ['k1-erdbeben', 'k1-nachbeben']) {
    const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(200);
    const los = doc.querySelector('.overlay [data-k]'); if (los) los.click();
    await sleep(1800);
    const A = w.Erdbeben.aktuell();
    const figs = () => [...doc.querySelectorAll('#board [data-p]')].map(e => e.dataset.p).sort().join('');
    t(figs() === 'BBKNNQRR' && !doc.querySelector('#board [data-p="P"]') && doc.querySelectorAll('#board [data-kind]').length === (id === 'k1-nachbeben' ? 9 : 0) && !doc.querySelector('.timer:not([hidden])'),
      `${o.st.titel}: acht Figuren ohne Bauern, ${id === 'k1-nachbeben' ? 'neun Hindernisse' : 'keine Hindernisse'}, keine Uhr`);
    // ein falscher Zug und Rückgängig
    const erster = A.weg[A.weg.length - 1];
    tap(erster.nach); tap(erster.von); await sleep(50);
    t(/Züge: 1/.test(doc.querySelector('.counter').textContent), 'Zugzähler zählt');
    [...doc.querySelectorAll('.tray button')].find(b => /Zug zurück/.test(b.textContent)).click(); await sleep(50);
    t(/Züge: 0/.test(doc.querySelector('.counter').textContent) && /zurückgenommen/.test(sag()), 'Zug zurück');
    // Lösung: die Verstreuung rückwärts spielen
    for (const z of A.weg.slice().reverse()) { tap(z.nach); tap(z.von); await sleep(5); }
    await sleep(1400);
    const ov = doc.querySelector('.overlay');
    t(!!ov && CA.starsOf(id) === (A.weg.length - A.untergrenze <= 2 ? 3 : A.weg.length - A.untergrenze <= 6 ? 2 : 1) && /Mit weniger als \d+ Zügen geht es nicht/.test(ov.textContent), `${o.st.titel} gelöst: ` + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 110) : 'kein Fenster'));
    // „Nochmal“ bringt dieselbe Aufgabe
    const noch = [...ov.querySelectorAll('button')].find(b => /Nochmal/.test(b.textContent));
    if (noch) { noch.click(); await sleep(400); const l2 = doc.querySelector('.overlay [data-k]'); if (l2) l2.click(); await sleep(400); }
    t(w.Erdbeben.aktuell() === A && /Dieselbe Aufgabe noch einmal\. Letztes Mal: \d+ Züge/.test(sag()), '„Nochmal“: dieselbe Aufgabe, mit der Zugzahl vom letzten Mal');
    doc.querySelector('[data-a="restart"]').click(); await sleep(1800);
    t(w.Erdbeben.aktuell() !== A, '„Neu“: eine neue Aufgabe');
    doc.querySelectorAll('.overlay').forEach(x => x.remove());
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
