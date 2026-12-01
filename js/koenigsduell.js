// ===== Königsduell: „Die Könige treffen sich nie“ =====
// Nur zwei Könige. Weiß will mit dem König auf die letzte Reihe (zum Schloss), Schwarz stellt sich in den Weg.
// (Ein einzelnes Zielfeld kann ein König für immer bewachen, eine ganze Reihe nicht – daher die Reihe als Ziel.)
// Zwei Könige dürfen nie nebeneinander stehen (auch nicht schräg). Daraus entsteht die Opposition.
// Für jede Zielreihe wird das Spiel vollständig vorausberechnet (64 × 64 Stellungen je Seite am Zug):
// zugW[w][s] = so viele weiße Züge braucht Weiß bei bester Verteidigung noch (Infinity = Schwarz hält ewig).
// Läuft im Browser und in Node.
(function (root) {
  'use strict';
  const near = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  const STEPS = [];
  for (let q = 0; q < 64; q++) {
    STEPS[q] = [];
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
      if (!df && !dr) continue;
      const f = (q & 7) + df, r = (q >> 3) + dr;
      if (f >= 0 && f < 8 && r >= 0 && r < 8) STEPS[q].push(r * 8 + f);
    }
  }
  // Erlaubte Königszüge: nicht neben den anderen König, nicht auf sein Feld
  const movesW = (w, s) => STEPS[w].filter(t => near(t, s) >= 2);
  const movesS = (w, s) => STEPS[s].filter(t => near(t, w) >= 2);

  const cache = new Map();
  // goal: Zielreihe 0–7 (meist 7 = die achte Reihe)
  const isGoal = (q, goal) => (q >> 3) === goal;
  function solve(goal) {
    if (cache.has(goal)) return cache.get(goal);
    const zugW = Array.from({ length: 64 }, () => new Array(64).fill(Infinity));
    const zugS = Array.from({ length: 64 }, () => new Array(64).fill(Infinity));
    for (let changed = true, runde = 0; changed && runde < 80; runde++) {
      changed = false;
      for (let w = 0; w < 64; w++) for (let s = 0; s < 64; s++) {
        if (w === s || near(w, s) < 2 || isGoal(w, goal)) continue;
        // Weiß am Zug: bester Zug (Zielreihe erreichen = 1)
        let best = Infinity;
        for (const t of movesW(w, s)) { const v = isGoal(t, goal) ? 1 : 1 + zugS[t][s]; if (v < best) best = v; }
        if (best < zugW[w][s]) { zugW[w][s] = best; changed = true; }
        // Schwarz am Zug: der Zug, der Weiß am längsten aufhält
        const ms = movesS(w, s);
        let worst = ms.length ? -1 : zugW[w][s]; // ohne Zug (sehr selten): zählt wie Stehenbleiben
        for (const u of ms) { const v = zugW[w][u]; if (v > worst) worst = v; }
        if (worst < zugS[w][s]) { zugS[w][s] = worst; changed = true; }
      }
    }
    const r = { zugW, zugS };
    cache.set(goal, r);
    return r;
  }

  // Aufgabe erzeugen: Weiß am Zug, gewinnt in min–max Zügen, und der schwarze König kostet mindestens extra Züge
  // Abstand zur Zielreihe ohne Gegner
  const plain = (w, goal) => Math.abs((w >> 3) - goal);
  function generate(rnd = Math.random, min = 3, max = 6, extra = 1, goal = 7) {
    for (let t = 0; t < 5000; t++) {
      const w = Math.floor(rnd() * 64), s = Math.floor(rnd() * 64);
      if (isGoal(w, goal) || w === s || near(w, s) < 2) continue;
      const { zugW } = solve(goal), n = zugW[w][s];
      if (n < min || n > max || n - plain(w, goal) < extra) continue;
      return { goal, w, s, opt: n };
    }
    return null;
  }

  // Zug für Schwarz: hält Weiß so lange wie möglich auf; schwach > 0 = mit dieser Wahrscheinlichkeit ein Zufallszug
  function blackMove(goal, w, s, rnd = Math.random, schwach = 0) {
    const ms = movesS(w, s); if (!ms.length) return s;
    if (rnd() < schwach) return ms[Math.floor(rnd() * ms.length)];
    const { zugW } = solve(goal);
    const best = Math.max(...ms.map(u => zugW[w][u]));
    const kand = ms.filter(u => zugW[w][u] === best);
    return kand[Math.floor(rnd() * kand.length)];
  }
  // Für Tipps: ein bester weißer Zug
  function whiteBest(goal, w, s) {
    const { zugS } = solve(goal);
    let best = null, bv = Infinity;
    for (const t of movesW(w, s)) { const v = isGoal(t, goal) ? 0 : zugS[t][s]; if (v < bv) { bv = v; best = t; } }
    return best;
  }

  const API = { solve, generate, blackMove, whiteBest, movesW, movesS, near, isGoal, STEPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.Koenigsduell = API;
})(typeof window !== 'undefined' ? window : globalThis);
