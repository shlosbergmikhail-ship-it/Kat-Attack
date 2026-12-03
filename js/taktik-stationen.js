// ===== Stationen für Kapitel 7 und 8: Gabel, Spieß, Fesselung, Abzug, Matt in 2 =====
// gabelfeld: ohne Könige, eine Figur auf das Feld ziehen, von dem sie zwei Ziele angreift (Einstieg)
// taktik: Aufgaben aus js/taktik-pools.js; erster Zug = Motiv, dann antwortet der Baron, dann holt das Kind den Gewinn
//         (bei Matt in 2: das Matt) – auch als Prüfung (erster Versuch zählt)
// Braucht app.js, k4.js (position, whyIllegal), taktik.js, taktik-pools.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { shuffle, pick, DER, NAME } = CA, T = window.Taktik;
  const isW = p => p && p === p.toUpperCase();
  const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const sqName = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
  const AKK = { k: 'den König', q: 'die Dame', r: 'den Turm', b: 'den Läufer', n: 'den Springer', p: 'den Bauern' };
  const liste = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' und ' + xs[xs.length - 1];

  // ---------- Gabelfeld finden (ohne Könige) ----------
  TYPES.gabelfeld = (ctx, st) => {
    const b = ctx.board, figur = st.figur || 'n';
    let k = 0, P, pos, versuche, fehlerIn = new Set(), busy = false;
    function gen() {
      for (let t = 0; t < 2000; t++) {
        const brett = Array(64).fill('');
        const f = Math.floor(Math.random() * 64); brett[f] = figur.toUpperCase();
        const att = T.angriffe(brett, f); brett[f] = '';
        if (att.length < 2) continue;
        const [t1, t2] = shuffle(att).slice(0, 2), ziele = shuffle(st.ziele || ['r', 'q', 'b', 'n', 'r']).slice(0, 2);
        if (ziele.some((z, i) => z === 'p' && [0, 7].includes([t1, t2][i] >> 3))) continue;
        brett[t1] = ziele[0]; brett[t2] = ziele[1];
        brett[f] = figur.toUpperCase(); const von = T.angriffe(brett, f).filter(x => !brett[x]); brett[f] = '';
        if (!von.length) continue;
        const start = pick(von); brett[start] = figur.toUpperCase();
        // Gabelfelder: von dort beide angreifen, in einem Zug erreichbar, nicht von den Zielen selbst angreifbar
        const zuege = T.angriffe(brett, start).filter(x => !brett[x]);
        const gabel = zuege.filter(x => { const n = brett.slice(); n[x] = n[start]; n[start] = ''; const z = T.ziele(n, x); return z.length >= 2 && ![t1, t2].some(y => T.angriffe(n, y).includes(x)); });
        if (!gabel.length || gabel.length > 2) continue;
        if (T.ziele(brett, start).length) continue; // vorher noch kein Angriff
        return { brett, start, gabel, ziele: [t1, t2] };
      }
      return null;
    }
    function draw(marks = {}) {
      const pieces = []; P.brett.forEach((p, q) => { if (p && q !== P.start) pieces.push({ id: 10 + q, p, sq: q }); });
      pieces.push({ id: 1, p: figur.toUpperCase(), sq: pos });
      b.set({ pieces, items: {}, marks }); b.select(busy ? -1 : pos);
    }
    function load() {
      P = gen(); pos = P.start; versuche = CA.VERSUCHE; ctx.hearts(versuche); busy = false;
      ctx.counter(`${k + 1}/${st.runden}`);
      draw(st.help === 1 ? Object.fromEntries(T.angriffe(P.brett, P.start).filter(x => !P.brett[x]).map(x => [x, 'dot'])) : {});
      ctx.say(k === 0 ? st.auftrag : `Wohin muss ${DER[figur]}, damit ${figur === 'q' ? 'sie' : 'er'} beide auf einmal angreift?`);
    }
    ctx.select(q => !busy && q === pos, (from, to) => T.angriffe(P.brett, from).includes(to) && !P.brett[to], () => (busy ? -1 : pos));
    b.on('select', () => {});
    b.on('move', (from, to) => {
      if (busy || from !== pos) return;
      if (!T.angriffe(P.brett, from).includes(to) || P.brett[to]) { ctx.shake(); ctx.say(P.brett[to] ? 'Noch nicht schlagen! Erst beide angreifen.' : `So zieht ${DER[figur]} nicht.`, 'bad'); return; }
      const n = P.brett.slice(); n[to] = n[from]; n[from] = '';
      const z = T.ziele(n, to);
      if (P.gabel.includes(to)) {
        busy = true; pos = to; draw(Object.fromEntries(z.map(x => [x, 'threat'])));
        z.forEach(x => b.arrow(to, x, 'good', 1600));
        ctx.say(`Gabel! Du greifst ${liste(z.map(x => AKK[n[x]]))} gleichzeitig an. Schwarz kann nur eine Figur retten.`, 'good');
        k++; ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(fehlerIn.size, st.runden, true)); }, 2200);
        return;
      }
      fehlerIn.add(k); versuche--; ctx.hearts(versuche); ctx.shake();
      const geschlagen = P.ziele.find(y => T.angriffe(n, y).includes(to));
      const text = geschlagen != null ? `Dort wird ${DER[figur]} von ${AKK[n[geschlagen]]} geschlagen!` : z.length === 1 ? `Von dort greifst du nur ${AKK[n[z[0]]]} an.` : 'Von dort greifst du nichts an.';
      if (versuche > 0) { ctx.say(text + ' Versuch es noch einmal.', 'bad'); draw(); return; }
      busy = true; b.arrow(pos, P.gabel[0], 'good', 2500); ctx.say(text + ' Schau, hier ist das Gabelfeld.', 'bad');
      ctx.later(() => { busy = false; versuche = CA.VERSUCHE; ctx.hearts(versuche); draw(); ctx.say('Jetzt du!'); }, 2600);
    });
    ctx.buttons({ tip: () => { if (busy) return; draw(Object.fromEntries(P.ziele.map(x => [x, 'threat']))); ctx.say('Diese beiden willst du gleichzeitig angreifen. Von welchem Feld aus geht das?'); } });
    load();
  };

  // ---------- Taktikaufgaben ----------
  const AUFTRAG = {
    gabel: 'Finde die Gabel: Greif zwei Figuren auf einmal an!',
    familie: 'Familienschach! Greif König, Dame und Turm auf einmal an.',
    spiess: 'Finde den Spieß: Greif die wertvolle Figur an, dahinter steht die nächste.',
    fesselung: 'Fessle eine Figur: Sie darf nicht weg, weil dahinter eine wertvollere steht.',
    abzug: 'Abzug: Zieh eine Figur weg, und die Figur dahinter greift an!',
    matt2: 'Matt in 2! Finde den ersten Zug.'
  };
  const HINWEIS = {
    gabel: 'Welche Figuren stehen ungeschützt oder sind viel wert? Such ein Feld, von dem aus du zwei angreifst.',
    familie: 'Der Springer kann König, Dame und Turm gleichzeitig angreifen. Such das Feld!',
    spiess: 'Greif die wertvolle Figur an. Wenn sie weggeht, ist die Figur dahinter dran.',
    fesselung: 'Stell deine Figur so, dass eine schwarze Figur zwischen dir und dem König (oder der Dame) steht.',
    abzug: 'Welche deiner Figuren steht vor einem Turm, Läufer oder einer Dame? Zieh sie weg, am besten mit Angriff!',
    matt2: 'Der erste Zug muss den König einsperren oder ihm keine Wahl lassen.'
  };
  TYPES.taktik = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board, exam = !!st.boss;
    const vorrat = st.pools.flatMap(p => (window.TAKTIK[p] || []).map(x => ({ ...x, pool: p })));
    const list = shuffle(vorrat).slice(0, st.anzahl);
    let k = 0, P, phase, versuche, lost = 0, failed = false, tips = 0, busy = false, start;
    const results = [], pfeilIn = new Set();
    function load() {
      P = list[k]; pos.load(P.fen); pos.draw(); phase = 1; busy = false; start = T.material(pos.s);
      if (!exam) { versuche = CA.VERSUCHE; ctx.hearts(versuche); }
      if (exam) ctx.score(results, list.length); else ctx.counter(`${k + 1}/${list.length}`);
      ctx.say(k === 0 && !exam ? st.intro : (st.auftrag || AUFTRAG[P.motiv]));
    }
    ctx.select(q => !busy && isW(pos.s.b[q]) && pos.s.turn === 'w', (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q));
    b.on('tap', () => {});
    function fertig(text) {
      busy = true; k++;
      ctx.say(text, 'good');
      ctx.later(() => {
        if (k < list.length) { load(); return; }
        if (exam) { CA.examEnd(ctx, st, { results, nachtraining: st.nachtraining || {}, bossText: st.bossText }); return; }
        const stars = CA.pfeilDeckel(failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (tips > 3 ? 1 : 0)), pfeilIn);
        ctx.finish(stars, lost ? `${lost} ${lost === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Jede Aufgabe beim ersten Versuch!');
      }, 2200);
    }
    async function baronZieht() {
      busy = true;
      if (!await ctx.wait(500)) return;
      const m = T.besterZug(pos.s, P.motiv === 'matt2' ? 2 : 3);
      b.arrow(m.from, m.to, 'bad', 1100); pos.apply(m); pos.draw();
      ctx.say(P.motiv === 'matt2' ? 'Der Baron zieht. Jetzt: Matt!' : `Der Baron rettet, was er kann. Jetzt hol dir deinen Gewinn!`);
      phase = 2; busy = false;
    }
    async function fehlversuch(text, zeigen) {
      if (exam) {
        results.push({ ok: false, art: P.motiv }); ctx.score(results, list.length); busy = true;
        if (zeigen) b.arrow(zeigen[0], zeigen[1], 'good', 2200);
        ctx.say(text + ' Schau, so wäre es gegangen.', 'bad');
        if (!await ctx.wait(2600)) return;
        k++; if (k < list.length) load(); else CA.examEnd(ctx, st, { results, nachtraining: st.nachtraining || {}, bossText: st.bossText });
        return;
      }
      lost++; versuche--; ctx.hearts(versuche); ctx.shake();
      if (versuche > 0) { ctx.say(text, 'bad'); pos.draw(); return; }
      failed = true; busy = true;
      if (zeigen) b.arrow(zeigen[0], zeigen[1], 'good', 2400);
      ctx.say(text + ' Schau, so geht es.', 'bad');
      if (!await ctx.wait(2600)) return;
      const m = legalMoves(pos.s).find(x => uci(x).startsWith(phase === 1 ? P.loesung : sqName(zeigen[0]) + sqName(zeigen[1])));
      versuche = CA.VERSUCHE; ctx.hearts(versuche);
      if (m) { pos.apply(m); pos.draw(); if (phase === 1) { if (exam) return; baronZieht(); } else abschluss(); }
    }
    function abschluss() {
      const g = T.material(pos.s.turn === 'w' ? pos.s : { ...pos.s, turn: 'w' }) - start;
      if (P.motiv === 'matt2') fertig('Matt in 2! Großartig.');
      else fertig(g > 0 ? `Gewonnen! Du hast ${g} ${g === 1 ? 'Fisch' : 'Fische'} mehr als vorher.` : 'Geschafft!');
    }
    b.on('move', (from, to) => {
      if (busy || pos.s.turn !== 'w') return;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); pos.draw(); return; }
      const m = ms.find(x => !x.promo || x.promo === 'q') || ms[0];
      if (phase === 1) {
        if (uci(m).slice(0, 4) === P.loesung.slice(0, 4)) {
          if (exam) { results.push({ ok: true, art: P.motiv }); ctx.score(results, list.length); }
          pos.apply(m); pos.draw();
          const z = T.ziele(pos.s.b, m.to); if (z.length && P.motiv !== 'matt2') z.forEach(x => b.arrow(m.to, x, 'good', 1200));
          ctx.say(P.motiv === 'matt2' ? 'Stark!' : 'Genau!', 'good');
          if (exam) { busy = true; ctx.later(() => { k++; if (k < list.length) load(); else CA.examEnd(ctx, st, { results, nachtraining: st.nachtraining || {}, bossText: st.bossText }); }, 1400); return; }
          baronZieht(); return;
        }
        const n = makeMove(pos.s, m), z = T.ziele(n.b, m.to);
        const text = P.motiv === 'matt2' ? 'Damit setzt du nicht in 2 Zügen matt.' : z.length >= 2 ? 'Zwei Angriffe, aber Schwarz kann sich wehren. Schau genauer, was beschützt ist!' : 'Das gewinnt nichts. ' + HINWEIS[P.motiv];
        const L = legalMoves(pos.s).find(x => uci(x).startsWith(P.loesung.slice(0, 4)));
        fehlversuch(text, L ? [L.from, L.to] : null); return;
      }
      // Phase 2: Gewinn holen bzw. matt setzen
      if (P.motiv === 'matt2') {
        const n = makeMove(pos.s, m);
        if (inCheck(n) && !legalMoves(n).length) { pos.apply(m); pos.draw(); abschluss(); return; }
        const M = T.mattZuege(pos.s)[0];
        fehlversuch(inCheck(n) ? 'Schach, aber kein Matt. Der König kann noch weg.' : 'Das ist noch kein Matt.', M ? [M.from, M.to] : null); return;
      }
      const best = T.besterZug(pos.s, 2), soll = T.gewinn(pos.s, best, 2), ist = T.gewinn(pos.s, m, 2);
      if (ist >= soll - 0.5) { pos.apply(m); pos.draw(); abschluss(); return; }
      fehlversuch('Da geht mehr! Welche schwarze Figur kannst du jetzt schlagen?', [best.from, best.to]);
    });
    ctx.buttons({
      tip: exam ? null : () => {
        if (busy) return; tips++;
        if (phase === 1 && tips % 2 === 1) {
          const L = legalMoves(pos.s).find(x => uci(x).startsWith(P.loesung.slice(0, 4)));
          const z = L && P.motiv !== 'matt2' ? T.ziele(makeMove(pos.s, L).b, L.to) : [];
          pos.draw(Object.fromEntries(z.map(x => [x, 'threat']))); ctx.say(HINWEIS[P.motiv] + (z.length ? ' Die rot umrandeten Figuren sind die Ziele.' : '')); return;
        }
        pfeilIn.add(k);
        const L = phase === 1 ? legalMoves(pos.s).find(x => uci(x).startsWith(P.loesung.slice(0, 4))) : P.motiv === 'matt2' ? T.mattZuege(pos.s)[0] : T.besterZug(pos.s, 2);
        if (L) { b.arrow(L.from, L.to, 'good', 2500); ctx.say('Der grüne Pfeil zeigt den Zug.'); }
      },
      restart: exam ? null : () => { if (!busy) load(); }
    });
    load();
  };
})();
