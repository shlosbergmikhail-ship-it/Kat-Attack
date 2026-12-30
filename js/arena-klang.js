// ===== Klänge der Welten: Katzenarena (Auswahl von Johannes, 29.12.2026) und Mäusehafen (30.12.2026) =====
// Keine Spielentscheidung wartet auf Audio. Jede Welt hat ihren Ordner unter audio/ und lädt nur ihre eigenen Klänge.
// An und aus schaltet derselbe Notenknopf wie in Kapitel 1 (js/k1-klang.js).
(() => {
  'use strict';
  const WELT = (ordner, LAUT, ENDE = [], leiserBei = '') => { // ENDE: blendet den Klang leiserBei aus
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
        try { const r = await fetch(`audio/${ordner}/${n}.mp3?v=1`); if (r.ok) puffer[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch { /* fehlende Dateien bleiben stumm */ }
      });
    } catch { /* auch ohne Web Audio spielbar */ }
  }
  function leiser(n, dauer = .03) {
    const l = laeuft[n]; if (!l) return; delete laeuft[n];
    try { l.g.gain.cancelScheduledValues(ac.currentTime); l.g.gain.setValueAtTime(l.laut, ac.currentTime); l.g.gain.linearRampToValueAtTime(0, ac.currentTime + dauer); l.q.stop(ac.currentTime + dauer + .02); } catch { /* schon zu Ende */ }
  }
  function stop(ausser) { clearTimeout(spaeter); Object.keys(laeuft).forEach(n => { if (n !== ausser) leiser(n); }); }
  // true, wenn der Klang läuft; sonst darf das Spiel seinen einfachen Ersatzton nehmen
  function spiel(n, schleife) {
    if (!an() || document.hidden || ac?.state !== 'running' || !puffer[n]) return false;
    try {
      if (ENDE.includes(n)) leiser(leiserBei, .5);
      leiser(n);
      const q = ac.createBufferSource(), g = ac.createGain(), spricht = window.STIMME?.spricht?.() || window.speechSynthesis?.speaking;
      const laut = LAUT[n] * (spricht ? .3 : 1); // Vorlesen geht vor
      q.buffer = puffer[n]; g.gain.value = laut; q.connect(g); g.connect(ac.destination);
      if (schleife) { q.loop = true; q.loopStart = .08; q.loopEnd = .08 + schleife; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(laut, ac.currentTime + 1.5); }
      q.start();
      laeuft[n] = { q, g, laut };
      q.onended = () => { if (laeuft[n]?.q === q) delete laeuft[n]; q.disconnect(); g.disconnect(); };
      return true;
    } catch { return false; }
  }
  const nachher = (n, ms) => { clearTimeout(spaeter); spaeter = setTimeout(() => spiel(n), ms); };
  start.stop = () => stop(); start.welt = ordner;
  for (const e of ['pointerup', 'keydown', 'touchend']) document.addEventListener(e, () => { if (document.querySelector(`[data-k1ton="${ordner}"]`)) start(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return { an, start, stop, spiel, nachher, leiser, laeuft: n => !!laeuft[n], bereit: box => window.K1Klang?.bereit(box, start) };
  };
  window.ArenaKlang = WELT('arena', { glocke: .5, setzen: .75, schlagen: .8, jubel: .65, sieg: .6, niederlage: .55 }, ['sieg', 'niederlage'], 'jubel');

  // Mäusehafen: Wellen und Möwen laufen leise und nur auf der Hafenkarte, nie beim Spielen, Vorlesen oder unter einem Film
  const H = window.HafenKlang = WELT('hafen', { ziehen: .75, platsch: 1.1, falsch: .5, pfeife: .4, akkordeon: .6, boot: .7, wellen: .22 });
  const SCHLEIFE = 18.5; let wache = 0;
  H.karte = kd => {
    H.bereit(kd); // schwebt oben rechts über der Karte (style.css)
    clearInterval(wache);
    wache = setInterval(() => {
      const da = kd.isConnected, ruhe = !da || !H.an() || document.hidden || document.querySelector('video, .overlay') || window.STIMME?.spricht?.() || window.speechSynthesis?.speaking;
      if (ruhe) { if (H.laeuft('wellen')) H.leiser('wellen', .5); } else if (!H.laeuft('wellen')) H.spiel('wellen', SCHLEIFE);
      if (!da) clearInterval(wache);
    }, 300);
  };
})();
