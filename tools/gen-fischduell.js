// Erzeugt Stellungen für „Fischduell der Könige“ (Kapitel 4, Lehrkraft 12.12.2026).
// Regeln: Weißer und schwarzer König ziehen abwechselnd (Weiß beginnt), je ein Feld. Die Könige stehen nie nebeneinander.
// Wer auf einen Fisch zieht, sammelt ihn. Sind alle Fische weg, gewinnt, wer mehr hat.
// Geprüft wird jede Stellung zweimal:
//  1. exakt (Spielwert mit bestem Spiel beider Seiten): Weiß gewinnt sicher, wenn es gut spielt;
//  2. gegen den Computer der Station (gierig: zum nächsten Fisch): Weiß gewinnt auch mit einfachem gierigem Spiel.
// Aufruf: node tools/gen-fischduell.js [anzahl] > js/fischduell-pool.js
const ANZ = +process.argv[2] || 40, FISCHE = 5;
const dist = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
const ZIELE = []; for (let q = 0; q < 64; q++) { ZIELE[q] = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (q & 7) + df, r = (q >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) ZIELE[q].push(r * 8 + f); } }
const zuege = (von, gegner) => ZIELE[von].filter(q => dist(q, gegner) > 1);
let seed = 20261212; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

// exakter Wert: Ebenen nach Fischmenge, innerhalb einer Ebene Wertiteration (endlose Züge ohne Fisch zählen 0)
function loese(fische) {
  const F = fische.length, idx = new Map(fische.map((q, i) => [q, i]));
  const V = new Map(); // key mask -> Float32Array(64*64*2)
  const masks = Array.from({ length: 1 << F }, (_, m) => m).sort((a, b) => popc(a) - popc(b));
  function popc(m) { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; }
  for (const mask of masks) {
    const T = new Float32Array(64 * 64 * 2);
    if (mask === 0) { V.set(0, T); continue; }
    for (let it = 0; it < 40; it++) {
      let geaendert = false;
      for (let w = 0; w < 64; w++) for (let b = 0; b < 64; b++) {
        if (w === b || dist(w, b) <= 1) continue;
        for (let t = 0; t < 2; t++) {
          const von = t === 0 ? w : b, gegner = t === 0 ? b : w, ms = zuege(von, gegner);
          let best = ms.length ? (t === 0 ? -99 : 99) : 0;
          for (const q of ms) {
            let wert, i = idx.get(q);
            if (i !== undefined && (mask >> i) & 1) { const m2 = mask & ~(1 << i); const nw = t === 0 ? q : w, nb = t === 0 ? b : q; wert = (t === 0 ? 1 : -1) + V.get(m2)[(nw * 64 + nb) * 2 + (1 - t)]; }
            else { const nw = t === 0 ? q : w, nb = t === 0 ? b : q; wert = T[(nw * 64 + nb) * 2 + (1 - t)]; }
            if (t === 0 ? wert > best : wert < best) best = wert;
          }
          if (!ms.length) best = T[(w * 64 + b) * 2 + (1 - t)];
          const k = (w * 64 + b) * 2 + t; if (T[k] !== best) { T[k] = best; geaendert = true; }
        }
      }
      if (!geaendert) break;
    }
    V.set(mask, T);
  }
  return (w, b) => V.get((1 << F) - 1)[(w * 64 + b) * 2];
}
// gierig: zum nächsten Fisch, bei Gleichstand fester Vorzug (deterministisch)
function gierig(von, gegner, fische) {
  const ms = zuege(von, gegner); if (!ms.length) return von;
  let best = ms[0], bw = 99;
  for (const q of ms) { const d = fische.includes(q) ? -1 : Math.min(...fische.map(f => dist(q, f))); if (d < bw) { bw = d; best = q; } }
  return best;
}
function spielGierig(w, b, fische) {
  let f = fische.slice(), sw = 0, sb = 0, t = 0;
  for (let ply = 0; ply < 200 && f.length; ply++) {
    if (t === 0) { w = gierig(w, b, f); if (f.includes(w)) { sw++; f = f.filter(x => x !== w); } }
    else { b = gierig(b, w, f); if (f.includes(b)) { sb++; f = f.filter(x => x !== b); } }
    t = 1 - t;
  }
  return f.length ? -99 : sw - sb; // alle Fische müssen eingesammelt werden (keine Endlosschleife)
}
const out = [];
for (let v = 0; out.length < ANZ && v < 5000; v++) {
  const belegt = new Set(); const neu = () => { let q; do q = Math.floor(rnd() * 64); while (belegt.has(q)); belegt.add(q); return q; };
  const w = neu(); let b; do b = neu(); while (dist(w, b) < 3);
  const fische = Array.from({ length: FISCHE }, neu);
  // Fische nicht direkt neben einem König (sonst ist der erste Zug schon entschieden)
  if (fische.some(f => dist(f, w) < 2 || dist(f, b) < 2)) continue;
  if (spielGierig(w, b, fische) <= 0) continue;
  const wert = loese(fische)(w, b);
  if (wert >= 1) out.push([w, b, ...fische].join(','));
  process.stderr.write(`\r${out.length}/${ANZ} (Versuch ${v})`);
}
process.stderr.write('\n');
console.log('// Erzeugt von tools/gen-fischduell.js: weißer König, schwarzer König, 5 Fische (Feldnummern 0 = a1 … 63 = h8).');
console.log('// Jede Stellung: Weiß gewinnt mit bestem Spiel sicher und auch mit einfachem gierigem Spiel gegen den Computer.');
console.log('window.FISCHDUELL = ' + JSON.stringify(out) + ';');
