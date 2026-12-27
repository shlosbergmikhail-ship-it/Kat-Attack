// Das Fenster im Zimmer (Idee der Lehrkraft 27.12.2026): Wo die Landkarte hing, sieht man über das Land. Beim Antippen
// duckt sich das Kätzchen, springt aufs Fensterbrett und hinaus; der Blick geht hinterher bis auf die Landkarte.
// Höchstens 1,5 Sekunden, noch ein Tipp überspringt. Ohne Bewegung (Einstellung des Geräts) geht es sofort weiter.
(function () {
  const CA = window.CatAttack; if (!CA) return;
  const AUSSICHT = () => (window.PRUEF_BILD || {})['fenster-aussicht'] || 'bilder/fenster-aussicht.webp?v=1';
  // Nebel über Orten, die noch zu sind: Mitte und Größe in Prozent der Aussicht. Das Dorf vorn ist immer klar.
  const NEBEL = { k2: [[13, 53, 34, 30]], k3: [[75, 67, 34, 24]], k4: [[79, 35, 36, 40]], k5: [[95, 26, 15, 34]] };
  const L = 'stroke="#4a2208" stroke-linejoin="round"';
  // Rahmen 450 × 420, Öffnung 44…406 × 50…360
  const RAHMEN = `<svg class="fe-rahmen" viewBox="0 0 450 420" aria-hidden="true"><path fill-rule="evenodd" d="M14 22h422v362H14Z M44 50v310h362V50Z" fill="#9a5b2c" ${L} stroke-width="4"/>`
    + '<path d="M20 28h410v8H20Z M20 28h8v330h-8Z" fill="#c98a4e"/><path d="M44 50h362v11H44Z M44 50h9v310h-9Z" fill="#4a2208" opacity=".28"/>'
    + `<path d="M14 22 44 50M436 22 406 50" ${L} stroke-width="2.5"/>`
    + `<path d="M2 360h446l-9 27H11Z" fill="#c98a4e" ${L} stroke-width="4"/><path d="M11 387h428v15H11Z" fill="#8a4d22" ${L} stroke-width="4"/><path d="M14 366h422" stroke="#e8b67c" stroke-width="4" stroke-linecap="round"/>`
    + '<g ' + L + ' stroke-width="3.5"><path d="M352 326h46l-6 44h-34Z" fill="#c2553a"/><path d="M348 318h54v12h-54Z" fill="#d9713f"/>'
    + '<path d="M375 318c-4-14-22-18-30-10 8 10 18 12 30 10Zm0 0c4-16 22-20 30-11-8 11-18 13-30 11Zm0 0c-9-12-6-28 2-34 9 8 9 24-2 34Z" fill="#6b9a45"/>'
    + '<circle cx="354" cy="299" r="8" fill="#fff4e0"/><circle cx="378" cy="286" r="9" fill="#ffd36b"/><circle cx="399" cy="300" r="8" fill="#fff4e0"/></g></svg>';
  function html() {
    const zu = id => { const i = CA.KAPITEL.findIndex(k => k.id === id); return i < 0 || !CA.kapitelOffen(i); };
    const nebel = Object.keys(NEBEL).filter(zu).map(id => NEBEL[id].map(([x, y, b, h]) => `<i class="fe-nebel" data-ort="${id}" style="left:${x - b / 2}%;top:${y - h / 2}%;width:${b}%;height:${h}%"></i>`).join('')).join('');
    return `<span class="fe-blick" style="background-image:url(${AUSSICHT()})">${nebel}</span>${RAHMEN}`;
  }
  const ruhig = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let laeuft = false;
  function sprung(weiter) {
    if (laeuft) return;
    const raum = document.querySelector('.home.zimmer .raum'), blick = raum && raum.querySelector('.fe-blick'), kz = raum && raum.querySelector('#z-katze');
    if (!blick || !kz || !kz.animate || ruhig()) return weiter();
    laeuft = true;
    const f = blick.getBoundingClientRect(), k = kz.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    // Kätzchen: ducken, im Bogen aufs Fensterbrett, dann hinaus auf den Weg hinter dem Dorf
    kz.classList.add('springt');
    const s0 = kz.getBoundingClientRect(), brett = [f.left + f.width * .5 - (s0.left + s0.width / 2), f.bottom - s0.bottom + f.height * .03], fern = [f.left + f.width * .525 - (s0.left + s0.width / 2), f.top + f.height * .64 - s0.bottom];
    const T = (x, y, sx, sy, r) => `translateX(-50%) translate(${x}px, ${y}px) rotate(${r || 0}deg) scale(${sx}, ${sy === undefined ? Math.abs(sx) : sy})`;
    const seite = brett[0] < 0 ? -1 : 1, bogen = Math.min(brett[1], 0) - Math.max(18, k.height * .35);
    const A = [kz.animate([
      { transform: T(0, 0, 1, 1), offset: 0 }, { transform: T(0, 0, 1.12 * seite, .8), offset: .13, easing: 'cubic-bezier(.2, .7, .4, 1)' },
      { transform: T(brett[0] * .6, bogen, 1 * seite, 1, -8 * seite), offset: .32, easing: 'ease-in' }, { transform: T(brett[0], brett[1], .95 * seite, .85), offset: .46, easing: 'ease-out' },
      { transform: T(brett[0] + (fern[0] - brett[0]) * .4, Math.min(brett[1], fern[1]) - f.height * .3, .62 * seite), offset: .68, easing: 'ease-in' }, { transform: T(fern[0], fern[1], .16 * seite), offset: 1 }
    ], { duration: 1150, fill: 'forwards' })];
    // Der Blick geht durchs Fenster: Das Zimmer wächst, bis die Aussicht den ganzen Bildschirm füllt
    const r = raum.getBoundingClientRect(), s = Math.max(W / f.width, H / f.height) * 1.01, mx = f.left + f.width / 2, my = f.top + f.height / 2;
    raum.classList.add('fe-flug'); document.documentElement.classList.add('fe-still');
    raum.style.transformOrigin = `${mx - r.left}px ${my - r.top}px`;
    A.push(raum.animate([{ transform: 'none' }, { transform: `translate(${W / 2 - mx}px, ${H / 2 - my}px) scale(${s})` }], { duration: 720, delay: 460, easing: 'cubic-bezier(.55, 0, .45, 1)', fill: 'forwards' }));
    let fertig = false; const uhr = setTimeout(() => ende(true), 1180);
    const tipp = e => { e.preventDefault(); e.stopPropagation(); ende(false); };
    function ende(weich) {
      if (fertig) return; fertig = true; laeuft = false; clearTimeout(uhr);
      document.removeEventListener('click', tipp, true); document.documentElement.classList.remove('fe-still');
      A.forEach(a => a.cancel());
      if (!raum.isConnected) return; // inzwischen woanders
      let decke = null;
      if (weich) { decke = document.createElement('div'); decke.className = 'fe-decke'; decke.style.backgroundImage = `url(${AUSSICHT()})`; document.body.appendChild(decke); }
      weiter();
      if (decke) { decke.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => decke.remove(), 330); }
    }
    setTimeout(() => { if (!fertig) document.addEventListener('click', tipp, true); }, 0);
  }
  CA.fenster = { html, sprung };
})();
