// Misst die Einstiegsstationen von Kapitel 8 ohne Könige („Der Spieß“ k8-spiessfeld, „Die Fesselung“ k8-fesselfeld):
// Stimmt die Aussage der Station bei bester Verteidigung?
//   Spieß:     „X muss weg, dann schlägst du Y dahinter.“  → gewinnt der Spießzug wirklich Material?
//   Fesselung: „X darf nicht weg, sonst ist Y dahinter verloren.“ → verliert Schwarz nach JEDEM Wegzug von X Material?
// Der Generator ist wortgleich aus js/taktik-stationen.js (TYPES.linienfeld) übernommen, nur mit festem Zufall.
// Aufruf: node tools/pruefung/pruefe-k8-linienfeld.js [repo] [anzahl]
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const N = +(process.argv[3] || 3000);
const K = require('./lade.js')(repo);
const { C, Taktik: T } = K;
const M = require('./material.js')(C);
const NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };
const WERTE = { k: 100, q: 9, r: 5, b: 3, n: 3, p: 1 };
const isW = p => p && p === p.toUpperCase();

let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

function station(motiv, figuren) {
  const paare = motiv === 'spiess' ? [['q', 'r'], ['q', 'b'], ['r', 'n'], ['q', 'n'], ['r', 'b']] : [['n', 'q'], ['b', 'q'], ['n', 'r'], ['b', 'r'], ['r', 'q']];
  function passt(brett, f) {
    for (const t of T.ziele(brett, f)) {
      const df = Math.sign((t & 7) - (f & 7)), dr = Math.sign((t >> 3) - (f >> 3));
      let x = (t & 7) + df, y = (t >> 3) + dr, h = -1;
      while (x >= 0 && x < 8 && y >= 0 && y < 8) { if (brett[y * 8 + x]) { h = y * 8 + x; break; } x += df; y += dr; }
      if (h < 0 || isW(brett[h])) continue;
      const v1 = WERTE[brett[t]], v2 = WERTE[brett[h]];
      if (motiv === 'spiess' ? v1 > v2 : v1 < v2) return [t, h];
    }
    return null;
  }
  const sicher = (brett, f) => !brett.some((p, q) => p && !isW(p) && T.angriffe(brett, q).includes(f));
  function gen() {
    for (let t = 0; t < 4000; t++) {
      const figur = pick(figuren || ['r', 'b']);
      const brett = Array(64).fill(''), [p1, p2] = pick(paare);
      const t1 = Math.floor(rnd() * 64), RAY = figur === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1]];
      const [df, dr] = pick(RAY), a = 1 + Math.floor(rnd() * 2), f2 = (t1 & 7) + df * a, r2 = (t1 >> 3) + dr * a;
      if (f2 < 0 || f2 > 7 || r2 < 0 || r2 > 7) continue;
      brett[t1] = p1; brett[r2 * 8 + f2] = p2;
      const start = Math.floor(rnd() * 64); if (brett[start]) continue;
      brett[start] = figur.toUpperCase();
      if (passt(brett, start) || T.ziele(brett, start).length) continue;
      const ziele = T.angriffe(brett, start).filter(x => !brett[x] && (() => { const n = brett.slice(); n[x] = n[start]; n[start] = ''; return passt(n, x) && sicher(n, x); })());
      if (!ziele.length || ziele.length > 2) continue;
      return { brett, start, ziele, figur, passt };
    }
    return null;
  }
  return gen;
}
const zustand = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null });
const pct = (x, n) => `${x} von ${n} (${(100 * x / n).toFixed(1)} %)`;

