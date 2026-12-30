// ===== Eine Tonquelle für das ganze Spiel (Durchgang Johannes 30.12.2026: In der Arena war plötzlich alles stumm) =====
// Früher öffnete jedes Spiel seinen eigenen AudioContext, zusammen bis zu 16. iPhone und iPad erlauben nur wenige und legen
// sie nach dem Vorlesen, einem App-Wechsel oder der Bildschirmsperre schlafen („suspended“ oder „interrupted“).
// Jetzt gibt es genau einen, und jedes Antippen weckt ihn wieder.
(() => {
  'use strict';
  let ac = null;
  const wecken = () => { if (ac && ac.state !== 'running' && ac.state !== 'closed' && !document.hidden) try { ac.resume()?.catch?.(() => {}); } catch { /* dann beim nächsten Tippen */ } };
  // wirft wie der Browser selbst einen Fehler, wenn es keinen Ton gibt; alle Aufrufer fangen ihn ab
  function kontext() {
    if (!ac || ac.state === 'closed') ac = new (window.AudioContext || window.webkitAudioContext)();
    wecken(); return ac;
  }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(e, wecken, { capture: true, passive: true });
  document.addEventListener('visibilitychange', wecken); window.addEventListener('pageshow', wecken); window.addEventListener('focus', wecken);
  window.TON = { kontext, wecken };
})();
