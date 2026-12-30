// Kapitel 1. Keine Spielentscheidung wartet auf Audio.
(() => {
  const namen = 'Holz Treffer Nochmal Aufgabe Schnurren Tor Orden Plopp Korb Miau Falltuer'.split(' ');
  let ac, aktiv, zeit = 0, rang = 0, folge, ein = true, geladen = false;
  const puffer = [];
  try { ein = localStorage.getItem('kat-k1-ton') !== 'aus'; } catch {}
  const an = () => ein && !document.hidden && window.STIMME?.an?.() !== false;
  function start() {
    if (!an()) return;
    try {
      ac = window.TON.kontext();
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
      if (geladen) return;
      geladen = true;
      namen.forEach(async (name,i) => {
        try {
          const url = 'audio/k1/' + String(i+1).padStart(2,'0') + '-' + name + '.mp3';
          const r = await fetch(url);
          if (r.ok) puffer[i+1] = await ac.decodeAudioData(await r.arrayBuffer());
        } catch { /* Einzelne fehlende Dateien bleiben stumm. */ }
      });
    } catch { /* Auch ohne Web Audio spielbar. */ }
  }
  function stop() {
    clearTimeout(folge);
    zeit = rang = 0;
    if (!aktiv) return;
    const {q,g} = aktiv;
    aktiv = null;
    try {
      g.gain.linearRampToValueAtTime(0,ac.currentTime+.025);
      q.stop(ac.currentTime+.03);
    } catch {}
  }
  function spiel(n) {
    if (!an() || ac?.state !== 'running' || !puffer[n]) return false;
    const r = [0,1,2,2,3,5,6,7,2,2,1,3][n];
    if (ac.currentTime < zeit && r <= rang) return false;
    try {
      stop();
      const q = ac.createBufferSource(), g = ac.createGain();
      q.buffer = puffer[n];
      g.gain.value = (window.STIMME?.spricht?.() || window.speechSynthesis?.speaking) ? .18 : .74;
      q.connect(g); g.connect(ac.destination);
      q.start(); aktiv = {q,g}; rang = r;
      zeit = ac.currentTime + (r >= 5 ? q.buffer.duration : r === 3 ? .55 : .12);
      q.onended = () => { if (aktiv?.q === q) aktiv = null; q.disconnect(); g.disconnect(); };
      return true;
    } catch { return false; }
  }
  // Wiehern, Zauber und Knuspern (js/dorf.js) sollen allein klingen: Der laufende Klang hört auf, Zug und Treffer warten so lange
  function vorrang(dauer) { if (!ac) return; stop(); zeit = ac.currentTime + dauer; rang = 2; }
  function dieb(d) {
    if (spiel(9)) folge = setTimeout(() => { if (d.isConnected) spiel(10); }, 1033);
  }
  function bereit(box, laden = start) { // Arena und Hafen laden ihre eigenen Klänge (js/arena-klang.js)
    if (!box || box.querySelector('[data-k1ton]')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn k1-ton'; b.dataset.k1ton = laden.welt || '';
    function zeige() {
      // rundes Zeichen statt Text, damit am Handy alle Knöpfe in eine Reihe passen
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l10-2v12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6.4" cy="17.8" rx="3.1" ry="2.5" fill="currentColor"/><ellipse cx="16.4" cy="15.8" rx="3.1" ry="2.5" fill="currentColor"/>' + (ein ? '' : '<path d="M3 3l18 18" stroke="#b5482f" stroke-width="3" stroke-linecap="round"/>') + '</svg>';
      b.setAttribute('aria-label', ein ? 'Klänge sind an. Ausschalten' : 'Klänge sind aus. Einschalten');
    }
    b.onclick = () => {
      ein = !ein;
      try { localStorage.setItem('kat-k1-ton',ein ? 'an' : 'aus'); } catch {}
      if (ein) laden(); else { stop(); laden.stop?.(); }
      zeige();
    };
    zeige(); box.appendChild(b);
    laden();
  }
  for (const e of ['pointerup','keydown','touchend']) document.addEventListener(e, () => {
    if (document.querySelector('[data-k1ton=""]')) start();
  },true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.K1Klang = { an, bereit, spiel, dieb, stop, vorrang };
})();
