// ===== Zwei Bonuslevel im Mattturm (Johannes 27.12.2026): Mattfalle (1. Stock) und Turmsturm (ganz oben) =====
// Mattfalle: Der schwarze König steht da, eine weiße Figur fehlt noch. Das Kind stellt sie so aufs Brett, dass es Matt ist.
// Turmsturm: 60 Sekunden Matt in 1. Jedes Matt eine Stufe hoch, jeder Fehler eine Stufe hinunter.
// Beide sind freiwillig und geben bis zu drei Sterne; für den Goldorden braucht man sie nicht (ohneGold).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { pick, shuffle } = CA, { position } = CA.k4;
  const rnd = n => Math.floor(Math.random() * n), nah = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
  const leer = () => parseFEN('8/8/8/8/8/8/8/8 b - - 0 1'), isMate = s => inCheck(s) && !legalMoves(s).length;
  const mit = (s, q, p) => { const b = s.b.slice(); b[q] = p; return { ...s, b, turn: 'b' }; };

  // ---------- Fallen erfinden ----------
  // art: welche Mattidee. Zurück kommt { fen, figur, felder }: alle Felder, auf denen die fehlende Figur mattsetzt (jedes davon zählt)
  const felderFuer = (s, figur) => { const F = []; for (let q = 0; q < 64; q++) if (!s.b[q]) { const n = mit(s, q, figur); if (isMate(n)) F.push(q); } return F; };
  // Das Brett zufällig drehen und spiegeln, damit der König nicht immer oben steht (nicht mit Bauern)
  const DREHEN = [(f, r) => [f, r], (f, r) => [7 - f, r], (f, r) => [f, 7 - r], (f, r) => [r, f], (f, r) => [7 - r, f], (f, r) => [7 - r, 7 - f]];
  const FALLEN = {
    kuss: { figur: 'Q', max: 4, bau() { const k = 56 + rnd(8), K = k - 16 + pick([-1, 0, 0, 1]); return nah(k, K) === 2 ? { [k]: 'k', [K]: 'K' } : null; } },
    rand: { figur: 'R', max: 7, bau() { const k = 56 + 1 + rnd(6); return { [k]: 'k', [k - 16]: 'K' }; } },
    bauern: { max: 7, fest: true, bau() { const f = pick([0, 1, 5, 6, 7]), o = { [56 + f]: 'k', [pick([1, 6])]: 'K' }; for (let d = -1; d <= 1; d++) if (f + d >= 0 && f + d < 8) o[48 + f + d] = 'p'; if (Math.random() < .5) o[pick([8, 9, 10, 13, 14, 15])] = 'P'; return o; } },
    treppe: { figur: 'R', max: 7, bau() { const f = rnd(8); let t; do t = rnd(8); while (Math.abs(t - f) < 3); return { [56 + f]: 'k', [48 + t]: 'R', [rnd(16)]: 'K' }; } },
    helfer: { figur: 'Q', max: 3, bau() { const k = 56 + rnd(8), o = { [k]: 'k', [rnd(24)]: 'K' }; let q; do q = 8 + rnd(40); while (o[q]); o[q] = pick(['R', 'B', 'N']); return o; } },
    wache: { figur: 'Q', max: 2, bau() { const k = 56 + rnd(8), K = k - 16 + pick([-1, 0, 1]), o = { [k]: 'k', [K]: 'K' }; if (nah(k, K) !== 2) return null; let q; do q = 16 + rnd(48); while (o[q] || nah(q, k) < 2); o[q] = pick(['r', 'b', 'n']); return o; } }
  };
  function falle(art) {
    const A = FALLEN[art];
    for (let v = 0; v < 600; v++) {
      const o = A.bau(); if (!o) continue; const s = leer(), dreh = A.fest ? DREHEN[0] : pick(DREHEN), figur = art === 'bauern' ? pick(['R', 'Q']) : A.figur;
      for (const q in o) { const [f, r] = dreh(q & 7, q >> 3); s.b[r * 8 + f] = o[q]; }
      if (s.b.filter(Boolean).length !== Object.keys(o).length || inCheck(s, 'b') || inCheck({ ...s, turn: 'w' }, 'w') || nah(s.b.indexOf('k'), s.b.indexOf('K')) < 2) continue;
      const felder = felderFuer(s, figur); if (!felder.length || felder.length > A.max) continue;
      return { fen: toFEN(s), figur, felder, art };
    }
    return { fen: '3k4/8/3K4/8/8/8/8/8 b - - 0 1', figur: 'R', felder: [56, 57, 61, 62, 63].filter(q => isMate(mit(parseFEN('3k4/8/3K4/8/8/8/8/8 b - - 0 1'), q, 'R'))), art: 'rand' };
  }
  const FOLGE = ['kuss', 'rand', 'bauern', 'treppe', 'kuss', 'bauern', 'helfer', 'wache'];
  const NAME = { Q: 'Dame', R: 'Turm' }, DIE = { Q: 'die Dame', R: 'den Turm' };
  const feld = q => sqName(q);

  TYPES.mattfalle = (ctx, st) => {
    const b = ctx.board, pos = position(ctx), N = FOLGE.length;
    let k = 0, P, busy = true, versuch = 0, hilfe = 0, sauber = 0;
    const auftrag = () => `Stell ${DIE[P.figur]} so aufs Brett, dass der schwarze König matt ist.`;
    const hand = () => ctx.tray(`<div class="mf-hand" role="status"><img src="${window.PIECE_IMG[P.figur]}" alt="${NAME[P.figur]}"><span>Tippe auf ein Feld für ${DIE[P.figur]}</span></div>`);
    function neu() { P = falle(FOLGE[k]); versuch = hilfe = 0; busy = false; b.clearArrows(); b.set({ lens: null }); pos.load(P.fen); pos.draw(); ctx.counter(`Falle ${k + 1}/${N}`); hand(); ctx.say(k ? auftrag() : st.intro); }
    // Warum es noch kein Matt ist: der wichtigste Grund zuerst
    function warum(n, q) {
      const kq = n.b.indexOf('k'), L = legalMoves(n);
      if (!inCheck(n)) return L.length ? ['Von dort greift deine Figur den König nicht an. Für ein Matt muss er im Schach stehen.'] : ['Der König steht nicht im Schach und kann nicht ziehen. Das ist patt, kein Matt!'];
      const s = L.find(m => m.to === q); if (s) return [s.piece === 'k' ? `Der König schlägt ${DIE[P.figur]}, denn niemand beschützt ${P.figur === 'R' ? 'ihn' : 'sie'}.` : `Schwarz kann ${DIE[P.figur]} schlagen.`, s.from, s.to];
      const w = L.find(m => m.from === kq); if (w) return [`Schach, aber der König entwischt nach ${feld(w.to)}.`, w.from, w.to];
      return ['Schach, aber Schwarz stellt etwas dazwischen.', L[0].from, L[0].to];
    }
    ctx.select(() => false); b.on('move', () => {}); b.on('select', () => {});
    b.on('tap', async q => {
      if (busy) return;
      if (pos.s.b[q]) { ctx.shake(); ctx.say('Da steht schon jemand. Such ein freies Feld!', 'bad'); return; }
      busy = true; b.clearArrows(); const n = mit(pos.s, q, P.figur); pos.load(toFEN(n)); pos.draw({ [q]: isMate(n) ? 'good' : 'sel' });
      if (isMate(n)) {
        if (!versuch && !hilfe) sauber++;
        ctx.tray(null); b.flash(n.b.indexOf('k'), 'bad', 600); ctx.say('Matt! Die Falle schnappt zu.', 'good');
        const faellt = CA.koenigFaellt ? CA.koenigFaellt(750) : 0; if (!await ctx.wait(Math.max(1500, faellt + 100))) return;
        if (++k < N) neu(); else { const s = sauber >= 7 ? 3 : sauber >= 5 ? 2 : 1; ctx.finish(s, `Alle ${N} Fallen sind zugeschnappt, ${sauber} davon gleich beim ersten Versuch.`); }
        return;
      }
      versuch++; const [text, von, nach] = warum(n, q); if (von != null) b.arrow(von, nach, 'bad', 2000);
      ctx.say(text, 'bad'); if (!await ctx.wait(2300)) return;
      pos.load(P.fen); busy = false; pos.draw(); if (versuch >= 2) ctx.pulse('tip');
      ctx.say(versuch >= 2 ? 'Versuch es noch einmal. Der Tipp zeigt dir, welche Felder der König noch hat.' : auftrag());
    });
    ctx.buttons({
      tip: () => {
        if (busy) return; hilfe++; ctx.pulse('tip', false);
        if (hilfe === 1) { const L = legalMoves(pos.s).filter(m => m.piece === 'k'), marks = {}; L.forEach(m => { marks[m.to] = 'dot'; }); pos.draw(marks); ctx.say(L.length ? 'Auf die markierten Felder kann der König noch. Sperre sie alle und gib dabei Schach!' : 'Der König hat schon kein Feld mehr. Gib ihm nur noch Schach!'); return; }
        const marks = {}; shuffle(P.felder.slice()).slice(0, 1).concat(shuffle([...Array(64).keys()].filter(q => !pos.s.b[q] && !P.felder.includes(q))).slice(0, 2)).forEach(q => { marks[q] = 'hint'; });
        if (hilfe === 2) { pos.draw(marks); ctx.say('Eines dieser drei grünen Felder ist richtig. Welches?'); return; }
        pos.draw({ [P.felder[0]]: 'hint' }); ctx.say(`Auf ${feld(P.felder[0])} schnappt die Falle zu.`);
      }, restart: null
    });
    neu();
  };

  // ---------- Turmsturm ----------
  // Aufgaben: aus einer Falle wird ein Matt in 1, wenn die fehlende Figur schon auf dem Brett steht und nur noch hinziehen muss
  function sturmAufgabe(n) {
    const arten = n < 3 ? ['rand', 'bauern', 'treppe'] : n < 7 ? ['kuss', 'bauern', 'treppe', 'rand'] : ['kuss', 'helfer', 'wache', 'bauern', 'treppe'];
    for (let v = 0; v < 80; v++) {
      const F = falle(pick(arten)), s = { ...parseFEN(F.fen), turn: 'w' }, von = shuffle([...Array(64).keys()].filter(q => !s.b[q] && !F.felder.includes(q)));
      for (const q of von.slice(0, 24)) {
        const x = { ...s, b: s.b.slice() }; x.b[q] = F.figur; if (inCheck(x, 'b') || inCheck(x, 'w')) continue;
        const M = legalMoves(x).filter(m => isMate(makeMove(x, m))); if (M.length && M.length <= 6 && !legalMoves({ ...x, turn: 'b' }).some(m => m.to === q)) return { fen: toFEN(x), loesung: M[0] };
      }
    }
    return { fen: '4k3/8/4K3/8/8/8/R7/8 w - - 0 1', loesung: { from: 8, to: 56 } };
  }
  const ZEIT = 60, STUFEN = 10;
  TYPES.turmsturm = async (ctx, st) => {
    const b = ctx.board, pos = position(ctx), isW = p => p && p === p.toUpperCase(), alt = (CA.progress().rekorde || {})[st.id + '-hoehe'] || 0;
    let hoch = 0, matts = 0, max = 0, busy = true, aus = false, P;
    const [s1, s2, s3] = st.sterne;
    // Johannes 29.12.: statt der Fensterreihe eine kleine Treppe bei Nacht. Das Kätzchen hüpft bei jedem Matt eine Stufe hinauf und bei einem Fehler eine hinunter;
    // die Laternen über den Stufen für die drei Sterne gehen an, wenn es dort ankommt. Stufe: tools/turm/sturmtreppe.py
    const katze = ((CA.progress().kaetzchen || {}).variante) || 'rot', steht = `bilder/kaetzchen-${katze}.png?v=2`, jubelt = `bilder/kz-${katze}-jubelt.webp?v=2`; new Image().src = jubelt;
    let tafel = null, setzt = 0;
    function zeig(neu) {
      if (!tafel || !tafel.isConnected) tafel = ctx.tray(`<div class="ts-tafel" role="status"><div class="ts-zahl"><span>Stufe <b></b></span><span>Rekord <b></b></span></div>${Array.from({ length: STUFEN }, (_, i) => `<i class="ts-stufe" style="--i:${i + 1}">${i + 1}</i>`).join('')}${st.sterne.map(n => `<u class="ts-laterne" style="--i:${n}"></u>`).join('')}<span class="ts-katze"><img src="${steht}" alt=""></span></div>`).firstElementChild;
      const Z = tafel.querySelectorAll('.ts-zahl b'), k = tafel.querySelector('.ts-katze'), bild = k.firstElementChild; Z[0].textContent = hoch; Z[1].textContent = Math.max(alt, max); tafel.setAttribute('aria-label', `Stufe ${hoch}`);
      tafel.querySelectorAll('.ts-stufe').forEach((e, i) => e.classList.toggle('an', i < hoch)); tafel.querySelectorAll('.ts-laterne').forEach((e, i) => { const an = st.sterne[i] <= max; e.classList.toggle('neu', !!neu && an && !e.classList.contains('an')); e.classList.toggle('an', an); });
      k.style.setProperty('--i', Math.min(STUFEN, hoch)); k.classList.toggle('boden', !hoch);
      const ruhig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (neu != null && bild.animate && !ruhig) bild.animate(neu ? [{ transform: 'none' }, { transform: 'translateY(-46%)', offset: .45 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(-14%) rotate(-8deg)', offset: .4 }, { transform: 'none' }], { duration: 380, easing: 'ease-in-out' });
      clearTimeout(setzt); if (neu) { bild.src = jubelt; setzt = setTimeout(() => { bild.src = steht; }, 850); } else bild.src = steht;
    }
    function lade() { P = sturmAufgabe(matts); pos.load(P.fen); busy = false; b.clearArrows(); pos.draw(); }
    function ende() {
      if (aus) return; aus = busy = true; clearInterval(uhr); ctx.timer(null); const a = CA.rekord(st.id + '-hoehe', max), s = max >= s3 ? 3 : max >= s2 ? 2 : max >= s1 ? 1 : 0;
      ctx.finish(s, `Du warst auf Stufe ${max}, mit ${matts} ${matts === 1 ? 'Matt' : 'Matts'} in ${ZEIT} Sekunden.` + (s < 3 ? ` Für ${['einen Stern', 'zwei Sterne', 'drei Sterne'][s]} musst du auf Stufe ${[s1, s2, s3][s]}.` : ''), max > a && max > 1 ? { html: '<p class="kann">Neuer Rekord!</p>' } : {});
    }
    ctx.select(q => !busy && isW(pos.s.b[q]), (f, t) => legalMoves(pos.s).some(m => m.from === f && m.to === t));
    b.on('select', q => pos.draw({}, q)); b.on('tap', () => {});
    b.on('move', async (from, to) => {
      if (busy || !isW(pos.s.b[from])) return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to);
      if (!m) { if (isW(pos.s.b[to])) { pos.draw({}, to); return; } ctx.shake(); pos.draw({}, from); return; }
      busy = true; pos.apply(m); pos.draw();
      if (isMate(pos.s)) {
        hoch++; matts++; max = Math.max(max, hoch); zeig(true); b.flash(pos.s.b.indexOf('k'), 'bad', 500); ctx.say(hoch === s1 || hoch === s2 || hoch === s3 ? `Matt! Stufe ${hoch}: ein Stern!` : `Matt! Hoch auf Stufe ${hoch}!`, 'good');
        if (CA.koenigKippt) CA.koenigKippt(); // hier kein Kullern: Die nächste Aufgabe kommt sofort
        if (await ctx.wait(900) && !aus) { lade(); ctx.say('Setz den schwarzen König matt!'); } return;
      }
      hoch = Math.max(0, hoch - 1); zeig(false); const L = legalMoves(pos.s), r = inCheck(pos.s) && L[0]; if (r) b.arrow(r.from, r.to, 'bad', 900);
      ctx.say(inCheck(pos.s) ? 'Nur Schach! Eine Stufe hinunter.' : 'Kein Schach! Eine Stufe hinunter.', 'bad');
      if (await ctx.wait(1000) && !aus) { pos.load(P.fen); busy = false; pos.draw(); ctx.say('Noch einmal: Setz den König matt!'); }
    });
    ctx.buttons({ tip: null, restart: null }); lade(); busy = true; zeig(); ctx.say('Setz den schwarzen König matt!');
    let uhr = 0; ctx.timer(ZEIT + ' s');
    if (await ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p>`, ['Los!']) < 0 || !ctx.alive()) return;
    busy = false; const bis = Date.now() + ZEIT * 1000;
    uhr = setInterval(() => { if (!ctx.alive()) return clearInterval(uhr); const r = Math.max(0, Math.ceil((bis - Date.now()) / 1000)); if (!aus) ctx.timer(r + ' s', r <= 10); if (!r) ende(); }, 250);
  };
  window.TURMBONUS = { falle, FOLGE, sturmAufgabe, isMate, mit };
})();
