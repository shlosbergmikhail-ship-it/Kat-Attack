// ===== Stationen für Kapitel 9: Remis und Verteidigung =====
// remisquiz: Patt, zu wenig Material oder geht es weiter? (auch als Prüfung)
// dauerschach: mit Übermacht gegen sich die Partie durch ewiges Schach retten
// alleschach: alle Schachgebote finden (wie im Lehrbuch: „Finde alle …“)
// Braucht app.js, k4.js (position), einkasten.js (Patt-Stellungen), taktik.js, taktik-pools.js.
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { shuffle, pick, DER } = CA, T = window.Taktik;
  const isW = p => p && p === p.toUpperCase();
  const sqName = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
  const knopf = (t, a) => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:120px">${t}</button>`;

  // ---------- Remis oder nicht? ----------
  const MATERIAL_REMIS = [['K', 'k'], ['KB', 'k'], ['KN', 'k'], ['K', 'kb'], ['K', 'kn'], ['KB', 'kb']];
  const MATERIAL_WEITER = [['KR', 'k'], ['KQ', 'k'], ['KP', 'k'], ['K', 'kr'], ['KBB', 'k'], ['KN', 'kp']];
  function stellung(teile, turn) {
    for (let t = 0; t < 500; t++) {
      const b = Array(64).fill('');
      for (const p of (teile[0] + teile[1])) { let q; do q = Math.floor(Math.random() * 64); while (b[q] || (p.toLowerCase() === 'p' && [0, 7].includes(q >> 3))); b[q] = p; }
      // Läufer bei KB gegen kb: gleiche Feldfarbe, sonst ist es kein sicheres Remis-Beispiel
      if (teile[0] === 'KB' && teile[1] === 'kb') { const wb = b.indexOf('B'), bb = b.indexOf('b'); if ((((wb & 7) + (wb >> 3)) & 1) !== (((bb & 7) + (bb >> 3)) & 1)) continue; }
      if (!plausibel(b)) continue;
      const s = parseFEN(toFEN({ b, turn, castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s).length || inCheck(s) || !legalMoves(s).length) continue;
      return toFEN(s);
    }
    return null;
  }
  // Farben tauschen und Brett spiegeln: aus „Schwarz ist patt“ wird „Weiß ist patt“.
  function spiegeln(fen) {
    const s = parseFEN(fen), b = Array(64).fill('');
    s.b.forEach((p, q) => { if (p) b[(7 - (q >> 3)) * 8 + (q & 7)] = p === p.toUpperCase() ? p.toLowerCase() : p.toUpperCase(); });
    return toFEN({ b, turn: s.turn === 'w' ? 'b' : 'w', castle: '', ep: -1, half: 0, full: 1 });
  }
  // Befund B-09: Früher hatte jede Patt-Aufgabe Schwarz am Zug und jede andere Weiß. Das Zugrecht verriet die Antwort.
  // Jetzt kommen in allen drei Arten beide Farben am Zug vor.
  function remisAufgabe(art) {
    const farbe = Math.random() < 0.5 ? 'w' : 'b';
    if (art === 'patt') { const P = window.Einkasten.pattQuiz('patt'); return { fen: parseFEN(P.fen).turn === farbe ? P.fen : spiegeln(P.fen), richtig: 'patt' }; }
    if (art === 'material') return { fen: stellung(pick(MATERIAL_REMIS), farbe), richtig: 'material' };
    return { fen: stellung(pick(MATERIAL_WEITER), farbe), richtig: 'weiter' };
  }
  CA.k9 = { remisAufgabe, spiegeln };
  const LABEL = { patt: 'Remis: Patt', material: 'Remis: zu wenig Material', weiter: 'Es geht weiter' };
  const ERKL = {
    patt: 'Patt: Wer am Zug ist, steht nicht im Schach, kann aber keinen Zug machen. Remis!',
    material: 'Zu wenig Material: Mit König allein, König und Läufer oder König und Springer kann niemand matt setzen. Remis!',
    weiter: 'Hier ist noch nicht Schluss: Mit Dame, Turm oder zwei Läufern kann man matt setzen, und solange noch Bauern auf dem Brett sind, kann einer zur Dame werden.'
  };
  // Audit 19.12.: Die Prüfung soll alle Pflichtziele des Nebelwalds abdecken. Art 'dauer': Stellung aus dem Dauerschach-Vorrat,
  // das Kind spielt das erste Schach, das den König festhält (jedes Schach aus dem bewiesenen Plan zählt).
  TYPES.remisquiz = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board, quelle = st.arten || ['patt', 'material', 'weiter'];
    const arten = shuffle(Array.from({ length: st.runden }, (_, i) => quelle[i % quelle.length]));
    const dauerVorrat = shuffle((window.TAKTIK.dauerschach || []).slice());
    let k = 0, errors = 0, busy = false, D = null; const results = [];
    ctx.select(q => !busy && D && isW(pos.s.b[q]) && pos.s.turn === 'w', (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => { if (D) pos.draw({}, q); });
    function antwort(ok, art, text) {
      if (!ok) errors++;
      results.push({ ok, art }); if (st.boss) ctx.score(results, st.runden);
      ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + text, ok ? 'good' : 'bad');
      k++; busy = true;
      ctx.later(() => {
        if (k < st.runden) { show(); return; }
        if (st.boss) CA.examEnd(ctx, st, { results, nachtraining: { patt: ['k9-remis'], material: ['k9-remis'], weiter: ['k9-remis'], dauer: ['k9-dauerschach'] }, bossText: st.bossText });
        else ctx.finish(...CA.quizResult(errors, st.runden));
      }, ok ? 2300 : 4200);
    }
    function show() {
      busy = false; D = null; b.clearArrows();
      if (st.boss) ctx.score(results, st.runden); else ctx.counter(`${k + 1}/${st.runden}`);
      if (arten[k] === 'dauer' && dauerVorrat.length) {
        D = dauerVorrat.pop(); pos.load(D.fen); pos.draw(); ctx.tray(null);
        ctx.say('Weiß hat viel weniger Figuren, aber eine Dame. Rette dich: Gib das Schach, das den König nicht mehr loslässt!');
        return;
      }
      const A = remisAufgabe(arten[k] === 'dauer' ? 'patt' : arten[k]); pos.load(A.fen); pos.draw();
      ctx.say(`${pos.s.turn === 'w' ? 'Weiß' : 'Schwarz'} ist am Zug. Ist die Partie remis, oder geht es weiter?`);
      ctx.tray(Object.keys(LABEL).map(a => knopf(LABEL[a], a)).join('')).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
        if (busy) return; ctx.tray(null);
        antwort(x.dataset.a === A.richtig, A.richtig, ERKL[A.richtig]);
      }));
    }
    b.on('move', (from, to) => {
      if (busy || !D) return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to && (!x.promo || x.promo === 'q'));
      if (!m) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); pos.draw(); return; }
      const plan = (D.plan || {})[toFEN(pos.s).split(' ')[0]] || { gut: [] }, u = sqName(m.from) + sqName(m.to);
      const ok = plan.gut.includes(u), gut = plan.gut[0];
      pos.apply(m); pos.draw();
      if (!ok && gut) b.arrow(sqIdx(gut.slice(0, 2)), sqIdx(gut.slice(2, 4)), 'good', 0);
      antwort(ok, 'dauer', ok ? 'Mit diesem Schach kommt der König nie mehr los. Immer wieder Schach, bis dieselbe Stellung dreimal da ist: Remis!'
        : (inCheck(makeMove(parseFEN(D.fen), m)) ? 'Dieses Schach hält den König nicht fest, er entkommt.' : 'Das war kein Schach! Dann gewinnt der Baron mit seiner Übermacht.') + ' Der grüne Pfeil zeigt ein Schach, das ihn festhält.');
    });
    ctx.buttons({});
    show();
  };

  // ---------- Dauerschach ----------
  TYPES.dauerschach = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    const list = shuffle(window.TAKTIK.dauerschach || []).slice(0, st.anzahl);
    let k = 0, schachs, gesehen, busy = false, lost = 0, failed = false, versuche, tips = 0;
    const pfeilIn = new Set();
    // Befunde B-01 bis B-04 (Dezember 2026): Jede Vorratsstellung hat einen bewiesenen Plan (tools/gen-taktik.js).
    // Ein Schach ist richtig, wenn es im Plan hält – egal welches. Remis ist erst die dreimal gleiche Stellung.
    const brettKey = () => toFEN(pos.s).split(' ')[0];
    const uci = m => sqName(m.from) + sqName(m.to);
    const planHier = () => (list[k].plan || {})[brettKey()];
    function load(text) {
      pos.load(list[k].fen); pos.draw(); schachs = 0; gesehen = new Map([[brettKey(), 1]]); busy = false;
      if (!text) { versuche = CA.VERSUCHE; ctx.hearts(versuche); }
      ctx.counter(`${k + 1}/${list.length} · Schach 0`);
      ctx.say(text || (k === 0 ? st.auftrag : 'Der Baron hat viel mehr Figuren. Rette dich mit Dauerschach!'));
    }
    ctx.select(q => !busy && isW(pos.s.b[q]) && pos.s.turn === 'w', (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q));
    async function verloren(text) {
      lost++; versuche--; ctx.hearts(versuche); busy = true;
      ctx.say(text, 'bad');
      if (!await ctx.wait(2600)) return;
      if (versuche <= 0) { failed = true; versuche = CA.VERSUCHE; ctx.hearts(versuche); }
      load('Noch einmal von vorn. Gib immer Schach, und zwar so, dass der König nicht entkommt!');
    }
    // Nächste Aufgabe oder Abschluss der Station
    function weiter() {
      if (k < list.length) { load(); return; }
      const stars = CA.pfeilDeckel(failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (tips > 3 ? 1 : 0)), pfeilIn);
      ctx.finish(stars, lost ? `${lost} ${lost === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Jede Partie gerettet, ohne Fehler!');
    }
    b.on('move', async (from, to) => {
      if (busy || pos.s.turn !== 'w') return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to && (!x.promo || x.promo === 'q'));
      if (!m) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); pos.draw(); return; }
      const n = makeMove(pos.s, m);
      if (!inCheck(n)) { pos.apply(m); pos.draw(); verloren('Kein Schach! Jetzt hat der Baron freie Hand, und mit seiner Übermacht gewinnt er.'); return; }
      const P = planHier(), halten = !!P && P.gut.includes(uci(m)), wunsch = P && P.raus[uci(m)];
      pos.apply(m); pos.draw(); busy = true; schachs++;
      ctx.counter(`${k + 1}/${list.length} · Schach ${schachs}`);
      if (!await ctx.wait(600)) return;
      const antw = legalMoves(pos.s);
      // Didaktik-Pilot (Befund B-05): Ist das Schach schon Matt, hat der Baron keine Antwort. Vorher blieb die Station hier
      // mit einem Skriptfehler stehen (auch „Neu“ half nicht). Ein Matt ist besser als jedes Remis und zählt als gelöst.
      if (!antw.length) { k++; ctx.say('Matt! Das ist sogar noch besser als ein Remis.', 'good'); ctx.later(weiter, 2400); return; }
      let raus;
      if (halten) {
        // Alle Antworten bleiben im Plan. Der Baron weicht dorthin aus, wo er schon war: So kommt die Wiederholung bald.
        const zaehl = r => { const f = makeMove(pos.s, r); return gesehen.get(toFEN(f).split(' ')[0]) || 0; };
        raus = antw.slice().sort((x, y) => zaehl(y) - zaehl(x))[0];
      } else {
        // Dieses Schach hält nicht: Der Baron nimmt die Antwort, mit der sein König entkommt (vorab berechnet).
        raus = antw.find(r => uci(r) === wunsch) || antw.find(r => r.to === m.to) || pick(antw);
      }
      b.arrow(raus.from, raus.to, 'bad', 1000); pos.apply(raus); pos.draw();
      if (!halten) { verloren(raus.to === m.to ? 'Oh, deine Figur wurde geschlagen!' : 'Der König ist entkommen. Dieses Schach hält ihn nicht fest.'); return; }
      const key = brettKey();
      gesehen.set(key, (gesehen.get(key) || 0) + 1);
      if (gesehen.get(key) >= 3) {
        k++;
        ctx.say('Dreimal dieselbe Stellung: Remis! Die Partie ist gerettet.', 'good');
        ctx.later(weiter, 2400);
        return;
      }
      busy = false; ctx.say(gesehen.get(key) === 2 ? 'Diese Stellung gab es schon einmal. Noch einmal, dann ist es remis!' : `Schach Nummer ${schachs}! Weiter so.`, 'good');
    });
    ctx.buttons({
      tip: () => {
        if (busy) return; tips++;
        if (tips % 2) { ctx.say('Die Dame muss immer Schach geben, von einem Feld, auf dem sie nicht geschlagen wird. Oft pendelt sie zwischen zwei Feldern hin und her.'); return; }
        const P = planHier(), L = P && P.gut[0];
        if (L) { pfeilIn.add(k); b.arrow(sqIdx(L.slice(0, 2)), sqIdx(L.slice(2, 4)), 'good', 2500); ctx.say('Der grüne Pfeil zeigt ein gutes Schach.'); }
      },
      restart: () => { if (!busy) load(); }
    });
    load();
  };

  // ---------- Finde alle Schachgebote ----------
  TYPES.alleschach = (ctx, st) => {
    const pos = CA.k4.position(ctx), b = ctx.board;
    let k = 0, A, gefunden, busy = false; const fehlerIn = new Set();
    function gen() {
      for (let t = 0; t < 3000; t++) {
        const brett = Array(64).fill(''); const frei = () => { let q; do q = Math.floor(Math.random() * 64); while (brett[q]); return q; };
        brett[frei()] = 'k'; brett[frei()] = 'K';
        for (const p of shuffle(['Q', 'R', 'B', 'N', 'R', 'B', 'N', 'P']).slice(0, 2 + Math.floor(Math.random() * 2))) { const q = frei(); if (p === 'P' && [0, 6, 7].includes(q >> 3)) continue; brett[q] = p; }
        for (let i = 0; i < 2; i++) { const q = frei(); if ([0, 7].includes(q >> 3)) continue; brett[q] = pick(['p', 'n', 'b']); }
        if (!plausibel(brett)) continue;
        const s = parseFEN(toFEN({ b: brett, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
        if (positionProblems(s).length || inCheck(s) || inCheck({ ...s, turn: 'b' })) continue;
        const schachs = legalMoves(s).filter(m => inCheck(makeMove(s, m)) && (!m.promo || m.promo === 'q'));
        if (schachs.length < (st.min || 2) || schachs.length > (st.max || 5)) continue;
        return { fen: toFEN(s), schachs };
      }
      return null;
    }
    const key = m => m.from * 64 + m.to;
    function draw() { pos.draw(); b.clearArrows(); A.schachs.filter(m => gefunden.has(key(m))).forEach(m => b.arrow(m.from, m.to, 'good')); }
    function load() {
      A = gen(); pos.load(A.fen); gefunden = new Set(); busy = false; draw();
      ctx.counter(`${k + 1}/${st.runden} · 0/${A.schachs.length}`);
      ctx.say(k === 0 ? st.auftrag : `Finde alle ${A.schachs.length} Schachgebote. Ziehe jede Figur dorthin, wo sie Schach gibt.`);
    }
    ctx.select(q => !busy && isW(pos.s.b[q]), (from, to) => legalMoves(pos.s).some(m => m.from === from && m.to === to));
    b.on('select', q => pos.draw({}, q));
    b.on('move', (from, to) => {
      if (busy) return;
      const m = A.schachs.find(x => x.from === from && x.to === to);
      if (!legalMoves(pos.s).some(x => x.from === from && x.to === to)) { ctx.shake(); ctx.say(CA.k4.whyIllegal(pos.s, from, to), 'bad'); draw(); return; }
      if (!m) { fehlerIn.add(k); ctx.shake(); ctx.say('Das ist kein Schach.', 'bad'); draw(); return; }
      if (gefunden.has(key(m))) { ctx.say('Das hast du schon gefunden.'); draw(); return; }
      gefunden.add(key(m)); draw();
      ctx.counter(`${k + 1}/${st.runden} · ${gefunden.size}/${A.schachs.length}`);
      if (gefunden.size < A.schachs.length) { ctx.say(`Richtig! Noch ${A.schachs.length - gefunden.size}.`, 'good'); return; }
      busy = true; k++; ctx.say('Alle Schachgebote gefunden!', 'good');
      ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...CA.quizResult(fehlerIn.size, st.runden, true)); }, 1800);
    });
    ctx.buttons({ tip: () => { if (busy) return; const fehlt = A.schachs.find(x => !gefunden.has(key(x))); if (fehlt) { fehlerIn.add(k); b.arrow(fehlt.from, fehlt.to, 'good', 2000); ctx.say(`${DER[pos.s.b[fehlt.from].toLowerCase()].replace(/^./, c => c.toUpperCase())} kann noch Schach geben.`); } } });
    load();
  };
})();
