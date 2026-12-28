// ===== Welt des Schachcafés (Kapitel 6, Johannes 28.12.2026) =====
// Man sitzt an einem Tisch im Café, Krümel sitzt gegenüber und schaut über das Brett. Er grübelt, freut sich, erschrickt und staunt beim Matt.
// Die Partie (js/schachcafe.js) sagt ihm mit CAFE.miene(name, ms), was er für ein Gesicht macht. Alle Mienen liegen übereinander, darum ruckelt nichts.
(function () {
  'use strict';
  const MIENEN = ['ruhig', 'denkt', 'freut', 'schreck', 'matt'];
  let gast = null, uhr = 0;
  function miene(name, ms) {
    if (!gast || !gast.isConnected) return;
    const n = MIENEN.includes(name) ? name : 'ruhig'; clearTimeout(uhr);
    gast.dataset.miene = n; gast.classList.remove('ruck'); void gast.offsetWidth; gast.classList.add('ruck');
    if (ms && n !== 'ruhig') uhr = setTimeout(() => miene('ruhig'), ms);
  }
  window.CAFE = (app, st = {}) => {
    app.dataset.kulisse = 'cafe'; app.dataset.welt = 'cafe';
    const wrap = app.querySelector('.board-wrap'), tisch = document.createElement('div');
    tisch.className = 'cf-tisch'; tisch.setAttribute('aria-hidden', 'true'); tisch.innerHTML = '<img class="cf-tasse" src="bilder/cafe-tasse.webp?v=1" alt=""><img class="cf-kuchen" src="bilder/cafe-kuchen.webp?v=1" alt="">'; app.prepend(tisch);
    gast = null; clearTimeout(uhr);
    if (st.gegner !== 'mira') {
      gast = document.createElement('div'); gast.className = 'cf-gast'; gast.setAttribute('aria-hidden', 'true'); gast.dataset.miene = 'ruhig';
      gast.innerHTML = MIENEN.map(n => `<img class="cf-${n}" src="bilder/cafe-kr-${n}.webp?v=1" alt="" draggable="false">`).join(''); wrap.appendChild(gast); app.classList.add('cf-mit-gast');
    } else app.classList.remove('cf-mit-gast');
    // Die Tischkante liegt genau dort, wo Krümels Pfoten sind
    const brett = app.querySelector('#board'), kante = () => {
      if (!tisch.isConnected) return window.removeEventListener('resize', kante);
      const b = brett.getBoundingClientRect(); if (b.width) app.style.setProperty('--tk', Math.round(b.top + window.scrollY) + 'px');
    };
    window.addEventListener('resize', kante); if (window.ResizeObserver) { const r = new ResizeObserver(kante); r.observe(brett); r.observe(app.querySelector('.say-row')); } setTimeout(kante, 0);
    return {};
  };
  window.CAFE.miene = miene;
})();
