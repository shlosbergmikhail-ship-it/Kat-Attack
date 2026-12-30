// Die Bauernrutsche (Idee: Lehrkraft 26.12., nach dem alten Eierfang-Prinzip): Der Baron schubst Bauern auf sechs Rutschen, drei links, drei rechts.
// Der König steht auf einem 3x3-Brett und fängt sie auf. Er geht immer nur einen Schritt und bleibt stehen, wo er ist: also vorausschauen, nicht nur schnell sein.
// Lehrkraft 26.12.: Unter dem Brett liegt ein Heubett mit genau acht Plätzen, denn ein König hat acht Bauern. Wer nicht gefangen wird, plumpst hinein und bleibt sitzen. Ist das Heu voll,
// fällt niemand mehr weich: Mira macht die Rutschen zu, das Spiel ist aus. Die erste langsame Runde ist zum Üben, danach wird das Heu wieder leer.
// Lehrkraft 30.12.: Die Rutschen enden auf halber Höhe ihres Feldes, und der König fängt mit einem Korb. Es wird Welle für Welle knapper, bleibt aber immer zu schaffen:
// Früher lief die Uhr ohne Grenze schneller, ab der 6. Welle reichte die Zeit nicht mehr. Jetzt hat jeder Schritt eine feste Mindestzeit, und nach acht Wellen (64 Bauern) hat der Baron keine mehr.
(function (root) {
  'use strict';
  // Felder 0 bis 8 (Zeile * 3 + Spalte, oben links beginnend); Rutschen 0 bis 2 links, 3 bis 5 rechts, jeweils von oben nach unten
  const MITTE = 4, feld = r => (r % 3) * 3 + (r < 3 ? 0 : 2), schritte = (a, b) => Math.max(Math.abs(a % 3 - b % 3), Math.abs((a / 3 | 0) - (b / 3 | 0)));
  const GNADE = 500; // so lange (ms) wackelt der Bauer noch an der Kante
  const LEBEN = 8, WELLEN = 8, JE = 8, stufeVon = welle => (welle < 3 ? welle : welle % 2 ? 1 : 2); // Welle 0 = Üben, dann einzeln und zu zweit im Wechsel
  // Zeiten einer Welle in echten Millisekunden: dauer = Rutschzeit, abstand = Pause zwischen zwei Ankünften, schritt = Zeit je Schritt des Königs, puffer = Zeit zum Schauen
  function zeiten(welle) {
    if (!welle) return { n: 5, dauer: 3800, abstand: 2700, schritt: 720, puffer: 300, zeigen: true };
    const k = (Math.min(welle, WELLEN) - 1) / (WELLEN - 1), mix = (a, b) => Math.round(a + (b - a) * k), paare = stufeVon(welle) === 2;
    return { n: JE, paare, dauer: mix(3100, 2100) + (paare ? 200 : 0), abstand: paare ? mix(2500, 1600) : mix(1950, 1250), schritt: mix(720, 560), puffer: mix(300, 100) };
  }
  // Wann welcher Bauer unten ankommt. Zwischen zwei Ankünften ist immer genug Zeit für die nötigen Schritte.
  function plan(welle, rnd = Math.random, von = MITTE) {
    const Z = zeiten(welle), L = []; let t = Z.dauer, ort = von, alt = -1;
    for (let i = 0; i < Z.n; i++) {
      let r; do r = Math.floor(rnd() * 6); while (r === alt || (Z.paare && i % 2 && schritte(feld(r), ort) < 1));
      if (i) t += Math.max(Z.paare && i % 2 ? 0 : Z.abstand, schritte(ort, feld(r)) * Z.schritt + Z.puffer);
      L.push({ r, an: t, ab: t - Z.dauer }); ort = feld(r); alt = r;
    }
    return L;
  }
  const sterne = gefangen => (gefangen >= 40 ? 3 : gefangen >= 20 ? 2 : 1);
  const API = { feld, schritte, plan, zeiten, sterne, GNADE, LEBEN, WELLEN, JE, stufeVon, MITTE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Bauernrutsche = API;
  const CA = root.CatAttack; if (!CA) return;

  let ac = null;
  const audio = () => { if (root.K1Klang?.an() === false) return null; try { ac = root.TON.kontext(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  function ton(freq, dauer, laut = 0.06, wann = 0, bis = freq) {
    const a = audio(); if (!a) return; const t = a.currentTime + wann, o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dauer + 0.02);
  }
  const plopp = () => { ton(520, 0.09, 0.08); ton(780, 0.14, 0.08, 0.07); }, plumps = () => ton(260, 0.22, 0.07, 0, 110), tick = i => ton(300 - i * 25, 0.035, 0.022), jubel = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.2, 0.08, i * 0.09));

  // Der Weg über die Rutsche, von oben außen nach unten innen (Anteile des Bildes, rechte Seite)
  const BAHN = [[0.86, 0.13], [0.68, 0.34], [0.5, 0.58], [0.34, 0.77], [0.2, 0.86], [0.07, 0.9]];
  const bahn = p => { const x = Math.min(0.9999, Math.max(0, p)) * (BAHN.length - 1), i = x | 0, t = x - i; return [0, 1].map(k => BAHN[i][k] + (BAHN[i + 1][k] - BAHN[i][k]) * t); };

  // Das Heubett: acht Plätze unter dem Brett (Feldbreiten von links), Höhe des Heus
  const NEST = [0.75, 1.35, 1.95, 2.55, 3.15, 3.75, 4.35, 4.95], HEU = 4.5, SCHWERE = 13;
  const HOCH = [0.54, 0.43, 0.43], REIN = 0.08; // so viel höher und weiter innen sitzen die Rutschen (wie in spiele.css)
  // Lehrkraft 30.12.: oben hebt der König den Korb hoch, in der Mitte hält er ihn auf Bauchhöhe, unten senkt er ihn (Oberkante in Anteilen des Feldes).
  // Der Korb ist immer neben ihm, nie davor, damit man den König ganz sieht; in der mittleren Spalte auf der Seite, in die er zuletzt gegangen ist.
  const KORB_Y = [0.2, 0.41, 0.65], korbY = q => KORB_Y[q / 3 | 0];
  function arm(q, links) { // von der Schulter zum Korbrand, im Hunderter-Raster des Feldes
    const y = Math.round(korbY(q) * 100) + 17, x = v => (links ? v : 100 - v);
    return `M${x(53)} 63 Q${x(45)} ${(63 + y) / 2 + 8} ${x(37)} ${y}`;
  }
  // Der Korb: hinten der Rand, dann die Bauern, davor das Geflecht
  const KORB_HINTEN = '<svg viewBox="0 0 100 74" aria-hidden="true"><ellipse cx="50" cy="17" rx="45" ry="13" fill="#7A4A1E" stroke="#4A2A14" stroke-width="5"/></svg>';
  const KORB_VORN = '<svg viewBox="0 0 100 74" aria-hidden="true"><path d="M5 18 Q50 42 95 18 L84 62 Q50 76 16 62 Z" fill="#D99A4A" stroke="#4A2A14" stroke-width="5" stroke-linejoin="round"/><g fill="none" stroke="#9A6227" stroke-width="3.5" stroke-linecap="round"><path d="M13 38 Q50 58 87 38"/><path d="M17 51 Q50 69 83 51"/><path d="M27 32 L32 64M42 36 L44 68M58 36 L56 68M73 32 L68 64"/></g><path d="M5 18 Q50 42 95 18" fill="none" stroke="#4A2A14" stroke-width="12" stroke-linecap="round"/><path d="M5 18 Q50 42 95 18" fill="none" stroke="#F0BD72" stroke-width="5.5" stroke-linecap="round"/></svg>';

  CA.TYPES.rutsche = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board'); if (alt) alt.hidden = true;
    const fig = p => `background-image:url('${root.PIECE_IMG[p]}')`, e = document.createElement('div'); e.className = 'br-buehne';
    e.innerHTML = `<img class="br-baron" src="bilder/baron-lugt.webp?v=1" alt="" draggable="false">`
      + [0, 1, 2, 3, 4, 5].map(r => `<img class="br-rutsche ${r < 3 ? 'links' : 'rechts'}" data-r="${r}" style="--r:${r % 3}" src="bilder/rutsche.webp?v=1" alt="" draggable="false">`).join('')
      + `<div class="br-brett" aria-label="Brett mit dem König">${Array.from({ length: 9 }, (_, q) => `<button type="button" class="br-f ${q % 2 ? 'dunkel' : 'hell'}" data-q="${q}" aria-label="Feld ${q + 1}"></button>`).join('')}<span class="br-koenig links" aria-hidden="true"><i class="br-kfig" style="${fig('K')}"></i><svg class="br-arme" viewBox="0 0 100 100"><path/><path/></svg><span class="br-korb">${KORB_HINTEN}<span class="br-drin">${[0, 1, 2].map(() => `<b style="${fig('P')}"></b>`).join('')}</span>${KORB_VORN}</span></span></div>`
      + '<div class="br-heu" aria-hidden="true"><img src="bilder/rutsche-heu.webp?v=2" alt=""><img src="bilder/rutsche-heu.webp?v=2" alt=""><img src="bilder/rutsche-heu.webp?v=2" alt=""></div>'
      + NEST.map(x => `<span class="br-nest" style="--x:${x}" aria-hidden="true"></span>`).join('') + '<div class="br-bauern" aria-hidden="true"></div>';
    wrap.appendChild(e);
    const koenigEl = e.querySelector('.br-koenig'), drin = [...koenigEl.querySelectorAll('.br-drin b')], felder = [...e.querySelectorAll('.br-f')], ebene = e.querySelector('.br-bauern'), baron = e.querySelector('.br-baron'), ruhig = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) { return true; } };
    let koenig = MITTE, welle = 0, stufe = 0, gefangen = 0, verfehlt = 0, L = [], uhr = 0, laeuft = false, nr = 0, letzte = 0, hinweisAb = 0, korbLinks = true;
    const zaehle = () => { ctx.counter(`${gefangen} gerettet`); };
    let sitzt = []; // welcher Bauer sitzt auf welchem Platz
    function zeichne() {
      koenigEl.style.setProperty('--x', koenig % 3); koenigEl.style.setProperty('--y', koenig / 3 | 0);
      if (koenig % 3 !== 1) korbLinks = koenig % 3 === 0; // am Rand zeigt der Korb immer zur Rutsche
      koenigEl.classList.toggle('links', korbLinks); koenigEl.classList.toggle('rechts', !korbLinks); koenigEl.dataset.hoehe = koenig / 3 | 0; koenigEl.style.setProperty('--k', korbY(koenig));
      koenigEl.querySelectorAll('.br-arme path').forEach(a => { const d = arm(koenig, korbLinks); if (a.getAttribute('d') !== d) a.setAttribute('d', d); });
      const hilfe = zeiten(welle).zeigen && laeuft ? L.find(b => !b.weg && uhr >= b.ab) : null;
      felder.forEach((f, q) => { f.classList.toggle('geht', schritte(koenig, q) === 1); f.classList.toggle('ziel', !!hilfe && feld(hilfe.r) === q && q !== koenig); });
    }
    const nochmal = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
    let imKorb = 0; const korb = n => { imKorb = n; drin.forEach((d, i) => d.classList.toggle('da', i < n)); };
    function gehe(q) {
      const n = schritte(koenig, q); if (!n) return;
      if (n > 1) { // zu weit: zeigen, wie weit er kommt
        koenigEl.classList.remove('nein'); void koenigEl.offsetWidth; koenigEl.classList.add('nein'); e.classList.add('zeigt'); clearTimeout(gehe.t); gehe.t = setTimeout(() => e.classList.remove('zeigt'), 900);
        if (performance.now() > hinweisAb) { hinweisAb = performance.now() + 5000; ctx.say('Der König geht immer nur einen Schritt.', 'bad'); } return;
      }
      if (q % 3 !== koenig % 3) korbLinks = q % 3 < koenig % 3; koenig = q; ton(340, 0.05, 0.05); zeichne(); nochmal(koenigEl, 'laeuft');
      if (laeuft) L.forEach(b => { if (b.wartet && !b.weg && feld(b.r) === koenig) fange(b); });
    }
    e.addEventListener('pointerdown', x => {
      const f = x.target.closest('.br-f, .br-rutsche'); if (!f) return; x.preventDefault(); audio();
      gehe(f.dataset.q != null ? +f.dataset.q : feld(+f.dataset.r)); // auf die Rutsche getippt: gemeint ist das Feld davor
    });
    e.addEventListener('click', x => { if (x.detail === 0) { const f = x.target.closest('.br-f'); if (f) gehe(+f.dataset.q); } }); // Tastatur (Enter)
    const taste = x => {
      if (!e.isConnected) return document.removeEventListener('keydown', taste); if (document.querySelector('.overlay')) return;
      const m = /^Numpad([1-9])$/.exec(x.code), P = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[x.key], d = m ? [(m[1] - 1) % 3 - 1, 1 - ((m[1] - 1) / 3 | 0)] : P; if (!d) return;
      x.preventDefault(); const s = koenig % 3 + d[0], z = (koenig / 3 | 0) + d[1]; if (s >= 0 && s < 3 && z >= 0 && z < 3) gehe(z * 3 + s);
    };
    document.addEventListener('keydown', taste);
    // Ort eines Bauern in Feldbreiten, gemessen von der linken oberen Ecke der Bühne
    const R = () => 1.35; // wie --rb in spiele.css
    function setz(b, x, y, dreh, gr = 1) { if (b.el) b.el.style.transform = `translate(calc(var(--z) * ${x.toFixed(3)} - 50%), calc(var(--z) * ${y.toFixed(3)} - 100%)) rotate(${dreh.toFixed(1)}deg) scale(${gr})`; }
    function ort(b, p) { const [x, y] = bahn(p), rb = R(), links = b.r < 3; return [links ? rb * (1 - x) + REIN : rb + 3 + rb * x - REIN, 0.72 + b.r % 3 + 0.12 - HOCH[b.r % 3] + y * 0.9]; }
    function fange(b) {
      b.weg = true; gefangen++; plopp(); zaehle(); if (gefangen === 1) ctx.say('Gefangen!', 'good');
      nochmal(koenigEl, 'freut'); const n = imKorb + 1, el = b.el; ctx.later(() => korb(n), ruhig() ? 0 : 220); imKorb = n; if (!el) return;
      const q = feld(b.r), links = b.r < 3; el.style.transition = ruhig() ? 'none' : 'transform .24s ease-in, opacity .1s linear .2s'; // in den Korb hinein
      setz(b, R() + q % 3 + (links ? 0.16 : 0.84), 0.72 + (q / 3 | 0) + korbY(q) + 0.2, 0, 0.42); el.style.opacity = 0; setTimeout(() => el.remove(), 380);
    }
    // Nicht gefangen: Der Bauer kippt über die Kante, fällt mit echter Schwerkraft, federt im Heu und rappelt sich auf einen freien Platz.
    function faellt(b) {
      b.weg = true; if (welle) verfehlt++; const el = b.el, links = b.r < 3, [x0, y0] = ort(b, 1);
      const x1 = x0 + (links ? 0.3 : -0.3), frei = NEST.map((x, i) => i).filter(i => !sitzt[i]).sort((p, q) => Math.abs(NEST[p] - x1) - Math.abs(NEST[q] - x1))[0]; if (frei == null) { if (el) el.remove(); return; }
      sitzt[frei] = b; const T = Math.sqrt(2 * (HEU - y0) / SCHWERE), xn = NEST[frei], d = links ? 1 : -1, W0 = 30 * d, W1 = (30 + 28 * T) * d, H = 0.42;
      const satz = () => { if (verfehlt === LEBEN - 1) ctx.say('Aufgepasst! Im Heu ist nur noch ein Platz frei.'); else if (verfehlt < 2) ctx.say('Plumps, ins Heu! Das war weich.'); };
      if (!el) return; if (ruhig()) { setz(b, xn, HEU, 0); el.classList.add('sitzt'); satz(); return; }
      let t0 = 0, unten = false; const lauf = t => {
        if (!el.isConnected || b.raus) return; t0 = t0 || t; const s = (t - t0) / 1000;
        if (s < T) setz(b, x0 + (x1 - x0) * s / T, y0 + SCHWERE * s * s / 2, W0 + (W1 - W0) * s / T);
        else {
          if (!unten) { unten = true; plumps(); halme(x1); satz(); }
          const u = s - T, quer = Math.sign(xn - x1) || 1;
          if (u < 0.16) { const k = Math.sin(u / 0.16 * Math.PI); el.style.transform = `translate(calc(var(--z) * ${x1.toFixed(3)} - 50%), calc(var(--z) * ${(HEU + 0.1 * k).toFixed(3)} - 100%)) rotate(${W1.toFixed(1)}deg) scale(${(1 + 0.14 * k).toFixed(3)}, ${(1 - 0.2 * k).toFixed(3)})`; }
          else if (u < 0.6) { const v = (u - 0.16) / 0.44; setz(b, x1 + (xn - x1) * v, HEU - H * 4 * v * (1 - v), W1 * (1 - v) + 10 * quer * v); }
          else if (u < 0.95) { const v = (u - 0.6) / 0.35; el.classList.add('sitzt'); setz(b, xn, HEU, 10 * quer * Math.cos(v * 9) * (1 - v)); }
          else { setz(b, xn, HEU, 0); return; }
        }
        root.requestAnimationFrame(lauf);
      }; root.requestAnimationFrame(lauf);
    }
    function halme(x) { // ein paar Strohhalme stieben auf
      for (let i = 0; i < 7; i++) {
        const h = document.createElement('b'); h.className = 'br-halm'; ebene.appendChild(h); if (!h.animate) { h.remove(); continue; }
        const p = (dx, dy, w) => `translate(calc(var(--z) * ${(x + dx).toFixed(2)}), calc(var(--z) * ${(HEU - 0.15 + dy).toFixed(2)})) rotate(${w}deg)`, dx = (i - 3) * 0.13, w = i * 50;
        h.animate([{ transform: p(0, 0, w), opacity: 1 }, { transform: p(dx, -0.35 - (i % 3) * 0.1, w + 90), opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: p(dx * 1.6, 0.05, w + 200), opacity: 0 }], { duration: 560, easing: 'ease-out' }).onfinish = () => h.remove();
      }
    }
    function heuLeer() { sitzt.forEach(b => { if (!b || !b.el) return; b.raus = true; b.el.style.transition = 'transform .4s ease-in, opacity .4s'; setz(b, NEST[sitzt.indexOf(b)], HEU + 0.5, 0, 0.8); b.el.style.opacity = 0; setTimeout(() => b.el.remove(), 450); }); sitzt = []; }
    function bild(jetzt) {
      if (!ctx.alive() || !e.isConnected) return; const meins = nr; if (!laeuft) return;
      const dt = document.hidden ? 0 : Math.min(60, jetzt - letzte); letzte = jetzt; uhr += dt;
      const D = zeiten(welle).dauer;
      for (const b of L) {
        if (b.weg || uhr < b.ab) continue;
        if (!b.el) { b.el = document.createElement('i'); b.el.className = 'br-bauer'; b.el.style.cssText = fig('P'); ebene.appendChild(b.el); baron.classList.toggle('rechts', b.r > 2); baron.classList.remove('schubst'); void baron.offsetWidth; baron.classList.add('schubst'); b.tick = 0; }
        const p = (uhr - b.ab) / D, [x, y] = ort(b, Math.pow(Math.min(1, p), 1.25)), links = b.r < 3, w = Math.floor(p * 5);
        if (w > b.tick && p < 1) { b.tick = w; tick(w); }
        if (p < 1) setz(b, x, y, (links ? 1 : -1) * (14 - 12 * p) + Math.sin(uhr / 90) * 3);
        else { b.wartet = true; setz(b, x, y, (links ? 1 : -1) * (2 + 28 * Math.min(1, (uhr - b.an) / GNADE))); if (feld(b.r) === koenig) fange(b); else if (uhr > b.an + GNADE) faellt(b); }
      }
      if (verfehlt >= LEBEN) { laeuft = false; ende(); return; }
      zeichne();
      if (L.every(b => b.weg)) { laeuft = false; zeichne(); ctx.later(naechste, 1100); return; }
      root.requestAnimationFrame(t => { if (meins === nr) bild(t); });
    }
    const SAETZE = ['Schau, wohin der Bauer rutscht! Stell den König davor.', 'Jetzt zählt es! Im Heu ist nur Platz für acht.', 'Zwei auf einmal! Wer ist zuerst unten?'];
    function beginnen() { korb(0); L = plan(welle, Math.random, koenig); uhr = 0; laeuft = true; letzte = performance.now(); ctx.say(welle < 3 ? SAETZE[welle] : 'Jetzt wird es schneller!'); root.requestAnimationFrame(t => { letzte = t; bild(t); }); }
    function naechste() { if (welle >= WELLEN) return ende(true); welle++; stufe = stufeVon(welle); if (welle === 1) heuLeer(); zaehle(); ctx.say(welle < 3 ? SAETZE[welle] : 'Jetzt wird es schneller!'); ctx.later(beginnen, welle < 3 ? 900 : 300); }
    function ende(alle) {
      L.forEach(b => { if (!b.weg && b.el) { b.el.style.transition = 'opacity .4s'; b.el.style.opacity = 0; } }); zeichne();
      const alt = CA.rekord(st.id + '-bauern', gefangen), neuer = gefangen > alt;
      if (alle) { jubel(); nochmal(koenigEl, 'freut'); }
      ctx.later(() => { e.classList.add('zu'); ctx.say(alle ? 'Geschafft! Der Baron hat keine Bauern mehr.' : 'Das Heu ist voll! Jetzt machen wir die Rutschen zu.', 'good'); }, alle ? 300 : 1500); // erst landet der Letzte
      ctx.later(() => ctx.finish(sterne(gefangen), `Du hast ${gefangen} Bauern aufgefangen! ` + (alt && neuer ? `Neuer Rekord! Vorher waren es ${alt}.` : alt ? `Dein Rekord: ${alt}.` : 'Das ist dein erster Rekord.')), 3900);
    }
    function neu() { ctx.bump(); nr++; laeuft = false; ebene.innerHTML = ''; sitzt = []; e.classList.remove('zu'); koenig = MITTE; welle = stufe = gefangen = verfehlt = 0; korb(0); L = []; zeichne(); zaehle(); ctx.say(st.intro); ctx.later(beginnen, 2600); }
    e.pruef = () => ({ koenig, welle, stufe, gefangen, imKorb, verfehlt, uhr, laeuft, L }); e.gehe = gehe; // für Tests
    ctx.buttons({ restart: neu }); neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);
