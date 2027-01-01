// ===== Sprechtexte (Lehrkraft 25.12.2026) =====
// Alle Erklärungen sollen später gesprochen werden. Die Texte stehen in vertonung/<kapitel>/sprechbuch.csv (ID, Rolle, Anzeige,
// Sprechtext, Regie) und kommen mit tools/sprechbuch.py nach js/sprechbuch.js. Regeln:
//  - Jede Sprechblase hat eine feste ID (= Dateiname). Der angezeigte Text ist der gesprochene; nur die Lautschrift darf abweichen („L“ → „Ell“).
//  - Zuordnung über den genauen Text: Steht etwas anderes da als aufgenommen, bleibt es still. Lieber kein Ton als ein falscher.
//  - Die Sprache gibt den Takt vor. Ohne Aufnahme gilt eine geschätzte Dauer, mit Aufnahme ihre wirkliche Länge.
// Freigegebene Aufnahme eintragen: AUFNAHME['k2-schlagen-demo-3'] = { datei: 'stimmen/k2-schlagen-demo-3.mp3', ms: 2100, marken: { los: 600 } }
// (ms aus manifest.json; marken freiwillig, sonst nach der Stelle des Wortes geschätzt)
(function () {
  'use strict';
  const BUCH = window.SPRECHBUCH || {}, VERWEIS = window.SPRECHVERWEISE || {};
  const AUFNAHME = {
  "start-baron-1": {
    "datei": "stimmen/start-baron-1.mp3",
    "ms": 2080
  },
  "start-baron-2": {
    "datei": "stimmen/start-baron-2.mp3",
    "ms": 4200
  },
  "start-baron-3": {
    "datei": "stimmen/start-baron-3.mp3",
    "ms": 2880
  },
  "pro-2": {
    "datei": "stimmen/pro-2.mp3",
    "ms": 9350
  },
  "k1-kekse-2": {
    "datei": "stimmen/k1-kekse-2.mp3",
    "ms": 5610
  },
  "k1-thron-2": {
    "datei": "stimmen/k1-thron-2.mp3",
    "ms": 9540
  },
  "thron-129-1": {
    "datei": "stimmen/thron-129-1.mp3",
    "ms": 4540
  },
  "thron-129-2": {
    "datei": "stimmen/thron-129-2.mp3",
    "ms": 5070
  },
  "thron-129-3": {
    "datei": "stimmen/thron-129-3.mp3",
    "ms": 3140
  },
  "k1-baron-1": {
    "datei": "stimmen/k1-baron-1.mp3",
    "ms": 10570
  },
  "k1-ende-1": {
    "datei": "stimmen/k1-ende-1.mp3",
    "ms": 6450
  },
  "k2-baron-1": {
    "datei": "stimmen/k2-baron-1.mp3",
    "ms": 5910
  },
  "k2-ende-1": {
    "datei": "stimmen/k2-ende-1.mp3",
    "ms": 7200
  },
  "k3-baron-1": {
    "datei": "stimmen/k3-baron-1.mp3",
    "ms": 7720
  },
  "k3-ende-1": {
    "datei": "stimmen/k3-ende-1.mp3",
    "ms": 5710
  },
  "k4-baron-1": {
    "datei": "stimmen/k4-baron-1.mp3",
    "ms": 6740
  },
  "k5-baron-1": {
    "datei": "stimmen/k5-baron-1.mp3",
    "ms": 8840
  },
  "k5-ende-1": {
    "datei": "stimmen/k5-ende-1.mp3",
    "ms": 9440
  }
};
  // Farbe der Sprechblase und Wörter, bei denen auf dem Brett etwas geschieht
  const ART = { 'k2-schlagen-demo-4': 'good', 'k2-schlagen-demo-7': 'good', 'k2-bauer-demo-4': 'good' };
  const MARKEN = { 'k2-schlagen-demo-2': { turm: 'meinen' }, 'k2-schlagen-demo-3': { los: 'auf' }, 'k2-bauer-demo-2': { los: 'Figur' }, 'k2-bauer-demo-3': { los: 'schräg' } };
  const eigen = id => VERWEIS[id] || id;
  const text = id => (BUCH[eigen(id)] || [])[1] || '';
  const nachText = new Map(); Object.keys(BUCH).forEach(id => { const [rolle, t] = BUCH[id]; if (!nachText.has(t)) nachText.set(t, []); nachText.get(t).push([rolle, id]); });
  // Welche Sprechblase ist das? Bei gleichem Text gewinnt die Rolle, die gerade spricht; eine andere Stimme springt nie ein
  const zu = (t, rolle) => { const L = nachText.get(t); if (!L) return null; const x = L.find(y => y[0] === rolle); return x ? x[1] : null; };
  // Sprechtempo für Kinder: gut 16 Zeichen je Sekunde und ein kurzer Atemzug; so lange können Kinder den Satz auch lesen
  const schaetze = t => Math.max(1400, 350 + 60 * t.length);
  // Dauer einer Sprechblase (ID oder Text) in ms
  function dauer(x) {
    let id = BUCH[eigen(x)] ? eigen(x) : null; if (!id && nachText.has(x)) id = nachText.get(x)[0][1];
    const A = id && AUFNAHME[id]; return A && A.ms && an() ? A.ms + 120 : schaetze(id ? text(id) : x);
  }
  function marken(id, ms) {
    const fest = (AUFNAHME[eigen(id)] || {}).marken || {}, W = MARKEN[id] || {}, t = text(id), m = {};
    for (const k in W) m[k] = fest[k] != null ? fest[k] : Math.round(ms * Math.max(0, t.indexOf(W[k])) / (t.length || 1));
    return m;
  }
  // Ton an/aus merkt sich das Gerät (Schalter kommt mit den ersten Aufnahmen)
  const an = () => { try { return localStorage.getItem('kat-stimme') !== 'aus'; } catch (e) { return true; } };
  let jetzt = null;
  function still() { if (jetzt) { const a = jetzt; jetzt = null; try { a.pause(); } catch (e) { } } }
  function klang(id) {
    const A = AUFNAHME[eigen(id)]; if (!A || !an() || typeof Audio === 'undefined') return null;
    try { const a = new Audio(A.datei); a.preload = 'auto'; jetzt = a; return a; } catch (e) { return null; }
  }
  // Einfach mitsprechen (Hinweise, Rückmeldungen): hält das Spiel nie an
  function spiele(id) { still(); const a = id && klang(id); if (!a) return false; const p = a.play(); if (p && p.catch) p.catch(() => { }); return true; }
  // Vorführung: startet die Sprechblase und meldet über da(ms), wie lange sie dauert. Fehlt die Datei oder darf der Browser nicht abspielen, gilt die Schätzung
  function starte(id, da) {
    still(); let fertig = false; const los = ms => { if (!fertig) { fertig = true; da(ms); } }, a = klang(id); if (!a) return los(schaetze(text(id)));
    const sonst = () => los(schaetze(text(id)));
    a.addEventListener('playing', () => los(isFinite(a.duration) && a.duration > 0 ? a.duration * 1000 + 120 : dauer(id))); a.addEventListener('error', sonst);
    const p = a.play(); if (p && p.catch) p.catch(sonst);
    setTimeout(sonst, 1200);
  }
  window.STIMME = { spricht: () => !!jetzt && !jetzt.paused && !jetzt.ended, BUCH, AUFNAHME, ART, text, zu, dauer, marken, an, still, spiele, nochmal: id => !!id && spiele(id), starte };
})();
