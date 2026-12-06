// ===== Endspiel-Tabelle: König und Dame bzw. König und Turm gegen König =====
// Rechnet für jede Stellung aus, ob Weiß gewinnt und in wie vielen Halbzügen bei bestem Spiel matt ist
// (Rückwärtsanalyse über alle 2 × 262 144 Stellungen, einmal pro Figur, etwa eine Viertelsekunde).
// Damit beurteilt der Damen- und Turmmatt-Lehrgang jeden Zug sicher: Ein Zug, der den Gewinn behält, ist nie falsch,
// auch wenn er nicht der kürzeste ist. Falsch sind nur Patt und eine Figur, die der König schlagen kann.
// Läuft im Browser (window.Endspiel) und in Node (module.exports). Braucht keine anderen Dateien.
(function (root) {
  'use strict';
  const N = 64 * 64 * 64;
  const idx = (wk, wp, bk) => (wk * 64 + wp) * 64 + bk;
  const F = q => q & 7, R = q => q >> 3;
  const dist = (a, b) => Math.max(Math.abs(F(a) - F(b)), Math.abs(R(a) - R(b)));
  const NB = [];
  for (let q = 0; q < 64; q++) {
    NB[q] = [];
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
      if (!df && !dr) continue;
      const f = F(q) + df, r = R(q) + dr;
      if (f >= 0 && f < 8 && r >= 0 && r < 8) NB[q].push(r * 8 + f);
    }
  }
  const DIRS = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], Q: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] };

  // Greift die Figur auf „von“ das Feld „ziel“ an? Blockieren kann nur das Feld „block“ (der weiße König).
  function greift(fig, von, ziel, block) {
    if (von === ziel) return false;
    const df = F(ziel) - F(von), dr = R(ziel) - R(von);
    const gerade = df === 0 || dr === 0, schraeg = Math.abs(df) === Math.abs(dr);
    if (!(gerade || (fig === 'Q' && schraeg))) return false;
    const sf = Math.sign(df), sr = Math.sign(dr);
    let f = F(von) + sf, r = R(von) + sr;
    while (f !== F(ziel) || r !== R(ziel)) { if (r * 8 + f === block) return false; f += sf; r += sr; }
    return true;
  }
  // Felder, auf die die Figur ziehen kann (Hindernisse: beide Könige)
  function figurZiele(fig, wp, wk, bk) {
    const out = [];
    for (const [df, dr] of DIRS[fig]) {
      let f = F(wp) + df, r = R(wp) + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        const t = r * 8 + f; if (t === wk || t === bk) break;
        out.push(t); f += df; r += dr;
      }
    }
    return out;
  }
  const gueltig = (wk, wp, bk) => wk !== wp && wk !== bk && wp !== bk && dist(wk, bk) > 1;
  const schach = (fig, wk, wp, bk) => greift(fig, wp, bk, wk);
  // Züge des schwarzen Königs: { ziel, schlaegt } (schlägt = nimmt die ungeschützte Figur)
  function schwarzZuege(fig, wk, wp, bk) {
    const out = [];
    for (const t of NB[bk]) {
      if (dist(t, wk) <= 1) continue;
      if (t === wp) { out.push({ ziel: t, schlaegt: true }); continue; } // geschützt wäre sie nur vom König, und neben dem steht er nicht
      if (greift(fig, wp, t, wk)) continue;
      out.push({ ziel: t, schlaegt: false });
    }
    return out;
  }

  const TAB = {};
  function tabelle(fig) {
    if (TAB[fig]) return TAB[fig];
    const W = new Int8Array(N).fill(-1), B = new Int8Array(N).fill(-1), rest = new Uint8Array(N);
    let queue = new Int32Array(2 * N), qh = 0, qt = 0; // Einträge: idx*2 + (1 = Schwarz am Zug)
    for (let wk = 0; wk < 64; wk++) for (let wp = 0; wp < 64; wp++) for (let bk = 0; bk < 64; bk++) {
      if (!gueltig(wk, wp, bk)) continue;
      const i = idx(wk, wp, bk), zs = schwarzZuege(fig, wk, wp, bk);
      if (zs.some(z => z.schlaegt)) { B[i] = -2; continue; } // Schwarz schlägt die Figur: remis
      if (!zs.length) { if (schach(fig, wk, wp, bk)) { B[i] = 0; queue[qt++] = i * 2 + 1; } else B[i] = -2; continue; }
      rest[i] = zs.length;
    }
    while (qh < qt) {
      const e = queue[qh++], i = e >> 1, schwarz = e & 1;
      const bk = i & 63, wp = (i >> 6) & 63, wk = i >> 12;
      if (schwarz) { // Schwarz am Zug verliert in B[i] Halbzügen: Weiß kam mit seinem letzten Zug hierher
        const d = B[i] + 1;
        const vor = [];
        for (const f of NB[wk]) if (f !== wp && f !== bk && dist(f, bk) > 1) vor.push(idx(f, wp, bk));
        for (const f of figurZiele(fig, wp, wk, bk)) vor.push(idx(wk, f, bk)); // Figurenzüge sind umkehrbar
        for (const j of vor) {
          const pk = j & 63, pp = (j >> 6) & 63, pw = j >> 12;
          if (schach(fig, pw, pp, pk)) continue; // Weiß am Zug, aber Schwarz im Schach: unmöglich
          if (W[j] === -1) { W[j] = d; queue[qt++] = j * 2; }
        }
      } else { // Weiß am Zug gewinnt in W[i]: Schwarz kam mit seinem letzten Zug hierher
        const d = W[i] + 1;
        for (const f of NB[bk]) {
          if (f === wk || f === wp || dist(f, wk) <= 1) continue;
          const j = idx(wk, wp, f);
          if (B[j] !== -1) continue;
          if (--rest[j] === 0) { B[j] = d; queue[qt++] = j * 2 + 1; }
        }
      }
    }
    queue = null;
    return (TAB[fig] = { W, B });
  }

  // ---------- Schnittstelle für Stellungen im Format von chess.js ({ b, turn }) ----------
  function teile(s) {
    let wk = -1, bk = -1, wp = -1, fig = null;
    for (let q = 0; q < 64; q++) {
      const p = s.b[q]; if (!p) continue;
      if (p === 'K') wk = q; else if (p === 'k') bk = q;
      else if (p === 'Q' || p === 'R') { if (wp >= 0) return null; wp = q; fig = p; }
      else return null;
    }
    return wk >= 0 && bk >= 0 && wp >= 0 ? { wk, wp, bk, fig } : null;
  }
  // Wert einer Stellung: { art: 'matt' | 'patt' | 'remis' | 'sieg' | 'unbekannt', halbzuege }
  // halbzuege = Halbzüge bis Matt bei bestem Spiel beider Seiten (nur bei 'sieg' und 'matt')
  function wert(s) {
    const T = teile(s); if (!T) return { art: 'unbekannt' };
    const { wk, wp, bk, fig } = T, t = tabelle(fig), i = idx(wk, wp, bk);
    if (s.turn === 'w') return t.W[i] >= 0 ? { art: 'sieg', halbzuege: t.W[i] } : { art: 'remis' };
    if (t.B[i] === 0) return { art: 'matt', halbzuege: 0 };
    if (t.B[i] > 0) return { art: 'sieg', halbzuege: t.B[i] };
    const zs = schwarzZuege(fig, wk, wp, bk);
    if (!zs.length) return { art: 'patt' };
    return { art: 'remis', schlaegt: zs.some(z => z.schlaegt) };
  }
  // Züge in Koordinaten (from, to) für beide Seiten, ohne chess.js
  function zuege(s) {
    const T = teile(s); if (!T) return [];
    const { wk, wp, bk, fig } = T;
    if (s.turn === 'b') return schwarzZuege(fig, wk, wp, bk).map(z => ({ from: bk, to: z.ziel, schlaegt: z.schlaegt }));
    const out = [];
    for (const t of NB[wk]) if (t !== wp && dist(t, bk) > 1) out.push({ from: wk, to: t });
    for (const t of figurZiele(fig, wp, wk, bk)) out.push({ from: wp, to: t });
    return out;
  }
  function ziehe(s, m) {
    const b = s.b.slice(); b[m.to] = b[m.from]; b[m.from] = '';
    return { ...s, b, turn: s.turn === 'w' ? 'b' : 'w', prev: null };
  }
  // Wie gut ist ein weißer Zug? { art, halbzuege } der Stellung danach (Schwarz am Zug)
  const nachZug = (s, m) => wert(ziehe(s, m));
  // Alle weißen Züge mit Bewertung, beste zuerst
  function weisseZuege(s) {
    return zuege(s).map(m => ({ ...m, w: nachZug(s, m) }))
      .sort((a, b) => rang(a.w) - rang(b.w));
  }
  const rang = w => w.art === 'matt' ? -1 : w.art === 'sieg' ? w.halbzuege : 1000;
  // Bester Zug für Schwarz: möglichst langer Widerstand; bei Gleichstand entscheidet „gleich“ (z. B. großer Kasten) und der Zufall
  function schwarzZug(s, gleich = () => 0, rnd = Math.random) {
    const ms = zuege(s); if (!ms.length) return null;
    const fang = ms.find(m => m.schlaegt); if (fang) return fang;
    let best = -Infinity, kand = [];
    for (const m of ms) {
      const n = ziehe(s, m), w = wert(n);
      const v = (w.art === 'sieg' ? w.halbzuege : 999) * 1000 + gleich(n, m);
      if (v > best) { best = v; kand = [m]; } else if (v === best) kand.push(m);
    }
    return kand[Math.floor(rnd() * kand.length)];
  }

  const API = { tabelle, wert, zuege, ziehe, nachZug, weisseZuege, schwarzZug, teile, greift, dist, NB };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Endspiel = API;
})(typeof window !== 'undefined' ? window : globalThis);
