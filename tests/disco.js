// Lehrkraft 22.12.: Katzen-Disco „Die Disco füllt sich“, das eigene Spiel des Läufers (Stein 4 im Läufer-Land).
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const D = require(path.join(root, 'js/disco.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = []; let ok = 0, fail = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fail++; console.log('FEHL', m); } };
  // --- Regeln
  t(D.ziele(0).length === 7 && D.ziele(0, new Set([18])).join() === '9', 'Läufer zieht schräg, eine Katze hält ihn auf');
  { const s = D.start(); t(D.hell(s.L) && !D.hell(s.D) && s.offen.length === 2 && s.offen.some(D.hell) && s.offen.some(q => !D.hell(q)) && s.offen.every(q => D.weite(s[D.werFuer(q)], q, D.blocker(s, D.werFuer(q))) === 1),
      'Start: heller und dunkler Läufer, Song 1 mit einer hellen und einer dunklen Tanzfläche, je einen Zug entfernt'); }
  { const s = D.start(), q = s.offen[0], wer = D.werFuer(q), r = D.ziehe(s, wer, q);
    t(r.flaecheErreicht && r.s.katzen.includes(q) && r.s[wer] === q, 'Läufer auf der Tanzfläche: dort tanzt jetzt eine Katze');
    const weg = D.ziele(q, D.blocker(r.s, wer)).find(x => x !== q), r2 = weg != null ? D.ziehe(r.s, wer, weg) : null;
    t(!r2 || (r2.s.katzen.includes(q) && !D.erlaubt(r2.s, wer, q)), 'Die Katze bleibt, wenn der Läufer geht, und steht dann im Weg'); }
  { let schlecht = 0, kurz = 0;
    for (let i = 0; i < 3000; i++) {
      let s = D.start(), z = 0, fertig = false;
      while (!fertig && z < 300) {
        let wer, nach;
        if (Math.random() < 0.15) { wer = Math.random() < 0.5 ? 'L' : 'D'; const zs = D.ziele(s[wer], D.blocker(s, wer)); if (!zs.length) { schlecht++; break; } nach = zs[Math.floor(Math.random() * zs.length)]; }
        else { const q = s.offen[Math.floor(Math.random() * s.offen.length)]; wer = D.werFuer(q); nach = D.ersterZug(s[wer], q, D.blocker(s, wer)); if (nach == null) { schlecht++; break; } }
        const r = D.ziehe(s, wer, nach); s = r.s; z++; fertig = r.fertig;
        if (s.offen.some(q => s.katzen.includes(q) || q === s.L || q === s.D)) schlecht++;
      }
      if (!fertig) schlecht++; if (s.katzen.length < 12) kurz++;
    }
    t(schlecht === 0 && kurz <= 3, `3000 Partys (auch mit Zufallszügen): nie eine Sackgasse, jede endet; ${3000 - kurz} mit zwölf Katzen`); }
  { // 28.12.: Die Katze, die dem dunklen Läufer Platz macht, darf den hellen nicht in der Ecke einsperren
    let zu = 0; for (let i = 0; i < 400; i++) { const r = D.rette({ L: 7, D: 0, katzen: [9], offen: [], song: 4 }); if (!D.ziele(r.s.L, D.blocker(r.s, 'L')).length || !D.ziele(r.s.D, D.blocker(r.s, 'D')).length) zu++; }
    t(zu === 0, 'Rettung: Die ausweichende Katze sperrt den anderen Läufer nicht ein'); }
  t(D.SONGS.join() === '2,2,2,3,3' && D.sterne(0, false) === 3 && D.sterne(0, true) === 2 && D.sterne(5, false) === 1, 'Fünf Songs mit 2, 2, 2, 3, 3 Tanzflächen; Sterne nach Fehltritten, Tipp höchstens 2');
  // --- Station im Browser
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html') + '?test=turnier2027',
    beforeParse(w) { w.addEventListener('error', e => errors.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.speechSynthesis = undefined; } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(300);
  const CA = w.CatAttack, doc = w.document, P = CA.progress();
  P.kaetzchen = { variante: 'rot', name: 'Kralle' }; P.seen = { 'prolog-start': 1 }; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));
  CA.showZimmer(); doc.querySelectorAll('.overlay').forEach(x => x.remove());
  const o = CA.findStation('k1-laeufer-disco'); CA.openStation(o.ci, o.i); await sleep(200);
  const los = doc.querySelector('.overlay [data-k]'); if (los) los.click(); await sleep(400);
  t(/nur auf hellen Feldern/.test(doc.querySelector('.say').textContent) && doc.querySelectorAll('#board .arrow').length >= 1, 'Erster Besuch: Pfeile zeigen, dass ein Läufer auf Hell bleibt (Lehrkraft 25.12.: zeigen statt erklären)'); await sleep(7000);
  const S = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const tap = q => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: (q & 7) * 100 + 50, clientY: (7 - (q >> 3)) * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); } };
  const sag = () => doc.querySelector('.say').textContent;
  const lage = () => {
    const b = [...doc.querySelectorAll('#board [data-p="B"]')].map(e => S(e.dataset.sq));
    return { L: b.find(D.hell), D: b.find(q => !D.hell(q)), offen: [...doc.querySelectorAll('#board .sq.m-disco')].map(e => S(e.dataset.sq)),
      katzen: [...doc.querySelectorAll('#board .sq')].filter(e => e.querySelector('.disco-gast')).map(e => S(e.dataset.sq)) };
  };
  t(doc.querySelector('.disco-kugel') && /Song 1 von 5/.test(doc.querySelector('.disco-pult').textContent) && /Musik/.test(doc.querySelector('.tray').textContent) && !doc.querySelector('.timer:not([hidden])') && /legt auf/.test(sag()),
    'Disco: Discokugel, DJ-Pult „Song 1 von 5“, Musikknopf, keine Uhr');
  { const L = lage(), f = L.offen[0], falsch = D.hell(f) ? L.D : L.L;
    tap(falsch); tap(f); await sleep(50);
    t(/tanzt nur auf (hellen|dunklen) Feldern!/.test(sag()) && lage().offen.length === 2 && !lage().katzen.length, 'Falscher Läufer: Erklärung zur Farbe, kein Zug, keine Strafe außer dem Stern'); }
  let n = 0, mitKatze = false;
  while (!doc.querySelector('.overlay') && n < 120) {
    const L = lage(); if (!L.offen.length) { await sleep(300); n++; continue; }
    const s = { L: L.L, D: L.D, katzen: L.katzen, offen: L.offen, song: 0 };
    const q = L.offen[0], wer = D.werFuer(q), nach = D.ersterZug(s[wer], q, D.blocker(s, wer));
    if (nach == null) { await sleep(300); n++; continue; }
    tap(s[wer]); tap(nach); await sleep(80); n++;
    if (lage().katzen.length >= 3) mitKatze = true;
  }
  t(mitKatze, 'Die Katzen bleiben auf dem Brett, die Tanzfläche füllt sich');
  await sleep(3000);
  const ov = doc.querySelector('.overlay');
  { // Lehrkraft 24.12.: Die Kätzchen tanzen im Takt (acht Figuren je Kätzchen), DJ Krümel legt auf
    const k = [...doc.querySelectorAll('.disco-tanz .dk.tanz')], vor = k[0] && k[0].style.getPropertyValue('--b'); await sleep(520);
    t(k.length === 12 && !!doc.querySelector('.disco-dj.tanz') && k[0].style.getPropertyValue('--b') !== vor && ['rot', 'grau', 'sw', 'creme', 'dj'].every(x => require('fs').existsSync(path.join(root, `bilder/tanz-${x}.webp`))), 'Zwölf Kätzchen wechseln im Takt die Tanzfigur');
  }
  t(!!ov && CA.starsOf('k1-laeufer-disco') === 2 && /Fehltritt/.test(ov.textContent) && /auf seiner Farbe/.test(ov.textContent), 'Party geschafft, ein Fehltritt: 2 Sterne – ' + (ov ? ov.textContent.replace(/\s+/g, ' ').slice(0, 100) : 'kein Fenster'));
  // --- Labyrinth-Stein: zweimal hell, dann gehört der dunkle Durchgang dazu (Lehrkraft 22.12.)
  doc.querySelectorAll('.overlay').forEach(x => x.remove());
  { const m = CA.findStation('k1-laeufer-lab'); CA.openStation(m.ci, m.i); await sleep(200);
    const l2 = doc.querySelector('.overlay [data-k]'); if (l2) l2.click(); await sleep(400);
    let dunkelFenster = null;
    for (let runde = 0; runde < 3; runde++) {
      const kisten = new Set([...doc.querySelectorAll('#board .item-layer [data-kind="wall"]')].map(e => S(e.dataset.sq)));
      const ziel = S(doc.querySelector('#board .item-layer [data-kind="target"]').dataset.sq), start = S(doc.querySelector('#board [data-p="B"]').dataset.sq);
      if (runde === 2) { const b = [...doc.querySelectorAll('.tray button')].find(x => /Bereit/.test(x.textContent)); if (b) b.click(); await sleep(300); }
      const vor = new Map([[start, -1]]), Q = [start];
      while (Q.length) { const q = Q.shift(); if (q === ziel) break; for (const z of D.ziele(q, kisten)) if (!vor.has(z)) { vor.set(z, q); Q.push(z); } }
      const weg = []; for (let q = ziel; q !== start; q = vor.get(q)) weg.unshift(q);
      let von = start; for (const q of weg) { tap(von); tap(q); von = q; await sleep(30); }
      await sleep(1300);
      if (runde === 1) { dunkelFenster = doc.querySelector('.overlay'); if (dunkelFenster) { t(/Jetzt wird es dunkel/.test(dunkelFenster.textContent) && dunkelFenster.querySelectorAll('[data-k]').length === 1, 'Nach zwei hellen Labyrinthen: „Jetzt wird es dunkel!“ mit nur einem Knopf'); dunkelFenster.querySelector('[data-k]').click(); await sleep(400); } }
    }
    await sleep(800);
    const ov2 = doc.querySelector('.overlay');
    t(!!dunkelFenster && !!ov2 && CA.starsOf('k1-laeufer-lab') >= 2 && /Dunkeln/.test(ov2.textContent), 'Labyrinth-Stein nach dem dunklen Durchgang geschafft');
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
