// Kapitel 9, „Rette dich mit Dauerschach“: Prüft den Vorrat unabhängig vom Erzeuger (Befunde B-01 bis B-04, Dezember 2026).
// Der Erzeuger sucht einen Plan; dieser Test sucht nichts, er prüft nur den hinterlegten Plan wie ein Zertifikat:
//  1. Die Startstellung steht im Plan und hat mindestens ein haltendes Schach.
//  2. Jedes als „gut“ markierte Zug ist legal und gibt Schach. Nach JEDER Antwort steht entweder Matt auf dem Brett
//     oder eine Stellung, die selbst im Plan steht. Damit kann Weiß beliebig lange Schach geben.
//  3. Jedes nicht markierte Schach hat eine hinterlegte Antwort, und die ist legal.
//  4. Die sechs früher falschen Stellungen sind nicht mehr im Vorrat, kein Text lehrt „fünf Schachs“.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../js/chess.js');
global.window = global; require('../js/taktik-pools.js');
let ok = 0, fehl = 0;
const t = (bed, text) => { if (bed) ok++; else { fehl++; console.log('FEHL  ' + text); } };
const key = s => C.toFEN(s).split(' ')[0];
const uci = m => C.sqName(m.from) + C.sqName(m.to);

const vorrat = window.TAKTIK.dauerschach;
t(vorrat.length >= 5, `Vorrat hat mindestens 5 Stellungen (${vorrat.length})`);
for (const [i, P] of vorrat.entries()) {
  const s0 = C.parseFEN(P.fen), plan = P.plan || {};
  t(!!plan[key(s0)] && plan[key(s0)].gut.length > 0, `Stellung ${i + 1}: Start im Plan mit haltendem Schach`);
  let geschlossen = true, raeume = true;
  for (const [brett, e] of Object.entries(plan)) {
    const s = C.parseFEN(brett + ' w - - 0 1');
    const schachs = C.legalMoves(s).filter(m => C.inCheck(C.makeMove(s, m)));
    for (const g of e.gut) {
      const m = schachs.find(x => uci(x) === g);
      if (!m) { geschlossen = false; console.log(`   Stellung ${i + 1}: ${g} ist kein legales Schach in ${brett}`); continue; }
      const n = C.makeMove(s, m);
      for (const r of C.legalMoves(n)) {
        const f = C.makeMove(n, r);
        if (!plan[key(f)]) { geschlossen = false; console.log(`   Stellung ${i + 1}: nach ${g} ${uci(r)} verlässt der Plan (${key(f)})`); }
      }
    }
    for (const m of schachs) {
      if (e.gut.includes(uci(m))) continue;
      const r = e.raus[uci(m)], n = C.makeMove(s, m);
      if (!r || !C.legalMoves(n).some(x => uci(x) === r)) raeume = false;
    }
  }
  t(geschlossen, `Stellung ${i + 1}: Plan ist geschlossen (${Object.keys(plan).length} Stellungen)`);
  t(raeume, `Stellung ${i + 1}: Zu jedem anderen Schach gibt es eine legale Antwort des Barons`);
  t(C.legalMoves(s0).every(m => { const n = C.makeMove(s0, m); return !C.inCheck(n) || C.legalMoves(n).length; }), `Stellung ${i + 1}: kein Matt in 1`);
}

// 4. Die sechs widerlegten Stellungen (Nr. 1, 6, 7, 9, 10, 11 des alten Vorrats) dürfen nicht zurückkehren.
const WIDERLEGT = ['6k1/5pp1/3Q4/8/8/8/rqr2P1P/6K1', '6k1/5pp1/8/8/6Q1/2n5/7K/rq6', '4Q3/7k/6pp/8/8/q7/1r4P1/b6K',
  '8/7k/6pp/8/5Q2/q7/r3n1PP/7K', '8/6kp/4Q1p1/8/8/q7/5PP1/r2n2K1', '8/6pk/6p1/6Q1/8/6P1/1b3K2/qr6'];
t(!vorrat.some(P => WIDERLEGT.includes(P.fen.split(' ')[0])), 'Keine der sechs widerlegten Stellungen im Vorrat');
const texte = ['content-k9.js', 'remis-stationen.js', 'story.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
t(!/f(ü|ue)nf Schachs/i.test(texte), 'Kein Text lehrt „fünf Schachs“');
console.log(`${ok} OK, ${fehl} FEHL`);
if (fehl) process.exit(1);
