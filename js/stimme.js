// ===== Sprechtexte (Lehrkraft 25.12.2026) =====
// Alle Erklärungen sollen später von Menschen aus der Schach-AG eingesprochen werden. Deshalb gilt hier:
//  - Jede Sprechblase hat eine feste ID. Der angezeigte Text ist genau der gesprochene Text.
//  - Die Sprache gibt den Takt vor: Animationen hängen an der Sprechblase (Anfang, Ende oder Marke im Text), nie an festen Zeiten.
//  - Ohne Aufnahme gilt eine geschätzte Dauer, mit Aufnahme ihre wirkliche Länge.
// Marken stehen als {name} im Text („Ich ziehe {los}auf sein Feld“), werden nicht angezeigt und sagen, wann etwas geschieht.
// Eine Aufnahme eintragen: AUFNAHME['k2-turm.3'] = { datei: 'stimmen/k2-turm.3.mp3', marken: { los: 600 } } (Marken in ms, freiwillig).
(function () {
  'use strict';
  const TEXTE = {
    // Vorführung „Der Turm schlägt“ (Mäusehafen, Stein 1)
    'k2-turm.1': { wer: 'mira', text: 'Pass auf! Ich zeige dir, wie du eine Figur schlägst.' },
    'k2-turm.2': { wer: 'mira', text: 'Beobachte {turm}meinen Turm!' },
    'k2-turm.3': { wer: 'mira', text: 'Ich ziehe {los}auf sein Feld und …' },
    'k2-turm.4': { wer: 'mira', text: 'Zack! Der Läufer ist weg!', art: 'good' },
    'k2-turm.5': { wer: 'mira', text: 'Oh! Den {los}kann ich auch schlagen!' },
    // Wiederkehrend: überall verwendbar, nur einmal aufnehmen
    'alle.schwarz-dran': { wer: 'mira', text: 'Jetzt ist Schwarz dran.' },
    'alle.jetzt-du': { wer: 'mira', text: 'Und jetzt bist du dran!', art: 'good' },
    // Kurze Pause nach mehreren Fehlern (mit Weiter-Pfeil)
    'pause.r': { wer: 'mira', text: 'Geschafft! Denk dran: Der Turm zieht gerade, nie schräg.' },
    'pause.b': { wer: 'mira', text: 'Geschafft! Denk dran: Der Läufer zieht immer schräg.' },
    'pause.q': { wer: 'mira', text: 'Geschafft! Denk dran: Die Dame zieht gerade und schräg.' },
    'pause.n': { wer: 'mira', text: 'Geschafft! Denk dran: Der Springer springt wie ein L.' },
    'pause.p': { wer: 'mira', text: 'Geschafft! Denk dran: Der Bauer schlägt schräg nach vorn.' },
    'pause.k': { wer: 'mira', text: 'Geschafft! Denk dran: Der König schlägt nur, was nicht beschützt ist.' }
  };
  const AUFNAHME = {}; // noch keine
  const nackt = t => t.replace(/\{[a-z]+\}/g, '');
  const text = id => nackt(TEXTE[id].text);
  // Sprechtempo für Kinder: gut 16 Zeichen je Sekunde und ein kurzer Atemzug; so lange können Kinder den Satz auch lesen
  const schaetze = id => Math.max(1400, 350 + 60 * text(id).length);
  // Zeitpunkte der Marken in ms: aus der Aufnahme, sonst nach der Stelle im Text
  function marken(id, dauer) {
    const roh = TEXTE[id].text, fest = (AUFNAHME[id] || {}).marken || {}, m = {};
    for (const x of roh.matchAll(/\{([a-z]+)\}/g)) m[x[1]] = fest[x[1]] != null ? fest[x[1]] : Math.round(dauer * nackt(roh.slice(0, x.index)).length / text(id).length);
    return m;
  }
  let jetzt = null;
  function still() { if (jetzt) { try { jetzt.pause(); } catch (e) { } jetzt = null; } }
  // Startet eine Sprechblase und meldet über da(dauer), wie lange sie dauert. Fehlt die Datei oder darf der Browser nicht abspielen, gilt die Schätzung.
  function starte(id, da) {
    still(); const A = AUFNAHME[id]; let fertig = false; const los = ms => { if (!fertig) { fertig = true; da(ms); } };
    if (!A || typeof Audio === 'undefined') return los(schaetze(id));
    try {
      const a = new Audio(A.datei); jetzt = a; a.preload = 'auto';
      a.addEventListener('playing', () => los(isFinite(a.duration) && a.duration > 0 ? a.duration * 1000 + 120 : schaetze(id)));
      a.addEventListener('error', () => los(schaetze(id)));
      const p = a.play(); if (p && p.catch) p.catch(() => los(schaetze(id)));
      setTimeout(() => los(schaetze(id)), 1200);
    } catch (e) { los(schaetze(id)); }
  }
  window.STIMME = { TEXTE, AUFNAHME, text, schaetze, marken, starte, still };
})();
