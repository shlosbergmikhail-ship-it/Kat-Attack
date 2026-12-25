// ===== Kapitel 2: Stationsarten (Werte, Vorsicht/Armee, In Sicherheit, Prüfung) =====
// Braucht chess.js, app.js (window.CatAttack) und k2-pools.js (geprüfte Aufgaben).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { NAME, DER, pick, shuffle } = CA;
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
  // Seit 7.12.2026 (Lehrkraft): In allen Stellungen stehen beide Könige (js/koenige.js). Sie greifen nicht ein,
  // werden nie geschlagen; der weiße König zieht nur in „Auch der König schlägt“ mit.
  const KG = window.Koenige;
  const weisseZuege = (b, mitKoenig) => KG.zuege(b, 'w').filter(m => mitKoenig || m.piece !== 'K');
  const val = p => VAL[p.toLowerCase()];
  const DEIN_NOM = { q: 'deine Dame', r: 'dein Turm', b: 'dein Läufer', n: 'dein Springer', p: 'dein Bauer', k: 'dein König' };
  const DEIN = { q: 'deine Dame', r: 'deinen Turm', b: 'deinen Läufer', n: 'deinen Springer', p: 'deinen Bauern', k: 'deinen König' };
  const ER = p => (p.toLowerCase() === 'q' ? 'Sie' : 'Er');
  const mk = (b, turn) => ({ b, turn, castle: '', ep: -1, half: 0, full: 1, variant: 'army', noEp: true, prev: null });
  const isW = p => p && p === p.toUpperCase();
  const blacks = b => b.filter(p => p && p !== 'k' && !isW(p)).length;

  // Ist die weiße Figur nach dem schwarzen Schlag auf `to` beschützt?
  function defendedAfter(b, from, to) {
    const n = b.slice(); n[to] = n[from]; n[from] = '';
    return legalMoves(mk(n, 'w')).some(m => m.to === to);
  }
  // Schläge, die sich für Schwarz lohnen (wertvollstes Opfer zuerst)
  function blackGains(b) {
    return legalMoves(mk(b, 'b')).filter(m => m.cap && !KG.istKoenig(m.cap) && (!defendedAfter(b, m.from, m.to) || val(m.cap) > val(m.piece)))
      .sort((x, y) => val(y.cap) - val(x.cap) || val(x.piece) - val(y.piece));
  }
  function applyMove(b, from, to) {
    const n = b.slice(); let p = n[from];
    if (p === 'P' && (to >> 3) === 7) p = 'Q';
    if (p === 'p' && (to >> 3) === 0) p = 'q';
    n[to] = p; n[from] = ''; return n;
  }
  // Löser wie in tools/gen-k2.js, mit Rechenbudget (für den grünen Tipp-Pfeil)
  function solve(b, maxDepth, budget = 60000, mitKoenig = false) {
    const memo = new Map(); let nodes = 0;
    function dfs(b, d) {
      if (!blacks(b)) return [];
      if (d === 0 || ++nodes > budget) return null;
      const k = b.join(',') + d;
      if (memo.has(k)) return memo.get(k);
      let best = null;
      const ms = weisseZuege(b, mitKoenig).filter(m => (!m.promo || m.promo === 'q') && !KG.schach(applyMove(b, m.from, m.to), 'b')).sort((x, y) => (y.cap ? 1 : 0) - (x.cap ? 1 : 0));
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
    if (attacker === 'k') return `Autsch! Der schwarze König schlägt ${DEIN[victim.toLowerCase()]}. ${ER(victim)} war nicht beschützt. Auch ein König wehrt sich, wenn du ihm zu nahe kommst!`;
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
      if (sel >= 0 && (state.showDots || state.danger)) for (const m of weisseZuege(V.b, state.mitKoenig)) if (m.from === sel) {
        if (state.danger && blackGains(applyMove(V.b, m.from, m.to)).length) marks[m.to] = 'danger';
        else if (state.showDots || state.danger) marks[m.to] = m.cap ? 'cap' : 'dot';
      }
      Object.assign(marks, state.extraMarks || {});
      V.draw(marks); b.select(sel);
    }
    const darf = p => isW(p) && (p !== 'K' || state.mitKoenig);
    const whites = () => V.b.map((p, q) => (darf(p) ? q : -1)).filter(q => q >= 0);
    ctx.select(sq => !state.busy && darf(V.b[sq]), (from, to) => weisseZuege(V.b, state.mitKoenig).some(m => m.from === from && m.to === to),
      () => (!state.busy && whites().length === 1 ? whites()[0] : -1));
    b.on('select', sq => dots(sq));
    b.on('tap', q => { if (!state.busy && V.b[q] === 'K' && !state.mitKoenig) ctx.say('Dein König schaut hier nur zu. Spiel mit den anderen Figuren.'); });
    b.on('move', (from, to) => {
      if (state.busy) return;
      if (!darf(V.b[from])) return;
      if (!weisseZuege(V.b, state.mitKoenig).some(m => m.from === from && m.to === to)) {
        if (darf(V.b[to])) { dots(to); return; }
        if (V.b[to] === 'K') { dots(-1); ctx.say('Dein König schaut hier nur zu. Spiel mit den anderen Figuren.'); return; }
        const p = V.b[from].toLowerCase();
        // Regelgerecht, aber der eigene König käme ins Schach (Fesselung, König auf angegriffenem Feld)
        if (pseudoMoves(mk(V.b, 'w')).some(m => m.from === from && m.to === to) && !KG.istKoenig(V.b[to])) {
          ctx.shake(); dots(from); state.verboten = (state.verboten || 0) + 1;
          ctx.say(p === 'k' ? (V.b[to] ? 'Das geht nicht: Diese Figur ist beschützt. Schlägt dein König sie, steht er im Angriff. Das darf ein König nie.' : 'Das geht nicht: Dieses Feld wird angegriffen. Dorthin darf dein König nie ziehen.')
            : 'Das geht nicht: Dann würde dein König angegriffen. Mehr dazu lernst du in Kapitel 4.', 'bad');
          return;
        }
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
      // Versehentliches Schach (Lehrkraft 7.12.): kurz erklären, der Zug zählt
      if (KG.schach(V.b, 'b')) {
        const say = ctx.say; let letzter = null; ctx.say = (t, k) => { letzter = [t, k]; };
        try { onSafe(from, to, before); } finally { ctx.say = say; }
        ctx.say(KG.SCHACH_TEXT + (letzter ? ' ' + letzter[0] : ''), letzter ? letzter[1] : undefined);
        return;
      }
      onSafe(from, to, before);
    });
    return { dots };
  }

  // ---------- Erkennen: Wer wird angegriffen? Wer wird beschützt? Lohnt sich der Tausch? ----------
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  // Zufällige Stellung mit beiden Königen (natürliche Felder, nicht im Geschehen), Bauern nicht auf Reihe 1/8
  function randomPos(white, black) {
    for (;;) { const b = KG.stellung(white, black); if (b) return b; }
  }
  const attackersOn = (b, q, side) => KG.zuege(b, side).filter(m => m.to === q && m.cap).map(m => m.from);
  function defendersOf(b, q) { // weiße Figuren, die zurückschlagen könnten, wenn Schwarz auf q schlägt
    const n = b.slice(); n[q] = 'p';
    return KG.zuege(n, 'w').filter(m => m.to === q).map(m => m.from);
  }
  const whiteSquares = b => b.map((p, q) => (isW(p) && p !== 'K' ? q : -1)).filter(q => q >= 0);
  const pickSet = n => shuffle(['Q', 'R', 'R', 'B', 'B', 'N', 'N', 'P', 'P']).slice(0, n).join('');
  const pickBlack = n => shuffle(['r', 'b', 'b', 'n', 'n', 'p', 'p', 'q']).slice(0, n).join('');

  // Vorführung (Lehrkraft 7.12.: „Auch hier erst demonstrieren“): Schritte mit Text, Pfeilen, Markierungen, Blinken
  async function vorfuehren(ctx, V, fen, schritte) {
    V.load(fen); ctx.board.clearArrows(); V.draw();
    for (const x of schritte) {
      ctx.board.clearArrows(); V.draw(x.marks || {});
      (x.arrows || []).forEach(([a, c, kind]) => ctx.board.arrow(a, c, kind, (x.wait || 3000) + 400));
      ctx.say(x.say);
      if (x.flash) for (let i = 0; i < 3; i++) { ctx.board.flash(x.flash[0], x.flash[1], 350); if (!await ctx.wait(450)) return false; }
      if (!await ctx.wait(x.wait || 3000)) return false;
    }
    ctx.board.clearArrows(); return true;
  }
  const IHN = p => (p.toLowerCase() === 'q' ? 'sie' : 'ihn');
  function tapQuiz(ctx, st, gen, judge, demo) {
    const V = view(ctx);
    let k = 0, errors = 0, P, busy = false;
    ctx.select(() => false);
    let gezeigt = !demo;
    function load() { P = gen(k); V.load(P.fen); busy = false; ctx.board.clearArrows(); V.draw(); ctx.counter(`${k + 1}/${st.runden}`); ctx.say(k === 0 && !demo ? st.intro : st.frage); }
    ctx.board.on('tap', q => {
      if (busy || !gezeigt) return;
      if (V.b[q] === 'K') { ctx.say('Der König ist es nicht: Er steht in Sicherheit und schaut zu.', 'bad'); return; }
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
    if (demo) {
      busy = true; ctx.counter('Beispiel');
      const D = gen(), V0 = parseFEN(D.fen).b;
      vorfuehren(ctx, V, D.fen, demo(D, V0)).then(ok => { if (ok && ctx.alive()) { gezeigt = true; load(); } });
    } else load();
  }

  // Lehrkraft 8.12.: „Ist zu komplex. Wir brauchen ruhige Positionen“ – echte, partieähnliche Stellungen (ihre eigenen und
  // ruhige Stellungen aus zwölf Eröffnungen, tools/gen-k2-stellungen.js). Oft werden mehrere weiße Figuren angegriffen,
  // auch Bauern: Das Kind findet alle („Alle finden“, Entscheidung 8.12.).
  function alleAngegriffen(ctx, st) {
    const V = view(ctx), b = ctx.board;
    const liste = [...st.eigene, ...shuffle(st.stellungen.slice())].slice(0, st.runden);
    let k = 0, errors = 0, ziele = [], gefunden = new Set(), busy = true;
    ctx.select(() => false);
    const ziel = bb => bb.map((p, q) => (p && p !== 'K' && isW(p) && attackersOn(bb, q, 'b').length ? q : -1)).filter(q => q >= 0);
    const pfeile = q => attackersOn(V.b, q, 'b').map(a => [a, q, 'bad']);
    function zeichne() { const marks = {}; gefunden.forEach(q => marks[q] = 'good'); b.clearArrows(); V.draw(marks); gefunden.forEach(q => pfeile(q).forEach(([a, c, kd]) => b.arrow(a, c, kd))); }
    function load() {
      V.load(liste[k]); ziele = ziel(V.b); gefunden = new Set(); busy = false; zeichne();
      ctx.counter(`${k + 1}/${liste.length}`);
      ctx.say(k === 0 ? 'Jetzt du! Tippe alle deine Figuren an, die angegriffen werden.' : `Welche deiner Figuren werden angegriffen? Es ${ziele.length === 1 ? 'ist eine' : 'sind ' + ziele.length}.`);
    }
    b.on('tap', q => {
      if (busy || !V.b[q]) return;
      if (!isW(V.b[q])) { ctx.say('Das ist eine schwarze Figur. Gesucht sind deine weißen.', 'bad'); return; }
      if (V.b[q] === 'K') { ctx.say('Der König steht sicher. Such bei den anderen Figuren.', 'bad'); return; }
      if (gefunden.has(q)) return;
      const p = V.b[q].toLowerCase();
      if (!ziele.includes(q)) { errors++; b.flash(q, 'bad', 600); ctx.say(`${cap(DEIN_NOM[p])} wird nicht angegriffen. Keine schwarze Figur könnte ${IHN(p)} schlagen.`, 'bad'); return; }
      gefunden.add(q); zeichne();
      const a = attackersOn(V.b, q, 'b')[0], rest = ziele.length - gefunden.size;
      ctx.say(`Richtig! ${cap(DER[V.b[a].toLowerCase()])} greift ${DEIN[p]} an.` + (rest ? ` Noch ${rest === 1 ? 'eine' : rest}.` : ' Alle gefunden!'), 'good');
      if (!rest) { busy = true; k++; ctx.later(() => { if (k < liste.length) load(); else ctx.finish(...CA.quizResult(errors, liste.length)); }, 1900); }
    });
    ctx.buttons({ tip: () => { if (busy) return; const q = ziele.find(x => !gefunden.has(x)); if (q != null) { b.flash(q, 'bad', 900); ctx.say('Schau dir diese Figur genau an: Wer könnte sie schlagen?'); } } });
    // Vorführung mit der Stellung der Lehrkraft (Springer d5, Turm d8)
    const D = st.beispiel; V.load(D); const dz = ziel(V.b)[0], da = attackersOn(V.b, dz, 'b')[0];
    ctx.counter('Beispiel');
    vorfuehren(ctx, V, D, [
      { say: `${st.intro} Schau zu, hier ist ein Beispiel aus einer Partie.`, wait: 4200 },
      { say: `${cap(DER[V.b[da].toLowerCase()])} greift ${DEIN[V.b[dz].toLowerCase()]} an: Wäre Schwarz am Zug, könnte ${ER(V.b[da].toLowerCase()).toLowerCase()} ${IHN(V.b[dz].toLowerCase())} schlagen.`, arrows: [[da, dz, 'bad']], marks: { [dz]: 'threat' }, flash: [dz, 'bad'], wait: 4600 },
      { say: 'Alarm! In echten Partien werden oft mehrere Figuren gleichzeitig angegriffen, auch Bauern. Finde immer alle.', arrows: [[da, dz, 'bad']], marks: { [dz]: 'threat' }, wait: 3800 }
    ]).then(ok => { if (ok && ctx.alive()) load(); });
  }

  TYPES.attacked = (ctx, st) => st.stellungen ? alleAngegriffen(ctx, st) : tapQuiz(ctx, st, () => {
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
  }, (P, b) => {
    const a = attackersOn(b, P.target, 'b')[0], wer = b[a].toLowerCase(), ziel = b[P.target].toLowerCase();
    return [
      { say: `${st.intro} Schau zu, hier ist ein Beispiel.`, wait: 3800 },
      { say: `${cap(DER[wer])} greift ${DEIN[ziel]} an: Wäre Schwarz am Zug, könnte ${ER(wer).toLowerCase()} ${IHN(ziel)} schlagen.`, arrows: [[a, P.target, 'bad']], marks: { [P.target]: 'threat' }, flash: [P.target, 'bad'], wait: 4200 },
      { say: `Alarm! ${cap(DEIN_NOM[ziel])} ist in Gefahr. Jetzt du: Finde die angegriffene Figur.`, arrows: [[a, P.target, 'bad']], marks: { [P.target]: 'threat' }, wait: 2600 }
    ];
  });

  // Lehrkraft 8.12.: „Diese machen wir auch einfacher“ – wenige Figuren: Runde 1–4 zwei weiße und eine schwarze,
  // danach drei weiße und eine schwarze (dazu die Könige); genau eine weiße Figur ist beschützt
  TYPES.defended = (ctx, st) => tapQuiz(ctx, st, (k = 0) => {
    for (;;) {
      const b = randomPos(pickSet(k < 4 ? 2 : 3), pickBlack(1));
      const prot = whiteSquares(b).filter(q => defendersOf(b, q).length);
      if (prot.length === 1 && !whiteSquares(b).some(q => attackersOn(b, q, 'b').length)) return { fen: toFEN(mk(b, 'w')), target: prot[0] };
    }
  }, (P, q, b) => {
    const def = defendersOf(b, P.target);
    const arrows = def.map(a => [a, P.target, 'good']);
    if (q === P.target) return { ok: true, text: `Richtig! ${cap(DER[b[def[0]].toLowerCase()])} beschützt ${DEIN[b[q].toLowerCase()]}. Würde Schwarz ${b[q].toLowerCase() === 'q' ? 'sie' : 'ihn'} schlagen, schlägt Weiß zurück.`, arrows, marks: { [q]: 'good' } };
    return { ok: false, text: `Diese Figur ist nicht beschützt. Beschützt ist ${DEIN_NOM[b[P.target].toLowerCase()]}: Der grüne Pfeil zeigt, von wem.`, arrows, marks: { [P.target]: 'hint' } };
  }, (P, b) => {
    const d = defendersOf(b, P.target)[0], wer = b[d].toLowerCase(), ziel = b[P.target].toLowerCase();
    return [
      { say: `${st.intro} Schau zu, hier ist ein Beispiel.`, wait: 3800 },
      { say: `${cap(DER[wer])} beschützt ${DEIN[ziel]}: Würde Schwarz ${IHN(ziel)} schlagen, könnte Weiß sofort zurückschlagen.`, arrows: [[d, P.target, 'good']], marks: { [P.target]: 'good' }, flash: [P.target, 'good'], wait: 4400 },
      { say: 'Es ist ein schönes Gefühl, wenn jemand auf dich aufpasst. Jetzt du: Finde die beschützte Figur.', arrows: [[d, P.target, 'good']], marks: { [P.target]: 'good' }, wait: 3000 }
    ];
  });

  const DEN = { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame' };
  // Lehrkraft 9.12. („Lohnt sich das Schlagen“): feste, ganz einfache Stellungen. st.aufgaben = [{ fen, zug }], der Zug wird
  // gezeigt; Schwarz schlägt mit der billigsten Figur zurück (der König zuletzt). st.beispiele = zwei Stellungen zum Vorführen.
  function fest(A) {
    const b = parseFEN(A.fen).b, f = sqi(A.zug.slice(0, 2)), t = sqi(A.zug.slice(2, 4));
    const m = { from: f, to: t, piece: b[f], cap: b[t] }, after = applyMove(b, f, t);
    const w = q => (after[q] === 'k' ? 100 : WERT[after[q]]);
    const back = attackersOn(after, t, 'b').sort((x, y) => w(x) - w(y))[0];
    const net = back != null ? WERT[m.cap.toLowerCase()] - WERT[m.piece.toLowerCase()] : WERT[m.cap.toLowerCase()];
    return { fen: A.fen, m, back, res: back == null || net > 0 ? 'gewinn' : net === 0 ? 'gleich' : 'verlust', net };
  }
  // Was ist passiert? Ein Satz in Kinderworten
  function satz(P) {
    const a = P.m.piece.toLowerCase(), c = P.m.cap.toLowerCase();
    if (P.back == null) return `Du schlägst ${DEN[c]}, und Schwarz kann nicht zurückschlagen. Du gewinnst ${DEN[c]}: Klar lohnt sich das!`;
    if (P.res === 'gewinn') return `Du bekommst ${DEN[c]} (${WERT[c]}) und gibst ${DEIN[a]} (${WERT[a]}) her. Du bekommst mehr, als du hergibst: Das lohnt sich!`;
    if (P.res === 'gleich') return `Du bekommst ${DEN[c]} (${WERT[c]}) und gibst ${DEIN[a]} (${WERT[a]}) her. Beide gleich viel wert: gleich gut.`;
    return `Du bekommst ${DEN[c]} (${WERT[c]}), gibst aber ${DEIN[a]} (${WERT[a]}) her. Das lohnt sich nicht!`;
  }
  // Lohnt sich der Tausch? Ein weißer Schlag wird gezeigt. Seit 7.12.2026 (Lehrkraft): Knöpfe „Lohnt sich“, „Gleich gut“,
  // „Lohnt sich nicht“; nach jeder Aufgabe ein Satz, was passiert ist; vorher zwei Beispiele zum Zuschauen.
  TYPES.trade = (ctx, st) => {
    const V = view(ctx);
    const wanted = shuffle(Array.from({ length: st.runden }, (_, i) => ['gewinn', 'gleich', 'verlust'][i % 3]));
    let k = 0, errors = 0, P;
    ctx.select(() => false);
    function gen(kind) {
      for (let t = 0; t < 20000; t++) {
        const b = randomPos(pickSet(2), pickBlack(3));
        const caps = weisseZuege(b).filter(m => m.cap);
        for (const m of shuffle(caps)) {
          const after = applyMove(b, m.from, m.to);
          if (KG.schach(after, 'b')) continue;
          const back = attackersOn(after, m.to, 'b');
          // Kann Weiß nach dem Rückschlag noch einmal schlagen, stimmt „Schlag und Rückschlag“ nicht mehr (Fable K4): verwerfen
          if (back.some(r => attackersOn(applyMove(after, r, m.to), m.to, 'w').length || KG.schach(applyMove(after, r, m.to), 'w'))) continue;
          const net = back.length ? WERT[m.cap.toLowerCase()] - WERT[m.piece.toLowerCase()] : WERT[m.cap.toLowerCase()];
          const res = !back.length || net > 0 ? 'gewinn' : net === 0 ? 'gleich' : 'verlust';
          if (res === kind) return { fen: toFEN(mk(b, 'w')), m, back: back[0], res, net };
        }
      }
    }
    const anzahl = st.aufgaben ? st.aufgaben.length : st.runden;
    async function zeigeAblauf(P, text) {
      const a = P.m.piece.toLowerCase(), c = P.m.cap.toLowerCase();
      V.load(P.fen); ctx.board.clearArrows(); ctx.board.set({ labels: {} }); V.draw({ [P.m.from]: 'hint' }); ctx.board.arrow(P.m.from, P.m.to, 'good', 2400);
      ctx.say(text); if (!await ctx.wait(2600)) return false;
      V.move(P.m.from, P.m.to); V.draw({ [P.m.to]: 'good' }); ctx.board.set({ labels: { [P.m.to]: '+' + WERT[c] } });
      if (P.back != null) {
        ctx.say('Schwarz schlägt zurück …'); if (!await ctx.wait(900)) return false;
        ctx.board.arrow(P.back, P.m.to, 'bad', 1500); if (!await ctx.wait(1500)) return false;
        V.move(P.back, P.m.to); V.draw({ [P.m.to]: 'bad' }); ctx.board.set({ labels: { [P.m.to]: '+' + WERT[c] + ' −' + WERT[a] } });
      }
      ctx.say(satz(P), P.res === 'verlust' ? 'bad' : 'good');
      return ctx.wait(4600);
    }
    async function vorfuehrung() {
      // Johannes 7.12.: vorher stand zu lange ein leeres Brett da – die erste Beispielstellung steht gleich
      const B1 = st.beispiele ? fest(st.beispiele[0]) : gen('gewinn'), B2 = st.beispiele ? fest(st.beispiele[1]) : gen('verlust');
      ctx.counter('Beispiel'); V.load(B1.fen); V.draw(); ctx.say(st.intro); if (!await ctx.wait(3000)) return false;
      if (!await zeigeAblauf(B1, `Schau zu! ${cap(DER[B1.m.piece.toLowerCase()])} schlägt ${DEN[B1.m.cap.toLowerCase()]}.`)) return false;
      if (!await zeigeAblauf(B2, `Noch ein Beispiel: ${DER[B2.m.piece.toLowerCase()]} schlägt ${DEN[B2.m.cap.toLowerCase()]}. Pass auf, was danach passiert.`)) return false;
      return true;
    }
    function load() {
      P = st.aufgaben ? fest(st.aufgaben[k]) : gen(wanted[k]); V.load(P.fen); ctx.board.clearArrows(); ctx.board.set({ labels: {} }); V.draw({ [P.m.from]: 'hint' });
      ctx.board.arrow(P.m.from, P.m.to, 'good');
      ctx.counter(`${k + 1}/${anzahl}`);
      const was = `${cap(DER[P.m.piece.toLowerCase()])} schlägt ${DEN[P.m.cap.toLowerCase()]}.`;
      ctx.say(k === 0 ? `Jetzt du! ${was} Lohnt sich das?` : `Und jetzt? ${was} Lohnt sich das?`);
      const knopf = (v, t) => `<button class="btn" data-v="${v}" style="width:auto;height:auto">${t}</button>`;
      const e = ctx.tray(knopf('gewinn', 'Lohnt sich') + knopf('gleich', 'Gleich gut') + knopf('verlust', 'Lohnt sich nicht'));
      e.querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => answer(x.dataset.v)));
    }
    // Johannes 7.12.: nach jeder Antwort wird gezeigt, was passiert, mit Zahlen (+ was du bekommst, − was du hergibst)
    async function answer(v) {
      ctx.tray(null);
      const ok = v === P.res, a = P.m.piece.toLowerCase(), c = P.m.cap.toLowerCase(); if (!ok) errors++;
      ctx.say(ok ? 'Richtig! Schau, was passiert …' : 'Nicht ganz. Schau, was passiert …', ok ? 'good' : 'bad');
      ctx.board.arrow(P.m.from, P.m.to, 'good', 900); if (!await ctx.wait(800)) return;
      V.move(P.m.from, P.m.to); V.draw({ [P.m.to]: 'good' }); ctx.board.set({ labels: { [P.m.to]: '+' + WERT[c] } });
      if (!await ctx.wait(1100)) return;
      if (P.back != null) {
        ctx.board.arrow(P.back, P.m.to, 'bad', 1000); if (!await ctx.wait(900)) return;
        V.move(P.back, P.m.to); V.draw({ [P.m.to]: 'bad' }); ctx.board.set({ labels: { [P.m.to]: '+' + WERT[c] + ' −' + WERT[a] } });
        if (!await ctx.wait(700)) return;
      }
      ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + satz(P), ok ? 'good' : 'bad');
      k++;
      ctx.later(() => { if (k < anzahl) load(); else ctx.finish(...CA.quizResult(errors, anzahl)); }, ok ? 3200 : 4200);
    }
    ctx.buttons({});
    if (st.kurz) load(); // Kurz wiederholen: ohne die beiden Beispiele (Fehlerliste 18.12., F6)
    else vorfuehrung().then(ok => { if (ok && ctx.alive()) load(); });
  };

  // ---------- Figuren schlagen mit Zugfolge (Lehrkraft 9.12.2026) ----------
  // „Was mich stört: dass Weiß immer am Zug ist. Weiß schlägt den Springer, dann zieht der schwarze Läufer so, dass er
  // geschlagen werden kann, und man schlägt noch einmal. Das Kind muss nur suchen, wie es die Figur schlagen kann.“
  // Runde: { figur, start, schwarz: [[typ, feld], …] }. Nach jedem Schlag macht Schwarz einen „dummen“ Zug: eine Figur zieht
  // (ohne zu schlagen) auf ein Feld, das Weiß angreift. Ohne Könige wie in Kapitel 1.
  // ---------- Schlagen je Figur (Lehrkraft 11.12. abends) ----------
  // Beim Einführen des Schlagens soll jeder Schlag genau EIN Zug sein: Weiß schlägt, dann „opfert“ sich sofort eine
  // schwarze Figur (sie zieht auf ein Feld, auf dem Weiß sie schlagen kann), und es gibt immer genau einen Schlag.
  // Schwarz schlägt nie. Die Stellungen werden erzeugt und vorher ganz durchgerechnet.
  const wSchlaege = bb => legalMoves(mk(bb, 'w')).filter(m => m.cap);
  const schwarzRest = bb => bb.filter(p => p && !isW(p)).length;
  // Opferzüge: Schwarz zieht (ohne zu schlagen) so, dass genau diese Figur von Weiß geschlagen werden kann
  function opferZuege(bb) {
    return pseudoMoves(mk(bb, 'b')).filter(m => !m.cap && !m.promo).filter(m => {
      const n = applyMove(bb, m.from, m.to), z = wSchlaege(n);
      return z.length && z.every(x => x.to === m.to);
    });
  }
  // Weiß am Zug: genau ein Schlag, und danach geht es mit einem Opfer immer weiter, bis alles geschlagen ist.
  // Schwarz soll dabei nie die weiße Figur schlagen können (sonst wundern sich die Kinder, warum Schwarz es nicht tut).
  function opferKette(bb, tiefe = 6) {
    const z = wSchlaege(bb);
    if (z.length !== 1) return false;
    const n = applyMove(bb, z[0].from, z[0].to);
    if (!schwarzRest(n)) return true;
    if (!tiefe || pseudoMoves(mk(n, 'b')).some(y => y.cap)) return false;
    return opferZuege(n).some(m => opferKette(applyMove(n, m.from, m.to), tiefe - 1));
  }
  // Stellung erzeugen: weiße Figur, `n` schwarze Figuren, genau eine sofort schlagbar
  function genOpferRunde(figur, n, rnd = Math.random) {
    const typen = figur === 'p' ? ['n', 'b', 'r', 'p'] : ['n', 'b', 'r', 'p', 'p'];
    for (let v = 0; v < 4000; v++) {
      const bb = Array(64).fill('');
      const w = figur === 'p' ? 8 + Math.floor(rnd() * 8) : Math.floor(rnd() * 64); // Bauer auf seiner Grundreihe: keine Umwandlung
      bb[w] = figur.toUpperCase();
      let ok = true;
      for (let i = 0; i < n && ok; i++) {
        let q = -1;
        for (let t = 0; t < 40; t++) { const x = Math.floor(rnd() * 64); if (!bb[x] && (x >> 3) > 0 && (x >> 3) < 7) { q = x; break; } }
        if (q < 0) ok = false; else bb[q] = typen[Math.floor(rnd() * typen.length)];
      }
      if (!ok || pseudoMoves(mk(bb, 'b')).some(y => y.cap)) continue;
      if (opferKette(bb)) return { figur, start: sqn(w), schwarz: bb.map((p, q) => p && !isW(p) ? [p, sqn(q)] : null).filter(Boolean) };
    }
    return null;
  }
  CA.genOpferRunde = genOpferRunde; CA.opferKette = (fen) => opferKette(parseFEN(fen).b);

  TYPES.schlagfolge = (ctx, st) => {
    const V = view(ctx), b = ctx.board;
    let ri = 0, fehler = 0, busy = true;
    ctx.hearts(null);
    const fen = R => { const x = Array(64).fill(''); x[sqi(R.start)] = R.figur.toUpperCase(); R.schwarz.forEach(([t, q]) => { x[sqi(q)] = t; }); return toFEN(mk(x, 'w')); };
    const schlaege = () => legalMoves(mk(V.b, 'w')).filter(m => m.cap);
    // dummer Zug: nicht schlagen, danach von Weiß angreifbar; lieber eine Figur, die vorher nicht angreifbar war
    // Runden: feste (st.runden als Liste) oder erzeugt (st.figur + st.schwarz = Anzahl schwarzer Figuren je Runde)
    const RUNDEN = Array.isArray(st.runden) ? st.runden : st.schwarz.map(n => genOpferRunde(st.figur, n) || genOpferRunde(st.figur, 2));
    st = Object.assign({}, st, { runden: RUNDEN });
    function dummerZug(bb) {
      // erst: ein Opfer, mit dem die Kette sicher bis zum Ende aufgeht
      const opfer = opferZuege(bb).filter(m => opferKette(applyMove(bb, m.from, m.to)));
      if (opfer.length) return pick(opfer);
      const angegriffen = x => new Set(legalMoves(mk(x, 'w')).filter(m => m.cap).map(m => m.to));
      const vorher = angegriffen(bb);
      const kand = pseudoMoves(mk(bb, 'b')).filter(m => !m.cap && !m.promo).filter(m => angegriffen(applyMove(bb, m.from, m.to)).has(m.to));
      const neu = kand.filter(m => !vorher.has(m.from));
      return (neu.length ? pick(neu) : kand.length ? pick(kand) : pseudoMoves(mk(bb, 'b')).find(m => !m.cap)) || null;
    }
    const rest = () => V.b.filter(p => p && !isW(p)).length;
    function load() {
      const R = st.runden[ri]; V.load(fen(R)); b.clearArrows(); if (ctx.buehne) { b.neueAufgabe(); knoepfe(); } V.draw(); busy = false;
      ctx.counter(`Runde ${ri + 1}/${st.runden.length}`);
      ctx.say(R.text || (ri === 0 ? (st.vorfuehrung === false ? st.intro + ' Schlag eine schwarze Figur!' : mitDemo ? 'Schlag eine schwarze Figur: Zieh auf ihr Feld.' : 'Jetzt du! Schlag eine schwarze Figur.') : `Schlag mit ${DEM[R.figur]} eine schwarze Figur. Danach zieht Schwarz.`));
      ctx.select(q => !busy && isW(V.b[q]), (f, t) => legalMoves(mk(V.b, 'w')).some(m => m.from === f && m.to === t), () => (busy ? -1 : V.b.findIndex(isW)));
    }
    const DEM = { r: 'dem Turm', b: 'dem Läufer', n: 'dem Springer', q: 'der Dame', p: 'dem Bauern', k: 'dem König' };
    b.on('tap', () => {}); b.on('select', () => {});
    b.on('move', (f, t) => {
      if (busy || !isW(V.b[f])) return;
      const ms = legalMoves(mk(V.b, 'w')), m = ms.find(x => x.from === f && x.to === t);
      if (!m) { fehler++; ctx.say(`So zieht ${DER[V.b[f].toLowerCase()]} nicht.`, 'bad'); b.select(-1); return; }
      if (!m.cap && schlaege().length) { fehler++; ctx.say('Das war kein Schlag. Such eine schwarze Figur, die du schlagen kannst!', 'bad'); b.select(-1); return; }
      busy = true; V.move(f, t); V.draw(m.cap ? { [t]: 'good' } : {});
      if (!rest()) {
        ctx.say('Alle geschlagen!', 'good'); ri++;
        ctx.later(() => {
          if (ri < st.runden.length) return load();
          const stars = fehler === 0 ? 3 : fehler <= 2 ? 2 : 1;
          ctx.finish(stars, fehler ? `${fehler} ${fehler === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Alles auf Anhieb geschlagen!');
        }, ctx.buehne ? 0 : 1300); // mit Übergängen: erst speichern, dann feiern
        return;
      }
      ctx.say(m.cap ? 'Zack! Jetzt ist Schwarz am Zug …' : 'Schwarz ist am Zug …', m.cap ? 'good' : '');
      ctx.later(() => {
        const z = dummerZug(V.b);
        if (z) { b.arrow(z.from, z.to, 'bad', 1200); V.move(z.from, z.to); V.draw(); }
        busy = false;
        ctx.say(schlaege().length ? 'Schwarz hat gezogen. Welche Figur kannst du jetzt schlagen?' : 'Schwarz hat gezogen. Komm näher heran!');
      }, 900);
    });
    // Vorführung (Lehrkraft 8.12.: der Turm schlägt wirklich; 9.12.: mit Zugfolge)
    // Gesprochene Vorführung (25.12., Sprecherdrehbuch in docs/): feste Stellung, damit eine Aufnahme immer passt. Der Turm schlägt
    // erst senkrecht, dann waagerecht. Jede Bewegung hängt an ihrer Sprechblase, nicht an festen Zeiten.
    async function sprechdemo() {
      const zug = async (a, z, gut) => { V.move(sqi(a), sqi(z)); V.draw(gut ? { [sqi(z)]: 'good' } : {}); return ctx.wait(b.zugdauer(a, z) + 60); };
      V.load('6n1/8/3b4/8/8/8/3R4/8 w - - 0 1'); b.clearArrows(); b.neueAufgabe(); V.draw(); ctx.counter('Beispiel'); ctx.select(() => false); ctx.buttons({});
      return await ctx.sprich('k2-turm.1')
        && await ctx.sprich('k2-turm.2', { bei: { turm: () => b.flash(sqi('d2'), 'hint', 1100) } })
        && await ctx.sprich('k2-turm.3', { bei: { los: () => b.arrow(sqi('d2'), sqi('d6'), 'good', 1500) }, danach: 0 })
        && await zug('d2', 'd6', true) && await ctx.sprich('k2-turm.4')
        && await ctx.sprich('alle.schwarz-dran', { danach: 60 }) && await zug('g8', 'f6')
        && await ctx.sprich('k2-turm.5', { bei: { los: () => b.arrow(sqi('d6'), sqi('f6'), 'good', 1700) }, danach: 60 })
        && await zug('d6', 'f6', true) && await ctx.sprich('alle.jetzt-du');
    }
    function zeigDemo(nochmal) {
      busy = true;
      if (nochmal || ctx.buehne.vorherWert) ctx.tray('<button class="btn" data-los="1">Überspringen</button>').querySelector('[data-los]').addEventListener('click', () => { ctx.bump(); ctx.tray(null); load(); });
      sprechdemo().then(ok => { if (ok && ctx.alive()) { ctx.tray(null); load(); } });
    }
    async function vorfuehrung() {
      const R = st.runden[0]; V.load(fen(R)); b.clearArrows(); V.draw(); ctx.counter('Beispiel'); ctx.select(() => false);
      ctx.say(st.intro + ' Schau zu!'); if (!await ctx.wait(3800)) return false;
      const m1 = schlaege()[0]; b.arrow(m1.from, m1.to, 'good', 1400);
      ctx.say(`${cap(DER[V.b[m1.from].toLowerCase()])} schlägt ${DEN[V.b[m1.to].toLowerCase()]}: Er zieht einfach auf ihr Feld.`); if (!await ctx.wait(2600)) return false;
      V.move(m1.from, m1.to); V.draw({ [m1.to]: 'good' }); ctx.say('Zack! Die Figur ist geschlagen und muss vom Brett.', 'good'); if (!await ctx.wait(2400)) return false;
      const z = dummerZug(V.b);
      if (z) {
        ctx.say('Jetzt ist Schwarz am Zug. Schau, was Schwarz macht …'); if (!await ctx.wait(1600)) return false;
        b.arrow(z.from, z.to, 'bad', 1400); V.move(z.from, z.to); V.draw(); if (!await ctx.wait(1000)) return false;
        ctx.say('Ungeschickt! Jetzt steht die schwarze Figur so, dass Weiß sie schlagen kann.'); if (!await ctx.wait(3000)) return false;
        const m2 = schlaege()[0];
        if (m2) { b.arrow(m2.from, m2.to, 'good', 1200); if (!await ctx.wait(1100)) return false; V.move(m2.from, m2.to); V.draw({ [m2.to]: 'good' }); ctx.say('Zack! Wieder geschlagen.', 'good'); if (!await ctx.wait(2000)) return false; }
      }
      ctx.say('Weiß zieht, dann Schwarz, dann wieder Weiß. Jetzt du!', 'good'); return ctx.wait(2200);
    }
    const mitDemo = ctx.buehne && st.sprechdemo;
    const knoepfe = () => ctx.buttons({ tip: () => { if (busy) return; const m = schlaege()[0]; if (m) { b.arrow(m.from, m.to, 'good', 1600); ctx.say('Diese Figur kannst du schlagen.'); } }, demo: mitDemo ? () => { if (busy) return; ctx.bump(); zeigDemo(true); } : null });
    knoepfe();
    if (st.vorfuehrung === false) load();
    else if (mitDemo) zeigDemo(false);
    else vorfuehrung().then(ok => { if (ok && ctx.alive()) load(); });
  };

  // ---------- Prüfung Kapitel 2, neu (Lehrkraft 9.12.2026: „Neue einfache Prüfung“) ----------
  // Sechs Aufgaben ohne Tipps: „Lohnt sich?“ (art 'tausch': { fen, zug }) und „Finde den Schlag“ (art 'schlag': { fen, gut,
  // text }). Bestanden mit 5 von 6. Nach jeder Antwort ein kurzer Satz, was richtig gewesen wäre.
  TYPES.pruefung2 = (ctx, st) => {
    const V = view(ctx), b = ctx.board, A = st.aufgaben;
    let k = 0, errors = 0, busy = true, P = null;
    ctx.hearts(null);
    const weiter = ok => { if (!ok) errors++; k++; busy = true; ctx.later(() => { if (k < A.length) load(); else ctx.finish(...CA.quizResult(errors, A.length)); }, ok ? 2200 : 3600); };
    function load() {
      const T = A[k]; V.load(T.fen); b.clearArrows(); b.set({ labels: {} }); ctx.counter(`${k + 1}/${A.length}`); busy = false;
      if (T.art === 'tausch') {
        P = fest(T); V.draw({ [P.m.from]: 'hint' }); b.arrow(P.m.from, P.m.to, 'good');
        ctx.select(() => false);
        ctx.say(`${k === 0 ? st.intro + ' ' : ''}${cap(DER[P.m.piece.toLowerCase()])} schlägt ${DEN[P.m.cap.toLowerCase()]}. Lohnt sich das?`);
        const knopf = (v, t) => `<button class="btn" data-v="${v}" style="width:auto;height:auto">${t}</button>`;
        ctx.tray(knopf('gewinn', 'Lohnt sich') + knopf('gleich', 'Gleich gut') + knopf('verlust', 'Lohnt sich nicht'))
          .querySelectorAll('[data-v]').forEach(x => x.addEventListener('click', () => {
            if (busy) return; busy = true; ctx.tray(null);
            const ok = x.dataset.v === P.res; ctx.say((ok ? 'Richtig! ' : 'Leider nicht. ') + satz(P), ok ? 'good' : 'bad'); weiter(ok);
          }));
      } else {
        P = null; V.draw(); ctx.tray(null);
        ctx.say(`${k === 0 ? st.intro + ' ' : ''}${T.text}`);
        // Der König darf mitmachen, wenn er in der Aufgabe schlagen soll (Prüfung seit 12.12. abends: je Figur ein Schlag)
        ctx.select(q => !busy && isW(V.b[q]) && (V.b[q] !== 'K' || (T.gut || []).some(g => sqi(g.slice(0, 2)) === q)), (f, t) => KG.zuege(V.b, 'w').some(m => m.from === f && m.to === t));
      }
    }
    b.on('tap', () => {});
    b.on('select', () => {});
    b.on('move', (f, t) => {
      const T = A[k];
      if (busy || !T || T.art !== 'schlag') return;
      if (!KG.zuege(V.b, 'w').some(m => m.from === f && m.to === t)) { ctx.say(`So zieht ${DER[V.b[f].toLowerCase()]} nicht.`, 'bad'); b.select(-1); return; }
      busy = true; const zug = sqn(f) + sqn(t), ok = T.gut.includes(zug), cap0 = V.b[t];
      V.move(f, t); V.draw({ [t]: ok ? 'good' : 'bad' });
      if (ok) ctx.say('Richtig! ' + (T.warum || ''), 'good');
      else { const g = T.gut[0]; b.arrow(sqi(g.slice(0, 2)), sqi(g.slice(2, 4)), 'good', 3200); ctx.say((cap0 ? 'Leider nicht. ' : 'Das war kein Schlag. ') + (T.warum ? 'Besser: ' + T.warum : 'Der grüne Pfeil zeigt den besseren Schlag.'), 'bad'); }
      weiter(ok);
    });
    ctx.buttons({});
    load();
  };

  // ---------- Was ist mehr wert? Seit 7.12.2026 als Memory (Lehrkraft: „Man deckt den Turm auf und sucht drei Bauern
  // oder die Zahl 5“). Zwei Karten passen, wenn sie gleich viel wert sind: Figur, Zahl oder eine Reihe Bauern.
  TYPES.values = (ctx, st) => {
    ctx.showBoard(false);
    const PAARE = [[{ p: 'p' }, { n: 1 }], [{ p: 'n' }, { n: 3 }], [{ p: 'b' }, { bauern: 3 }], [{ p: 'r' }, { n: 5 }], [{ p: 'q' }, { n: 9 }], [{ p: 'r' }, { bauern: 5 }]];
    const wert = c => (c.p ? val(c.p) : c.n || c.bauern);
    const name = c => (c.p ? NAME[c.p] : c.n ? `die Zahl ${c.n}` : `${c.bauern} Bauern`);
    const karten = shuffle(PAARE.flat().map((c, i) => ({ ...c, id: i })));
    const offen = new Set(), fertig = new Set(); let zuege = 0, sperre = false;
    const bild = img => `<span style="display:inline-block;width:20px;height:22px;background:url('${img}') center/contain no-repeat"></span>`;
    function gesicht(c) {
      if (c.p) return `<span style="display:block;width:100%;height:100%;background:url('${PIECE_IMG[c.p.toUpperCase()]}') center/70% no-repeat"></span>`;
      if (c.n) return `<span style="font:700 40px/1 system-ui,sans-serif;color:var(--ink,#222)">${c.n}</span>`;
      return `<span style="display:flex;flex-wrap:wrap;justify-content:center;gap:2px;max-width:70px;overflow:hidden">${bild(PIECE_IMG.P).repeat(c.bauern)}</span>`; // Johannes 7.12.: 5 Bauern ragten aus der Karte
    }
    function zeichne() {
      const e = ctx.tray(`<div style="width:100%;text-align:center;color:var(--muted);margin:0 0 8px">Bauer 1 · Springer 3 · Läufer 3 · Turm 5 · Dame 9</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:460px;margin:0 auto">${karten.map(c => {
          const auf = offen.has(c.id) || fertig.has(c.id);
          return `<button data-k="${c.id}" aria-label="${auf ? name(c) : 'verdeckte Karte'}" style="height:92px;border-radius:12px;border:2px solid ${fertig.has(c.id) ? 'var(--good,#2e8b57)' : '#c9b48a'};background:${auf ? '#fffaf0' : '#e8d3a5'};display:flex;align-items:center;justify-content:center;font-size:30px;cursor:pointer">${auf ? gesicht(c) : '🐾'}</button>`;
        }).join('')}</div>`);
      e.querySelectorAll('[data-k]').forEach(x => x.addEventListener('click', () => tippe(+x.dataset.k)));
    }
    function tippe(id) {
      if (sperre || offen.has(id) || fertig.has(id)) return;
      offen.add(id); zeichne();
      if (offen.size < 2) { const c = karten.find(x => x.id === id); ctx.say(`${name(c)}: ${wert(c)}. Finde eine Karte, die genauso viel wert ist.`); return; }
      zuege++; ctx.counter(`${fertig.size / 2} / ${PAARE.length} Paare`);
      const [a, c] = [...offen].map(x => karten.find(y => y.id === x));
      if (wert(a) === wert(c)) {
        offen.forEach(x => fertig.add(x)); offen.clear(); zeichne(); ctx.counter(`${fertig.size / 2} / ${PAARE.length} Paare`);
        ctx.say(`Passt! ${name(a)} und ${name(c)}: beide ${wert(a)} wert.`, 'good');
        if (fertig.size === karten.length) {
          const stars = zuege <= 10 ? 3 : zuege <= 15 ? 2 : 1;
          ctx.later(() => ctx.finish(stars, `Alle Paare gefunden, mit ${zuege} Versuchen.`), 1400);
        }
        return;
      }
      sperre = true;
      ctx.say(`${name(a)} ist ${wert(a)} wert, ${name(c)} ${wert(c)}. Das passt nicht.`, 'bad');
      ctx.later(() => { offen.clear(); sperre = false; zeichne(); }, 1700);
    }
    ctx.buttons({});
    ctx.counter(`0 / ${PAARE.length} Paare`);
    zeichne();
    ctx.say(st.intro);
  };

  // ---------- Vorsicht! / Armee gegen Armee ----------
  TYPES.guard = (ctx, st) => {
    const V = view(ctx);
    const benutzt = new Set(); // dieselbe Aufgabe nicht zweimal in einem Durchlauf (Fable S11)
    const list = st.aufgaben.map(path => { const pool = poolGet(path), frei = pool.filter(a => !benutzt.has(a.fen)), a = pick(frei.length ? frei : pool); benutzt.add(a.fen); return a; });
    let k = 0, hearts = CA.VERSUCHE, lost = 0, failed = false, tipUsed = 0, P, lastK = -1;
    const pfeilIn = new Set();
    let schritt = 0, aufWeg = true; // Solange das Kind dem geprüften Lösungsweg folgt, kommt der Tipp ohne Rechnen von dort
    const state = { busy: false, showDots: st.help === 1, danger: false, help: st.help, mitKoenig: !!st.mitKoenig };
    function load(text) {
      if (k !== lastK) { lastK = k; hearts = CA.VERSUCHE; ctx.hearts(st.mitKoenig ? null : hearts); } // neue Aufgabe: Versuche wieder voll
      // „Auch der König schlägt“: Verlieren kann man nichts, darum keine Tatzen (Lehrkraft 7.12. auf Frage von Johannes);
      // verbotene Königszüge werden erklärt und zählen für die Sterne
      schritt = 0; aufWeg = true;
      P = list[k]; V.load(P.fen); state.busy = false; state.showDots = st.help === 1; state.danger = false; state.extraMarks = {};
      ctx.counter(`${k + 1}/${list.length}`);
      H.dots(-1);
      ctx.say(text || (k === 0 && !st.vorfuehrung ? st.intro : `Schlag alle ${blacks(V.b)} schwarzen Figuren. Den König lässt du stehen.`));
    }
    const H = whiteMoveHandler(ctx, V, state, (from, to) => {
      if (aufWeg && P.loesung[schritt] && P.loesung[schritt].slice(0, 4) === sqn(from) + sqn(to)) schritt++; else aufWeg = false;
      const n = blacks(V.b);
      if (!n) {
        k++; state.busy = true; ctx.say('Alle geschlagen!', 'good');
        if (k < list.length) ctx.later(() => load(), 1000);
        else {
          if (st.mitKoenig) {
            const v = state.verboten || 0, stars = CA.pfeilDeckel(Math.max(1, (v === 0 ? 3 : v <= 2 ? 2 : 1) - (tipUsed > 2 ? 1 : 0)), pfeilIn);
            ctx.later(() => ctx.finish(stars, v ? `${v} ${v === 1 ? 'verbotener Königszug' : 'verbotene Königszüge'} versucht.` : 'Kein einziger verbotener Königszug!'), 600);
            return;
          }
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
        if (!state.danger) { state.danger = true; ctx.say((st.tipp ? st.tipp + ' ' : '') + 'Tippe auf eine Figur: Rote Punkte sind gefährlich, dort wird sie geschlagen.'); H.dots(ctx.board.selected); return; }
        // Auf dem Lösungsweg: nächsten Zug von dort (sofort). Sonst kurz suchen, mit kleinem Budget (Fable K3: Einfrieren).
        let zug = null;
        if (aufWeg && P.loesung[schritt]) { const mv = P.loesung[schritt]; zug = [sqi(mv.slice(0, 2)), sqi(mv.slice(2, 4))]; }
        else { const sol = solve(V.b, blacks(V.b) + 2, 6000, state.mitKoenig); if (sol) zug = sol[0]; }
        if (zug) { pfeilIn.add(k); ctx.board.arrow(zug[0], zug[1], 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
        else ctx.say('Von hier finde ich keinen sicheren Weg. Tippe auf „Neu“ und dann noch einmal auf „Tipp“: Dann zeige ich dir den Weg von Anfang an.', 'bad');
      },
      restart: () => { if (!state.busy) load('Neu aufgebaut.'); }
    });
    // Vorführung (Lehrkraft 7.12.: „demonstrieren und kommentieren, wie man denkt und was man macht“):
    // eine andere Aufgabe aus demselben Vorrat wird Zug für Zug vorgespielt und erklärt.
    async function vorfuehrung() {
      const pool = poolGet(st.aufgaben[0]), A = pick(pool.filter(a => !benutzt.has(a.fen)).length ? pool.filter(a => !benutzt.has(a.fen)) : pool);
      state.busy = true; ctx.counter('Beispiel'); V.load(A.fen); ctx.board.clearArrows(); V.draw();
      ctx.say(st.intro + ' Schau zu, wie ich denke.'); if (!await ctx.wait(4200)) return false;
      const DEN = { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame' };
      for (const mv of A.loesung) {
        const f = sqi(mv.slice(0, 2)), t = sqi(mv.slice(2, 4)), p = V.b[f].toLowerCase(), c = V.b[t] ? V.b[t].toLowerCase() : '';
        let text;
        if (c) {
          const nach = applyMove(V.b, f, t), zurueck = attackersOn(nach, t, 'b').length;
          text = zurueck ? `${c === 'q' ? 'Die schwarze Dame' : 'Der schwarze ' + NAME[c]} ist zwar beschützt, aber ${DEIN_NOM[p]} auch: Zurückschlagen lohnt sich für Schwarz nicht. Ich schlage!` : `${cap(DEN[c])} beschützt niemand. Ich schlage ${c === 'q' ? 'sie' : 'ihn'}!`;
        } else {
          const falle = weisseZuege(V.b).filter(m => m.cap && blackGains(applyMove(V.b, m.from, m.to)).length);
          text = falle.length ? 'Sofort schlagen wäre gefährlich, dann schlägt Schwarz zurück. Ich ziehe erst auf das Feld beim grünen Pfeil. Dort kann mich niemand schlagen.' : `Ich ziehe auf das Feld beim grünen Pfeil. Dort bin ich sicher, und von dort komme ich an die nächste Figur.`;
        }
        ctx.say(text); ctx.board.arrow(f, t, 'good', 2600); if (!await ctx.wait(3000)) return false;
        V.move(f, t); V.draw(); if (!await ctx.wait(700)) return false;
      }
      ctx.say('Alle geschlagen, und ich habe keine Figur verloren. Jetzt du!', 'good');
      return ctx.wait(2400);
    }
    if (st.vorfuehrung) vorfuehrung().then(ok => { if (ok && ctx.alive()) load(); }); else load();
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

  // ---------- Auch der König schlägt (Lehrkraft 8.12.2026, Entwurf „Kapitel 2 schachdidaktik“) ----------
  // Erst eine Vorführung in drei Bildern (der schwarze König steht dabei weit weg; ab Bild 2 macht er „dumme Züge“, Zugfolge), dann die drei Stellungen der
  // Lehrkraft: Jede hat genau einen Schlag für den König. Verbotene Königszüge werden erklärt und kosten Sterne, Tatzen gibt es keine.
  // Lehrkraft 12.12.: einfachere Vorführung – ein Schnapp, dann ein Verbot mit sichtbarem Beschützer
  const KOENIG_VORFUEHRUNG = [
    { fen: 'k7/8/8/3b4/3K4/8/8/8 w - - 0 1', text: 'Auch der König kann schlagen! Er zieht ein Feld weit auf die Figur, wie sonst auch.', zuege: ['d4d5'], nach: 'Zack, der Läufer ist weg!' },
    { fen: 'k7/8/2p5/3pn3/3K4/8/8/8 w - - 0 1', text: 'Der König schnappt Figuren, die ganz allein stehen.', zuege: ['d4e5'], nach: 'Der Springer stand allein. Schnapp!',
      halt: ['e5d5', 'Aber diesen Bauern darf er nicht schlagen: Der andere Bauer beschützt ihn (roter Pfeil). Dort würde der König angegriffen, und das ist verboten.', 'c6'] }
  ];
  TYPES.koenigschlag = (ctx, st) => {
    const V = view(ctx), b = ctx.board;
    let k = 0, verboten = 0, busy = true, P, gezeigt = false;
    ctx.hearts(null);
    const NAME_AKK = { p: 'den Bauern', n: 'den Springer', b: 'den Läufer', r: 'den Turm', q: 'die Dame' };
    async function vorfuehrung() {
      ctx.select(() => false); ctx.counter('Beispiel');
      if (ctx.buehne && (gezeigt || ctx.buehne.vorherWert)) ctx.tray('<button class="btn" data-los="1">Überspringen</button>').querySelector('[data-los]').addEventListener('click', () => { ctx.bump(); ctx.tray(null); load(); });
      gezeigt = true;
      for (const B of KOENIG_VORFUEHRUNG) {
        V.load(B.fen); b.clearArrows(); V.draw(); ctx.say(B.text);
        if (!await ctx.wait(3600)) return false;
        for (let i = 0; i < B.zuege.length; i++) {
          if (B.zwischen && B.zwischen[i]) { b.arrow(sqi('b5'), sqi('c6'), 'bad', 2600); ctx.say(B.zwischen[i]); if (!await ctx.wait(3800)) return false; }
          const f = sqi(B.zuege[i].slice(0, 2)), t = sqi(B.zuege[i].slice(2)), cap0 = V.b[t];
          b.arrow(f, t, 'good', B.schnell ? 600 : 800); if (!await ctx.wait(B.schnell ? 550 : 750)) return false;
          V.move(f, t); V.draw(cap0 ? { [t]: 'good' } : {}); if (!await ctx.wait(B.schnell ? 350 : 450)) return false;
          // Lehrkraft 9.12.: Zugfolge – der schwarze König macht „dumme Züge“, während der weiße sich anschleicht
          if (B.schwarz && i < B.zuege.length - 1) {
            const z = B.schwarz[i % B.schwarz.length], zf = sqi(z.slice(0, 2)), zt = sqi(z.slice(2));
            b.arrow(zf, zt, 'bad', 500); V.move(zf, zt); V.draw(); if (!await ctx.wait(B.schnell ? 350 : 500)) return false;
          }
        }
        if (B.nach) { ctx.say(B.nach, 'good'); if (!await ctx.wait(1800)) return false; }
        if (B.halt) {
          const f = sqi(B.halt[0].slice(0, 2)), t = sqi(B.halt[0].slice(2));
          b.arrow(f, t, 'bad', 5200); if (B.halt[2]) b.arrow(sqi(B.halt[2]), t, 'bad', 5200); V.draw({ [t]: 'danger' }); b.flash(t, 'bad', 900); ctx.say(B.halt[1], 'bad');
          if (!await ctx.wait(6500)) return false;
        }
      }
      ctx.say('Jetzt du! Schnapp dir mit dem König eine Figur.', 'good');
      return ctx.wait(1400);
    }
    function load() {
      P = st.aufgaben[k]; V.load(P); b.clearArrows(); if (ctx.buehne) { b.neueAufgabe(); ctx.tray(null); } V.draw(); busy = false;
      ctx.counter(`${k + 1}/${st.aufgaben.length}`);
      ctx.say(k === 0 ? 'Welche Figur kann sich dein König schnappen? Zieh ihn dorthin.' : 'Welche Figur kann sich der König hier schnappen?');
      const wk = V.b.indexOf('K');
      ctx.select(q => !busy && q === wk, (from, to) => KG.zuege(V.b, 'w').some(m => m.from === from && m.to === to), () => (busy ? -1 : V.b.indexOf('K')));
    }
    b.on('select', () => {});
    b.on('tap', q => { if (!busy && V.b[q] && V.b[q] !== 'K' && isW(V.b[q])) ctx.say('Hier zieht nur der König.'); });
    b.on('move', (from, to) => {
      if (busy || V.b[from] !== 'K') return;
      const m = KG.zuege(V.b, 'w').find(x => x.from === from && x.to === to);
      if (!m) {
        if (pseudoMoves(mk(V.b, 'w')).some(x => x.from === from && x.to === to)) {
          verboten++; ctx.shake(); b.flash(to, 'bad', 700);
          ctx.say(V.b[to] ? 'Das geht nicht: Diese Figur ist beschützt. Schlägt dein König sie, steht er im Angriff. Das darf ein König nie.' : 'Das geht nicht: Dieses Feld wird angegriffen. Dorthin darf dein König nie ziehen.', 'bad');
        } else ctx.say('So zieht der König nicht: immer nur ein Feld weit.', 'bad');
        b.select(-1); return;
      }
      busy = true; const cap0 = V.b[to];
      V.move(from, to); V.draw(cap0 ? { [to]: 'good' } : {});
      if (!cap0) {
        ctx.say('Das war kein Schlag. Schau genau: Welche schwarze Figur kann der König sich schnappen?', 'bad'); verboten++;
        ctx.later(() => { V.load(P); V.draw(); busy = false; }, 1700);
        return;
      }
      ctx.say(`Richtig! Der König schnappt sich ${NAME_AKK[cap0.toLowerCase()]}.`, 'good');
      k++;
      ctx.later(() => {
        if (k < st.aufgaben.length) return load();
        const stars = verboten === 0 ? 3 : verboten <= 2 ? 2 : 1;
        ctx.finish(stars, verboten ? `${verboten} ${verboten === 1 ? 'Fehlversuch' : 'Fehlversuche'}.` : 'Alles auf Anhieb richtig!');
      }, ctx.buehne ? 0 : 1700);
    });
    ctx.buttons({ tip: () => { if (busy) return; const m = KG.zuege(V.b, 'w').find(x => x.cap); if (m) { b.arrow(m.from, m.to, 'good', 1800); ctx.say('Hier kann der König sicher schlagen.'); } },
      demo: ctx.buehne ? () => { if (busy) return; busy = true; ctx.bump(); vorfuehrung().then(ok => { if (ok && ctx.alive()) load(); }); } : null });
    if (st.vorfuehrung === false) load(); // Lehrkraft 22.12.: nur Stufe 1 zeigt die Vorführung
    else vorfuehrung().then(ok => { if (ok && ctx.alive()) load(); });
  };

  // ---------- Kann ich das? (Kapitel 2) ----------
  // Lehrkraft 7.12.: „ohne eine eigene zu verlieren“ war schief (Turm gegen Springer ist ein Gewinn). Es zählt die Bilanz;
  // die Vorräte haben genau einen Schlag, der Material gewinnt (tools/gen-k2.js).
  const SCHLAG_AUFTRAG = 'Gewinne Material: Schlag eine Figur so, dass du mehr bekommst, als du hergibst.';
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
      ctx.say(text || (P.art === 'sicher' ? 'Rette deine angegriffene Figur!' : SCHLAG_AUFTRAG));
    }
    function next() { k++; if (k < list.length) load(); else CA.examEnd(ctx, st, { results, bossText: 'Kapitel 2 geschafft!', nachtraining: { schlag: ['k2-schlagen', 'k2-schlagen-springer', 'k2-koenig'], sicher: ['k2-sicher', 'k2-beschuetzt'] } }); }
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
      if (P.art === 'schlag' && !before[to]) { miss('Das war kein Schlag. Gesucht war ein Schlag, bei dem du Material gewinnst.'); return; }
      state.busy = true; ctx.say('Richtig!', 'good');
      results.push({ ok: true }); ctx.score(results, list.length);
      ctx.later(next, 900);
    }, () => miss(null));
    ctx.buttons({});
    load();
    ctx.say(st.intro + ' ' + (P.art === 'sicher' ? 'Rette deine angegriffene Figur!' : SCHLAG_AUFTRAG));
  };

  // ---------- Angreifen ohne Gefahr (Suchin: „Angriff auf eine gegnerische Figur“, „Kontrollfeld erobern“) ----------
  // modus 'figur': Ziel ist eine schlafende schwarze Figur. Greif sie an, von einem Feld, auf dem sie dich nicht schlagen kann.
  // modus 'feld': Ziel ist die Zielscheibe, schwarze Wachen passen auf. Greif die Zielscheibe von einem sicheren Feld an.
  // Auf ein angegriffenes Feld darf die Figur nie ziehen, auch nicht unterwegs.
  const union = (...xs) => { const o = new Set(); xs.forEach(x => x.forEach(q => o.add(q))); return o; };
  function aimWorld(P) {
    const gq = new Set(P.guards.keys()), walls = new Set(P.wk >= 0 ? [...P.walls, P.wk] : P.walls);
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
    // Seit 7.12.2026 mit beiden Königen: Sie stehen auf natürlichen Feldern, abseits vom Geschehen. Der schwarze König
    // passt wie eine Wache auf seine Nachbarfelder auf; der weiße König steht im Weg wie eine eigene Figur.
    const WKF = ['g1', 'e1', 'c1', 'h1', 'b1'].map(sqi), BKF = ['g8', 'e8', 'c8', 'h8', 'b8'].map(sqi);
    const nahe = (a, c) => Math.abs((a & 7) - (c & 7)) <= 1 && Math.abs((a >> 3) - (c >> 3)) <= 1;
    for (let tries = 0; tries < 20000; tries++) {
      const used = new Set(), take = () => { let q; do q = Math.floor(Math.random() * 64); while (used.has(q)); used.add(q); return q; };
      const start = take(), target = take(), guards = new Map(), walls = [];
      if (modus === 'figur') guards.set(target, foes[0]); else for (const t of foes) guards.set(take(), t);
      for (let i = 0; i < nWalls; i++) walls.push(take());
      const frei = q => ![...used].some(u => nahe(u, q));
      const wk = pick(WKF.filter(frei)), bk = pick(BKF.filter(frei));
      if (wk == null || bk == null || nahe(wk, bk)) continue;
      guards.set(bk, 'k');
      const P = { piece, modus, start, target, walls, guards, wk, bk };
      const W = aimWorld(P);
      if (W.danger.has(start) || W.goals.has(start)) continue;
      // Johannes 7.12.: Der weiße König stand im Schach durch einen Springer. Die Wachen dürfen den König nie angreifen
      // (der König blockiert für die Gefahrenfelder, darum hier eigens ohne ihn rechnen).
      const gq = [...guards.keys()];
      if ([...guards].some(([q, t]) => soloMoves(t, q, new Set([...walls, ...gq.filter(x => x !== q)]), new Set()).includes(wk))) continue;
      const path = aimPath(P, W, start);
      // kein Schach unterwegs und am Ziel: die weiße Figur greift den schwarzen König nie an
      const ohneBk = new Set([...W.blk].filter(x => x !== bk)), schachVon = q => soloMoves(piece, q, ohneBk, new Set()).includes(bk);
      if (path && (path.some(schachVon) || [...W.goals].some(schachVon))) continue;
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
      if (P.wk >= 0) pieces.push({ id: 99, p: 'K', sq: P.wk });
      const marks = { ...(extraMarks || {}) };
      if (showDots) for (const t of soloMoves(P.piece, pos, W.blk, new Set())) marks[t] = W.danger.has(t) ? 'danger' : marks[t] || 'dot';
      b.set({ pieces, items, marks }); b.select(pos);
    }
    function load() {
      const [pc, foes] = st.runden[k];
      P = aimGenerate(pc, foes, st.modus, k < 2 ? 2 : 3, k < 2 ? 1 : 2, k < 2 ? 2 : 3) || aimGenerate(pc, foes, st.modus, 0, 1, 4);
      while (!P) P = aimGenerate(pc, foes, st.modus, 0, 1, 5);
      W = aimWorld(P); pos = P.start; moves = 0; busy = false; showDots = st.help === 1;
      ctx.counter(`${k + 1}/${st.runden.length}`); draw();
      const wen = figur ? AKK[P.guards.get(P.target)].replace('den', 'den schwarzen').replace('die', 'die schwarze') : 'die Zielscheibe';
      ctx.say(k === 0 && !st.vorfuehrung ? st.intro : `Greif ${wen} an, ohne dass du geschlagen werden kannst.`);
    }
    // Vorführung (Lehrkraft 7.12.): Die Figur kann sich nah anschleichen oder von weitem angreifen; grüne Felder zeigen alle
    // sicheren Angriffsfelder, rote Punkte die Gefahr. Dann wird ein Weg vorgespielt.
    async function vorfuehrung() {
      const [pc, foes] = st.runden[0];
      const D = aimGenerate(pc, foes, st.modus, 0, 1, 3) || aimGenerate(pc, foes, st.modus, 0, 1, 4);
      const WD = aimWorld(D); busy = true; ctx.counter('Beispiel');
      const zeig = (stand, marks) => { const pieces = [{ id: 1, p: pc.toUpperCase(), sq: stand }]; D.guards.forEach((t, q) => pieces.push({ id: 100 + q, p: t, sq: q })); pieces.push({ id: 99, p: 'K', sq: D.wk }); const items = {}; if (!figur) items[D.target] = 'target'; b.set({ pieces, items, marks: marks || {} }); };
      zeig(D.start); ctx.say(st.intro + ' Schau zu!'); if (!await ctx.wait(4000)) return false;
      const gruen = {}; WD.goals.forEach(q => gruen[q] = 'hint');
      zeig(D.start, gruen);
      ctx.say(`Von allen grünen Feldern aus greift ${DER[pc]} ${figur ? 'die schwarze Figur' : 'die Zielscheibe'} an. Manche liegen nah dran, manche weit weg: Auch von weitem ist es ein Angriff.`);
      if (!await ctx.wait(5200)) return false;
      const rot = { ...gruen }; WD.danger.forEach(q => { if (!WD.blk.has(q)) rot[q] = 'danger'; });
      zeig(D.start, rot); ctx.say('Rote Punkte sind gefährlich: Dort könnte Schwarz dich schlagen. Da ziehe ich nie hin, auch nicht unterwegs.');
      if (!await ctx.wait(4600)) return false;
      const weg = aimPath(D, WD, D.start); let stand = D.start;
      for (let i = 1; i < weg.length; i++) { b.arrow(stand, weg[i], 'good', 1100); if (!await ctx.wait(1100)) return false; stand = weg[i]; zeig(stand, gruen); if (!await ctx.wait(400)) return false; }
      b.arrow(stand, D.target, 'bad', 2200); b.flash(D.target, 'bad', 900);
      ctx.say(figur ? 'Angriff! Und sie kann mich nicht schlagen. Jetzt du!' : 'Das Feld gehört mir, und keine Wache kann mich schlagen. Jetzt du!', 'good');
      return ctx.wait(2600);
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
    if (st.vorfuehrung) vorfuehrung().then(ok => { if (ok && ctx.alive()) load(); }); else load();
  };

  CA.k2 = { blackGains, solve, defendedAfter, view, aimGenerate, aimWorld, aimPath, tauschFest: fest, tauschSatz: satz }; // tausch*: Fischmarkt-Prüfung (14.12.)
})();
