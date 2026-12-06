// ===== Taktik: Materialsuche, Motive und Matt in 2 =====
// Grundlage für Kapitel 7 (Gabel) und 8 (Fesselung, Spieß, Abzug, Matt in 2).
// Die Aufgaben werden mit tools/gen-taktik.js vorab erzeugt und geprüft (js/taktik-pools.js);
// im Browser rechnet die Suche nur die Antwort von Schwarz und prüft die Züge des Kindes.
// Läuft im Browser und in Node.
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const { parseFEN, legalMoves, makeMove, inCheck, toFEN, positionProblems } = C;
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const isW = p => p && p === p.toUpperCase();
  const MATT = 1000;

  // Material aus Sicht der Seite am Zug
  function material(s) { let n = 0; for (const p of s.b) if (p) n += isW(p) ? WERT[p.toLowerCase()] : -WERT[p]; return s.turn === 'w' ? n : -n; }
  const opfer = (s, m) => (s.b[m.to] ? WERT[s.b[m.to].toLowerCase()] : m.ep ? 1 : 0) + (m.promo ? WERT[m.promo] - 1 : 0);
  function ordne(s, ms) { return ms.map(m => [m, opfer(s, m) * 10 - (WERT[s.b[m.from].toLowerCase()] || 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); }

  // Ruhesuche: nur Schlagzüge und Umwandlungen; im Schach alle Züge (begrenzt)
  function ruhe(s, alpha, beta, tiefe = 0) {
    const ms = legalMoves(s), schach = inCheck(s);
    if (!ms.length) return schach ? -MATT : 0;
    if (!schach) { const stand = material(s); if (stand >= beta) return stand; if (stand > alpha) alpha = stand; }
    if (tiefe > 8) return material(s);
    const kand = schach ? ordne(s, ms) : ordne(s, ms.filter(m => s.b[m.to] || m.ep || m.promo));
    for (const m of kand) {
      const v = -ruhe(makeMove(s, m), -beta, -alpha, tiefe + 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function suche(s, d, alpha = -1e9, beta = 1e9) {
    if (d <= 0) return ruhe(s, alpha, beta);
    const ms = legalMoves(s);
    if (!ms.length) return inCheck(s) ? -MATT - d : 0;
    for (const m of ordne(s, ms)) {
      const v = -suche(makeMove(s, m), d - 1, -beta, -alpha);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  // Gewinn eines Zuges in Bauerneinheiten (aus Sicht der Seite am Zug), d = Gesamttiefe in Halbzügen
  function gewinn(s, m, d = 2) { return -suche(makeMove(s, m), d - 1) - material(s); }
  // Beste Antwort (für Schwarz im Browser und für die Lösungsprüfung)
  function besterZug(s, d = 2) {
    let best = null, bv = -1e9;
    for (const m of ordne(s, legalMoves(s))) { const v = -suche(makeMove(s, m), d - 1); if (v > bv) { bv = v; best = m; } }
    return best;
  }

  // ---------- Angriffe einer einzelnen Figur ----------
  const RICHT = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
  RICHT.q = RICHT.r.concat(RICHT.b);
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  function angriffe(b, q) {
    const p = b[q]; if (!p) return [];
    const t = p.toLowerCase(), f0 = q & 7, r0 = q >> 3, out = [];
    const auf = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
    if (t === 'n' || t === 'k') { for (const [df, dr] of t === 'n' ? SPR : RICHT.q) if (auf(f0 + df, r0 + dr)) out.push((r0 + dr) * 8 + f0 + df); return out; }
    if (t === 'p') { const dr = isW(p) ? 1 : -1; for (const df of [-1, 1]) if (auf(f0 + df, r0 + dr)) out.push((r0 + dr) * 8 + f0 + df); return out; }
    for (const [df, dr] of RICHT[t]) { let f = f0 + df, r = r0 + dr; while (auf(f, r)) { out.push(r * 8 + f); if (b[r * 8 + f]) break; f += df; r += dr; } }
    return out;
  }
  // Figuren der Gegenseite, die die Figur auf q angreift
  const ziele = (b, q) => angriffe(b, q).filter(t => b[t] && isW(b[t]) !== isW(b[q]));
  // Strahl hinter einem Ziel: nächste Figur auf derselben Linie hinter t, von q aus gesehen
  function dahinter(b, q, t) {
    const df = Math.sign((t & 7) - (q & 7)), dr = Math.sign((t >> 3) - (q >> 3));
    let f = (t & 7) + df, r = (t >> 3) + dr;
    while (f >= 0 && f < 8 && r >= 0 && r < 8) { if (b[r * 8 + f]) return r * 8 + f; f += df; r += dr; }
    return -1;
  }
  const wert = p => (p.toLowerCase() === 'k' ? 100 : WERT[p.toLowerCase()]);

  // ---------- Motiv eines Lösungszugs ----------
  // Gibt alle Motive zurück, die der Zug zeigt: gabel, spiess, fesselung, abzug
  function motive(s, m) {
    const n = makeMove(s, m), b = n.b, q = m.to, out = new Set();
    const zs = ziele(b, q);
    const mWert = wert(b[q]);
    // Gabel: mindestens zwei lohnende Ziele (König, wertvoller oder ungeschützt)
    const lohnend = zs.filter(t => b[t].toLowerCase() === 'k' || wert(b[t]) > mWert || !angreiferVon(b, t, isW(b[t]) ? 'w' : 'b').length);
    if (lohnend.length >= 2) out.add('gabel');
    if ('rbq'.includes(b[q].toLowerCase())) for (const t of zs) {
      const h = dahinter(b, q, t); if (h < 0 || isW(b[h]) === isW(b[q])) continue;
      if (wert(b[t]) > wert(b[h])) out.add('spiess'); // vorne die wertvollere (oft König oder Dame), dahinter wird geschlagen
      else if (wert(b[t]) < wert(b[h])) out.add('fesselung'); // vorne die schwächere, sie darf (kann) nicht weg
    }
    // Abzug: eine andere eigene Langschrittfigur greift durch das freie Feld neu an
    for (let x = 0; x < 64; x++) {
      if (x === q || !b[x] || isW(b[x]) !== isW(b[q]) || !'rbq'.includes(b[x].toLowerCase())) continue;
      const vorher = new Set(ziele(s.b, x)), neu = ziele(b, x).filter(t => !vorher.has(t) && wert(b[t]) >= 3);
      if (neu.length) out.add('abzug');
    }
    return [...out];
  }
  // Wer greift das Feld t an? (Figuren der Farbe farbe)
  function angreiferVon(b, t, farbe) { const out = []; for (let x = 0; x < 64; x++) if (b[x] && (isW(b[x]) ? 'w' : 'b') === farbe && angriffe(b, x).includes(t)) out.push(x); return out; }

  // ---------- Einstieg ohne Könige: gewinnt die Gabel wirklich etwas? ----------
  // Kleine vollständige Rechnung für Mini-Stellungen ohne Könige. Die Materialsuche oben taugt dafür nicht:
  // Hat eine Seite keinen Zug mehr (ihre letzte Figur ist geschlagen), meldet sie „Patt“ (0) statt des Materials.
  // Züge einer Farbe auf einem bloßen Brett (Bauern: ein Schritt vor oder schräg schlagen; keine Umwandlung)
  function miniZuege(b, weiss) {
    const out = [];
    for (let q = 0; q < 64; q++) {
      const p = b[q]; if (!p || isW(p) !== weiss) continue;
      if (p.toLowerCase() === 'p') {
        const v = q + (weiss ? 8 : -8); if (v >= 0 && v < 64 && !b[v]) out.push([q, v]);
        for (const t of angriffe(b, q)) if (b[t] && isW(b[t]) !== weiss) out.push([q, t]);
      } else for (const t of angriffe(b, q)) if (!b[t] || isW(b[t]) !== weiss) out.push([q, t]);
    }
    return out;
  }
  const zieh = (b, z) => { const n = b.slice(); n[z[1]] = n[z[0]]; n[z[0]] = ''; return n; };
  // Beste Schlagfolge für die Seite am Zug (sie darf jederzeit aufhören), in Bauerneinheiten
  function schlagfolge(b, weiss) {
    let best = 0;
    for (const z of miniZuege(b, weiss)) if (b[z[1]]) best = Math.max(best, wert(b[z[1]]) - schlagfolge(zieh(b, z), !weiss));
    return best;
  }
  // Was gewinnt Weiß mindestens, wenn Schwarz am Zug ist und sich so gut wie möglich wehrt (wegziehen, die andere
  // Figur beschützen, selbst schlagen)? Danach wird nur noch geschlagen. 0 heißt: Die Gabel gewinnt nichts.
  function gewinnNachGabel(b) {
    let min = Infinity;
    for (const z of miniZuege(b, false)) min = Math.min(min, schlagfolge(zieh(b, z), true) - (b[z[1]] ? wert(b[z[1]]) : 0));
    return min === Infinity ? schlagfolge(b, true) : min;
  }
  // Gabelfeld-Aufgabe (Kapitel 7, Einstieg): eine weiße Figur, zwei schwarze Ziele; gesucht ist das Feld, von dem aus
  // sie beide angreift. Vom Startfeld aus greift sie noch nichts an; kein Ziel greift das Gabelfeld an; höchstens zwei
  // Gabelfelder. Didaktik-Pilot (mitGewinn): Jede Gabel gewinnt bei bester Verteidigung wirklich Material, sonst
  // stimmt der Satz „Schwarz kann nur eine Figur retten“ nicht (vorher bei rund der Hälfte der Stellungen).
  function genGabelfeld(rnd, figur = 'n', zielListe = ['r', 'q', 'b', 'n', 'r'], mitGewinn = true) {
    const misch = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    for (let t = 0; t < 4000; t++) {
      const brett = Array(64).fill('');
      const f = Math.floor(rnd() * 64); brett[f] = figur.toUpperCase();
      const att = angriffe(brett, f); brett[f] = '';
      if (att.length < 2) continue;
      const [t1, t2] = misch(att).slice(0, 2), zs = misch(zielListe).slice(0, 2);
      if (zs.some((z, i) => z === 'p' && [0, 7].includes([t1, t2][i] >> 3))) continue;
      brett[t1] = zs[0]; brett[t2] = zs[1];
      brett[f] = figur.toUpperCase(); const von = angriffe(brett, f).filter(x => !brett[x]); brett[f] = '';
      if (!von.length) continue;
      const start = von[Math.floor(rnd() * von.length)]; brett[start] = figur.toUpperCase();
      const nach = x => { const n = brett.slice(); n[x] = n[start]; n[start] = ''; return n; };
      // Gabelfelder: von dort beide angreifen, in einem Zug erreichbar, nicht von den Zielen selbst angreifbar
      const gabel = angriffe(brett, start).filter(x => !brett[x]).filter(x => { const n = nach(x); return ziele(n, x).length >= 2 && ![t1, t2].some(y => angriffe(n, y).includes(x)); });
      if (!gabel.length || gabel.length > 2) continue;
      if (ziele(brett, start).length) continue; // vorher noch kein Angriff
      if (mitGewinn && !gabel.every(x => gewinnNachGabel(nach(x)) >= 2)) continue;
      return { brett, start, gabel, ziele: [t1, t2] };
    }
    return null;
  }

  // ---------- Linienfeld (Kapitel 8): Spieß oder Fesselung aufbauen, mit Königen ----------
  // Befunde H-17, H-18, H-20 (Dezember 2026): Der alte Einstieg ohne Könige versprach Gewinn, wo keiner war (Spieß in
  // 100 % der Stellungen). Jetzt echte Stellungen mit beiden Königen, und jede Aussage der Station wird geprüft:
  //  Spieß: vorne die wertvollere Figur (am liebsten der König), dahinter eine weitere. Der Zug gewinnt bei bester
  //    Verteidigung mindestens 2 Bauerneinheiten.
  //  Fesselung an den König: Die vordere Figur hat danach keinen einzigen legalen Zug (also schlägt sie auch nicht entlang
  //    der Linie). Fesselung an Dame oder Turm: Jeder Wegzug der vorderen Figur kostet Schwarz mindestens 2.
  //  Immer: Die angreifende Figur kann nicht geschlagen werden; vom Startfeld aus besteht noch kein Motiv und kein Schach;
  //    höchstens zwei richtige Felder.
  const LINIE_PAARE = {
    spiess: [['k', 'q'], ['k', 'r'], ['k', 'b'], ['k', 'n'], ['q', 'r'], ['q', 'b'], ['q', 'n'], ['r', 'b'], ['r', 'n']],
    fesselung: [['n', 'k'], ['b', 'k'], ['r', 'k'], ['n', 'q'], ['b', 'q'], ['n', 'r'], ['b', 'r'], ['r', 'q']]
  };
  const LWERT = { k: 100, q: 9, r: 5, b: 3, n: 3, p: 1 };
  // vordere und hintere Figur auf der Linie, die die Figur auf f angreift (oder null)
  function linie(brett, f, motiv) {
    for (const t of angriffe(brett, f)) {
      if (!brett[t] || isW(brett[t])) continue;
      const df = Math.sign((t & 7) - (f & 7)), dr = Math.sign((t >> 3) - (f >> 3));
      let x = (t & 7) + df, y = (t >> 3) + dr, h = -1;
      while (x >= 0 && x < 8 && y >= 0 && y < 8) { if (brett[y * 8 + x]) { h = y * 8 + x; break; } x += df; y += dr; }
      if (h < 0 || isW(brett[h])) continue;
      const v1 = LWERT[brett[t]], v2 = LWERT[brett[h]];
      if (motiv === 'spiess' ? v1 > v2 : v1 < v2) return { vorn: t, hinten: h };
    }
    return null;
  }
  // Prüft, ob der Zug der Figur von start nach x das Motiv wirklich bringt (Weiß zieht, dann ist Schwarz am Zug)
  function linieWirkt(brett, start, x, motiv) {
    const n = brett.slice(); n[x] = n[start]; n[start] = '';
    const L = linie(n, x, motiv); if (!L) return null;
    const s = parseFEN(toFEN({ b: n, turn: 'b', castle: '', ep: -1, half: 0, full: 1 }));
    if (positionProblems(s).length) return null;
    const antw = legalMoves(s); if (!antw.length) return null;
    if (antw.some(m => m.to === x)) return null; // die angreifende Figur hängt
    const basis = -material(s); // Weiß-Sicht
    if (motiv === 'spiess') {
      const g = -suche(s, 3) - basis; // Schwarz zieht, Weiß schlägt, Schwarz schlägt zurück, dann Ruhesuche
      return g >= 2 && g < 50 ? { ...L, gewinn: g, art: n[L.vorn] === 'k' ? 'schach' : 'figur' } : null;
    }
    const vornZuege = antw.filter(m => m.from === L.vorn);
    if (n[L.hinten] === 'k') return vornZuege.length ? null : { ...L, art: 'koenig' };
    // relative Fesselung: jeder Wegzug der vorderen Figur kostet mindestens 2
    for (const m of vornZuege) {
      const s2 = makeMove(s, m); // Weiß am Zug
      if (suche(s2, 2) - material(s2) < 2) return null;
    }
    return { ...L, art: 'figur' };
  }
  function genLinienfeld(rnd, motiv = 'spiess', figuren = ['r', 'b']) {
    const R = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
    for (let t = 0; t < 6000; t++) {
      const figur = figuren[Math.floor(rnd() * figuren.length)];
      const [p1, p2] = LINIE_PAARE[motiv][Math.floor(rnd() * LINIE_PAARE[motiv].length)];
      const brett = Array(64).fill('');
      const t1 = Math.floor(rnd() * 64), [df, dr] = R[figur][Math.floor(rnd() * 4)], a = 1 + Math.floor(rnd() * 2);
      const f2 = (t1 & 7) + df * a, r2 = (t1 >> 3) + dr * a;
      if (f2 < 0 || f2 > 7 || r2 < 0 || r2 > 7) continue;
      brett[t1] = p1; brett[r2 * 8 + f2] = p2;
      if (!brett.includes('k') && !koenige(brett, rnd, true)) continue;
      if (brett.includes('k') && !brett.includes('K') && !koenige(brett, rnd, false)) continue;
      const start = Math.floor(rnd() * 64); if (brett[start]) continue;
      brett[start] = figur.toUpperCase();
      const s0 = parseFEN(toFEN({ b: brett, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s0).length || inCheck(s0)) continue;
      // vom Startfeld aus noch kein Angriff auf eine schwarze Figur und kein Schach
      if (ziele(brett, start).length || angriffe(brett, start).some(q => brett[q] === 'k')) continue;
      const kand = legalMoves(s0).filter(m => m.from === start && !brett[m.to]).map(m => m.to);
      const felder = kand.filter(x => linieWirkt(brett, start, x, motiv));
      if (!felder.length || felder.length > 2) continue;
      return { brett, start, figur, felder, motiv };
    }
    return null;
  }

  // ---------- Aufgabe prüfen ----------
  // Weiß am Zug; genau ein Zug gewinnt mindestens min Bauerneinheiten; kein Matt im Spiel; Gewinn hält auch tiefer gerechnet
  function pruefeAufgabe(s, min = 2) {
    if (s.turn !== 'w' || inCheck(s) || positionProblems(s).length) return null;
    const ms = legalMoves(s); if (ms.length < 4) return null;
    const g = ms.map(m => ({ m, g: gewinn(s, m, 2) }));
    if (g.some(x => x.g >= 50)) return null; // Mattaufgaben gehören woandershin
    const gut = g.filter(x => x.g >= min);
    if (gut.length !== 1) return null;
    const L = gut[0];
    if (g.some(x => x !== L && x.g >= 1)) return null; // eindeutig: nichts anderes gewinnt Material
    const tief = gewinn(s, L.m, 4); if (tief < min || tief >= 50) return null;
    return { m: L.m, gewinn: Math.round(tief), motive: motive(s, L.m) };
  }

  // ---------- Strenge Prüfung für die festen Vorräte (Befunde H-12 bis H-16, D-15; Paket F8, Dezember 2026) ----------
  // pruefeAufgabe rechnet die Eindeutigkeit nur zwei Halbzüge tief und fragt nicht, ob der Gewinn durch das Motiv entsteht.
  // Daraus entstanden Aufgaben, die etwas anderes üben (Ablenkung mit Umwandlung, „nimm, was hängt“) oder deren Gewinn
  // tiefer gerechnet verschwindet. Diese Prüfung verlangt zusätzlich:
  //  1. Der Lösungszug schlägt nichts (sonst übt die Aufgabe „nimm, was hängt“).
  //  2. Die angreifende Figur kann nicht geschlagen werden.
  //  3. Der Gewinn hält sechs Halbzüge tief gerechnet (mindestens min Bauerneinheiten, kein Matt).
  //  4. Kein anderer Zug gewinnt vier Halbzüge tief auch nur einen Bauern (dann stimmt „Das gewinnt nichts“ immer).
  //  5. Der Gewinn wird geholt, indem Weiß ein Ziel des Motivs schlägt (Ziele der gezogenen Figur, die Figur dahinter auf
  //     der Linie, neue Ziele einer aufgedeckten Langschrittfigur).
  //  6. Wahlweise: mit oder ohne Schach (opts.schach = true/false; ohne Angabe egal).
  // Liefert die Stufe der Aufgabe (Figurenzahl, Schach ja/nein, Zahl der möglichen Schachgebote) oder einen Grund.
  function motivZiele(s, m) {
    const n = makeMove(s, m), b = n.b, out = new Set(ziele(b, m.to));
    if ('rbq'.includes(b[m.to].toLowerCase())) for (const t of [...out]) { const h = dahinter(b, m.to, t); if (h >= 0 && !isW(b[h])) out.add(h); }
    for (let x = 0; x < 64; x++) {
      if (x === m.to || !b[x] || !isW(b[x]) || !'rbq'.includes(b[x].toLowerCase())) continue;
      const vor = new Set(ziele(s.b, x)); for (const t of ziele(b, x)) if (!vor.has(t)) out.add(t);
    }
    return out;
  }
  function strengePruefung(s, m, min = 2, opts = {}) {
    const n = makeMove(s, m);
    if (s.b[m.to] || m.ep) return { grund: 'Lösung schlägt' };
    if (opts.schach === true && !inCheck(n)) return { grund: 'ohne Schach' };
    if (opts.schach === false && inCheck(n)) return { grund: 'mit Schach' };
    const antw = legalMoves(n);
    if (antw.some(r => r.to === m.to)) return { grund: 'Angreifer schlagbar' };
    const g6 = gewinn(s, m, 6); if (g6 < min || g6 >= 50) return { grund: 'hält Tiefe 6 nicht' };
    for (const x of legalMoves(s)) if (x !== m && !(x.from === m.from && x.to === m.to) && gewinn(s, x, 4) >= 1) return { grund: 'anderer Zug gewinnt' };
    const Z = motivZiele(s, m), r = besterZug(n, 3); if (!r) return { grund: 'keine Antwort' };
    const n2 = makeMove(n, r), w = besterZug(n2, 2);
    const zielNach = new Set([...Z].map(q => (q === r.from ? r.to : q)));
    if (!w || !n2.b[w.to] || !zielNach.has(w.to)) return { grund: 'Gewinn nicht durch Motiv-Ziel' };
    const schachgebote = legalMoves(s).filter(x => inCheck(makeMove(s, x))).length;
    return { ok: true, gewinn: Math.round(g6), stufe: { figuren: s.b.filter(Boolean).length, schach: inCheck(n), schachgebote } };
  }

  // ---------- Generatoren ----------
  const frei = (b, rnd, pred = () => true) => { for (let i = 0; i < 200; i++) { const q = Math.floor(rnd() * 64); if (!b[q] && pred(q)) return q; } return -1; };
  const nachbar = (a, b2) => Math.abs((a & 7) - (b2 & 7)) <= 1 && Math.abs((a >> 3) - (b2 >> 3)) <= 1;
  function fertig(b) { return parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })); }
  function rauschen(b, rnd, n) { // ein paar Bauern als Kulisse
    for (let i = 0; i < n; i++) { const p = rnd() < 0.5 ? 'P' : 'p', q = frei(b, rnd, x => (x >> 3) > 0 && (x >> 3) < 7); if (q >= 0) b[q] = p; }
  }
  function koenige(b, rnd, schwarzFehlt = true) {
    if (schwarzFehlt) { const k = frei(b, rnd); if (k < 0) return false; b[k] = 'k'; }
    const bk = b.indexOf('k'), wk = frei(b, rnd, x => !nachbar(x, bk)); if (wk < 0) return false; b[wk] = 'K'; return true;
  }
  // Gabel: Figur t ('n','p','q','b','r','k') springt auf f und greift zwei (oder drei) Ziele an
  const ZIELPAARE = { familie: [['k', 'q', 'r']], gabel: [['k', 'r'], ['k', 'q'], ['q', 'r'], ['r', 'r'], ['k', 'b'], ['r', 'b'], ['q', 'b'], ['k', 'n'], ['r', 'n']] };
  function genGabel(rnd, figur = 'n', art = 'gabel') {
    for (let t = 0; t < 3000; t++) {
      const b = Array(64).fill('');
      const f = Math.floor(rnd() * 64); if (figur === 'p' && ((f >> 3) < 2 || (f >> 3) > 5)) continue;
      b[f] = figur.toUpperCase(); const att = angriffe(b, f); b[f] = '';
      const paar = ZIELPAARE[art][Math.floor(rnd() * ZIELPAARE[art].length)];
      if (att.length < paar.length) continue;
      const plaetze = [...att].sort(() => rnd() - 0.5).slice(0, paar.length);
      if (plaetze.some(x => paar[plaetze.indexOf(x)] === 'p' && ((x >> 3) === 0 || (x >> 3) === 7))) continue;
      plaetze.forEach((x, i) => { b[x] = paar[i]; });
      // Startfeld der Figur: ein Zug vor f
      let start = -1;
      if (figur === 'p') { start = f - 8; if (b[start]) continue; }
      else { b[f] = figur.toUpperCase(); const von = angriffe(b, f).filter(x => !b[x]); b[f] = ''; if (!von.length) continue; start = von[Math.floor(rnd() * von.length)]; }
      if (figur === 'p' && ((start >> 3) < 1)) continue;
      b[start] = figur.toUpperCase();
      if (!b.includes('k') && !koenige(b, rnd)) continue; else if (b.includes('k') && !koenige(b, rnd, false)) continue;
      rauschen(b, rnd, Math.floor(rnd() * 3));
      const s = fertig(b), P = pruefeAufgabe(s);
      if (!P || P.m.from !== start || P.m.to !== f || !P.motive.includes('gabel')) continue;
      return { fen: toFEN(s), loesung: C.sqName(P.m.from) + C.sqName(P.m.to), gewinn: P.gewinn, motiv: art === 'familie' ? 'familie' : 'gabel', figur };
    }
    return null;
  }
  // Linienmotive: Spieß (vorne wertvoller), Fesselung (vorne schwächer), mit Läufer, Turm oder Dame
  function genLinie(rnd, motiv, figur = 'b') {
    const RAY = RICHT[figur];
    for (let t = 0; t < 4000; t++) {
      const b = Array(64).fill('');
      const f = Math.floor(rnd() * 64), [df, dr] = RAY[Math.floor(rnd() * RAY.length)];
      const abst1 = 1 + Math.floor(rnd() * 3), abst2 = 1 + Math.floor(rnd() * 2);
      const f1 = (f & 7) + df * abst1, r1 = (f >> 3) + dr * abst1, f2 = f1 + df * abst2, r2 = r1 + dr * abst2;
      if ([f1, r1, f2, r2].some(x => x < 0 || x > 7)) continue;
      const t1 = r1 * 8 + f1, t2 = r2 * 8 + f2;
      const paare = motiv === 'spiess' ? [['k', 'q'], ['k', 'r'], ['q', 'r'], ['k', 'b'], ['q', 'b'], ['k', 'n']] : [['n', 'k'], ['b', 'k'], ['r', 'k'], ['n', 'q'], ['r', 'q'], ['b', 'q'], ['n', 'r']];
      const [p1, p2] = paare[Math.floor(rnd() * paare.length)];
      b[t1] = p1; b[t2] = p2;
      // Weg zwischen f und t1 frei lassen; Startfeld der Linienfigur: ein Zug vor f, nicht auf derselben Linie
      b[f] = figur.toUpperCase(); const von = angriffe(b, f).filter(x => !b[x] && x !== t1 && dahinter(b, x, f) !== t1); b[f] = '';
      if (!von.length) continue;
      const start = von[Math.floor(rnd() * von.length)]; b[start] = figur.toUpperCase();
      if (!b.includes('k') && !koenige(b, rnd)) continue; else if (b.includes('k') && !koenige(b, rnd, false)) continue;
      // bei der Fesselung: ein weißer Bauer oder eine zweite Figur hilft, die gefesselte Figur zu gewinnen
      if (motiv === 'fesselung' && rnd() < 0.6) { const q = frei(b, rnd, x => (x >> 3) > 0 && (x >> 3) < 6); if (q >= 0) b[q] = 'P'; }
      rauschen(b, rnd, Math.floor(rnd() * 3));
      const s = fertig(b), P = pruefeAufgabe(s);
      if (!P || P.m.from !== start || P.m.to !== f || !P.motive.includes(motiv)) continue;
      return { fen: toFEN(s), loesung: C.sqName(P.m.from) + C.sqName(P.m.to), gewinn: P.gewinn, motiv, figur };
    }
    return null;
  }
  // Abzug: weiße Langschrittfigur L hinter eigener Figur M; M zieht weg (mit Schach oder Angriff), L greift dahinter an
  function genAbzug(rnd) {
    for (let t = 0; t < 4000; t++) {
      const b = Array(64).fill('');
      const lf = ['b', 'r', 'q'][Math.floor(rnd() * 3)], RAY = RICHT[lf];
      const L = Math.floor(rnd() * 64), [df, dr] = RAY[Math.floor(rnd() * RAY.length)];
      const a = 1 + Math.floor(rnd() * 2), z = a + 1 + Math.floor(rnd() * 3);
      const fm = (L & 7) + df * a, rm = (L >> 3) + dr * a, fz = (L & 7) + df * z, rz = (L >> 3) + dr * z;
      if ([fm, rm, fz, rz].some(x => x < 0 || x > 7)) continue;
      const M = rm * 8 + fm, Z = rz * 8 + fz;
      const mf = ['n', 'b', 'r', 'p'][Math.floor(rnd() * 4)]; if (mf === 'p' && (rm === 0 || rm >= 6)) continue;
      b[L] = lf.toUpperCase(); b[M] = mf.toUpperCase(); b[Z] = ['q', 'k', 'r'][Math.floor(rnd() * 3)];
      if (!koenige(b, rnd, !b.includes('k'))) continue;
      // ein zweites Ziel für die abziehende Figur
      const q2 = frei(b, rnd); if (q2 < 0) continue; b[q2] = ['r', 'q', 'b', 'n'][Math.floor(rnd() * 4)];
      rauschen(b, rnd, Math.floor(rnd() * 3));
      const s = fertig(b), P = pruefeAufgabe(s);
      if (!P || P.m.from !== M || !P.motive.includes('abzug')) continue;
      return { fen: toFEN(s), loesung: C.sqName(P.m.from) + C.sqName(P.m.to), gewinn: P.gewinn, motiv: 'abzug', figur: mf };
    }
    return null;
  }

  // ---------- Matt in 2 ----------
  const mattZuege = s => legalMoves(s).filter(m => { const n = makeMove(s, m); return inCheck(n) && !legalMoves(n).length; });
  // Alle ersten Züge, nach denen jede Antwort ein Matt in 1 erlaubt (und die selbst kein Matt sind)
  function mattIn2(s) {
    const out = [];
    for (const m of legalMoves(s)) {
      const n = makeMove(s, m), antw = legalMoves(n);
      if (!antw.length) continue; // Matt oder Patt sofort: keine Matt-in-2-Aufgabe
      if (antw.every(r => mattZuege(makeMove(n, r)).length)) out.push(m);
    }
    return out;
  }
  function genMatt2(rnd) {
    const PLAN = [['Q', 'R'], ['R', 'R'], ['Q', 'B'], ['Q', 'N'], ['R', 'B'], ['R', 'N'], ['Q'], ['R', 'B', 'N']];
    for (let t = 0; t < 20000; t++) {
      const b = Array(64).fill('');
      const rand = [...Array(64).keys()].filter(q => (q & 7) === 0 || (q & 7) === 7 || (q >> 3) === 7);
      const bk = rand[Math.floor(rnd() * rand.length)]; b[bk] = 'k';
      // zwei, drei schwarze Steine um den König
      const nb = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < nb; i++) { const q = frei(b, rnd, x => Math.abs((x & 7) - (bk & 7)) <= 2 && Math.abs((x >> 3) - (bk >> 3)) <= 2); if (q < 0) continue; const r = q >> 3; b[q] = r === 0 || r === 7 ? pick(rnd, ['r', 'b', 'n']) : pick(rnd, ['p', 'p', 'p', 'n', 'b']); }
      const plan = PLAN[Math.floor(rnd() * PLAN.length)];
      for (const p of plan) { const q = frei(b, rnd); if (q >= 0) b[q] = p; }
      if (!koenige(b, rnd, false)) continue;
      const s = fertig(b);
      if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) continue;
      if (mattZuege(s).length) continue;
      const L = mattIn2(s); if (L.length !== 1) continue;
      return { fen: toFEN(s), loesung: C.sqName(L[0].from) + C.sqName(L[0].to) + (L[0].promo || ''), motiv: 'matt2' };
    }
    return null;
  }
  const pick = (rnd, a) => a[Math.floor(rnd() * a.length)];

  // ---------- Dauerschach ----------
  // haelt(s, d): Weiß kann d-mal hintereinander ein sicheres Schach geben, egal wie Schwarz antwortet
  // (sicher = die schachgebende Figur kann nicht geschlagen werden). Mit Merkzettel; tief genug gerechnet heißt das Dauerschach.
  const schluessel = s => s.b.join(',') + s.turn;
  function sichereSchachs(s) {
    const out = [];
    for (const m of legalMoves(s)) { const n = makeMove(s, m); if (!inCheck(n)) continue; const rz = legalMoves(n); if (!rz.length || rz.some(r => r.to === m.to)) continue; out.push({ m, n, rz }); }
    return out;
  }
  function haelt(s, d, memo = new Map()) {
    if (d === 0) return true;
    const k = schluessel(s) + d; if (memo.has(k)) return memo.get(k);
    memo.set(k, false);
    const ok = sichereSchachs(s).some(c => c.rz.every(r => haelt(makeMove(c.n, r), d - 1, memo)));
    memo.set(k, ok); return ok;
  }
  // Welche Schachzüge halten das Dauerschach (für die Station im Browser)?
  function dauerschachZuege(s, d = 6) {
    const memo = new Map();
    return sichereSchachs(s).filter(c => c.rz.every(r => haelt(makeMove(c.n, r), d - 1, memo))).map(c => c.m);
  }
  function dauerschach(s0, d = 8) { return haelt(s0, d) ? { tiefe: d } : null; }

  // ---------- Ewiges Schach mit Beweis (Befunde B-01 bis B-04, Dezember 2026) ----------
  // „Acht Schachs in Folge“ beweist kein Dauerschach: Manche Könige entkommen erst beim neunten. Hier zählt nur ein
  // geschlossener Plan: Aus jeder Stellung des Plans gibt Weiß Schach, und JEDE Antwort führt wieder in den Plan
  // (oder auf dem Weg zu einer schon gesehenen Stellung). Matt zählt ebenfalls als Erfolg.
  // ewig() liefert ein Prüfobjekt, das bewiesene Stellungen behält: Spätere Fragen in derselben Aufgabe sind dann schnell.
  function ewig(maxTiefe = 10) {
    const plan = new Set(), stapel = [];
    const k = s => s.b.join(',') + s.turn;
    function schachZuege(s) {
      const out = [];
      for (const m of legalMoves(s)) { const n = makeMove(s, m); if (inCheck(n)) out.push({ m, n, rz: legalMoves(n) }); }
      // erst Schachs, bei denen die schachgebende Figur nicht geschlagen werden kann
      return out.sort((a, b) => (a.rz.some(r => r.to === a.m.to) ? 1 : 0) - (b.rz.some(r => r.to === b.m.to) ? 1 : 0));
    }
    function haeltAb(s, pfad, tiefe) {
      const key = k(s);
      if (pfad.has(key) || plan.has(key)) return true;
      if (tiefe === 0) return false;
      pfad.add(key);
      for (const c of schachZuege(s)) {
        const marke = stapel.length;
        plan.add(key); stapel.push(key);
        if (!c.rz.length || c.rz.every(r => haeltAb(makeMove(c.n, r), pfad, tiefe - 1))) { pfad.delete(key); return true; }
        while (stapel.length > marke) plan.delete(stapel.pop());
      }
      pfad.delete(key); return false;
    }
    const haelt = (s, tiefe = maxTiefe) => haeltAb(s, new Set(), tiefe);
    // Hält dieses Schach (Weiß am Zug in s)? Jede Antwort muss in eine Stellung führen, aus der das ewige Schach hält.
    // Liefert zusätzlich die Antwort, mit der der König entkommt (raus), wenn das Schach nicht hält.
    function pruefeZug(s, m, tiefe = maxTiefe) {
      const n = makeMove(s, m); if (!inCheck(n)) return { haelt: false, raus: null };
      const rz = legalMoves(n); if (!rz.length) return { haelt: true, raus: null };
      const pfad = new Set([k(s)]);
      const raus = rz.find(r => r.to === m.to && !haeltAb(makeMove(n, r), pfad, tiefe - 1)) || rz.find(r => !haeltAb(makeMove(n, r), pfad, tiefe - 1));
      return { haelt: !raus, raus: raus || null };
    }
    const zugHaelt = (s, m, tiefe) => pruefeZug(s, m, tiefe).haelt;
    const gute = (s, tiefe = maxTiefe) => schachZuege(s).filter(c => zugHaelt(s, c.m, tiefe)).map(c => c.m);
    return { haelt, zugHaelt, pruefeZug, gute, plan };
  }
  function genDauerschach(rnd, versuche = 20000) {
    const KOENIG = [62, 63, 55, 54];
    for (let t = 0; t < versuche; t++) {
      const b = Array(64).fill('');
      const k = pick(rnd, KOENIG); b[k] = 'k';
      // zwei, drei eigene Bauern in der Nähe (Schutz, aber auch Gefängnis)
      const um = [45, 46, 47, 52, 53, 54, 55, 61, 62, 63].filter(x => x !== k && !nachbar(x, k) === false && (x >> 3) >= 5 && (x >> 3) <= 6);
      um.sort(() => rnd() - 0.5).slice(0, 2 + Math.floor(rnd() * 2)).forEach(q => { b[q] = 'p'; });
      for (const p of ['q', 'r', pick(rnd, ['r', 'b', 'n'])]) { const q = frei(b, rnd, x => (x >> 3) <= 2 && (x & 7) <= 4); if (q >= 0) b[q] = p; }
      const wq = frei(b, rnd, x => (x >> 3) >= 3 && (x & 7) >= 3); if (wq < 0) continue; b[wq] = 'Q';
      const wk = frei(b, rnd, x => (x >> 3) <= 1 && (x & 7) >= 4); if (wk < 0) continue; b[wk] = 'K';
      for (const q of [wk + 7, wk + 8, wk + 9]) if (q < 64 && !b[q] && rnd() < 0.6 && ((q & 7) - (wk & 7)) ** 2 <= 1) b[q] = 'P';
      const s = fertig(b);
      if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) continue;
      if (material(s) > -8) continue;
      if (!legalMoves(s).some(m => inCheck(makeMove(s, m)))) continue;
      if (mattZuege(s).length) continue;
      if (mattIn2(s).length) continue;
      if (!dauerschach(s, 8)) continue;
      return { fen: toFEN(s), motiv: 'dauerschach' };
    }
    return null;
  }


  const API = { WERT, material, ruhe, suche, gewinn, besterZug, angriffe, ziele, motive, pruefeAufgabe, gewinnNachGabel, genGabelfeld, genGabel, genLinie, genAbzug, mattIn2, mattZuege, genMatt2, dauerschach, dauerschachZuege, genDauerschach, ewig, genLinienfeld, linieWirkt, strengePruefung, motivZiele };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Taktik = API;
})(typeof window !== 'undefined' ? window : globalThis);
