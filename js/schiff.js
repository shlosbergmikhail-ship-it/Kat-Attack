// ===== Flosses Schiff (Johannes 25.12.2026) =====
// Bonus im Mäusehafen „Flosses fleißige Matrosen“: 20 freiwillige Stufen (5 Figuren mal 4). Die ersten drei bauen je ein Stück an
// Flosses Schiff, mit der vierten geht der Matrose selbst an Bord (Mike 27.12.). Gezeigt wird nur, was schon in den Sternen steht: Hier wird nichts gespeichert.
//   SCHIFF.bild(n)    das Schiff in seinem Bauzustand (Karte und Fenster), n = { turm: 0..4, laeufer: …, dame: …, springer: …, bauer: … }
//   SCHIFF.zeige(o)   Fenster mit Schiff und Matrosen. o = { name, figuren: [{ name, da, von, auf, sterne }], waehle(k), zu() }
(function () {
  'use strict';
  const ART = [['turm', 'R', 'Mast'], ['laeufer', 'B', 'Segel'], ['dame', 'Q', 'Steuerrad'], ['springer', 'N', 'Ladung'], ['bauer', 'P', 'Putzen']];
  const SATZ = {
    turm: ['Hau ruck! Der Mast wächst.', 'Noch ein Stück, dann steht der Mast!', 'Der Mast steht!', 'Der Turm kommt an Bord!'],
    laeufer: ['Das Segel geht hoch!', 'Weiter so! Das halbe Segel hängt.', 'Das Segel ist oben!', 'Der Läufer kommt an Bord!'],
    dame: ['Das Steuerrad ist da!', 'Jetzt hat das Steuerrad auch Speichen.', 'Das Steuerrad ist fertig!', 'Die Dame kommt an Bord!'],
    springer: ['Die erste Kiste ist an Bord!', 'Noch eine Kiste! Wer trägt den Fisch?', 'Die Ladung ist komplett!', 'Der Springer hüpft an Bord!'],
    bauer: ['Schrubb, schrubb! Der erste Dreck ist weg.', 'Schon fast sauber!', 'Alles blitzblank!', 'Der Bauer kommt an Bord!']
  };
  const OHNE_MAST = 'Das Segel liegt bereit. Jetzt brauchen wir noch den Mast!';
  const img = (name, cls = '') => `<img class="${cls}" src="bilder/${name}.webp?v=${/^flosse/.test(name) ? 3 : /^schiff|^matrose/.test(name) ? 3 : 1}" alt="" draggable="false">`;
  // Solange der Mast nicht steht, liegt das Segel gerollt an Deck: je Stufe eine Rolle mehr
  const ROLLE = (n, neu) => `<svg class="sf-rolle${neu ? ' sf-neu' : ''}" viewBox="0 0 830 664" aria-hidden="true">${[[318, 424], [330, 400], [342, 376]].slice(0, n).map(([x, y]) =>
    `<g transform="translate(${x} ${y})"><rect width="150" height="26" rx="13" fill="#FFF3CF" stroke="#3A1808" stroke-width="5"/><path d="M34 2.500h24v21H34zM92 2.500h24v21H92z" fill="#4F7DB0"/><rect width="150" height="26" rx="13" fill="none" stroke="#3A1808" stroke-width="5"/></g>`).join('')}</svg>`;
  // Algen und Schlamm auf dem Rumpf: drei Flecken, je Stufe verschwindet einer
  const FLECK = ['<path d="M112 520q30-26 66-10 38-16 62 12 26 6 18 30-6 22-30 18-10 22-36 12-30 14-48-8-34 2-40-22-4-22 8-32z"/><circle cx="96" cy="570" r="9"/><circle cx="262" cy="585" r="8"/>',
    '<path d="M458 548q26-28 60-14 34-18 58 8 30 2 26 28-2 24-30 20-16 20-42 8-28 14-46-8-32-2-34-22-2-14 8-20z"/><circle cx="440" cy="596" r="8"/><circle cx="604" cy="530" r="8"/>',
    '<path d="M286 588q22-20 50-8 34-12 54 8 22 6 14 24-10 18-34 12-20 12-42 2-28 6-42-12-12-16 0-26z"/><path d="M640 494q20-16 44-4 28-6 36 14 6 22-20 24-18 14-38 2-26 0-30-18-2-12 8-18z"/>'];
  const DRECK = n => n >= 3 ? '' : `<svg class="sf-dreck" viewBox="0 0 830 664" aria-hidden="true"><g fill="#5E6B34" stroke="#39421D" stroke-width="4" stroke-linejoin="round" opacity=".88">${FLECK.slice(n).join('')}</g></svg>`;
  const GLANZ = '<svg class="sf-glanz" viewBox="0 0 830 664" aria-hidden="true"><g fill="#FFFDF0">' + [[150, 540, 1], [330, 590, .7], [560, 560, 1], [690, 505, .75]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-26Q4-4 26 0 4 4 0 26-4 4-26 0-4-4 0-26z"/>`).join('') + '</g></svg>';
  // Johannes 30.12.: Wenn ein Stück dazukommt, arbeitet die passende Maus sichtbar mit (nur im Fenster). Der Bauer schrubbt außen auf einem Brett.
  const ARBEIT = f => `<span class="sf-arbeit a-${f}">${f === 'bauer' ? '<svg class="sf-brett" viewBox="0 0 200 330" aria-hidden="true"><path d="M22 0V300M178 0V300" stroke="#4A1C08" stroke-width="8"/><path d="M22 0V300M178 0V300" stroke="#A9743A" stroke-width="4"/><rect x="4" y="296" width="192" height="22" rx="6" fill="#B5682B" stroke="#4A1404" stroke-width="5"/></svg>' : ''}${img('matrose-' + f + '-arbeit')}${f === 'turm' ? '<i class="sf-funke"></i>' : f === 'bauer' ? '<i class="sf-schaum"></i><i class="sf-schaum"></i><i class="sf-schaum"></i>' : ''}</span>`;
  function bild(n, neu, arbeit) {
    const d = f => Math.min(3, n[f]), an = f => n[f] >= 4, k = f => (neu === f && !an(f) ? 'sf-neu' : ''), M = d('turm'), S = d('laeufer'), mannschaft = ART.some(a => an(a[0])), A = arbeit && neu && !an(neu) ? neu : '';
    return `<span class="sf-schiff" aria-hidden="true">${M ? img('schiff-mast-' + M, k('turm')) : ''}${S && M >= 3 ? img('schiff-segel', `sf-segel s${S} ${k('laeufer') || k('turm')}`) : ''}${S && M < 3 ? ROLLE(S, neu === 'laeufer') : ''}`
      + `${img('flosse-pfeife', 'sf-flosse')}${mannschaft ? `<span class="sf-crew">${ART.map(a => (an(a[0]) ? img('matrose-' + a[0] + (a[0] === 'dame' ? '-arbeit' : ''), neu === a[0] ? 'sf-neu' : '') : '<i></i>')).join('')}</span>` : ''}`
      + `${n.springer ? img('schiff-kiste-' + d('springer'), k('springer')) : ''}${n.dame ? img('schiff-rad-' + d('dame'), k('dame')) : ''}${A && A !== 'bauer' ? ARBEIT(A) : ''}${img('schiff-rumpf')}${DRECK(n.bauer)}${n.bauer >= 3 ? GLANZ : ''}${A === 'bauer' ? ARBEIT(A) : ''}</span>`;
  }
  const zaehle = fig => Object.fromEntries(ART.map((a, i) => [a[0], fig[i] ? Math.min(4, fig[i].da) : 0]));
  const summe = n => Object.values(n).reduce((a, b) => a + b, 0);
  let zuletzt = null; // Bauzustand beim letzten Blick aufs Schiff: Nur was seitdem dazukam, wird als neu gezeigt
  function zeige(o) {
    const n = zaehle(o.figuren), alt = zuletzt, plus = alt ? ART.map(a => a[0]).find(f => n[f] > alt[f]) : null, fertig = summe(n) === 20, fahrt = fertig && !!plus; zuletzt = n;
    // Drei Stufen am Stück geschafft: Das Teil wächst nacheinander, Stück für Stück
    const schritte = plus ? Array.from({ length: n[plus] - alt[plus] }, (_, i) => ({ ...n, [plus]: alt[plus] + 1 + i })) : [n], wort = z => (plus === 'laeufer' && z.turm < 3 && z.laeufer < 4 ? OHNE_MAST : SATZ[plus][z[plus] - 1]);
    const satz = fahrt ? 'Leinen los! Danke, ihr fleißigen Matrosen!' : fertig ? 'Mein Schiff ist startklar! Mit wem willst du noch einmal üben?'
      : plus ? wort(n) : summe(n) ? 'Willkommen zurück an Bord! Wem hilfst du jetzt?' : 'Mein Schiff soll in See stechen! Welchem Matrosen hilfst du?';
    const e = document.createElement('div'); e.className = 'overlay sf-fenster';
    e.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${o.name}"><h3>${o.name}</h3><p class="sf-satz" role="status">${schritte.length > 1 ? wort(schritte[0]) : satz}</p>
      <div class="sf-szene${fahrt && schritte.length === 1 ? ' fahrt' : ''}"><div class="sf-boot">${bild(schritte[0], plus, true)}<i class="sf-kiel"></i></div><i class="sf-wellen"></i></div>
      <div class="sf-steg">${o.figuren.map((f, k) => { const a = ART[k];
        return `<button type="button" class="sf-matrose${f.da >= f.von ? ' fertig' : ''}" data-figur="${k}"${f.auf ? '' : ' disabled'} aria-label="${f.name}: ${a[2]}, ${f.da} von ${f.von} geschafft${f.auf ? '' : ' (noch zu)'}">${img('matrose-' + a[0])}<span class="sf-stein" aria-hidden="true">${f.auf ? `<img src="${(window.PIECE_IMG || {})[a[1]] || ''}" alt="">` : '🔒'}</span><b>${f.name}</b><small>${a[2]}</small><span class="sf-punkte" aria-hidden="true">${Array.from({ length: f.von }, (_, i) => `<i class="${i < f.da ? 'da' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>
      <button class="btn" data-zu="1">Zurück zur Karte</button></div>`;
    e.addEventListener('click', ev => { const b = ev.target.closest('[data-figur],[data-zu]'); if (!b && ev.target !== e) return; if (b && b.disabled) return; e.remove(); if (b && b.dataset.figur != null) o.waehle(+b.dataset.figur); else if (o.zu) o.zu(); });
    schritte.slice(1).forEach((z, i) => setTimeout(() => { if (!e.isConnected) return; const zu = i + 2 === schritte.length;
      e.querySelector('.sf-boot').innerHTML = bild(z, plus, true) + '<i class="sf-kiel"></i>'; e.querySelector('.sf-satz').textContent = zu ? satz : wort(z); if (fahrt && zu) e.querySelector('.sf-szene').classList.add('fahrt'); }, 2100 * (i + 1)));
    // Johannes 30.12.: Schiff antippen → alles, was schon geschafft ist, wird im Zeitraffer noch einmal gebaut; ist es fertig, fährt es danach los
    const szene = e.querySelector('.sf-szene'), warte = ms => new Promise(r => setTimeout(r, ms)); let film = schritte.length > 1 || fahrt;
    if (film) setTimeout(() => { film = false; szene.classList.remove('fahrt'); }, 2100 * (schritte.length - 1) + (fahrt ? 10500 : 2100));
    if (summe(n)) { szene.classList.add('antippbar'); szene.setAttribute('role', 'button'); szene.setAttribute('tabindex', '0'); szene.setAttribute('aria-label', 'Schiff: noch einmal beim Bauen zusehen'); }
    const zeitraffer = async () => {
      if (film || !summe(n)) return; film = true; szene.classList.remove('fahrt', 'antippbar'); const boot = e.querySelector('.sf-boot'), S = e.querySelector('.sf-satz'), z = { turm: 0, laeufer: 0, dame: 0, springer: 0, bauer: 0 };
      const male = f => { boot.innerHTML = bild({ ...z }, f, true) + '<i class="sf-kiel"></i>'; };
      male(''); S.textContent = 'Alle Mäuse an Deck! Wir bauen das Schiff noch einmal.'; await warte(900);
      for (const [f] of ART) for (let i = 1; i <= Math.min(3, n[f]); i++) { if (!e.isConnected) return; z[f] = i; male(f); await warte(i === Math.min(3, n[f]) ? 1500 : 900); }
      if (!e.isConnected) return; Object.assign(z, n); male(''); S.textContent = fertig ? 'Leinen los!' : satz; if (fertig) { await warte(500); szene.classList.add('fahrt'); await warte(10500); szene.classList.remove('fahrt'); S.textContent = satz; }
      film = false; szene.classList.add('antippbar');
    };
    szene.addEventListener('click', zeitraffer); szene.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); zeitraffer(); } });
    document.body.appendChild(e); const b = e.querySelector('.sf-matrose:not([disabled]):not(.fertig)') || e.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true });
  }
  window.SCHIFF = { bild, zeige, zaehle };
})();
