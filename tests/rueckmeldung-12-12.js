// Aufruf: npm run test:browser (läuft mit jsdom)
// Rückmeldung der Lehrkraft vom 12.12.2026 („Das Brett muss von Anfang an mit Koordinaten zu sehen sein“).
const path = require('path'), fs = require('fs');
const { JSDOM } = require('jsdom');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const errors = [], gesagt = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) {
      w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message));
      // Gerätestimme nachbilden, damit die Ausrufe geprüft werden können
      w.SpeechSynthesisUtterance = function (text) { this.text = text; };
      w.speechSynthesis = { speak: u => gesagt.push(u.text), cancel() {}, getVoices: () => [] };
    } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, st = id => CA.KAPITEL.flatMap(c => c.stationen).concat(CA.PARKPLATZ.stationen).find(s => s.id === id);
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const sag = () => doc.querySelector('.say').textContent, zaehler = () => doc.querySelector('.counter').textContent;
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(150); const los = knopf(/^Los!$/); if (los) los.click(); await sleep(ms); };
  const src = f => fs.readFileSync(path.join(root, 'js', f), 'utf8');
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const gedreht = el.classList.contains('gedreht'), col = gedreht ? 7 - (sq & 7) : sq & 7, row = gedreht ? sq >> 3 : 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const feld = sel => { const d = doc.querySelector(sel); return d ? idx(d.dataset.sq) : -1; };

  // 1. Koordinaten von Anfang an
  await oeffne('k1-turm1', 300);
  t(doc.querySelectorAll('#board .co').length >= 15, 'Kapitel 1: Brett zeigt Koordinaten');

  // 2. König schlägt: einfache Bilder
  t(/Der König schlägt, wie er zieht/.test(src('sprechbuch.js')) && /Der Springer steht ganz allein/.test(src('sprechbuch.js')), 'König schlägt: zwei einfache Vorführbilder');
  // 3. Wertetafel beim Tausch
  await oeffne('k2-tausch', 300);
  const tafel = doc.querySelector('.wertetafel');
  t(tafel && /Was ist wie viel wert/.test(tafel.textContent) && /9/.test(tafel.textContent), 'Lohnt sich der Tausch?: Wertetafel neben dem Brett');

  // 4. Arena
  t(/umwandlungWahl: true, schwarzSpringer: true/.test(src('k3.js')) && /Oh, du hast Glück/.test(src('app.js')), 'Arena: Kind wählt die Umwandlung, Schwarz wird nur Springer');
  t(st('k3-tuerme').lob7 && /siebten Reihe.*Ist er dort sicher/.test(src('k3.js')), 'Turm-Team: Sicherheit des Turms auf der 7. Reihe prüfen');
  t(st('k3-koenige').koenigTipp && st('k3-baron').koenigTipp && /Bring doch deinen König in die Mitte/.test(src('k3.js')), 'Könige und Baron: Miras Tipp „König in die Mitte“');

  // 5. Kapitel 4: Reihenfolge und Texte
  const ids4 = CA.KAPITEL[3].stationen.map(s => s.id);
  t(ids4.slice(0, 6).join(',') === 'k4-ziel,k4-koenig,k4-fischduell,k4-geben0,k4-erkennen,k4-geben1', 'K4: Fischduell, dann Gib Schach!, dann Schach oder nicht?, dann Sicheres Schach');
  t(CA.PARKPLATZ.stationen.some(s => s.id === 'k4-abstand'), 'Könige auf Abstand (alt) im Parkplatz');
  t(/aus der Ferne/.test(st('k4-ziel').intro) && /ins Visier/.test(st('k4-ziel').intro), 'Ziel angreifen: „aus der Ferne … ins Visier“');
  t(/Rette dein Fell/.test(st('k4-flieht').intro) && /Hund bellt/.test(st('k4-flieht').intro), 'Der König flieht: „Lauf weg! Rette dein Fell!“');
  t(/sich auch wehren/.test(st('k4-schlagen').intro) && /dir eine Figur hilft/.test(st('k4-schlagen').intro), 'Angreifer schlagen: „Der König kann sich auch wehren“');
  t(typeof CA.ruf === 'function', 'Ausrufe: CA.ruf vorhanden');

  // Ziel angreifen: „Angriff!“ wird gesprochen (in der Vorführung)
  gesagt.length = 0; { const f = CA.findStation('k4-ziel'); CA.openStation(f.ci, f.i, { vorfuehrung: true }); }
  for (let i = 0; i < 40 && !gesagt.includes('Angriff!'); i++) await sleep(200);
  t(gesagt.includes('Angriff!'), 'Ziel angreifen: „Angriff!“ ist zu hören');

  // Schach oder nicht?: Zug wird gezeigt, dann die Frage
  await oeffne('k4-erkennen', 100);
  t(/eine weiße Figur zieht/i.test(sag()), 'Schach oder nicht?: Einleitung kündigt den Zug an');
  for (let i = 0; i < 100 && !/jetzt im Schach/.test(sag()); i++) await sleep(200);
  t(/Steht der schwarze König jetzt im Schach/.test(sag()) && doc.querySelectorAll('.tray [data-a], .tray button').length >= 2, 'Schach oder nicht?: nach dem Zug kommt die Frage mit Ja/Nein');

  // Sicheres Schach: Vorführung (König schlägt den Turm, dann Schach aus der Ferne)
  gesagt.length = 0; await oeffne('k4-geben1', 200);
  t(/Beispiel/.test(zaehler()), 'Sicheres Schach: Vorführung beginnt');
  let sahWehren = false;
  for (let i = 0; i < 70 && !knopf(/^Jetzt du!$/); i++) { await sleep(200); if (/wehrt sich und schlägt den Turm/.test(sag())) sahWehren = true; }
  t(sahWehren && /sicheres Schach/.test(sag()) && gesagt.filter(x => x === 'Schach!').length === 2, 'Sicheres Schach: erst schlägt der König den Turm, dann sicheres Schach, zweimal „Schach!“');
  knopf(/^Jetzt du!$/).click(); await sleep(200);
  t(/^1\/6/.test(zaehler()), 'Sicheres Schach: danach selbst üben');

  // Gib Schach!: „Schach!“ beim richtigen Zug (Lösung über den Tipp-Pfeil gefunden)
  gesagt.length = 0; await oeffne('k4-geben0', 300);
  {
    const pos = { b: new Array(64).fill(''), turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null };
    doc.querySelectorAll('#board [data-p][data-sq]').forEach(d => { pos.b[idx(d.dataset.sq)] = d.dataset.p; });
    const zug = w.legalMoves(pos).find(m => w.inCheck(w.makeMove(pos, m), 'b'));
    if (zug) { tap(zug.from); tap(zug.to); await sleep(300); }
    t(zug && gesagt.includes('Schach!'), 'Gib Schach!: „Schach!“ ist zu hören');
  }

  // 6. Fischduell der Könige: wer gierig sammelt, gewinnt alle Runden
  await oeffne('k4-fischduell', 300);
  t(/Sammle mehr Fische/.test(sag()) && doc.querySelectorAll('#board [data-kind="fish"]').length === 5 && /0:0/.test(doc.querySelector('.fd-tafel strong').textContent), 'Fischduell: fünf Fische, Einführung, Anzeigetafel');
  {
    const dist = (a, c) => Math.max(Math.abs((a & 7) - (c & 7)), Math.abs((a >> 3) - (c >> 3)));
    const schritte = q => { const o = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (q & 7) + df, r = (q >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) o.push(r * 8 + f); } return o; };
    // verbotener Zug neben den schwarzen König wird abgelehnt
    let wk = feld('#board [data-p="K"]'), bk = feld('#board [data-p="k"]');
    let verlorenGesehen = false;
    for (let n = 0; n < 400 && CA.starsOf('k4-fischduell') === 0; n++) {
      wk = feld('#board [data-p="K"]'); bk = feld('#board [data-p="k"]');
      const fische = [...doc.querySelectorAll('#board [data-kind="fish"]')].map(d => idx(d.dataset.sq));
      if (!fische.length || wk < 0) { await sleep(300); continue; }
      const ms = schritte(wk).filter(q => dist(q, bk) > 1);
      const wert = q => (fische.includes(q) ? -1 : Math.min(...fische.map(f => dist(q, f))));
      const best = Math.min(...ms.map(wert)), z = ms.find(q => wert(q) === best);
      tap(wk); tap(z); await sleep(700);
      if (/Schwarz hat mehr Fische|Unentschieden/.test(sag())) verlorenGesehen = true;
      if (/Gewonnen/.test(sag())) await sleep(1700);
    }
    await sleep(1500);
    t(!verlorenGesehen && CA.starsOf('k4-fischduell') === 3, 'Fischduell: alle drei Runden gewonnen, 3 Sterne (' + CA.starsOf('k4-fischduell') + ')');
  }
  // Pool: jede Stellung regelgerecht (Könige nicht nebeneinander, Fische auf freien Feldern)
  {
    const pool = w.FISCHDUELL.map(x => x.split(',').map(Number));
    const dist = (a, c) => Math.max(Math.abs((a & 7) - (c & 7)), Math.abs((a >> 3) - (c >> 3)));
    t(pool.length >= 20 && pool.every(p => p.length === 7 && new Set(p).size === 7 && dist(p[0], p[1]) >= 3), `Fischduell: ${pool.length} vorab gelöste Stellungen, alle regelgerecht`);
    // gierig gegen gierig: alle Fische werden eingesammelt (keine Endlosschleife) und Weiß gewinnt
    const Z = q => { const o = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (q & 7) + df, r = (q >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) o.push(r * 8 + f); } return o; };
    const g = (v, o, f) => { const ms = Z(v).filter(q => dist(q, o) > 1); if (!ms.length) return v; const wt = q => (f.includes(q) ? -1 : Math.min(...f.map(x => dist(q, x)))); const b = Math.min(...ms.map(wt)); return ms.find(q => wt(q) === b); };
    const gut = pool.filter(([w0, b0, ...f]) => { let wk = w0, bk = b0, sw = 0, sb = 0; for (let p = 0; p < 200 && f.length; p++) { if (p % 2 === 0) { wk = g(wk, bk, f); if (f.includes(wk)) { sw++; f = f.filter(y => y !== wk); } } else { bk = g(bk, wk, f); if (f.includes(bk)) { sb++; f = f.filter(y => y !== bk); } } } return !f.length && sw > sb; });
    t(gut.length === pool.length, `Fischduell: in allen Stellungen werden alle Fische eingesammelt und Weiß gewinnt (${gut.length}/${pool.length})`);
  }

  // 7. Rettungsaufgaben: keine schlechten Züge
  {
    let n = 0, schlecht = 0;
    const paare = [['R', 'R'], ['B', 'QB'], ['RN', 'R'], ['Q', 'RB'], ['RB', 'RN'], ['R', 'RN']];
    for (const kind of ['weg', 'schlagen', 'dazwischen', null]) for (const [a, b] of paare) for (let i = 0; i < 8; i++) {
      const p = w.escapePuzzleGenerate(a, b, 3, Math.random, kind); if (!p) continue; n++;
      const s = w.parseFEN ? w.parseFEN(p.fen) : null; if (!s) continue;
      for (const m of w.legalMoves(s)) {
        const nach = w.makeMove(s, m);
        if (w.legalMoves(nach).some(bm => { const n2 = w.makeMove(nach, bm); return w.inCheck(n2, 'w') && !w.legalMoves(n2).length; })) schlecht++;
        if (w.escapeKind(s, m) === 'dazwischen' && w.attacked(nach.b, m.to, 'b') && !w.attacked(nach.b, m.to, 'w')) schlecht++;
      }
    }
    t(n > 150 && schlecht === 0, `Rettungsaufgaben: ${n} Stellungen, nach keiner Rettung Matt in 1, keine ungeschützte Zwischenfigur (${schlecht})`);
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
