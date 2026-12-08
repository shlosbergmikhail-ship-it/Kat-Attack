// Aufruf: npm run test:browser (läuft mit jsdom)
// Überarbeitung Kapitel 2 nach der Prüfung der Lehrkraft (7.12.2026): Könige in allen Stellungen, König-Station statt
// König-Runde, Vorführungen, Tausch mit „Lohnt sich“, nur Weiß bei „Wer ist bedroht?“, rote und grüne Äpfel, Memory,
// Falle und Armee 3 gestrichen, Züge lesen mit Partieformular und echten Eröffnungen, neue Prüfungsformulierung.
// Dazu Kapitel 1: „Felder finden“ mit Vorführung und grünem Haus.
const path = require('path');
const { JSDOM } = require('jsdom');
const C = require('../js/chess.js'), K = require('../js/koenige.js');
const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, fehl = 0;
  const t = (c, m) => { if (c) { ok++; console.log('OK  ', m); } else { fehl++; console.log('FEHL', m); } };
  const st = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, variant: 'army', noEp: true, prev: null });
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

  // ---------- 1. Vorräte (ohne Browser) ----------
  global.window = undefined;
  const src = require('fs').readFileSync(path.join(root, 'js/k2-pools.js'), 'utf8');
  const POOLS = JSON.parse(src.slice(src.indexOf('=') + 1).trim().replace(/;$/, ''));
  const defendedAfter = (b, from, to) => { const n = b.slice(); n[to] = n[from]; n[from] = ''; return C.legalMoves(st(n, 'w')).some(m => m.to === to); };
  const gains = b => C.legalMoves(st(b, 'b')).filter(m => m.cap && !K.istKoenig(m.cap) && (!defendedAfter(b, m.from, m.to) || VAL[m.cap.toLowerCase()] > VAL[m.piece.toLowerCase()]));
  const blacks = b => b.filter(p => p && p !== 'k' && p === p.toLowerCase()).length;
  {
    const alle = [...Object.values(POOLS.vorsicht).flat(), ...Object.values(POOLS.armee).flat(), ...POOLS.koenig];
    let schlecht = 0;
    for (const A of alle) {
      let b = C.parseFEN(A.fen).b;
      if (!K.ruhig(b) || gains(b).length) { schlecht++; continue; }
      for (const mv of A.loesung) {
        const f = C.sqIdx(mv.slice(0, 2)), to = C.sqIdx(mv.slice(2, 4));
        if (!C.legalMoves(st(b, 'w')).some(m => m.from === f && m.to === to)) { schlecht++; b = null; break; }
        b = C.makeMove(st(b, 'w'), C.legalMoves(st(b, 'w')).find(m => m.from === f && m.to === to)).b;
        if (gains(b).length || K.schach(b, 'b')) { schlecht++; b = null; break; }
      }
      if (b && blacks(b)) schlecht++;
    }
    t(alle.length >= 70 && schlecht === 0, `Vorsicht, Armee, König: ${alle.length} Aufgaben mit beiden Königen, ruhig, Lösung regelgerecht, ohne Schach und ohne Verlust (${schlecht} schlecht)`);
    t(!POOLS.armee.a3 && POOLS.armee.a1.length && POOLS.armee.a2.length, 'Armee 3 ist aus dem Vorrat gestrichen');
    const nurKoenig = POOLS.koenig.every(A => { let b = C.parseFEN(A.fen).b; return A.loesung.every(mv => { const ok = b[C.sqIdx(mv.slice(0, 2))] === 'K'; b = b.slice(); b[C.sqIdx(mv.slice(2, 4))] = b[C.sqIdx(mv.slice(0, 2))]; b[C.sqIdx(mv.slice(0, 2))] = ''; return ok; }); });
    const beschuetzt = POOLS.koenig.every(A => { const b = C.parseFEN(A.fen).b; return b.some((p, q) => p && p !== 'k' && p === p.toLowerCase() && C.attacked(b, q, 'b')); });
    t(POOLS.koenig.length >= 8 && nurKoenig && beschuetzt, `Auch der König schlägt: ${POOLS.koenig.length} Aufgaben, nur der König zieht, immer ist eine Figur beschützt`);
  }
  {
    let schlecht = 0;
    for (const A of POOLS.sicher) {
      const b = C.parseFEN(A.fen).b;
      if (!K.ruhig(b)) { schlecht++; continue; }
      const g = gains(b); if (g.length !== 1 || C.sqName(g[0].from) + C.sqName(g[0].to) !== A.droht) { schlecht++; continue; }
      for (const mv of A.gut) { const m = C.legalMoves(st(b, 'w')).find(x => C.sqName(x.from) + C.sqName(x.to) === mv); if (!m || m.piece === 'K' || gains(C.makeMove(st(b, 'w'), m).b).length) schlecht++; }
    }
    t(POOLS.sicher.length >= 40 && schlecht === 0, `In Sicherheit: ${POOLS.sicher.length} Aufgaben mit Königen, Bedrohung und gute Züge stimmen (${schlecht} schlecht)`);
  }
  {
    // Prüfung: genau ein Schlag gewinnt Material (Bilanz), und das ist der sichere Schlag
    let schlecht = 0;
    for (const A of POOLS.boss) {
      const b = C.parseFEN(A.fen).b;
      if (!K.ruhig(b)) { schlecht++; continue; }
      const caps = K.zuege(b, 'w').filter(m => m.cap && m.piece !== 'K');
      const netto = m => { const n = C.makeMove(st(b, 'w'), m).b, g = gains(n); return VAL[m.cap.toLowerCase()] - (g.length ? Math.max(...g.map(x => VAL[x.cap.toLowerCase()])) : 0); };
      const plus = caps.filter(m => netto(m) > 0);
      if (plus.length !== 1 || C.sqName(plus[0].from) + C.sqName(plus[0].to) !== A.gut[0]) schlecht++;
    }
    t(POOLS.boss.length >= 20 && schlecht === 0, `Prüfung: ${POOLS.boss.length} Schlagaufgaben, je genau ein Schlag mit Materialgewinn (${schlecht} schlecht)`);
  }
  {
    let schlecht = 0; for (let i = 0; i < 300; i++) { const b = K.stellung('RBN', 'rbnp'); if (!b || !K.ruhig(b) || b.indexOf('K') >> 3 !== 0 || b.indexOf('k') >> 3 !== 7) schlecht++; }
    t(schlecht === 0, 'Könige: 300 Zufallsstellungen, Könige auf der Grundreihe, keiner im Schach, keine Figur daneben, keine Fesselung');
    const B = require('../js/bedroht.js'); let nurWeiss = 0, n = 0;
    for (let i = 0; i < 200; i++) { const P = B.generate(Math.random, 1); if (!P) continue; n++; if (P.bedroht.every(q => P.b[q] === P.b[q].toUpperCase() && P.b[q] !== 'K') && K.ruhig(P.b)) nurWeiss++; }
    t(n > 150 && nurWeiss === n, `Wer ist bedroht?: ${n} Bretter, nur weiße Figuren gesucht, mit Königen`);
    const PA = require('../js/pferdeaepfel.js'); let s = PA.start(); s = PA.ziehe(s, PA.zuege(s)[0]); const s2 = PA.ziehe(s, PA.zuege(s)[0]);
    t(s2.farbe[s2.aepfel[0]] === 'w' && s2.farbe[s2.aepfel[1]] === 'b', 'Pferdeäpfel: Jeder Apfel weiß, von welchem Pferd er ist (Weiß rot, Schwarz grün)');
  }

  // ---------- 2. Im Browser ----------
  const errors = [];
  const dom = await JSDOM.fromFile(path.join(root, 'index.html'), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + path.join(root, 'index.html'),
    beforeParse(w) { w.scrollTo = () => {}; w.addEventListener('error', e => errors.push(e.error && e.error.stack || e.message)); w.addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.stack || e.reason))); } });
  const w = dom.window; await new Promise(r => w.addEventListener('load', r)); await sleep(200);
  const CA = w.CatAttack, doc = w.document, K2 = CA.KAPITEL[1];
  new w.MutationObserver(() => { const e = doc.querySelector('.overlay .einfuehrung'); if (e) { const b = [...e.closest('.overlay').querySelectorAll('button')].find(x => x.textContent === 'Los!'); if (b) b.click(); } }).observe(doc.body, { childList: true, subtree: true });
  const P = CA.progress(); P.seen = {}; CA.KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(x => P.seen[ch.id + '-' + x] = 1));
  const idx = n => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);
  function tap(sq) {
    const el = doc.querySelector('#board'); el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 });
    const col = sq & 7, row = 7 - (sq >> 3);
    for (const type of ['pointerdown', 'pointerup']) { const e = new w.MouseEvent(type, { bubbles: true, clientX: col * 100 + 50, clientY: row * 100 + 50 }); Object.defineProperty(e, 'pointerId', { value: 1 }); el.dispatchEvent(e); }
  }
  const zug = (a, b) => { tap(a); tap(b); };
  const sag = () => doc.querySelector('.say').textContent;
  const brett = () => { const b = Array(64).fill(''); doc.querySelectorAll('#board [data-p]').forEach(d => { b[idx(d.dataset.sq)] = d.dataset.p; }); return b; };
  const oeffne = async (id, ms = 300) => { doc.querySelectorAll('.overlay').forEach(o => o.remove()); const o = CA.findStation(id); CA.openStation(o.ci, o.i); await sleep(ms); };
  const knopf = re => [...doc.querySelectorAll('.overlay button, .tray button')].find(x => re.test(x.textContent));

  {
    const ids = K2.stationen.map(s => s.id);
    t(!ids.includes('k2-falle') && !ids.includes('k2-armee3') && ids.indexOf('k2-koenig') === ids.indexOf('k2-schlagen') + 1, 'Falle und Armee 3 gestrichen; „Auch der König schlägt“ steht direkt nach „Figuren schlagen“');
    const sch = K2.stationen.find(s => s.id === 'k2-schlagen');
    t(sch.runden.length === 5 && sch.runden.every(r => r.figur !== 'k'), 'Figuren schlagen: König-Runde gestrichen');
  }
  // Angegriffen (Runde 2, 8.12.): Beispiel aus einer Partie, dann ruhige echte Stellungen, alle angegriffenen finden
  {
    await oeffne('k2-angegriffen', 400);
    t(/Beispiel/.test(doc.querySelector('.counter').textContent) && /Schau zu/.test(sag()), 'Wer wird angegriffen?: beginnt mit einem Beispiel zum Zuschauen');
    await sleep(4700);
    t(/Turm greift deinen Springer an/.test(sag()), 'Vorführung mit der Stellung der Lehrkraft (Turm d8, Springer d5): ' + sag().slice(0, 60));
    await sleep(9200);
    const b = brett();
    t(/^1\/8/.test(doc.querySelector('.counter').textContent) && b.filter(Boolean).length >= 20 && b.includes('K') && b.includes('k'), 'Danach Aufgabe 1/8: eine echte Stellung der Lehrkraft mit beiden Königen (' + b.filter(Boolean).length + ' Steine)');
    // alle angegriffenen finden (regelgerecht berechnet)
    const ziel = bb => { const z = new Set(K.zuege(bb, 'b').filter(m => m.cap).map(m => m.to)); return bb.map((p, q) => (p && p !== 'K' && p === p.toUpperCase() && z.has(q) ? q : -1)).filter(q => q >= 0); };
    for (let r = 0; r < 8; r++) {
      const bb = brett(), z = ziel(bb);
      if (r === 0) { tap(bb.indexOf('K')); await sleep(30); t(/König steht sicher/.test(sag()), 'König antippen: „Der König steht sicher“'); t(z.length === 3, 'Erste Stellung (Lehrkraft): drei Bauern werden angegriffen'); }
      for (const q of z) { tap(q); await sleep(40); }
      await sleep(2100);
    }
    await sleep(500);
    t(CA.starsOf('k2-angegriffen') === 3, 'Alle 8 Stellungen mit allen angegriffenen Figuren gelöst: ' + CA.starsOf('k2-angegriffen') + ' Sterne');
    const st0 = K2.stationen.find(s => s.id === 'k2-angegriffen');
    const alle = [st0.beispiel, ...st0.eigene, ...st0.stellungen]; let schlecht = 0;
    for (const f of alle) { const bb = C.parseFEN(f).b, z = ziel(bb); if (z.length < 1 || z.length > 3 || K.schach(bb, 'w') || bb.indexOf('K') < 0 || bb.indexOf('k') < 0) schlecht++; }
    t(alle.length >= 28 && schlecht === 0, `${alle.length} Stellungen: alle mit beiden Königen, ohne Schach, 1–3 angegriffene weiße Figuren (${schlecht} schlecht)`);
  }
  // Figuren schlagen (Runde 2, 8.12.): Der Turm schlägt in der Vorführung wirklich den Springer
  {
    await oeffne('k2-schlagen', 300);
    t(/Der Turm schlägt so, wie er zieht/.test(sag()), 'Figuren schlagen: Vorführung „Der Turm schlägt so, wie er zieht“');
    await sleep(5000);
    t(/Der Springer ist geschlagen/.test(sag()) && brett()[idx('a6')] === 'R' && !brett().includes('n'), 'Der Turm steht auf a6, der Springer ist vom Brett');
    await sleep(8200);
    t(brett()[idx('a1')] === 'R' && brett()[idx('a6')] === 'n' && K2.stationen.find(s => s.id === 'k2-schlagen').runden.length === 5, 'Danach Runde 1 selbst (Turm a1, Springer a6), weiter 5 Runden');
  }
  // Beschützt: Satz der Lehrkraft in der Vorführung
  {
    await oeffne('k2-beschuetzt', 400); await sleep(10600);
    t(/schönes Gefühl, wenn jemand auf dich aufpasst/.test(sag()), 'Wer wird beschützt?: Vorführung mit „Es ist ein schönes Gefühl, wenn jemand auf dich aufpasst“');
    await sleep(3600);
    const bb = brett();
    t(/^1\/8/.test(doc.querySelector('.counter').textContent) && bb.filter(p => p && p !== 'K' && p === p.toUpperCase()).length === 2 && bb.filter(p => p && p !== 'k' && p === p.toLowerCase()).length === 1 && /Klicke auf die Figur, die beschützt wird/.test(sag()), 'Wer wird beschützt?: einfacher, Runde 1 mit zwei weißen und einer schwarzen Figur, „Klicke auf die Figur, die beschützt wird“');
  }
  // Tausch: Knöpfe und Satz nach jeder Aufgabe
  {
    await oeffne('k2-tausch', 300);
    t(/Beispiel/.test(doc.querySelector('.counter').textContent), 'Lohnt sich der Tausch?: beginnt mit Beispielen');
    for (let i = 0; i < 60 && !knopf(/^Lohnt sich$/); i++) await sleep(500);
    t(!!knopf(/^Lohnt sich$/) && !!knopf(/^Gleich gut$/) && !!knopf(/^Lohnt sich nicht$/), 'Knöpfe „Lohnt sich“, „Gleich gut“, „Lohnt sich nicht“');
    knopf(/^Gleich gut$/).click(); await sleep(4000); // seit Johannes 7.12.: erst wird der Schlag vorgespielt
    t(/lohnt sich|gleich gut/i.test(sag()) && /Du (bekommst|schlägst)/.test(sag()), 'Nach der Antwort ein Satz, was passiert: ' + sag().slice(0, 80));
  }
  // Memory
  {
    await oeffne('k2-werte', 200);
    const karten = () => [...doc.querySelectorAll('.tray [data-k]')];
    t(karten().length === 12, 'Was ist mehr wert?: Memory mit 12 Karten');
    // alle Karten einmal aufdecken, Werte merken, dann Paare bilden
    const wert = {};
    const lies = el => { const a = el.getAttribute('aria-label'); return a; };
    for (let i = 0; i < 12; i += 2) { karten()[i].click(); await sleep(20); karten()[i + 1].click(); await sleep(20); wert[i] = lies(karten()[i]); wert[i + 1] = lies(karten()[i + 1]); await sleep(1800); }
    const W = { Bauer: 1, Springer: 3, Läufer: 3, Turm: 5, Dame: 9 };
    const v = a => W[a] || +(a.match(/\d+/) || [0])[0];
    const offen = () => karten().map((k, i) => [i, k.getAttribute('aria-label')]).filter(([, a]) => a !== 'verdeckte Karte').map(([i]) => i);
    for (let runde = 0; runde < 8; runde++) {
      const zu = karten().map((k, i) => i).filter(i => !offen().includes(i));
      if (!zu.length) break;
      const a = zu[0], c = zu.find(i => i !== a && v(wert[i]) === v(wert[a]));
      karten()[a].click(); await sleep(20); karten()[c].click(); await sleep(300);
    }
    await sleep(1800);
    t(CA.starsOf('k2-werte') >= 1 && /Alle Paare gefunden/.test(doc.querySelector('.overlay') ? doc.querySelector('.overlay').textContent : ''), 'Memory: alle Paare gefunden (' + CA.starsOf('k2-werte') + ' Sterne)');
  }
  // Auch der König schlägt (Runde 2, 8.12.): Vorführung in drei Bildern, dann die drei Stellungen der Lehrkraft
  {
    await oeffne('k2-koenig', 300);
    t(doc.querySelector('.hearts').hidden && /Von wegen eine schwache Figur/.test(sag()) && doc.querySelectorAll('#board [data-p="k"]').length === 1, 'Auch der König schlägt: Vorführung „Von wegen eine schwache Figur“, schwarzer König steht weit weg, keine Tatzen');
    for (let i = 0; i < 240 && !/Aber Vorsicht/.test(sag()); i++) await sleep(250);
    t(/An die Dame kommt der König nicht heran/.test(sag()) && /Kapitel 4/.test(sag()), 'Drittes Bild: An die Dame kommt der König nicht heran (Kapitel 4)');
    for (let i = 0; i < 60 && !/^1\/3/.test(doc.querySelector('.counter').textContent); i++) await sleep(250);
    t(brett()[idx('f1')] === 'K' && brett()[idx('e1')] === 'b', 'Aufgabe 1: Stellung der Lehrkraft (König f1, Läufer e1)');
    zug(idx('f1'), idx('g1')); await sleep(60);
    t(/kein Schlag/.test(sag()), 'Ein Zug ohne Schlag: „Das war kein Schlag“');
    await sleep(1800);
    zug(idx('f1'), idx('e1')); await sleep(60);
    t(/schnappt sich den Läufer/.test(sag()), 'Kxe1: „Der König schnappt sich den Läufer“');
    await sleep(1800);
    zug(idx('d4'), idx('c5')); await sleep(60); // c5 greift der Bauer? nein – prüfen, ob verboten oder nur kein Schlag
    await sleep(1800);
    zug(idx('d4'), idx('c4')); await sleep(1800);
    const bb = brett(); zug(idx('c4'), idx('d5')); await sleep(60);
    t(/schnappt sich den Springer/.test(sag()), 'Aufgabe 3: Kxd5 schnappt sich den Springer');
    await sleep(2200);
    t(CA.starsOf('k2-koenig') === 2, 'Auch der König schlägt: geschafft, zwei Fehlversuche kosten einen Stern (' + CA.starsOf('k2-koenig') + ' Sterne)');
  }
  // Schach aus Versehen: kurzer Hinweis, der Zug zählt
  {
    w.K2POOLS.testSchach = [{ fen: '4k3/8/8/7n/8/8/8/R5K1 w - - 0 1', loesung: ['a1a5', 'a5h5'], zuege: 2, fallen: 0 }];
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
    CA.openStation(1, 0, { st: { id: 'k2-test-schach', titel: 'Test', typ: 'guard', help: 2, aufgaben: ['testSchach'], intro: 'Test' } }); await sleep(300);
    zug(idx('a1'), idx('a8')); await sleep(100);
    t(/^Schach! Du greifst den König an/.test(sag()) && brett()[idx('a8')] === 'R', 'Versehentliches Schach: Hinweis auf Kapitel 4, der Turm steht auf a8');
    tap(idx('g1')); await sleep(50);
    t(/König schaut hier nur zu/.test(sag()), 'Weißer König in „Vorsicht“: schaut nur zu');
  }
  // Vorsicht 1: Vorführung mit Kommentar
  {
    await oeffne('k2-vorsicht1', 300);
    t(/Beispiel/.test(doc.querySelector('.counter').textContent) && /wie ich denke/.test(sag()), 'Vorsicht 1: Vorführung „Schau zu, wie ich denke“');
    await sleep(4700);
    t(/(schlage|ziehe)/.test(sag()), 'Vorführung kommentiert den Zug: ' + sag().slice(0, 80));
    const v2 = K2.stationen.find(s => s.id === 'k2-vorsicht2');
    t(/Verteidiger/.test(v2.tipp) && /Verteidiger/.test(v2.intro), 'Vorsicht 2: Tipp „Geh zuerst auf die Verteidiger los!“');
  }
  // Angreifen: Vorführung mit grünen Feldern, Könige auf dem Brett
  {
    await oeffne('k2-angreifen', 300);
    t(/Beispiel/.test(doc.querySelector('.counter').textContent), 'Angreifen ohne Gefahr: beginnt mit Vorführung');
    await sleep(4300);
    t(/grünen Feldern/.test(sag()) && doc.querySelectorAll('#board [data-p="K"]').length === 1 && doc.querySelectorAll('#board [data-p="k"]').length === 1, 'Vorführung zeigt alle sicheren Angriffsfelder, beide Könige stehen auf dem Brett');
  }
  // Prüfung: neue Formulierung
  {
    await oeffne('k2-boss', 300);
    t(/Gewinne Material/.test(K2.stationen.find(s => s.id === 'k2-boss').intro) && !/ohne eine eigene zu verlieren/.test(doc.body.textContent), 'Prüfung: „Gewinne Material“ statt „ohne eine eigene zu verlieren“');
    const b = brett(); t(b.includes('K') && b.includes('k'), 'Prüfung: Stellungen mit beiden Königen');
  }
  // Züge lesen: Formular und echte Eröffnungen
  {
    await oeffne('k2-zuglesen', 300);
    t(/Partieformular/.test(doc.querySelector('.overlay').textContent) && /Lc4/.test(doc.querySelector('.overlay table').textContent), 'Züge lesen: Partieformular zum Anschauen');
    knopf(/^Los!$/).click(); await sleep(300);
    const b = brett();
    t(/Partie|Verteidigung|Gambit|System|Eröffnung|Spiel/.test(sag()) && b.filter(Boolean).length >= 20 && doc.querySelector('.tray table b'), 'Stellung aus einer echten Eröffnung (' + b.filter(Boolean).length + ' Figuren), der Zug ist im Formular markiert: ' + sag().slice(0, 50));
    const s0 = w.parseFEN(w.toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
    const m = w.Notation.parse(s0, doc.querySelector('.tray table b').textContent); zug(m.from, m.to); await sleep(100);
    t(/^Richtig/.test(sag()), 'Markierten Zug gespielt: richtig');
  }
  // Kapitel 1: Felder finden mit Vorführung und grünem Haus
  {
    doc.querySelectorAll('.overlay').forEach(o => o.remove());
    { const o = CA.findStation('k1-brett1'); CA.openStation(o.ci, o.i); } await sleep(8000); // seit 8.12. in Kapitel 6
    t(/Gesucht ist c4/.test(sag()), 'Felder finden: Vorführung „Gesucht ist c4. Zuerst die Straße c“');
    await sleep(6500);
    const frage = sag().match(/Gesucht: ([a-h][1-8])/);
    if (frage) {
      const q = idx(frage[1]); tap(q); await sleep(50); tap(q); await sleep(80);
      t(doc.querySelector(`#board .sq[data-sq="${frage[1]}"]`) && /good/.test(doc.querySelector(`#board .sq[data-sq="${frage[1]}"]`).className) && /Richtig, [a-h][1-8]!/.test(sag()), 'Gefundenes Haus leuchtet grün: ' + sag());
    } else t(false, 'Felder finden: erste Frage nicht gefunden (' + sag() + ')');
  }

  // Johannes 7.12.: In „Das Feld erobern“ stand der weiße König im Schach (Springer). Prüfung mit echten Schachregeln,
  // Kisten als Hindernisse
  {
    let schach = 0, n = 0;
    for (const st0 of [CA.KAPITEL.flatMap(c => c.stationen).find(s => s.id === 'k2-kontrolle'), K2.stationen.find(s => s.id === 'k2-angreifen')]) for (const [pc, foes] of st0.runden) for (let i = 0; i < 60; i++) {
      const P = CA.k2.aimGenerate(pc, foes, st0.modus, 3, 2, 3) || CA.k2.aimGenerate(pc, foes, st0.modus, 0, 1, 4); if (!P) continue; n++;
      const b = Array(64).fill(''); P.walls.forEach(q => b[q] = 'P'); P.guards.forEach((t2, q) => b[q] = t2); b[P.wk] = 'K'; b[P.start] = pc.toUpperCase();
      if (C.attacked(b, P.wk, 'b')) schach++;
    }
    t(n > 500 && schach === 0, `Angreifen und Feld erobern: ${n} Bretter, weißer König nie angegriffen (${schach})`);
  }
  {
    await oeffne('k2-zugschreiben', 300); await sleep(2800);
    t(!!knopf(/Nochmal zeigen/), 'Züge aufschreiben: Knopf „Nochmal zeigen“');
    knopf(/Nochmal zeigen/).click(); await sleep(1800);
    t(!!knopf(/Nochmal zeigen/) && doc.querySelectorAll('#board .m-hint').length === 2, 'Nochmal zeigen spielt den Zug noch einmal vor, die Auswahl bleibt');
    t(/Bauer 1, Springer 3/.test(K2.stationen.find(s => s.id === 'k2-werte').intro) && /sondern ein Feld/.test(CA.KAPITEL.flatMap(c => c.stationen).find(s => s.id === 'k2-kontrolle').intro), 'Memory erklärt die Werte vorher; „Das Feld erobern“ sagt, was anders ist');
  }
  {
    await oeffne('k2-tausch', 300);
    t(doc.querySelectorAll('#board [data-p]').length > 4, 'Tausch: Die Beispielstellung steht sofort (kein leeres Brett)');
    for (let i = 0; i < 60 && !knopf(/^Lohnt sich$/); i++) await sleep(500);
    knopf(/^Lohnt sich$/).click(); await sleep(1100);
    t(/^\+\d/.test((doc.querySelector('#board .sq-label') || {}).textContent || ''), 'Tausch: Nach der Antwort wird der Schlag gezeigt, mit Zahl: ' + ((doc.querySelector('#board .sq-label') || {}).textContent || '–'));
  }
  t(errors.length === 0, 'keine Skriptfehler' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(`\n${ok} OK, ${fehl} FEHL`);
  process.exit(fehl ? 1 : 0);
})();
