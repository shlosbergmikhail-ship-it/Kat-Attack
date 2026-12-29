// Die Bauernrutsche (Idee: Lehrkraft 26.12., nach dem alten Eierfang-Prinzip): Der Baron schubst Bauern auf sechs Rutschen, drei links, drei rechts.
// Der König steht auf einem 3x3-Brett und fängt sie auf. Er geht immer nur einen Schritt und bleibt stehen, wo er ist: also vorausschauen, nicht nur schnell sein.
// Lehrkraft 26.12.: Unter dem Brett liegt ein Heubett mit genau acht Plätzen, denn ein König hat acht Bauern. Wer nicht gefangen wird, plumpst hinein und bleibt sitzen. Ist das Heu voll,
// fällt niemand mehr weich: Mira macht die Rutschen zu, das Spiel ist aus. Die erste langsame Runde ist zum Üben, danach wird das Heu wieder leer.
// Danach wird es Welle für Welle schneller; so gibt es immer ein Ende und einen Rekord zum Überbieten.
(function (root) {
  'use strict';
  // Felder 0 bis 8 (Zeile * 3 + Spalte, oben links beginnend); Rutschen 0 bis 2 links, 3 bis 5 rechts, jeweils von oben nach unten
  const MITTE = 4, feld = r => (r % 3) * 3 + (r < 3 ? 0 : 2), schritte = (a, b) => Math.max(Math.abs(a % 3 - b % 3), Math.abs((a / 3 | 0) - (b / 3 | 0)));
  const SCHRITT = 650, GNADE = 420; // so viel Zeit bekommt ein Kind je Schritt; so lange wackelt der Bauer noch an der Kante
  const STUFEN = [{ n: 5, dauer: 3800, abstand: 2700, zeigen: true }, { n: 8, dauer: 3100, abstand: 1750 }, { n: 8, dauer: 3300, abstand: 2300, paare: true }];
  const LEBEN = 8, tempoVon = welle => 1 + 0.15 * Math.max(0, welle - 1), stufeVon = welle => (welle < 3 ? welle : welle % 2 ? 1 : 2); // Welle 0 = Üben, dann einzeln und zu zweit im Wechsel
  // Wann welcher Bauer unten ankommt. Zwischen zwei Ankünften ist immer genug Zeit für die nötigen Schritte.
  function plan(stufe, rnd = Math.random, von = MITTE) {
    const S = STUFEN[stufe], L = []; let t = S.dauer, ort = von, alt = -1;
    for (let i = 0; i < S.n; i++) {
      let r; do r = Math.floor(rnd() * 6); while (r === alt || (S.paare && i % 2 && schritte(feld(r), ort) < 1));
      const weg = schritte(ort, feld(r)); if (i) t += Math.max(S.paare && i % 2 ? 0 : S.abstand, weg * SCHRITT);
      L.push({ r, an: t, ab: t - S.dauer }); ort = feld(r); alt = r;
    }
    return L;
  }
  const sterne = gefangen => (gefangen >= 40 ? 3 : gefangen >= 20 ? 2 : 1);
  const API = { feld, schritte, plan, sterne, STUFEN, SCHRITT, GNADE, LEBEN, tempoVon, stufeVon, MITTE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Bauernrutsche = API;
  const CA = root.CatAttack; if (!CA) return;

  let ac = null;
  const audio = () => { if (root.K1Klang?.an() === false) return null; try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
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

  CA.TYPES.rutsche = (ctx, st) => {
    const wrap = document.querySelector('#app .board-wrap'), alt = wrap.querySelector('#board'); if (alt) alt.hidden = true;
    const fig = p => `background-image:url('${root.PIECE_IMG[p]}')`, e = document.createElement('div'); e.className = 'br-buehne';
    e.innerHTML = `<img class="br-baron" src="bilder/baron-lugt.webp?v=1" alt="" draggable="false">`
      + [0, 1, 2, 3, 4, 5].map(r => `<img class="br-rutsche ${r < 3 ? 'links' : 'rechts'}" data-r="${r}" style="--r:${r % 3}" src="bilder/rutsche.webp?v=1" alt="" draggable="false">`).join('')
      + `<div class="br-brett" aria-label="Brett mit dem König">${Array.from({ length: 9 }, (_, q) => `<button type="button" class="br-f ${q % 2 ? 'dunkel' : 'hell'}" data-q="${q}" aria-label="Feld ${q + 1}"></button>`).join('')}<span class="br-koenig" style="${fig('K')}" aria-hidden="true"></span></div>`
      + '<div class="br-heu" aria-hidden="true"><img src="bilder/rutsche-heu.webp?v=2" alt=""><img src="bilder/rutsche-heu.webp?v=2" alt=""><img src="bilder/rutsche-heu.webp?v=2" alt=""></div>'
      + NEST.map(x => `<span class="br-nest" style="--x:${x}" aria-hidden="true"></span>`).join('') + '<div class="br-bauern" aria-hidden="true"></div>';
    wrap.appendChild(e);
    const koenigEl = e.querySelector('.br-koenig'), felder = [...e.querySelectorAll('.br-f')], ebene = e.querySelector('.br-bauern'), baron = e.querySelector('.br-baron'), ruhig = () => { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) { return true; } };
    let koenig = MITTE, welle = 0, stufe = 0, gefangen = 0, verfehlt = 0, L = [], uhr = 0, tempo = 1, laeuft = false, nr = 0, letzte = 0, hinweisAb = 0;
    const zaehle = () => { ctx.counter(`${gefangen} gerettet`); };
    let sitzt = []; // welcher Bauer sitzt auf welchem Platz
    function zeichne() {
      koenigEl.style.setProperty('--x', koenig % 3); koenigEl.style.setProperty('--y', koenig / 3 | 0);
      const hilfe = STUFEN[stufe].zeigen && laeuft ? L.find(b => !b.weg && uhr >= b.ab) : null;
      felder.forEach((f, q) => { f.classList.toggle('geht', schritte(koenig, q) === 1); f.classList.toggle('ziel', !!hilfe && feld(hilfe.r) === q && q !== koenig); });
    }
    function gehe(q) {
      const n = schritte(koenig, q); if (!n) return;
      if (n > 1) { // zu weit: zeigen, wie weit er kommt
        koenigEl.classList.remove('nein'); void koenigEl.offsetWidth; koenigEl.classList.add('nein'); e.classList.add('zeigt'); clearTimeout(gehe.t); gehe.t = setTimeout(() => e.classList.remove('zeigt'), 900);
        if (performance.now() > hinweisAb) { hinweisAb = performance.now() + 5000; ctx.say('Der König geht immer nur einen Schritt.', 'bad'); } return;
      }
      koenig = q; ton(340, 0.05, 0.05); zeichne();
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
    function ort(b, p) { const [x, y] = bahn(p), rb = R(), links = b.r < 3; return [links ? rb * (1 - x) : rb + 3 + rb * x, 0.72 + b.r % 3 + 0.12 + y * 0.9]; }
    function fange(b) {
      b.weg = true; gefangen++; plopp(); zaehle(); if (gefangen === 1) ctx.say('Gefangen!', 'good');
      koenigEl.classList.remove('freut'); void koenigEl.offsetWidth; koenigEl.classList.add('freut');
      const el = b.el; if (!el) return; const q = feld(b.r), rb = R(); el.style.transition = ruhig() ? 'none' : 'transform .3s ease-out, opacity .3s ease-in .12s'; setz(b, rb + q % 3 + 0.5, 0.72 + (q / 3 | 0) + 0.45, 0, 0.55); el.style.opacity = 0; setTimeout(() => el.remove(), 480);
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
      const dt = document.hidden ? 0 : Math.min(60, jetzt - letzte); letzte = jetzt; uhr += dt * tempo;
      const D = STUFEN[stufe].dauer;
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
    function beginnen() { L = plan(stufe, Math.random, koenig); uhr = 0; laeuft = true; letzte = performance.now(); ctx.say(welle < 3 ? SAETZE[welle] : 'Jetzt wird es schneller!'); root.requestAnimationFrame(t => { letzte = t; bild(t); }); }
    function naechste() { welle++; stufe = stufeVon(welle); tempo = tempoVon(welle); if (welle === 1) heuLeer(); zaehle(); ctx.say(welle < 3 ? SAETZE[welle] : 'Jetzt wird es schneller!'); ctx.later(beginnen, welle < 3 ? 900 : 300); }
    function ende() {
      L.forEach(b => { if (!b.weg && b.el) { b.el.style.transition = 'opacity .4s'; b.el.style.opacity = 0; } }); zeichne();
      const alt = CA.rekord(st.id + '-bauern', gefangen), neuer = gefangen > alt;
      ctx.later(() => { e.classList.add('zu'); ctx.say('Das Heu ist voll! Jetzt machen wir die Rutschen zu.', 'good'); }, 1500); // erst landet der Letzte
      ctx.later(() => ctx.finish(sterne(gefangen), `Du hast ${gefangen} Bauern aufgefangen! ` + (alt && neuer ? `Neuer Rekord! Vorher waren es ${alt}.` : alt ? `Dein Rekord: ${alt}.` : 'Das ist dein erster Rekord.')), 3900);
    }
    function neu() { ctx.bump(); nr++; laeuft = false; ebene.innerHTML = ''; sitzt = []; e.classList.remove('zu'); koenig = MITTE; welle = stufe = gefangen = verfehlt = 0; tempo = 1; L = []; zeichne(); zaehle(); ctx.say(st.intro); ctx.later(beginnen, 2600); }
    e.pruef = () => ({ koenig, welle, stufe, tempo, gefangen, verfehlt, uhr, laeuft, L }); e.gehe = gehe; // für Tests
    ctx.buttons({ restart: neu }); neu();
  };
})(typeof window !== 'undefined' ? window : globalThis);
