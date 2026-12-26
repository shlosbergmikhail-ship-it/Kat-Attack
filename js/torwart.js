// Tatze im Tor • Katzenarena (Idee mit Johannes, 26.12.). Schwarze Bauern dribbeln aufs Tor zu, der Turm hält.
// Es geht der Reihe nach, ohne Uhr: Nach jedem Zug laufen alle Bauern ein Feld nach unten. Steht deine Figur direkt vor einem Bauern, kommt er nicht weiter.
// Der Torwart bleibt im Strafraum (unterste drei Reihen, Johannes 26.12.): Sonst wartet man oben und schlägt jeden Bauern, sobald er kommt.
// Bauern schlagen schräg: Wer sich auf so ein Feld stellt, wird umgerannt, und der Ball geht ins Tor. Nach drei Bällen im Netz ist Schluss.
// Nach zehn gehaltenen Bällen wechselt Tatze die Dame ein. Es kommen immer mehr Bauern, darum hat jedes Spiel ein Ende und einen Rekord.
(function (root) {
  'use strict';
  // Felder als [Spalte, Reihe], Spalte 0 bis 7 (a bis h), Reihe 1 (Torlinie) bis 8
  const LEBEN = 3, RAUM = 3, WECHSEL = 10, UEBEN = 4, GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]], SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const druck = n => Math.min(1.4, 0.4 + n * 0.024); // so viele neue Bauern kommen im Schnitt je Zug
  const auf = (B, c, r) => B.find(b => b.c === c && b.r === r);
  function ziele(S) {
    const Z = [];
    for (const [dc, dr] of S.art === 'Q' ? [...GERADE, ...SCHRAEG] : GERADE) for (let c = S.c + dc, r = S.r + dr; c >= 0 && c < 8 && r > 0 && r <= RAUM; c += dc, r += dr) { const b = auf(S.bauern, c, r); Z.push({ c, r, b }); if (b) break; }
    return Z;
  }
  const bedroht = (S, c, r) => S.bauern.some(b => !(b.c === c && b.r === r) && b.r === r + 1 && Math.abs(b.c - c) === 1);
  const neu = () => ({ art: 'R', c: 3, r: 1, bauern: [], gehalten: 0, tore: 0, vorrat: 1, nr: 0 });
  function kommt(S, rnd) { // neue Bauern auf Reihe 8, höchstens zwei auf einmal
    const L = []; S.vorrat += druck(S.gehalten) * (0.6 + 0.8 * rnd());
    for (let i = 0; i < 2 && S.vorrat >= 1; i++) {
      const frei = [0, 1, 2, 3, 4, 5, 6, 7].filter(c => !auf(S.bauern, c, 8) && !(S.c === c && S.r === 8)); if (!frei.length) break;
      const b = { id: ++S.nr, c: frei[Math.floor(rnd() * frei.length)], r: 8 }; S.bauern.push(b); L.push(b); S.vorrat--;
    }
    return L;
  }
  function ziehe(S, c, r) { const b = auf(S.bauern, c, r); if (b) { S.bauern.splice(S.bauern.indexOf(b), 1); S.gehalten++; } S.c = c; S.r = r; return b || null; }
  function lauf(S) { // alle Bauern laufen; Ergebnis: wer schlägt die Figur, wer trifft ins Tor
    const e = { umgerannt: null, tore: [] };
    const wer = S.bauern.find(b => b.r === S.r + 1 && Math.abs(b.c - S.c) === 1);
    for (const b of [...S.bauern].sort((a, z) => a.r - z.r)) {
      if (b === wer) { e.umgerannt = b; S.bauern.splice(S.bauern.indexOf(b), 1); S.tore++; continue; }
      if (b.r === 1) { S.bauern.splice(S.bauern.indexOf(b), 1); S.tore++; e.tore.push(b); continue; }
      if ((b.c === S.c && b.r - 1 === S.r) || auf(S.bauern, b.c, b.r - 1)) continue; // versperrt
      b.r--;
    }
    if (wer) { const p = [3, 4, 2, 5, 1, 6, 0, 7].find(c => !auf(S.bauern, c, 1) && !bedroht(S, c, 1)); S.c = p == null ? 3 : p; S.r = 1; const da = auf(S.bauern, S.c, 1); if (da) S.bauern.splice(S.bauern.indexOf(da), 1); }
    return e;
  }
  // Guter Zug für den Tipp: halten, was dem Tor am nächsten ist, und nie auf ein bedrohtes Feld
  function rat(S) {
    let best = null, wert = -1e9;
    for (const z of ziele(S)) {
      const T = { ...S, bauern: S.bauern.map(b => ({ ...b })) }; let w = 0; const weg = ziehe(T, z.c, z.r); if (weg) w += 30 + 3 * (8 - weg.r);
      const vor = T.tore; lauf(T); w -= (T.tore - vor) * 200;
      const nah = ziele(T).filter(y => y.b && !bedroht(T, y.c, y.r)); w += Math.min(3, nah.length) * 8 + Math.max(0, ...nah.map(y => 8 - y.b.r)) * 2;
      T.bauern.forEach(b => { if (b.r <= 2 && !nah.some(y => y.b === b)) w -= b.r === 1 ? 60 : 12; }); w -= T.r * 0.2;
      if (w > wert) { wert = w; best = z; }
    }
    return best;
  }
  const sterne = n => (n >= 25 ? 3 : n >= 10 ? 2 : 1);
  const API = { LEBEN, RAUM, WECHSEL, UEBEN, druck, ziele, bedroht, neu, kommt, ziehe, lauf, rat, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Torwart = API;
  const CA = root.CatAttack; if (!CA) return;

  const ball = '<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#26323b" stroke-width="3" stroke-linejoin="round"><circle cx="32" cy="32" r="29" fill="#fffdf6"/><path d="M32 20 44 29 39 42H25L20 29Z M5 23 14 23 16 12 11 13Z M26 4 32 10 39 4Z M50 12 50 23 59 24Z M9 49 20 49 22 59Z M43 59 44 49 55 49Z" fill="#26323b"/></svg>';
  let ac = null;
  function ton(freq, dauer, laut = 0.06, wann = 0, bis = freq) {
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + wann, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer + 0.02);
    } catch (e) { /* ohne Ton geht es auch */ }
  }
  CA.TYPES.torwart = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board'); if (alt) alt.hidden = true;
    const e = document.createElement('div'); e.className = 'ti-platz';
    let f = ''; for (let r = 8; r > 0; r--) for (let c = 0; c < 8; c++) f += `<button type="button" class="ti-f ${(c + r) % 2 ? 'dunkel' : 'hell'}" data-c="${c}" data-r="${r}" aria-label="${'abcdefgh'[c]}${r}"></button>`;
    e.innerHTML = `<div class="ti-brett">${f}</div><span class="ti-raum" aria-hidden="true"></span><div class="ti-tor" aria-hidden="true"><img class="ti-tatze" src="bilder/torwart-tatze.webp?v=1" alt="" draggable="false"><span class="ti-netz"></span></div><div class="ti-ebene" aria-hidden="true"></div>`;
    wrap.appendChild(e);
    const felder = [...e.querySelectorAll('.ti-f')], ebene = e.querySelector('.ti-ebene'), knopf = (c, r) => felder[(8 - r) * 8 + c], ruhig = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) { return true; } };
    const bild = p => `background-image:url('${root.PIECE_IMG[p]}')`, setz = (el, c, r) => { el.style.setProperty('--c', c); el.style.setProperty('--r', 8 - r); };
    let S, figur, els, sperre, gesagt;
    function zeichne() {
      setz(figur, S.c, S.r); figur.style.backgroundImage = `url('${root.PIECE_IMG[S.art]}')`;
      const Z = sperre ? [] : ziele(S);
      felder.forEach(x => { x.className = x.className.replace(/ (geht|schlag|gefahr|tipp)/g, ''); x.disabled = false; });
      Z.forEach(z => knopf(z.c, z.r).classList.add(z.b ? 'schlag' : 'geht', ...(S.gehalten < UEBEN && bedroht(S, z.c, z.r) ? ['gefahr'] : [])));
      S.bauern.forEach(b => els[b.id] && els[b.id].classList.toggle('eng', b.r <= 2));
      ctx.counter(`${S.gehalten} gehalten`);
    }
    function stelle(b) { const x = document.createElement('i'); x.className = 'ti-bauer kommt'; x.innerHTML = `<b style="${bild('p')}"></b>${ball}`; setz(x, b.c, b.r); ebene.appendChild(x); els[b.id] = x; }
    function insNetz(b) { // der Ball rollt ins Netz und bleibt dort liegen, der Bauer geht vom Platz
      const x = els[b.id], n = S.netz++; if (x) { x.classList.add('raus'); setTimeout(() => x.remove(), 500); } delete els[b.id];
      const k = document.createElement('span'); k.className = 'ti-ball'; k.innerHTML = ball; k.style.setProperty('--c', b.c); k.style.setProperty('--r', 8 - b.r); ebene.appendChild(k); void k.offsetWidth; k.style.setProperty('--c', [0.6, 6.4, 1.7][n] ?? 5.3); k.style.setProperty('--r', 8.05); ton(300, 0.3, 0.07, 0, 130);
    }
    const einmal = (id, t, k) => { if (gesagt[id]) return false; gesagt[id] = 1; ctx.say(t, k); return true; };
    async function tippe(c, r) {
      if (sperre) return; if (c === S.c && r === S.r) return;
      if (!ziele(S).some(z => z.c === c && z.r === r)) { figur.classList.remove('nein'); void figur.offsetWidth; figur.classList.add('nein'); ctx.say(r > RAUM ? 'So weit darf der Torwart nicht raus. Er bleibt im Strafraum.' : S.art === 'R' ? 'Der Turm zieht gerade.' : 'Die Dame zieht gerade oder schräg.', 'bad'); return; }
      sperre = true; const b = ziehe(S, c, r); zeichne(); const z = ruhig() ? 0 : 1; ton(340, 0.05, 0.05);
      if (!await ctx.wait(210 * z)) return;
      if (b) { const x = els[b.id]; delete els[b.id]; if (x) { x.classList.add('gehalten'); setTimeout(() => x.remove(), 420); } ton(520, 0.09, 0.08); ton(780, 0.14, 0.08, 0.07); if (!einmal('halt', 'Gehalten!', 'good') && S.gehalten % 5 === 0 && S.gehalten !== WECHSEL) ctx.say(`Schon ${S.gehalten} gehalten!`, 'good'); }
      if (S.gehalten >= WECHSEL && S.art === 'R') { S.art = 'Q'; figur.classList.add('wechsel'); setTimeout(() => figur.classList.remove('wechsel'), 700); [523, 659, 784].forEach((h, i) => ton(h, 0.16, 0.07, i * 0.09)); zeichne(); ctx.say('Auswechslung! Jetzt steht die Dame im Tor.', 'good'); if (!await ctx.wait(900 * z)) return; }
      const L = lauf(S); if (L.umgerannt) { const x = els[L.umgerannt.id]; if (x) setz(x, c, r); figur.classList.add('umgerannt'); if (!await ctx.wait(330 * z)) return; }
      S.bauern.forEach(q => els[q.id] && setz(els[q.id], q.c, q.r)); Object.keys(els).forEach(id => { if (!S.bauern.some(q => q.id === +id) && ![L.umgerannt, ...L.tore].some(q => q && q.id === +id)) { els[id].remove(); delete els[id]; } });
      if (L.umgerannt) { L.umgerannt.c = c; L.umgerannt.r = r; insNetz(L.umgerannt); figur.classList.remove('umgerannt'); } L.tore.forEach(insNetz);
      if (S.tore >= LEBEN) { zeichne(); return ende(); }
      if (L.umgerannt) ctx.say('Umgerannt! Bauern schlagen schräg nach vorn.', 'bad'); else if (L.tore.length) ctx.say(S.tore === LEBEN - 1 ? 'Tor! Noch ein Ball, dann ist Schluss.' : 'Tor! Halte zuerst den Bauern, der am nächsten ist.', 'bad');
      kommt(S, Math.random).forEach(stelle); if (!S.bauern.length) { S.vorrat = 1; kommt(S, Math.random).forEach(stelle); }
      if (!await ctx.wait(190 * z)) return; sperre = false; zeichne();
    }
    function ende() {
      const n = S.gehalten, alt = CA.rekord(st.id + '-gehalten', n); ctx.say('Das Netz ist voll! Abpfiff!');
      ctx.later(() => ctx.finish(sterne(n), `Du hast ${n} ${n === 1 ? 'Ball' : 'Bälle'} gehalten! ` + (alt && n > alt ? `Neuer Rekord! Vorher waren es ${alt}.` : alt ? `Dein Rekord: ${alt}.` : 'Das ist dein erster Rekord.')), 1500);
    }
    function start() {
      ctx.bump(); ebene.innerHTML = ''; figur = document.createElement('i'); figur.className = 'ti-figur'; ebene.appendChild(figur); els = {}; gesagt = {}; sperre = false; S = neu(); S.netz = 0;
      [[5, 4], [2, 7]].forEach(([c, r]) => { const b = { id: ++S.nr, c, r }; S.bauern.push(b); stelle(b); }); S.vorrat = 0; zeichne(); ctx.say(st.intro);
    }
    e.addEventListener('click', x => { const k = x.target.closest('.ti-f'); if (k) tippe(+k.dataset.c, +k.dataset.r); });
    e.pruef = () => S; e.tippe = tippe; e.frei = () => !sperre; // für Tests
    ctx.buttons({ restart: start, tip: () => { if (sperre) return; const z = rat(S); if (z) { zeichne(); knopf(z.c, z.r).classList.add('tipp'); } } });
    start();
  };
})(typeof window !== 'undefined' ? window : globalThis);
