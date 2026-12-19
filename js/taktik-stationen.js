// ===== Stationen für Kapitel 7 und 8: Gabel, Spieß, Fesselung, Abzug, Matt in 2 =====
// gabelfeld: ohne Könige, eine Figur auf das Feld ziehen, von dem sie zwei Ziele angreift (Einstieg)
// linienfeld: mit Königen, Spieß oder Fesselung aufbauen; jede Aussage ist vom Erzeuger geprüft (Einstieg Kapitel 8)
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
    // Didaktik-Pilot: Der Erzeuger steht jetzt in js/taktik.js (Taktik.genGabelfeld) und lässt nur Stellungen zu, in
    // denen die Gabel bei bester Verteidigung wirklich Material gewinnt. Vorher stimmte „Schwarz kann nur eine Figur
    // retten“ bei rund der Hälfte der Stellungen nicht (Messung: docs/pruefungen/fable-2026-12-04-didaktik-pilot.md).
    const zielListe = st.ziele || ['r', 'q', 'b', 'n', 'r'];
    // Kein Rückfall auf Stellungen ohne Gewinnprüfung: Findet der Erzeuger (sehr selten) nichts, kommt eine feste,
    // geprüfte Stellung (Springer d7 nach c5 gegen Dame b3 und Turm b7; Dame c5 nach g5 gegen Springer g2 und g7).
    const FEST = {
      n: { brett: Object.assign(Array(64).fill(''), { 17: 'q', 49: 'r', 51: 'N' }), start: 51, gabel: [34], ziele: [17, 49] },
      q: { brett: Object.assign(Array(64).fill(''), { 14: 'n', 34: 'Q', 54: 'n' }), start: 34, gabel: [38], ziele: [14, 54] }
    };
    const gen = () => {
      for (let i = 0; i < 5; i++) { const g = T.genGabelfeld(Math.random, figur, zielListe); if (g) return g; }
      const f = FEST[figur]; return { ...f, brett: f.brett.slice() };
    };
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

  // ---------- Linienfeld: Spieß oder Fesselung aufbauen (mit Königen) ----------
  // Befunde H-17, H-18, H-20 (Dezember 2026): Der alte Einstieg ohne Könige versprach Gewinn, wo keiner war. Die Stellungen
  // kommen jetzt aus T.genLinienfeld: Jede Aussage der Station ist dort geprüft (siehe js/taktik.js). Beim Spieß spielt
  // die Station danach den Gewinn vor: Schwarz antwortet, du schlägst die Figur dahinter.
  const NOM = { k: 'der König', q: 'die Dame', r: 'der Turm', b: 'der Läufer', n: 'der Springer', p: 'der Bauer' };
  TYPES.linienfeld = (ctx, st) => {
    const b = ctx.board, motiv = st.motiv;
    let k = 0, P, pos, versuche, fehlerIn = new Set(), busy = false;
    function zeig(brett, marks = {}) {
      const pieces = []; brett.forEach((p, q) => { if (p) pieces.push({ id: q === pos ? 1 : 10 + q, p, sq: q }); });
      b.set({ pieces, items: {}, marks }); b.select(busy ? -1 : pos);
    }
    const jetzt = () => { const n = P.brett.slice(); if (pos !== P.start) { n[pos] = n[P.start]; n[P.start] = ''; } return n; };
    function load() {
      P = T.genLinienfeld(Math.random, motiv, st.figuren || ['r', 'b']); pos = P.start; versuche = CA.VERSUCHE; ctx.hearts(versuche); busy = false;
      ctx.counter(`${k + 1}/${st.runden}`);
      zeig(P.brett, st.help === 1 ? Object.fromEntries(T.angriffe(P.brett, P.start).filter(x => !P.brett[x]).map(x => [x, 'dot'])) : {});
      ctx.say(st.auftrag);
    }
    const ziehbar = to => T.angriffe(P.brett, P.start).includes(to) && !P.brett[to];
    ctx.select(q => !busy && q === pos, (from, to) => from === pos && ziehbar(to), () => (busy ? -1 : pos));
    b.on('select', () => {});
    function geschafft() {
      k++; ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(fehlerIn.size, st.runden, true)); }, 2400);
    }
    b.on('move', async (from, to) => {
      if (busy || from !== pos) return;
      if (!ziehbar(to)) { ctx.shake(); ctx.say(P.brett[to] ? 'Noch nicht schlagen! Erst angreifen.' : `So zieht ${DER[P.figur]} nicht.`, 'bad'); return; }
      const W = T.linieWirkt(P.brett, P.start, to, motiv);
      if (P.felder.includes(to) && W) {
        pos = to; busy = true; const n = jetzt(), vorn = n[W.vorn], hinten = n[W.hinten];
        zeig(n, { [W.vorn]: 'threat', [W.hinten]: 'threat' }); b.arrow(to, W.hinten, 'good', 1800);
        if (motiv === 'fesselung') {
          ctx.say(W.art === 'koenig'
            ? `Gefesselt! ${cap(NOM[vorn])} darf nicht ziehen, sonst stünde der König im Schach.`
            : `Gefesselt! Zieht ${NOM[vorn]} weg, schlägst du ${AKK[hinten]} dahinter.`, 'good');
          geschafft(); return;
        }
        ctx.say(W.art === 'schach'
          ? `Spieß mit Schach! Der König muss aus der Linie, dann schlägst du ${AKK[hinten]}.`
          : `Spieß! ${cap(NOM[vorn])} muss weg, dann schlägst du ${AKK[hinten]} dahinter.`, 'good');
        // Den Gewinn vorspielen: Schwarz antwortet, Weiß schlägt
        if (!await ctx.wait(1500)) return;
        let s = parseFEN(toFEN({ b: n, turn: 'b', castle: '', ep: -1, half: 0, full: 1 }));
        const a = T.besterZug(s, 3); if (a) { b.arrow(a.from, a.to, 'bad', 900); s = makeMove(s, a); zeig(s.b); }
        if (!await ctx.wait(1100)) return;
        const w = legalMoves(s).filter(m => s.b[m.to]).sort((x, y) => T.gewinn(s, y, 3) - T.gewinn(s, x, 3))[0];
        if (w) { b.arrow(w.from, w.to, 'good', 900); const was = s.b[w.to]; s = makeMove(s, w); zeig(s.b); ctx.say(`Du schlägst ${AKK[was]}!`, 'good'); }
        geschafft(); return;
      }
      fehlerIn.add(k); versuche--; ctx.hearts(versuche); ctx.shake();
      const n = P.brett.slice(); n[to] = n[from]; n[from] = '';
      const sb = parseFEN(toFEN({ b: n, turn: 'b', castle: '', ep: -1, half: 0, full: 1 }));
      const haengt = legalMoves(sb).some(m => m.to === to);
      const text = haengt ? 'Dort wird deine Figur geschlagen!' : T.linieWirkt(P.brett, P.start, to, motiv) ? 'Fast!'
        : (T.ziele(n, to).length || T.angriffe(n, to).some(q => n[q] === 'k')) ? (motiv === 'spiess' ? 'Du greifst an, aber das gewinnt nichts: Schau, was dahinter steht.' : 'Du greifst an, aber das ist keine Fesselung, die hält.') : 'Von dort greifst du nichts an.';
      if (versuche > 0) { ctx.say(text + ' Versuch es noch einmal.', 'bad'); zeig(jetzt()); return; }
      busy = true; b.arrow(pos, P.felder[0], 'good', 2500); ctx.say(text + ' Schau, hier ist das Feld.', 'bad');
      ctx.later(() => { busy = false; versuche = CA.VERSUCHE; ctx.hearts(versuche); zeig(jetzt()); ctx.say('Jetzt du!'); }, 2600);
    });
    ctx.buttons({ tip: () => { if (busy) return; ctx.say(motiv === 'spiess' ? 'Such eine Linie, auf der vorne die wertvollere schwarze Figur steht, am besten der König, und dahinter eine weitere.' : 'Such eine Linie, auf der vorne die schwächere schwarze Figur steht und dahinter der König oder eine wertvollere Figur.'); } });
    load();
  };
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // ---------- Taktikaufgaben ----------
  const AUFTRAG = {
    gabel: 'Finde die Gabel: Greif zwei Figuren auf einmal an!',
    familie: 'Familienschach! Greif König, Dame und Turm auf einmal an.',
    spiess: 'Finde den Spieß: Greif die wertvolle Figur an, dahinter steht die nächste.',
    fesselung: 'Fessle eine Figur: Sie darf nicht weg, weil dahinter eine wertvollere steht.',
    abzug: 'Abzug: Zieh eine Figur weg, und die Figur dahinter greift an!',
    matt2: 'Matt in 2! Finde den ersten Zug.',
    matt1: 'Matt in 1! Finde den Mattzug.'
  };
  const HINWEIS = {
    gabel: 'Welche Figuren stehen ungeschützt oder sind viel wert? Such ein Feld, von dem aus du zwei angreifst.',
    familie: 'Der Springer kann König, Dame und Turm gleichzeitig angreifen. Such das Feld!',
    spiess: 'Greif die wertvolle Figur an. Wenn sie weggeht, ist die Figur dahinter dran.',
    fesselung: 'Stell deine Figur so, dass eine schwarze Figur zwischen dir und dem König (oder der Dame) steht.',
    abzug: 'Welche deiner Figuren steht vor einem Turm, Läufer oder einer Dame? Zieh sie weg, am besten mit Angriff!',
    matt2: 'Der erste Zug muss den König einsperren oder ihm keine Wahl lassen.',
    matt1: 'Welche Felder hat der König noch? Welcher Zug nimmt ihm alle?'
  };
  // Aufgabe für Schwarz am Zug: Brett spiegeln (Reihen umdrehen, Farben tauschen)
  const spiegelFeld = f => f[0] + (9 - +f[1]);
  function spiegeln(P) {
    const [brett] = P.fen.split(' ');
    const neu = brett.split('/').reverse().map(r => r.replace(/[a-zA-Z]/g, c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))).join('/');
    return { ...P, fen: neu + ' b - - 0 1', loesung: spiegelFeld(P.loesung.slice(0, 2)) + spiegelFeld(P.loesung.slice(2, 4)) + P.loesung.slice(4) };
  }
  TYPES.taktik = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board, exam = !!st.boss, kid = st.schwarz ? 'b' : 'w';
    const farbe = p => (p ? (isW(p) ? 'w' : 'b') : '');
    b.set({ flipped: kid === 'b' });
    const ziehe = (pools, n) => shuffle(pools.flatMap(p => (window.TAKTIK[p] || []).map(x => ({ ...(st.schwarz ? spiegeln(x) : x), pool: p })))).slice(0, n);
    // Lehrkraft 19.12.: Prüfungen nach Lernzielen. `je: [[Töpfe, Anzahl], …]` zieht aus jeder Gruppe genau so viele Aufgaben
    // (z. B. 3 × Spieß, 3 × Fesselung), damit kein Lernziel durch Zufall fehlt; ohne `je` wie bisher aus allen Töpfen.
    const list = st.je ? shuffle(st.je.flatMap(([pools, n]) => ziehe(pools, n))) : ziehe(st.pools, st.anzahl);
    let k = 0, P, phase, versuche, lost = 0, failed = false, tips = 0, busy = false, start;
    const results = [], pfeilIn = new Set();
    function load() {
      P = list[k]; pos.load(P.fen); pos.draw(); phase = 1; busy = false; start = T.material(pos.s);
      if (!exam) { versuche = CA.VERSUCHE; ctx.hearts(versuche); }
      if (exam) ctx.score(results, list.length); else ctx.counter(`${k + 1}/${list.length}`);
      ctx.say(k === 0 && !exam ? st.intro : (st.auftrag || AUFTRAG[P.motiv]));
    }
    ctx.select(q => !busy && farbe(pos.s.b[q]) === kid && pos.s.turn === kid, (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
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
        results.push({ ok: false, art: P.motiv, pool: P.pool }); ctx.score(results, list.length); busy = true;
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
      const g = T.material({ ...pos.s, turn: kid }) - start;
      if (P.motiv === 'matt2') fertig('Matt in 2! Großartig.');
      else fertig(g > 0 ? `Gewonnen! Du hast ${g} ${g === 1 ? 'Fisch' : 'Fische'} mehr als vorher.` : 'Geschafft!');
    }
    b.on('move', (from, to) => {
      if (busy || pos.s.turn !== kid) return;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); pos.draw(); return; }
      const m = ms.find(x => !x.promo || x.promo === 'q') || ms[0];
      if (phase === 1) {
        if (uci(m).slice(0, 4) === P.loesung.slice(0, 4)) {
          if (exam) { results.push({ ok: true, art: P.motiv, pool: P.pool }); ctx.score(results, list.length); }
          pos.apply(m); pos.draw();
          const z = T.ziele(pos.s.b, m.to); if (z.length && P.motiv !== 'matt2') z.forEach(x => b.arrow(m.to, x, 'good', 1200));
          if (P.motiv === 'matt1') { fertig('Matt! Genau.'); return; }
          ctx.say(P.motiv === 'matt2' ? 'Stark!' : 'Genau!', 'good');
          if (exam) { busy = true; ctx.later(() => { k++; if (k < list.length) load(); else CA.examEnd(ctx, st, { results, nachtraining: st.nachtraining || {}, bossText: st.bossText }); }, 1400); return; }
          baronZieht(); return;
        }
        // Befund D-15: Gewinnt der Zug des Kindes ebenfalls sicher Material, ist „Das gewinnt nichts“ falsch. Die Vorräte
        // schließen das aus (T.strengePruefung); falls es doch vorkommt, gibt es kein Herz Abzug und einen ehrlichen Satz.
        if (P.motiv !== 'matt1' && P.motiv !== 'matt2' && T.gewinn(pos.s, m, 4) >= 2) {
          ctx.say('Das gewinnt auch etwas. Es gibt aber einen Zug, der noch sicherer gewinnt. Versuch es noch einmal.'); pos.draw(); return;
        }
        const n = makeMove(pos.s, m), z = T.ziele(n.b, m.to);
        const text = P.motiv === 'matt1' ? (inCheck(n) ? 'Schach, aber kein Matt. Der König kann noch weg.' : 'Das ist noch kein Matt.') : P.motiv === 'matt2' ? 'Damit setzt du nicht in 2 Zügen matt.' : z.length >= 2 ? 'Zwei Angriffe, aber der Baron kann sich wehren. Schau genauer, was beschützt ist!' : 'Das gewinnt nichts. ' + HINWEIS[P.motiv];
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
