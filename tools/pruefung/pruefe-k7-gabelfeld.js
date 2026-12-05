// Misst die Einstiegsstationen von Kapitel 7 ohne Könige („Zwei auf einmal“, „Wohin mit der Dame?“):
// Wie oft gewinnt der verlangte Gabelzug bei bester Verteidigung tatsächlich Material?
// Der Generator ist wortgleich aus js/taktik-stationen.js (TYPES.gabelfeld, Funktion gen) übernommen,
// nur mit festem Zufallszahlengenerator, damit die Messung wiederholbar ist.
// Aufruf: node tools/pruefung/pruefe-k7-gabelfeld.js [repo] [anzahl]
'use strict';
const repo = process.argv[2] || require('path').join(__dirname, '..', '..');
const N = +(process.argv[3] || 3000);
const K = require('./lade.js')(repo);
const { C, Taktik: T } = K;
const M = require('./material.js')(C);
const NAME = { k: 'K', q: 'D', r: 'T', b: 'L', n: 'S', p: 'B' };

let seed = 20261204; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(rnd() * a.length)];

function gen(st) { // wie im Spiel
  const figur = st.figur || 'n';
  for (let t = 0; t < 2000; t++) {
    const brett = Array(64).fill('');
    const f = Math.floor(rnd() * 64); brett[f] = figur.toUpperCase();
    const att = T.angriffe(brett, f); brett[f] = '';
    if (att.length < 2) continue;
    const [t1, t2] = shuffle(att).slice(0, 2), ziele = shuffle(st.ziele || ['r', 'q', 'b', 'n', 'r']).slice(0, 2);
    if (ziele.some((z, i) => z === 'p' && [0, 7].includes([t1, t2][i] >> 3))) continue;
    brett[t1] = ziele[0]; brett[t2] = ziele[1];
    brett[f] = figur.toUpperCase(); const von = T.angriffe(brett, f).filter(x => !brett[x]); brett[f] = '';
    if (!von.length) continue;
    const start = pick(von); brett[start] = figur.toUpperCase();
    const zuege = T.angriffe(brett, start).filter(x => !brett[x]);
    const gabel = zuege.filter(x => { const n = brett.slice(); n[x] = n[start]; n[start] = ''; const z = T.ziele(n, x); return z.length >= 2 && ![t1, t2].some(y => T.angriffe(n, y).includes(x)); });
    if (!gabel.length || gabel.length > 2) continue;
    if (T.ziele(brett, start).length) continue;
    return { brett, start, gabel, ziele: [t1, t2] };
  }
  return null;
}

function messe(titel, st) {
  let n = 0, kein = 0, verlust = 0, gedeckt = 0; const hist = {}; const beispiele = { kein: [], verlust: [] };
  const proPaar = {};
  for (let i = 0; i < N; i++) {
    const P = gen(st); if (!P) continue; n++;
    const s = { b: P.brett, turn: 'w', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null };
    // bester der (bis zu zwei) als richtig gewerteten Gabelzüge
    let g = -99;
    for (const to of P.gabel) { const m = C.legalMoves(s).find(x => x.from === P.start && x.to === to); if (m) g = Math.max(g, M.gewinn(s, m, 6)); }
    hist[g] = (hist[g] || 0) + 1;
    const paar = P.ziele.map(q => NAME[P.brett[q]]).sort().join('+');
    proPaar[paar] = proPaar[paar] || { n: 0, kein: 0 }; proPaar[paar].n++;
    // decken sich die Ziele schon in der Ausgangsstellung gegenseitig?
    const [a, b] = P.ziele; if (T.angriffe(P.brett, a).includes(b) || T.angriffe(P.brett, b).includes(a)) gedeckt++;
    if (g <= 0) { kein++; proPaar[paar].kein++; if (beispiele.kein.length < 4) beispiele.kein.push(C.toFEN(s).split(' ')[0] + ' → ' + P.gabel.map(C.sqName).join('/')); }
    if (g < 0) { verlust++; if (beispiele.verlust.length < 3) beispiele.verlust.push(C.toFEN(s).split(' ')[0] + ' → ' + P.gabel.map(C.sqName).join('/')); }
  }
  const pct = x => `${x} (${(100 * x / n).toFixed(1)} %)`;
  console.log(`\n## ${titel} – ${n} erzeugte Stellungen (Figur ${NAME[st.figur]}, Ziele ${st.ziele.map(z => NAME[z]).join(',')})`);
  console.log(`- Gabelzug gewinnt bei bester Verteidigung KEIN Material (Gewinn ≤ 0): ${pct(kein)}`);
  console.log(`- davon sogar Verlust (Gewinn < 0): ${pct(verlust)}`);
  console.log(`- Ziele decken sich schon vor dem Gabelzug gegenseitig: ${pct(gedeckt)}`);
  console.log(`- Verteilung des Nettogewinns in Bauerneinheiten: ${Object.keys(hist).map(Number).sort((a, b) => a - b).map(k => `${k}: ${(100 * hist[k] / n).toFixed(1)} %`).join(' | ')}`);
  console.log(`- nach Zielpaar (Anteil ohne Gewinn): ${Object.entries(proPaar).sort().map(([k, v]) => `${k}: ${v.kein}/${v.n}`).join(' | ')}`);
  console.log(`- Beispiele ohne Gewinn: ${beispiele.kein.join(' ; ')}`);
  if (beispiele.verlust.length) console.log(`- Beispiele mit Verlust: ${beispiele.verlust.join(' ; ')}`);
}

// Stationsdefinitionen wie in js/content-k7.js
messe('K7 Station 1 „Zwei auf einmal“ (k7-gabelfeld1)', { figur: 'n', ziele: ['r', 'q', 'b', 'r', 'n'] });
messe('K7 Station 5 „Wohin mit der Dame?“ (k7-gabelfeld2)', { figur: 'q', ziele: ['r', 'b', 'n', 'r', 'n'] });

// Kontrolle an den Lehrer-Screenshots 38–41 und 45–47
console.log('\n## Kontrolle: Screenshots des Lehrers (eigene Materialsuche, 6 Halbzüge + Ruhesuche)');
const zt = (s, m) => (NAME[s.b[m.from].toLowerCase()]) + C.sqName(m.from) + (s.b[m.to] ? 'x' : '-') + C.sqName(m.to);
for (const B of require('./screenshots.json').filter(x => x.typ === 'gabelfeld')) {
  const s = C.parseFEN(B.fen), m = C.legalMoves(s).find(x => C.sqName(x.from) + C.sqName(x.to) === B.loesung[0]);
  const v = M.variante(s, m, 3, 5); let n = s; const txt = []; for (const z of v) { txt.push(zt(n, z)); n = C.makeMove(n, z); }
  console.log(`- Bild ${B.bild}: ${B.fen.split(' ')[0]} · ${txt[0]} → Nettogewinn ${M.gewinn(s, m, 6)}; beste Verteidigung: ${txt.join(' ')}`);
}
