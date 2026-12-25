// ===== Nachtwache im Leuchtturm (Johannes 25.12.2026) =====
// Bonus im Mäusehafen. Nachts schleichen Fischdiebe über den Steg. Die eigene Figur ist das Licht: Sie leuchtet genau auf die Felder,
// auf die sie ziehen (und schlagen) kann. Aufgabe: Stell sie so hin, dass alle Diebe auf einmal im Licht stehen.
// Sechs Runden: Turm, Läufer, Springer, Dame, dann Kisten mit Schatten, zuletzt zwei Figuren zusammen.
// Regeln laufen im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]], SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], SPRUNG = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const RICHT = { r: GERADE, b: SCHRAEG, q: [...GERADE, ...SCHRAEG], n: SPRUNG };
  const LEER = new Set();
  // Beleuchtete Felder der Figur t auf q: Kisten und eigene Figuren halten das Licht auf, ein Dieb wird beleuchtet und wirft Schatten
  function licht(t, q, diebe = LEER, zu = LEER) {
    const out = [];
    for (const [df, dr] of RICHT[t]) {
      let f = (q & 7) + df, r = (q >> 3) + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) { const z = r * 8 + f; if (zu.has(z)) break; out.push(z); if (t === 'n' || diebe.has(z)) break; f += df; r += dr; }
    }
    return out;
  }
  // k = Kisten, max = so viele Stellungen dürfen höchstens richtig sein
  const RUNDEN = [{ f: ['r'], d: 2, max: 2 }, { f: ['b'], d: 2, max: 3 }, { f: ['n'], d: 3, max: 2 }, { f: ['q'], d: 3, max: 5 }, { f: ['r'], d: 2, k: 5, max: 1 }, { f: ['r', 'b'], d: 4, max: 12 }];
  // Wen beleuchten die Figuren zusammen? stand = Felder in der Reihenfolge von A.f
  function gesehen(A, stand) {
    const out = new Set();
    A.f.forEach((t, i) => { if (stand[i] == null) return; const zu = new Set(A.kisten); stand.forEach((q, j) => { if (j !== i && q != null) zu.add(q); }); licht(t, stand[i], A.diebe, zu).forEach(z => { if (A.diebe.has(z)) out.add(z); }); });
    return out;
  }
  // Alle richtigen Stellungen; bei zwei Figuren Paare
  function loesungen(A, bis = Infinity) {
    const frei = []; for (let q = 0; q < 64; q++) if (!A.diebe.has(q) && !A.kisten.has(q)) frei.push(q);
    const n = A.diebe.size, out = [];
    if (A.f.length === 1) { for (const q of frei) if (gesehen(A, [q]).size === n) { out.push([q]); if (out.length > bis) return out; } return out; }
    const sicht = A.f.map(t => frei.map(q => [q, new Set(licht(t, q, A.diebe, A.kisten).filter(z => A.diebe.has(z)))]).filter(x => x[1].size));
    for (const [p, a] of sicht[0]) for (const [q, b] of sicht[1]) {
      if (p === q) continue; let alle = true; for (const z of A.diebe) if (!a.has(z) && !b.has(z)) { alle = false; break; }
      if (alle && gesehen(A, [p, q]).size === n) { out.push([p, q]); if (out.length > bis) return out; }
    }
    return out;
  }
  const mischen = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nah = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  // Aufgabe von der Lösung her bauen: Figur hinstellen, Diebe in verschiedene Strahlen setzen, dann zählen, wie viele Stellungen passen
  function baue(nr, rnd = Math.random) {
    const R = RUNDEN[nr];
    for (let v = 0; v < 4000; v++) {
      const felder = mischen(Array.from({ length: 64 }, (_, i) => i), rnd), stand = felder.slice(0, R.f.length), diebe = new Set();
      if (stand.length > 1 && nah(stand[0], stand[1]) < 2) continue;
      const je = R.f.length > 1 ? [2, 2] : [R.d];
      R.f.forEach((t, i) => {
        const zu = new Set(stand.filter((_, j) => j !== i)), strahl = mischen(RICHT[t], rnd); let n = 0;
        for (const [df, dr] of strahl) { if (n === je[i]) break;
          const w = []; let f = (stand[i] & 7) + df, r = (stand[i] >> 3) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8 && !zu.has(r * 8 + f)) { w.push(r * 8 + f); if (t === 'n') break; f += df; r += dr; }
          const gut = w.filter(z => (t === 'n' || nah(z, stand[i]) > 1) && !diebe.has(z)); if (!gut.length) continue;
          diebe.add(gut[Math.floor(rnd() * gut.length)]); n++; }
      });
      if (diebe.size !== R.d) continue;
      const A = { nr, f: R.f, diebe, kisten: new Set() };
      if (R.k) {
        // Kisten so, dass sie eine sonst richtige Stellung verdecken: Der Schatten zählt
        const ohne = loesungen(A); if (ohne.length !== 2) continue;
        const falsch = ohne.find(l => l[0] !== stand[0]); if (!falsch) continue;
        const sperr = licht('r', falsch[0], diebe).filter(z => !diebe.has(z) && [...diebe].some(d => ((z & 7) === (d & 7) && (z & 7) === (falsch[0] & 7) && (z - falsch[0]) * (d - z) > 0) || ((z >> 3) === (d >> 3) && (z >> 3) === (falsch[0] >> 3) && (z - falsch[0]) * (d - z) > 0)));
        const weg = new Set([...licht('r', stand[0], diebe), stand[0], falsch[0]]), s = sperr.filter(z => !weg.has(z)); if (!s.length) continue;
        A.kisten.add(s[Math.floor(rnd() * s.length)]);
        for (const z of felder) { if (A.kisten.size === R.k) break; if (!weg.has(z) && !diebe.has(z) && !A.kisten.has(z)) A.kisten.add(z); }
      }
      if (gesehen(A, stand).size !== R.d) continue;
      const L = loesungen(A, R.max); if (!L.length || L.length > R.max) continue;
      if (R.f.length > 1 && R.f.some((t, i) => loesungen({ ...A, f: [t] }, 0).length)) continue; // beide Figuren werden gebraucht
      A.loesungen = L; return A;
    }
    return null;
  }
  const sterne = fehler => (fehler <= 1 ? 3 : fehler <= 5 ? 2 : 1);
  const API = { RUNDEN, licht, gesehen, loesungen, baue, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Nachtwache = API;

  // ---------- Klänge (WebAudio, ohne Dateien) ----------
  let ac = null;
  function ton(freq, dauer, art = 'sine', laut = 0.05, wann = 0) {
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + wann, o = ac.createOscillator(), g = ac.createGain();
      o.type = art; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer + 0.02);
    } catch (e) { }
  }

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  const WER = { r: ['Turm', 'den Turm', 'dein Turm'], b: ['Läufer', 'den Läufer', 'dein Läufer'], n: ['Springer', 'den Springer', 'dein Springer'], q: ['Dame', 'die Dame', 'deine Dame'] };
  const START = ['Pst, Diebe! Stell den Turm auf ein freies Feld. Sein Licht soll beide treffen.',
    'Jetzt leuchtet der Läufer, und zwar schräg. Wo muss er stehen?',
    'Der Springer leuchtet im Sprung! Finde das Feld für alle drei Diebe.',
    'Die Dame leuchtet gerade und schräg. Erwischst du alle drei?',
    'Achtung, Kisten werfen Schatten! Dahinter kommt kein Licht hin.',
    'Vier Diebe, zwei Figuren! Turm und Läufer halten zusammen Wache.'];
  const dieb = art => `<img class="nw-dieb ${art}" src="bilder/dieb-${art === 'ertappt' ? 'ertappt' : 'schleicht'}.webp?v=1" alt="Fischdieb" draggable="false">`;
  CA.TYPES.nachtwache = (ctx, st) => {
    const b = ctx.board, app = document.querySelector('#app'); app.dataset.kulisse = 'nacht';
    let nr = 0, A, stand, wer, an = false, busy = true, fehler = 0, patzer = 0, tipps = 0, zeig = null, weg = LEER;
    function draw() {
      const marks = {}, items = {}, labels = {}, hell = new Map();
      if (an) A.f.forEach((t, i) => { const zu = new Set(A.kisten); stand.forEach((q, j) => { if (j !== i) zu.add(q); }); hell.set(stand[i], 0); licht(t, stand[i], A.diebe, zu).forEach(z => hell.set(z, Math.min(hell.has(z) ? hell.get(z) : 9, nah(z, stand[i])))); });
      for (let q = 0; q < 64; q++) marks[q] = hell.has(q) ? `licht w${hell.get(q)}` : 'nacht';
      if (zeig && !an) zeig.forEach(q => { marks[q] += ' wink'; });
      A.kisten.forEach(q => { items[q] = 'wall'; });
      A.diebe.forEach(q => { if (!weg.has(q)) labels[q] = dieb(!an ? 'schleicht' : hell.has(q) ? 'ertappt' : 'kichert'); });
      b.set({ pieces: A.f.map((t, i) => ({ id: `${nr}-${i}`, p: t.toUpperCase(), sq: stand[i] })).filter(p => p.sq != null), marks, items, labels }); b.select(-1);
      ctx.counter(`${nr + 1}/${RUNDEN.length}`);
    }
    function leiste() {
      const voll = stand.every(q => q != null), e = ctx.tray((A.f.length > 1 ? `<div class="nw-wahl">${A.f.map((t, i) => `<button class="btn nw-figur${i === wer ? ' an' : ''}" data-w="${i}" aria-pressed="${i === wer}" ${busy ? 'disabled' : ''}><img src="${(root.PIECE_IMG || {})[t.toUpperCase()] || ''}" alt="">${WER[t][0]}${stand[i] != null ? ' ✓' : ''}</button>`).join('')}</div>` : '')
        + `<button class="btn primary nw-licht" data-z="licht" ${voll && !busy ? '' : 'disabled'}><span aria-hidden="true">🔦</span> Licht an!</button>`);
      e.querySelectorAll('[data-w]').forEach(x => x.addEventListener('click', () => { if (!busy) { wer = +x.dataset.w; leiste(); } }));
      e.querySelector('[data-z]').addEventListener('click', leuchte);
    }
    function beginnen() {
      ctx.bump(); A = baue(nr); stand = A.f.map(() => null); wer = 0; an = false; busy = false; patzer = 0; zeig = null; weg = LEER;
      if (nr) b.neueAufgabe && b.neueAufgabe(); draw(); leiste(); ctx.say(START[nr]);
    }
    ctx.select(() => false);
    b.on('tap', q => {
      if (busy || !A) return;
      const da = stand.indexOf(q); if (da >= 0) { wer = da; leiste(); return; }
      if (A.kisten.has(q)) { ctx.say('Hier steht eine Kiste. Such ein freies Feld!', 'bad'); return; }
      if (A.diebe.has(q)) { ctx.say('Hier schleicht ein Dieb. Such ein freies Feld!', 'bad'); return; }
      const neu = stand[wer] == null; stand[wer] = q; zeig = null; ton(330, 0.08, 'triangle');
      const n = stand.findIndex(x => x == null); if (neu && n >= 0) wer = n;
      draw(); leiste(); ctx.say(n >= 0 ? `Und jetzt ${WER[A.f[n]][1]}!` : 'Bereit? Dann mach das Licht an!');
    });
    async function leuchte() {
      if (busy || stand.some(q => q == null)) return;
      busy = true; an = true; zeig = null; leiste(); draw(); [392, 494, 587].forEach((f, i) => ton(f, 0.18, 'sine', 0.05, i * 0.07));
      const S = gesehen(A, stand), rest = A.diebe.size - S.size;
      if (!await ctx.wait(750)) return;
      if (!rest) {
        ctx.say(A.diebe.size === 2 ? 'Ertappt! Beide Diebe lassen den Fisch fallen.' : 'Ertappt! Alle Diebe lassen den Fisch fallen.', 'good'); [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.2, 'triangle', 0.07, i * 0.08));
        if (!await ctx.wait(1300)) return; app.querySelectorAll('.nw-dieb').forEach(e => e.classList.add('flieht')); if (!await ctx.wait(700)) return; weg = new Set(A.diebe); draw();
        nr++; if (nr < RUNDEN.length) { ctx.later(beginnen, 500); return; }
        const s = sterne(fehler);
        ctx.finish(s, `${fehler + tipps === 0 ? 'Alle Diebe beim ersten Versuch ertappt!' : 'Alle Diebe ertappt! Der Fang ist gerettet.'} Deine Figur passt auf alle Felder auf, auf die sie ziehen kann.`); return;
      }
      fehler++; patzer++; ctx.shake(); ton(196, 0.25, 'triangle', 0.05);
      ctx.say(S.size === 0 ? 'Hihi! Kein Dieb steht im Licht. Such ein anderes Feld!' : rest === 1 ? 'Hihi! Ein Dieb steht noch im Dunkeln. Such ein besseres Feld!' : 'Hihi! Ein paar Diebe stehen noch im Dunkeln. Such ein besseres Feld!', 'bad');
      if (!await ctx.wait(2300)) return; an = false; busy = false; draw(); leiste(); if (patzer === 2) ctx.pulse('tip');
    }
    ctx.buttons({
      restart: () => { nr = 0; fehler = 0; tipps = 0; beginnen(); },
      // Erster Tipp: von welchen Feldern aus ein Dieb beleuchtet wird. Zweiter Tipp (und bei zwei Figuren sofort): ein richtiges Feld
      tip: () => {
        if (busy) return; ctx.pulse('tip', false); tipps++; fehler++;
        if (A.f.length === 1 && !A.tipp) {
          A.tipp = true; const d = [...A.diebe][0]; zeig = []; for (let q = 0; q < 64; q++) if (!A.diebe.has(q) && !A.kisten.has(q) && licht(A.f[0], q, A.diebe, A.kisten).includes(d)) zeig.push(q);
          ctx.say(`Von den markierten Feldern trifft ${WER[A.f[0]][2]} einen der Diebe. Auf welchem trifft er alle?`.replace('trifft er alle', A.f[0] === 'q' ? 'trifft sie alle' : 'trifft er alle'));
        } else {
          const passt = A.loesungen.find(l => l.some((q, i) => q === stand[i])) || A.loesungen[0]; wer = passt.findIndex((q, i) => q !== stand[i]); if (wer < 0) wer = 0;
          zeig = [passt[wer]]; leiste(); ctx.say(`Hier steht ${WER[A.f[wer]][2]} richtig.`);
        }
        draw();
      }
    });
    beginnen();
  };
})(typeof window !== 'undefined' ? window : globalThis);
