// Damen- und Turmmatt in drei Phasen (Paket A1): Endspiel-Tabelle, Vorführungen, Startstellungen, Beurteilung, Tipps.
// Unabhängige Gegenrechnung: chess.js (Zugregeln, Matt, Patt) gegen endspiel.js (Rückwärtsanalyse).
const C = require('../js/chess.js'), T = require('../js/endspiel.js'), M = require('../js/mattlehrgang.js');
let ok = 0, fehl = 0; const t = (c, s) => { if (c) { ok++; console.log('OK   ', s); } else { fehl++; console.log('FEHL ', s); } };
let seed = 20261206; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const name = M.name;

// 1. Endspiel-Tabelle
for (const [fig, plies] of [['Q', 19], ['R', 31]]) {
  const tab = T.tabelle(fig); let max = 0; for (const v of tab.W) if (v > max) max = v;
  t(max === plies, `Tabelle ${fig === 'Q' ? 'Dame' : 'Turm'}: längstes Matt in ${(max + 1) / 2} Zügen (bekannt: ${(plies + 1) / 2})`);
}
let zugFehler = 0, artFehler = 0, n = 0;
for (let i = 0; i < 4000; i++) {
  const fig = rnd() < 0.5 ? 'Q' : 'R', b = Array(64).fill(''), q = [...Array(64).keys()].sort(() => rnd() - 0.5);
  b[q[0]] = 'K'; b[q[1]] = fig; b[q[2]] = 'k';
  for (const turn of ['w', 'b']) {
    const s = { b, turn, castle: '', ep: -1, half: 0, full: 1, prev: null }; if (C.positionProblems(s).length) continue; n++;
    const L = C.legalMoves(s).map(m => m.from * 64 + m.to).sort((x, y) => x - y).join(), E = T.zuege(s).map(m => m.from * 64 + m.to).sort((x, y) => x - y).join();
    if (L !== E) zugFehler++;
    if (!C.legalMoves(s).length && T.wert(s).art !== (C.inCheck(s) ? 'matt' : 'patt')) artFehler++;
  }
}
t(zugFehler === 0 && artFehler === 0, `Tabelle und chess.js stimmen in ${n} Zufallsstellungen überein (Züge ${zugFehler}, Matt/Patt ${artFehler} Abweichungen)`);
// Bester Zug laut Tabelle führt wirklich zum Matt (Weiß spielt Tabellenzug, Schwarz spielt chess.js-Zufallszug)
let mattOk = 0;
for (let i = 0; i < 60; i++) {
  let s = M.start(i % 2 ? 'R' : 'Q', 0, rnd), z = 0;
  while (z < 40 && C.legalMoves(s).length) { const best = T.weisseZuege(s)[0]; s = C.makeMove(s, C.legalMoves(s).find(m => m.from === best.from && m.to === best.to)); if (!C.legalMoves(s).length) break; const ms = C.legalMoves(s); s = C.makeMove(s, ms[Math.floor(rnd() * ms.length)]); z++; }
  if (!C.legalMoves(s).length && C.inCheck(s)) mattOk++;
}
t(mattOk === 60, `Tabellenzüge setzen gegen beliebige Verteidigung matt: ${mattOk}/60`);

// 2. Vorführungen
for (const k of Object.keys(M.VORFUEHRUNG)) {
  const r = M.vorfuehrungPruefen(k), ende = r.enden[r.enden.length - 1];
  const texte = M.VORFUEHRUNG[k].szenen.flatMap(sz => [sz.start, sz.ende, ...sz.schritte.map(x => x.t || '')]);
  const lang = texte.filter(x => x.split(' ').length > 30);
  t(!r.fehler.length && !lang.length, `Vorführung ${k}: ${r.fehler.length ? r.fehler.join('; ') : 'alle Züge regelgerecht, Gewinn bleibt'}${lang.length ? ', zu lange Texte: ' + lang.length : ''}`);
  if (k === 'Q3' || k === 'R3') t(r.enden.every(s => !C.legalMoves(s).length && C.inCheck(s)), `Vorführung ${k} endet mit Matt`);
  if (k === 'Q1' || k === 'R2') t(M.amRand(ende.b), `Vorführung ${k} endet mit dem König am Rand`);
  if (k === 'R1') t(M.kasten(ende.b).size <= 12, 'Vorführung R1 endet mit kleinem Kasten');
}
{ // Bild 27 der Lehrkraft: Dame e2, König h1 – Df2 wäre Patt; Bild 31: Wartezug Tc7, dann Tc1 matt
  const s = C.parseFEN('8/8/8/8/8/8/4Q3/1K5k w - - 0 1');
  const f2 = C.legalMoves(s).find(m => name(m.from) + name(m.to) === 'e2f2');
  t(M.beurteile('Q3', s, f2).art === 'patt', 'Bild 27: Df2 wird als Patt erkannt');
  const w = C.parseFEN('8/8/8/8/8/1KR5/8/1k6 w - - 0 1');
  const c7 = C.legalMoves(w).find(m => name(m.from) + name(m.to) === 'c3c7'), c1 = C.legalMoves(w).find(m => name(m.from) + name(m.to) === 'c3c1');
  t(!['umweg', 'patt', 'haengt'].includes(M.beurteile('R3', w, c7).art), 'Bild 31: Wartezug Tc7 gilt als guter Zug (' + M.beurteile('R3', w, c7).art + ')');
  t(M.beurteile('R3', w, c1).art === 'haengt', 'Bild 31: Tc1 sofort verliert den Turm');
}

