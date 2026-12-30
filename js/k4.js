// ===== Kapitel 4: Schach – Stationsarten =====
// attack (Ziel angreifen), checkquiz (Schach oder nicht?), givecheck (Schach geben, auch Blitz),
// escape (aus dem Schach, auch „alle Wege“ und Blitz), special (Rochade, en passant), boss4 (Prüfung).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { DER, pick, shuffle, S } = CA;
  const uci = m => sqName(m.from) + sqName(m.to);
  const isW = p => p && p === p.toUpperCase();
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // Stellung mit festen Figuren-Nummern; kann Rochade und en passant
  function position(ctx) {
    let s, ids, nid = 1;
    const api = {
      load(fen) { s = parseFEN(fen); ids = s.b.map(p => (p ? nid++ : null)); },
      get s() { return s; },
      apply(m) {
        const i = ids.slice(); i[m.to] = i[m.from]; i[m.from] = null;
        if (m.ep) i[m.to + (s.turn === 'w' ? -8 : 8)] = null;
        if (m.castle === 'k') { i[m.to - 1] = i[m.to + 1]; i[m.to + 1] = null; }
        if (m.castle === 'q') { i[m.to + 1] = i[m.to - 2]; i[m.to - 2] = null; }
        ids = i; s = makeMove(s, m);
      },
      draw(marks = {}, sel = -1) {
        const pieces = []; s.b.forEach((p, q) => { if (p) pieces.push({ id: ids[q], p, sq: q }); });
        const mk = { ...marks };
        const k = s.b.indexOf(s.turn === 'w' ? 'K' : 'k'); if (k >= 0 && inCheck(s)) mk[k] = ((mk[k] || '') + ' threat').trim();
        ctx.board.set({ pieces, marks: mk, items: {} }); ctx.board.select(sel);
      }
    };
    return api;
  }
  // Warum ist ein Zug nicht erlaubt?
  function whyIllegal(s, from, to) {
    const p = s.b[from];
    const pseudo = pseudoMoves(s).some(m => m.from === from && m.to === to);
    if (pseudo) return inCheck(s) ? 'Dein König steht dann immer noch im Schach!' : 'Dann steht dein König im Schach!';
    if (p && p.toLowerCase() === 'k' && Math.abs(to - from) === 2) return 'Der König geht hier nur einen Schritt weit.';
    return `So zieht ${DER[p.toLowerCase()]} nicht.`;
  }

  // ---------- Königs-Lupe ----------
  // Hell bleibt der König mit seinen Nachbarfeldern; jedes Nachbarfeld bekommt ein Zeichen:
  // frei (König dürfte hin), weg (angegriffen/gedeckt), voll (eigene Figur steht dort).
  function kingLens(s, color) {
    const K = color === 'w' ? 'K' : 'k', kq = s.b.indexOf(K);
    if (kq < 0) return null;
    const sqs = new Set([kq]), marks = {};
    const ok = new Set(legalMoves({ ...s, turn: color, ep: -1, castle: '' }).filter(m => m.from === kq && !m.castle).map(m => m.to));
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
      const f = (kq & 7) + df, r = (kq >> 3) + dr;
      if (!(df || dr) || f < 0 || f > 7 || r < 0 || r > 7) continue;
      const q = r * 8 + f, p = s.b[q]; sqs.add(q);
      marks[q] = ok.has(q) ? 'frei' : p && (color === 'w' ? p === p.toUpperCase() : p === p.toLowerCase()) ? 'voll' : 'weg';
    }
    return { sqs, marks, n: ok.size };
  }
  const lensText = n => n === 0 ? 'Die Lupe zeigt: Der König hat kein freies Feld mehr (✗ angegriffen, grau besetzt). Jetzt brauchst du ein Schach, gegen das Schwarz nichts tun kann.'
    : `Die Lupe zeigt: Der König hat noch ${n} ${n === 1 ? 'freies Feld' : 'freie Felder'} (grün ✓). Dein Mattzug muss Schach geben und ${n === 1 ? 'dieses Feld' : 'alle grünen Felder'} wegnehmen.`;

  // ---------- Gemeinsamer Ablauf für Stellungsaufgaben ----------
  // cfg: make(k) → Aufgabe {fen, …}; judge(P, m, before, after) → {ok, text, heart, again}; task(P) → Auftrag;
  //      solution(P, s) → Zug als uci; tip1(P, s) → {marks, text}; count; blitz (Sekunden); illegalHeart
  function series(ctx, st, cfg) {
    const pos = position(ctx), b = ctx.board;
    let k = 0, hearts = CA.VERSUCHE, lost = 0, failed = false, tips = 0, busy = true, P, sel = -1, showDots = false, timeUp = false, rescued = false, leben = 9;
    const blitz = cfg.blitz, exam = !!cfg.boss, results = [];
    const pfeilIn = new Set(); // Aufgaben, in denen der Lösungspfeil kam
    // Prüfung: Der erste Versuch zählt, keine Herzen, keine Wiederholung derselben Stellung (seit 1.12.2026)
    if (exam) ctx.score(results, cfg.count); else if (blitz) ctx.leben(leben);
    const zwischenGezeigt = new Set();
    function load(text) {
      // cfg.zwischen(k): eine Vorführung mitten in der Serie (z. B. Todeskuss: jetzt beschützt der Läufer), einmal je Aufgabe
      if (cfg.zwischen && !zwischenGezeigt.has(k)) {
        const v = cfg.zwischen(k); zwischenGezeigt.add(k);
        // Johannes 14.12.: Nach der Zwischen-Vorführung reagierte das Brett nicht mehr, weil die Vorführung die Auswahl
        // abschaltet. Darum danach die Auswahl der Serie wieder einschalten.
        if (v) { busy = true; b.clearArrows(); ctx.tray(null); v.then(ok => { if (ok && ctx.alive()) { waehlen(); load(text); } }); return; }
      }
      if (!exam && !blitz) { hearts = CA.VERSUCHE; ctx.hearts(hearts); } // jede Aufgabe: drei Versuche
      P = cfg.make(k); pos.load(P.fen); busy = false; sel = -1; showDots = false; rescued = false; b.clearArrows(); ctx.tray(null); b.set({ lens: null });
      if (!blitz) ctx.counter(`${k + 1}/${cfg.count}`);
      pos.draw();
      ctx.say(text || cfg.task(P, k));
    }
    function dots(q) {
      sel = q; const marks = {};
      if (q >= 0 && showDots) for (const m of legalMoves(pos.s)) if (m.from === q) marks[m.to] = m.cap ? 'cap' : 'dot';
      pos.draw(marks, q);
    }
    const waehlen = () => ctx.select(q => !busy && isW(pos.s.b[q]), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    waehlen();
    b.on('select', q => dots(q));
    b.on('tap', () => {});
    async function examMiss(text, arrow) {
      busy = true; ctx.say(text, 'bad');
      if (arrow) b.arrow(arrow[0], arrow[1], 'bad', 1500);
      results.push({ ok: false, art: cfg.art ? cfg.art(P) : null }); ctx.score(results, cfg.count);
      if (!await ctx.wait(1700)) return;
      pos.load(P.fen); pos.draw();
      const sol = cfg.solution(P, pos.s);
      if (sol) b.arrow(S(sol.slice(0, 2)), S(sol.slice(2, 4)), 'good', 2400);
      ctx.say('So wäre es gegangen. Weiter mit der nächsten Aufgabe.');
      if (!await ctx.wait(2600)) return;
      next();
    }
    function next() {
      k++;
      if (k < cfg.count) { load(); return; }
      if (exam && cfg.onExamEnd) cfg.onExamEnd(results); // Prüfung in Teilen (Mattturm): der Aufrufer wertet aus
      else if (exam) CA.examEnd(ctx, st, { results, nachtraining: cfg.nachtraining, bossText: cfg.bossText });
    }
    async function fail(text, heart, arrow) {
      if (exam) return examMiss(text, arrow);
      busy = true; ctx.say(text, 'bad');
      if (arrow) b.arrow(arrow[0], arrow[1], 'bad', 1800);
      if (heart && !blitz) { hearts--; lost++; ctx.hearts(hearts); }
      if (heart && blitz) { leben--; ctx.leben(leben); if (leben <= 0) { blitzEnde('Alle 9 Leben verbraucht! '); return; } }
      if (!await ctx.wait(1600)) return;
      if (!blitz && hearts <= 0 && cfg.lensRescue && !cfg.boss && !rescued) {
        // Erst die Lupe als Hilfe (Suchins „Brettausschnitt“), die Lösung erst beim nächsten Mal
        failed = true; rescued = true; pos.load(P.fen);
        const L = kingLens(pos.s, cfg.lensRescue); b.set({ lens: L }); pos.draw();
        ctx.say('Drei Fehlversuche? Ich leihe dir meine Lupe. ' + lensText(L.n));
        if (!await ctx.wait(3200)) return;
        hearts = CA.VERSUCHE; ctx.hearts(hearts); busy = false; return;
      }
      if (!blitz && hearts <= 0) {
        failed = true; pos.load(P.fen); pos.draw();
        const sol = cfg.solution(P, pos.s);
        ctx.say('Schau, so geht es:');
        if (sol) b.arrow(S(sol.slice(0, 2)), S(sol.slice(2, 4)), 'good', 2200);
        if (!await ctx.wait(2400)) return;
        hearts = CA.VERSUCHE; ctx.hearts(hearts);
      }
      pos.load(P.fen); busy = false; pos.draw(); ctx.say(cfg.task(P, k));
    }
    function success(text, mehr = 0) { // mehr: so viele ms länger warten (Mattturm: der König kullert vom Brett)
      busy = true; ctx.say(text, 'good');
      if (exam) { results.push({ ok: true }); ctx.score(results, cfg.count); ctx.later(next, 1100 + mehr); return; }
      k++;
      if (blitz) { ctx.counter('⚡ ' + k); ctx.later(() => { if (!timeUp) load(); }, 450); return; }
      if (k < cfg.count) { ctx.later(() => load(), 1100 + mehr); return; }
      ctx.later(() => {
        if (cfg.boss) { if (failed) ctx.finish(0, 'Du hast alle Pfoten verbraucht. Übe noch ein bisschen und versuch es dann noch mal!'); else ctx.finish(hearts === 5 ? 3 : hearts >= 3 ? 2 : 1, cfg.bossText || 'Geschafft!'); return; }
        const stars = CA.pfeilDeckel(failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (tips > 3 ? 1 : 0)), pfeilIn);
        ctx.finish(stars, lost ? `${lost} ${lost === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Kein einziger Fehlversuch!');
      }, 900 + mehr);
    }
    b.on('move', (from, to) => {
      if (busy || !isW(pos.s.b[from])) return;
      const ms = legalMoves(pos.s).filter(m => m.from === from && m.to === to);
      if (!ms.length) {
        if (isW(pos.s.b[to])) { dots(to); return; }
        const text = whyIllegal(pos.s, from, to);
        const kingIssue = text.includes('König steht') || text.includes('steht dein König');
        if (kingIssue) {
          const n = makeMove(pos.s, pseudoMoves(pos.s).find(m => m.from === from && m.to === to));
          const kq = n.b.indexOf('K'), att = pseudoMoves({ ...n, turn: 'b', ep: -1 }).find(m => m.to === kq);
          if (cfg.illegalHeart) { fail(text, true, att ? [att.from, kq] : null); return; }
          if (att) b.arrow(att.from, kq, 'bad', 1800);
        } else { if (!exam) showDots = true; ctx.shake(); } // in Prüfungen nie die Lösungspunkte einschalten (Fable W5)
        ctx.say(text, 'bad'); dots(from); return;
      }
      if (ms.length > 1 && ms[0].promo) {
        // Umwandlung: Das Kind wählt die Figur
        busy = true; ctx.say('Dein Bauer kommt an! In welche Figur soll er sich verwandeln?');
        const e = ctx.tray(['q', 'r', 'b', 'n'].map(t => `<button data-p="${t}" style="background-image:url('${PIECE_IMG[t.toUpperCase()]}')" aria-label="${DER[t].split(' ')[1]}"></button>`).join(''));
        e.querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { ctx.tray(null); busy = false; doMove(ms.find(mm => mm.promo === x.dataset.p)); }));
        return;
      }
      doMove(ms[0]);
    });
    function doMove(m) {
      const before = pos.s; pos.apply(m); pos.draw();
      const r = cfg.judge(P, m, before, pos.s);
      if (r.blitzKing) { const kq = pos.s.b.indexOf('k'); b.flash(kq, 'bad', 600); }
      if (r.ok && r.frage) { ask(r); return; }
      if (r.ok && r.again) { busy = true; ctx.say(r.text, 'good'); ctx.later(() => { pos.load(P.fen); busy = false; pos.draw(); ctx.say(cfg.task(P, k)); }, 1100); return; }
      if (r.ok) { if (cfg.schachRuf && inCheck(pos.s, 'b')) CA.ruf && CA.ruf('Schach!'); success(r.text, r.matt && CA.koenigFaellt ? Math.max(0, CA.koenigFaellt(650) - 800) : 0); return; }
      fail(r.text, r.heart, r.arrow);
    }
    // Nach dem richtigen Zug noch eine Frage (z. B. „Welches Mattbild war das?“). Falsche Antwort kostet kein Herz, zählt aber für die Sterne.
    function ask(r) {
      busy = true; ctx.say(r.text + ' ' + r.frage.text, 'good');
      const e = ctx.tray(r.frage.optionen.map((o, j) => `<button class="btn" data-j="${j}" style="width:auto;height:auto;min-width:110px">${o.label}</button>`).join(''));
      e.querySelectorAll('[data-j]').forEach(x => x.addEventListener('click', () => {
        ctx.tray(null);
        const ok = r.frage.optionen[+x.dataset.j].richtig;
        if (!ok) lost++;
        // Die Erklärung bleibt stehen, bis das Kind auf „Weiter“ tippt (Lesezeit für Fünftklässler)
        const text = (ok ? 'Richtig! ' : 'Nicht ganz. ') + r.frage.erklaerung;
        ctx.say(text, ok ? 'good' : 'bad');
        const w = ctx.tray('<button class="btn primary" style="width:auto;height:auto;min-width:110px">Weiter</button>');
        w.querySelector('button').addEventListener('click', () => { ctx.tray(null); success(text); });
      }));
    }
    ctx.buttons({
      tip: blitz || cfg.boss ? null : () => {
        if (busy) return;
        tips++;
        if (!showDots) { showDots = true; const t = cfg.tip1(P, pos.s); if (t.lens) b.set({ lens: kingLens(pos.s, t.lens) }); pos.draw(t.marks || {}); if (t.arrow) b.arrow(t.arrow[0], t.arrow[1], 'bad', 2500); ctx.say(t.text); return; }
        const sol = cfg.solution(P, pos.s);
        if (sol) { pfeilIn.add(k); b.arrow(S(sol.slice(0, 2)), S(sol.slice(2, 4)), 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: blitz || exam ? null : () => { if (!busy) { pos.load(P.fen); pos.draw(); ctx.say(cfg.task(P, k)); } }
    });
    let stopTick = () => {};
    function blitzEnde(vorwort) {
      if (timeUp) return;
      timeUp = true; busy = true; stopTick();
      const [a, b2, c] = st.sterne; const stars = k >= c ? 3 : k >= b2 ? 2 : k >= a ? 1 : 0;
      ctx.finish(stars, vorwort + `${k} geschafft.` + (stars ? '' : ` Für einen Stern brauchst du ${a}.`));
    }
    async function run() {
      if (blitz) {
        const k0 = await ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p>`, ['Los!']);
        if (k0 < 0 || !ctx.alive()) return;
        const end = Date.now() + blitz * 1000; ctx.counter('⚡ 0');
        const tick = setInterval(() => {
          if (!ctx.alive()) return clearInterval(tick);
          const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
          ctx.timer(left + ' s', left <= 10);
          if (left === 0 && !timeUp) { clearInterval(tick); blitzEnde(''); }
        }, 200);
        stopTick = () => clearInterval(tick);
      }
      if (cfg.vorher && !st.kurz) { if (!await cfg.vorher()) return; }
      load(cfg.firstText || st.intro);
    }
    run();
  }

  // ---------- Ziel angreifen ----------
  TYPES.attack = (ctx, st) => {
    const b = ctx.board;
    let k = 0, extra = 0, P, pos, moves = 0, showDots = st.help === 1, busy = false, tips = 0;
    function draw() {
      const items = { [P.target]: 'target' }; P.walls.forEach(w => items[w] = 'wall');
      const marks = {}; if (showDots) for (const t of soloMoves(P.piece, pos, new Set(P.walls), new Set())) if (t !== P.target) marks[t] = 'dot';
      b.set({ pieces: [{ id: 1, p: P.piece.toUpperCase(), sq: pos }], items, marks }); b.select(pos);
    }
    function load() {
      P = attackTargetGenerate(st.figuren[k], 3, k < 2 ? 1 : 2, 2, Math.random) || attackTargetGenerate(st.figuren[k], 1, 1, 3, Math.random);
      pos = P.start; moves = 0; busy = false; showDots = st.help === 1;
      ctx.counter(`${k + 1}/${st.figuren.length}`); draw();
      ctx.say(k === 0 ? st.intro : `Greif die Zielscheibe mit ${DER[P.piece].replace('der ', 'dem ').replace('die ', 'der ')} an.`);
    }
    ctx.select(q => q === pos && !busy, null, () => (busy ? -1 : pos));
    b.on('move', (from, to) => {
      if (busy || from !== pos) return;
      if (to === P.target) { ctx.shake(); ctx.say('Nicht draufziehen! Stell dich so hin, dass du die Zielscheibe angreifst.', 'bad'); b.select(pos); return; }
      if (!soloMoves(P.piece, pos, new Set(P.walls), new Set()).includes(to)) { showDots = true; ctx.shake(); ctx.say(`So zieht ${DER[P.piece]} nicht.`, 'bad'); draw(); return; }
      pos = to; moves++; b.clearArrows(); draw();
      if (attackSquares(P.piece, P.target, new Set(P.walls)).includes(pos)) {
        busy = true; extra += Math.max(0, moves - P.moves); k++;
        b.arrow(pos, P.target, 'bad', 1500); b.flash(P.target, 'bad', 900); CA.ruf && CA.ruf('Angriff!');
        ctx.say(moves <= P.moves ? 'Angriff! Auf dem kürzesten Weg.' : 'Angriff!', 'good');
        if (k < st.figuren.length) ctx.later(load, 1300);
        else ctx.later(() => ctx.finish(Math.max(1, (extra === 0 ? 3 : extra <= 3 ? 2 : 1) - (tips > 3 ? 1 : 0)), extra === 0 ? 'Immer der kürzeste Weg!' : `${extra} ${extra === 1 ? 'Zug' : 'Züge'} mehr als nötig.`), 1300);
        return;
      }
      ctx.say('Noch greifst du die Zielscheibe nicht an.');
    });
    ctx.buttons({
      tip: () => {
        if (busy) return; tips++;
        const goals = attackSquares(P.piece, P.target, new Set(P.walls)).filter(q => q !== pos);
        if (!showDots) { const marks = {}; goals.forEach(q => marks[q] = 'hint'); b.set({ marks }); b.select(pos); showDots = true; ctx.say('Von den grünen Feldern aus greifst du die Zielscheibe an.'); return; }
        let best = null; for (const g of goals) { const p = shortestPath(P.piece, pos, g, new Set([...P.walls, P.target])); if (p && (!best || p.length < best.length)) best = p; }
        if (best && best.length > 1) { b.arrow(best[0], best[1], 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: () => { if (!busy) { pos = P.start; moves = 0; draw(); } }
    });
    load(); // Die Vorführung ist seit 27.12. ein eigener ▶-Stein (js/app.js, VORFUEHRUNG.angreifen)
  };

  // ---------- Königsjagd (Johannes 27.12.): jeder Zug ein sicheres Schach, der schwarze König läuft jedes Mal weiter ----------
  // Drei Jagden zu je acht Schachs (Dame, Turm und Läufer, Turm und Springer), jede geschaffte Jagd ein Stern; drei Fehler, dann ist er entwischt.
  const JAGD = {
    TEILE: [['Q'], ['R', 'B'], ['R', 'N']], NAME: ['deiner Dame', 'Turm und Läufer', 'Turm und Springer'], JE: 8,
    // sicher = Schach, und Schwarz kann die Figur nicht schlagen
    sicher: s => legalMoves(s).filter(m => { const n = makeMove(s, m); return inCheck(n, 'b') && !legalMoves(n).some(x => x.cap || n.b[x.to]); }),
    // Der König läuft nur dorthin, wo es noch ein sicheres Schach gibt. leicht: viele Möglichkeiten, sonst etwa drei, nur im Notfall eine einzige
    flucht(s, leicht, zurueck) {
      const L = legalMoves(s).filter(m => !s.b[m.to]).map(m => ({ m, n: JAGD.sicher(makeMove(s, m)).length })).filter(x => x.n);
      if (!L.length) return null;
      const w = x => (leicht ? -Math.min(x.n, 5) : Math.abs(x.n - 3) + (x.n === 1 ? 2 : 0)) + (x.m.to === zurueck ? 3 : 0) + Math.random() * 1.5;
      return L.map(x => [w(x), x.m]).sort((a, c) => a[0] - c[0])[0][1];
    },
    start(teil) {
      for (let v = 0; v < 400; v++) {
        const b = Array(64).fill(null), frei = () => { let q; do q = Math.floor(Math.random() * 64); while (b[q]); return q; };
        b[pick([0, 1, 6, 7])] = 'K'; let k; do k = 16 + Math.floor(Math.random() * 40); while (b[k]); b[k] = 'k'; JAGD.TEILE[teil].forEach(p => { b[frei()] = p; });
        const s = { ...parseFEN('8/8/8/8/8/8/8/8 w - - 0 1'), b: b.map(p => p || '') }, S1 = parseFEN(toFEN(s));
        if (!inCheck(S1, 'b') && !inCheck(S1, 'w') && !legalMoves({ ...S1, turn: 'b' }).some(m => S1.b[m.to]) && JAGD.sicher(S1).length >= 2) return toFEN(S1);
      }
      return '8/8/8/3k4/8/8/8/K5Q1 w - - 0 1';
    }
  };
  window.KOENIGSJAGD = JAGD;
  TYPES.koenigsjagd = (ctx, st) => {
    const b = ctx.board, pos = position(ctx), G = JAGD.TEILE.length * JAGD.JE;
    let n = 0, serie = 0, beste = 0, pfoten = CA.VERSUCHE, busy = true, hilfe = 0, letzte = -1, sel = -1;
    const alt = (CA.progress().rekorde || {})[st.id + '-serie'] || 0, teil = () => Math.min(JAGD.TEILE.length - 1, Math.floor(n / JAGD.JE));
    const KRONE = '<svg viewBox="0 0 36 30" aria-hidden="true"><path d="M3 27h30l3-21-9 9-9-14-9 14-9-9z"/></svg>';
    // Tafel: womit gejagt wird, acht Kronen für acht Schachs, dazu Serie und Rekord
    function tafel(voll) {
      const t = teil(), da = voll ? JAGD.JE : n - t * JAGD.JE, r = Math.max(alt, beste);
      ctx.counter(`Jagd ${t + 1}/${JAGD.TEILE.length}`);
      ctx.tray(`<div class="fd-tafel kj-tafel" role="status" aria-label="${da} von ${JAGD.JE} Schachs, Serie ${serie}"><div class="kj-jaeger">${JAGD.TEILE[t].map(p => `<img src="${window.PIECE_IMG[p]}" alt="">`).join('')}</div><div class="kj-kronen">${Array.from({ length: JAGD.JE }, (_, i) => `<i class="${i < da ? 'da' : ''}${i === da - 1 && serie ? ' neu' : ''}">${KRONE}</i>`).join('')}</div><div class="kj-serie"><span>Serie <b>${serie}</b></span><span>Rekord <b>${r}</b></span></div></div>`);
    }
    function zeigen(q = -1, marks = {}) { sel = q; pos.draw(marks, q); }
    function neueJagd(text) { pos.load(JAGD.start(teil())); letzte = -1; hilfe = 0; busy = false; b.clearArrows(); zeigen(); tafel(); ctx.say(text); }
    function ende(vorwort) {
      const sterne = Math.min(3, Math.floor(n / JAGD.JE)), a = CA.rekord(st.id + '-serie', beste);
      ctx.finish(sterne, `${vorwort}${n} ${n === 1 ? 'Schach' : 'Schachs'}, längste Serie: ${beste}.` + (sterne ? '' : ` Für einen Stern brauchst du ${JAGD.JE}.`), beste > a && beste > 1 ? { html: '<p class="kann">Neuer Rekord!</p>' } : {});
    }
    ctx.select(q => !busy && isW(pos.s.b[q]), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => zeigen(q)); b.on('tap', () => {});
    b.on('move', async (from, to) => {
      if (busy || !isW(pos.s.b[from])) return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to);
      if (!m) { if (isW(pos.s.b[to])) { zeigen(to); return; } ctx.shake(); ctx.say(whyIllegal(pos.s, from, to), 'bad'); zeigen(from); return; }
      const vorher = toFEN(pos.s), gut = JAGD.sicher(pos.s).some(x => x.from === from && x.to === to);
      busy = true; b.clearArrows(); ctx.pulse('tip', false); pos.apply(m); zeigen();
      if (!gut) {
        const schach = inCheck(pos.s, 'b'), r = legalMoves(pos.s).find(x => pos.s.b[x.to]);
        serie = 0; pfoten--; ctx.hearts(pfoten); tafel(); if (schach && r) b.arrow(r.from, r.to, 'bad', 1900);
        ctx.say(schach ? 'Schach, aber nicht sicher! Der König kann deine Figur schlagen.' : 'Das ist kein Schach. Greif den schwarzen König an!', 'bad');
        if (!await ctx.wait(2100)) return;
        if (pfoten <= 0) { ende('Der König ist entwischt! '); return; }
        pos.load(vorher); busy = false; zeigen(); ctx.say('Versuch es noch einmal: Gib ein sicheres Schach!'); ctx.pulse('tip'); return;
      }
      n++; hilfe = 0; serie++; beste = Math.max(beste, serie); const fertig = n % JAGD.JE === 0;
      b.flash(pos.s.b.indexOf('k'), 'bad', 600); CA.ruf && CA.ruf('Schach!'); if (!fertig) tafel(); else { n--; tafel(true); n++; }
      if (fertig) {
        ctx.say(n < G ? `Jagd geschafft! Weiter geht es mit ${JAGD.NAME[teil()]}.` : 'Alle drei Jagden geschafft! Der König gibt auf.', 'good');
        if (!await ctx.wait(1900)) return;
        if (n >= G) ende('Du bist ein Meister der Königsjagd! '); else neueJagd(`Jetzt jagst du mit ${JAGD.NAME[teil()]}. Gib ein sicheres Schach!`);
        return;
      }
      ctx.say(serie > 1 ? `Schach! Serie: ${serie}` : 'Schach!', 'good');
      if (!await ctx.wait(650)) return;
      const f = JAGD.flucht(pos.s, n % JAGD.JE < 3, letzte);
      if (!f) { // Matt oder kein Weg mehr mit einem Schach danach
        ctx.say(legalMoves(pos.s).length ? 'Der König rennt aus dem Saal! Such ihn im nächsten.' : 'Der König findet kein Feld mehr! Das heißt Schachmatt. Mehr dazu lernst du im Mattturm.', 'good');
        if (!await ctx.wait(legalMoves(pos.s).length ? 1500 : 2800)) return;
        neueJagd('Da ist er wieder! Gib ein sicheres Schach!'); return;
      }
      letzte = f.from; pos.apply(f); zeigen(); if (!await ctx.wait(350)) return;
      busy = false; ctx.say('Er läuft weg! Hinterher: Gib wieder Schach!');
    });
    ctx.buttons({
      tip: () => {
        if (busy) return; const L = JAGD.sicher(pos.s); if (!L.length) return; hilfe++;
        if (hilfe === 1) { const marks = {}; L.forEach(m => { marks[m.to] = 'hint'; }); zeigen(sel, marks); ctx.say('Auf den grünen Feldern gibt eine deiner Figuren sicher Schach. Welche?'); return; }
        serie = 0; tafel(); b.arrow(L[0].from, L[0].to, 'good', 2500); ctx.say('Der grüne Pfeil zeigt ein sicheres Schach. Deine Serie fängt neu an.');
      }, restart: null
    });
    ctx.hearts(pfoten); neueJagd(st.intro);
  };

  // ---------- Der König in Sicherheit: nie auf ein angegriffenes Feld ----------
  TYPES.kingwalk = (ctx, st) => {
    const b = ctx.board;
    let k = 0, errors = 0, T, pos, moves, busy = false, showDanger = false, tips = 0;
    const KD = [-9, -8, -7, -1, 1, 7, 8, 9];
    const kingSteps = q => KD.map(d => q + d).filter(t => t >= 0 && t < 64 && Math.abs((t & 7) - (q & 7)) <= 1);
    // angegriffen, wenn der König dort stünde (Linien durch sein altes Feld zählen mit)
    function danger(bd, q) { const n = bd.slice(); const kq = n.indexOf('K'); if (kq >= 0) n[kq] = ''; return attacked(n, q, 'b'); }
    // Lehrkraft 14.12.: Jede Angreifer-Art hat ihre eigene Punktfarbe, damit das Kind sieht, WER das Feld angreift.
    // Greifen zwei Arten dasselbe Feld an, ist der Punkt zweifarbig. Ergebnis: Liste der Arten, z. B. ['q', 'n']
    function angreifer(bd, q) {
      const n = bd.slice(); const kq = n.indexOf('K'); if (kq >= 0) n[kq] = ''; n[q] = 'K';
      const arten = new Set();
      for (const m of pseudoMoves({ b: n, turn: 'b', castle: '', ep: -1 })) if (m.to === q) arten.add(n[m.from].toLowerCase());
      return ['q', 'r', 'b', 'n', 'p', 'k'].filter(a => arten.has(a));
    }
    const FARBNAME = { q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer', p: 'Bauer', k: 'König' };
    const gefahrMark = arten => ['gefahr', ...arten.slice(0, 3).map((a, i) => `g${i + 1}-${a}`), arten.length > 1 ? `gz${Math.min(3, arten.length)}` : ''].filter(Boolean).join(' ');
    function legende() {
      const da = new Set(T.bd.filter(p => p && p !== 'K').map(p => p.toLowerCase()));
      const html = ['q', 'r', 'b', 'n', 'p'].filter(a => da.has(a)).map(a => `<span class="gefahr-leg"><i class="g1-${a}"></i><img src="${window.PIECE_IMG[a]}" alt="">${FARBNAME[a]}</span>`).join('');
      ctx.tray(showDanger && html ? `<div class="gefahr-legende">${html}</div>` : null);
    }
    function dist(bd, from, to, bad) {
      const seen = new Map([[from, 0]]), qu = [from];
      while (qu.length) { const q = qu.shift(); if (q === to) return seen.get(q);
        for (const t of kingSteps(q)) if (!seen.has(t) && !bd[t] && (!bad || !bad[t])) { seen.set(t, seen.get(q) + 1); qu.push(t); } }
      return 99;
    }
    function gen() {
      for (let t = 0; t < 6000; t++) {
        const strict = t < 4000; // zuerst: der direkte Weg führt durch Gefahr; sonst genügt ein sicherer Weg
        const bd = Array(64).fill('');
        const free = () => { let q; do q = Math.floor(Math.random() * 64); while (bd[q]); return q; };
        const pcs = shuffle(['r', 'b', 'n', 'r', 'b', 'q']).slice(0, k < 2 ? 2 : 3);
        pcs.forEach(p => { bd[free()] = p; });
        const start = free(); bd[start] = 'K';
        const bad = Array.from({ length: 64 }, (_, q) => !bd[q] && danger(bd, q));
        if (danger(bd, start)) continue;
        const cand = []; for (let q = 0; q < 64; q++) if (!bd[q] && !bad[q] && Math.max(Math.abs((q & 7) - (start & 7)), Math.abs((q >> 3) - (start >> 3))) >= 3) cand.push(q);
        if (!cand.length) continue;
        const fish = pick(cand);
        const safe = dist(bd, start, fish, bad), plain = dist(bd, start, fish, null);
        if (safe < 3 || safe > 6 || (strict && safe <= plain)) continue;
        return { bd, start, fish, opt: safe };
      }
      return null;
    }
    function draw() {
      const pieces = []; T.bd.forEach((p, q) => { if (p && p !== 'K') pieces.push({ id: 100 + q, p, sq: q }); });
      pieces.push({ id: 1, p: 'K', sq: pos });
      const marks = {};
      if (showDanger) for (let q = 0; q < 64; q++) if (!T.bd[q] && q !== pos && danger(T.bd, q)) marks[q] = gefahrMark(angreifer(T.bd, q));
      b.set({ pieces, items: { [T.fish]: 'thron' }, marks }); b.select(pos); legende(); // Thron statt Fisch (Johannes 30.12.): Er bleibt stehen, und der König nimmt Platz
    }
    function load() {
      T = gen() || gen(); if (!T) { ctx.finish(3, 'Geschafft!'); return; } pos = T.start; moves = 0; busy = false; showDanger = k === 0; T.bd[pos] = 'K';
      ctx.counter(`${k + 1}/${st.runden}`); draw();
      ctx.say(k === 0 ? st.intro : 'Bring den König auf seinen Thron, ohne in Gefahr zu laufen.');
    }
    ctx.select(q => q === pos && !busy, null, () => (busy ? -1 : pos));
    b.on('move', (from, to) => {
      if (busy || from !== pos) return;
      if (!kingSteps(pos).includes(to)) { ctx.shake(); ctx.say('Der König geht nur ein Feld weit.', 'bad'); b.select(pos); return; }
      if (T.bd[to]) { ctx.shake(); ctx.say('Da steht eine Figur. Hier soll der König nur ausweichen.', 'bad'); b.select(pos); return; }
      const nb = T.bd.slice(); nb[pos] = '';
      if (attacked(nb, to, 'b')) {
        errors++; showDanger = true;
        const att = []; for (let q = 0; q < 64; q++) if (nb[q] && nb[q] !== nb[q].toUpperCase()) { const t = nb.slice(); t[to] = 'K'; if (pseudoMoves({ b: t, turn: 'b', castle: '', ep: -1 }).some(m => m.from === q && m.to === to)) att.push(q); }
        att.forEach(a => b.arrow(a, to, 'bad', 2200));
        ctx.shake(); draw(); const wer = [...new Set(att.map(a => FARBNAME[nb[a].toLowerCase()]))]; ctx.say(`Halt! Dort wäre dein König im Schach. ${wer.length > 1 ? 'Diese Figuren greifen' : (wer[0] === 'Dame' ? 'Die' : 'Der') + ' ' + wer[0] + ' greift'} das Feld an. Die bunten Punkte zeigen alle gefährlichen Felder.`, 'bad');
        return;
      }
      T.bd[pos] = ''; pos = to; T.bd[pos] = 'K'; moves++; b.clearArrows(); draw();
      if (pos === T.fish) {
        busy = true; k++; ctx.say(moves <= T.opt ? 'Sicher angekommen, auf dem kürzesten Weg!' : 'Sicher angekommen!', 'good');
        ctx.later(() => { if (k < st.runden) load(); else ctx.finish(Math.max(1, (errors === 0 ? 3 : errors <= 2 ? 2 : 1) - (tips > 2 ? 1 : 0)), errors ? `${errors}-mal wolltest du auf ein gefährliches Feld.` : 'Kein einziges Mal in Gefahr!'); }, 1100);
      }
    });
    ctx.buttons({ tip: () => { if (busy) return; tips++; showDanger = true; draw(); ctx.say('Die bunten Punkte zeigen, wo dein König angegriffen wird. Die Farbe verrät, welche Figur dort angreift. Da darf er nie hin.'); } });
    load();
  };

  // ---------- Schach oder nicht? ----------
  TYPES.checkquiz = (ctx, st) => {
    const pos = position(ctx);
    let k = 0, errors = 0;
    ctx.select(() => false);
    function gen(want) {
      for (let t = 0; t < 5000; t++) {
        const bd = Array(64).fill(''); const free = () => { let q; do q = Math.floor(Math.random() * 64); while (bd[q]); return q; };
        const wk = free(); bd[wk] = 'K'; let bk; do bk = free(); while (Math.abs((bk & 7) - (wk & 7)) <= 1 && Math.abs((bk >> 3) - (wk >> 3)) <= 1); bd[bk] = 'k';
        const pcs = shuffle(['R', 'B', 'Q', 'N', 'P', 'R', 'B', 'N']).slice(0, 1 + Math.floor(Math.random() * 2));
        let bad = false; for (const p of pcs) { const q = free(); if (p === 'P' && ((q >> 3) === 0 || (q >> 3) === 7)) bad = true; bd[q] = p; }
        if (bad) continue;
        if (Math.random() < 0.5) { const q = free(); if ((q >> 3) > 0 && (q >> 3) < 7) bd[q] = 'p'; }
        const s = { b: bd, turn: 'b', castle: '', ep: -1, half: 0, full: 1, variant: null, prev: null };
        if (inCheck(s, 'w')) continue;
        if (inCheck(s, 'b') !== want) continue;
        // „Nein“-Fälle knapp machen: eine weiße Figur greift ein Feld neben dem König an
        if (!want) { const near = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (bk & 7) + df, r = (bk >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) near.push(r * 8 + f); }
          if (!near.some(q => attacked(bd, q, 'w'))) continue; }
        return toFEN(s);
      }
    }
    const answers = shuffle(Array.from({ length: st.runden }, (_, i) => i % 2 === 0));
    // Lehrkraft 12.12.: Mit st.mitZug sieht das Kind den Zug, der zur Stellung führt, und beurteilt ihn
    function vorZug(s, want) {
      const bk = s.b.indexOf('k'), cand = [];
      const wer = want ? checkers(s) : s.b.map((p, q) => (p && p !== 'K' && p === p.toUpperCase() ? q : -1)).filter(q => q >= 0);
      for (const q of wer) {
        const p = s.b[q], t = p.toLowerCase();
        const besetzt = new Set(s.b.map((x, i) => (x && i !== q ? i : -1)).filter(i => i >= 0));
        const von = t === 'p' ? ((q >> 3) > 1 && !s.b[q - 8] ? [q - 8] : []) : soloMoves(t, q, besetzt, new Set());
        for (const f of von) {
          if (s.b[f]) continue;
          const b0 = s.b.slice(); b0[f] = p; b0[q] = '';
          const s0 = { ...s, b: b0 };
          if (!inCheck(s0, 'b') && !inCheck(s0, 'w') && f !== bk) cand.push([f, q]);
        }
      }
      return cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
    }
    async function show() {
      pos.load(gen(answers[k]));
      const s = pos.s; const pieces = []; s.b.forEach((p, q) => { if (p) pieces.push({ id: k * 100 + q, p, sq: q }); });
      ctx.board.clearArrows(); ctx.counter(`${k + 1}/${st.runden}`);
      const vz = st.mitZug ? vorZug(s, answers[k]) : null;
      if (vz) {
        const [f, q] = vz; const vor = pieces.map(x => (x.sq === q ? { ...x, sq: f } : x));
        ctx.board.set({ pieces: vor, marks: {}, items: {} });
        ctx.say(k === 0 ? st.intro : 'Schau: Weiß zieht …');
        if (!await ctx.wait(k === 0 ? 2600 : 1000)) return;
        ctx.board.set({ pieces, marks: {}, items: {} }); ctx.board.arrow(f, q, 'good', 1600);
        if (!await ctx.wait(700)) return;
        ctx.say('Steht der schwarze König jetzt im Schach?');
      } else {
        ctx.board.set({ pieces, marks: {}, items: {} });
        ctx.say(k === 0 ? st.intro : 'Steht der schwarze König im Schach?');
      }
      const e = ctx.tray('<button class="btn" data-v="1" style="width:auto;height:auto;min-width:110px">Ja</button><button class="btn" data-v="0" style="width:auto;height:auto;min-width:110px">Nein</button>');
      e.querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => answer(x.dataset.v === '1')));
    }
    function answer(v) {
      const s = pos.s, yes = inCheck(s, 'b');
      ctx.tray(null);
      const kq = s.b.indexOf('k');
      // Lehrkraft 14.12.: das Schach sichtbar machen. Der Angriffsweg wird Feld für Feld rot, der König pulsiert rot.
      const NAME = { q: 'Die Dame', r: 'Der Turm', b: 'Der Läufer', n: 'Der Springer', p: 'Der Bauer' };
      const C = yes ? checkers(s) : [];
      const marks = {};
      for (const c of C) {
        ctx.board.arrow(c, kq, 'bad', 3200);
        const df = Math.sign((kq & 7) - (c & 7)), dr = Math.sign((kq >> 3) - (c >> 3)), t = s.b[c].toLowerCase();
        if (t === 'q' || t === 'r' || t === 'b') for (let q = c + dr * 8 + df; q !== kq; q += dr * 8 + df) marks[q] = 'threat';
      }
      if (yes) marks[kq] = 'schach';
      ctx.board.set({ marks });
      const wer = C.length === 1 ? `${NAME[s.b[C[0]].toLowerCase()]} greift den König an.` : C.length > 1 ? 'Zwei Figuren greifen den König an.' : '';
      if (v === yes) ctx.say(yes ? `Richtig, Schach! ${wer}` : 'Richtig, kein Schach. Keine weiße Figur greift den König an.', 'good');
      else { errors++; ctx.say(yes ? `Doch, Schach! ${wer} Schau auf den roten Pfeil.` : 'Kein Schach: Keine weiße Figur greift den König an.', 'bad'); }
      k++;
      ctx.later(() => { ctx.board.set({ marks: {} }); if (k < st.runden) show(); else ctx.finish(...CA.quizResult(errors, st.runden)); }, yes ? 2600 : v === yes ? 1500 : 2600);
    }
    ctx.buttons({});
    show();
  };

  // ---------- Schach geben ----------
  // Generatoren können nach vielen Versuchen null liefern: dann einfach noch einmal versuchen (notfalls mit Turm)
  function retry(fn, fallback) { for (let i = 0; i < 5; i++) { const r = fn(); if (r) return r; } return fallback(); }
  const checkGen = pieces => retry(() => checkPuzzleGenerate(pieces, 2, Math.random, true), () => checkPuzzleGenerate('R', 3, Math.random, true));
  function makeCheck(set) { return () => { const pieces = pick(set); return { ...checkGen(pieces), pieces }; }; }
  function judgeCheck(P, m, before, after) {
    if (!inCheck(after, 'b')) return { ok: false, heart: true, text: 'Das ist kein Schach. Greif den schwarzen König an!' };
    if (P.checks.includes(uci(m))) return { ok: true, blitzKing: true, text: 'Schach!' };
    const r = legalMoves(after).find(x => x.to === m.to);
    return { ok: false, heart: false, blitzKing: true, text: 'Auch das ist Schach! Aber Schwarz kann deine Figur schlagen. Hier suchen wir ein Schach, bei dem deine Figur sicher bleibt.', arrow: r ? [r.from, r.to] : null };
  }
  const checkTip = (P, s) => ({ marks: { [s.b.indexOf('k')]: 'threat' }, text: 'Welche Figur kann den rot umrandeten König angreifen, ohne geschlagen zu werden?' });
  TYPES.givecheck = (ctx, st) => {
    series(ctx, st, {
      count: st.aufgaben.length, blitz: st.blitz,
      make: k => st.blitz ? makeCheck(st.aufgaben)() : { ...checkGen(st.aufgaben[k]) },
      task: () => (st.jedesSchach ? 'Gib dem schwarzen König Schach!' : 'Gib dem schwarzen König ein sicheres Schach!'),
      judge: st.jedesSchach ? (P, m, before, after) => (inCheck(after, 'b') ? { ok: true, blitzKing: true, text: P.checks.includes(uci(m)) ? 'Schach!' : 'Schach! (Aber Schwarz könnte deine Figur schlagen. Das üben wir gleich.)' } : { ok: false, heart: true, text: 'Das ist kein Schach. Greif den schwarzen König an!' }) : judgeCheck,
      solution: P => P.checks[0], tip1: checkTip, schachRuf: true,
      // Lehrkraft 12.12.: Sicheres Schach vorführen – erst wehrt sich der König und schlägt den Turm, dann Schach aus der Ferne
      vorher: st.vorfuehrung ? async () => {
        const p = position(ctx), b = ctx.board, FEN = '4k3/R7/8/8/8/8/8/K7 w - - 0 1', zug = z => legalMoves(p.s).find(m => uci(m) === z);
        ctx.counter('Beispiel'); p.load(FEN); p.draw(); ctx.say('Schau zu! Der Turm gibt Schach, aber direkt neben dem König …');
        if (!await ctx.wait(2200)) return false;
        let m = zug('a7e7'); b.arrow(m.from, m.to, 'good', 900); p.apply(m); p.draw(); CA.ruf && CA.ruf('Schach!'); ctx.say('Schach! Aber der Turm steht ganz allein neben dem König.');
        if (!await ctx.wait(2200)) return false;
        m = zug('e8e7'); b.arrow(m.from, m.to, 'bad', 1200); p.apply(m); p.draw({ [m.to]: 'bad' }); ctx.say('Der König wehrt sich und schlägt den Turm! Das war kein sicheres Schach.', 'bad');
        if (!await ctx.wait(3400)) return false;
        p.load(FEN); p.draw(); b.clearArrows(); ctx.say('Jetzt besser: Der Turm gibt Schach aus der Ferne.');
        if (!await ctx.wait(1800)) return false;
        m = zug('a7a8'); b.arrow(m.from, m.to, 'good', 900); p.apply(m); p.draw(); CA.ruf && CA.ruf('Schach!');
        b.arrow(m.to, p.s.b.indexOf('k'), 'bad', 3000);
        ctx.say('Schach! Und der König kann den Turm nicht erreichen. Das ist ein sicheres Schach.', 'good');
        const t = ctx.tray('<button class="btn primary" style="width:auto;height:auto;min-width:110px">Jetzt du!</button>');
        return new Promise(res => t.querySelector('button').addEventListener('click', () => { ctx.tray(null); b.clearArrows(); res(ctx.alive()); }));
      } : null
    });
  };

  // ---------- Aus dem Schach ----------
  const KIND = { weg: 'Weggelaufen! Fell gerettet.', dazwischen: 'Dazwischengestellt!', schlagen: 'Angreifer geschlagen!' }; // Rettungsweg-Symbole (Lehrkraft 12.12.), kommen in K5 im Matt-Check wieder
  const WEG = { weg: 'Lauf weg! Rette dein Fell.', dazwischen: 'Stell eine Figur dazwischen.', schlagen: 'Wehr dich! Schlag den Angreifer.' };
  function makeEscape(pair, maxSol = 3) { return retry(() => escapePuzzleGenerate(pair[0], pair[1], maxSol, Math.random), () => escapePuzzleGenerate('R', 'R', 4, Math.random)); }
  const escapeTip = (P, s) => {
    const kq = s.b.indexOf('K'), c = checkers(s);
    const marks = {}; c.forEach(q => marks[q] = 'threat');
    return { marks, lens: 'w', arrow: c.length ? [c[0], kq] : null, text: 'Der rote Pfeil zeigt, wer angreift. Die Lupe zeigt die Felder um deinen König: grün ✓ ist frei, ✗ angegriffen. Kannst du wegziehen, dazwischengehen oder den Angreifer schlagen?' + (c.length && s.b[c[0]] === 'n' ? ' Achtung: Gegen einen Springer kann man nichts dazwischenstellen, er springt über alles.' : '') };
  };
  TYPES.escape = (ctx, st) => {
    let found = new Set(); const app = document.querySelector('#app'), zeichen = w => { app.dataset.weg = w; }; // gemalte Zeichen der Rettungswege vor dem Text (spiele.css); Johannes 27.12.: statt der Emojis
    series(ctx, st, {
      count: st.aufgaben.length, blitz: st.blitz, illegalHeart: true,
      make: k => { found = new Set(); zeichen(st.weg || 'alle'); if (st.blitz) return makeEscape(pick(st.aufgaben));
        if (st.weg) return retry(() => { const p = escapePuzzleGenerate(st.aufgaben[k][0], st.aufgaben[k][1], 3, Math.random, st.weg); return p && p.solutions.some(x => x.kind === st.weg) ? p : null; }, () => makeEscape(st.aufgaben[k]));
        if (!st.alle) return makeEscape(st.aufgaben[k]); for (let t = 0; t < 200; t++) { const p = makeEscape(st.aufgaben[k]); if (p.solutions.length >= 2) return p; } return makeEscape(st.aufgaben[k]); },
      task: P => zeichen(st.weg || 'alle') || st.alle ? `Rette deinen König! Gefunden: ${found.size} von ${P.solutions.length}.` : st.weg ? `Rette deinen König: ${WEG[st.weg]}` : 'Rette deinen König!',
      judge: (P, m, before) => {
        const kind = escapeKind(before, m), text = KIND[kind]; if (!st.weg) zeichen(kind);
        if (st.weg && kind !== st.weg) return { ok: false, heart: false, text: `Das rettet den König auch. Aber hier üben wir: ${WEG[st.weg]}` };
        if (!st.alle) return { ok: true, text };
        const u = uci(m);
        if (found.has(u)) return { ok: false, heart: false, text: 'Den Weg hast du schon gefunden. Such einen anderen!' };
        found.add(u);
        if (found.size < P.solutions.length) return { ok: true, again: true, text: `${text} Noch ${P.solutions.length - found.size}.` };
        return { ok: true, text: `${text} Du hast alle ${P.solutions.length} Wege gefunden!` };
      },
      solution: P => (P.solutions.find(x => !found.has(x.move) && (!st.weg || x.kind === st.weg)) || P.solutions[0]).move, tip1: escapeTip
    });
  };

  // ---------- Rochade und en passant ----------
  TYPES.special = (ctx, st) => {
    const pos = position(ctx), b = ctx.board;
    let k = 0, errors = 0, busy = true, R;
    const fehlerIn = new Set(), fehler = () => { errors++; if (!R.falle) fehlerIn.add(k); }; // je Aufgabe nur einmal; Fallen-Runden zählen nicht
    ctx.select(q => !busy && isW(pos.s.b[q]), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q)); b.on('tap', () => {});
    async function load() {
      R = st.runden[k]; pos.load(R.fen); busy = true; ctx.tray(null); b.clearArrows();
      ctx.counter(`${k + 1}/${st.runden.length}`); pos.draw();
      ctx.say(k === 0 ? st.intro : R.text);
      if (k === 0 && !await ctx.wait(800)) return; // Erklärung stand im Einführungsfenster
      if (R.vorzug) {
        const m = legalMoves(pos.s).find(x => uci(x) === R.vorzug);
        if (!await ctx.wait(700)) return;
        pos.apply(m); b.arrow(m.from, m.to, 'good', 1500); pos.draw();
        if (!await ctx.wait(600)) return;
      }
      // Seit 8.12.: Feldnamen erst in Kapitel 6 – Felder werden gezeigt statt genannt (pfeile, zeige; nach der Antwort pfeileAntwort, zeigeAntwort)
      const zeichne = (pf, zg) => { (pf || []).forEach(([a2, c2, kd]) => b.arrow(S(a2), S(c2), kd)); if (zg) pos.draw(Object.fromEntries(zg.map(([q, kd]) => [S(q), kd]))); };
      zeichne(R.pfeile, R.zeige);
      ctx.say(R.text);
      if (R.frage) {
        const e = ctx.tray('<button class="btn" data-v="1" style="width:auto;height:auto;min-width:110px">Ja</button><button class="btn" data-v="0" style="width:auto;height:auto;min-width:110px">Nein</button>');
        e.querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => {
          ctx.tray(null); const ok = (x.dataset.v === '1') === R.antwort; if (!ok) fehler();
          zeichne(R.pfeileAntwort, R.zeigeAntwort);
          ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + R.erklaerung, ok ? 'good' : 'bad');
          k++; ctx.later(next, ok ? 2600 : 3800);
        }));
        return;
      }
      busy = false;
    }
    function next() { if (k < st.runden.length) load(); else { const n = st.runden.filter(r => !r.falle).length; ctx.finish(...CA.quizResult(fehlerIn.size, n, true)); } }
    function pruefe(m) {
      const u = uci(m) + (m.promo || '');
      const nachher = makeMove(pos.s, m), istPatt = !inCheck(nachher) && !legalMoves(nachher).length;
      const ok = R.nichtPatt ? (!!m.promo && !istPatt) : u === R.ziel;
      if (!ok) {
        if (R.nichtPatt && m.promo && istPatt) { fehler(); ctx.say(R.falschFigur || 'Oh nein, das wäre Patt! Der schwarze König kann nicht ziehen, steht aber nicht im Schach. Nimm eine andere Figur.', 'bad'); pos.draw(); return; }
        fehler();
        if (m.promo && R.ziel && R.ziel.length === 5 && u.slice(0, 4) === R.ziel.slice(0, 4)) {
          // falsche Figur gewählt: zeigen, was passiert wäre
          ctx.say(R.falschFigur || (istPatt ? 'Oh nein, das wäre Patt! Der schwarze König kann nicht ziehen, steht aber nicht im Schach. Nimm eine andere Figur.' : R.ziel[4] === 'r' ? 'Kein Patt, aber mit Läufer oder Springer allein kann man nicht matt setzen. Welche starke Figur setzt hier nicht patt?' : 'Das ist noch kein Matt. Welche Figur setzt hier matt?'), 'bad');
        } else ctx.say(R.falsch || st.falsch || ((R.ziel || '').startsWith('e1') ? 'Das geht, aber gesucht ist die Rochade.' : 'Das geht, aber gesucht ist en passant.'), 'bad');
        pos.draw(); return;
      }
      busy = true; pos.apply(m); pos.draw();
      ctx.say(R.gut || st.gut || (m.castle ? 'Rochade! Der König steht sicher, der Turm ist im Spiel.' : 'En passant! Der schwarze Bauer ist weg.'), 'good');
      k++; ctx.later(next, R.gut ? 2600 : 1800);
    }
    b.on('move', (from, to) => {
      if (busy || !isW(pos.s.b[from])) return;
      const ms = legalMoves(pos.s).filter(x => x.from === from && x.to === to);
      if (!ms.length) { fehler(); ctx.shake(); ctx.say(whyIllegal(pos.s, from, to), 'bad'); pos.draw(); return; }
      if (ms.length > 1 && ms[0].promo) { // Umwandlung: Figur wählen
        busy = true;
        ctx.say('Welche Figur soll der Bauer werden?');
        ctx.tray(['q', 'r', 'b', 'n'].map(t => `<button data-p="${t}" style="background-image:url('${PIECE_IMG[t.toUpperCase()]}')" aria-label="${DER[t].split(' ')[1]}"></button>`).join(''))
          .querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { ctx.tray(null); busy = false; pruefe(ms.find(mm => mm.promo === x.dataset.p)); }));
        return;
      }
      pruefe(ms[0]);
    });
    ctx.buttons({
      demo: () => {
        const zz = R.ziel || R.demo;
        if (busy || !zz) return;
        const f = S(zz.slice(0, 2)), t = S(zz.slice(2, 4));
        b.arrow(f, t, 'good', 2500);
        if (R.ziel === 'e1g1') b.arrow(S('h1'), S('f1'), 'good', 2500);
        if (R.ziel === 'e1c1') b.arrow(S('a1'), S('d1'), 'good', 2500);
        ctx.say(zz.length === 5 ? `So geht es: Der Bauer wird ${DER[zz[4]].replace('der ', 'zum ').replace('die ', 'zur ')}. Jetzt du!` : 'So geht es. Jetzt du!');
      }
    });
    load();
  };

  CA.k4 = { series, position, retry, whyIllegal, kingLens, lensText };

  // ---------- Kann ich das? (Kapitel 4) ----------
  // ---------- Königsduell: Die Könige treffen sich nie (nach Fritz & Fertig) ----------
  // Weiß bringt den König auf die letzte Reihe, der schwarze König (Computer, vollständig vorausberechnet) stellt sich
  // in den Weg. Neben den schwarzen König darf der weiße nie ziehen. Daraus lernt man die Opposition.
  TYPES.kingduel = (ctx, st) => {
    const b = ctx.board, KD = window.Koenigsduell;
    const stufen = st.stufen || [[3, 5, 1]];
    let k = 0, P, w, s, moves = 0, busy = false, extra = 0, errors = 0, tips = 0, showDots = false;
    // „Nutze den Fehler!“ (st.fehler = n): Jeder n-te schwarze Zug ist absichtlich schlecht (wie beim Sumospiel bei Fritz & Fertig)
    let schwarzZuege = 0, chance = false, chancen = 0, genutzt = 0, note = '';
    function draw() {
      const marks = {};
      for (let f = 0; f < 8; f++) marks[P.goal * 8 + f] = 'zone';
      if (showDots) for (const q of KD.STEPS[s]) if (q !== w) marks[q] = ((marks[q] || '') + ' danger').trim();
      b.set({ pieces: [{ id: 1, p: 'K', sq: w }, { id: 2, p: 'k', sq: s }], items: {}, marks });
      b.select(busy ? -1 : w);
    }
    function reset(text) { w = P.w; s = P.s; moves = 0; busy = false; draw(); ctx.say(text); }
    function load() {
      const [min, max, ex] = stufen[Math.min(k, stufen.length - 1)];
      P = KD.generate(Math.random, min, max, ex) || KD.generate(Math.random, 2, 8, 0);
      showDots = st.help === 1 && k === 0;
      ctx.counter(`${k + 1}/${st.runden}`);
      reset(k === 0 ? st.intro : `Bring deinen König auf die letzte Reihe. Mit gutem Spiel geht es in ${P.opt} Zügen.`);
    }
    ctx.select(q => q === w && !busy, null, () => (busy ? -1 : w));
    b.on('move', (from, to) => {
      if (busy || from !== w) return;
      if (!KD.STEPS[w].includes(to)) { ctx.shake(); ctx.say('Der König geht nur ein Feld weit.', 'bad'); b.select(w); return; }
      if (to === s || KD.near(to, s) < 2) {
        errors++; showDots = true; ctx.shake(); draw(); b.flash(to, 'bad', 900);
        ctx.say('Halt! Die Könige treffen sich nie. Direkt neben dem schwarzen König darf dein König nicht stehen.', 'bad');
        if (errors >= 2) ctx.pulse('tip');
        return;
      }
      // Bewertung des Zugs: optimal, Umweg oder Fehler des Gegners ausgenutzt
      const T = KD.solve(P.goal), vorher = T.zugW[w][s], nachher = KD.isGoal(to, P.goal) ? 0 : T.zugS[to][s];
      const gegenueber = (w & 7) === (s & 7) && Math.abs((w >> 3) - (s >> 3)) === 2, seitlich = (to >> 3) === (w >> 3);
      note = '';
      if (chance) { chance = false; if (nachher <= vorher - 1) { genutzt++; note = 'Fehler ausgenutzt! '; } else note = 'Schade, die Chance ist vorbei. '; }
      else if (nachher > vorher - 1) note = gegenueber && seitlich ? 'Umweg! Wenn sich die Könige gegenüberstehen, kostet seitliches Ausweichen oft Zeit. ' : 'Das war ein Umweg, jetzt dauert es einen Zug länger. ';
      w = to; moves++; b.clearArrows(); ctx.pulse('tip', false);
      if (KD.isGoal(w, P.goal)) {
        busy = true; extra += Math.max(0, moves - P.opt); k++; draw();
        ctx.say(note + (moves <= P.opt ? 'Geschafft, auf dem kürzesten Weg!' : 'Geschafft! Du bist auf der letzten Reihe.'), 'good');
        if (k < st.runden) ctx.later(load, 1200);
        else {
          let stars = Math.max(1, (extra === 0 ? 3 : extra <= 3 ? 2 : 1) - (tips > 2 ? 1 : 0));
          if (st.fehler && chancen) stars = Math.max(1, (genutzt === chancen ? 3 : genutzt * 2 >= chancen ? 2 : 1) - (tips > 2 ? 1 : 0));
          const text = st.fehler ? `${genutzt} von ${chancen} Fehlern ausgenutzt.` : extra === 0 ? 'Immer der kürzeste Weg!' : `${extra} ${extra === 1 ? 'Zug' : 'Züge'} mehr als nötig.`;
          ctx.later(() => ctx.finish(stars, text), 900);
        }
        return;
      }
      busy = true; draw();
      ctx.later(() => {
        let ns = KD.blackMove(P.goal, w, s, Math.random, st.schwach || 0), patzer = false;
        if (st.fehler && ++schwarzZuege % st.fehler === 0) {
          // absichtlicher Fehler: ein Zug, nach dem Weiß schneller ans Ziel kommt (am liebsten seitlich)
          const z = KD.solve(P.goal).zugW, ms = KD.movesS(w, s), best = z[w][ns];
          const schlecht = ms.filter(u => z[w][u] < best).sort((a, c) => ((c >> 3) === (s >> 3)) - ((a >> 3) === (s >> 3)));
          if (schlecht.length) { ns = schlecht[0]; patzer = true; chance = true; chancen++; }
        }
        b.arrow(s, ns, 'bad', 700); s = ns; busy = false; draw();
        if (KD.solve(P.goal).zugW[w][s] === Infinity || moves > P.opt + 10) {
          busy = true; ctx.say('Der schwarze König versperrt dir jetzt den Weg. Wir fangen diese Aufgabe neu an.', 'bad');
          ctx.later(() => reset('Noch einmal. Tipp: Lauf nicht direkt auf ihn zu, sondern an ihm vorbei.'), 1900);
          return;
        }
        ctx.say(note + (patzer ? 'Schwarz hat einen Fehler gemacht! Findest du jetzt den besten Zug?' : 'Schwarz stellt sich in den Weg. Du bist dran.'), patzer ? 'good' : '');
      }, 550);
    });
    ctx.buttons({
      tip: () => {
        if (busy) return;
        tips++;
        if (!showDots) { showDots = true; draw(); ctx.say('Rote Punkte: Dort steht dein König direkt neben dem schwarzen. Da darf er nie hin.'); return; }
        const t = KD.whiteBest(P.goal, w, s);
        if (t != null) { b.arrow(w, t, 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: () => { if (!busy) reset('Neu aufgestellt.'); }
    });
    load();
  };

  // Fischduell der Könige (Lehrkraft 12.12.): Beide Könige sammeln abwechselnd Fische und stehen nie nebeneinander.
  // Wer am Ende mehr Fische hat, gewinnt. Die Stellungen (js/fischduell-pool.js) sind vorab gelöst: Weiß kann immer gewinnen.
  TYPES.fischduell = (ctx, st) => {
    const b = ctx.board, POOL = (window.FISCHDUELL || []).map(x => x.split(',').map(Number));
    const dist = (a, c) => Math.max(Math.abs((a & 7) - (c & 7)), Math.abs((a >> 3) - (c >> 3)));
    const schritte = q => { const o = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (q & 7) + df, r = (q >> 3) + dr; if ((df || dr) && f >= 0 && f < 8 && r >= 0 && r < 8) o.push(r * 8 + f); } return o; };
    const runden = st.runden || 3, reihe = POOL.slice().sort(() => Math.random() - 0.5);
    let k = 0, P, w, s, fische, du, er, ruhe = 0, busy = false, siege = 0, verloren = 0, fehler = 0, tips = 0, showDots = false;
    function draw() {
      const items = {}, marks = {}; fische.forEach(q => items[q] = 'fish');
      if (showDots) for (const q of schritte(s)) if (q !== w) marks[q] = 'danger';
      b.set({ pieces: [{ id: 1, p: 'K', sq: w }, { id: 2, p: 'k', sq: s }], items, marks });
      b.select(busy ? -1 : w); ctx.counter(`Runde ${k + 1}/${runden}`); tafel();
    }
    // Anzeigetafel (Johannes 27.12.): beide Könige, ihre gefangenen Fische und groß der Stand; wer vorn liegt, leuchtet
    let stand = '';
    function tafel() {
      const neu = `${du}:${er}`; if (neu === stand && document.querySelector('#app .fd-tafel')) return;
      const [d0, e0] = stand.split(':').map(Number), fisch = (n, alt) => Array.from({ length: n }, (_, j) => `<img class="${j >= alt ? 'neu' : ''}" src="bilder/ding-fisch.webp?v=1" alt="">`).join('');
      const seite = (p, name, n, alt, vorn) => `<div class="fd-seite${vorn ? ' vorn' : ''}"><img class="fd-koenig" src="${window.PIECE_IMG[p]}" alt=""><b>${name}</b><span>${fisch(n, alt)}</span></div>`;
      ctx.tray(`<div class="fd-tafel" role="status" aria-label="Fische: Du ${du}, Schwarz ${er}">${seite('K', 'Du', du, d0 || 0, du > er)}<strong>${du}<i>:</i>${er}</strong>${seite('k', 'Schwarz', er, e0 || 0, er > du)}</div>`); stand = neu;
    }
    function reset(text) { [w, s] = P; fische = P.slice(2); du = 0; er = 0; ruhe = 0; busy = false; draw(); ctx.say(text); }
    function load() { P = reihe[k % reihe.length]; showDots = k === 0 && !st.ohneHilfe; reset(k === 0 ? st.intro : 'Neue Runde! Du fängst an.'); }
    // Der Computer läuft zum nächsten Fisch, genau wie bei der Prüfung der Stellungen in tools/gen-fischduell.js
    function schwarzZug() {
      const ms = schritte(s).filter(q => dist(q, w) > 1); if (!ms.length) return s;
      const wert = q => (fische.includes(q) ? -1 : Math.min(...fische.map(f => dist(q, f))));
      const best = Math.min(...ms.map(wert));
      return ms.find(q => wert(q) === best); // fest wie im Erzeuger geprüft: Wer gierig sammelt, gewinnt sicher
    }
    // Kommt keiner mehr an einen Fisch (die Könige versperren sich gegenseitig), endet das Duell nach 16 Zügen ohne Fisch mit dem Stand.
    function ende() {
      if (fische.length && ruhe < 16) return false;
      busy = true; draw();
      if (fische.length) ctx.say('Keiner kommt mehr an einen Fisch. Es zählt der Stand.');
      if (du > er) {
        siege++; k++; ctx.say((fische.length ? 'Keiner kommt mehr an einen Fisch. ' : '') + `Gewonnen, ${du} zu ${er}! Dein König war schneller.`, 'good');
        if (k < runden) ctx.later(load, 1600);
        else { const stars = Math.max(1, (verloren === 0 ? 3 : verloren <= 2 ? 2 : 1) - (tips > 2 ? 1 : 0)); ctx.later(() => ctx.finish(stars, verloren ? `Alle Runden gewonnen, ${verloren}-mal neu angefangen.` : 'Alle Runden gewonnen!'), 1200); }
      } else {
        verloren++; ctx.say((fische.length ? 'Keiner kommt mehr an einen Fisch. ' : '') + `${du} zu ${er}. ` + (du === er ? 'Unentschieden.' : 'Schwarz hat mehr Fische.') + ' Diese Runde kannst du gewinnen, versuch es noch einmal!', 'bad');
        ctx.later(() => reset('Tipp: Hol zuerst die Fische, die näher bei dir sind als beim schwarzen König.'), 2200);
      }
      return true;
    }
    ctx.select(q => q === w && !busy, null, () => (busy ? -1 : w));
    b.on('move', (from, to) => {
      if (busy || from !== w) return;
      if (!schritte(w).includes(to)) { ctx.shake(); ctx.say('Der König geht nur ein Feld weit.', 'bad'); b.select(w); return; }
      if (dist(to, s) <= 1) {
        fehler++; showDots = true; ctx.shake(); draw(); b.flash(to, 'bad', 900);
        ctx.say('Halt! Die Könige stehen nie nebeneinander, auch nicht schräg. Dort würde dein König angegriffen.', 'bad');
        if (fehler >= 2) ctx.pulse('tip');
        return;
      }
      w = to; ctx.pulse('tip', false); b.clearArrows(); ruhe++;
      if (fische.includes(w)) { fische = fische.filter(q => q !== w); du++; ruhe = 0; b.flash(w, 'good', 500); }
      draw(); if (ende()) return;
      busy = true; draw();
      ctx.later(() => {
        const ns = schwarzZug(); if (ns !== s) b.arrow(s, ns, 'bad', 700); s = ns;
        ruhe++; if (fische.includes(s)) { fische = fische.filter(q => q !== s); er++; ruhe = 0; b.flash(s, 'bad', 500); }
        busy = false; draw(); if (ende()) return;
        ctx.say(er && fische.length && er > du ? 'Schwarz liegt vorn. Hol dir den nächsten Fisch!' : 'Du bist dran.');
      }, 600);
    });
    ctx.buttons({
      tip: () => {
        if (busy) return;
        tips++;
        if (!showDots) { showDots = true; draw(); ctx.say('Rote Punkte: Dort steht dein König neben dem schwarzen. Da darf er nie hin.'); return; }
        // grüner Pfeil: zum Fisch, den du vor dem schwarzen König erreichst
        const ms = schritte(w).filter(q => dist(q, s) > 1);
        const gut = f => dist(w, f) < dist(s, f) + 1;
        const ziel = fische.slice().sort((a, c) => (gut(c) - gut(a)) || dist(w, a) - dist(w, c))[0];
        const t = ms.sort((a, c) => dist(a, ziel) - dist(c, ziel))[0];
        if (t != null) { b.arrow(w, t, 'good', 2500); ctx.say('Der grüne Pfeil zeigt zu einem Fisch, den du vor Schwarz erreichst.'); }
      },
      restart: () => { if (!busy) reset('Neu aufgestellt.'); }
    });
    load();
  };

  TYPES.boss4 = (ctx, st) => {
    // Drei Schach-Aufgaben und je eine Abwehr-Aufgabe für jeden Rettungsweg. In der Abwehr-Stellung führen
    // nur Züge dieser einen Art aus dem Schach (der Weg wird nicht verraten).
    const kinds = shuffle(['check', 'check', 'check', 'weg', 'dazwischen', 'schlagen']);
    const PAARE = { weg: [['R', 'R'], ['RN', 'R'], ['Q', 'RB']], dazwischen: [['B', 'QB'], ['RB', 'RN'], ['R', 'R']], schlagen: [['RN', 'R'], ['RB', 'RN'], ['Q', 'RB']] };
    const onlyKind = kind => retry(() => {
      for (let t = 0; t < 40; t++) { const p = escapePuzzleGenerate(...pick(PAARE[kind]), 3, Math.random, kind); if (p && p.solutions.every(x => x.kind === kind)) return p; }
      return null;
    }, () => retry(() => escapePuzzleGenerate(...pick(PAARE[kind]), 3, Math.random, kind), () => makeEscape(['R', 'R'])));
    series(ctx, st, {
      count: 6, boss: true, illegalHeart: true, bossText: 'Kapitel 4 geschafft!', firstText: null,
      make: k => kinds[k] === 'check' ? { ...makeCheck(['R', 'Q', 'N', 'RB', 'QN'])(), art: 'check' } : { ...onlyKind(kinds[k]), art: kinds[k] },
      task: P => (P.art === 'check' ? 'Gib dem schwarzen König Schach!' : 'Rette deinen König!'),
      judge: (P, m, before, after) => P.art === 'check' ? (inCheck(after, 'b') ? { ok: true, blitzKing: true, text: 'Schach!' } : { ok: false, heart: true, text: 'Das ist kein Schach. Greif den schwarzen König an!' }) : { ok: true, text: KIND[escapeKind(before, m)] },
      solution: P => (P.art === 'check' ? P.checks[0] : P.solutions[0].move), tip1: () => ({ text: '' }),
      art: P => P.art,
      nachtraining: { check: ['k4-geben0'], weg: ['k4-flieht'], dazwischen: ['k4-dazwischen'], schlagen: ['k4-schlagen'] }
    });
    ctx.say(st.intro);
  };
})();
