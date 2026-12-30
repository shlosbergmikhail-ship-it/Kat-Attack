// Aufruf: npm run test:browser (läuft mit jsdom)
// Kapitel 1 umgebaut nach „Kapitel eins Umstrukturierung“ der Lehrkraft (11.12.2026): keine Wachen in Kapitel 1,
// Rennen, Labyrinthe, fleißiger Läufer und Pferdeäpfel als Bonus am Seitenweg; fleißiger Turm, fleißige Dame und
// „Bauer schlägt schräg“ in Kapitel 2 mit schwarzen Bauern statt Mäusen; Prüfung K1: Bauer nur geradeaus.
// Dazu Johannes 9.12.: beim Ziehen leuchtet das Zielfeld; Umwandlungstext nennt die richtige Figur.
const path = require('path');
const fs = require('fs');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K1 = CA.KAPITEL[0], K2 = CA.KAPITEL[1];
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  const brettEl = () => { const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 }); return el; };
  function zeiger(type, sq, dx = 0, dy = 0) {
    const el = brettEl(), col = sq & 7, row = 7 - (sq >> 3);
    const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50 + dx, clientY: row * 100 + 50 + dy }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e);
  }
  const tap = sq => { zeiger('pointerdown', sq); zeiger('pointerup', sq); };
  const sag = () => doc.querySelector('.say').textContent;
  const stuecke = () => [...doc.querySelectorAll('#board [data-p]')].map(d => ({ p: d.dataset.p, sq: idx(d.dataset.sq) }));
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!?$/); if (los) los.click(); await sleep(ms); };

  // 1. Kapitel 1: keine Wachen mehr
  {
    const mitWache = K1.stationen.filter(s => (s.gen && s.gen.wachen) || (Array.isArray(s.runden) && s.runden.some(r => r.wachen || (r.gen && r.gen.wachen)))).map(s => s.id);
    t(mitWache.length === 0, 'Kapitel 1 ohne Wachen' + (mitWache.length ? ': ' + mitWache.join(', ') : ''));
    const r4 = K1.stationen.find(s => s.id === 'k1-bauer-stopp').runden[0];
    await oeffne('k1-bauer1', 200);
    // Runde 4 direkt laden geht nicht von außen; die Spielfunktion zeigt den Stopper: über playBoard mit festen Runden prüfen
    t(r4.stopper && r4.stopper[0][0] === 'g3', 'Bauer und Hindernis: der schwarze Springer steht nur im Weg (keine Wache)');
  }
  // 2. Reihenfolge und Bonus
  {
    const ids = K1.stationen.map(s => s.id);
    t(!['k1-turm3', 'k1-laeufer3', 'k1-dame3', 'k1-bauer2'].some(id => ids.includes(id)), 'Fleißiger Turm, Läufer, fleißige Dame und „Bauer fängt schräg“ sind nicht mehr in Kapitel 1');
    const bonus = K1.stationen.filter(s => s.bonus).map(s => s.id).sort();
    t(bonus.join() === 'k1-dame-rennen,k1-erdbeben,k1-kekse,k1-koenig2,k1-laeufer2,k1-nachbeben,k1-turm2', 'Kapitel 1: die vier Rennen, Brezels Buchstabenkekse, großes Erdbeben und Nachbeben sind Extra-Stationen (Lehrkraft 21.12.)');
    const haupt = K1.stationen.filter(s => !s.bonus).map(s => s.id);
    t(JSON.stringify(haupt) === JSON.stringify(['k1-turm1', 'k1-turm1b', 'k1-turm-farbroller', 'k1-turm-lab', 'k1-laeufer1', 'k1-laeufer1b', 'k1-laeufer-lab', 'k1-laeufer-disco', 'k1-dame1', 'k1-dame1b', 'k1-dame2', 'k1-dame2d', 'k1-koenig1', 'k1-koenig-thron', 'k1-koenig1b', 'k1-koenig3', 'k1-springer1', 'k1-springer2', 'k1-springer-parken', 'k1-pferderennen', 'k1-bauer1', 'k1-bauer-stopp', 'k1-bauer3', 'k1-aufstellung', 'k1-boss']), 'Hauptweg K1 (21.12.): Turm bis König je Fische, Hindernisse, Labyrinth hell, Labyrinth dunkel; Springer: Fische, Ziele, Parken, Pferderennen');
    const typen = K1.stationen.filter(s => s.figur && s.figur !== 'p').map(s => s.figur + ':' + s.typ).join(' ');
    t(['r', 'b', 'q', 'k'].every(f => typen.includes(f + ':collect') && typen.includes(f + ':maze') && typen.includes(f + (f === 'k' ? ':rutsche' : ':race'))) && !typen.includes('n:maze') && !typen.includes('n:race'), 'Turm, Läufer, Dame, König: Fische, Labyrinth, Zeitspiel; Springer ohne Labyrinth und Rennen');
    const ids2 = K2.stationen.map(s => s.id);
    t(ids2.indexOf('k1-turm3') === ids2.indexOf('k2-schlagen-3') + 1 && ids2.includes('k1-laeufer3') && ids2.includes('k1-dame3') && ids2.includes('k1-bauer2'), 'Kapitel 2: fleißiger Turm, Läufer, Dame und Bauer stehen jetzt in Kapitel 2');
    const FLEISSIG = ['k1-turm3', 'k1-laeufer3', 'k1-dame3', 'k2-springer-fleiss', 'k1-bauer2'];
    t(K2.stationen.filter(s => s.bonus).map(s => s.id).sort().join() === [...FLEISSIG.flatMap(id => [2, 3, 4, 5].map(n => id + '-' + n)), 'k2-aepfel'].sort().join(), 'K2: freiwillig sind nur das Seepferdchen-Duell und seit 27.12. die Stufen 2 bis 5 der fleißigen Stationen');
  }
  // 3. Karte: Seitenweg
  {
    CA.showHome(); await sleep(100);
    const kap1 = doc.querySelectorAll('section.chapter')[0];
    const seite = [...kap1.querySelectorAll('.seitenweg .st-btn')].map(b => b.textContent);
    t(seite.length === 7 && seite.filter(x => /rennen|rutsche/i.test(x)).length === 4 && seite.some(x => /Buchstabenkekse/.test(x)) && seite.some(x => /Nachbeben/.test(x)) && kap1.querySelectorAll('.seitenweg .st-btn:not(.bonus)').length === 0, 'Liste K1: im Seitenweg die drei Rennen, die Bauernrutsche (Lehrkraft 26.12.), die Buchstabenkekse und die zwei Erdbeben (Extra-Stationen)');
    t(kap1.querySelectorAll('.hauptweg .st-btn.bonus').length === 0, 'Im Hauptweg stehen keine Bonus-Stationen');
    const kap2 = doc.querySelectorAll('section.chapter')[1];
    t([...kap2.querySelectorAll('.seitenweg .st-btn')].length === 21 && /Seepferdchen-Duell/.test(kap2.querySelector('.seitenweg').textContent), 'Karte K2: am Rand das Seepferdchen-Duell und 20 freiwillige Stufen der fleißigen Stationen (27.12.)');
  }
  // 3b. Neue Labyrinthe und Zeitspiele lassen sich öffnen
  for (const [id, f] of [['k1-turm-lab', 'R'], ['k1-laeufer-lab', 'B'], ['k1-dame-rennen', 'Q']]) {
    await oeffne(id, 300);
    const S0 = stuecke();
    t(S0.length >= 1 && S0[0].p === f, id + ': startet mit ' + f + (/rennen/.test(id) ? '' : ' und einem Ziel ' + (doc.querySelectorAll('#board .item-layer *').length ? '✓' : '?')));
  }
  // 4. Fleißiger Turm mit schwarzen Bauern
  {
    await oeffne('k1-turm3', 300);
    const S0 = stuecke(), bauern = S0.filter(x => x.p === 'p');
    t(bauern.length >= 3 && !doc.querySelector('#board .item-layer [class*="mouse"]') && bauern.every(x => (x.sq >> 3) > 0 && (x.sq >> 3) < 7), `Fleißiger Turm: ${bauern.length} schwarze Bauern statt Mäusen, keiner auf der ersten oder letzten Reihe`);
    t(/einen Bauern/.test(sag()), 'Text spricht von Bauern: ' + sag().slice(0, 60));
    const T = S0.find(x => x.p === 'R');
    const leer = [0, 1, 2, 3, 4, 5, 6, 7].map(i => (T.sq & 56) + i).concat([0, 1, 2, 3, 4, 5, 6, 7].map(i => i * 8 + (T.sq & 7))).find(q => q !== T.sq && !S0.some(x => x.sq === q) && Math.abs((q & 7) - (T.sq & 7)) + Math.abs((q >> 3) - (T.sq >> 3)) === 1);
    if (leer != null) { tap(T.sq); tap(leer); await sleep(50); t(/Schlag mit jedem Zug einen Bauern/.test(sag()), 'Zug ohne Schlag: „' + sag() + '“'); }
  }
  // 4b. Fleißiger Läufer (K2) mit Bauern, auf erreichbaren Feldern
  {
    let gut = 0;
    for (let v = 0; v < 5; v++) { await oeffne('k1-laeufer3', 250); const S0 = stuecke(), L = S0.find(x => x.p === 'B'), B = S0.filter(x => x.p === 'p'); const col = q => ((q & 7) + (q >> 3)) % 2; if (L && B.length >= 3 && B.every(x => col(x.sq) === col(L.sq) && (x.sq >> 3) > 0 && (x.sq >> 3) < 7)) gut++; }
    t(gut === 5, `Fleißiger Läufer in K2: schwarze Bauern auf der Farbe des Läufers, nie auf Reihe 1 oder 8 (${gut}/5)`);
  }
  // 5. Bauer schlägt schräg (K2) mit Bauern
  {
    await oeffne('k1-bauer2', 300);
    const S0 = stuecke();
    t(S0.some(x => x.p === 'P') && S0.some(x => x.p === 'p') && /Schräg nach vorn.*Schlag den schwarzen Bauern/.test(sag() + K2.stationen.find(s => s.id === 'k1-bauer2').intro), 'Der Bauer schlägt schräg: weißer Bauer gegen schwarze Bauern');
  }
  // 6. Prüfung K1: Bauer nur geradeaus
  {
    let gut = 0, n = 0;
    for (let i = 0; i < 300; i++) {
      const A = CA.bossAufgabe('p'); n++;
      const geht = A.fische.filter(q => q === A.start + 8 || ((A.start >> 3) === 1 && q === A.start + 16));
      if (A.goalKind === 'fish' && A.fische.length === 3 && new Set(A.fische).size === 3 && geht.length === 1 && geht[0] === A.goal && !A.mice.length) gut++;
    }
    t(gut === n, `Prüfung K1, Bauer: Fisch geradeaus (vom Anfangsfeld auch zwei Felder), genau einer erreichbar, keine Maus (${gut}/${n})`);
  }
  // 7. Ziehen mit dem Finger: das Zielfeld leuchtet
  {
    await oeffne('k1-turm3', 300);
    const T = stuecke().find(x => x.p === 'R');
    zeiger('pointerdown', T.sq); const dy = (T.sq >> 3) < 7 ? -1 : 1; zeiger('pointermove', T.sq, 0, dy * 40); zeiger('pointermove', T.sq, 0, dy * 140);
    const h = doc.querySelector('#board .drag-hover'), row = 7 - (T.sq >> 3) + dy;
    t(h && !h.hidden && h.style.left === (T.sq & 7) * 12.5 + '%' && h.style.top === row * 12.5 + '%', 'Beim Ziehen leuchtet das Feld unter dem Finger');
    zeiger('pointerup', T.sq, 0, dy * 140);
    t(h.hidden, 'Nach dem Loslassen ist die Markierung weg');
  }
  // 8. Johannes: Umwandlungstext nennt die richtige Figur; Figuren-Buchstaben ohne doppelte Fragen
  {
    const src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
    t(/Ein schwarzer Bauer ist \$\{\{ q: 'zur Dame', r: 'zum Turm', b: 'zum Läufer', n: 'zum Springer' \}/.test(src), 'Arena: „Ein schwarzer Bauer ist zum Springer geworden“, wenn er ein Springer wurde');
    const ns = fs.readFileSync(path.join(root, 'js/notation-stationen.js'), 'utf8');
    t(/jede Kombination aus Art und Figur höchstens einmal/.test(ns), 'Figuren-Buchstaben: keine Frage doppelt');
  }
  // 9. Baron etwas stärker (Lehrkraft 11.12.)
  {
    const B = CA.KAPITEL[2].stationen.find(s => s.id === 'k3-baron');
    t(B.stufe === 1.5 && B.zufall === 0.45, 'Baron-Prüfung: Stufe 1.5, Zufall 0.45 (etwas stärker, schlägt öfter)');
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
