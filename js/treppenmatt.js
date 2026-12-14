// ===== Treppenmatt: zwei Türme gegen den König (Lehrkraft 12.12.2026) =====
// Methode (wie bei Fritz & Fertig, mit eigenen Namen): Der Riegel-Turm sperrt die Reihe hinter dem König, der Schubs-Turm
// gibt auf der Reihe des Königs Schach und schubst ihn eine Stufe weiter zum Rand. Danach tauschen die Türme die Rollen.
// Kommt der König einem Turm zu nahe, geht der Turm auf seiner Reihe ans andere Ende (er bleibt Riegel oder Schubs).
// Der weiße König schaut zu. Gerechnet wird immer „nach oben“; die anderen drei Richtungen werden gespiegelt.
// Läuft im Browser (window.Treppenmatt) und in Node.
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const C = node ? require('./chess.js') : root;
  const Ek = node ? require('./einkasten.js') : root.Einkasten;
  const { legalMoves, makeMove, inCheck, attacked, toFEN } = C;
  const F = q => q & 7, R = q => q >> 3, sq = (f, r) => r * 8 + f;
  const dist = (a, b) => Math.max(Math.abs(F(a) - F(b)), Math.abs(R(a) - R(b)));
  const isWhite = p => p && p === p.toUpperCase();
  const stellung = b => ({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null });
  const kasten = b => Ek.kasten(b);
  const matt = n => inCheck(n, 'b') && !legalMoves(n).length;
  const patt = n => !inCheck(n, 'b') && !legalMoves(n).length;
  const tuerme = b => b.reduce((a, p, q) => (p === 'R' ? a.concat(q) : a), []);
  // Richtungen: d = 0 oben (zu Reihe 8), 1 unten, 2 rechts (zur h-Linie), 3 links. achse(q) = Abstand vom „unteren“ Ende
  const ACHSE = [q => R(q), q => 7 - R(q), q => F(q), q => 7 - F(q)];
  const QUER = [q => F(q), q => F(q), q => R(q), q => R(q)];
  const AUS = [(a, x) => sq(x, a), (a, x) => sq(x, 7 - a), (a, x) => sq(a, x), (a, x) => sq(7 - a, x)];
  // Welche Linie ist für Richtung d eine „Reihe“? Felder mit gleicher Achse
  const reihe = (d, a) => Array.from({ length: 8 }, (_, x) => AUS[d](a, x));
  // Hängt ein weißer Turm? (Schwarz könnte ihn schlagen)
  function haengt(n) { return legalMoves(n).find(m => n.b[m.to] && isWhite(n.b[m.to])) || null; }
  function schuetzt(b, q) { const bb = b.slice(); bb[q] = 'p'; return attacked(bb, q, 'w'); }

  // Riegel für Richtung d: ein Turm auf der Reihe direkt hinter dem König, der die ganze Reihe sperrt (kein weißer König dazwischen)
  function riegel(b, d) {
    const bk = b.indexOf('k'), a = ACHSE[d](bk);
    if (a === 0) return -1;
    const kq = QUER[d](bk), zw = (t, x) => { const lo = Math.min(QUER[d](t), x), hi = Math.max(QUER[d](t), x); for (let y = lo + 1; y < hi; y++) if (b[AUS[d](a - 1, y)] === 'K') return true; return b[AUS[d](a - 1, x)] === 'K'; };
    // Der Turm muss die Felder vor dem König (gerade und schräg) wirklich sperren: kein weißer König dazwischen
    return tuerme(b).find(t => ACHSE[d](t) === a - 1 && [kq - 1, kq, kq + 1].filter(x => x >= 0 && x < 8 && x !== QUER[d](t)).every(x => !zw(t, x))) ?? -1;
  }
  // Richtung wählen: zuerst eine, in der schon ein Riegel steht (König näher am Rand bevorzugt), sonst zum nächsten Rand
  function richtung(b) {
    const bk = b.indexOf('k');
    const mitRiegel = [0, 1, 2, 3].filter(d => riegel(b, d) >= 0).sort((x, y) => (7 - ACHSE[x](bk)) - (7 - ACHSE[y](bk)));
    if (mitRiegel.length) return mitRiegel[0];
    return [0, 1, 2, 3].sort((x, y) => (7 - ACHSE[x](bk)) - (7 - ACHSE[y](bk)) || x - y)[0];
  }
  const zugVon = (s, von, nach) => legalMoves(s).find(m => m.from === von && m.to === nach) || null;
  // Ein sicherer Turmzug: danach hängt kein Turm und es ist kein Patt
  function sicher(s, m) { if (!m) return false; const n = makeMove(s, m); return !patt(n) && !haengt(n); }

  // Miras Zug nach der Methode. Ergebnis { m, rolle: 'matt'|'retten'|'schubs'|'riegel'|'abstand', d }
  function tipp(s) {
    const b = s.b, bk = b.indexOf('k'), T = tuerme(b);
    const ms = legalMoves(s);
    const mz = ms.find(m => matt(makeMove(s, m)));
    if (mz) return { m: mz, rolle: 'matt', d: richtung(b) };
    const d = richtung(b), A = ACHSE[d], Q = QUER[d], a = A(bk), kq = Q(bk);
    // 1. Turm in Gefahr: auf seiner Reihe ans andere Ende
    for (const t of T) {
      if (dist(t, bk) > 1 || schuetzt(b, t)) continue;
      // Lehrkraft 14.12.: ans andere Ende, aber ohne dem Partner-Turm den Weg zu versperren (nicht auf seine Linie)
      const partner = T.find(x => x !== t), sperrt = q => partner != null && Q(q) === Q(partner);
      const ziele = reihe(d, A(t)).filter(q => q !== t).sort((x, y) => sperrt(x) - sperrt(y) || Math.abs(Q(y) - kq) - Math.abs(Q(x) - kq));
      for (const z of ziele) { const m = zugVon(s, t, z); if (sicher(s, m)) return { m, rolle: 'retten', d }; }
    }
    const rg = riegel(b, d);
    if (rg >= 0) {
      // 2. Schubs: der andere Turm gibt auf der Reihe des Königs Schach, weit weg vom König
      const st = T.find(t => t !== rg);
      if (st == null) return null;
      const schach = (n0, m) => !!m && inCheck(makeMove(n0, m), 'b');
      const schubsZuege = n0 => legalMoves(n0).filter(m => n0.b[m.from] === 'R' && m.from !== riegel(n0.b, d) && A(m.to) === a && sicher(n0, m) && schach(n0, m)) // sicher: Schwarz kann den Turm nicht schlagen (weit weg oder beschützt)
        .sort((x, y) => Math.abs(Q(y.to) - kq) - Math.abs(Q(x.to) - kq));
      const direkt = schubsZuege(s).filter(m => m.from === st);
      if (direkt.length) return { m: direkt[0], rolle: 'schubs', d };
      // 3. sonst erst auf Abstand gehen: ein sicherer Zug, nach dem der Schubs-Turm im nächsten Zug Schach geben kann
      //    (zuerst auf der eigenen Reihe zur weiten Seite, sonst irgendwohin, z. B. wenn der eigene König im Weg steht)
      const vor = legalMoves(s).filter(m => m.from === st && A(m.to) !== a && A(m.to) !== a - 1 && sicher(s, m))
        .filter(m => { const n = { ...makeMove(s, m), turn: 'w' }; return schubsZuege(n).some(x => x.from === m.to); })
        .sort((x, y) => (A(y.to) === A(st)) - (A(x.to) === A(st)) || Math.abs(Q(y.to) - kq) - Math.abs(Q(x.to) - kq));
      if (vor.length) return { m: vor[0], rolle: 'abstand', d };
    }
    // 4. Riegel aufbauen: ein Turm auf die Reihe hinter dem König, weit weg vom König
    if (a > 0) {
      const kand = [];
      for (const t of T) for (const z of reihe(d, a - 1)) {
        if (Math.abs(Q(z) - kq) < 2) continue;
        const m = zugVon(s, t, z); if (!sicher(s, m)) continue;
        kand.push({ m, w: (F(t) === F(z) || R(t) === R(z) ? 0 : 5) - Math.abs(Q(z) - kq) });
      }
      kand.sort((x, y) => x.w - y.w);
      if (kand.length) return { m: kand[0].m, rolle: 'riegel', d };
    }
    // Notnagel: irgendein sicherer Zug, der den Kasten klein hält
    let best = null, bv = Infinity;
    for (const m of ms) { if (!sicher(s, m)) continue; const v = kasten(makeMove(s, m).b).size; if (v < bv) { bv = v; best = m; } }
    return best ? { m: best, rolle: 'riegel', d } : null;
  }

  // Schwarz verteidigt zäh (größter Kasten, weg vom Rand, schlägt einen ungeschützten Turm sofort)
  const antwort = (s, rnd = Math.random) => Ek.blackMove(s, rnd);

  // Beurteilung eines Kinderzugs
  // art: 'matt' | 'gut' | 'umweg' | 'haengt' | 'patt' | 'rueckschritt'
  function beurteile(s, m) {
    const n = makeMove(s, m);
    if (matt(n)) return { art: 'matt', n, gut: true };
    if (patt(n)) return { art: 'patt', n, gut: false };
    const h = haengt(n); if (h) return { art: 'haengt', n, gut: false, pfeil: [h.from, h.to] };
    // Fortschritt: Wie viele Reihen bleiben dem König hinter dem Riegel noch? (ohne Riegel: 8)
    const reihenFrei = bb => { let best = 8; for (let d = 0; d < 4; d++) { const rg = riegel(bb, d); if (rg >= 0) best = Math.min(best, 7 - ACHSE[d](rg)); } return best; };
    const bk = s.b.indexOf('k');
    const warInGefahr = tuerme(s.b).some(t => dist(t, bk) <= 1 && !schuetzt(s.b, t));
    const t = tipp(s), gleich = t && t.m.from === m.from && t.m.to === m.to;
    if (gleich) return { art: 'gut', n, gut: true, rolle: t.rolle };
    const rv = reihenFrei(s.b), rn = reihenFrei(n.b), schach = inCheck(n, 'b');
    if (schach) return { art: 'gut', n, gut: true, rolle: 'schubs' };
    if (warInGefahr && !tuerme(n.b).some(q => dist(q, bk) <= 1 && !schuetzt(n.b, q))) return { art: 'gut', n, gut: true, rolle: 'retten' };
    if (rn > rv) return { art: 'rueckschritt', n, gut: false };
    if (rn < rv) return { art: 'gut', n, gut: true, rolle: 'riegel' };
    return { art: 'umweg', n, gut: true };
  }

  // Spielt die Methode gegen die schwarze Verteidigung durch; Ergebnis: Anzahl weißer Züge bis Matt oder null
  function durchspielen(s, rnd = Math.random, max = 40) {
    for (let z = 1; z <= max; z++) {
      const t = tipp(s); if (!t) return null;
      const n = makeMove(s, t.m);
      if (matt(n)) return z;
      if (patt(n) || haengt(n)) return null;
      const a = antwort(n, rnd); if (!a) return null;
      s = makeMove(n, a);
    }
    return null;
  }

  // Startstellungen. art: 'voll' (König in der Mitte, von Anfang an), 'stufe' (Riegel steht schon, König nahe am Rand),
  // 'gefahr' (der schwarze König steht neben einem ungeschützten Turm: erst retten!)
  function start(art = 'voll', rnd = Math.random) {
    const r = n => Math.floor(rnd() * n);
    for (let v = 0; v < 20000; v++) {
      const b = Array(64).fill('');
      let bk, t1, t2, wk;
      if (art === 'voll') {
        bk = sq(2 + r(4), 2 + r(4)); b[bk] = 'k';
        const frei = () => { let q; do q = r(64); while (b[q]); return q; };
        t1 = frei(); b[t1] = 'R'; t2 = frei(); b[t2] = 'R'; wk = frei(); b[wk] = 'K';
        if (dist(wk, bk) < 3 || dist(t1, bk) < 2 || dist(t2, bk) < 2) continue;
        if (Math.min(F(wk), 7 - F(wk), R(wk), 7 - R(wk)) > 1) continue; // der weiße König steht am Rand und schaut zu
      } else {
        // Richtung „oben“, dann zufällig gespiegelt
        const d = r(4), a = art === 'gefahr' ? 4 + r(2) : 4 + r(2);
        const kq = 1 + r(6); bk = AUS[d](a, kq); b[bk] = 'k';
        const qr = art === 'gefahr' ? (kq + (rnd() < 0.5 ? 1 : -1)) : (kq < 4 ? 5 + r(3) : r(3));
        if (qr < 0 || qr > 7) continue;
        t1 = AUS[d](a - 1, qr); b[t1] = 'R';
        if (art === 'gefahr') { // zweiter Turm weit weg auf einer tieferen Reihe
          const q2 = kq < 4 ? 7 : 0; t2 = AUS[d](Math.max(0, a - 3), q2);
        } else { const q2 = r(8); t2 = AUS[d](r(a - 1), q2); }
        if (b[t2]) continue; b[t2] = 'R';
        const frei = () => { let q; do q = r(64); while (b[q]); return q; };
        wk = frei(); b[wk] = 'K';
        if (ACHSE[d](wk) >= a - 1 || dist(wk, bk) < 3) continue;
        if (art === 'gefahr' && (dist(t1, bk) !== 1 || schuetzt(b, t1))) continue;
      }
      const s = stellung(b);
      if (inCheck(s, 'b') || inCheck(s, 'w')) continue;
      const nb = { ...s, turn: 'b' }; if (!legalMoves(nb).length) continue;
      if (art !== 'gefahr' && haengt(nb)) continue;
      if (art === 'gefahr' && tipp(s).rolle !== 'retten') continue;
      // Lehrkraft 14.12.: Bei „stufe“ führt Schema F sofort zum Ziel. Der erste Zug ist ein Schubs, und zwar gerade auf der
      // eigenen Linie, ohne dass der schwarze König den Turm danach erreichen kann.
      if (art === 'stufe') {
        const t0 = tipp(s); if (!t0 || t0.rolle !== 'schubs') continue;
        const dd = richtung(b), Qd = QUER[dd];
        if (Qd(t0.m.from) !== Qd(t0.m.to) || dist(t0.m.to, bk) < 2) continue;
      }
      // die Methode muss gegen die Verteidigung sicher zum Matt führen (zweimal mit anderem Zufall)
      const z1 = durchspielen(s, rnd), z2 = durchspielen(s, rnd);
      if (!z1 || !z2) continue;
      if (art === 'voll' && Math.max(z1, z2) < 6) continue;
      return { fen: toFEN(s), s, zuege: Math.max(z1, z2) };
    }
    return null;
  }

  // Die Reihe, die der Riegel-Turm sperrt (für die Markierung „Treppenstufe“) und die Rollen der Türme
  function rollen(b) {
    const d = richtung(b), rg = riegel(b, d), bk = b.indexOf('k');
    const out = {}; if (rg >= 0) { out[rg] = 'Riegel'; const st = tuerme(b).find(t => t !== rg); if (st != null) out[st] = 'Schubs'; }
    return { d, riegel: rg, stufe: rg >= 0 ? reihe(d, ACHSE[d](bk) - 1) : [], namen: out };
  }

  const API = { tipp, beurteile, durchspielen, start, antwort, rollen, riegel, richtung, kasten, haengt, matt, patt };
  if (node) module.exports = API; else root.Treppenmatt = API;
})(typeof window !== 'undefined' ? window : globalThis);
