// ===== Das große Pferderennen (Lehrkraft 21.12.2026, neu 23.12.: kürzer, größer, zwei Pferde) =====
// Stein 4 im Springer-Land: Vertiefung des Springerzugs, ein Rennen gegen Krümel.
// Eigene Rennbahn: 8 Felder lang, 6 breit, keine Zahlen oder Buchstaben. Auf dem Handy und Tablet hochkant (von unten nach oben),
// im Querformat liegend (von links nach rechts). Intern läuft die Bahn immer über die Spalten: Stall des Kindes = Spalte 0.
// Wer die letzte Spalte erreicht, ist im Ziel und verlässt das Brett. Landet ein Pferd auf einem gegnerischen, muss dieses
// zurück in seinen Stall. Im Stall wird nicht geschlagen. Auf Heuballen darf niemand landen, darüber springen ist erlaubt.
// Wer nicht ziehen kann, setzt aus. Nach GRENZE Zügen je Seite entscheidet das Zielfoto (mehr Pferde im Ziel, sonst weniger
// fehlende Sprünge). Strecke und Startplätze sind punktsymmetrisch, also für beide Seiten gleich.
// Läuft im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const W = 8, H = 6, N = W * H, ANZAHL = 2, BALLEN = 8, GRENZE = 40;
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
  // Startplätze im Stall: zwei verschiedene Reihen, nicht direkt nebeneinander; Krümels Pferde spiegelbildlich (punktsymmetrisch)
  function startplaetze(rnd) {
    const reihen = []; while (reihen.length < ANZAHL) { const r = Math.floor(rnd() * H); if (reihen.every(x => Math.abs(x - r) > 1)) reihen.push(r); }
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
      if (plaetze.w.every(q => dw[q] >= 4 && dw[q] <= 6) && plaetze.b.every(q => db[q] < 99)) return ballen;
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

  // ---------- Station: eigene Rennbahn (das 8x8-Brett bleibt versteckt) ----------
  const CA = root.CatAttack; if (!CA) return;
  const IMG = p => (root.PIECE_IMG || {})[p] || '';
  const HEU = '<svg class="pr-heu" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="34.5" rx="15" ry="3" fill="#2F5A22" opacity=".35"/><path d="M10 9h16c6 0 10 5 10 12s-4 12-10 12H10z" fill="#D9A83F" stroke="#6B4615" stroke-width="1.8"/><ellipse cx="12" cy="21" rx="8.5" ry="12" fill="#F2CD6B" stroke="#6B4615" stroke-width="1.8"/><path d="M12 21c-1.5-3 3-4 3 0s-6 5-6-1 7-9 8 0-6 9-8 6" fill="none" stroke="#B5832B" stroke-width="1.4" stroke-linecap="round"/><path d="M24 9.500c4 3 5 6 5 11.500s-1 9-5 12M29 11c3 3 4 6 4 10s-1 7-4 10" fill="none" stroke="#B5832B" stroke-width="1.3"/></svg>';
  const ruhig = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  CA.TYPES.pferderennen = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board');
    if (alt) alt.hidden = true;
    const fell = (CA.progress && (CA.progress().kaetzchen || {}).variante) || 'rot';
    const REITER = { N: `<i class="pr-reiter dk dk-${fell}"></i>`, n: '<i class="pr-reiter pr-kruemel"></i>' };
    const pferd = p => `<span class="pr-pferd"><img src="${IMG(p)}" alt="${p === 'N' ? 'dein Pferd' : 'Krümels Pferd'}" draggable="false">${REITER[p]}</span>`;
    const bahn = document.createElement('div'); bahn.className = 'pr-bahn';
    bahn.innerHTML = '<div class="pr-tafel" role="status"></div><div class="pr-brett" aria-label="Rennbahn">' + Array.from({ length: N }, (_, q) => { const c = spalte(q), r = reihe(q); // hz/hs: Zeile und Spalte hochkant, qz/qs: im Querformat
      return `<button type="button" class="pr-f ${(r + c) % 2 ? 'dunkel' : 'hell'}${c === 0 ? ' stall' : c === W - 1 ? ' zielband' : ''}" style="--hz:${W - c};--hs:${r + 1};--qz:${r + 1};--qs:${c + 1}" data-q="${q}" aria-label="Feld"></button>`; }).join('') + '</div>';
    wrap.appendChild(bahn);
    const brett = bahn.querySelector('.pr-brett'), tafel = bahn.querySelector('.pr-tafel'), zellen = [...brett.children];
    let s, busy = false, gewaehlt = -1, gesehen = new Set(), rennen = 0, siege = 0, zurueckGeschickt = 0, spur = null, tippZug = null, ankunft = null;
    const punkte = n => Array.from({ length: ANZAHL }, (_, i) => `<b class="${i < n ? 'da' : ''}">${i < n ? '🏁' : ''}</b>`).join('');
    function draw() {
      const ziele = new Map(), dran = s.turn === 'w' && !busy;
      if (dran && gewaehlt >= 0) zuege(s).filter(m => m.von === gewaehlt).forEach(m => ziele.set(m.nach, m.schlag ? 'cap' : m.ziel ? 'goal' : 'dot'));
      zellen.forEach((z, q) => {
        const p = s.w.includes(q) ? 'N' : s.b.includes(q) ? 'n' : '';
        const da = p || (ankunft && ankunft.q === q ? ankunft.p : '');
        z.innerHTML = s.ballen.includes(q) ? HEU : da ? pferd(da) : '';
        z.dataset.p = p;
        z.className = z.className.replace(/ (sel|m-\w+|spur-\w+|tipp|bereit|jubelt)\b/g, '');
        if (q === gewaehlt && dran) z.classList.add('sel');
        if (p === 'N' && dran && gewaehlt < 0) z.classList.add('bereit');
        if (!p && da) z.classList.add('jubelt');
        if (ziele.has(q)) z.classList.add('m-' + ziele.get(q));
        if (spur && (q === spur.von || q === spur.nach)) z.classList.add('spur-' + spur.art);
        if (tippZug && (q === tippZug.von || q === tippZug.nach)) z.classList.add('tipp');
      });
      tafel.innerHTML = `<span class="pr-team${dran ? ' dran' : ''}"><i class="pr-kopf dk dk-${fell}"></i>${punkte(s.ziel.w)}</span><span class="pr-team kr${s.turn === 'b' ? ' dran' : ''}">${punkte(s.ziel.b)}<i class="pr-kopf pr-kruemel"></i></span>`;
    }
    // Sprung im Bogen vom alten auf das neue Feld (nur Schmuck; ohne Web Animations steht das Pferd einfach da)
    function sprung(von, nach, dauer = 420) {
      const el = zellen[nach].querySelector('.pr-pferd'); if (!el || !el.animate || ruhig()) return;
      const a = zellen[von].getBoundingClientRect(), b = zellen[nach].getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top, hoch = b.height * 0.75;
      zellen[nach].classList.add('fliegt');
      const an = el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x / 2}px, ${y / 2 - hoch}px) scale(1.25)`, offset: 0.5 }, { transform: 'none' }], { duration: dauer, easing: 'ease-in-out' });
      an.onfinish = an.oncancel = () => zellen[nach].classList.remove('fliegt');
    }
    // Zug ausführen und zeigen; ein Pferd im Ziel bleibt kurz auf der Ziellinie stehen, ein geschlagenes springt in den Stall
    function zeige(m, art, p) {
      s = ziehe(s, m); spur = { von: m.von, nach: m.nach, art };
      ankunft = m.ziel ? { q: m.nach, p } : null;
      draw(); sprung(m.von, m.nach);
      if (m.schlag && s.zurueck != null) sprung(m.nach, s.zurueck, 650);
      if (ankunft) { const diese = ankunft; ctx.later(() => { if (ankunft === diese) { ankunft = null; draw(); } }, 1100); }
    }
    function ende() {
      const e = ergebnis(s); if (!e) return false;
      busy = true; rennen++; draw();
      if (e === 'w') {
        siege++;
        ctx.say('Gewonnen! Beide Pferde sind im Ziel.', 'good');
        ctx.later(() => ctx.finish(3, 'Gewonnen! Beide Pferde sind im Ziel.' + (zurueckGeschickt ? ' Und Krümel musste sogar zurück in den Stall.' : '')), 1200);
      } else if (e === 'remis') {
        ctx.say('Unentschieden! Das Zielfoto zeigt keinen Sieger.');
        ctx.later(() => ctx.finish(2, 'Unentschieden. Krümel will sofort eine Revanche!'), 1200);
      } else {
        ctx.say('Krümel ist zuerst im Ziel!', 'bad');
        ctx.later(() => ctx.finish(1, 'Krümel war diesmal schneller. Revanche? Tipp: Landest du auf seinem Pferd, muss es zurück in den Stall.'), 1200);
      }
      return true;
    }
    function weiterMitKruemel() {
      if (ende()) return;
      if (!zuege(s, 'b').length) { s = aussetzen(s); ctx.say('Krümel kann nicht springen und setzt aus. Du bist noch einmal dran.'); busy = false; draw(); return; }
      busy = true;
      ctx.later(() => {
        const m = krumelZug(s, Math.min(2, siege), Math.random, gesehen);
        gesehen.add(m.von + '-' + m.nach);
        zeige(m, 'kruemel', 'n');
        if (ende()) return;
        if (!zuege(s, 'w').length) { s = aussetzen(s); ctx.say('Du kannst nicht springen und setzt aus.', 'bad'); weiterMitKruemel(); return; }
        ctx.later(() => {
          busy = false; draw();
          ctx.say(m.ziel ? 'Krümels Pferd ist im Ziel!' : m.schlag ? 'Autsch! Krümel hat dein Pferd zurück in den Stall geschickt.' : 'Du bist dran.', m.schlag || m.ziel ? 'bad' : '');
        }, m.schlag ? 660 : 430);
      }, 800);
    }
    function ziehen(von, nach) {
      const m = zuege(s).find(x => x.von === von && x.nach === nach);
      if (!m) {
        ctx.shake();
        ctx.say(!SPRUNG[von].includes(nach) ? 'Zwei Felder gerade, eines zur Seite!' : s.ballen.includes(nach) ? 'Über den Heuballen darfst du springen. Darauf landen darfst du nicht.'
          : 'Krümels Pferd steht im Stall. Im Stall wird nicht geschlagen.', 'bad');
        draw(); return; // ein ungültiger Zug kostet keinen Zug
      }
      busy = true; gewaehlt = -1; tippZug = null; zeige(m, 'du', 'N');
      if (m.schlag) { zurueckGeschickt++; ctx.say('Zurück in den Stall, Krümel!', 'good'); }
      else if (m.ziel) ctx.say('Im Ziel!', 'good');
      else ctx.say('Krümel ist dran.');
      weiterMitKruemel();
    }
    brett.addEventListener('click', e => {
      const z = e.target.closest('.pr-f'); if (!z || busy || s.turn !== 'w') return;
      const q = +z.dataset.q;
      if (s.w.includes(q)) { gewaehlt = gewaehlt === q ? -1 : q; tippZug = null; draw(); if (gewaehlt >= 0 && !s.zuege.w) ctx.say('Jetzt tippe auf ein Feld mit Punkt.'); return; }
      if (gewaehlt < 0) { ctx.say('Tippe zuerst eines deiner hellen Pferde an.'); return; }
      ziehen(gewaehlt, q);
    });
    function neu() {
      ctx.bump(); s = start(); busy = false; gewaehlt = -1; gesehen = new Set(); zurueckGeschickt = 0; spur = null; tippZug = null; ankunft = null; draw();
      ctx.say(rennen ? 'Neues Rennen auf einer neuen Strecke!' : 'Zwei Pferde müssen ins Ziel! Tippe eins an.');
    }
    ctx.buttons({
      restart: neu,
      tip: () => {
        if (busy || s.turn !== 'w') return; const m = tipp(s); if (!m) return;
        tippZug = m; gewaehlt = m.von; draw();
        ctx.say(m.ziel ? 'Dieses Pferd kommt mit dem nächsten Sprung ins Ziel!' : m.schlag ? 'Spring auf Krümels Pferd, dann muss es zurück in den Stall!' : 'Die grünen Felder zeigen einen guten Sprung.');
      }
    });
    neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);
