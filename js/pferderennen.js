// ===== Das große Pferderennen (Lehrkraft 21.12.2026) =====
// Stein 4 im Springer-Land: Vertiefung des Springerzugs, ein Rennen gegen Krümel.
// Langes Brett wie im Original (chessforfun.nl, Modus „Rennen“, 3 Springer): 16 Felder breit, 8 hoch, keine Zahlen oder Buchstaben.
// Die Pferde des Kindes starten links im Stall und laufen nach rechts, Krümels Pferde starten rechts und laufen nach links.
// Wer die letzte Spalte erreicht, ist im Ziel und verlässt das Brett. Landet ein Pferd auf einem gegnerischen, muss dieses
// zurück in seinen Stall. Im Stall wird nicht geschlagen. Auf Heuballen darf niemand landen, darüber springen ist erlaubt.
// Wer nicht ziehen kann, setzt aus. Nach GRENZE Zügen je Seite entscheidet das Zielfoto (mehr Pferde im Ziel, sonst weniger
// fehlende Sprünge). Strecke und Startplätze sind punktsymmetrisch, also für beide Seiten gleich.
// Läuft im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const W = 16, H = 8, N = W * H, ANZAHL = 3, BALLEN = 28, GRENZE = 70;
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const spalte = q => q % W, reihe = q => Math.floor(q / W), feld = (r, c) => r * W + c;
  const anders = t => (t === 'w' ? 'b' : 'w');
  const zielSpalte = t => (t === 'w' ? W - 1 : 0), stallSpalte = t => (t === 'w' ? 0 : W - 1);
  const SPRUNG = [];
  for (let q = 0; q < N; q++) {
    SPRUNG.push(SPR.map(([dc, dr]) => [reihe(q) + dr, spalte(q) + dc]).filter(([r, c]) => r >= 0 && r < H && c >= 0 && c < W).map(([r, c]) => feld(r, c)));
  }
  const spruenge = q => SPRUNG[q];
  // echte Springer-Entfernung zur Zielspalte (Breitensuche, Heuballen sind keine Landefelder)
  function abstaende(t, ballen) {
    const d = new Array(N).fill(99), Q = [], heu = new Set(ballen);
    for (let r = 0; r < H; r++) { const q = feld(r, zielSpalte(t)); if (!heu.has(q)) { d[q] = 0; Q.push(q); } }
    while (Q.length) { const q = Q.shift(); for (const z of SPRUNG[q]) if (!heu.has(z) && d[z] > d[q] + 1) { d[z] = d[q] + 1; Q.push(z); } }
    return d;
  }
  // Startplätze im Stall: drei verschiedene Reihen; Krümels Pferde spiegelbildlich (punktsymmetrisch)
  function startplaetze(rnd) {
    const reihen = []; while (reihen.length < ANZAHL) { const r = Math.floor(rnd() * H); if (!reihen.includes(r)) reihen.push(r); }
    reihen.sort((a, b) => a - b);
    const w = reihen.map(r => feld(r, 0));
    return { w, b: w.map(q => N - 1 - q).sort((a, b) => a - b) };
  }
  // Strecke: Heuballen zwischen den Ställen, punktsymmetrisch; jedes Startpferd muss das Ziel erreichen
  function strecke(rnd = Math.random, plaetze = startplaetze(rnd)) {
    for (let v = 0; v < 500; v++) {
      const ballen = [];
      while (ballen.length < BALLEN) {
        const q = feld(Math.floor(rnd() * H), 1 + Math.floor(rnd() * (W - 2)));
        if (!ballen.includes(q) && !ballen.includes(N - 1 - q) && q !== N - 1 - q) ballen.push(q, N - 1 - q);
      }
      const dw = abstaende('w', ballen), db = abstaende('b', ballen);
      if (plaetze.w.every(q => dw[q] < 99 && dw[q] <= 12) && plaetze.b.every(q => db[q] < 99)) return ballen;
    }
    return [];
  }
  function start(rnd = Math.random) {
    const p = startplaetze(rnd), ballen = strecke(rnd, p);
    return { w: p.w, b: p.b, ziel: { w: 0, b: 0 }, ballen, turn: 'w', zuege: { w: 0, b: 0 }, d: { w: abstaende('w', ballen), b: abstaende('b', ballen) } };
  }
  function zuege(s, t = s.turn) {
    const out = [], g = anders(t);
    for (const von of s[t]) for (const nach of SPRUNG[von]) {
      if (s.ballen.includes(nach) || s[t].includes(nach)) continue;
      const schlag = s[g].includes(nach);
      if (schlag && spalte(nach) === stallSpalte(g)) continue; // im Stall wird nicht geschlagen
      out.push({ von, nach, schlag, ziel: spalte(nach) === zielSpalte(t) });
    }
    return out;
  }
  // freies Stallfeld möglichst in der Reihe, in der das Pferd geschlagen wurde
  function stallfeld(s, g, alt) {
    const c = stallSpalte(g), frei = q => !s.w.includes(q) && !s.b.includes(q) && !s.ballen.includes(q);
    for (let k = 0; k < H; k++) for (const r of [reihe(alt) - k, reihe(alt) + k]) if (r >= 0 && r < H && frei(feld(r, c))) return feld(r, c);
    return null;
  }
  function ziehe(s, m) {
    const t = s.turn, g = anders(t), n = { ...s, w: s.w.slice(), b: s.b.slice(), ziel: { ...s.ziel }, zuege: { ...s.zuege, [t]: s.zuege[t] + 1 }, turn: g };
    n[t] = n[t].filter(q => q !== m.von);
    if (m.ziel) n.ziel[t]++; else n[t].push(m.nach);
    let zurueck = null;
    if (m.schlag) { n[g] = n[g].filter(q => q !== m.nach); zurueck = stallfeld(n, g, m.nach); if (zurueck != null) n[g].push(zurueck); }
    n.zurueck = zurueck;
    return n;
  }
  // Wer nicht springen kann, setzt aus. Auch das zählt als Zug, damit das Zielfoto sicher kommt (kein endloses Rennen).
  const aussetzen = s => ({ ...s, turn: anders(s.turn), zuege: { ...s.zuege, [s.turn]: s.zuege[s.turn] + 1 } });
  const fehlt = (s, t) => s[t].reduce((n, q) => n + s.d[t][q], 0);
  // Ergebnis: 'w', 'b', 'remis' oder null (läuft noch)
  function ergebnis(s) {
    if (s.ziel.w === ANZAHL) return 'w'; if (s.ziel.b === ANZAHL) return 'b';
    if (!zuege(s, 'w').length && !zuege(s, 'b').length) return 'remis';
    if (s.zuege.w >= GRENZE && s.zuege.b >= GRENZE) { // Zielfoto
      if (s.ziel.w !== s.ziel.b) return s.ziel.w > s.ziel.b ? 'w' : 'b';
      const fw = fehlt(s, 'w'), fb = fehlt(s, 'b');
      return fw === fb ? 'remis' : fw < fb ? 'w' : 'b';
    }
    return null;
  }
  const bedrohtVon = (s, g) => { const b = new Set(); for (const q of s[g]) for (const z of SPRUNG[q]) b.add(z); return b; };
  // Krümel: will vorankommen, schlägt gern, meidet Felder, auf denen er geschlagen werden kann.
  // Mit niveau 0 spielt er recht planlos, mit 1 und 2 gezielter (nach Siegen des Kindes in derselben Sitzung).
  function krumelZug(s, niveau = 0, rnd = Math.random, gesehen = new Set()) {
    const t = s.turn, g = anders(t), ms = zuege(s); if (!ms.length) return null;
    const bedroht = bedrohtVon(s, g);
    const bew = ms.map(m => {
      let v = m.ziel ? 100 : 10 * (s.d[t][m.von] - s.d[t][m.nach]);
      if (m.schlag) v += 25 + 3 * (6 - Math.min(6, s.d[g][m.nach]));
      if (!m.ziel && bedroht.has(m.nach) && spalte(m.nach) !== stallSpalte(t)) v -= 18;
      if (gesehen.has(m.von + '-' + m.nach)) v -= 6;
      return { m, v };
    }).sort((a, b) => b.v - a.v);
    const spiel = [24, 10, 0][Math.min(2, niveau)];
    const pool = bew.filter(x => x.v >= bew[0].v - spiel);
    return pool[Math.floor(rnd() * pool.length)].m;
  }
  // Tipp für das Kind: Ziel, dann Schlag, dann kürzerer Weg, möglichst auf ein sicheres Feld
  function tipp(s) {
    const t = s.turn, g = anders(t), ms = zuege(s); if (!ms.length) return null;
    const bedroht = bedrohtVon(s, g);
    return ms.map(m => ({ m, v: (m.ziel ? 100 : 10 * (s.d[t][m.von] - s.d[t][m.nach])) + (m.schlag ? 15 : 0) - (bedroht.has(m.nach) && !m.ziel ? 12 : 0) })).sort((a, b) => b.v - a.v)[0].m;
  }
  const API = { W, H, ANZAHL, GRENZE, aussetzen, start, strecke, startplaetze, zuege, ziehe, ergebnis, krumelZug, tipp, abstaende, spruenge, spalte, reihe, feld };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Pferderennen = API;

  // ---------- Station: eigenes langes Brett (das 8x8-Brett bleibt versteckt) ----------
  const CA = root.CatAttack; if (!CA) return;
  const IMG = p => (root.PIECE_IMG || {})[p] || '';
  const HEU = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="9" width="32" height="24" rx="6" fill="#E8C25A" stroke="#7A5A1E" stroke-width="1.8"/><path d="M8 16h24M8 22h24M8 28h24" stroke="#B88A2E" stroke-width="1.4"/><path d="M14 9v24M26 9v24" stroke="#A0522D" stroke-width="2.2"/></svg>';
  CA.TYPES.pferderennen = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board');
    if (alt) alt.hidden = true;
    const brett = document.createElement('div'); brett.className = 'pr-brett'; brett.setAttribute('aria-label', 'Rennbahn');
    brett.innerHTML = Array.from({ length: N }, (_, q) => `<button type="button" class="pr-f ${(reihe(q) + spalte(q)) % 2 ? 'dunkel' : 'hell'}${spalte(q) === 0 ? ' stall-w' : spalte(q) === W - 1 ? ' stall-b' : ''}" data-q="${q}" aria-label="Feld"></button>`).join('');
    wrap.appendChild(brett);
    const zellen = [...brett.children];
    let s, busy = false, gewaehlt = -1, gesehen = new Set(), rennen = 0, siege = 0, zurueckGeschickt = 0, spur = null, tippZug = null;
    const pferde = n => (n ? '🐴'.repeat(n) : '–');
    function draw() {
      const ziele = new Map();
      if (s.turn === 'w' && !busy && gewaehlt >= 0) zuege(s).filter(m => m.von === gewaehlt).forEach(m => ziele.set(m.nach, m.schlag ? 'cap' : m.ziel ? 'goal' : 'dot'));
      zellen.forEach((z, q) => {
        const p = s.w.includes(q) ? 'N' : s.b.includes(q) ? 'n' : '';
        z.innerHTML = s.ballen.includes(q) ? HEU : p ? `<img src="${IMG(p)}" alt="${p === 'N' ? 'dein Pferd' : 'Krümels Pferd'}" draggable="false">` : '';
        z.dataset.p = p;
        z.className = z.className.replace(/ (sel|m-\w+|spur-\w+|tipp)\b/g, '');
        if (q === gewaehlt && s.turn === 'w' && !busy) z.classList.add('sel');
        if (ziele.has(q)) z.classList.add('m-' + ziele.get(q));
        if (spur && (q === spur.von || q === spur.nach)) z.classList.add('spur-' + spur.art);
        if (tippZug && (q === tippZug.von || q === tippZug.nach)) z.classList.add('tipp');
      });
      ctx.counter(`Im Ziel: du ${pferde(s.ziel.w)} · Krümel ${pferde(s.ziel.b)}`);
    }
    function ende() {
      const e = ergebnis(s); if (!e) return false;
      busy = true; rennen++; draw();
      if (e === 'w') {
        siege++;
        ctx.say('Gewonnen! Alle drei Pferde sind im Ziel.', 'good');
        ctx.later(() => ctx.finish(3, 'Gewonnen! Alle drei Pferde sind im Ziel.' + (zurueckGeschickt ? ' Und Krümel musste sogar zurück in den Stall.' : '')), 900);
      } else if (e === 'remis') {
        ctx.say('Unentschieden! Das Zielfoto zeigt keinen Sieger.');
        ctx.later(() => ctx.finish(2, 'Unentschieden. Krümel will sofort eine Revanche!'), 900);
      } else {
        ctx.say('Krümel ist zuerst im Ziel!', 'bad');
        ctx.later(() => ctx.finish(1, 'Krümel war diesmal schneller. Revanche? Tipp: Landest du auf seinem Pferd, muss es zurück in den Stall.'), 900);
      }
      return true;
    }
    function weiterMitKruemel() {
      if (ende()) return;
      if (!zuege(s, 'b').length) { s = aussetzen(s); ctx.say('Krümel kann nicht springen und setzt aus. Du bist noch einmal dran.'); busy = false; draw(); return; }
      busy = true; draw();
      ctx.later(() => {
        const m = krumelZug(s, Math.min(2, siege), Math.random, gesehen);
        gesehen.add(m.von + '-' + m.nach);
        s = ziehe(s, m); spur = { von: m.von, nach: m.nach, art: 'kruemel' };
        if (ende()) return;
        if (!zuege(s, 'w').length) { s = aussetzen(s); ctx.say('Du kannst nicht springen und setzt aus.', 'bad'); weiterMitKruemel(); return; }
        busy = false; draw();
        ctx.say(m.ziel ? 'Krümels Pferd ist im Ziel!' : m.schlag ? 'Autsch! Krümel hat dein Pferd zurück in den Stall geschickt.' : 'Du bist dran.', m.schlag || m.ziel ? 'bad' : '');
      }, 650);
    }
    function ziehen(von, nach) {
      const m = zuege(s).find(x => x.von === von && x.nach === nach);
      if (!m) {
        ctx.shake();
        ctx.say(!SPRUNG[von].includes(nach) ? 'Zwei Felder gerade, eines zur Seite!' : s.ballen.includes(nach) ? 'Über den Heuballen darfst du springen. Darauf landen darfst du nicht.'
          : 'Krümels Pferd steht im Stall. Im Stall wird nicht geschlagen.', 'bad');
        draw(); return; // ein ungültiger Zug kostet keinen Zug
      }
      s = ziehe(s, m); gewaehlt = -1; tippZug = null; spur = { von: m.von, nach: m.nach, art: 'du' };
      if (m.schlag) { zurueckGeschickt++; ctx.say('Zurück in den Stall, Krümel!', 'good'); }
      else if (m.ziel) ctx.say('Im Ziel!', 'good');
      else ctx.say('');
      weiterMitKruemel();
    }
    brett.addEventListener('click', e => {
      const z = e.target.closest('.pr-f'); if (!z || busy || s.turn !== 'w') return;
      const q = +z.dataset.q;
      if (s.w.includes(q)) { gewaehlt = gewaehlt === q ? -1 : q; tippZug = null; draw(); return; }
      if (gewaehlt < 0) { ctx.say('Tippe zuerst eines deiner hellen Pferde an.'); return; }
      ziehen(gewaehlt, q);
    });
    function neu() {
      ctx.bump(); s = start(); busy = false; gewaehlt = -1; gesehen = new Set(); zurueckGeschickt = 0; spur = null; tippZug = null; draw();
      ctx.say(rennen ? 'Neues Rennen auf einer neuen Strecke!' : 'Bring alle drei hellen Pferde ganz nach rechts! Tippe ein Pferd an und dann ein Feld mit Punkt.');
    }
    ctx.buttons({
      restart: neu,
      tip: () => {
        if (busy || s.turn !== 'w') return; const m = tipp(s); if (!m) return;
        tippZug = m; gewaehlt = m.von; draw();
        ctx.say(m.ziel ? 'Dieses Pferd kommt mit dem nächsten Sprung ins Ziel!' : m.schlag ? 'Spring auf Krümels Pferd, dann muss es zurück in den Stall!' : 'Die grünen Felder zeigen einen guten Sprung. Manchmal lohnt sich ein kleiner Umweg.');
      }
    });
    neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);