// 3. Startstellungen, 4. Beurteilung, 5. Tipps
const PH = ['Q1', 'Q2', 'Q3', 'Q', 'R1', 'R2', 'R3', 'R'];
for (const ph of PH) {
  let gueltig = 0, starts = [];
  for (let i = 0; i < 40; i++) { const s = M.start(ph, i, rnd); starts.push(s); if (!C.positionProblems(s).length && T.wert(s).art === 'sieg' && !C.inCheck({ ...s, turn: 'b' })) gueltig++; }
  const verschieden = new Set(starts.map(s => s.b.join())).size;
  t(gueltig === 40 && verschieden >= 30, `Startstellungen ${ph}: ${gueltig}/40 regelgerecht und gewonnen, ${verschieden} verschiedene`);
  // jeder weiße Zug: Patt und hängende Figur richtig erkannt, ein gewinnender Zug ist nie ein Fehler
  let falsch = 0, gepr = 0;
  for (const s0 of starts.slice(0, 15)) for (const m of C.legalMoves(s0)) {
    const r = M.beurteile(ph, s0, m), n1 = C.makeMove(s0, m), ms = C.legalMoves(n1); gepr++;
    const patt = !ms.length && !C.inCheck(n1), matt = !ms.length && C.inCheck(n1);
    const haengt = !matt && ms.some(x => n1.b[x.to] === 'Q' || n1.b[x.to] === 'R');
    const soll = matt ? 'matt' : patt ? 'patt' : haengt ? 'haengt' : null;
    if (soll ? r.art !== soll && !(soll === 'matt') : ['patt', 'haengt'].includes(r.art)) falsch++;
    if (soll === 'matt' && r.art !== 'matt') falsch++;
  }
  t(falsch === 0, `Beurteilung ${ph}: ${gepr} Züge, Matt/Patt/hängende Figur ${falsch ? falsch + ' falsch' : 'immer richtig'}, gewinnende Züge nie als Fehler`);
  // den Tipps folgen: Ziel erreicht, kein Tipp ist ein Umweg oder Fehler
  let erreicht = 0, tippUmweg = 0, laengste = 0;
  for (const s0 of starts.slice(0, 25)) {
    let s = s0, z = 0, fertig = false; const gesehen = new Set();
    while (z < 60) {
      const h = M.tipp(ph, s, gesehen), r = M.beurteile(ph, s, h); z++;
      if (['umweg', 'patt', 'haengt'].includes(r.art)) tippUmweg++;
      s = r.n; gesehen.add(M.brettKey(s));
      if (r.art === 'matt' || r.art === 'ziel') { fertig = true; break; }
      s = T.ziehe(s, M.antwort(s, rnd));
    }
    if (fertig) { erreicht++; laengste = Math.max(laengste, z); }
  }
  t(erreicht === 25 && tippUmweg === 0, `Tipps ${ph}: ${erreicht}/25 Ziel erreicht (höchstens ${laengste} Züge), ${tippUmweg} Tipps als Umweg oder Fehler`);
}
// 6. Methode der Lehrkraft gilt, auch wenn sie nicht der kürzeste Weg ist
{
  let springerOk = 0, springerAlle = 0;
  for (let i = 0; i < 40; i++) { const s = M.start('Q1', i, rnd); for (const q of M.springerFelder(s)) { const m = C.legalMoves(s).find(x => x.to === q && s.b[x.from] === 'Q'); if (M.kasten(C.makeMove(s, m).b).size > M.kasten(s.b).size) continue; const r = M.beurteile('Q1', s, m); springerAlle++; if (r.art === 'gut' || r.art === 'ziel') springerOk++; } }
  t(springerAlle > 0 && springerOk === springerAlle, `Springerabstand gilt immer als guter Zug, wenn er den Kasten nicht vergrößert: ${springerOk}/${springerAlle}`);
}
console.log(`\n${ok} OK, ${fehl} FEHL`); process.exit(fehl ? 1 : 0);
