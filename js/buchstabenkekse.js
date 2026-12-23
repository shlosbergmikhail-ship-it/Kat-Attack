// Von einem Claude-Kollegen gebaut, von der Lehrkraft am 21.12.2026 mitgebracht: ersetzt im Springer-Land die Pferdeäpfel.
// ===== Brezels Buchstabenkekse =====
// Springer-Spiel: Buchstabenkekse der Reihe nach einsammeln, bis das Wort fertig ist. Kein Gegner, keine Uhr.
// Zwischensprünge auf jedes Feld sind erlaubt. Landet das Pferd auf dem gesuchten Buchstaben, wird der Keks eingesammelt.
// Drei Wörter mit immer weniger Hilfe:
//   Wort 1: Sprungpunkte und leuchtender Buchstabe; der erste Keks liegt genau einen Sprung entfernt
//   Wort 2: leuchtender Buchstabe; Sprungpunkte nur auf Wunsch („Sprünge zeigen“)
//   Wort 3: Wort nur gehört, keine Punkte, kein Leuchten
// „Wort hören“ und „Tipp“ gibt es immer. Zwischensprünge gelten nie als Fehler.
// Regeln (oben) laufen im Browser und in Node, die Station (unten) nutzt nur ctx und Board wie die übrigen Stationen.
(function (root) {
  'use strict';
  const SPR = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  // Hier eigene Wörter eintragen: Großbuchstaben, 3 bis 5 Buchstaben, je Runde eine Liste
  const WOERTER = [
    ['HEU', 'RAD', 'HUT', 'TOR'],
    ['MAUS', 'TURM', 'DAME', 'MIRA', 'MATT', 'BROT'],
    ['KATZE', 'FISCH', 'STALL', 'PFERD', 'BAUER', 'BARON', 'PFOTE']
  ];
  const JE = 3;        // so oft liegt jeder Buchstabe auf dem Brett (kommt er im Wort doppelt vor: einer mehr)
  const MAX_WEG = 10;  // längster erlaubter kürzester Weg für ein Wort
  const MAX_LEICHT = 6; // dasselbe für das erste Wort

  function spruenge(q) {
    const out = [];
    for (const [df, dr] of SPR) { const f = (q & 7) + df, r = (q >> 3) + dr; if (f >= 0 && f < 8 && r >= 0 && r < 8) out.push(r * 8 + f); }
    return out;
  }
  // Kürzester Weg für den Rest des Wortes. Eingesammelte Kekse sind weg (wichtig bei STALL), darum Breitensuche über
  // den ganzen Zustand: Feld, Stelle im Wort und die eingesammelten Kekse doppelter Buchstaben.
  function weg(wort, kekse, pferd, k) {
    const doppelt = c => wort.indexOf(c) !== wort.lastIndexOf(c);
    const key = z => z.q + '|' + z.k + '|' + z.weg.join();
    let vorn = [{ q: pferd, k, weg: [], vor: null }]; const gesehen = new Set([key(vorn[0])]);
    while (vorn.length) {
      const next = [];
      for (const z of vorn) for (const q of spruenge(z.q)) {
        const treffer = kekse[q] === wort[z.k] && !z.weg.includes(q);
        const n = { q, k: z.k + (treffer ? 1 : 0), weg: treffer && doppelt(kekse[q]) ? z.weg.concat(q).sort((a, b) => a - b) : z.weg, vor: z };
        if (n.k === wort.length) { const pfad = []; for (let x = n; x.vor; x = x.vor) pfad.unshift(x.q); return pfad; }
        const s = key(n); if (!gesehen.has(s)) { gesehen.add(s); next.push(n); }
      }
      vorn = next;
    }
    return null;
  }
  // Brett auslosen: nur Buchstaben des Wortes, Rest leer; der kürzeste Weg ist nicht zu leicht und nicht zu lang
  // leicht (erstes Wort): kürzerer Weg, und der kürzeste Weg beginnt mit einem Sprung direkt auf den ersten Buchstaben
  function start(wort, leicht = false, rnd = Math.random) {
    for (;;) {
      const felder = Array.from({ length: 64 }, (_, i) => i);
      for (let i = 63; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [felder[i], felder[j]] = [felder[j], felder[i]]; }
      const pferd = felder.pop(), kekse = {};
      for (const c of new Set(wort)) { const n = JE + wort.split(c).length - 2; for (let i = 0; i < n; i++) kekse[felder.pop()] = c; }
      const w = weg(wort, kekse, pferd, 0);
      if (w && w.length > wort.length && w.length <= (leicht ? MAX_LEICHT : MAX_WEG) && (!leicht || kekse[w[0]] === wort[0])) return { wort, kekse, pferd, k: 0, spruenge: 0, kurz: w.length };
    }
  }
  function springe(s, nach) {
    if (!spruenge(s.pferd).includes(nach)) return null;
    const n = { ...s, kekse: { ...s.kekse }, pferd: nach, spruenge: s.spruenge + 1, treffer: s.kekse[nach] === s.wort[s.k] };
    if (n.treffer) { delete n.kekse[nach]; n.k++; }
    return n;
  }
  const fertig = s => s.k === s.wort.length;
  // Sterne nach überzähligen Sprüngen in allen Runden zusammen: im Schnitt bis 2 pro Wort 3 Sterne, bis 5 pro Wort 2
  const sterne = (zuViel, runden = 3) => (zuViel <= 2 * runden ? 3 : zuViel <= 5 * runden ? 2 : 1);
  // Name des Kätzchens dazunehmen, wenn er 3 bis 5 Buchstaben hat (Mimi kommt zu den Wörtern mit 4 Buchstaben)
  function mitName(listen, name) {
    const n = String(name || '').trim().toUpperCase();
    return /^[A-ZÄÖÜ]{3,5}$/.test(n) ? listen.map(L => (L[0].length === n.length && !L.includes(n) ? L.concat(n) : L)) : listen;
  }
  const API = { WOERTER, mitName, spruenge, weg, start, springe, fertig, sterne };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.Buchstabenkekse = API;

  // ---------- Station ----------
  const CA = root.CatAttack; if (!CA) return;
  const KEKS = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2.5c3 0 4 2 6.700 2.700s5-.2 6.800 2 .8 4.400 2 6.800 3 3.300 2.500 6-2.700 3.500-3 6.200.3 5-2 6.800-4.300.6-6.800 1.900S23 37.500 20 37.500s-4-2-6.400-2.700-5 .3-6.900-2-.6-4.300-1.800-6.700S2 23 2 20s2.200-3.600 2.900-6.200-.2-4.900 1.900-6.600 4.400-.7 6.800-1.900S17 2.500 20 2.500z" fill="#f3cf8e" stroke="#7a4a1e" stroke-width="1.800"/><circle class="rd" cx="20" cy="20" r="14.200"/><ellipse class="gl" cx="14" cy="9.500" rx="5" ry="2.200" transform="rotate(-24 14 9.500)"/><circle class="kr" cx="8.500" cy="16" r="1.500"/><circle class="kr" cx="31" cy="13" r="1.600"/><circle class="kr" cx="32" cy="26" r="1.400"/><circle class="kr" cx="10" cy="28" r="1.600"/><circle class="kr" cx="21" cy="34" r="1.400"/></svg>';
  const kannVorlesen = () => 'speechSynthesis' in root && typeof SpeechSynthesisUtterance !== 'undefined';
  function sprich(wort) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(wort.charAt(0) + wort.slice(1).toLowerCase()); u.lang = 'de-DE'; u.rate = 0.8;
      const v = speechSynthesis.getVoices().find(x => /^de/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* Vorlesen nicht möglich: „Wort zeigen“ hilft */ }
  }
  let letzte = null; // Bretter und Sprünge des letzten Durchgangs, für die Revanche (nur in dieser Sitzung)
  CA.TYPES = CA.TYPES || {};
  CA.TYPES.kekse = (ctx, st) => {
    const b = ctx.board, listen = mitName(st.woerter || WOERTER, CA.progress && (CA.progress().kaetzchen || {}).name), N = listen.length;
    let s, anfang, runde = 0, busy = false, sichtbar = true, zuViel = 0, gesamt = 0, kurz = 0, farbtipp = false, punkte = true, fehl = 0, revanche = null;
    const bretter = [];
    const gesucht = () => s.wort[s.k];

    function wortzeile() {
      const teile = [...s.wort].map((c, i) => {
        const da = i < s.k, jetzt = i === s.k;
        return `<span class="bk-teil${da ? ' da' : jetzt ? ' jetzt' : ''}">${da || sichtbar ? c : '?'}</span>`;
      }).join('');
      const hoeren = kannVorlesen() ? '<button type="button" class="btn bk-hoeren">🔊 Wort hören</button>' : '';
      const sprungKnopf = runde === 1 && !punkte ? '<button type="button" class="btn bk-punkte">Sprünge zeigen</button>' : '';
      const zeigen = !sichtbar ? '<button type="button" class="btn bk-zeigen">Wort zeigen</button>' : '';
      const t = ctx.tray(`<div class="bk-wort" role="img" aria-label="${sichtbar ? 'Wort: ' + s.wort : 'Wort mit ' + s.wort.length + ' Buchstaben'}">${teile}</div>${hoeren || zeigen || sprungKnopf ? `<div class="bk-knoepfe">${hoeren}${zeigen}${sprungKnopf}</div>` : ''}`);
      const h = t.querySelector('.bk-hoeren'); if (h) h.addEventListener('click', () => sprich(s.wort));
      const p = t.querySelector('.bk-punkte'); if (p) p.addEventListener('click', () => { punkte = true; draw(); });
      const z = t.querySelector('.bk-zeigen'); if (z) z.addEventListener('click', () => { sichtbar = true; draw(); if (!fertig(s)) ctx.say(`Das Wort heißt ${s.wort}. Jetzt kommt das ${gesucht()}.`); });
    }
    function draw() {
      const labels = {}, marks = {}, ziele = busy || !punkte ? [] : spruenge(s.pferd);
      for (const [q, c] of Object.entries(s.kekse)) { // „unter“: Pferd steht auf dem Keks, er liegt dann klein in der Ecke
        const hell = runde < 2 && c === gesucht();
        labels[q] = `<span class="bk-keks${hell ? ' hell' : ''}${ziele.includes(+q) ? ' nah' : ''}${+q === s.pferd ? ' unter' : ''}">${KEKS}<b>${c}</b></span>`;
      }
      ziele.forEach(q => { if (!s.kekse[q]) marks[q] = 'dot'; });
      b.set({ pieces: [{ id: 1, p: 'N', sq: s.pferd }], items: {}, marks, labels });
      ctx.counter(`Wort ${runde + 1}/${N} · ${s.spruenge} ${s.spruenge === 1 ? 'Sprung' : 'Sprünge'}`);
      wortzeile();
    }
    const auftrag = () => ctx.say(!sichtbar ? 'Wie fängt das Wort an?' : `${runde === 1 && !punkte ? 'Jetzt ohne Punkte! ' : ''}Sammle ${s.wort}. Fang mit dem ${gesucht()} an!`);
    function nochmal() { ctx.bump(); s = anfang; busy = false; fehl = 0; draw(); auftrag(); } // gleiches Brett, neuer Versuch
    async function neu() {
      ctx.bump(); busy = true;
      if (revanche) anfang = revanche[runde];
      else {
        const alt = letzte ? letzte.bretter.map(x => x.wort) : [], neue = listen[runde].filter(w => !alt.includes(w)), L = neue.length ? neue : listen[runde];
        anfang = start(L[Math.floor(Math.random() * L.length)], runde === 0);
      }
      s = anfang; bretter[runde] = anfang; punkte = runde === 0; fehl = 0;
      sichtbar = !(runde === 2 && kannVorlesen()); draw();
      if (!sichtbar) {
        ctx.say('Hör gut zu!');
        const k = await ctx.overlay('<h3>Jetzt wird es knifflig!</h3><p>Brezel sagt dir das letzte Wort nur vor. Hör gut zu und sammle die Buchstaben, diesmal ohne Punkte.</p>', ['🔊 Anhören']);
        if (k < 0) return; sprich(s.wort);
      }
      busy = false; draw(); auftrag();
    }
    function wortFertig() {
      busy = true; sichtbar = true; zuViel += s.spruenge - s.kurz; gesamt += s.spruenge; kurz += s.kurz; draw();
      ctx.say(`${s.wort}! Das Wort ist fertig.`, 'good');
      if (runde + 1 < N) { runde++; ctx.later(neu, 1700); return; }
      const n = sterne(zuViel, N);
      const vorher = revanche && letzte ? letzte.gesamt : null;
      letzte = { bretter: bretter.slice(), gesamt: vorher == null ? gesamt : Math.min(vorher, gesamt) };
      const vergleich = vorher == null || vorher === gesamt ? '' : gesamt < vorher ? ` Dein bisher bestes Ergebnis war ${vorher}. Verbessert!` : ` Dein bestes Ergebnis bleibt ${vorher}.`;
      ctx.later(() => ctx.finish(n, (zuViel === 0 ? `Alle Wörter auf dem kürzesten Weg: ${gesamt} Sprünge. Besser geht es nicht!`
        : `Du hast ${gesamt} Sprünge gebraucht. Der kürzeste Weg hat ${kurz}.` + (n < 3 ? ' Überleg vor jedem Sprung: Komme ich von dort zum nächsten Buchstaben?' : '')) + vergleich, { revanche: zuViel > 0 }), 1300);
    }
    // Nur eine Figur: Tippen auf das Ziel reicht, Ziehen geht auch
    ctx.select(q => !busy && q === s.pferd, null, () => (busy ? -1 : s.pferd));
    b.on('select', () => { });
    b.on('move', (von, nach) => {
      if (busy) { draw(); return; }
      const n = springe(s, nach);
      if (!n) { fehl++; ctx.shake(); ctx.say('So springt das Pferd nicht. Zwei Felder gerade, eines zur Seite!' + (fehl > 1 && !punkte ? (runde === 1 ? ' „Sprünge zeigen“ hilft dir.' : ' „Tipp“ hilft dir.') : ''), 'bad'); draw(); return; }
      const c = s.kekse[nach], vorher = weg(s.wort, s.kekse, s.pferd, s.k).length; s = n; fehl = 0; b.clearArrows();
      if (fertig(s)) { wortFertig(); return; }
      draw();
      if (s.treffer) ctx.say(sichtbar ? `Das ${c}! Jetzt kommt das ${gesucht()}.` : `Das ${c} stimmt! Welcher Buchstabe kommt jetzt?`, 'good');
      else if (c) { // Zwischensprung auf einen anderen Keks: nie als Fehler behandeln; beim Hörwort den Buchstaben nicht verraten
        const gut = weg(s.wort, s.kekse, s.pferd, s.k).length < vorher, ziel = sichtbar ? `das ${gesucht()}` : `den ${s.k + 1}. Buchstaben`;
        ctx.say(gut ? `Guter Zwischensprung! Du suchst noch ${ziel}.` : `Du suchst noch ${ziel}.`);
      }
      else ctx.say(sichtbar ? `Weiter zum ${gesucht()}!` : 'Weiter zum nächsten Buchstaben!');
    });
    ctx.buttons({
      restart: () => { if (!busy) nochmal(); },
      tip: () => {
        if (busy) return;
        const w = weg(s.wort, s.kekse, s.pferd, s.k); b.clearArrows(); b.arrow(s.pferd, w[0], 'good', 2500);
        ctx.say(farbtipp ? 'Der grüne Pfeil zeigt einen guten Sprung.' : 'Der Springer wechselt bei jedem Sprung die Feldfarbe. Liegt der Keks auf der gleichen Farbe wie du, brauchst du mindestens zwei Sprünge.');
        farbtipp = true;
      }
    });
    (async () => {
      // Revanche auf denselben Brettern. Die Einzeldatei gibt ctx.revanche vor; im Spiel fragt die Station nach „Nochmal“ selbst
      let r = ctx.revanche;
      if (r === undefined && letzte) {
        const k = await ctx.overlay(`<h3>Noch einmal?</h3><p>Letztes Mal hast du ${letzte.gesamt} Sprünge gebraucht. Schaffst du es mit weniger?</p>`, ['Gleiche Bretter', 'Neue Wörter']);
        if (k < 0) return; r = k === 0;
      }
      if (r && letzte) revanche = letzte.bretter;
      neu();
    })();
  };
})(typeof window !== 'undefined' ? window : globalThis);
