// Startseite (Entwurf Mike 28.12.2026, Vorschau docs/vorschau/baron-start): Logo mit dem Baron über der Schachterrasse.
// Kommt nur beim allerersten Start, danach geht es gleich ins Zimmer; zum Ansehen jederzeit mit ?start in der Adresse.
// Auf dem Startknopf sitzt ein Kätzchen und winkt. Tippt man auf den Baron, sagt er einen Spruch und das Kätzchen äfft ihn nach.
// Am Handy fährt das breite Bild langsam vom Dorf hinüber zum Schloss.
(function () {
  const SPRUECHE = ['Bewunderst du mich schon wieder?', 'Ja, das ist echtes Gold.', 'Der zweite Platz ist noch frei!']; // Sprechbuch: start-baron-1 … 3
  const klopf = () => { try { if (localStorage.getItem('kat-stimme') === 'aus') return; const a = new Audio('ton/stock.mp3?v=1'); a.volume = .6; const p = a.play(); if (p) p.catch(() => {}); } catch (e) { /* ohne Ton */ } };
  function zeige(app, { weiter, sprich, knopf = 'Abenteuer starten' }) {
    const V = (window.KAETZCHEN || []).map(v => v.id), v = V[Math.floor(Math.random() * V.length)] || 'rot', bild = z => `bilder/kz-${v}-${z}.webp?v=1`;
    ['baron', 'jubelt'].forEach(z => { new Image().src = bild(z); });
    app.innerHTML = `<div class="startseite"><div class="st-bild" aria-hidden="true"></div>
      <button type="button" class="st-logo" id="st-logo" aria-label="Kat-Attack. Katzen. Abenteuer. Taktik. Tippe auf den Baron."><img src="bilder/start-logo.webp?v=1" alt="" width="1100" height="592" draggable="false"></button>
      <p class="st-spruch" id="st-spruch" role="status" hidden></p>
      <div class="st-unten"><img class="st-katze" id="st-katze" src="${bild('winkt')}" alt="" draggable="false"><button type="button" class="btn st-los" id="st-los"><i aria-hidden="true"></i>${knopf}</button></div></div>`;
    const S = app.querySelector('.startseite'), katze = S.querySelector('#st-katze'), spruch = S.querySelector('#st-spruch');
    let n = 0, uhr = null, weg = false;
    S.querySelector('#st-logo').addEventListener('click', () => {
      if (weg) return; const i = n++ % SPRUECHE.length; klopf(); clearTimeout(uhr);
      spruch.textContent = SPRUECHE[i]; spruch.hidden = false; spruch.classList.remove('neu'); void spruch.offsetWidth; spruch.classList.add('neu');
      katze.src = bild('baron'); if (sprich) setTimeout(() => { if (!weg && S.isConnected) sprich('start-baron-' + (i + 1), SPRUECHE[i]); }, 350);
      uhr = setTimeout(() => { spruch.hidden = true; katze.src = bild('winkt'); }, 3200);
    });
    S.querySelector('#st-los').addEventListener('click', () => {
      if (weg) return; weg = true; clearTimeout(uhr); spruch.hidden = true; klopf();
      if (!S.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return weiter();
      katze.src = bild('jubelt'); S.classList.add('geht'); setTimeout(weiter, 520); // Freudensprung, dann die Kätzchenwahl
    });
  }
  window.STARTSEITE = { zeige, SPRUECHE };
})();