function messeSpiess() {
  const gen = station('spiess'); let n = 0, kein = 0; const paar = {}, fig = {}, bsp = [];
  for (let i = 0; i < N; i++) {
    const P = gen(); if (!P) continue; n++;
    const s = zustand(P.brett, 'w');
    let g = -99;
    for (const to of P.ziele) { const m = C.legalMoves(s).find(x => x.from === P.start && x.to === to); if (m) g = Math.max(g, M.gewinn(s, m, 6)); }
    const nb = P.brett.slice(); nb[P.ziele[0]] = nb[P.start]; nb[P.start] = ''; const [t, h] = P.passt(nb, P.ziele[0]);
    const key = `${NAME[P.figur]} gegen ${NAME[nb[t]]} vor ${NAME[nb[h]]}`;
    paar[key] = paar[key] || { n: 0, kein: 0 }; paar[key].n++;
    if (g <= 0) { kein++; paar[key].kein++; if (bsp.length < 4) bsp.push(C.toFEN(s).split(' ')[0] + ' → ' + P.ziele.map(C.sqName).join('/')); }
  }
  console.log(`\n## K8 Station 1 „Der Spieß“ (k8-spiessfeld) – ${n} erzeugte Stellungen`);
  console.log(`- Der Spießzug gewinnt bei bester Verteidigung KEIN Material: ${pct(kein, n)}`);
  console.log(`- nach Bauart (ohne Gewinn / alle): ${Object.entries(paar).sort().map(([k, v]) => `${k}: ${v.kein}/${v.n}`).join(' | ')}`);
  console.log(`- Beispiele ohne Gewinn: ${bsp.join(' ; ')}`);
}

function messeFessel() {
  const gen = station('fesselung'); let n = 0, falsch = 0, gewinn = 0; const paar = {}, bsp = [];
  for (let i = 0; i < N; i++) {
    const P = gen(); if (!P) continue; n++;
    const to = P.ziele[0], nb = P.brett.slice(); nb[to] = nb[P.start]; nb[P.start] = '';
    const [t, h] = P.passt(nb, to);
    const s = zustand(nb, 'b');
    // Jeder Wegzug der vorderen Figur (aus der Linie) muss Schwarz Material kosten, sonst stimmt „darf nicht weg“ nicht.
    const weg = C.legalMoves(s).filter(m => m.from === t);
    const grundlinie = -M.suche(zustand(nb, 'w'), 5); // was Schwarz ohnehin verliert, wenn Weiß sofort am Zug wäre (zum Vergleich nicht nötig)
    let haelt = true, bspZug = null;
    for (const m of weg) {
      const nach = C.makeMove(s, m);
      const v = M.suche(nach, 5) - M.material(nach); // Gewinn für Weiß nach dem Wegzug
      const schlag = s.b[m.to] ? WERTE[s.b[m.to].toLowerCase()] : 0; // der Wegzug schlägt selbst etwas
      if (v - schlag <= 0) { haelt = false; bspZug = C.sqName(m.from) + C.sqName(m.to); break; }
    }
    const key = `${NAME[P.figur]} fesselt ${NAME[nb[t]]} vor ${NAME[nb[h]]}`;
    paar[key] = paar[key] || { n: 0, falsch: 0 }; paar[key].n++;
    if (!haelt) { falsch++; paar[key].falsch++; if (bsp.length < 4) bsp.push(C.toFEN(s).split(' ')[0] + ' (Wegzug ' + bspZug + ' kostet nichts)'); }
    // Gewinnt die Fesselung von sich aus etwas (Weiß am Zug nach einem beliebigen ruhigen schwarzen Zug)?
    const m0 = C.legalMoves(zustand(P.brett, 'w')).find(x => x.from === P.start && x.to === to);
    if (M.gewinn(zustand(P.brett, 'w'), m0, 6) > 0) gewinn++;
  }
  console.log(`\n## K8 Station 3 „Die Fesselung“ (k8-fesselfeld) – ${n} erzeugte Stellungen`);
  console.log(`- „Die vordere Figur darf nicht weg“ stimmt NICHT (mindestens ein Wegzug kostet Schwarz nichts): ${pct(falsch, n)}`);
  console.log(`- Die Fesselung gewinnt bei bester Verteidigung Material: ${pct(gewinn, n)} (wird von der Station nicht behauptet)`);
  console.log(`- nach Bauart (Aussage falsch / alle): ${Object.entries(paar).sort().map(([k, v]) => `${k}: ${v.falsch}/${v.n}`).join(' | ')}`);
  console.log(`- Beispiele: ${bsp.join(' ; ')}`);
}

console.log(`# Messung der Linienfeld-Stationen von Kapitel 8 (eigene Materialsuche, ${N} Stellungen je Station, fester Zufall)`);
messeSpiess();
messeFessel();
