// Vorausladen (Johannes 31.12.2026): Während das Kind im Zimmer ist, laden schon die Weltkarte und die Karte des nächsten Kapitels, auf der Weltkarte die
// des nächsten Kapitels. Beim Antippen liegen die Bilder dann bereit. Alles leise im Hintergrund (js/bilder.js), immer erst, wenn die sichtbaren Bilder da sind.
(function () {
  'use strict';
  const CA = window.CatAttack; if (!CA || !window.BILDER) return;
  const getan = new Set(), ORT = '#app .zimmer, #app #weltkarte';
  const einmal = (was, f) => { if (getan.has(was)) return; getan.add(was); try { f(); } catch (e) { /* dann lädt es wie früher beim Öffnen */ } };
  const lage = () => (window.innerHeight > window.innerWidth ? 'hoch' : 'quer');
  function los() {
    const n = CA.naechsteStation(), karte = n && CA.karten && CA.karten[n.ci];
    // Was zuletzt kommt, ist zuerst dran (BILDER.vorrat): erst die Insel, dann das Kapitel
    if (karte && karte.vorab) einmal(['k', n.ci, karte.aktuellesLand ? karte.aktuellesLand() : '', lage()].join(), () => karte.vorab());
    if (CA.weltkarte && !document.querySelector('#weltkarte')) einmal('insel', () => CA.weltkarte.vorab());
  }
  // Der Film ist fertig geladen? Vorher gehört ihm die Leitung
  const filmDa = v => v.duration > 0 && v.buffered.length > 0 && v.buffered.end(v.buffered.length - 1) > v.duration - .5;
  let gesehen = null, seit = 0;
  setInterval(() => {
    if (document.hidden || !document.documentElement.clientWidth || (navigator.connection && navigator.connection.saveData)) return; // Datensparen: nur laden, was gebraucht wird
    const v = document.querySelector('.vorspann video'); if (v) { if (filmDa(v)) los(); return; }
    const o = document.querySelector(ORT); if (!o) { gesehen = null; return; }
    if (o !== gesehen) { gesehen = o; seit = performance.now(); o.vorgeladen = false; }
    if (o.vorgeladen) return;
    if (performance.now() - seit < 6000 && [...o.querySelectorAll('img[src]')].some(b => !b.complete)) return; // erst, was man gerade sieht
    o.vorgeladen = true; los();
  }, 300);
  window.VORLADEN = { los, getan };
})();
