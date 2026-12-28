// Aufruf: npm run test:browser
// Headless-Rauchtest des Rohbaus mit jsdom: alle Stationen öffnen (normal und im Kurzmodus), Prüfungsende, Trainingsplan.
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom') // npm install (devDependency);
const root = process.argv[2] || path.join(__dirname, '..');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack || e.message)));
vc.on('error', e => errors.push('console.error: ' + e));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    url: 'file://' + path.join(root, 'index.html') + '?alles-faellig',
    beforeParse(w) {
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      w.scrollTo = () => {};
      w.addEventListener('error', e => errors.push('window.onerror: ' + (e.error && e.error.stack || e.message)));
      w.addEventListener('unhandledrejection', e => errors.push('unhandledrejection: ' + (e.reason && e.reason.stack || e.reason)));
    }
  });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r));
  await sleep(300);
  const CA = w.CatAttack, doc = w.document;
  const report = (label) => { if (errors.length) { console.log('FEHL', label); errors.splice(0).forEach(e => console.log('   ', String(e).split('\n').slice(0, 4).join('\n    '))); return false; } return true; };
  let ok = 0, fail = 0;
  const check = (cond, label) => { if (cond && report(label)) ok++; else { fail++; if (!cond) console.log('FEHL', label); report(label); } };
  // Seit 12.12.: Erster Start mit der Kätzchenwahl, die Übersicht ist die Landkarte (ohne Turnierpass)
  check(doc.querySelectorAll('.kz-btn').length === 6 && !!doc.querySelector('#kz-name'), 'Erster Start: Kätzchenwahl mit sechs Kätzchen und Spitzname');
  CA.showHome(); await sleep(100);
  check(doc.querySelectorAll('.chapter').length === CA.KAPITEL.length && CA.KAPITEL.length === 15, 'Landkarte: alle ' + CA.KAPITEL.length + ' Kapitel');
  check(doc.querySelectorAll('.stamp').length === 0 && !/Turnierpass|Fischkonto/.test(doc.querySelector('.home').textContent), 'Landkarte: kein Turnierpass, kein Fischkonto mehr');
  check(doc.querySelectorAll('.badge').length > 5, 'Landkarte: Abzeichen');
  // Szenen als gesehen markieren, damit sie die Stationen nicht verdecken
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(t => P.seen[ch.id + '-' + t] = 1));
  for (let ci = 0; ci < CA.KAPITEL.length; ci++) {
    for (let i = 0; i < CA.KAPITEL[ci].stationen.length; i++) {
      const st = CA.KAPITEL[ci].stationen[i];
      CA.openStation(ci, i); await sleep(st.typ === 'minigame' || st.typ === 'race' || st.zeit || st.blitz ? 60 : 250);
      w.document.querySelectorAll('.overlay').forEach(o => o.remove());
      const board = doc.querySelector('#board');
      check(board && board.children.length > 0, `Station ${st.id} (${st.typ}) öffnet`);
      const k = CA.kurz(st);
      if (k) { CA.openStation(ci, i, { training: true, st: k }); await sleep(200); w.document.querySelectorAll('.overlay').forEach(o => o.remove()); check(true, `Kurzmodus ${st.id}`); }
    }
  }
  // Prüfungsende mit einer Attrappe
  const calls = [];
  const fake = { finish: (...a) => calls.push(a) };
  CA.examEnd(fake, {}, { results: [1, 1, 1, 1, 1, 0].map(x => ({ ok: !!x, art: 'r' })), nachtraining: { r: ['k1-turm1'] }, bossText: 'X' });
  CA.examEnd(fake, {}, { results: [1, 1, 1, 1, 0, 0].map(x => ({ ok: !!x, art: 'r' })), nachtraining: { r: ['k1-turm1'] }, bossText: 'X' });
  CA.examEnd(fake, {}, { results: [1, 1, 1, 1, 1, 1].map(x => ({ ok: !!x })), bossText: 'X' });
  check(calls[0][0] === 2 && calls[1][0] === 0 && calls[1][2].nachtraining[0] === 'k1-turm1' && calls[2][0] === 3, 'Prüfungsende: 5/6 = 2 Sterne, 4/6 = nicht bestanden mit Nachtraining, 6/6 = 3 Sterne');
  // Trainingsplan aus einem Protokoll
  CA.logResult('k1-turm1', 3, false); CA.logResult('k1-laeufer1', 1, false); CA.logResult('k4-flieht', 2, false); CA.logResult('k4-geben0', 2, false); // freiwillige Stationen (bonus) und der Parkplatz kommen nicht in den Trainingsplan
  const plan = CA.trainingsplan();
  check(plan.length >= 3 && plan.some(x => x.grund === 'Zuletzt schwierig' && x.st.id === 'k1-laeufer1'), 'Trainingsplan: ' + plan.map(x => x.st.id + ' (' + x.grund + ')').join(', '));
  CA.showHome(); await sleep(100);
  check(!!doc.querySelector('.training') && !!doc.querySelector('#train'), 'Startseite zeigt Miras Trainingsplatz');
  w.document.querySelectorAll('.overlay').forEach(o => o.remove());
  CA.startTraining(plan.map(x => x.st.id), 'Test', null, true); await sleep(300);
  check(/Training 1\//.test(doc.querySelector('.topbar .title').textContent), 'Training startet: ' + doc.querySelector('.topbar .title').textContent);
  console.log(`\n${ok} OK, ${fail} FEHL`);
  process.exit(fail ? 1 : 0);
})();
