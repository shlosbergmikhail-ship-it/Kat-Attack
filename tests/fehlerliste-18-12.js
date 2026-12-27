// Fehlerliste aus dem Durchspielen (Johannes, 18.12.2026), P1-Punkte: F1–F6, L2, L3 (nur Texte), dazu T1/T2.
// L1 (Finale) und L4 (Mattturm-Aufgaben) sind bewusst noch offen.
const path = require('path');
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
  const CA = w.CatAttack, doc = w.document;
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const sag = () => doc.querySelector('.say').textContent;
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!$/); if (los) los.click(); await sleep(ms); };
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const gedreht = el.classList.contains('gedreht'), col = gedreht ? 7 - (sq & 7) : sq & 7, row = gedreht ? sq >> 3 : 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const zieh = async (a, b, ms = 150) => { tap(idx(a)); tap(idx(b)); await sleep(ms); };
  const avatar = () => (doc.querySelector('.say-row .avatar').getAttribute('style').match(/kopf-(\w+)\.png/) || [])[1]; // seit 24.12. gemalte Gesichter statt Buchstaben

  // F1: Todeskuss – ein anderes Matt wird gelobt, ein bloßes Schach bekommt eine eigene Antwort
  CA.progress().mattbild = 1; await oeffne('k5-mattbilder'); { const los = [...doc.querySelectorAll('.overlay button')].find(x => x.textContent === 'Los!'); if (los) { los.click(); await sleep(150); } }
  knopf(/^Weiter$/).click(); await sleep(150);
  await zieh('h4', 'h8');
  t(/^Auch Matt/.test(sag()) && CA.starsOf('k5-mattbilder') === 0, 'F1: Dh8 ist auch Matt und wird gelobt („' + sag().slice(0, 30) + '“), die Station läuft weiter');
  await zieh('h4', 'a4');
  t(/Schach, aber noch kein Matt/.test(sag()), 'F1: Da4 ist nur Schach und bekommt eine eigene Antwort');
  await zieh('h4', 'h3');
  t(/^Fast!/.test(sag()), 'F1: Ein Zug ohne Schach: „Fast! …“');
  await zieh('h4', 'e7');
  t(/^Schach! Ist das schon Matt\?/.test(sag()) && !!knopf(/^Prüfen$/), 'F1: Der Todeskuss-Zug führt weiter zum Matt-Check');

  // F3: Matt-Check – die Frage bleibt stehen, nach 2 Fehlversuchen kommt die Antwort
  knopf(/^Prüfen$/).click(); await sleep(100);
  knopf(/^Nein$/).click(); await sleep(50);
  t(/Schau noch einmal genau hin/.test(sag()) && /Steht der schwarze König im Schach\?/.test(sag()) && !!knopf(/^Ja$/), 'F3: Nach einer falschen Antwort steht die Frage noch da');
  knopf(/^Nein$/).click(); await sleep(50);
  t(/Die richtige Antwort ist „Ja“/.test(sag()) && !knopf(/^Ja$/) && !!knopf(/^Weiter$/), 'F3: Nach 2 Fehlversuchen zeigt Mira die Antwort, dann geht es weiter');
  knopf(/^Weiter$/).click(); await sleep(60);
  t(/Kann der König wegziehen\?/.test(sag()), 'F3: Danach kommt Frage 2');
  knopf(/^Ja$/).click(); await sleep(50); knopf(/^Ja$/).click(); await sleep(50);
  t(/^Die richtige Antwort ist „Nein“\. (?!Nein)/.test(sag()), 'F3: Die Antwort beginnt nicht doppelt mit „Nein“: ' + sag().slice(0, 50));

  // F2: Schäfermatt, Aufgabe 3 – Df6 bekommt ein Lob, das zu Df6 passt
  await oeffne('k10-schaefer', 200);
  await zieh('b8', 'c6', 3500);
  await zieh('g7', 'g6', 3500);
  t(/diesmal von f3/.test(sag()), 'F2: Aufgabe 3 ist erreicht');
  await zieh('d8', 'f6', 200);
  t(/^Richtig! Df6/.test(sag()) && !/Sf6/.test(sag()), 'F2: Lob für Df6 spricht von Df6: ' + sag().slice(0, 50));

  // F4: Im Café steht Krümels Bild, bei Prüfungen die Katze des Ortes (seit Fable G1, 20.12.)
  await oeffne('kc-partie', 300);
  t(avatar() === 'kruemel', 'F4: Café-Partie zeigt Krümel (' + avatar() + ')');
  await oeffne('kc-platz', 200);
  t(avatar() === 'kruemel', 'F4: „Nimm Platz!“ zeigt Krümel');
  await oeffne('k5-boss', 200);
  t(avatar() === 'wolke', 'F4: Prüfung des Mattturms zeigt Turmwächterin Wolke, nicht mehr den Baron (Fable G1)');
  await oeffne('k5-flucht', 200);
  t(avatar() === 'mira', 'F4: normale Station zeigt Mira');

  // F5: Pokal und Ehrentitel nach dem Turniersieg
  doc.querySelectorAll('.overlay').forEach(o => o.remove());
  P.kaetzchen = { variante: 'sw', name: 'Flitzer' };
  CA.KAPITEL.forEach(ch => ch.stationen.forEach(s => { if (!s.bonus) P.stars[s.id] = 2; }));
  delete P.stars['k10-partie']; // seit 20.12. ist die Partie gegen den Baron das Finale
  CA.showRegal(); await sleep(50);
  t(!doc.querySelector('#pokal').classList.contains('on') && /Finale gegen den Baron/.test(doc.querySelector('#pokal').textContent), 'F5: Vor dem Finale ist der Pokal leer');
  t(/Rettungskünstlerin/.test(CA.namensschild()), 'F5: Vor dem Finale: Ehrentitel vom letzten Orden (seit 19.12. Nebelwald)');
  P.stars['k10-partie'] = 2;
  CA.showRegal(); await sleep(50);
  t(doc.querySelector('#pokal').classList.contains('on') && /orden-pokal/.test(doc.querySelector('#pokal').innerHTML) && /Turniersiegerin/.test(doc.querySelector('#pokal').textContent), 'F5: Nach dem Sieg ist der Pokal gefüllt');
  t(CA.namensschild() === 'Flitzer · Turniersiegerin', 'F5: Namensschild „Flitzer · Turniersiegerin“');
  t(doc.querySelectorAll('.orden').length === 12 && /11 von 11 Orden/.test(doc.body.textContent), 'Regal (19.12.): 11 Orden plus Pokal, alle elf vor dem Finale');

  // F6: „Kurz wiederholen“ beim Tausch hat 4 Aufgaben
  const kt = CA.kurz(CA.findStation('k2-tausch').st);
  t(kt && kt.aufgaben.length === 4 && kt.aufgaben.every(a => CA.findStation('k2-tausch').st.aufgaben.includes(a)), 'F6: Kurzfassung „Lohnt sich der Tausch?“ mit 4 Aufgaben aus der Station');
  t(!!CA.kurz(CA.findStation('k2-werte').st), 'F6: „Was ist mehr wert?“ hat weiter eine Kurzfassung');
  await (async () => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation('k2-tausch'); CA.openStation(o.ci, o.i, { st: kt, training: true }); await sleep(200); })();
  const z = doc.querySelector('.counter');
  t(z.textContent === '1/4' && /^Kurz wiederholen/.test(kt.intro), 'F6: Das Nachtraining beginnt ohne Vorführung bei „1/4“ (' + z.textContent + ')');

  // L2, L3, T1, T2: Texte
  const quelle = f => require('fs').readFileSync(path.join(root, f), 'utf8');
  t(/Im echten Schach heißt das Patt, und Patt ist unentschieden/.test(quelle('js/k3.js')), 'L2: Arena-Sieg durch Blockade nennt Patt');
  const alle = Object.values(w.STORY).flatMap(k => Object.values(k).flat());
  t(!alle.some(p => /alle Regeln, die du/.test(p.text)), 'L3: Mira sagt vor dem Café nicht mehr „alle Regeln“');
  t(!/Patt/.test(CA.ORDEN.find(o => o.kap === 'k5').kann), 'L3: Mattturm-Orden verspricht kein Patt mehr');
  t(!alle.some(p => /Stempel|Turnierpass/.test(p.text + p.motiv)), 'T1: Die Geschichte spricht nur noch von Orden');
  t(/elf Orden/.test(w.STORY.prolog.start.map(p => p.text).join(' ')) && !/Bonus/.test(JSON.stringify(w.STORY)), 'T2 (19.12.): Prolog verlangt elf Orden, keine Bonus-Orden mehr');
  t(!alle.some(p => /(siebter|achter|neunter|zehnte|dreizehnte) (Stempel|Orden)/.test(p.text)), 'T2: keine Zählung über sechs Orden hinaus');

  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors[0] : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  w.close();
  process.exit(fehl ? 1 : 0);
})();
