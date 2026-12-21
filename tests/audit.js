// Audit 19.12.2026 (GPT-6.3 Astra, Entscheidungen der Lehrkraft „wie du rätst“): im Browser geprüft.
// Gold ohne Spielautomaten, Goldtext, Treppenprüfung mit zwei zurückgenommenen Fehlern, Nebelwald-Dauerschach,
// Arena gegen Tatze, Markttag gegen Makrele, Geschichte ohne „Siehst du …?“.
// Aufruf: node tests/audit.js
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
  [1, 2, 3, 4].forEach(n => { P.seen['stern-orden' + n] = 1; }); // seit 20.12. eine Szene zu jedem Sternorden
  const weg = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const lies = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const stellung = () => w.parseFEN(w.toFEN({ b: lies(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
  const sag = () => doc.querySelector('.say').textContent;
  const oeffne = async id => { weg(); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(300); const los = [...doc.querySelectorAll('.overlay button')].find(b => /^Los!$/.test(b.textContent.trim())); if (los) { los.click(); await sleep(200); } weg(); };

  // 1: Gold im Fischmarkt ohne Spielautomaten
  const fm = K.find(c => c.id === 'k6');
  fm.stationen.forEach(s => { if (s.typ !== 'automat') P.stars[s.id] = 3; });
  t(CA.intern.kapitelGold(fm) && !P.stars['k6-automaten'], 'Audit 1: Fischmarkt wird golden, ohne dass die Spielautomaten Sterne bräuchten');
  // 10 und 9: Geschichte
  const S = w.STORY, alle = JSON.stringify(S);
  t(/elf Orden sammeln/.test(alle) && !/sechs Orden sammel/.test(alle), 'Audit 10: Im Katzendorf nennt Mira elf Orden');
  t(!/Siehst du das Plakat|Schau dir die Ränge/.test(alle), 'Audit 9: keine Sätze, die ein fehlendes Bild voraussetzen');
  // 5: Arena und Markt
  t(/Tatzes Herausforderung/.test(CA.findStation('k3-baron').st.titel) && S.k3.vorPruefung.some(p => p.sprecher === 'tatze') && /Tribüne/.test(S.k3.vorPruefung[0].motiv), 'Audit 5: Arena-Prüfung gegen Trainerin Tatze, der Baron sitzt auf der Tribüne');
  await oeffne('k6-markt1');
  t(/Makrele/.test(doc.body.textContent) && !/Baron/.test(doc.body.textContent), 'Audit 5: Markttag mit Händlerin Makrele, kein Baron');
  // 7: Nebelwald-Prüfung mit Dauerschach
  await oeffne('k9-boss');
  let dauer = 0, rest = 0;
  for (let r = 0; r < 6; r++) {
    if (/Rette dich: Gib das Schach/.test(sag())) {
      dauer++;
      const s = stellung(), D = w.TAKTIK.dauerschach.find(x => x.fen.split(' ')[0] === w.toFEN(s).split(' ')[0]);
      const gut = D && D.plan[w.toFEN(s).split(' ')[0]].gut[0];
      if (!gut) break;
      tap(idx(gut.slice(0, 2))); tap(idx(gut.slice(2, 4))); await sleep(80);
      t(/kommt der König nie mehr los/.test(sag()), `Audit 7: Dauerschach-Aufgabe ${dauer}: richtiges Schach erkannt`);
      await sleep(2500);
    } else {
      rest++;
      const s = stellung(), turn = /Schwarz ist am Zug/.test(sag()) ? 'b' : 'w', st2 = { ...s, turn };
      const patt = !w.legalMoves(st2).length && !w.inCheck(st2), stk = s.b.filter(Boolean).join('').replace(/[Kk]/g, '');
      const material = !patt && ['', 'B', 'N', 'b', 'n', 'Bb', 'bB'].includes(stk);
      const a = patt ? 'patt' : material ? 'material' : 'weiter';
      doc.querySelector(`[data-a="${a}"]`).click(); await sleep(2600);
    }
  }
  await sleep(800);
  t(dauer === 2 && rest === 4, `Audit 7: Nebelwald-Prüfung = 2 × Dauerschach + 4 × Remis oder nicht (${dauer}/${rest})`);
  t(CA.starsOf('k9-boss') === 3, 'Audit 7: alles richtig → drei Sterne (' + CA.starsOf('k9-boss') + ')');
  // 3: Treppenprüfung – zwei Fehler werden zurückgenommen
  await oeffne('kt-boss');
  const schlecht = () => { const s = stellung(); s.turn = 'w'; return w.legalMoves(s).find(m => !w.Treppenmatt.beurteile(s, m).gut && /R/.test(s.b[m.from])); };
  // Die Startstellung kommt manchmal erst etwas später aufs Brett (Test war zufällig rot): bis zu 3 s warten
  let m = schlecht(); for (let n = 0; !m && n < 30; n++) { await sleep(100); m = schlecht(); }
  // In manchen zufälligen Startstellungen ist jeder Turmzug gut: dann die Prüfung neu öffnen (bis zu fünfmal)
  for (let n = 0; !m && n < 5; n++) { await oeffne('kt-boss'); for (let j = 0; !m && j < 30; j++) { await sleep(100); m = schlecht(); } }
  if (m) { tap(m.from); tap(m.to); } await sleep(3400);
  t(/Mira nimmt den Zug zurück\. Ein Fehler, du darfst weiterspielen/.test(sag()), 'Audit 3: Erster Fehler in der Treppenprüfung wird zurückgenommen');
  m = schlecht(); if (m) { tap(m.from); tap(m.to); } await sleep(3400);
  t(/zweite Fehler/.test(sag()) && !doc.querySelector('.overlay'), 'Audit 3: Zweiter Fehler: Warnung, die Prüfung läuft weiter');
  m = schlecht(); if (m) { tap(m.from); tap(m.to); } await sleep(3000);
  t(!!doc.querySelector('.overlay') && CA.starsOf('kt-boss') === 0, 'Audit 3: Dritter Fehler beendet die Prüfung');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
