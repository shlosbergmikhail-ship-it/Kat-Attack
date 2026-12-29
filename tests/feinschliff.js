// Aufruf: npm run test:browser (läuft mit jsdom)
// Feinschliff K1–K5 nach der Rückmeldung von ChatGPT (Lehrkraft 12.12.2026: „Mach, was du für sinnvoll hältst“).
const path = require('path'), fs = require('fs');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, st = id => CA.KAPITEL.flatMap(c => c.stationen).find(s => s.id === id);
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const sag = () => doc.querySelector('.say').textContent, zaehler = () => doc.querySelector('.counter').textContent;
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!?$/); if (los) los.click(); await sleep(ms); };
  const src = f => fs.readFileSync(path.join(root, 'js', f), 'utf8');

  t(!/Rochade/.test(st('k5-mattbilder').intro) && /versteckt/.test(st('k5-mattbilder').intro), 'Grundreihenmatt ohne Verweis auf die Rochade');
  t(/Regel der Katzenarena/.test(CA.KAPITEL[2].regeln) && !/\(Patt\)/.test(src('k3.js')), 'Arena: „Wer nicht mehr ziehen kann, verliert“ als Arena-Regel gekennzeichnet, kein „Patt“ vor Kapitel 5');
  t(['k5-damen-1', 'k5-damen-2', 'k5-damen-3', 'k5-damenmatt'].map(id => st(id).titel).join('|') === 'Damenmatt 1: Mach den Käfig kleiner!|Damenmatt 2: Stopp! Nicht zu eng!|Damenmatt 3: Hol Verstärkung!|Damenmatt allein: Setz matt!', 'Damenmatt: vier Handlungsanweisungen als Titel');
  t(!/Noch enger, und es wäre Patt/.test(src('mattlehrgang.js')) && /Lass dem König jetzt seine zwei Felder/.test(src('mattlehrgang.js')), 'Damenmatt Phase 2: methodenbezogener Satz statt „Noch enger, und es wäre Patt“');
  t(/Auch das ist Schach! Aber Schwarz kann deine Figur schlagen/.test(src('k4.js')), 'Unsicheres Schach: „Auch das ist Schach! …“');
  t(/Gegen einen Springer geht das nicht/.test(st('k4-dazwischen').intro) && /Gegen einen Springer kann man nichts dazwischenstellen/.test(src('k4.js')), 'Springerschach: Hinweis in der Einführung und im Tipp');
  t(!/[\u{1F300}-\u{1FAFF}\u2694\u26A1]/u.test(JSON.stringify(CA.KAPITEL[3].stationen)), 'Kapitel 4: keine Emojis in den Texten (Johannes 27.12.)');
  t(CA.KAPITEL[4].stationen.map(s => s.gruppe).filter((g, i, a) => a.indexOf(g) === i).join('|') === 'Erdgeschoss: Was ist Matt?|1. Stock: Mattbilder|2. Stock: Matt oder nicht?|Prüfung' && CA.KAPITEL[6].stationen.map(s => s.gruppe).filter((g, i, a) => a.indexOf(g) === i).join('|') === 'Erdgeschoss: Wiederholen|1. Stock: Matt mit jeder Figur|2. Stock: Echte Aufgaben|Prüfung', 'Mattturm I und II: Gruppen als Turmstockwerke (18.12.)');

  // Ziel angreifen: Vorführung
  await oeffne('k4-ziel', 300);
  t(/Angreifen heißt nicht draufziehen/.test(sag()), 'Vorführung beginnt');
  for (let i = 0; i < 60 && !/Er greift sie an/.test(sag()); i++) await sleep(200);
  t(/Er greift sie an/.test(sag()) && doc.querySelectorAll('#board [data-p="R"]').length === 1, 'Mira zeigt den Angriff');
  for (let i = 0; i < 60 && !/Jetzt bist du dran/.test((doc.querySelector('.overlay') || {}).textContent || ''); i++) await sleep(200);
  t(/Auf Stein 1 wartet/.test((doc.querySelector('.overlay') || {}).textContent || ''), 'Danach geht es zu Stein 1'); await oeffne('k4-ziel', 300);
  t(/^1\/6/.test(zaehler()), 'Ziel angreifen: nach der Vorführung (eigener ▶-Stein) gleich selbst');

  // Matt oder nur Schach? mit Miras Matt-Check
  await oeffne('k5-matt-schach', 300);
  for (const re of [/^Weiter$/, /^Jetzt du!$/]) { const k = knopf(re); if (k) { k.click(); await sleep(200); } }
  t(/Miras Matt-Check/.test(sag()) && doc.querySelectorAll('.say .weg-zeichen').length === 3, 'Matt oder nur Schach?: Miras Matt-Check steht in den ersten Runden dabei');
  // Matt, Patt oder nur Schach: vier Antworten
  await oeffne('k5-erkennen', 300);
  { const k = knopf(/^Jetzt du!$/); if (k) { k.click(); await sleep(250); } }
  t([...doc.querySelectorAll('.tray [data-a]')].map(x => x.textContent).join('/') === 'Matt/Patt/Nur Schach/Nichts davon', 'Matt, Patt oder nur Schach?: vierte Antwort „Nichts davon“');
  t(st('k5-erkennen').einstieg.includes('keins'), 'mindestens eine ganz normale Stellung kommt sicher vor');
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
