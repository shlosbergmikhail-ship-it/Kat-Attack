// Aufruf: npm run test:browser (läuft mit jsdom)
// Lehrkraft 20.12.2026 (Test Kapitel 1 im Kinder-Tempo): Abnahme mit leerem Speicher.
// Was Schach ist, steht in der Geschichte (statt Station 0); jede Vorführung dauert mindestens 12 s; nach einem unerlaubten
// Springerzug gibt es keine 3 Sterne und das L leuchtet auf; die Pferdeäpfel (und je Figur das Labyrinth) bleiben Pflicht;
// Gold erst nach den Extra-Stationen; die Grundstellung bleibt bis zum Tippen stehen; keine Fehler in der Konsole.
const path = require('path');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K1 = CA.KAPITEL[0], P = CA.progress();
  new w.MutationObserver(() => { const e = doc.querySelector('.overlay .einfuehrung'); if (e) { const b = [...e.closest('.overlay').querySelectorAll('button')].find(x => x.textContent === 'Los!'); if (b) b.click(); } }).observe(doc.body, { childList: true, subtree: true });
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const sag = () => doc.querySelector('.say').textContent;
  const oeffne = async (id, ms = 300) => { const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(ms); };
  const pos = id => K1.stationen.findIndex(s => s.id === id);

  // Leerer Speicher: nur Kätzchen gewählt, Szenen schon gesehen (damit die Stationen direkt starten)
  t(Object.keys(P.stars || {}).length === 0, 'Leerer Speicher: noch keine Sterne');
  P.kaetzchen = { variante: 'rot', name: '' }; P.seen = { 'prolog-start': 1 };
  CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => { P.seen[ch.id + '-' + x] = 1; }));

  // 1. Was Schach ist: in der Anfangsszene, nicht als eigene Station
  { const S = w.STORY.k1.start.map(p => p.text).join(' ');
    t(/was ist Schach überhaupt/i.test(S) && /Weiß und Schwarz/.test(S) && /abwechselnd/.test(S) && /König angegriffen und kein Zug hilft mehr, bist du schachmatt/.test(S) && !/König des anderen fängt/.test(S), 'Anfangsszene: Krümel fragt, Mira erklärt Weiß und Schwarz, abwechselnd, Schachmatt (nicht „König fangen“)');
    t(K1.stationen[0].id === 'k1-turm1', 'Keine Station 0: Kapitel 1 beginnt mit dem Turm'); }

  // 2. Vorführungen: mindestens 12 Sekunden, Name zuerst, Kiste bzw. Sprung
  for (const [id, name, extra] of [['k1-turm1', 'Das ist der Turm', /Kiste/], ['k1-springer1', 'Das ist der Springer', /springt er über alles/], ['k1-bauer1', 'Das ist der Bauer', /kommt er nicht vorbei/], ['k1-koenig1', 'wichtigste Figur', /Immer nur eins/]]) {
    doc.querySelectorAll('.overlay').forEach(o => o.remove()); await oeffne(id, 150);
    const t0 = Date.now(), texte = new Set();
    while (Date.now() - t0 < 25000 && !doc.querySelector('.overlay')) { texte.add(sag()); await sleep(100); }
    const dauer = (Date.now() - t0 + 150) / 1000, alle = [...texte].join(' ');
    t(dauer >= 12 && alle.includes(name) && extra.test(alle), `Vorführung ${id}: ${dauer.toFixed(1)} s, „${name}“ zuerst, ${extra}`);
  }
  // Beim zweiten Mal darf man die Vorführung überspringen
  { doc.querySelectorAll('.overlay').forEach(o => o.remove()); CA.openStation(0, 0, { vorfuehrung: true }); await sleep(300);
    const weg = doc.querySelector('.tray [data-demo-weg]');
    t(!!weg, 'Zweite Vorführung: Knopf „Überspringen“');
    if (weg) weg.click(); await sleep(300);
    t(!doc.querySelector('.tray [data-demo-weg]') && /Stein 1 wartet „Turm und Fische“/.test(doc.querySelector('.overlay').textContent) && !CA.starsOf('k1-turm1'), 'Nach „Überspringen“: „Jetzt bist du dran! Auf Stein 1 …“, keine Sterne');
    await oeffne('k1-turm1', 300); t(/^1\. Turm und Fische/.test(doc.querySelector('.topbar .title').textContent) && /Turm zieht gerade/.test(sag()) && !!doc.querySelector('[data-kind="fish"]'), 'Stein 1 beginnt gleich mit den Fischen'); }

  // 3. Springer: ein unerlaubter Zug → L-Hinweis, höchstens 2 Sterne
  { await oeffne('k1-springer1', 300);
    const weg = doc.querySelector('.tray [data-demo-weg]'); if (weg) weg.click();
    await sleep(1200);
    let unerlaubt = false, runden = 0;
    while (!CA.starsOf('k1-springer1') && runden < 10) {
      const items = [...doc.querySelectorAll('#board .item')].map(x => ({ k: x.dataset.kind, sq: idx(x.dataset.sq) }));
      const figs = [...doc.querySelectorAll('#board [data-p]')].map(d => ({ p: d.dataset.p, sq: idx(d.dataset.sq) }));
      const n = figs.find(f => f.p === 'N');
      if (!n || !items.some(i => i.k === 'fish' || i.k === 'mouse')) { await sleep(400); continue; }
      const guards = new w.Map(figs.filter(f => f.p === f.p.toLowerCase()).map(f => [f.sq, f.p]));
      const walls = new w.Set(items.filter(i => i.k === 'wall').map(i => i.sq));
      if (!unerlaubt) {
        const erlaubt = CA.targets('n', n.sq, { walls, mice: new w.Set(), guards });
        const falsch = [n.sq + 1, n.sq - 1, n.sq + 8, n.sq - 8].find(q => q >= 0 && q < 64 && !erlaubt.includes(q) && !guards.has(q) && !walls.has(q));
        tap(falsch); await sleep(150); unerlaubt = true;
        t(/wie ein L/.test(sag()) && doc.querySelectorAll('#board .arrow.a-good').length >= 2, 'Falscher Springerzug: „Er springt wie ein L …“ und zwei grüne Pfeile');
      }
      const R = CA.plan('n', n.sq, items.filter(i => i.k === 'fish').map(i => i.sq), items.filter(i => i.k === 'mouse').map(i => i.sq), walls, guards);
      if (!R) break;
      for (const q of R.path.slice(1)) { tap(q); await sleep(60); }
      runden++; await sleep(1600);
    }
    t(CA.starsOf('k1-springer1') > 0 && CA.starsOf('k1-springer1') <= 2, `Springer mit einem unerlaubten Zug, sonst kürzeste Wege: ${CA.starsOf('k1-springer1')} Sterne (höchstens 2)`);
    doc.querySelectorAll('.overlay').forEach(o => o.remove()); }

  // 4. Pflicht trotz 3 Sternen: Pferdeäpfel und Labyrinthe; Rennen und Springer-Ziele freiwillig
  { P.stars = {}; ['k1-turm1', 'k1-laeufer1', 'k1-dame1', 'k1-koenig1', 'k1-springer1'].forEach(id => { P.stars[id] = 3; });
    const U = (id) => CA.intern.uebersprungen(K1, pos(id));
    // Lehrkraft 21.12.: Im Katzendorf gibt es kein Überspringen mehr; die Rennen sind Extra-Stationen (bonus)
    const F = id => CA.intern.freiwillig(K1, pos(id));
    t(!U('k1-springer2') && !U('k1-springer-parken') && !U('k1-pferderennen') && !F('k1-pferderennen') && F('k1-kekse'), 'Springer mit 3 Sternen: Ziele, Parken und Pferderennen bleiben Pflicht, Buchstabenkekse ist Extra-Station (Lehrkraft 21.12.)');
    t(['k1-turm-lab', 'k1-turm-farbroller', 'k1-laeufer-disco', 'k1-dame2d', 'k1-koenig-thron', 'k1-turm1b'].every(id => !F(id)) && ['k1-turm2', 'k1-laeufer2', 'k1-dame-rennen', 'k1-koenig2'].every(F), 'Labyrinthe (hell und dunkel) und Hindernisse Pflicht, Rennen freiwillig'); }

  // 5. Gold erst nach den Extra-Stationen
  { P.stars = {}; ['k1-turm1', 'k1-laeufer1', 'k1-dame1', 'k1-koenig1', 'k1-springer1'].forEach(id => { P.stars[id] = 3; });
    K1.stationen.forEach(s => { if (!P.stars[s.id] && !CA.intern.freiwillig(K1, pos(s.id))) P.stars[s.id] = 2; }); P.stars['k1-boss'] = 3;
    t(CA.kapitelGeschafft(K1) && !CA.intern.kapitelGold(K1) && /Extra-Stationen/.test(CA.intern.goldText(K1)), 'Pflicht und fehlerfreie Prüfung, aber Extra-Stationen offen: Silber („Für Gold fehlt noch: die Extra-Stationen …“)');
    K1.stationen.forEach(s => { if (!P.stars[s.id]) P.stars[s.id] = 1; });
    t(CA.intern.kapitelGold(K1), 'Alle Extra-Stationen gespielt: Gold'); }

  // 6. Grundstellung bleibt stehen, bis das Kind tippt
  { P.stars = {}; await oeffne('k1-aufstellung', 300);
    await sleep(6500);
    t(doc.querySelectorAll('#board [data-p]').length === 32 && /Rechts unten liegt immer ein helles Feld/.test(sag()) && !!doc.querySelector('.tray [data-gemerkt]'), 'Grundstellung nach 6,5 s noch zu sehen, mit „Ich hab’s mir gemerkt“ und dem hellen Feld rechts unten');
    const gm = doc.querySelector('.tray [data-gemerkt]'); if (gm) gm.click(); await sleep(1800);
    t(doc.querySelectorAll('#board [data-p]').length === 0 && doc.querySelectorAll('.tray [data-t]').length === 6, 'Nach dem Tippen: weggefegt, Aufbau beginnt'); }

  // 7. Bauer: kein Vorgriff aufs Schlagen
  { const src = require('fs').readFileSync(path.join(root, 'js/app.js'), 'utf8');
    t(!/Geradeaus kann (er|der Bauer) nicht schlagen/.test(src) && /Geradeaus kommt (er|der Bauer) nicht vorbei/.test(src), 'Bauer: „Geradeaus kommt er nicht vorbei“ statt „kann nicht schlagen“'); }

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
