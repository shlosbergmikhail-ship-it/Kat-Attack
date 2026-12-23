// ===== Das große Pferderennen (Lehrkraft 21.12.2026, neu 23.12.: Rundkurs um den Teich) =====
// Stein 4 im Springer-Land: Vertiefung des Springerzugs, ein Rennen gegen Krümel. Eigene Idee, eigene Brettform.
// Rundkurs: ein Ring aus 10 x 8 Feldern, drei Felder breit, Ecken abgeschrägt, in der Mitte ein Teich. Weder Zahlen noch Buchstaben.
// Jeder hat EIN Pferd. Start und Ziel ist derselbe karierte Streifen; wer zuerst einmal herum ist, gewinnt.
// Geschlagen wird NICHT (das Schlagen kennen die Kinder hier noch nicht): Ein besetztes Feld ist einfach nicht frei.
// Auf Heuballen darf niemand landen, darüber springen ist erlaubt. Wer auf einer Karotte landet, frisst sie und springt noch einmal.
// Rückwärts über die Startlinie geht es nicht. Wer nicht springen kann, setzt aus.
// Läuft im Browser und in Node (Tests).
(function (root) {
  'use strict';
  const R = 10, C = 8, N = R * C, LINIE = 5, BALLEN = 9, KAROTTEN = 3, MINDEST = 10;
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const reihe = q => Math.floor(q / C), spalte = q => q % C, feld = (r, c) => r * C + c;
  const anders = t => (t === 'w' ? 'b' : 'w');
  const teich = (r, c) => r >= 3 && r <= 6 && c >= 3 && c <= 4;
  const ecke = (r, c) => Math.min(r, R - 1 - r) + Math.min(c, C - 1 - c) < 2;
  const BAHN = []; for (let q = 0; q < N; q++) if (!teich(reihe(q), spalte(q)) && !ecke(reihe(q), spalte(q))) BAHN.push(q);
  const aufBahn = new Set(BAHN), START = [0, 1, 2].map(c => feld(LINIE, c));
  const PFEILE = { [feld(3, 1)]: 0, [feld(1, 3)]: 90, [feld(3, 6)]: 180, [feld(6, 6)]: 180, [feld(8, 4)]: 270, [feld(7, 1)]: 0 }; // Laufrichtung; diese Felder bleiben frei von Heu und Karotten
  // Seite der Startlinie auf der linken Geraden: 'vor' = schon losgelaufen, 'nach' = kurz vor dem Ziel, '' = woanders
  const seite = q => (spalte(q) >= C / 2 ? '' : reihe(q) <= LINIE ? 'vor' : 'nach');
  const SPRUNG = Array.from({ length: N }, (_, q) => (aufBahn.has(q) ? SPR.map(([a, b]) => [reihe(q) + a, spalte(q) + b])
    .filter(([r, c]) => r >= 0 && r < R && c >= 0 && c < C && aufBahn.has(feld(r, c))).map(([r, c]) => feld(r, c)) : []));
  const ueberLinie = (von, nach) => Math.abs(reihe(von) - reihe(nach)) < 3 && seite(von) && seite(nach) && seite(von) !== seite(nach);
  const zurueck = (von, nach) => ueberLinie(von, nach) && seite(von) === 'vor';
  const insZiel = (von, nach) => ueberLinie(von, nach) && seite(von) === 'nach';
  // Wie weit bringt ein Sprung das Pferd um den Teich herum? (Winkel um die Mitte, größer als 0 = in Laufrichtung)
  const VOR = 0.05, winkel = q => Math.atan2(spalte(q) - (C - 1) / 2, (R - 1) / 2 - reihe(q));
  function vorwaerts(m) { let d = winkel(m.nach) - winkel(m.von); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; }
  // Wie oft muss man von hier noch am Zug sein, bis das Ziel erreicht ist? Eine Karotte kostet nichts, weil man gleich weiterspringt.
  // nurVor: nur Wege, die nie nach hinten führen (so läuft Krümel)
  function abstaende(ballen, karotten = [], nurVor = false) {
    const d = new Array(N).fill(99), heu = new Set(ballen), kar = new Set(karotten);
    for (let neu = true; neu;) {
      neu = false;
      for (const q of BAHN) { if (heu.has(q)) continue;
        for (const z of SPRUNG[q]) { if (heu.has(z) || zurueck(q, z) || (nurVor && vorwaerts({ von: q, nach: z }) <= VOR)) continue;
          const v = insZiel(q, z) ? 1 : d[z] + (kar.has(z) ? 0 : 1); if (v < d[q]) { d[q] = v; neu = true; } } }
    }
    return d;
  }
  const waehle = (liste, rnd) => liste[Math.floor(rnd() * liste.length)];
  // Zufällige Strecke: gleich weit für beide, ohne Karotten mindestens MINDEST Sprünge, Karotten lohnen sich ein wenig
  function start(rnd = Math.random) {
    let gut = null;
    for (let i = 0; i < 6000; i++) {
      const w = waehle(START, rnd), b = waehle(START.filter(q => q !== w), rnd), frei = BAHN.filter(q => !START.includes(q) && !(q in PFEILE)), ballen = [], karotten = [];
      while (ballen.length < BALLEN) { const q = waehle(frei, rnd); if (!ballen.includes(q)) ballen.push(q); }
      if ([w, b].some(q => SPRUNG[q].filter(z => !zurueck(q, z) && !ballen.includes(z)).length < 2)) continue; // niemand darf gleich am Start festsitzen
      const d0 = abstaende(ballen);
      if (d0[w] !== d0[b] || d0[w] < MINDEST || d0[w] > MINDEST + 3 || frei.some(q => !ballen.includes(q) && d0[q] === 99)) continue;
      // Karotten verteilt: Kurve oben, rechte Gerade, Kurve unten
      for (const zone of [q => reihe(q) < 3 && spalte(q) > 1, q => reihe(q) >= 3 && reihe(q) <= 6 && spalte(q) > 4, q => reihe(q) > 6]) karotten.push(waehle(frei.filter(q => zone(q) && !ballen.includes(q)), rnd));
      const d1 = abstaende(ballen, karotten);
      const v = abstaende(ballen, karotten, true); if (v[b] !== d1[b]) continue; // der schnellste Weg führt immer nach vorn
      const s = { w, b, ziel: null, ballen, karotten, turn: 'w', nochmal: false, d: d1, v };
      if (d1[w] === d1[b] && d1[w] >= MINDEST - 2) return s;
      gut = gut || (d1[w] === d1[b] ? s : null);
    }
    return gut;
  }
  function zuege(s, t = s.turn) {
    const von = s[t];
    return SPRUNG[von].filter(z => !s.ballen.includes(z) && z !== s[anders(t)] && !zurueck(von, z))
      .map(nach => ({ von, nach, ziel: !!insZiel(von, nach), karotte: s.karotten.includes(nach) }));
  }
  function ziehe(s, m) {
    const t = s.turn, n = { ...s, [t]: m.nach, ziel: m.ziel ? t : null, pause: t === 'b' ? false : s.pause, nochmal: m.karotte && !m.ziel };
    if (m.karotte) { n.karotten = s.karotten.filter(q => q !== m.nach); n.d = abstaende(s.ballen, n.karotten); n.v = abstaende(s.ballen, n.karotten, true); }
    if (!n.nochmal) n.turn = anders(t);
    return n;
  }
  const aussetzen = s => ({ ...s, turn: anders(s.turn), nochmal: false });
  const rest = (s, m) => (m.ziel ? -1 : s.d[m.nach] - (m.karotte ? 1 : 0));
  const sortiert = s => zuege(s).map(m => ({ m, v: rest(s, m) })).sort((a, b) => a.v - b.v);
  const tipp = s => (sortiert(s)[0] || {}).m || null;
  // Krümel läuft nie nach hinten: Er nimmt nur Wege, die durchgehend nach vorn ins Ziel führen (s.v). Er trödelt nur, indem er
  // einen etwas längeren Weg wählt: oft, wenn er führt, selten, wenn er zurückliegt. So bleibt das Rennen spannend.
  // Niveau 0 bis 2: steigt mit jedem Sieg des Kindes, sinkt mit jeder Niederlage.
  const TROEDELN = [[0.65, 0.9, 1], [0.35, 0.65, 0.9], [0.1, 0.35, 0.65]]; // [liegt zurück, gleichauf, führt]
  function krumelZug(s, niveau = 0, rnd = Math.random) {
    const alle = sortiert(s); if (!alle.length) return null;
    if (alle[0].m.ziel) return alle[0].m;
    const l = zuege(s).filter(m => vorwaerts(m) > VOR && s.v[m.nach] < 99).map(m => ({ m, v: s.v[m.nach] - (m.karotte ? 1 : 0) })).sort((a, b) => a.v - b.v);
    if (!l.length) return null; // der Weg nach vorn ist besetzt: Krümel wartet lieber, als zurückzuspringen
    const vorsprung = s.d[s[anders(s.turn)]] - s.v[s[s.turn]] + 1, lage = vorsprung < 0 ? 0 : vorsprung === 0 ? 1 : 2;
    if (rnd() >= TROEDELN[Math.min(2, niveau)][lage]) return l[0].m;
    const lahm = l.filter(x => x.v > l[0].v && x.v <= l[0].v + (lage ? 2 : 1));
    return lahm.length ? waehle(lahm, rnd).m : l[0].m;
  }
  // Auf den ersten beiden Stufen verschnauft Krümel manchmal und lässt eine Runde aus: vor allem, wenn er führt, nie zweimal hintereinander.
  const PAUSE = [[0, 0.2, 0.55], [0, 0.08, 0.3], [0, 0, 0]];
  function verschnauft(s, niveau = 0, rnd = Math.random) {
    const v = s.d[s[anders(s.turn)]] - s.v[s[s.turn]] + 1;
    return !s.pause && !s.nochmal && s.v[s[s.turn]] < 99 && rnd() < PAUSE[Math.min(2, niveau)][v < 0 ? 0 : v === 0 ? 1 : 2];
  }
  const API = { R, C, BAHN, START, BALLEN, KAROTTEN, start, zuege, ziehe, aussetzen, krumelZug, verschnauft, vorwaerts, tipp, abstaende, spalte, reihe, feld };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Pferderennen = API;

  // ---------- Station: eigener Rundkurs (das 8x8-Brett bleibt versteckt) ----------
  const CA = root.CatAttack; if (!CA) return;
  const IMG = p => (root.PIECE_IMG || {})[p] || '';
  const HEU = '<svg class="pr-heu" viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="34.5" rx="15" ry="3" fill="#2F5A22" opacity=".35"/><path d="M10 9h16c6 0 10 5 10 12s-4 12-10 12H10z" fill="#D9A83F" stroke="#6B4615" stroke-width="1.8"/><ellipse cx="12" cy="21" rx="8.5" ry="12" fill="#F2CD6B" stroke="#6B4615" stroke-width="1.8"/><path d="M12 21c-1.5-3 3-4 3 0s-6 5-6-1 7-9 8 0-6 9-8 6" fill="none" stroke="#B5832B" stroke-width="1.4" stroke-linecap="round"/><path d="M24 9.500c4 3 5 6 5 11.500s-1 9-5 12M29 11c3 3 4 6 4 10s-1 7-4 10" fill="none" stroke="#B5832B" stroke-width="1.3"/></svg>';
  const KAROTTE = '<svg class="pr-karotte" viewBox="0 0 40 40" aria-hidden="true"><path d="M23 13c-1-6 1-9 4-11 0 3 0 5-1 7 3-3 6-4 10-3-2 4-5 6-10 8z" fill="#4FA546" stroke="#2C5E26" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 14c3 4 1 8-3 11L8 37c-3 2-5 0-4-3l9-17c3-6 10-7 14-3z" fill="#FF8A2B" stroke="#8A3C08" stroke-width="1.8" stroke-linejoin="round"/><path d="M17 17l4 3M12 24l4 3M20 26l-3-2" stroke="#C85A10" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const ENTE = '<svg class="pr-ente" viewBox="0 0 40 30" aria-hidden="true"><ellipse cx="20" cy="26" rx="17" ry="2.5" fill="#fff" opacity=".45"/><path d="M6 14c3 3 8 3 12 1 0-2-2-3-2-6a6 6 0 0 1 12 0c0 3 6 5 6 10 0 5-6 7-13 7S6 22 6 14z" fill="#FFD84A" stroke="#6B4615" stroke-width="1.6"/><path d="M27 9l7 1c0 3-4 4-7 2z" fill="#FF8A2B" stroke="#6B4615" stroke-width="1.2"/><circle cx="23.5" cy="8" r="1.3" fill="#3B2A20"/></svg>';
  const ruhig = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  let niveau = 0; // bleibt bei „Nochmal“ erhalten; ab der zweiten Stufe ohne Hilfspunkte
  CA.TYPES.pferderennen = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board');
    if (alt) alt.hidden = true;
    const fell = (CA.progress && (CA.progress().kaetzchen || {}).variante) || 'rot';
    const KOPF = { w: `dk dk-${fell}`, b: 'pr-kruemel' };
    const pferd = t => `<span class="pr-pferd ${t}"><img src="${IMG(t === 'w' ? 'N' : 'n')}" alt="${t === 'w' ? 'dein Pferd' : 'Krümels Pferd'}" draggable="false"><i class="pr-reiter ${KOPF[t]}"></i></span>`;
    // hz/hs: Zeile und Spalte hochkant; qz/qs: im Querformat (Rundkurs um 90 Grad gedreht)
    const platz = q => `--hz:${reihe(q) + 1};--hs:${spalte(q) + 1};--qz:${spalte(q) + 1};--qs:${R - reihe(q)}`;
    const bahn = document.createElement('div'); bahn.className = 'pr-bahn';
    bahn.innerHTML = '<div class="pr-brett" aria-label="Rennbahn rund um den Teich">'
      + BAHN.map(q => `<i class="pr-rand" style="${platz(q)}"></i>`).join('') + BAHN.map(q => `<i class="pr-rand innen" style="${platz(q)}"></i>`).join('')
      + BAHN.map(q => `<button type="button" class="pr-f ${(reihe(q) + spalte(q)) % 2 ? 'dunkel' : 'hell'}${START.includes(q) ? ' linie' : ''}" style="${platz(q)}${q in PFEILE ? `;--dreh:${PFEILE[q]}deg` : ''}" data-q="${q}" aria-label="Feld"></button>`).join('')
      + `<div class="pr-teich" role="status">${ENTE}<i class="pr-kopf w ${KOPF.w}"></i><i class="pr-kopf b ${KOPF.b}"></i></div><button type="button" class="pr-hilfe"></button></div>`;
    wrap.appendChild(bahn);
    const brett = bahn.querySelector('.pr-brett'), see = bahn.querySelector('.pr-teich'), hilfe = bahn.querySelector('.pr-hilfe'), zelle = {};
    brett.querySelectorAll('.pr-f').forEach(z => { zelle[z.dataset.q] = z; });
    let s, busy = false, gewaehlt = false, rennen = 0, punkte = true, mitPunkten = false, mitTipp = false, spur = null, tippZug = null, erster = true;
    function draw() {
      const ziele = new Map(), dran = s.turn === 'w' && !busy && !s.ziel;
      if (dran && gewaehlt && punkte) mitPunkten = true;
      if (dran && gewaehlt && punkte) zuege(s).forEach(m => ziele.set(m.nach, m.ziel ? 'goal' : 'dot'));
      for (const q of BAHN) {
        const z = zelle[q], t = s.w === q ? 'w' : s.b === q ? 'b' : '';
        z.innerHTML = s.ballen.includes(q) ? HEU : t ? pferd(t) : s.karotten.includes(q) ? KAROTTE : q in PFEILE ? '<i class="pr-pfeil"></i>' : '';
        z.dataset.p = t === 'w' ? 'N' : t ? 'n' : '';
        z.className = z.className.replace(/ (sel|m-\w+|spur-\w+|tipp|bereit|jubelt)\b/g, '');
        if (t === 'w' && dran) z.classList.add(gewaehlt ? 'sel' : 'bereit');
        if (t && s.ziel === t) z.classList.add('jubelt');
        if (ziele.has(q)) z.classList.add('m-' + ziele.get(q));
        if (spur && (q === spur.von || q === spur.nach)) z.classList.add('spur-' + spur.art);
        if (tippZug && q === tippZug.nach) z.classList.add('tipp');
      }
      see.dataset.dran = s.ziel || s.turn;
      hilfe.innerHTML = `<i></i>${punkte ? 'an' : 'aus'}`; hilfe.setAttribute('aria-label', punkte ? 'Hilfspunkte sind an' : 'Hilfspunkte sind aus'); hilfe.classList.toggle('aus', !punkte); hilfe.setAttribute('aria-pressed', String(punkte));
    }
    // Sprung im Bogen vom alten auf das neue Feld (nur Schmuck; ohne Web Animations steht das Pferd einfach da)
    function sprung(von, nach) {
      const el = zelle[nach].querySelector('.pr-pferd'); if (!el || !el.animate || ruhig()) return;
      const a = zelle[von].getBoundingClientRect(), b = zelle[nach].getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top, hoch = b.height * 0.75;
      zelle[nach].classList.add('fliegt');
      const an = el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x / 2}px, ${y / 2 - hoch}px) scale(1.3)`, offset: 0.5 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
      an.onfinish = an.oncancel = () => zelle[nach].classList.remove('fliegt');
    }
    function zeige(m, art) { s = ziehe(s, m); spur = { von: m.von, nach: m.nach, art }; draw(); sprung(m.von, m.nach); }
    function ende() {
      if (!s.ziel) return false;
      busy = true; rennen++; draw();
      if (s.ziel === 'w') {
        niveau = Math.min(2, niveau + 1);
        ctx.say('Gewonnen! Du bist zuerst im Ziel.', 'good');
        const text = 'Gewonnen! Dein Pferd war zuerst einmal um den Teich herum.' + (mitPunkten ? ' Schaffst du es auch ohne Hilfspunkte? Dafür gibt es drei Sterne!' : mitTipp ? ' Ohne Tipp gibt es drei Sterne!' : ' Und das ganz ohne Hilfe!');
        ctx.later(() => ctx.finish(mitPunkten || mitTipp ? 2 : 3, text), 1300);
      } else {
        const knapp = s.d[s.w] <= 2; niveau = Math.max(0, niveau - 1);
        ctx.say('Krümel ist zuerst im Ziel!', 'bad');
        ctx.later(() => ctx.finish(1, knapp ? 'Ganz knapp! Krümel war nur ein kleines Stück schneller. Revanche?' : 'Krümel war diesmal schneller. Revanche? Eine Karotte schenkt dir einen Extra-Sprung.'), 1300);
      }
      return true;
    }
    const duBist = text => { busy = false; gewaehlt = true; draw(); ctx.say(text || 'Du bist dran.'); }; // das eigene Pferd ist gleich ausgewählt
    function kruemel(vorher = '') {
      busy = true; draw();
      if (!krumelZug(s, niveau)) { s = aussetzen(s); ctx.later(() => duBist('Krümels Weg ist versperrt. Er wartet, du bist noch einmal dran!'), 430); return; }
      if (verschnauft(s, niveau)) { s = { ...aussetzen(s), pause: true }; ctx.later(() => duBist('Puh! Krümel verschnauft. Du darfst noch einmal!'), 600); return; }
      ctx.later(() => {
        const m = krumelZug(s, niveau); zeige(m, 'kruemel');
        if (ende()) return;
        if (s.nochmal) { ctx.say('Krümel hat eine Karotte und springt noch einmal!'); ctx.later(() => kruemel('karotte'), 300); return; }
        ctx.later(() => {
          if (!zuege(s).length) { s = aussetzen(s); ctx.say('Du kannst nicht springen und setzt aus.', 'bad'); kruemel(); return; }
          duBist(vorher ? 'Krümel hatte eine Karotte. Jetzt bist du dran.' : '');
        }, 430);
      }, 750);
    }
    function ziehen(nach) {
      const von = s.w, m = zuege(s).find(x => x.nach === nach);
      if (!m) {
        ctx.shake();
        ctx.say(!SPRUNG[von].includes(nach) ? 'Zwei Felder gerade, eines zur Seite!' : s.ballen.includes(nach) ? 'Über den Heuballen darfst du springen. Darauf landen darfst du nicht.'
          : nach === s.b ? 'Hier steht Krümels Pferd. Such dir ein freies Feld!' : 'Falsche Richtung! Lauf den Pfeilen nach.', 'bad');
        draw(); return; // ein ungültiger Zug kostet keinen Zug
      }
      busy = true; gewaehlt = false; tippZug = null; erster = false; zeige(m, 'du');
      if (ende()) return;
      if (s.nochmal) {
        if (!zuege(s).length) { s = aussetzen(s); kruemel(); return; }
        ctx.say('Mampf! Du darfst noch einmal springen!', 'good'); ctx.later(() => { busy = false; gewaehlt = true; draw(); }, 430); return;
      }
      ctx.say('Krümel ist dran.'); kruemel();
    }
    brett.addEventListener('click', e => {
      const z = e.target.closest('.pr-f'); if (!z || busy || s.turn !== 'w') return;
      const q = +z.dataset.q;
      if (q === s.w) { gewaehlt = !gewaehlt; tippZug = null; draw(); if (gewaehlt && erster) ctx.say(punkte ? 'Jetzt tippe auf ein Feld mit Punkt.' : 'Wohin? Zwei Felder gerade, eines zur Seite!'); return; }
      if (!gewaehlt) { ctx.say('Tippe zuerst dein helles Pferd an.'); return; }
      ziehen(q);
    });
    hilfe.addEventListener('click', () => { punkte = !punkte; draw(); ctx.say(punkte ? 'Die Hilfspunkte sind an.' : mitPunkten ? 'Die Hilfspunkte sind aus. Im nächsten Rennen ganz ohne sie gibt es drei Sterne!' : 'Die Hilfspunkte sind aus. Gewinnst du so, gibt es drei Sterne!'); });
    function neu() {
      ctx.bump(); punkte = niveau === 0; mitPunkten = false; mitTipp = false; s = start(); busy = false; gewaehlt = false; spur = null; tippZug = null; erster = true; draw();
      ctx.say(niveau ? 'Jetzt ohne Hilfspunkte! Tippe dein Pferd an.' : rennen ? 'Neues Rennen, neue Strecke! Tippe dein Pferd an.' : 'Einmal um den Teich! Tippe dein Pferd an.');
    }
    ctx.buttons({
      restart: neu,
      tip: () => {
        if (busy || s.turn !== 'w') return; const m = tipp(s); if (!m) return;
        tippZug = m; mitTipp = true; gewaehlt = true; draw();
        ctx.say(m.ziel ? 'Noch ein Sprung, dann bist du im Ziel!' : m.karotte ? 'Hol dir die Karotte, dann darfst du noch einmal springen!' : 'Das grüne Feld ist ein guter Sprung.');
      }
    });
    neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);
