// Aufruf: node tests/durchgang.js (jsdom). Funde aus dem Durchgang von Johannes (30.12.2026), Kapitel 1 bis 4.
const path = require('path'), fs = require('fs'), { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..'), sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0; const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, P = CA.progress(); P.seen = P.seen || {}; CA.KAPITEL.forEach(k => { P.seen['regeln-' + k.id] = 1; ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[k.id + '-' + x] = 1); });
  let ctx; const typen = {}; for (const k in CA.TYPES) { typen[k] = CA.TYPES[k]; CA.TYPES[k] = (c, st) => { ctx = c; return typen[k](c, st); }; }
  const zu = () => doc.querySelectorAll('.overlay').forEach(o => o.remove());
  const auf = async id => { zu(); ctx = null; const f = CA.findStation(id); CA.openStation(f.ci, f.i); for (let i = 0; i < 12 && !ctx; i++) { await sleep(120); const b = doc.querySelector('.overlay .btn.primary:not([hidden])'); if (b) b.click(); } await sleep(200); };
  const zeiger = (typ, sq, dx = 0, dy = 0) => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 }); const e = new w.MouseEvent(typ, { bubbles: true, clientX: (sq & 7) * 100 + 50 + dx, clientY: (7 - (sq >> 3)) * 100 + 50 + dy }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); };

  // Eine Tonquelle: Nur js/ton.js öffnet einen AudioContext
  const viele = fs.readdirSync(path.join(root, 'js')).filter(f => f !== 'ton.js' && /new \(?(window|root)\.(AudioContext|webkit)|new A\(\)/.test(fs.readFileSync(path.join(root, 'js', f), 'utf8')));
  t(!viele.length, 'Nur eine Tonquelle im ganzen Spiel' + (viele.length ? ': ' + viele : ''));

  // Ziehen mit dem Finger: Die Figur bleibt stehen, am Finger hängt eine Kopie
  await auf('k1-turm3');
  const T = ctx.board.state.pieces.find(p => p.p === 'R'), hoch = (T.sq >> 3) < 7 ? -1 : 1, echt = () => doc.querySelector(`.piece-layer [data-id="${T.id}"]`), ort = echt().style.cssText;
  zeiger('pointerdown', T.sq); zeiger('pointermove', T.sq, 0, hoch * 40); zeiger('pointermove', T.sq, 0, hoch * 90);
  const g = doc.querySelector('#board > .geist');
  t(g && !g.dataset.id && /rotate/.test(g.style.transform), 'Beim Ziehen hängt eine schiefe Kopie am Finger'); t(echt().style.cssText === ort && !echt().style.transform, 'Die Figur selbst bleibt stehen');
  zeiger('pointercancel', T.sq); t(!doc.querySelector('.geist') && ctx.board.state.pieces.find(p => p.id === T.id).sq === T.sq, 'Abgebrochen: Kopie weg, Figur unverändert');

  // Mäusehafen: „Worauf passt die Figur auf?“ geht bis „Wer wird beschützt?“ ohne Umweg über die Karte
  for (const [von, nach] of [['k2-zaehlen-kurz', 'k2-angegriffen-kurz'], ['k2-angegriffen-kurz', 'k2-beschuetzt-kurz']]) {
    P.stars = {}; const f = CA.KAPITEL[1].stationen.filter(s => s.id === von || s.basis === von).pop(); CA.KAPITEL[1].stationen.forEach(s => { if (w.STEIN_VON(s) === w.STEIN_VON(f) && s.id !== nach && CA.KAPITEL[1].stationen.indexOf(s) <= CA.KAPITEL[1].stationen.indexOf(f)) P.stars[s.id] = 3; });
    await auf(f.id); const alt = ctx; ctx.finish(3, 'x');
    for (let i = 0; i < 40 && ctx === alt; i++) { await sleep(150); const b = doc.querySelector('.overlay .btn.primary:not([hidden])'); if (b) b.click(); }
    t(ctx !== alt && ctx.st.id.startsWith(nach), `Nach ${f.id} kommt gleich ${nach} (war: ${ctx.st.id})`);
  }

  // Königshof: Der König geht auf seinen Thron
  await auf('k4-koenig'); t(Object.values(ctx.board.state.items).join() === 'thron', '„Der König in Sicherheit“: Thron statt Fisch');

  // Zum Thron: Kommt von oben ein Teller, geht der König nicht gerade nach oben
  { const X = w.Thron, s = { gang: 0, thron: 60, koenig: 11, teller: [19], wurf: [], treffer: 0 };
    t(X.imWeg(s, 19) && !X.sichereSchritte(s).includes(19) && X.sichereSchritte(s).includes(18) && X.sichereSchritte(s).includes(20), 'Teller direkt über dem König: nicht gerade hoch, schräg schon');
    t(!X.imWeg({ ...s, teller: [18] }, 18), 'Schräg darf er auf das Feld eines Tellers');
    let fest = 0, falsch = 0; for (let i = 0; i < 600; i++) { let z = X.start(i % 3), n = 0; for (; n < 60; n++) { const q = X.tipp(z); if (q == null) { fest++; break; } if (X.imWeg(z, q)) falsch++; const r = X.gehe(z, q); if (r.getroffen) falsch++; z = r.s; if (r.amThron) break; } if (n >= 60) fest++; }
    t(!fest && !falsch, `600 Gänge mit Tipp geschafft (${fest} festgefahren, ${falsch} falsche Tipps)`); }

  // Katzenkick: Nach „Weltmeister“ zurück in die Arena
  await auf('k3-kick');
  const quelle = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8'); t(/spiel\.ende \? \[spiel\.zurueck, 'Noch mal'\]/.test(quelle), 'Nach der letzten Stufe: „Zur Arena“ ist der große Knopf');
  const eigene = errors.filter(e => !/Not implemented/.test(e)); t(!eigene.length, 'Keine Fehler im Browser' + (eigene[0] ? ': ' + eigene[0].slice(0, 300) : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
})();
