// ===== Kapitel 6: Der Fischmarkt =====
// Figurenwerte in Fischen: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9, der König ist unbezahlbar.
// preise: Was kostet was? · material: Wer hat mehr Fische? / Um wie viel? / Lohnt sich der Tausch? (auch als Prüfung)
// einkauf: genau passend einkaufen · markt: Armee kaufen, aufstellen und gegen Händlerin Makrele spielen (nach Fritz & Fertig)
// automat: Spielautomaten, die Fische vom Fischkonto kosten (jeder Stern bringt einen Fisch)
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, { shuffle, pick, S, DER, NAME } = CA;
  const WERT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  const LADEN = ['p', 'n', 'b', 'r', 'q'];
  const MAX = { p: 8, n: 2, b: 2, r: 2, q: 1 }; // wie in einer echten Armee
  const isW = p => p && p === p.toUpperCase();
  const IMG = p => (window.PIECE_IMG || {})[p] || '';
  const fische = n => `${n} ${n === 1 ? 'Fisch' : 'Fische'}`;
  const knopf = (t, a, extra = '') => `<button class="btn" data-a="${a}" style="width:auto;height:auto;min-width:64px" ${extra}>${t}</button>`;
  const summe = (b, weiss) => b.reduce((n, p) => n + (p && isW(p) === weiss && WERT[p.toLowerCase()] ? WERT[p.toLowerCase()] : 0), 0);
  const rechnung = (b, weiss) => { const xs = b.filter(p => p && isW(p) === weiss && WERT[p.toLowerCase()]).map(p => WERT[p.toLowerCase()]).sort((x, y) => y - x); return xs.length ? (xs.length > 1 ? xs.join(' + ') + ' = ' : '') + xs.reduce((a, c) => a + c, 0) : '0'; };
  const figurBild = (p, gross = 64) => `<span class="fm-fig" style="width:${gross}px;height:${gross}px;background-image:url('${IMG(p)}')"></span>`;

  // Zufällige Armee für einen Betrag (mit Obergrenzen wie im echten Schach)
  function armee(betrag, rnd = Math.random) {
    for (let t = 0; t < 200; t++) {
      const out = [], anz = { p: 0, n: 0, b: 0, r: 0, q: 0 }; let rest = betrag;
      while (rest > 0) {
        const geht = LADEN.filter(x => WERT[x] <= rest && anz[x] < MAX[x]);
        if (!geht.length) break;
        // größere Figuren etwas bevorzugen, damit nicht nur Bauern gekauft werden
        const gew = geht.map(x => x === 'p' ? 1 : 2), ges = gew.reduce((a, c) => a + c, 0);
        let r = rnd() * ges, x = geht[0]; for (let j = 0; j < geht.length; j++) { r -= gew[j]; if (r <= 0) { x = geht[j]; break; } }
        out.push(x); anz[x]++; rest -= WERT[x];
      }
      if (rest === 0) return out;
    }
    return Array(Math.min(8, betrag)).fill('p');
  }
  // Armee aufstellen: Figuren auf die Grundreihe, Bauern davor; König auf e1/e8
  function aufstellen(liste, weiss, rnd = Math.random) {
    const b = {}, grund = weiss ? 0 : 7, bauern = weiss ? 1 : 6;
    b[grund * 8 + 4] = weiss ? 'K' : 'k';
    const frei = r => [0, 1, 2, 3, 4, 5, 6, 7].map(f => r * 8 + f).filter(q => !b[q]);
    for (const x of liste) {
      let felder = x === 'p' ? frei(bauern) : frei(grund);
      if (!felder.length) felder = frei(x === 'p' ? bauern : bauern); // Grundreihe voll: dann in die zweite Reihe
      if (!felder.length) continue;
      const q = felder[Math.floor(rnd() * felder.length)]; b[q] = weiss ? x.toUpperCase() : x;
    }
    return b;
  }
  function fenAus(teile) {
    const b = Array(64).fill(''); Object.entries(teile).forEach(([q, p]) => { b[+q] = p; });
    return toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 });
  }
  // Gegner-Armee (Makrele) so aufstellen, dass im ersten Zug niemand etwas umsonst schlagen kann und keiner im Schach steht:
  // Jede schwarze Figur kommt auf ein Feld, das Weiß nicht angreift (neue Figuren können Linien nur schließen, nie öffnen).
  function baronAufstellung(weissTeile, betrag, rnd = Math.random) {
    let liste = armee(betrag, rnd).sort((x, y) => WERT[y] - WERT[x]);
    for (let t = 0; t < 400; t++) {
      if (t % 50 === 49) liste = armee(betrag, rnd).sort((x, y) => WERT[y] - WERT[x]); // andere Zusammenstellung versuchen
      const b = Array(64).fill(''); Object.entries(weissTeile).forEach(([q, p]) => { b[+q] = p; });
      const sch = {}; let ok = true;
      const setze = (q, p) => { b[q] = p; sch[q] = p; };
      const kf = [60, 59, 61, 58, 62, 57, 63, 56].find(q => !b[q] && !attacked(b, q, 'w')); // am liebsten e8
      if (kf == null) continue; setze(kf, 'k');
      for (const x of liste) {
        const reihen = x === 'p' ? [6, 5] : [7, 6, 5];
        let felder = [];
        for (const r of reihen) { felder = [0, 1, 2, 3, 4, 5, 6, 7].map(f => r * 8 + f).filter(q => !b[q] && !attacked(b, q, 'w')); if (felder.length) break; }
        if (!felder.length) { ok = false; break; }
        setze(felder[Math.floor(rnd() * felder.length)], x);
      }
      if (!ok) continue;
      const s = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(s).length || inCheck(s)) continue;
      if (legalMoves(s).some(m => s.b[m.to])) continue;
      // Auch aus Sicht von Schwarz: keine lohnende Drohung und kein Matt in 1 schon in der Startstellung (Fable W11)
      const sb = { ...s, turn: 'b' };
      const droht = legalMoves(sb).some(m => {
        if (!sb.b[m.to]) { const n = makeMove(sb, m); return inCheck(n) && !legalMoves(n).length; }
        const n = makeMove(sb, m), opfer = WERT[sb.b[m.to].toLowerCase()] || 0, taeter = WERT[sb.b[m.from].toLowerCase()] || 0;
        return opfer > taeter || !attacked(n.b, m.to, 'w') || (inCheck(n) && !legalMoves(n).length);
      });
      if (droht) continue;
      return { teile: sch, liste };
    }
    return { teile: aufstellen(liste, false), liste };
  }

  // ---------- Was kostet was? ----------
  TYPES.preise = (ctx, st) => {
    const b = ctx.board; let k = 0, errors = 0;
    const runden = shuffle(['p', 'n', 'b', 'r', 'q', 'k', 'r', 'n', 'q', 'b']).slice(0, st.runden || 6);
    if (!runden.includes('k')) runden[runden.length - 1] = 'k';
    ctx.select(() => false);
    function show() {
      const t = runden[k];
      b.set({ pieces: [{ id: k + 1, p: t.toUpperCase(), sq: S('d4') }], items: {}, marks: {} });
      ctx.counter(`${k + 1}/${runden.length}`);
      ctx.say(k === 0 ? st.intro : `Was kostet ${DER[t]} auf dem Fischmarkt?`);
      const opts = [1, 3, 5, 9, 'k'];
      ctx.tray(opts.map(x => knopf(x === 'k' ? 'unbezahlbar' : '🐟 ' + x, x)).join('')).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
        ctx.tray(null);
        const ok = t === 'k' ? x.dataset.a === 'k' : +x.dataset.a === WERT[t]; if (!ok) errors++;
        const erkl = t === 'k' ? 'Der König ist unbezahlbar: Geht er verloren, ist die ganze Partie verloren.' : t === 'n' || t === 'b' ? `${NAME[t]}: ${fische(3)}. Springer und Läufer sind gleich viel wert, man nennt sie Leichtfiguren.` : `${NAME[t]}: ${fische(WERT[t])}.`;
        ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + erkl, ok ? 'good' : 'bad');
        k++; ctx.later(() => { if (k < runden.length) show(); else ctx.finish(...CA.quizResult(errors, runden.length)); }, ok ? 1700 : 3000);
      }));
    }
    ctx.buttons({});
    show();
  };

  // ---------- Die Figuren-Wippe (Lehrkraft 14.12., Idee aus einem Übungsheft, eigene Umsetzung) ----------
  // Teil 1: Zwei Figuren sitzen auf der Wippe – wohin kippt sie? Teil 2: Rechts sitzt eine Figur, die Wippe kippt
  // (oder bleibt gerade). Welche Figuren können links sitzen, damit es so bleibt? Alle passenden antippen.
  const wippeHtml = (links, rechts, neigung, fragezeichen) => `<div class="wippe" role="img" aria-label="Wippe">
    <div class="wippe-balken" style="transform:rotate(${neigung}deg)">
      <span class="wippe-platz links">${links ? figurBild(links, 58) : fragezeichen ? '<b class="wippe-frage">?</b>' : ''}</span>
      <span class="wippe-platz rechts">${rechts ? figurBild(rechts, 58) : ''}</span>
    </div><div class="wippe-bock"></div></div>`;
  const KIPP = 12; // Grad; positiv = rechts unten
  const neigungVon = (wl, wr) => wl > wr ? -KIPP : wl < wr ? KIPP : 0;
  const PAARE = [['p', 'n'], ['r', 'b'], ['n', 'b'], ['q', 'r'], ['b', 'p'], ['n', 'r'], ['r', 'r'], ['q', 'n']];
  const SUCHE = [ // rechte Figur, Neigung (r = rechts unten, l = links unten, g = gerade)
    ['r', 'r'], ['n', 'r'], ['b', 'g'], ['r', 'l'], ['n', 'l'], ['p', 'l'], ['q', 'r'], ['r', 'g']];
  TYPES.wippe = (ctx, st) => {
    let errors = 0, k = 0;
    const teil1 = shuffle(PAARE).slice(0, st.raten || 3);
    if (!teil1.some(([a, b]) => WERT[a] === WERT[b])) teil1[teil1.length - 1] = shuffle([['n', 'b'], ['r', 'r']])[0];
    const teil2 = shuffle(SUCHE).slice(0, st.suchen || 5);
    if (!teil2.some(x => x[1] === 'g')) teil2[teil2.length - 1] = pick(SUCHE.filter(x => x[1] === 'g'));
    const n = teil1.length + teil2.length;
    ctx.showBoard(false); ctx.select(() => false); ctx.buttons({});
    const weiter = ok => { k++; ctx.later(() => { if (k < n) runde(); else ctx.finish(...CA.quizResult(errors, n)); }, ok ? 1900 : 3400); };
    function runde() {
      ctx.counter(`${k + 1}/${n}`);
      if (k < teil1.length) {
        const [l, r] = teil1[k], wl = WERT[l], wr = WERT[r];
        ctx.say(k === 0 ? st.intro : 'Wohin kippt die Wippe?');
        const t = ctx.tray(`<div class="wippe-feld">${wippeHtml(l.toUpperCase(), r.toUpperCase(), 0)}</div><div class="row">${knopf('⬅ Links', 'l')}${knopf('Gerade', 'g')}${knopf('Rechts ➡', 'r')}</div>`);
        t.querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
          const richtig = wl > wr ? 'l' : wl < wr ? 'r' : 'g', ok = x.dataset.a === richtig; if (!ok) errors++;
          t.querySelectorAll('[data-a]').forEach(y => { y.disabled = true; });
          t.querySelector('.wippe-balken').style.transform = `rotate(${neigungVon(wl, wr)}deg)`;
          const gross = x => x[0].toUpperCase() + x.slice(1);
          const erkl = l === r ? `Auf beiden Seiten sitzt ${NAME[l] === 'Dame' ? 'eine' : 'ein'} ${NAME[l]}: gleich viel wert. Die Wippe bleibt gerade.`
            : wl === wr ? `${gross(DER[l])} und ${DER[r]} sind gleich viel wert (je ${fische(wl)}). Die Wippe bleibt gerade.`
            : `${gross(DER[wl > wr ? l : r])} (${fische(Math.max(wl, wr))}) ist mehr wert als ${DER[wl > wr ? r : l]} (${fische(Math.min(wl, wr))}). Die schwerere Seite geht runter.`;
          ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + erkl, ok ? 'good' : 'bad');
          weiter(ok);
        }));
        return;
      }
      const [r, kipp] = teil2[k - teil1.length], wr = WERT[r];
      const passt = x => kipp === 'r' ? WERT[x] < wr : kipp === 'l' ? WERT[x] > wr : WERT[x] === wr;
      const loesung = LADEN.filter(passt), gewaehlt = new Set();
      const frage = kipp === 'g' ? 'Die Wippe ist gerade.' : kipp === 'r' ? 'Die Wippe kippt nach rechts.' : 'Die Wippe kippt nach links.';
      ctx.say((k === teil1.length ? 'Jetzt andersherum. ' : '') + `${frage} Welche Figuren können links sitzen, damit es so bleibt? Tippe alle an, die passen, dann auf „Fertig“.`);
      const t = ctx.tray(`<div class="wippe-feld">${wippeHtml('', r.toUpperCase(), kipp === 'r' ? KIPP : kipp === 'l' ? -KIPP : 0, true)}</div>
        <div class="wippe-wahl">${LADEN.map(x => `<button class="btn wippe-fig" data-f="${x}" aria-pressed="false" aria-label="${NAME[x]}">${figurBild(x.toUpperCase(), 46)}</button>`).join('')}</div>
        <div class="row">${knopf('Fertig', 'fertig')}</div>`);
      t.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
        const f = b.dataset.f; if (gewaehlt.has(f)) gewaehlt.delete(f); else gewaehlt.add(f);
        b.setAttribute('aria-pressed', String(gewaehlt.has(f)));
      }));
      t.querySelector('[data-a="fertig"]').addEventListener('click', () => {
        if (!gewaehlt.size) { ctx.say('Tippe zuerst die Figuren an, die links sitzen könnten.', 'bad'); return; }
        const ok = loesung.length === gewaehlt.size && loesung.every(x => gewaehlt.has(x)); if (!ok) errors++;
        t.querySelector('[data-a="fertig"]').disabled = true;
        t.querySelectorAll('[data-f]').forEach(b => { b.classList.add('fertig', passt(b.dataset.f) ? 'passt' : 'passt-nicht'); b.tabIndex = -1; });
        const namen = loesung.map(x => NAME[x]), liste = namen.length > 1 ? namen.slice(0, -1).join(', ') + ' und ' + namen[namen.length - 1] : namen[0];
        const grund = kipp === 'g' ? `genauso viel wert ist wie ${DER[r]}` : kipp === 'r' ? `weniger wert ist als ${DER[r]}` : `mehr wert ist als ${DER[r]}`;
        ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + `Links muss eine Figur sitzen, die ${grund} (${fische(wr)}). Das passt: ${liste}.`, ok ? 'good' : 'bad');
        weiter(ok);
      });
    }
    runde();
  };

  // ---------- Wer hat mehr Fische? / Um wie viel? / Lohnt sich der Tausch? ----------
  function materialStellung(gleich) {
    for (let t = 0; t < 2000; t++) {
      const b = Array(64).fill(''), frei = () => { let q; do q = Math.floor(Math.random() * 64); while (b[q]); return q; };
      b[frei()] = 'K'; b[frei()] = 'k';
      const nw = 2 + Math.floor(Math.random() * 4), nb = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < nw + nb; i++) {
        const x = pick(['p', 'p', 'n', 'b', 'r', 'q']), q = frei(), r = q >> 3;
        if (x === 'p' && (r === 0 || r === 7)) { i--; continue; }
        b[q] = i < nw ? x.toUpperCase() : x;
      }
      if (!plausibel(b)) continue;
      const w = summe(b, true), s = summe(b, false);
      if (gleich !== (w === s)) continue;
      if (!gleich && Math.abs(w - s) > 8) continue;
      const pos = parseFEN(toFEN({ b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 }));
      if (positionProblems(pos).length || inCheck(pos)) continue;
      return b;
    }
    return null;
  }
  const TAUSCHE = [ // [gebe, bekomme]: je 6 gute, gleiche und schlechte
    [['q'], ['r', 'r']], [['p'], ['n']], [['n'], ['r']], [['r', 'b'], ['q']], [['n', 'p'], ['r']], [['p', 'p'], ['b']],
    [['r'], ['n', 'p', 'p']], [['b'], ['n']], [['b', 'n'], ['r', 'p']], [['q'], ['r', 'b', 'p']], [['r', 'r'], ['q', 'p']], [['b'], ['p', 'p', 'p']],
    [['r'], ['b', 'p']], [['q'], ['r', 'n']], [['n'], ['p', 'p']], [['r'], ['n']], [['n', 'n'], ['r']], [['q'], ['r', 'p', 'p']]
  ];
  function aufgabe(art) {
    if (art === 'tausch') {
      const [g, k] = pick(TAUSCHE), wg = g.reduce((a, x) => a + WERT[x], 0), wk = k.reduce((a, x) => a + WERT[x], 0);
      return { art, g, k, wg, wk, richtig: wk > wg ? 'gut' : wk < wg ? 'schlecht' : 'gleich' };
    }
    const gleich = art === 'wer' && Math.random() < 0.25;
    const b = materialStellung(gleich), w = summe(b, true), s = summe(b, false);
    return { art, b, w, s, richtig: art === 'wer' ? (w > s ? 'w' : s > w ? 'b' : '=') : String(Math.abs(w - s)) };
  }
  function zeigeAufgabe(ctx, A, intro, gemischt) {
    const pos = CA.k4.position(ctx);
    if (A.art === 'schlag') { // Prüfung (Codex-Prüfung 15.12.): dasselbe Format wie die Pflichtübung „Lohnt sich der Tausch?“
      ctx.showBoard(true); const V = A.V = CA.k2.view(ctx), P = A.P;
      V.load(P.fen); ctx.board.clearArrows(); ctx.board.set({ labels: {} }); V.draw({ [P.m.from]: 'hint' }); ctx.board.arrow(P.m.from, P.m.to, 'good');
      ctx.say((intro ? intro + ' ' : '') + 'Weiß schlägt, Schwarz schlägt vielleicht zurück. Lohnt sich das?');
      return ctx.tray(knopf('Lohnt sich', 'gewinn') + knopf('Gleich gut', 'gleich') + knopf('Lohnt sich nicht', 'verlust'));
    }
    if (A.art === 'tausch') {
      ctx.showBoard(false);
      ctx.say(intro && !gemischt ? intro : (intro ? intro + ' ' : '') + 'Lohnt sich dieser Tausch für dich?');
      return ctx.tray(`<div class="fm-tausch"><div><small>Du gibst</small><div>${A.g.map(x => figurBild(x.toUpperCase())).join('')}</div></div><div class="fm-pfeil">⇄</div><div><small>Du bekommst</small><div>${A.k.map(x => figurBild(x)).join('')}</div></div></div><div class="row">${knopf('Gut für mich', 'gut')}${knopf('Gleich viel', 'gleich')}${knopf('Schlecht für mich', 'schlecht')}</div>`);
    }
    ctx.showBoard(true);
    pos.load(toFEN({ b: A.b, turn: 'w', castle: '', ep: -1, half: 0, full: 1 })); pos.draw();
    if (A.art === 'wer') {
      ctx.say(intro && !gemischt ? intro : (intro ? intro + ' ' : '') + 'Wer hat mehr Fische auf dem Brett?');
      return ctx.tray(knopf('Weiß', 'w') + knopf('Gleich viel', '=') + knopf('Schwarz', 'b'));
    }
    const d = Math.abs(A.w - A.s), opts = shuffle([...new Set([d, d + 1, d + 2, Math.max(0, d - 1), Math.max(0, d - 2), d + 3])].slice(0, 4));
    if (!opts.includes(d)) opts[0] = d;
    ctx.say((intro ? intro + ' ' : '') + `${A.w > A.s ? 'Weiß' : 'Schwarz'} hat mehr. Um wie viele Fische?`);
    return ctx.tray(shuffle(opts).map(x => knopf('🐟 ' + x, String(x))).join(''));
  }
  function erklaerung(A) {
    if (A.art === 'tausch') return `Du gibst ${fische(A.wg)} und bekommst ${fische(A.wk)}. ${A.richtig === 'gut' ? 'Das lohnt sich!' : A.richtig === 'schlecht' ? 'Das ist ein schlechter Tausch.' : 'Das ist ein gleicher Tausch.'}`;
    return `Weiß: ${rechnung(A.b, true)}. Schwarz: ${rechnung(A.b, false)}.` + (A.art === 'wieviel' ? ` Unterschied: ${Math.abs(A.w - A.s)}.` : '');
  }
  TYPES.material = (ctx, st) => {
    let k = 0, errors = 0; const results = [];
    const arten = st.mix ? shuffle(Array.from({ length: st.runden }, (_, i) => st.mix[i % st.mix.length])) : Array(st.runden).fill(st.art);
    ctx.select(() => false);
    // Brett-Tausch wie in der Pflichtübung: Stellungen aus „Lohnt sich der Tausch?“, je Art einmal gemischt
    const SCHLAG = (() => { const f = CA.findStation && CA.findStation('k2-tausch'); return f && f.st ? shuffle(f.st.aufgaben.slice()) : []; })();
    function schlagAufgabe() { const P = CA.k2.tauschFest(SCHLAG.shift()); return { art: 'schlag', P, richtig: P.res }; }
    function show() {
      const A = arten[k] === 'schlag' ? schlagAufgabe() : aufgabe(arten[k]);
      if (st.boss) ctx.score(results, st.runden); else ctx.counter(`${k + 1}/${st.runden}`);
      zeigeAufgabe(ctx, A, k === 0 ? st.intro : '', !!st.mix).querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => {
        ctx.tray(null); const ok = x.dataset.a === A.richtig; if (!ok) errors++;
        results.push({ ok, art: A.art });
        if (st.boss) ctx.score(results, st.runden);
        if (A.art === 'schlag') { // zeigen, was passiert, wie in der Übung
          const V = A.V, P = A.P; V.move(P.m.from, P.m.to);
          if (P.back != null) V.move(P.back, P.m.to);
          V.draw({ [P.m.to]: P.res === 'verlust' ? 'bad' : 'good' }); ctx.board.clearArrows();
          ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + CA.k2.tauschSatz(P), ok ? 'good' : 'bad');
        } else ctx.say((ok ? 'Richtig! ' : 'Nicht ganz. ') + erklaerung(A), ok ? 'good' : 'bad');
        k++;
        ctx.later(() => {
          if (k < st.runden) { show(); return; }
          ctx.showBoard(true);
          if (st.boss) CA.examEnd(ctx, st, { results, bossText: 'Du kennst die Preise auf dem Fischmarkt!', nachtraining: { wer: ['k6-rechnen'], wieviel: ['k6-rechnen'], tausch: ['k2-tausch'], schlag: ['k2-tausch'] } });
          else ctx.finish(...CA.quizResult(errors, st.runden));
        }, ok ? 2200 : 3800);
      }));
    }
    ctx.buttons({});
    show();
  };

  // ---------- Genau passend einkaufen ----------
  TYPES.einkauf = (ctx, st) => {
    let k = 0, errors = 0, korb = [];
    ctx.showBoard(false);
    function draw(meldung) {
      if (k >= st.runden.length) return;
      const R = st.runden[k], sum = korb.reduce((a, x) => a + WERT[x], 0);
      ctx.counter(`${k + 1}/${st.runden.length}`);
      const e = ctx.tray(`<div class="fm-auftrag">${R.text}</div>
        <div class="fm-laden">${LADEN.map(x => `<button data-p="${x}" style="background-image:url('${IMG(x.toUpperCase())}')" aria-label="${NAME[x]} für ${WERT[x]} Fische"><b>🐟${WERT[x]}</b></button>`).join('')}</div>
        <div class="fm-korb">${korb.length ? korb.map((x, j) => `<button data-j="${j}" title="zurücklegen" style="background-image:url('${IMG(x.toUpperCase())}')"></button>`).join('') : '<small>Dein Korb ist leer. Tippe oben auf eine Figur.</small>'}</div>
        <div class="fm-summe">Im Korb: 🐟 <b>${sum}</b></div><div class="row">${knopf('Bezahlen', 'zahlen', korb.length ? '' : 'disabled')}</div>`);
      e.querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { korb.push(x.dataset.p); draw(); }));
      e.querySelectorAll('[data-j]').forEach(x => x.addEventListener('click', () => { korb.splice(+x.dataset.j, 1); draw(); }));
      e.querySelector('[data-a=zahlen]').addEventListener('click', pruefen);
      if (meldung) ctx.say(meldung[0], meldung[1]);
    }
    function pruefen() {
      const R = st.runden[k], sum = korb.reduce((a, x) => a + WERT[x], 0);
      const fehler = sum !== R.summe ? (sum > R.summe ? `Das sind ${fische(sum)}, ${sum - R.summe} zu viel.` : `Das sind erst ${fische(sum)}, es fehlen noch ${sum < R.summe ? R.summe - sum : 0}.`)
        : R.anzahl && korb.length !== R.anzahl ? `Die Summe stimmt, aber es sollen genau ${R.anzahl} Figuren sein.`
        : R.ohne && korb.some(x => R.ohne.includes(x)) ? `Die Summe stimmt, aber ${R.ohne.map(x => DER[x].split(' ')[1]).join(' und ')} ${R.ohne.length > 1 ? 'sind' : 'ist'} nicht erlaubt.` : '';
      if (fehler) { errors++; ctx.shake(); draw([fehler + ' Tippe auf eine Figur im Korb, um sie zurückzulegen.', 'bad']); return; }
      ctx.tray(null); ctx.say(`Passt genau: ${korb.map(x => WERT[x]).join(' + ')} = ${sum}. ${R.lob || 'Gut eingekauft!'}`, 'good');
      k++; korb = [];
      ctx.later(() => { if (k < st.runden.length) { ctx.say(st.runden[k].text); draw(); } else { ctx.showBoard(true); ctx.finish(errors === 0 ? 3 : errors <= 2 ? 2 : 1, errors ? `${errors} Mal falsch bezahlt.` : 'Jedes Mal genau richtig bezahlt!'); } }, 2400);
    }
    ctx.buttons({ restart: () => { korb = []; draw(); } });
    ctx.say(st.intro);
    draw();
  };

  // ---------- Markttag: Armee kaufen, aufstellen, gegen Makrele spielen (Audit 19.12.: früher der Baron) ----------
  TYPES.markt = (ctx, st) => {
    const b = ctx.board;
    let teile, gewaehlt = null, phase = 'kauf', g = null, tips = 0, spiele = 0, baron = null, gekauft = 0;
    const budget = st.budget;
    const ausgegeben = () => Object.values(teile).reduce((a, p) => a + (WERT[p.toLowerCase()] || 0), 0);
    const anzahl = t => Object.values(teile).filter(p => p.toLowerCase() === t && isW(p)).length;
    function kaufStart() {
      ctx.bump(); phase = 'kauf'; gewaehlt = null; teile = { [S('e1')]: 'K' }; ctx.showBoard(true);
      if (st.zufallsArmee) { const t = aufstellen(armee(budget), true); teile = t; return los(); }
      ctx.select(() => false); ctx.counter(null);
      b.on('tap', tapKauf); b.on('move', () => {});
      draw(); laden();
      ctx.say(spiele === 0 ? st.intro : 'Kauf deine Armee neu ein. Was willst du diesmal anders machen?');
    }
    function draw(marks = {}) {
      const pieces = []; Object.entries(teile).forEach(([q, p], j) => pieces.push({ id: 100 + (+q), p, sq: +q }));
      if (baron) Object.entries(baron.teile).forEach(([q, p]) => pieces.push({ id: 200 + (+q), p, sq: +q }));
      const m = { ...marks };
      if (phase === 'kauf' && gewaehlt) for (let q = 0; q < 16; q++) if (!teile[q] && (gewaehlt !== 'p' || q >= 8)) m[q] = 'dot';
      b.set({ pieces, items: {}, marks: m });
    }
    function laden() {
      const rest = budget - ausgegeben();
      const e = ctx.tray(`<div class="fm-summe">🐟 Noch <b>${rest}</b> von ${budget} Fischen</div>
        <div class="fm-laden">${LADEN.map(x => { const geht = WERT[x] <= rest && anzahl(x) < MAX[x]; return `<button data-p="${x}" class="${gewaehlt === x ? 'on' : ''} ${geht ? '' : 'used'}" ${geht ? '' : 'disabled'} style="background-image:url('${IMG(x.toUpperCase())}')" aria-label="${NAME[x]} für ${WERT[x]} Fische"><b>🐟${WERT[x]}</b></button>`; }).join('')}${knopf('Fertig, los!', 'los', ausgegeben() ? '' : 'disabled')}</div>`);
      e.querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => { gewaehlt = x.dataset.p; laden(); draw(); ctx.say(gewaehlt === 'p' ? 'Bauern kommen in die zweite Reihe. Tippe auf ein freies Feld.' : 'Tippe auf ein freies Feld in deinen ersten beiden Reihen.'); }));
      e.querySelector('[data-a=los]').addEventListener('click', async () => {
        const rest2 = budget - ausgegeben();
        if (rest2 > 0) { const k = await ctx.overlay(`<h3>Noch ${fische(rest2)} übrig</h3><p>Makrele bekommt genau so viele Fische, wie du ausgegeben hast. Trotzdem los?</p>`, ['Weiter einkaufen', 'Los!']); if (k !== 1) return; }
        los();
      });
    }
    function tapKauf(q) {
      if (phase !== 'kauf') return;
      if (teile[q] && teile[q] !== 'K') { delete teile[q]; draw(); laden(); ctx.say('Zurück in den Laden gelegt.'); return; }
      if (!gewaehlt) { ctx.say('Tippe zuerst unten auf eine Figur, die du kaufen willst.'); return; }
      if (q >= 16 || teile[q]) { ctx.shake(); ctx.say('Deine Armee steht in deinen ersten beiden Reihen, auf freien Feldern.', 'bad'); return; }
      if (gewaehlt === 'p' && q < 8) { ctx.shake(); ctx.say('Bauern stehen in der zweiten Reihe.', 'bad'); return; }
      if (WERT[gewaehlt] > budget - ausgegeben() || anzahl(gewaehlt) >= MAX[gewaehlt]) { ctx.say('Dafür reichen deine Fische nicht mehr.', 'bad'); gewaehlt = null; laden(); draw(); return; }
      teile[q] = gewaehlt.toUpperCase();
      if (WERT[gewaehlt] > budget - ausgegeben() || anzahl(gewaehlt) >= MAX[gewaehlt]) gewaehlt = null;
      draw(); laden();
    }
    function zaehler(s) {
      const w = summe(s.b, true), sw = summe(s.b, false), zug = Math.ceil(gezogen / 2);
      ctx.counter(`🐟 Du ${w} · Makrele ${sw} · Zug ${Math.min(zug, st.zuege)}/${st.zuege}`);
    }
    let gezogen = 0;
    function los() {
      phase = 'spiel'; ctx.tray(null); gekauft = ausgegeben();
      baron = baronAufstellung(teile, gekauft);
      const fen = fenAus({ ...teile, ...baron.teile });
      const liste = baron.liste.map(x => NAME[x]).join(', ');
      baron = null; // ab jetzt zeichnet playGame
      ctx.say(`Makrele kauft für ${fische(gekauft)} ein: ${liste}. Du bist Weiß. Wer am Ende mehr Fische auf dem Brett hat, gewinnt. Matt gewinnt sofort!`);
      gezogen = 0;
      g = CA.playGame(ctx, fen, {
        state: { castle: '' }, level: st.level || 1, randomShare: st.zufall || 0, maxPly: st.zuege * 2,
        onMove: (s, ply) => { gezogen = ply; zaehler(s); },
        onEnd: ende
      });
      zaehler(g.s);
    }
    async function ende(r) {
      spiele++; phase = 'ende';
      const s = g.s, w = summe(s.b, true), sw = summe(s.b, false);
      let sieg, text;
      if (r.reason === 'mate') { sieg = r.result === 'w'; text = sieg ? 'Matt! Du hast Makrele matt gesetzt.' : 'Oh nein, Makrele hat dich matt gesetzt.'; }
      else {
        sieg = w > sw;
        const grund = r.reason === 'stalemate' ? 'Patt! Das Spiel ist aus. ' : r.reason === 'lang' ? 'Die Zeit ist um. ' : 'Das Spiel ist aus. ';
        text = grund + `Du hast ${fische(w)}, Makrele ${fische(sw)}. ` + (w > sw ? 'Du gewinnst!' : w < sw ? 'Makrele gewinnt.' : 'Unentschieden.');
      }
      ctx.say(text, sieg ? 'good' : 'bad');
      if (sieg) {
        const stars = st.automat ? 1 : Math.max(1, (r.reason === 'mate' || w - sw >= 3 ? 3 : 2) - (tips > 4 ? 1 : 0));
        ctx.later(() => ctx.finish(stars, text), 1400); return;
      }
      if (!await ctx.wait(1500)) return;
      if (st.automat) { ctx.finish(0, text); return; }
      const k = await ctx.overlay(`<h3>Noch mal?</h3><p>${text}</p><p>Tipp: ${st.tipp}</p>`, ['Neu einkaufen', 'Übersicht']);
      if (k === 0) kaufStart(); else if (k === 1) CA.showHome();
    }
    ctx.buttons({
      tip: () => {
        if (phase === 'kauf') { ctx.say('Tipp: Türme und Dame sind stark, Bauern schützen sich gegenseitig. Stell deine Figuren so, dass sie sich gegenseitig beschützen.'); return; }
        if (!g || g.busy || g.s.turn !== 'w') return;
        tips++; const m = bestMove(g.s, 2); if (m) { b.arrow(m.from, m.to, 'good', 2200); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      restart: st.automat ? null : () => { if (phase === 'ende') return; ctx.say('Neu einkaufen.'); kaufStart(); }
    });
    kaufStart();
  };

  // ---------- Spielautomaten ----------
  const AUTOMATEN = [
    { id: 'automat-regen', name: 'Fischregen', preis: 3, text: 'Eine zufällige Figur, 60 Sekunden, so viele Fische wie möglich.',
      st: () => { const f = pick(['r', 'b', 'q', 'n']); return { typ: 'race', titel: 'Fischregen', figur: f, zeit: 60, sterne: [2, 4, 6], intro: `Fischregen mit ${DER[f].replace('der ', 'dem ').replace('die ', 'der ')}! Sammle in 60 Sekunden so viele Fische wie möglich.`, gen: { fish: 3, walls: 3, min: 3, max: 5 } }; } },
    { id: 'automat-armee', name: 'Zufallsarmee', preis: 4, text: 'Du und Makrele bekommt je eine zufällige Armee für 15 Fische.',
      st: () => ({ typ: 'markt', titel: 'Zufallsarmee', budget: 15, zuege: 15, level: 1, zufall: 0.3, zufallsArmee: true, intro: 'Zufallsarmee!', tipp: 'Schlag nur, was nicht beschützt ist.' }) },
    { id: 'automat-gross', name: 'Großer Einkauf', preis: 5, text: 'Kauf für 30 Fische ein und spiel gegen Makrele.',
      st: () => ({ typ: 'markt', titel: 'Großer Einkauf', budget: 30, zuege: 20, level: 1, zufall: 0.2, intro: 'Großer Einkauf: 30 Fische! Kauf deine Armee und stell sie auf.', tipp: 'Schlag nur, was nicht beschützt ist.' }) },
    { id: 'automat-bedroht', name: 'Bedroht-Blitz', preis: 3, text: '60 Sekunden: Tippe alle bedrohten Figuren an, auf vollen Brettern.',
      st: () => ({ typ: 'bedroht', titel: 'Bedroht-Blitz', zeit: 60, stufe: 2, sterne: [4, 8, 12], intro: 'Bedroht-Blitz! Volle Bretter: Tippe jede Figur an, die geschlagen werden könnte, egal welche Farbe. 60 Sekunden!' }) }
  ];
  TYPES.automat = (ctx, st) => {
    ctx.showBoard(false);
    function zeige(meldung) {
      const konto = CA.fischKonto();
      const e = ctx.tray(`<div class="fm-summe">🐟 Auf deinem Fischkonto: <b>${konto}</b></div>
        <div class="fm-automaten">${AUTOMATEN.map((a, j) => `<button class="fm-automat" data-j="${j}" ${konto >= a.preis ? '' : 'disabled'}><b>${a.name}</b><small>${a.text}</small><span>🐟 ${a.preis}</span></button>`).join('')}</div>`);
      e.querySelectorAll('[data-j]').forEach(x => x.addEventListener('click', () => {
        const a = AUTOMATEN[+x.dataset.j];
        ctx.overlay(`<h3>${a.name}</h3><p>${a.text}</p><p>Das kostet 🐟 ${a.preis}. Auf deinem Konto sind ${CA.fischKonto()}.</p>`, ['Spielen', 'Doch nicht']).then(w => {
          if (w !== 0 || !ctx.alive()) return;
          if (!CA.fischAusgeben(a.preis)) { zeige(); ctx.say('Dafür reichen deine Fische nicht.', 'bad'); return; }
          const ort = CA.findStation(st.id);
          CA.openStation(ort.ci, ort.i, { st: { ...a.st(), id: a.id, automat: true } });
        });
      }));
      ctx.say(meldung || st.intro);
    }
    ctx.buttons({});
    zeige();
  };

  CA.fischmarkt = { WERT, armee, aufstellen, baronAufstellung, summe, materialStellung, aufgabe, AUTOMATEN };
})();
