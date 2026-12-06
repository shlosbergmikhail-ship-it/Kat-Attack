// ===== Kapitel 2: Stationsarten (Werte, Vorsicht/Armee, In Sicherheit, Prüfung) =====
// Braucht chess.js, app.js (window.CatAttack) und k2-pools.js (geprüfte Aufgaben).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { NAME, DER, pick, shuffle } = CA;
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const val = p => VAL[p.toLowerCase()];
  const DEIN_NOM = { q: 'deine Dame', r: 'dein Turm', b: 'dein Läufer', n: 'dein Springer', p: 'dein Bauer', k: 'dein König' };
  const DEIN = { q: 'deine Dame', r: 'deinen Turm', b: 'deinen Läufer', n: 'deinen Springer', p: 'deinen Bauern', k: 'deinen König' };
  const ER = p => (p.toLowerCase() === 'q' ? 'Sie' : 'Er');
  const mk = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, variant: 'army', noEp: true, prev: null });
  const isW = p => p && p === p.toUpperCase();
  const blacks = b => b.filter(p => p && !isW(p)).length;

  // Ist die weiße Figur nach dem schwarzen Schlag auf `to` beschützt?
  function defendedAfter(b, from, to) {
    const n = b.slice(); n[to] = n[from]; n[from] = '';
    return legalMoves(mk(n, 'w')).some(m => m.to === to);
  }
  // Schläge, die sich für Schwarz lohnen (wertvollstes Opfer zuerst)
  function blackGains(b) {
    return legalMoves(mk(b, 'b')).filter(m => m.cap && (!defendedAfter(b, m.from, m.to) || val(m.cap) > val(m.piece)))
      .sort((x, y) => val(y.cap) - val(x.cap) || val(x.piece) - val(y.piece));
  }
  function applyMove(b, from, to) {
    const n = b.slice(); let p = n[from];
    if (p === 'P' && (to >> 3) === 7) p = 'Q';
    if (p === 'p' && (to >> 3) === 0) p = 'q';
    n[to] = p; n[from] = ''; return n;
  }
  // Löser wie in tools/gen-k2.js, mit Rechenbudget (für den grünen Tipp-Pfeil)
  function solve(b, maxDepth, budget = 60000) {
    const memo = new Map(); let nodes = 0;
    function dfs(b, d) {
      if (!blacks(b)) return [];
      if (d === 0 || ++nodes > budget) return null;
      const k = b.join(',') + d;
      if (memo.has(k)) return memo.get(k);
      let best = null;
      const ms = legalMoves(mk(b, 'w')).filter(m => !m.promo || m.promo === 'q').sort((x, y) => (y.cap ? 1 : 0) - (x.cap ? 1 : 0));
      for (const m of ms) {
        const n = applyMove(b, m.from, m.to);
        if (blackGains(n).length) continue;
        const r = dfs(n, d - 1);
        if (r && (!best || r.length + 1 < best.length)) { best = [[m.from, m.to], ...r]; if (best.length === 1) break; }
      }
      memo.set(k, best); return best;
    }
    for (let d = blacks(b); d <= maxDepth; d++) { const r = dfs(b, d); if (r) return r; if (nodes > budget) break; }
    return null;
  }
  const sqn = s => sqName(s), sqi = n => sqIdx(n);

  // Brett-Ansicht mit festen Figuren-Nummern (für flüssige Animation)
  function view(ctx) {
    let b, ids, nid = 1;
    return {
      load(fen) { b = parseFEN(fen).b; ids = b.map(p => (p ? nid++ : null)); },
      get b() { return b; },
      move(from, to) { b = applyMove(b, from, to); const i = ids.slice(); i[to] = i[from]; i[from] = null; ids = i; },
      draw(marks = {}) { const pieces = []; b.forEach((p, q) => { if (p) pieces.push({ id: ids[q], p, sq: q }); }); ctx.board.set({ pieces, marks, items: {} }); }
    };
  }
  function whyText(b0, g) {
    const victim = g.cap, attacker = g.piece;
    if (!defendedAfter(b0, g.from, g.to)) return `Autsch! Schwarz schlägt ${DEIN[victim.toLowerCase()]}. ${ER(victim)} war nicht beschützt.`;
    return `Autsch! ${cap(DER[attacker.toLowerCase()])} (${val(attacker)}) schlägt ${DEIN[victim.toLowerCase()]} (${val(victim)}). Das lohnt sich für Schwarz.`;
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const poolGet = path => path.split('.').reduce((o, k) => o[k], window.K2POOLS);

  // Gemeinsamer Ablauf: Weiß zieht, Schwarz schlägt zurück, wenn es sich lohnt
  function whiteMoveHandler(ctx, V, state, onSafe, onLost) {
    const b = ctx.board;
    function dots(sel) {
      const marks = {};
      if (sel >= 0 && (state.showDots || state.danger)) for (const m of legalMoves(mk(V.b, 'w'))) if (m.from === sel) {
        if (state.danger && blackGains(applyMove(V.b, m.from, m.to)).length) marks[m.to] = 'danger';
        else if (state.showDots || state.danger) marks[m.to] = m.cap ? 'cap' : 'dot';
      }
      Object.assign(marks, state.extraMarks || {});
      V.draw(marks); b.select(sel);
    }
    const whites = () => V.b.map((p, q) => (isW(p) ? q : -1)).filter(q => q >= 0);
    ctx.select(sq => !state.busy && isW(V.b[sq]), (from, to) => legalMoves(mk(V.b, 'w')).some(m => m.from === from && m.to === to),
      () => (!state.busy && whites().length === 1 ? whites()[0] : -1));
    b.on('select', sq => dots(sq));
    b.on('tap', () => {});
    b.on('move', (from, to) => {
      if (state.busy) return;
      if (!isW(V.b[from])) return;
      if (!legalMoves(mk(V.b, 'w')).some(m => m.from === from && m.to === to)) {
        if (isW(V.b[to])) { dots(to); return; }
        const p = V.b[from].toLowerCase();
        if (state.help >= 3) b.arrow(from, to, 'bad', 2000); else { state.showDots = true; ctx.shake(); }
        ctx.say(`So zieht ${DER[p]} nicht.`, 'bad'); dots(from); return;
      }
      const before = V.b;
      V.move(from, to); b.clearArrows(); state.extraMarks = {}; dots(-1);
      const g = blackGains(V.b);
      if (g.length) {
        state.busy = true;
        const after = V.b;
        ctx.later(() => {
          V.move(g[0].from, g[0].to); b.arrow(g[0].from, g[0].to, 'bad', 1800); V.draw({ [g[0].to]: 'bad' });
          ctx.say(whyText(after, g[0]), 'bad');
          onLost(before, from, to);
        }, 550);
        return;
      }
      onSafe(from, to, before);
    });
    return { dots };
  }

  // ---------- Erkennen: Wer wird angegriffen? Wer wird beschützt? Lohnt sich der Tausch? ----------
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  // Zufällige Stellung ohne Könige: weiße und schwarze Figuren, Bauern nicht auf Reihe 1/8
  function randomPos(white, black) {
    const b = Array(64).fill('');
    const free = pawn => { for (;;) { const q = Math.floor(Math.random() * 64); if (!b[q] && (!pawn || ((q >> 3) > 0 && (q >> 3) < 7))) return q; } };
    for (const p of white) b[free(p === 'P')] = p;
    for (const p of black) b[free(p === 'p')] = p;
    return b;
  }
  const attackersOn = (b, q, side) => legalMoves(mk(b, side)).filter(m => m.to === q && m.cap).map(m => m.from);
  function defendersOf(b, q) { // weiße Figuren, die zurückschlagen könnten, wenn Schwarz auf q schlägt
    const n = b.slice(); n[q] = 'p';
    return legalMoves(mk(n, 'w')).filter(m => m.to === q).map(m => m.from);
  }
  const whiteSquares = b => b.map((p, q) => (isW(p) ? q : -1)).filter(q => q >= 0);
  const pickSet = n => shuffle(['Q', 'R', 'R', 'B', 'B', 'N', 'N', 'P', 'P']).slice(0, n).join('');
  const pickBlack = n => shuffle(['r', 'b', 'b', 'n', 'n', 'p', 'p', 'q']).slice(0, n).join('');

  function tapQuiz(ctx, st, gen, judge) {
    const V = view(ctx);
    let k = 0, errors = 0, P, busy = false;
    ctx.select(() => false);
    function load() { P = gen(); V.load(P.fen); busy = false; ctx.board.clearArrows(); V.draw(); ctx.counter(`${k + 1}/${st.runden}`); ctx.say(k === 0 ? st.intro : st.frage); }
    ctx.board.on('tap', q => {
      if (busy) return;
      if (!isW(V.b[q])) { ctx.say('Tippe auf eine weiße Figur.', 'bad'); return; }
      busy = true;
      const r = judge(P, q, V.b);
      if (r.ok) ctx.say(r.text, 'good'); else { errors++; ctx.say(r.text, 'bad'); }
      (r.arrows || []).forEach(([a, c, kind]) => ctx.board.arrow(a, c, kind, 2600));
      V.draw(r.marks || {});
      k++;
      ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, r.ok ? 1700 : 3000);
    });
    ctx.buttons({});
    load();
  }

  TYPES.attacked = (ctx, st) => tapQuiz(ctx, st, () => {
    for (;;) {
      const b = randomPos(pickSet(3), pickBlack(2 + Math.floor(Math.random() * 2)));
      const hit = whiteSquares(b).filter(q => attackersOn(b, q, 'b').length);
      if (hit.length === 1) return { fen: toFEN(mk(b, 'w')), target: hit[0] };
    }
  }, (P, q, b) => {
    const att = attackersOn(b, P.target, 'b');
    const arrows = att.map(a => [a, P.target, 'bad']);
    if (q === P.target) return { ok: true, text: `Richtig! ${cap(DER[b[att[0]].toLowerCase()])} greift ${DEIN[b[q].toLowerCase()]} an.`, arrows, marks: { [q]: 'good' } };
    return { ok: false, text: `Diese Figur ist sicher. Angegriffen wird ${DEIN_NOM[b[P.target].toLowerCase()]}: Der rote Pfeil zeigt, von wem.`, arrows, marks: { [P.target]: 'threat' } };
  });

  TYPES.defended = (ctx, st) => tapQuiz(ctx, st, () => {
    for (;;) {
      const b = randomPos(pickSet(3), pickBlack(2));
      const prot = whiteSquares(b).filter(q => defendersOf(b, q).length);
      if (prot.length === 1 && !whiteSquares(b).some(q => attackersOn(b, q, 'b').length)) return { fen: toFEN(mk(b, 'w')), target: prot[0] };
    }
  }, (P, q, b) => {
    const def = defendersOf(b, P.target);
    const arrows = def.map(a => [a, P.target, 'good']);
    if (q === P.target) return { ok: true, text: `Richtig! ${cap(DER[b[def[0]].toLowerCase()])} beschützt ${DEIN[b[q].toLowerCase()]}. Würde Schwarz ${b[q].toLowerCase() === 'q' ? 'sie' : 'ihn'} schlagen, schlägt Weiß zurück.`, arrows, marks: { [q]: 'good' } };
    return { ok: false, text: `Diese Figur ist nicht beschützt. Beschützt ist ${DEIN_NOM[b[P.target].toLowerCase()]}: Der grüne Pfeil zeigt, von wem.`, arrows, marks: { [P.target]: 'hint' } };
  });

  // Lohnt sich der Tausch? Ein weißer Schlag wird gezeigt: Gewinn, gleich oder Verlust?
  TYPES.trade = (ctx, st) => {
    const V = view(ctx);
    const wanted = shuffle(Array.from({ length: st.runden }, (_, i) => ['gewinn', 'gleich', 'verlust'][i % 3]));
    let k = 0, errors = 0, P;
    ctx.select(() => false);
    function gen(kind) {
      for (let t = 0; t < 20000; t++) {
        const b = randomPos(pickSet(2), pickBlack(3));
        const caps = legalMoves(mk(b, 'w')).filter(m => m.cap);
        for (const m of shuffle(caps)) {
          const after = applyMove(b, m.from, m.to);
          const back = attackersOn(after, m.to, 'b');
          // Kann Weiß nach dem Rückschlag noch einmal schlagen, stimmt „Schlag und Rückschlag“ nicht mehr (Fable K4): verwerfen
          if (back.some(r => attackersOn(applyMove(after, r, m.to), m.to, 'w').length)) continue;
          const net = back.length ? WERT[m.cap.toLowerCase()] - WERT[m.piece.toLowerCase()] : WERT[m.cap.toLowerCase()];
          const res = !back.length || net > 0 ? 'gewinn' : net === 0 ? 'gleich' : 'verlust';
          if (res === kind) return { fen: toFEN(mk(b, 'w')), m, back: back[0], res, net };
        }
      }
    }
    function load() {
      P = gen(wanted[k]); V.load(P.fen); ctx.board.clearArrows(); V.draw({ [P.m.from]: 'hint' });
      ctx.board.arrow(P.m.from, P.m.to, 'good');
      ctx.counter(`${k + 1}/${st.runden}`);
      ctx.say(k === 0 ? st.intro : 'Lohnt sich dieser Schlag?');
      const e = ctx.tray('<button class="btn" data-v="gewinn" style="width:auto;height:auto">Gewinn</button><button class="btn" data-v="gleich" style="width:auto;height:auto">Gleich</button><button class="btn" data-v="verlust" style="width:auto;height:auto">Verlust</button>');
      e.querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => answer(x.dataset.v)));
    }
    function answer(v) {
      ctx.tray(null);
      const a = P.m.piece.toLowerCase(), c = P.m.cap.toLowerCase();
      const DEN = { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame' };
      let why = `${cap(DER[a])} (${WERT[a]}) schlägt ${DEN[c]} (${WERT[c]}).`;
      if (P.back == null) why += ' Schwarz kann nicht zurückschlagen: Gewinn!';
      else why += ` Schwarz schlägt zurück. ${WERT[c]} gegen ${WERT[a]}: ${P.res === 'gewinn' ? 'trotzdem Gewinn' : P.res === 'gleich' ? 'ein gleicher Tausch' : 'Verlust'}.`;
      if (P.back != null) { V.move(P.m.from, P.m.to); V.draw(); ctx.board.arrow(P.back, P.m.to, 'bad', 2600); }
      if (v === P.res) ctx.say('Richtig! ' + why, 'good'); else { errors++; ctx.say('Nicht ganz. ' + why, 'bad'); }
      k++;
      ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, v === P.res ? 2600 : 3800);
    }
    ctx.buttons({});
    load();
  };

  // ---------- Was ist mehr wert? ----------
  TYPES.values = (ctx, st) => {
    ctx.showBoard(false);
    const kinds = ['p', 'n', 'b', 'r', 'q'];
    const rounds = [];
    while (rounds.length < st.runden) {
      const a = pick(kinds), c = pick(kinds);
      if (a === c) continue;
      if ((val(a) === val(c)) && rounds.filter(r => val(r[0]) === val(r[1])).length >= 1) continue;
      rounds.push([a, c]);
    }
    let k = 0, errors = 0;
    const table = '<div style="width:100%;text-align:center;color:var(--muted);margin-top:10px">Bauer 1 · Springer 3 · Läufer 3 · Turm 5 · Dame 9</div>';
    function show() {
      const [a, c] = rounds[k];
      ctx.counter(`${k + 1}/${rounds.length}`);
      const e = ctx.tray(`<button data-v="a" style="width:110px;height:110px;background-image:url('${PIECE_IMG[a.toUpperCase()]}')" aria-label="${NAME[a]}"></button>
        <button data-v="c" style="width:110px;height:110px;background-image:url('${PIECE_IMG[c.toUpperCase()]}')" aria-label="${NAME[c]}"></button>
        <div style="width:100%;display:flex;justify-content:center;margin-top:8px"><button class="btn" data-v="=" style="width:auto;height:auto">Gleich viel</button></div>${k < 3 ? table : ''}`);
      ctx.say(k === 0 ? st.intro + ' Welche Figur ist mehr wert?' : 'Welche Figur ist mehr wert?');
      e.querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => answer(x.dataset.v)));
    }
    function answer(v) {
      const [a, c] = rounds[k];
      const right = val(a) > val(c) ? 'a' : val(a) < val(c) ? 'c' : '=';
      const info = `${NAME[a]} ${val(a)}, ${NAME[c]} ${val(c)}.`;
      if (v === right) { ctx.say('Richtig! ' + info, 'good'); }
      else { errors++; ctx.say('Nicht ganz: ' + info, 'bad'); }
      ctx.tray(null);
      k++;
      ctx.later(() => { if (k < rounds.length) show(); else ctx.finish(...CA.quizResult(errors, rounds.length)); }, v === right ? 1100 : 2200);
    }
    ctx.buttons({});
    show();
  };

  // ---------- Vorsicht! / Armee gegen Armee ----------
  TYPES.guard = (ctx, st) => {
    const V = view(ctx);
    const benutzt = new Set(); // dieselbe Aufgabe nicht zweimal in einem Durchlauf (Fable S11)
    const list = st.aufgaben.map(path => { const pool = poolGet(path), frei = pool.filter(a => !benutzt.has(a.fen)), a = pick(frei.length ? frei : pool); benutzt.add(a.fen); return a; });
    let k = 0, hearts = CA.VERSUCHE, lost = 0, failed = false, tipUsed = 0, P, lastK = -1;
    const pfeilIn = new Set();
    let schritt = 0, aufWeg = true; // Solange das Kind dem geprüften Lösungsweg folgt, kommt der Tipp ohne Rechnen von dort
    const state = { busy: false, showDots: st.help === 1, danger: false, help: st.help };
    function load(text) {
      if (k !== lastK) { lastK = k; hearts = CA.VERSUCHE; ctx.hearts(hearts); } // neue Aufgabe: Versuche wieder voll
      schritt = 0; aufWeg = true;
      P = list[k]; V.load(P.fen); state.busy = false; state.showDots = st.help === 1; state.danger = false; state.extraMarks = {};
      ctx.counter(`${k + 1}/${list.length}`);
      H.dots(-1);
      ctx.say(text || (k === 0 ? st.intro : `Schlag alle ${blacks(V.b)} schwarzen Figuren.`));
    }
    const H = whiteMoveHandler(ctx, V, state, (from, to) => {
      if (aufWeg && P.loesung[schritt] && P.loesung[schritt].slice(0, 4) === sqn(from) + sqn(to)) schritt++; else aufWeg = false;
      const n = blacks(V.b);
      if (!n) {
        k++; state.busy = true; ctx.say('Alle geschlagen!', 'good');
        if (k < list.length) ctx.later(() => load(), 1000);
        else {
          const stars = CA.pfeilDeckel(failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (tipUsed > 2 ? 1 : 0)), pfeilIn);
          ctx.later(() => ctx.finish(stars, lost ? `${lost} ${lost === 1 ? 'Figur' : 'Figuren'} verloren.` : 'Keine einzige Figur verloren!'), 600);
        }
        return;
      }
      ctx.say(`Gut! Noch ${n}.`);
    }, async () => {
      hearts--; lost++; ctx.hearts(hearts);
      if (!await ctx.wait(2200)) return;
      if (hearts <= 0) {
        failed = true; load('Schau zu, so geht es:'); state.busy = true;
        for (const mv of P.loesung) {
          const f = sqi(mv.slice(0, 2)), t = sqi(mv.slice(2, 4));
          ctx.board.arrow(f, t, 'good', 800); if (!await ctx.wait(900)) return; V.move(f, t); V.draw();
          if (!await ctx.wait(400)) return;
        }
        if (!await ctx.wait(800)) return;
        hearts = CA.VERSUCHE; ctx.hearts(hearts); load('Jetzt du! Gleiche Aufgabe.');
        return;
      }
      load('Noch mal von vorn.');
    });
    ctx.buttons({
      tip: () => {
        if (state.busy) return;
        tipUsed++;
        if (!state.danger) { state.danger = true; ctx.say('Tippe auf eine Figur: Rote Punkte sind gefährlich, dort wird sie geschlagen.'); H.dots(ctx.board.selected); return; }
        // Auf dem Lösungsweg: nächsten Zug von dort (sofort). Sonst kurz suchen, mit kleinem Budget (Fable K3: Einfrieren).
        let zug = null;
        if (aufWeg && P.loesung[schritt]) { const mv = P.loesung[schritt]; zug = [sqi(mv.slice(0, 2)), sqi(mv.slice(2, 4))]; }
        else { const sol = solve(V.b, blacks(V.b) + 2, 6000); if (sol) zug = sol[0]; }
        if (zug) { pfeilIn.add(k); ctx.board.arrow(zug[0], zug[1], 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
        else ctx.say('Von hier finde ich keinen sicheren Weg. Tippe auf „Neu“ und dann noch einmal auf „Tipp“: Dann zeige ich dir den Weg von Anfang an.', 'bad');
      },
      restart: () => { if (!state.busy) load('Neu aufgebaut.'); }
    });
    load();
  };

  // ---------- In Sicherheit! ----------
  TYPES.safe = (ctx, st) => {
    const V = view(ctx);
    const list = shuffle(window.K2POOLS.sicher).slice(0, st.anzahl);
    let k = 0, hearts = CA.VERSUCHE, lost = 0, failed = false, tipUsed = 0, P, threat, lastK = -1;
    const state = { busy: false, showDots: false, danger: false, help: 2 };
    function showThreat() { ctx.board.clearArrows(); ctx.board.arrow(threat[0], threat[1], 'bad'); }
    function load(text) {
      if (k !== lastK) { lastK = k; hearts = CA.VERSUCHE; ctx.hearts(hearts); }
      P = list[k]; V.load(P.fen); threat = [sqi(P.droht.slice(0, 2)), sqi(P.droht.slice(2, 4))];
      state.busy = false; state.showDots = false; state.danger = false; state.extraMarks = { [threat[1]]: 'threat' };
      ctx.counter(`${k + 1}/${list.length}`); H.dots(-1); showThreat();
      ctx.say(text || (k === 0 ? st.intro : `${cap(DER[V.b[threat[1]].toLowerCase()])} wird angegriffen! Rette ${V.b[threat[1]].toLowerCase() === 'q' ? 'sie' : 'ihn'}.`));
    }
    const H = whiteMoveHandler(ctx, V, state, (from, to, before) => {
      k++; state.busy = true;
      ctx.say(to === threat[0] ? 'Sicher! Du hast den Angreifer geschlagen.' : from === threat[1] ? 'Sicher! Gut weggezogen.' : 'Sicher! Deine Figur ist jetzt beschützt.', 'good');
      if (k < list.length) ctx.later(() => load(), 1100);
      else ctx.later(() => ctx.finish(failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (tipUsed > 3 ? 1 : 0)), lost ? `${lost} ${lost === 1 ? 'Figur' : 'Figuren'} verloren.` : 'Alles gerettet!'), 600);
    }, async () => {
      hearts--; lost++; ctx.hearts(hearts);
      if (!await ctx.wait(2200)) return;
      if (hearts <= 0) {
        failed = true; load('Schau zu:'); state.busy = true;
        const g = P.gut[0]; ctx.board.arrow(sqi(g.slice(0, 2)), sqi(g.slice(2, 4)), 'good', 2200);
        if (!await ctx.wait(2400)) return;
        hearts = CA.VERSUCHE; ctx.hearts(hearts); load('Jetzt du!');
        return;
      }
      load('Noch mal. Achte auf den roten Pfeil.');
    });
    ctx.buttons({
      tip: () => {
        if (state.busy) return;
        tipUsed++;
        if (!state.danger) { state.danger = true; ctx.board.select(threat[1]); H.dots(threat[1]); showThreat(); ctx.say('Rote Punkte sind gefährlich. Du kannst auch eine andere Figur zum Beschützen holen.'); return; }
        const g = pick(P.gut); ctx.board.arrow(sqi(g.slice(0, 2)), sqi(g.slice(2, 4)), 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.');
      },
      restart: () => { if (!state.busy) load(); }
    });
    load();
  };

  // ---------- Kann ich das? (Kapitel 2) ----------
  TYPES.boss2 = (ctx, st) => {
    // Prüfung (seit 1.12.2026): Der erste Zug zählt, keine Herzen, 5 von 6 richtig zum Bestehen.
    const V = view(ctx);
    const list = shuffle([
      ...shuffle(window.K2POOLS.boss).slice(0, 3).map(x => ({ ...x, art: 'schlag' })),
      ...shuffle(window.K2POOLS.sicher).slice(0, 3).map(x => ({ ...x, art: 'sicher' }))
    ]);
    let k = 0, P;
    const results = [];
    const state = { busy: false, showDots: false, danger: false, help: 3 };
    ctx.score(results, list.length);
    function load(text) {
      P = list[k]; V.load(P.fen); state.busy = false; state.extraMarks = {};
      ctx.counter(`${k + 1}/${list.length}`);
      if (P.art === 'sicher') { const t = sqi(P.droht.slice(2, 4)); state.extraMarks = { [t]: 'threat' }; H.dots(-1); ctx.board.arrow(sqi(P.droht.slice(0, 2)), t, 'bad'); }
      else H.dots(-1);
      ctx.say(text || (P.art === 'sicher' ? 'Rette deine angegriffene Figur!' : 'Schlag eine Figur, ohne eine eigene zu verlieren.'));
    }
    function next() { k++; if (k < list.length) load(); else CA.examEnd(ctx, st, { results, bossText: 'Kapitel 2 geschafft!', nachtraining: { schlag: ['k2-vorsicht1', 'k2-tausch'], sicher: ['k2-sicher', 'k2-beschuetzt'] } }); }
    async function miss(text) {
      state.busy = true; if (text) ctx.say(text, 'bad');
      results.push({ ok: false, art: P.art }); ctx.score(results, list.length);
      if (!await ctx.wait(2000)) return;
      V.load(P.fen); H.dots(-1);
      const g = P.gut[0]; ctx.board.arrow(sqi(g.slice(0, 2)), sqi(g.slice(2, 4)), 'good', 2200);
      ctx.say('So wäre es gegangen. Weiter mit der nächsten Aufgabe.');
      if (!await ctx.wait(2600)) return;
      next();
    }
    const H = whiteMoveHandler(ctx, V, state, (from, to, before) => {
      if (P.art === 'schlag' && !before[to]) { miss('Das war kein Schlag. Gesucht war ein sicherer Schlag.'); return; }
      state.busy = true; ctx.say('Richtig!', 'good');
      results.push({ ok: true }); ctx.score(results, list.length);
      ctx.later(next, 900);
    }, () => miss(null));
    ctx.buttons({});
    load();
    ctx.say(st.intro + ' ' + (P.art === 'sicher' ? 'Rette deine angegriffene Figur!' : 'Schlag eine Figur, ohne eine eigene zu verlieren.'));
  };

  // ---------- Angreifen ohne Gefahr (Suchin: „Angriff auf eine gegnerische Figur“, „Kontrollfeld erobern“) ----------
  // modus 'figur': Ziel ist eine schlafende schwarze Figur. Greif sie an, von einem Feld, auf dem sie dich nicht schlagen kann.
  // modus 'feld': Ziel ist die Zielscheibe, schwarze Wachen passen auf. Greif die Zielscheibe von einem sicheren Feld an.
  // Auf ein angegriffenes Feld darf die Figur nie ziehen, auch nicht unterwegs.
  const union = (...xs) => { const o = new Set(); xs.forEach(x => x.forEach(q => o.add(q))); return o; };
  function aimWorld(P) {
    const gq = new Set(P.guards.keys()), walls = new Set(P.walls);
    const danger = new Set();
    P.guards.forEach((t, q) => { const others = new Set([...gq].filter(x => x !== q)); for (const x of soloMoves(t, q, union(walls, others), new Set())) danger.add(x); });
    const blk = union(walls, gq); if (P.modus === 'feld') blk.add(P.target);
    const atk = new Set(gq); atk.delete(P.target);
    const goals = soloMoves(P.piece, P.target, union(walls, atk), new Set()).filter(q => !danger.has(q) && !blk.has(q));
    return { danger, blk, goals: new Set(goals) };
  }
  function aimPath(P, W, from) {
    const prev = new Map([[from, -1]]); let fr = [from];
    while (fr.length) { const nx = [];
      for (const q of fr) { if (W.goals.has(q)) { const path = []; for (let x = q; x !== -1; x = prev.get(x)) path.unshift(x); return path; }
        for (const t of soloMoves(P.piece, q, W.blk, new Set())) if (!W.danger.has(t) && !prev.has(t)) { prev.set(t, q); nx.push(t); } }
      fr = nx; }
    return null;
  }
  function aimGenerate(piece, foes, modus, nWalls, minM, maxM) {
    for (let tries = 0; tries < 20000; tries++) {
      const used = new Set(), take = () => { let q; do q = Math.floor(Math.random() * 64); while (used.has(q)); used.add(q); return q; };
      const start = take(), target = take(), guards = new Map(), walls = [];
      if (modus === 'figur') guards.set(target, foes[0]); else for (const t of foes) guards.set(take(), t);
      for (let i = 0; i < nWalls; i++) walls.push(take());
      const P = { piece, modus, start, target, walls, guards };
      const W = aimWorld(P);
      if (W.danger.has(start) || W.goals.has(start)) continue;
      const path = aimPath(P, W, start);
      if (path && path.length - 1 >= minM && path.length - 1 <= maxM) return { ...P, moves: path.length - 1 };
    }
    return null;
  }
  TYPES.aim = (ctx, st) => {
    const b = ctx.board, figur = st.modus === 'figur';
    let k = 0, extra = 0, errors = 0, P, W, pos, moves = 0, showDots = false, busy = false, tips = 0;
    const AKK = { q: 'die Dame', r: 'den Turm', b: 'den Läufer', n: 'den Springer', p: 'den Bauern', k: 'den König' };
    function draw(extraMarks) {
      const items = {}; P.walls.forEach(w => items[w] = 'wall'); if (!figur) items[P.target] = 'target';
      const pieces = [{ id: 1, p: P.piece.toUpperCase(), sq: pos }]; P.guards.forEach((t, q) => pieces.push({ id: 100 + q, p: t, sq: q }));
      const marks = { ...(extraMarks || {}) };
      if (showDots) for (const t of soloMoves(P.piece, pos, W.blk, new Set())) marks[t] = W.danger.has(t) ? 'danger' : marks[t] || 'dot';
      b.set({ pieces, items, marks }); b.select(pos);
    }
    function load() {
      const [pc, foes] = st.runden[k];
      P = aimGenerate(pc, foes, st.modus, k < 2 ? 2 : 3, k < 2 ? 1 : 2, k < 2 ? 2 : 3) || aimGenerate(pc, foes, st.modus, 0, 1, 4);
      W = aimWorld(P); pos = P.start; moves = 0; busy = false; showDots = st.help === 1;
      ctx.counter(`${k + 1}/${st.runden.length}`); draw();
      const wen = figur ? AKK[P.guards.get(P.target)].replace('den', 'den schwarzen').replace('die', 'die schwarze') : 'die Zielscheibe';
      ctx.say(k === 0 ? st.intro : `Greif ${wen} an, ohne dass du geschlagen werden kannst.`);
    }
    ctx.select(q => q === pos && !busy, null, () => (busy ? -1 : pos));
    b.on('tap', () => {});
    b.on('move', (from, to) => {
      if (busy || from !== pos) return;
      if (!figur && to === P.target) { ctx.shake(); ctx.say('Nicht draufziehen! Stell dich so hin, dass du die Zielscheibe angreifst.', 'bad'); b.select(pos); return; }
      if (!soloMoves(P.piece, pos, W.blk, new Set()).includes(to)) { showDots = true; ctx.shake(); ctx.say(P.guards.has(to) ? 'Nicht schlagen, nur angreifen!' : `So zieht ${DER[P.piece]} nicht.`, 'bad'); draw(); return; }
      if (W.danger.has(to)) {
        errors++; ctx.shake(); b.flash(to, 'bad', 900);
        const by = [...P.guards].find(([q, t]) => soloMoves(t, q, union(new Set(P.walls), new Set([...P.guards.keys()].filter(x => x !== q))), new Set()).includes(to));
        if (by) b.arrow(by[0], to, 'bad', 2000);
        ctx.say(`Vorsicht! Dort würde ${NAME_NOM(by ? by[1] : 'p')} dich schlagen.`, 'bad'); b.select(pos); return;
      }
      pos = to; moves++; b.clearArrows(); draw();
      if (W.goals.has(pos)) {
        busy = true; extra += Math.max(0, moves - P.moves); k++;
        b.arrow(pos, P.target, 'bad', 1500); b.flash(P.target, 'bad', 900);
        ctx.say(figur ? 'Angriff! Und sie kann dich nicht schlagen.' : 'Das Feld gehört dir! Und keine Wache kann dich schlagen.', 'good');
        if (k < st.runden.length) ctx.later(load, 1400);
        else ctx.later(() => { const bad = extra + errors; ctx.finish(Math.max(1, (bad === 0 ? 3 : bad <= 3 ? 2 : 1) - (tips > 3 ? 1 : 0)), bad === 0 ? 'Immer sicher und auf dem kürzesten Weg!' : `${errors} ${errors === 1 ? 'gefährlicher Zug' : 'gefährliche Züge'}, ${extra} ${extra === 1 ? 'Umweg' : 'Umwege'}.`); }, 1400);
        return;
      }
      ctx.say(figur ? 'Noch greifst du sie nicht an.' : 'Noch greifst du die Zielscheibe nicht an.');
    });
    const NAME_NOM = t => ({ q: 'die schwarze Dame', r: 'der schwarze Turm', b: 'der schwarze Läufer', n: 'der schwarze Springer', p: 'ein schwarzer Bauer', k: 'der schwarze König' })[t];
    ctx.buttons({
      tip: () => {
        if (busy) return; tips++;
        if (!showDots) { showDots = true; const m = {}; W.goals.forEach(q => m[q] = 'hint'); draw(m); ctx.say('Grün: Von dort greifst du an und bist sicher. Rote Punkte: Dort würdest du geschlagen.'); return; }
        const path = aimPath(P, W, pos);
        if (path && path.length > 1) { b.arrow(path[0], path[1], 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: () => { if (!busy) { pos = P.start; moves = 0; draw(); } }
    });
    load();
  };

  CA.k2 = { blackGains, solve, defendedAfter, view, aimGenerate, aimWorld, aimPath };
})();
