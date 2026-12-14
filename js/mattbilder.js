// ===== Mattbilder: erkennen und erzeugen =====
// Ordnet ein Matt einem Mattbild zu (Grundreihenmatt, Treppenmatt, Kussmatt, ersticktes Matt …)
// und erzeugt Matt-in-1-Aufgaben zu einem bestimmten Mattbild. Läuft im Browser und in Node.
// Braucht chess.js (im Browser global, in Node per require).
(function (root) {
  'use strict';
  // Im Browser sind die Funktionen aus chess.js global; mit const definierte (sqName) hängen aber nicht an window.
  const C = (typeof module !== 'undefined' && module.exports) ? require('./chess.js') : root;
  const { parseFEN, legalMoves, makeMove, inCheck, matePuzzleGenerate, pseudoMoves, toFEN, positionProblems } = C;
  const sqName = i => 'abcdefgh'[i & 7] + ((i >> 3) + 1);

  const MOTIVE = {
    grundreihe: { name: 'Grundreihenmatt', kurz: 'Grundreihe', erklaerung: 'Der König steht hinter seinen eigenen Figuren am Rand gefangen. Ein Turm oder die Dame setzt ihn auf der Randreihe matt.' },
    treppe: { name: 'Treppenmatt', kurz: 'Treppe', erklaerung: 'Eine Figur sperrt die Reihe vor dem König, die andere setzt auf der Randreihe matt – wie zwei Stufen einer Treppe.' },
    kuss: { name: 'Todeskuss', kurz: 'Todeskuss', erklaerung: 'Die Dame steht direkt neben dem König und ist beschützt. Er kann sie nicht schlagen und kommt nicht weg.' },
    erstickt: { name: 'Ersticktes Matt', kurz: 'Erstickt', erklaerung: 'Der König ist von seinen eigenen Figuren eingesperrt. Der Springer springt hinein und setzt matt.' },
    leicht: { name: 'Matt mit Springer oder Läufer', kurz: 'Leichtfigur', erklaerung: 'Auch ein Springer oder Läufer kann matt setzen, wenn der König keinen Platz mehr hat.' },
    andere: { name: 'Matt', kurz: 'Anderes', erklaerung: 'Der König steht im Schach und kann sich nicht retten.' }
  };

  const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
  const isWhite = p => p && p === p.toUpperCase();
  const isBlack = p => p && p === p.toLowerCase();
  function neighbours(q) { const o = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { if (!df && !dr) continue; const f = (q & 7) + df, r = (q >> 3) + dr; if (on(f, r)) o.push(r * 8 + f); } return o; }
  // Greift Weiß das Feld q an (Stellung nach dem Zug)?
  function whiteAttacks(s, q) {
    const b = s.b.slice(); b[q] = b[q] && isWhite(b[q]) ? 'p' : b[q]; // eigene Figur auf q: als schlagbar markieren, damit „beschützt“ erkannt wird
    const t = { ...s, b, turn: 'w', ep: -1 };
    return pseudoMoves(t).some(m => m.to === q);
  }

  // Mattbild zu einem Matt bestimmen. s = Stellung vor dem Zug (Weiß am Zug), m = Zug (Objekt aus legalMoves oder UCI-Text).
  function classify(s, m) {
    if (typeof s === 'string') s = parseFEN(s);
    if (typeof m === 'string') m = legalMoves(s).find(x => sqName(x.from) + sqName(x.to) + (x.promo || '') === m);
    if (!m) return 'andere';
    const n = makeMove(s, m);
    if (!inCheck(n, 'b') || legalMoves(n).length) return null; // kein Matt
    const piece = (m.promo || s.b[m.from]).toLowerCase();
    const kq = n.b.indexOf('k'), kf = kq & 7, kr = kq >> 3, to = m.to, tf = to & 7, tr = to >> 3;
    const nb = neighbours(kq);
    if (piece === 'n' && nb.every(q => isBlack(n.b[q]))) return 'erstickt';
    if (piece === 'q' && Math.max(Math.abs(tf - kf), Math.abs(tr - kr)) === 1 && whiteAttacks(n, to)) return 'kuss';
    if (piece === 'r' || piece === 'q') {
      // Schach entlang der Randlinie, auf der der König steht
      let inner = null;
      if ((kr === 0 || kr === 7) && tr === kr) inner = kr === 7 ? 6 : 1;
      if (inner === null && (kf === 0 || kf === 7) && tf === kf) inner = kf === 7 ? -6 : -1; // negativ: Linie statt Reihe
      if (inner !== null) {
        const front = nb.filter(q => inner >= 0 ? (q >> 3) === inner : (q & 7) === -inner);
        if (front.length && front.every(q => isBlack(n.b[q]))) return 'grundreihe';
        // Treppe: eine zweite weiße Schwerfigur kontrolliert die Linie davor
        const heavy = [];
        n.b.forEach((p, q) => { if (q !== to && (p === 'R' || p === 'Q')) heavy.push(q); });
        if (heavy.some(h => inner >= 0 ? (h >> 3) === inner : (h & 7) === -inner)) return 'treppe';
      }
    }
    if (piece === 'n' || piece === 'b') return 'leicht';
    return 'andere';
  }

  // Erzeugen: passende Grundstellung aus matePuzzleGenerate, dann nach Mattbild filtern.
  // Alle Mattzüge der Aufgabe müssen dasselbe Mattbild zeigen.
  const PLAN = {
    grundreihe: [['R', 3], ['Q', 3], ['R', 2]],
    treppe: [['RR', 0], ['QR', 0], ['RR', 1]],
    kuss: [['Q', 1], ['Q', 2], ['QN', 1]],
    erstickt: [['N', 3], ['N', 4], ['NR', 3]],
    leicht: [['N', 3], ['B', 3], ['NB', 2]]
  };
  // klassisch: wie im Lehrbuch (Fable S5): schwarzer König auf der 8. Reihe, kein schwarzer Bauer auf der 2. Reihe, keine Doppelbauern
  function klassischOk(s) {
    const k = s.b.indexOf('k'); if ((k >> 3) !== 7) return false;
    const linien = new Set();
    for (let q = 0; q < 64; q++) if (s.b[q] === 'p') { if ((q >> 3) === 1 || linien.has(q & 7)) return false; linien.add(q & 7); }
    return true;
  }
  function generate(motiv, rnd = Math.random, tries = 400, opts = {}) {
    const plan = PLAN[motiv]; if (!plan) return null;
    for (let t = 0; t < tries; t++) {
      const [pc, bl] = plan[Math.floor(rnd() * plan.length)];
      const P = matePuzzleGenerate(pc, bl, 1, rnd, true);
      if (!P) continue;
      const s = parseFEN(P.fen);
      if (opts.klassisch && !klassischOk(s)) continue;
      if (P.mates.every(u => classify(s, u) === motiv)) return { fen: P.fen, loesung: P.mates[0], matts: P.mates, motiv };
    }
    return null;
  }

  // =====================================================================================================
  // Didaktik-Pilot (Dezember 2026): Voraussetzungen erkennen und Lehrbuch-Stellungen erzeugen
  // =====================================================================================================
  const uciOf = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const mattZuege = s => legalMoves(s).filter(m => { const n = makeMove(s, m); return inCheck(n, 'b') && !legalMoves(n).length; });
  const schachZuege = s => legalMoves(s).filter(m => inCheck(makeMove(s, m), 'b'));

  // Weiße Steine, die das Feld q angreifen (auf q steht dabei gedanklich ein schwarzer Stein, damit auch Bauern zählen)
  function angreiferAuf(b, q) {
    const t = { b: b.slice(), turn: 'w', castle: '', ep: -1, half: 0, full: 1 };
    t.b[q] = 'n';
    return [...new Set(pseudoMoves(t).filter(m => m.to === q).map(m => m.from))];
  }
  // Welche Motive muss ein Kind kennen, um dieses Matt zu sehen, obwohl sie erst später gelehrt werden?
  //   abzug        – die gezogene Figur gibt selbst kein Schach, sie öffnet einer anderen die Linie
  //   doppelschach – zwei Figuren geben gleichzeitig Schach
  //   fesselung    – ein schwarzer Stein könnte schlagen oder dazwischenziehen, darf aber nicht (er ist gefesselt)
  //   umwandlung   – der Mattzug ist eine Bauernumwandlung;  enpassant – der Mattzug schlägt im Vorbeigehen
  // Eine leere Liste heißt: Das Matt ist mit dem Wissen aus Kapitel 5 (Schach, Fluchtfelder, Mattbilder) lösbar.
  function voraussetzungen(s, m) {
    if (typeof s === 'string') s = parseFEN(s);
    if (typeof m === 'string') m = legalMoves(s).find(x => uciOf(x) === m);
    if (!m) return [];
    const n = makeMove(s, m), kq = n.b.indexOf('k'), out = [];
    const geber = angreiferAuf(n.b, kq);
    if (geber.length >= 2) out.push('doppelschach'); else if (geber.length === 1 && geber[0] !== m.to) out.push('abzug');
    if (geber.length === 1) {
      const g = geber[0];
      for (const x of pseudoMoves(n)) {
        if (x.from === kq) continue;
        const nn = makeMove(n, x), neu = angreiferAuf(nn.b, nn.b.indexOf('k'));
        if (neu.length && (x.to === g || !neu.includes(g))) { out.push('fesselung'); break; }
      }
    }
    if (m.promo) out.push('umwandlung');
    if (m.ep) out.push('enpassant');
    return out;
  }
  // Kennzahlen einer Matt-in-1-Aufgabe für Auswahl und Prüfung: Figurenzahl, Zahl der möglichen Schachgebote
  // (so viele Kandidaten muss das Kind prüfen), Mattbild und Voraussetzungen der Lösung.
  function kennzahlen(fen, loesung) {
    const s = parseFEN(fen);
    return { figuren: s.b.filter(Boolean).length, schachs: schachZuege(s).length, motiv: classify(s, loesung), voraus: voraussetzungen(s, loesung) };
  }

  // Vorrat für die Kapitelprüfung: nur Aufgaben, die mit dem Stoff von Kapitel 5 lösbar sind – keine Voraussetzungen
  // (Abzug, Fesselung, Doppelschach, Umwandlung), kein Matt mit Springer oder Läufer (das ist Bonus), höchstens sechs
  // mögliche Schachgebote. gesperrt = Bretter, die schon im Pflichtweg vorkommen.
  function pruefungsVorrat(aufgaben, gesperrt = new Set()) {
    const k = aufgaben.filter(a => !gesperrt.has(a.fen.split(' ')[0])).map(a => ({ a, z: kennzahlen(a.fen, a.loesung) }))
      .filter(x => !x.z.voraus.length && x.z.schachs <= 6 && !['leicht', 'erstickt'].includes(x.z.motiv));
    return { leicht: k.filter(x => x.z.figuren <= 8).map(x => x.a), mittel: k.filter(x => x.z.figuren > 8 && x.z.figuren <= 16).map(x => x.a) };
  }

  // ---------- Lehrbuch-Stellungen ----------
  // Statt zufälliger Randstellungen (König irgendwo am Rand, Bauern irgendwo davor) natürliche Stellungen in drei Stufen:
  //   Stufe 1 = so einfach und typisch wie möglich (das ist auch die Vorführung), Stufe 2 = etwas Kulisse, Stufe 3 = Varianten.
  // Jede Stellung wird geprüft: genau ein Mattzug, das richtige Mattbild, keine Voraussetzungen, Weiß steht nicht im Schach.
  const F = (f, r) => r * 8 + f; // Feld aus Linie (0 = a) und Reihe (0 = 1. Reihe)
  const wahl = (rnd, a) => a[Math.floor(rnd() * a.length)];
  const setze = (b, liste) => { for (const [f, r, p] of liste) b[F(f, r)] = p; };
  const spiegelLR = b => { const o = Array(64).fill(''); b.forEach((p, q) => { o[(q & 56) | (7 - (q & 7))] = p; }); return o; };
  const WEISSE_STELLUNG = [ // weißer König mit Bauern davor, wie nach der kurzen Rochade
    [[6, 0, 'K'], [5, 1, 'P'], [6, 1, 'P'], [7, 1, 'P']],
    [[6, 0, 'K'], [5, 1, 'P'], [6, 2, 'P'], [7, 1, 'P']],
    [[6, 1, 'K'], [5, 1, 'P'], [6, 2, 'P'], [7, 1, 'P']],
    [[7, 1, 'K'], [5, 1, 'P'], [6, 1, 'P'], [7, 2, 'P']]
  ];
  function freiesFeld(b, rnd, pred) { for (let i = 0; i < 80; i++) { const q = Math.floor(rnd() * 64); if (!b[q] && pred(q & 7, q >> 3, q)) return q; } return -1; }
  function pruefeLehrbuch(b, motiv, stufe, test) {
    const s = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
    if (positionProblems(s).length || inCheck(s, 'w')) return null;
    const ms = mattZuege(s);
    if (ms.length !== 1) return null;
    const m = ms[0];
    if (classify(s, m) !== motiv || voraussetzungen(s, m).length) return null;
    if (test && !test(s, m)) return null;
    return { fen: toFEN(s), loesung: uciOf(m), matts: [uciOf(m)], motiv, stufe, lehrbuch: true };
  }
  const BAU = {
    // Grundreihenmatt: schwarzer König hinter seinen Rochadebauern, Turm (später auch Dame) kommt auf die 8. Reihe
    grundreihe(stufe, rnd) {
      const b = Array(64).fill(''), ecke = stufe >= 3 && rnd() < 0.35;
      setze(b, ecke ? [[7, 7, 'k'], [6, 6, 'p'], [7, 6, 'p']] : [[6, 7, 'k'], [5, 6, 'p'], [6, 6, 'p'], [7, 6, 'p']]);
      if (ecke && rnd() < 0.6) b[F(5, 6)] = 'p';
      setze(b, stufe === 1 ? WEISSE_STELLUNG[0] : wahl(rnd, WEISSE_STELLUNG));
      const figur = stufe === 1 ? 'R' : rnd() < 0.6 ? 'R' : 'Q';
      const q = stufe === 1 ? F(Math.floor(rnd() * 5), 0) : freiesFeld(b, rnd, (f, r) => f <= 4 && r <= (stufe === 2 ? 3 : 5));
      if (q < 0 || b[q]) return null; b[q] = figur;
      if (stufe >= 2) { // etwas Kulisse am Damenflügel und eine schwarze Figur, die nicht helfen kann
        for (const f of [0, 1, 2]) { if (rnd() < 0.45 && !b[F(f, 6)]) b[F(f, 6)] = 'p'; if (rnd() < 0.45 && !b[F(f, 1)]) b[F(f, 1)] = 'P'; }
        const x = freiesFeld(b, rnd, (f, r) => f <= 4 && r >= 2 && r <= 5); if (x >= 0) b[x] = wahl(rnd, ['r', 'n', 'b']);
      }
      return { b, test: (s, m) => (m.to >> 3) === 7 };
    },
    // Treppenmatt: ein Turm sperrt die 7. Reihe, der andere setzt auf der 8. Reihe matt. Erst zwei Türme, die Dame kommt in Stufe 3.
    treppe(stufe, rnd) {
      const b = Array(64).fill(''), kf = 2 + Math.floor(rnd() * 4);
      b[F(kf, 7)] = 'k';
      const weit = [0, 1, 2, 3, 4, 5, 6, 7].filter(f => Math.abs(f - kf) >= 2);
      const fa = wahl(rnd, weit), fb = wahl(rnd, weit.filter(f => f !== fa));
      const dame = stufe >= 3 ? wahl(rnd, ['a', 'b', '']) : '';
      b[F(fa, 6)] = dame === 'a' ? 'Q' : 'R';
      b[F(fb, Math.floor(rnd() * 6))] = dame === 'b' ? 'Q' : 'R';
      const k = freiesFeld(b, rnd, (f, r) => r <= 1 && f !== fb); if (k < 0) return null; b[k] = 'K';
      if (stufe >= 2) { const x = freiesFeld(b, rnd, (f, r) => r >= 3 && r <= 5 && f !== fb); if (x >= 0) b[x] = 'p'; const y = freiesFeld(b, rnd, (f, r) => r >= 1 && r <= 2 && f !== fb); if (y >= 0 && rnd() < 0.6) b[y] = 'P'; }
      return { b, test: (s, m) => (m.to >> 3) === 7 && (stufe >= 3 || s.b[m.from] === 'R') };
    },
    // Kussmatt (Todeskuss): Stufe 1 = der Klassiker, König – Dame – König in einer Linie; Stufe 2 = die Dame wird von
    // einer anderen Figur beschützt (typische Angriffe auf die Rochadestellung); Stufe 3 = beides gemischt, auch seitlich.
    kuss(stufe, rnd) {
      const b = Array(64).fill('');
      // Lehrkraft 14.12. (Todeskuss „zu schwer“): einfache Varianten 'schraeg' (der König beschützt schräg) und 'laeufer'
      // (wenige Figuren, der Läufer beschützt die Dame von weit weg auf der langen Diagonale)
      const art = stufe === 1 ? 'linie' : stufe === 'schraeg' ? 'schraeg' : stufe === 'laeufer' ? 'laeufer' : stufe === 2 ? 'figur' : wahl(rnd, ['linie', 'schraeg', 'figur', 'figur']);
      if (art === 'laeufer') {
        const burg = rnd() < 0.5; // König in der Ecke (h8) oder in der Burg (g8 mit Bauern f7 und h7)
        setze(b, burg ? [[6, 7, 'k'], [5, 6, 'p'], [7, 6, 'p']] : [[7, 7, 'k']]);
        if (!burg && rnd() < 0.5) b[F(7, 6)] = 'p';
        b[wahl(rnd, [F(0, 0), F(1, 1), F(2, 2), F(3, 3)])] = 'B';
        const k = freiesFeld(b, rnd, (f, r) => r <= 1 && f <= 3); if (k < 0) return null; b[k] = 'K';
        const q = freiesFeld(b, rnd, (f, r) => r >= 2 && r <= 5 && (f === 6 || Math.abs(r - 6) === Math.abs(f - 6))); // von hier erreicht sie g7
        if (q < 0) return null; b[q] = 'Q';
        return { b, test: (s, m) => m.to === F(6, 6) };
      }
      if (art !== 'figur') {
        const kf = 1 + Math.floor(rnd() * 6), wf = art === 'linie' ? kf : kf + (rnd() < 0.5 ? 1 : -1);
        b[F(kf, 7)] = 'k'; b[F(wf, 5)] = 'K';
        for (let f = 0; f < 8; f++) if (Math.abs(f - kf) >= 2 && rnd() < 0.4) b[F(f, 6)] = 'p'; // Bauern weit weg vom König
        const q = freiesFeld(b, rnd, (f, r) => r <= 6 && Math.max(Math.abs(f - kf), 7 - r) >= 2); if (q < 0) return null; b[q] = 'Q';
        return { b, test: (s, m) => m.to === F(kf, 6) };
      }
      const plan = wahl(rnd, ['laeufer-g7', 'bauer-g7', 'springer-h7', 'laeufer-h7', 'turm-g7']);
      setze(b, [[6, 7, 'k'], [5, 6, 'p']]); setze(b, wahl(rnd, WEISSE_STELLUNG));
      if (rnd() < 0.7) b[F(5, 7)] = 'r';
      if (plan.endsWith('g7')) { b[F(7, 6)] = 'p'; if (rnd() < 0.5) b[F(6, 5)] = 'p'; } else { b[F(6, 6)] = 'p'; if (rnd() < 0.7) b[F(7, 6)] = 'p'; }
      if (plan === 'laeufer-g7') b[wahl(rnd, [F(1, 1), F(2, 2), F(0, 0)])] = 'B';
      if (plan === 'bauer-g7') b[wahl(rnd, [F(5, 5), F(7, 5)])] = 'P';
      if (plan === 'turm-g7') { const r = 1 + Math.floor(rnd() * 3); if (b[F(6, r)]) return null; b[F(6, r)] = 'R'; }
      if (plan === 'springer-h7') b[wahl(rnd, [F(6, 4), F(5, 5)])] = 'N';
      if (plan === 'laeufer-h7') b[wahl(rnd, [F(3, 2), F(2, 1), F(1, 0)])] = 'B';
      const q = freiesFeld(b, rnd, (f, r) => r >= 1 && r <= 5); if (q < 0) return null; b[q] = 'Q';
      if (stufe >= 3) { const x = freiesFeld(b, rnd, (f, r) => f <= 3 && r >= 5); if (x >= 0) b[x] = wahl(rnd, ['r', 'n', 'b', 'p']); }
      const ziel = plan.endsWith('g7') ? F(6, 6) : F(7, 6);
      return { b, test: (s, m) => m.to === ziel };
    },
    // Ersticktes Matt: König in der Ecke hinter eigenen Figuren (Turm g8, Bauern g7 und h7), der Springer kommt nach f7
    erstickt(stufe, rnd) {
      const b = Array(64).fill('');
      setze(b, [[7, 7, 'k'], [6, 7, stufe >= 3 ? wahl(rnd, ['r', 'r', 'b', 'n']) : 'r'], [6, 6, 'p'], [7, 6, 'p']]);
      setze(b, wahl(rnd, WEISSE_STELLUNG));
      const start = stufe === 1 ? wahl(rnd, [F(7, 5), F(3, 5), F(6, 4)]) : wahl(rnd, [F(7, 5), F(3, 5), F(6, 4), F(4, 4), F(3, 7)]);
      if (b[start]) return null; b[start] = 'N';
      if (stufe >= 2) { const x = freiesFeld(b, rnd, (f, r) => f <= 4 && r >= 5); if (x >= 0) b[x] = wahl(rnd, ['q', 'r', 'b', 'p']); for (const f of [0, 1]) if (rnd() < 0.5) b[F(f, 6)] = 'p'; }
      return { b, test: (s, m) => m.to === F(5, 6) };
    }
  };
  // Lehrbuch-Aufgabe zu einem Mattbild. Ab Stufe 2 wird zufällig links/rechts gespiegelt (Königs- oder Damenflügel).
  function lehrbuch(motiv, stufe = 1, rnd = Math.random, tries = 600) {
    const bau = BAU[motiv]; if (!bau) return null;
    for (let t = 0; t < tries; t++) {
      const B = bau(stufe, rnd); if (!B) continue;
      const P = pruefeLehrbuch(B.b, motiv, stufe, B.test); if (!P) continue;
      if (stufe >= 2 && rnd() < 0.5) { const Q = pruefeLehrbuch(spiegelLR(B.b), motiv, stufe); if (Q) return Q; }
      return P;
    }
    return null;
  }

  // ---------- Fluchtfelder (Einstieg in Kapitel 5) ----------
  // Stufe 1: nur ein Turm (oder die Dame) gibt aus der Ferne Schach – der König muss weg.
  // Stufe 2: eine zweite weiße Figur nimmt ihm weitere Felder.  Stufe 3: eigene Bauern stehen ihm im Weg.
  // Immer gilt: genau ein Schachgeber; Schwarz kann nur mit dem König ziehen (nichts schlagen, nichts dazwischenstellen);
  // alle Fluchtfelder sind leere Felder; mindestens ein leeres Nachbarfeld ist angegriffen.
  function flucht(stufe = 1, rnd = Math.random, tries = 800) {
    for (let t = 0; t < tries; t++) {
      const b = Array(64).fill('');
      const kf = Math.floor(rnd() * 8), kr = stufe === 3 ? 7 : Math.floor(rnd() * 8), kq = F(kf, kr);
      b[kq] = 'k';
      if (stufe === 3) { const vor = [kf - 1, kf, kf + 1].filter(f => f >= 0 && f < 8).filter(() => rnd() < 0.6); if (!vor.length) continue; for (const f of vor) b[F(f, 6)] = 'p'; }
      const linie = [];
      for (let i = 0; i < 8; i++) { if (Math.abs(i - kf) >= 3) linie.push(F(i, kr)); if (stufe !== 3 && Math.abs(i - kr) >= 3) linie.push(F(kf, i)); }
      const g = wahl(rnd, linie); if (g == null || b[g]) continue;
      b[g] = rnd() < 0.75 ? 'R' : 'Q';
      if (stufe >= 2 && (stufe === 2 || rnd() < 0.5)) { const x = freiesFeld(b, rnd, (f, r) => Math.max(Math.abs(f - kf), Math.abs(r - kr)) >= 2); if (x < 0) continue; b[x] = wahl(rnd, ['R', 'B', 'N', 'R']); }
      const wk = freiesFeld(b, rnd, (f, r) => Math.max(Math.abs(f - kf), Math.abs(r - kr)) >= 3); if (wk < 0) continue; b[wk] = 'K';
      const s = parseFEN(toFEN({ b, turn: 'b', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s).length || !inCheck(s, 'b') || angreiferAuf(s.b, kq).length !== 1) continue;
      const ms = legalMoves(s);
      if (!ms.length || ms.some(m => m.from !== kq || s.b[m.to])) continue;
      const fl = ms.map(m => m.to);
      const nachbarn = neighbours(kq), leer = nachbarn.filter(q => !s.b[q]);
      if (fl.length > 5 || leer.length === fl.length) continue;
      if (stufe === 1 && fl.length < 2) continue;
      if (stufe === 2) { // die zweite Figur muss wirklich etwas wegnehmen
        const ohne = b.slice(); let z = -1; ohne.forEach((p, q) => { if (q !== g && q !== wk && p && isWhite(p)) z = q; }); ohne[z] = '';
        const s2 = parseFEN(toFEN({ b: ohne, turn: 'b', castle: '', ep: -1, half: 0, full: 1 }));
        if (legalMoves(s2).length <= fl.length) continue;
      }
      return { fen: toFEN(s), kq, fl, stufe };
    }
    return null;
  }

  const API = { MOTIVE, classify, generate, voraussetzungen, kennzahlen, pruefungsVorrat, lehrbuch, flucht };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Mattbilder = API;
})(typeof window !== 'undefined' ? window : globalThis);
