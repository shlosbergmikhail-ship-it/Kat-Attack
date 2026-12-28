// ===== Welt des Schachcafés (Kapitel 6, Johannes 28.12.2026) =====
// Man sitzt an einem Tisch im Café und spielt auf einer Torte. Krümel (oder Mira) sitzt gegenüber: grübelt, freut sich, erschrickt und staunt beim Matt.
// Die Partie (js/schachcafe.js) sagt mit CAFE.miene(name, ms), was für ein Gesicht er macht. Alle Mienen liegen übereinander, darum ruckelt nichts.
// Geschlagene Figuren stehen auf der Untertasse (deine Beute) und auf dem Kuchenteller (seine). Nach der Partie gibt es für beide ein Stück vom Brett.
(function () {
  'use strict';
  const MIENEN = ['ruhig', 'denkt', 'freut', 'schreck', 'matt'], WERT = 'pnbrq';
  const ruhig = () => { try { return !document.body.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  let gast = null, uhr = 0, feld = null, wer = 'kr';
  function miene(name, ms) {
    if (!gast || !gast.isConnected) return;
    const n = MIENEN.includes(name) ? name : 'ruhig'; clearTimeout(uhr);
    gast.dataset.miene = n; gast.classList.remove('ruck'); void gast.offsetWidth; gast.classList.add('ruck');
    if (ms && n !== 'ruhig') uhr = setTimeout(() => miene('ruhig'), ms);
  }
  // Was fehlt gegenüber der Anfangsstellung? Verwandelte Bauern zählen nicht als geschlagen.
  function fehlt(start, jetzt, weiss) {
    const zahl = (b, p) => b.filter(x => x === p).length, P = t => (weiss ? t.toUpperCase() : t), L = []; let umw = 0;
    for (const t of 'qrbn') { const d = zahl(start, P(t)) - zahl(jetzt, P(t)); if (d < 0) umw -= d; for (let i = 0; i < d; i++) L.push(P(t)); }
    for (let i = zahl(start, P('p')) - zahl(jetzt, P('p')) - umw; i > 0; i--) L.push(P('p'));
    return L.sort((a, b) => WERT.indexOf(a.toLowerCase()) - WERT.indexOf(b.toLowerCase()));
  }
  function beute(start, jetzt) {
    if (!feld || !feld.isConnected) return;
    [['.cf-tasse', false], ['.cf-kuchen', true]].forEach(([wo, weiss]) => {
      const t = feld.querySelector(wo), L = fehlt(start, jetzt, weiss), alt = (t.dataset.beute || '').length; if (t.dataset.beute === L.join('')) return; t.dataset.beute = L.join('');
      t.querySelectorAll('.cf-beute').forEach(e => e.remove());
      L.forEach((p, i) => { const w = (90 - (i - (L.length - 1) / 2) * 22.5) * Math.PI / 180, e = document.createElement('img'); e.className = 'cf-beute' + (L.length > alt && i === L.length - 1 ? ' neu' : ''); e.alt = ''; e.src = window.PIECE_IMG[p]; e.style.left = 50 + 44 * Math.cos(w) + '%'; e.style.top = 50 + 44 * Math.sin(w) + '%'; e.style.zIndex = 10 + Math.round(20 * Math.sin(w) + 20); t.appendChild(e); });
    });
  }
  // Nach der Partie: Aus einer freien Ecke der Torte wird ein Stück herausgeschnitten und schwebt davon
  function stueck(b) {
    const brett = document.querySelector('.app[data-welt="cafe"] .board'); if (!brett) return;
    const Ecken = [[7, 'ur', 'h1'], [0, 'ul', 'a1'], [63, 'or', 'h8'], [56, 'ol', 'a8']], E = Ecken.find(([q]) => !b[q]) || Ecken.find(([q]) => b[q].toLowerCase() !== 'k');
    const [, art, name] = E, s = document.createElement('div'); s.className = 'cf-schnitt ' + art; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i></i>';
    brett.dataset.schnitt = art; brett.classList.add('angeschnitten'); brett.appendChild(s);
    const f = brett.querySelector(`.sq[data-sq="${name}"]`); if (f) { f.style.visibility = 'hidden'; const R = f.getBoundingClientRect(); brett.querySelectorAll('.piece').forEach(p => { const P = p.getBoundingClientRect(), x = P.left + P.width / 2, y = P.top + P.height / 2; if (x > R.left && x < R.right && y > R.top && y < R.bottom) p.style.visibility = 'hidden'; }); } // Sind alle Ecken besetzt, fährt die Figur auf dem Tortenstück mit
    if (ruhig()) return; const e = document.createElement('img'); e.className = 'cf-schwebt ' + art; e.src = 'bilder/cafe-stueck-ganz.webp?v=1'; e.alt = ''; brett.appendChild(e);
    e.animate([{ transform: 'scale(.55)', opacity: 0 }, { transform: 'translateY(-12%) scale(1.12)', opacity: 1, offset: .35 }, { transform: 'translateY(-22%) scale(1)', opacity: 1, offset: .8 }, { transform: 'translateY(-60%) scale(.8)', opacity: 0 }], { duration: 1700, easing: 'ease-out', fill: 'forwards' }).onfinish = () => e.remove();
  }
  window.CAFE = (app, st = {}) => {
    app.dataset.kulisse = 'cafe'; app.dataset.welt = 'cafe'; const mira = st.gegner === 'mira'; wer = mira ? 'mi' : 'kr'; app.dataset.gast = wer;
    const wrap = app.querySelector('.board-wrap'), tisch = document.createElement('div');
    tisch.className = 'cf-tisch'; tisch.setAttribute('aria-hidden', 'true');
    tisch.innerHTML = '<span class="cf-tasse"><img src="bilder/cafe-tasse.webp?v=1" alt=""><i class="cf-dampf"><i></i><i></i><i></i></i></span><span class="cf-kuchen"><img src="bilder/cafe-kuchen.webp?v=1" alt=""></span>'; app.prepend(tisch); feld = tisch;
    clearTimeout(uhr); gast = document.createElement('div'); gast.className = 'cf-gast'; gast.setAttribute('aria-hidden', 'true'); gast.dataset.miene = 'ruhig';
    gast.innerHTML = MIENEN.map(n => `<img class="cf-${n}" src="bilder/cafe-${wer}-${n}.webp?v=1" alt="" draggable="false">`).join(''); wrap.appendChild(gast); app.classList.add('cf-mit-gast');
    const tipp = app.querySelector('[data-a="tip"]'); if (tipp && !mira) tipp.classList.add('cf-pfote'); // „Drück auf meine Pfote“
    // Die Tischkante liegt genau dort, wo die Pfoten sind
    const brett = app.querySelector('#board'), kante = () => {
      if (!tisch.isConnected) return window.removeEventListener('resize', kante);
      const b = brett.getBoundingClientRect(); if (b.width) app.style.setProperty('--tk', Math.round(b.top + window.scrollY) + 'px');
    };
    window.addEventListener('resize', kante); if (window.ResizeObserver) { const r = new ResizeObserver(kante); r.observe(brett); r.observe(app.querySelector('.say-row')); } setTimeout(kante, 0);
    return {
      fertig(sterne) { // Ergebniskarte: Beide lassen sich die Torte schmecken
        if (!sterne || st.typ !== 'cafe') return;
        setTimeout(() => {
          const o = [...document.querySelectorAll('.overlay')].pop(), karte = o && o.querySelector('.card'), reihe = karte && karte.querySelector('.row'); if (!reihe || karte.querySelector('.cf-fest')) return;
          const kz = ((window.CatAttack.progress().kaetzchen || {}).variante) || 'rot', z = document.createElement('div'); z.className = 'cf-fest';
          z.innerHTML = `<span aria-hidden="true"><img class="fig" src="bilder/kz-${kz}-jubelt.webp?v=2" alt=""><img class="st" src="bilder/cafe-stueck-ganz.webp?v=1" alt=""><img class="st" src="bilder/cafe-stueck-angebissen.webp?v=1" alt=""><img class="gg" src="bilder/cafe-${wer}-freut.webp?v=1" alt=""></span><p>Für jeden ein Stück vom Schachbrett!</p>`;
          karte.insertBefore(z, reihe);
        }, 0);
      }
    };
  };
  Object.assign(window.CAFE, { miene, beute, stueck, fehlt });
})();
