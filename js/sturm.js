// Du stürmst • Katzenarena (Idee von Johannes, 26.12.). Rollentausch zu „Tatze im Tor“: Das Kind spielt die weißen Bauern, Tatze hält mit Turm oder Dame.
// Es geht abwechselnd wie im echten Schach. Tor ist, wenn ein Bauer die oberste Reihe erreicht oder den Torwart schlägt.
// Tatze spielt fehlerfrei: Der Rechner kennt jede Stellung bis zum Ende (die Bauern bleiben auf ihrer Linie, darum sind es wenige).
(function (root) {
  'use strict';
  // Stellung: Bauern als [Spalte 0–7, Reihe 1–8], geschlagene haben Reihe 0; Torwart p an Stelle q = Spalte + 8 * (Reihe - 1)
  const GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]], SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function rechner(spalten, art) {
    const n = spalten.length, W = art === 'q' ? [...GERADE, ...SCHRAEG] : GERADE, M = new Map(), Z = new Map();
    const key = (R, q) => { let k = q; for (let i = 0; i < n; i++) k = k * 9 + R[i]; return k; };
    const steht = (R, c, r) => { for (let i = 0; i < n; i++) if (R[i] === r && spalten[i] === c) return i; return -1; };
    // Züge der Bauern: { i, r, tor } oder { i, schlag: true }
    function weiss(R, q) {
      const L = [], qc = q & 7, qr = (q >> 3) + 1;
      for (let i = 0; i < n; i++) {
        const r = R[i], c = spalten[i]; if (!r) continue;
        if (qr === r + 1 && Math.abs(qc - c) === 1) L.push({ i, schlag: true });
        if (!(qc === c && qr === r + 1) && steht(R, c, r + 1) < 0) { L.push({ i, r: r + 1, tor: r + 1 === 8 }); if (r === 2 && !(qc === c && qr === 4) && steht(R, c, 4) < 0) L.push({ i, r: 4 }); }
      }
      return L;
    }
    function schwarz(R, q) { // Ziele des Torwarts: { q, i } (i = geschlagener Bauer oder -1)
      const L = []; for (const [dc, dr] of W) for (let c = (q & 7) + dc, r = (q >> 3) + 1 + dr; c >= 0 && c < 8 && r > 0 && r < 9; c += dc, r += dr) { const i = steht(R, c, r); L.push({ q: c + 8 * (r - 1), i }); if (i >= 0) break; }
      return L;
    }
    const nach = (R, i, r) => { const N = R.slice(); N[i] = r; return N; };
    // Wert für Weiß am Zug: positiv = gewinnt in so vielen Zügen, negativ = verliert nach so vielen Zügen
    function wert(R, q) {
      const k = key(R, q); let w = M.get(k); if (w !== undefined) return w;
      const L = weiss(R, q); let gut = 99, lang = 0;
      for (const z of L) { const v = zugWert(R, q, z); if (v > 0) gut = Math.min(gut, v); else lang = Math.max(lang, -v); }
      w = !L.length ? -1 : gut < 99 ? gut : -lang; M.set(k, w); return w;
    }
    const zugWert = (R, q, z) => (z.schlag || z.tor ? 1 : antwortWert(nach(R, z.i, z.r), q));
    function antwortWert(R, q) { // Schwarz am Zug, Wert aus Sicht von Weiß
      const k = key(R, q); let w = Z.get(k); if (w !== undefined) return w;
      let schlecht = 0, lang = 0;
      for (const a of schwarz(R, q)) { const v = antwort1(R, a); if (v < 0) schlecht = schlecht ? Math.max(schlecht, v) : v; else lang = Math.max(lang, v); }
      w = schlecht || lang; Z.set(k, w); return w;
    }
    const antwort1 = (R, a) => { const N = a.i >= 0 ? nach(R, a.i, 0) : R; if (!N.some(Boolean)) return -1; const v = wert(N, a.q); return v > 0 ? v + 1 : v - 1; };
    const gewinner = (R, q) => weiss(R, q).filter(z => zugWert(R, q, z) > 0);
    // Bester Zug für Tatze: halten, wenn es geht; sonst die Falle mit den wenigsten richtigen Antworten
    // patzer (0 bis 1): so oft übersieht Tatze etwas und lässt ein Tor zu, das sie noch halten könnte (Johannes 26.12.: anfangs zu schwierig)
    function halte(R, q, rnd = Math.random, patzer = 0) {
      if (patzer && rnd() < patzer) { const L = schwarz(R, q).filter(a => a.i < 0 && antwort1(R, a) > 0); if (L.length) return L[Math.floor(rnd() * L.length)]; }
      let best = [], w0 = -1e9;
      for (const a of schwarz(R, q)) {
        const v = antwort1(R, a), N = a.i >= 0 ? nach(R, a.i, 0) : R; let w;
        if (v < 0) w = 1000 + v + (a.i >= 0 ? 5 : 0); else { const L = weiss(N, a.q); w = -100 * gewinner(N, a.q).length / L.length + v * 6 + (a.i >= 0 ? 8 : 0); }
        if (w > w0 + 1e-9) { w0 = w; best = [a]; } else if (Math.abs(w - w0) < 1e-9) best.push(a);
      }
      return best[Math.floor(rnd() * best.length)];
    }
    // Darf Tatze den Bauern nach diesem Zug umsonst schlagen?
    const umsonst = (R, q, z) => { if (z.schlag || z.tor) return false; const N = nach(R, z.i, z.r); return schwarz(N, q).some(a => a.i === z.i && !weiss(nach(N, a.i, 0), a.q).some(y => y.schlag)); };
    return { umsonst, weiss, schwarz, wert, zugWert, gewinner, halte, nach, stellungen: () => M.size };
  }
  // Acht Rätsel, vom Rechner ausgesucht (tests/sturm.js): immer lösbar. Johannes 26.12.: leichter Einstieg, denn am Anfang übersieht Tatze öfter etwas (patzer).
  // art: r = Turm, q = Dame; sp = Spalten der Bauern, R = Reihen, q = Feld des Torwarts. PROFI: Dame im Tor, Tatze spielt fehlerfrei
  const RAETSEL = [
    { art: 'r', sp: [0, 1, 2], R: [2, 5, 5], q: 63, patzer: 0.3 }, { art: 'r', sp: [2, 3, 4, 6], R: [5, 5, 2, 2], q: 55, patzer: 0.3 },
    { art: 'r', sp: [1, 6, 7], R: [2, 5, 5], q: 53, patzer: 0.2 }, { art: 'r', sp: [4, 5], R: [4, 5], q: 52, patzer: 0.2 },
    { art: 'r', sp: [0, 2, 4, 5], R: [2, 2, 5, 5], q: 59, patzer: 0.15 }, { art: 'r', sp: [0, 2, 3, 5], R: [5, 4, 2, 4], q: 49, patzer: 0.12 },
    { art: 'r', sp: [0, 1, 4], R: [5, 4, 2], q: 59, patzer: 0.1 }, { art: 'r', sp: [2, 3, 4], R: [2, 4, 2], q: 56, patzer: 0.1 }
  ];
  const PROFI = [{ art: 'q', sp: [1, 2, 4, 6], R: [4, 5, 2, 5], q: 52 }, { art: 'q', sp: [2, 3, 4, 7], R: [3, 5, 5, 3], q: 51 }, { art: 'q', sp: [0, 3, 5, 6], R: [5, 5, 4, 3], q: 63 }];
  const WARNEN = 4; // so viele Tore lang sind Felder rot, auf denen Tatze den Bauern umsonst schlagen kann
  const spiegeln = P => ({ ...P, sp: P.sp.map(c => 7 - c), q: 7 - (P.q & 7) + 8 * (P.q >> 3) });
  const sterne = f => (f <= 3 ? 3 : f <= 8 ? 2 : 1); // f = gehaltene Schüsse und Tipps zusammen
  const API = { rechner, RAETSEL, PROFI, spiegeln, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Sturm = API;
  const CA = root.CatAttack; if (!CA) return;

  const ball = '<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#26323b" stroke-width="3" stroke-linejoin="round"><circle cx="32" cy="32" r="29" fill="#fffdf6"/><path d="M32 20 44 29 39 42H25L20 29Z M5 23 14 23 16 12 11 13Z M26 4 32 10 39 4Z M50 12 50 23 59 24Z M9 49 20 49 22 59Z M43 59 44 49 55 49Z" fill="#26323b"/></svg>';
  let ac = null;
  function ton(freq, dauer, laut = 0.06, wann = 0, bis = freq) {
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + wann, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer + 0.02);
    } catch (e) { /* ohne Ton geht es auch */ }
  }
  const GEHALTEN = ['Gehalten! Lass deine Bauern nebeneinander laufen, dann beschützen sie sich.', 'Gehalten! Rennen zwei Bauern an verschiedenen Stellen los, schaffe ich nicht beide.', 'Gehalten! Drück auf „Tipp“, dann zeige ich dir einen guten Zug.'];
  CA.TYPES.sturm = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board'); if (alt) alt.hidden = true;
    const e = document.createElement('div'); e.className = 'ti-platz sturm';
    let f = ''; for (let r = 8; r > 0; r--) for (let c = 0; c < 8; c++) f += `<button type="button" class="ti-f ${(c + r) % 2 ? 'dunkel' : 'hell'}" data-c="${c}" data-r="${r}" aria-label="${'abcdefgh'[c]}${r}"></button>`;
    e.innerHTML = `<div class="ti-tor" aria-hidden="true"><img class="ti-tatze" src="bilder/torwart-tatze.webp?v=1" alt="" draggable="false"><span class="ti-netz"></span></div><div class="ti-brett">${f}</div><div class="ti-ebene" aria-hidden="true"></div>`;
    wrap.appendChild(e);
    const felder = [...e.querySelectorAll('.ti-f')], ebene = e.querySelector('.ti-ebene'), knopf = (c, r) => felder[(8 - r) * 8 + c], ruhig = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) { return true; } };
    const setz = (el, c, r) => { el.style.setProperty('--c', c); el.style.setProperty('--r', 8 - r); }, P = CA.progress(), merke = () => { if (profi) return; P.sturm = { v: 2, nr, fehler }; CA.store.save(P); };
    const spiegel = CA.starsOf(st.id) > 0 && Math.random() < 0.5; // beim Wiederholen auch einmal gespiegelt
    let profi = false, liste = RAETSEL, nr = 0, fehler = 0, versuch = 0, K, R, q, art, sp, wahl, sperre, figur, els, gezogen;
    if (P.sturm && P.sturm.v === 2 && P.sturm.nr > 0 && P.sturm.nr < RAETSEL.length) { nr = P.sturm.nr; fehler = P.sturm.fehler || 0; } // da weitermachen, wo das Kind aufgehört hat
    const steht = (c, r) => sp.findIndex((s, i) => s === c && R[i] === r);
    function zeichne() {
      setz(figur, q & 7, (q >> 3) + 1); sp.forEach((c, i) => { if (els[i]) { if (R[i]) setz(els[i], c, R[i]); els[i].classList.toggle('dran', wahl === i); } });
      felder.forEach(x => { x.className = x.className.replace(/ (geht|schlag|tipp|gefahr)/g, ''); });
      if (!sperre) K.weiss(R, q).filter(z => wahl < 0 || z.i === wahl).forEach(z => (z.schlag ? knopf(q & 7, (q >> 3) + 1).classList.add('schlag') : knopf(sp[z.i], z.r).classList.add('geht', ...(!profi && nr < WARNEN && K.umsonst(R, q, z) ? ['gefahr'] : []))));
      ctx.counter(`${profi ? 'Profi-Tor' : 'Tor'} ${nr + 1} von ${liste.length}`);
    }
    function aufbau(text) {
      ctx.bump(); const A = spiegel ? spiegeln(liste[nr]) : liste[nr]; ({ art, q } = A); sp = A.sp; R = A.R.slice(); K = rechner(sp, art); wahl = -1; sperre = false; gezogen = false; ebene.innerHTML = '';
      figur = document.createElement('i'); figur.className = 'ti-figur'; figur.style.backgroundImage = `url('${root.PIECE_IMG[art]}')`; ebene.appendChild(figur);
      els = sp.map((c, i) => { const x = document.createElement('i'); x.className = 'ti-bauer kommt'; x.innerHTML = `<b style="background-image:url('${root.PIECE_IMG.P}')"></b>${ball}`; ebene.appendChild(x); return x; });
      zeichne(); ctx.say(text); ctx.pulse('tip', versuch >= 2);
    }
    async function tippe(c, r) {
      if (sperre) return; const eigen = steht(c, r), L = K.weiss(R, q), hier = (q & 7) === c && (q >> 3) + 1 === r;
      if (eigen >= 0) { if (!L.some(z => z.i === eigen)) { ctx.say('Dieser Bauer kommt nicht weiter. Nimm einen anderen.', 'bad'); return; } wahl = wahl === eigen ? -1 : eigen; zeichne(); return; }
      const z = L.find(z => (wahl < 0 || z.i === wahl) && (z.schlag ? hier : sp[z.i] === c && z.r === r)) || L.find(z => (z.schlag ? hier : sp[z.i] === c && z.r === r));
      if (!z) { ctx.say(hier ? 'Bauern schlagen nur schräg nach vorn.' : 'Bauern ziehen geradeaus nach vorn.', 'bad'); return; }
      const ms = ruhig() ? 0 : 1, el = els[z.i]; sperre = true; wahl = -1; gezogen = true; ton(340, 0.05, 0.05); ctx.pulse('tip', false);
      if (z.schlag) { zeichne(); setz(el, c, r); figur.classList.add('umgerannt'); await tor(z.i, c, 'Du hast den Torwart geschlagen! Das ist ein Tor!'); return; }
      R = K.nach(R, z.i, z.r); zeichne(); if (!await ctx.wait(240 * ms)) return;
      if (z.tor) { await tor(z.i, sp[z.i], ['Tooor! Genau ins Netz!', 'Tooor! Den habe ich nicht mehr erwischt.', 'Tooor! Stark gespielt!'][nr % 3]); return; }
      if (!await ctx.wait(260 * ms)) return;
      const a = K.halte(R, q, Math.random, liste[nr].patzer); if (a.i >= 0) R = K.nach(R, a.i, 0); q = a.q; zeichne(); if (!await ctx.wait(210 * ms)) return;
      if (a.i >= 0) { const x = els[a.i]; els[a.i] = null; x.classList.add('gehalten'); setTimeout(() => x.remove(), 420); ton(260, 0.16, 0.07, 0, 150); }
      if (!R.some(Boolean) || !K.weiss(R, q).length) { fehler++; versuch++; merke(); ctx.say(GEHALTEN[(versuch - 1) % GEHALTEN.length], 'bad'); if (!await ctx.wait(2600 * ms + 200)) return; aufbau(versuch > 1 ? 'Neuer Versuch! Schau, wo mein Torwart hinziehen kann.' : 'Noch einmal! Du bist am Zug.'); return; }
      sperre = false; zeichne();
    }
    async function tor(i, c, text) { // der Ball rollt ins Netz
      const el = els[i], ms = ruhig() ? 0 : 1; if (el) el.classList.add('raus'); const k = document.createElement('span'); k.className = 'ti-ball'; k.innerHTML = ball; setz(k, c, 8); ebene.appendChild(k); void k.offsetWidth; k.style.setProperty('--r', -0.95);
      [523, 659, 784, 1047].forEach((h, j) => ton(h, 0.18, 0.08, j * 0.09)); ctx.say(text, 'good'); e.classList.add('jubel'); if (!await ctx.wait(1700 * ms + 200)) return; e.classList.remove('jubel');
      nr++; versuch = 0;
      if (nr >= liste.length) {
        const f = fehler, n = sterne(f), war = profi; if (!war) { delete P.sturm; CA.store.save(P); } nr = liste.length - 1; fehler = 0;
        const text = war ? 'Drei Profi-Tore gegen die Dame! Das schaffen nur ganz wenige.' : f ? `Acht Tore! ${f}-mal habe ich gehalten oder dir geholfen.` : 'Acht Tore, und keinen Ball habe ich gehalten!';
        ctx.finish(n, text, { spiel: { titel: war ? 'Profi!' : 'Acht Tore!', zurueck: 'Zur Arena', label: war ? 'Noch einmal' : 'Profi-Runde', start: nochmal => beginne(nochmal ? war : true) } }); return;
      }
      merke(); aufbau(['Weiter geht’s! Du bist am Zug.', 'Nächster Angriff!', 'Und gleich noch ein Tor!'][nr % 3] + (!profi && nr === WARNEN ? ' Ab jetzt ohne rote Felder.' : ''));
    }
    function beginne(p) { profi = p; liste = p ? PROFI : RAETSEL; nr = fehler = versuch = 0; aufbau(p ? 'Auswechslung! Jetzt steht die Dame im Tor, und ich passe genau auf.' : st.intro); }
    e.addEventListener('click', x => { const k = x.target.closest('.ti-f'); if (k) tippe(+k.dataset.c, +k.dataset.r); });
    e.pruef = () => ({ K, R, q, art, sp, nr, fehler, profi }); e.tippe = tippe; e.frei = () => !sperre; // für Tests
    ctx.buttons({ restart: () => { if (gezogen && !sperre) { fehler++; versuch++; merke(); } aufbau('Von vorn! Du bist am Zug.'); }, tip: () => {
      if (sperre) return; const g = K.gewinner(R, q); fehler++; merke(); ctx.pulse('tip', false);
      if (!g.length) { ctx.say('Hier geht leider kein Tor mehr. Drück auf „Neu“ und versuch es noch einmal.'); ctx.pulse('restart', true); return; }
      const z = g.sort((a, b) => K.zugWert(R, q, a) - K.zugWert(R, q, b))[0]; wahl = z.i; zeichne(); (z.schlag ? knopf(q & 7, (q >> 3) + 1) : knopf(sp[z.i], z.r)).classList.add('tipp'); ctx.say('Schau auf das blaue Feld. Das ist ein guter Zug.');
    } });
    aufbau(nr ? 'Da bist du ja wieder! Weiter geht es mit dem nächsten Tor.' : st.intro);
  };
})(typeof window !== 'undefined' ? window : globalThis);
