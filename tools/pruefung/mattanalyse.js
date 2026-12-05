// Fachliche Einordnung einer Matt-in-1-Aufgabe: Was muss ein Kind wissen/sehen, um sie zu lösen?
// Benutzt ausschließlich die Schachlogik des Spiels (js/chess.js), keine fremde Engine.
'use strict';

module.exports = function (C) {
  const { parseFEN, legalMoves, makeMove, inCheck, pseudoMoves, attacked, sqName, sqIdx, toFEN } = C;
  const isW = p => p && p === p.toUpperCase();
  const other = c => (c === 'w' ? 'b' : 'w');
  const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };

  const istMatt = s => inCheck(s) && legalMoves(s).length === 0;
  const istPatt = s => !inCheck(s) && legalMoves(s).length === 0;
  const mattZuege = s => legalMoves(s).filter(m => istMatt(makeMove(s, m)));

  // Welche Figuren von Farbe c greifen Feld q an? (Liste der Felder)
  function angreifer(b, q, c) {
    const out = [];
    const s = { b, turn: c, castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null };
    // pseudoMoves liefert Schlagzüge nur auf besetzte Felder; daher setzen wir probeweise eine Figur der Gegenseite hin
    const b2 = b.slice(); const alt = b2[q];
    b2[q] = c === 'w' ? 'n' : 'N';
    for (const m of pseudoMoves({ ...s, b: b2 })) if (m.to === q && b2[m.from] && (isW(b2[m.from]) ? 'w' : 'b') === c) {
      // Bauern: nur Schlagzüge zählen (Vorwärtszug ist kein Angriff) – auf besetztes Feld ist jeder Bauernzug ein Schlagzug
      out.push(m.from);
    }
    b2[q] = alt;
    return [...new Set(out)];
  }

  function analysiere(fen, loesungUci) {
    const s = parseFEN(fen);
    const R = { fen, ok: true, hinweise: [] };
    R.amZug = s.turn;
    const kid = s.turn, gegner = other(kid);
    R.figuren = s.b.filter(Boolean).length;
    R.weiss = s.b.filter(p => p && isW(p)).length;
    R.schwarz = R.figuren - R.weiss;
    const ms = legalMoves(s);
    R.zuege = ms.length;
    R.schachs = ms.filter(m => inCheck(makeMove(s, m))).length;
    const matts = mattZuege(s);
    R.matts = matts.map(uci);
    R.pattzuege = ms.filter(m => istPatt(makeMove(s, m))).map(uci);
    const L = loesungUci ? ms.find(m => uci(m) === loesungUci || uci(m).slice(0, 4) === loesungUci.slice(0, 4) && (!loesungUci[4] || m.promo === loesungUci[4])) : matts[0];
    if (!L) { R.ok = false; R.hinweise.push('Lösungszug nicht legal'); return R; }
    const n = makeMove(s, L);
    R.loesung = uci(L);
    R.loesungIstMatt = istMatt(n);
    if (!R.loesungIstMatt) { R.ok = false; R.hinweise.push('Lösung setzt nicht matt'); return R; }
    const kq = n.b.indexOf(gegner === 'w' ? 'K' : 'k');
    R.koenig = sqName(kq);
    const f = kq & 7, r = kq >> 3;
    R.koenigRand = f === 0 || f === 7 || r === 0 || r === 7;
    R.koenigEcke = (f === 0 || f === 7) && (r === 0 || r === 7);
    R.koenigGrundreihe = gegner === 'b' ? r === 7 : r === 0;
    R.mattfigur = NAME[(L.promo || s.b[L.from]).toLowerCase()];
    R.schlagzug = !!s.b[L.to] || !!L.ep;
    R.umwandlung = L.promo || '';
    R.ep = !!L.ep; R.rochade = !!L.castle;
    // Schachgeber in der Mattstellung
    const geber = angreifer(n.b, kq, kid);
    R.schachgeber = geber.map(q => NAME[n.b[q].toLowerCase()] + sqName(q));
    R.doppelschach = geber.length >= 2;
    R.abzug = geber.some(q => q !== L.to);            // eine andere Figur als die gezogene gibt Schach
    R.reinerAbzug = !geber.includes(L.to);             // die gezogene Figur gibt selbst kein Schach
    // Fesselung nötig? Ein schwarzer Stein könnte (pseudo-legal) den Schachgeber schlagen oder dazwischenziehen,
    // darf es aber nicht, weil er sonst den König einem ANDEREN weißen Stein öffnet.
    R.fesselung = false; R.fesselDetails = [];
    if (geber.length === 1) {
      const g = geber[0];
      for (const m of pseudoMoves(n)) {
        if (m.from === kq) continue;
        const nn = makeMove(n, m);
        const kq2 = nn.b.indexOf(gegner === 'w' ? 'K' : 'k');
        const neu = angreifer(nn.b, kq2, kid);
        if (!neu.length) continue;                     // wäre legal – kann nicht sein, sonst kein Matt
        if (!neu.includes(g) || m.to === g) {          // ursprüngliches Schach wäre aufgehoben, aber ein anderer greift an
          R.fesselung = true;
          R.fesselDetails.push(`${NAME[n.b[m.from].toLowerCase()]}${sqName(m.from)}→${sqName(m.to)} (gefesselt durch ${neu.filter(x => x !== g).map(x => NAME[nn.b[x].toLowerCase()] + sqName(x)).join(',')})`);
        }
      }
    }
    // Fluchtfelder: Nachbarfelder des Königs
    const nachbarn = [];
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { if (!df && !dr) continue; const x = f + df, y = r + dr; if (x >= 0 && x < 8 && y >= 0 && y < 8) nachbarn.push(y * 8 + x); }
    R.nachbarfelder = nachbarn.length;
    R.eigeneBlocker = nachbarn.filter(q => n.b[q] && (isW(n.b[q]) ? 'w' : 'b') === gegner).length;
    // Wesentliche Helfer: weiße Steine (außer der Mattfigur), ohne die es kein Matt mehr wäre
    const helfer = [];
    for (let q = 0; q < 64; q++) {
      const p = n.b[q];
      if (!p || (isW(p) ? 'w' : 'b') !== kid || q === L.to) continue;
      const b2 = n.b.slice(); b2[q] = '';
      const t = { ...n, b: b2 };
      let matt;
      try { matt = attacked(b2, kq, kid) && legalMoves(t).length === 0; } catch (e) { matt = null; }
      if (matt === false) helfer.push(NAME[p.toLowerCase()] + sqName(q));
    }
    R.helfer = helfer;
    R.helferOhneKoenig = helfer.filter(h => h[0] !== 'K').length;
    R.koenigHilft = helfer.some(h => h[0] === 'K');
    // Kann der Schachgeber geschlagen werden, wäre er nicht gedeckt? (Deckung der Mattfigur nötig = "Kussmatt-Idee")
    R.mattfigurAmKoenig = Math.max(Math.abs((L.to & 7) - f), Math.abs((L.to >> 3) - r)) === 1;
    // Unbeteiligte Steine ("Kulisse"): alle Steine, die weder Helfer, Mattfigur, König noch Blocker sind
    R.kulisse = R.figuren - 2 /*Könige*/ - 1 /*Mattfigur*/ - R.helferOhneKoenig - R.eigeneBlocker;
    // Voraussetzungen als Etiketten
    const v = [];
    if (R.reinerAbzug) v.push('Abzugsschach'); else if (R.abzug) v.push('Doppelschach');
    if (R.fesselung) v.push('Fesselung');
    if (R.umwandlung) v.push('Umwandlung' + (R.umwandlung !== 'q' ? '(Unter-)' : ''));
    if (R.ep) v.push('en passant');
    if (R.rochade) v.push('Rochade');
    R.voraussetzungen = v;
    return R;
  }

  return { analysiere, mattZuege, istMatt, istPatt, uci, angreifer, NAME };
};
