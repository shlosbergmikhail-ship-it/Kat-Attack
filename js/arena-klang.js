// ===== Klänge der Katzenarena (Auswahl von Johannes, 29.12.2026) =====
// Glocke, Figur setzen, Figur schlagen, Jubel, Sieg und Niederlage. Keine Spielentscheidung wartet auf Audio.
// An und aus schaltet derselbe Notenknopf wie in Kapitel 1 (js/k1-klang.js).
(() => {
  'use strict';
  const LAUT = { glocke: .5, setzen: .75, schlagen: .8, jubel: .65, sieg: .6, niederlage: .55 };
  const ENDE = ['sieg', 'niederlage']; // danach soll nichts mehr dazwischenklappern
  const puffer = {}, laeuft = {};
  let ac, geladen = false, spaeter;
  const an = () => window.K1Klang?.an() !== false;
  function start() {
    if (!an()) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
      if (geladen) return;
      geladen = true;
      Object.keys(LAUT).forEach(async n => {
        try { const r = await fetch(`audio/arena/${n}.mp3?v=1`); if (r.ok) puffer[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch { /* fehlende Dateien bleiben stumm */ }
      });
    } catch { /* auch ohne Web Audio spielbar */ }
  }
  function leiser(n, dauer = .03) {
    const l = laeuft[n]; if (!l) return; delete laeuft[n];
    try { l.g.gain.cancelScheduledValues(ac.currentTime); l.g.gain.setValueAtTime(l.laut, ac.currentTime); l.g.gain.linearRampToValueAtTime(0, ac.currentTime + dauer); l.q.stop(ac.currentTime + dauer + .02); } catch { /* schon zu Ende */ }
  }
  function stop() { clearTimeout(spaeter); Object.keys(laeuft).forEach(n => leiser(n)); }
  // true, wenn der Klang läuft; sonst darf das Spiel seinen einfachen Ersatzton nehmen
  function spiel(n) {
    if (!an() || document.hidden || ac?.state !== 'running' || !puffer[n]) return false;
    try {
      if (ENDE.includes(n)) leiser('jubel', .5);
      leiser(n);
      const q = ac.createBufferSource(), g = ac.createGain(), spricht = window.STIMME?.spricht?.() || window.speechSynthesis?.speaking;
      const laut = LAUT[n] * (spricht ? .3 : 1); // Vorlesen geht vor
      q.buffer = puffer[n]; g.gain.value = laut; q.connect(g); g.connect(ac.destination); q.start();
      laeuft[n] = { q, g, laut };
      q.onended = () => { if (laeuft[n]?.q === q) delete laeuft[n]; q.disconnect(); g.disconnect(); };
      return true;
    } catch { return false; }
  }
  const nachher = (n, ms) => { clearTimeout(spaeter); spaeter = setTimeout(() => spiel(n), ms); };
  start.stop = stop;
  for (const e of ['pointerup', 'keydown', 'touchend']) document.addEventListener(e, () => { if (document.querySelector('[data-k1ton="arena"]')) start(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.ArenaKlang = { an, start, stop, spiel, nachher, bereit: box => window.K1Klang?.bereit(box, start) };
})();
