// Landkarte über den ganzen Bildschirm (Lehrkraft 18.12.2026, Skizze + Sprachnachricht + Prototyp „Weltkarte“):
// Im Zimmer auf die Landkarte an der Wand tippen → die Karte geht über den ganzen Bildschirm auf. Man sieht, wo welches
// Kapitel liegt: links das Katzendorf, oben am Meer der Mäusehafen, rechts die Katzenarena, dann weiter in Schleifen bis
// zum Großen Katzenturnier. Tipp auf einen Ort → direkt der Lernpfad dieses Kapitels (Katzendorf: die Dorfkarte).
// Die Kapitelseite zeigt die Pflichtstationen als Steine auf einem Weg, die freiwilligen am Seitenweg.
// Freischaltung, Sterne und Orden kommen unverändert aus der App.
(function () {
  const CA = window.CatAttack;
  if (!CA || !CA.intern) return;
  const I = CA.intern, $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const SYMBOL = ['🏡', '🐭', '🏟️', '👑', '🏰', '☕', '🗼', '🪜', '🏯', '🐟', '🎪', '🔭', '🌲', '⛺', '🏆'];
  const kurzName = n => (n === 'Das Große Katzenturnier' ? 'Großes Katzenturnier' : n.replace(/^(Das|Der|Die) /, ''));

  // ---------- Lagen der Orte ----------
  // Quer (Tablet, Computer): wie im Prototyp, Fläche 1180 × 756
  const QUER = { w: 1180, h: 756, pos: [[140, 266], [370, 151], [600, 271], [820, 161], [1045, 241], [1010, 426], [790, 376], [575, 466], [355, 391], [145, 496], [300, 651], [525, 651], [750, 601], [955, 651], [1075, 546]],
    baeume: [[250, 336], [270, 366], [470, 236], [700, 196], [930, 336], [1120, 356], [220, 556], [420, 536], [660, 526], [870, 516], [1150, 696], [60, 636], [660, 706], [40, 366], [480, 356]],
    meer: 'M0 0 H1180 V32 Q1060 86 900 54 Q760 28 640 76 Q520 118 400 86 Q300 58 220 86 Q120 118 0 76 Z', meerText: [600, 28] };
  // Hochkant (Handy): drei Orte je Reihe in Schlangenlinien, Fläche 600 × 1060
  const HOCH = (() => {
    const pos = [];
    for (let i = 0; i < 15; i++) { const r = Math.floor(i / 3), c = i % 3, cc = r % 2 ? 2 - c : c; pos.push([110 + cc * 190, 175 + r * 200 + (c === 1 ? -30 : 0)]); }
    return { w: 600, h: 1060, pos, baeume: [[300, 300], [40, 260], [560, 470], [300, 690], [40, 680], [560, 880], [300, 1020], [200, 560]],
      meer: 'M0 0 H600 V40 Q500 90 380 60 Q270 34 180 74 Q90 104 0 70 Z', meerText: [300, 30] };
  })();
  function kurve(pts) { // weiche Kurve durch alle Orte
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(0)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(0)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(0)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(0)} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  function ortStand(ci) {
    const ch = CA.KAPITEL[ci], n = CA.naechsteStation();
    const fertig = CA.kapitelGeschafft(ch), offen = CA.kapitelOffen(ci), jetzt = !!n && n.ci === ci;
    const orden = (window.ORDEN || []).some(o => o.kap === ch.id), pokal = ci === CA.KAPITEL.length - 1;
    return { fertig, offen, jetzt, gold: I.kapitelGold(ch), zeile: fertig ? (pokal ? '🏆 Pokal' : orden ? '✓ Orden' : '✓ geschafft') : jetzt ? 'Hier geht’s weiter' : offen ? 'offen' : '🔒' };
  }
  const fellFarbe = () => { const v = (window.KAETZCHEN || []).find(k => k.id === (CA.progress().kaetzchen || {}).variante); return v ? (v.id === 'sw' ? '#2e2a2a' : v.farbe) : '#C66A35'; };
  const KATZE = f => `<svg width="52" height="52" viewBox="0 0 58 58" aria-hidden="true"><path d="M10 26 L8 6 L24 16 Z M48 26 L50 6 L34 16 Z" fill="${f}" stroke="#4A2A14" stroke-width="2.5" stroke-linejoin="round"/><circle cx="29" cy="32" r="20" fill="${f}" stroke="#4A2A14" stroke-width="2.5"/><ellipse cx="29" cy="40" rx="11" ry="8" fill="#F4D6B8"/><circle cx="22" cy="30" r="3" fill="#2E2A2A"/><circle cx="36" cy="30" r="3" fill="#2E2A2A"/><path d="M27 37 L31 37 L29 40 Z" fill="#8E4520"/></svg>`;

  // ---------- Die Karte ----------
  function karteHtml(L) {
    const pts = L.pos, d = kurve(pts);
    let s = `<svg class="wk-boden" width="${L.w}" height="${L.h}" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true"><rect width="${L.w}" height="${L.h}" fill="#EAF0D8"/>
      <path d="${L.meer}" fill="#9FC3D9"/><text x="${L.meerText[0]}" y="${L.meerText[1]}" font-weight="800" font-size="20" fill="#2F5A78" text-anchor="middle">Großes Katzenmeer</text>
      ${L.baeume.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#9DBB7E"/><circle cx="${x + 10}" cy="${y + 6}" r="12" fill="#86AA66"/><rect x="${x - 2}" y="${y + 10}" width="5" height="12" fill="#8E6A45"/>`).join('')}
      <path d="${d}" fill="none" stroke="#C9A46E" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F0DDB4" stroke-width="22" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#A8542A" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".55"/></svg>`;
    let katze = null;
    CA.KAPITEL.forEach((ch, ci) => {
      const [x, y] = pts[ci], O = ortStand(ci);
      if (O.jetzt) katze = [x, y];
      const cls = ['wk-ort', O.fertig ? 'fertig' : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.gold ? 'gold' : ''].join(' ');
      s += `<button type="button" class="${cls}" data-ort="${ci}" aria-label="${esc(ch.titel + ': ' + ch.name + ', ' + O.zeile.replace(/^[^A-Za-zÄÖÜäöüß]+/, ''))}" style="left:${x - 46}px;top:${y - 46}px">${SYMBOL[ci] || '🐾'}</button>
        <span class="wk-schild${O.offen ? '' : ' zu'}" style="left:${x - 90}px;top:${y + 52}px"><b>${esc(kurzName(ch.name))}</b><small class="${O.fertig ? 'ok' : O.jetzt ? 'weiter' : ''}">${O.zeile}</small></span>`;
    });
    if (!katze && CA.kapitelGeschafft(CA.KAPITEL[CA.KAPITEL.length - 1])) katze = pts[pts.length - 1];
    if (katze) s += `<span class="wk-katze" aria-hidden="true" style="left:${katze[0] + 30}px;top:${katze[1] - 92}px">${KATZE(fellFarbe())}</span>`;
    return s;
  }
  // in den Platzhalter #weltkarte der Landkarte zeichnen (von showHome aufgerufen)
  function zeichne(opts = {}) {
    const el = $('#weltkarte'); if (!el) return;
    const B = el.clientWidth || 1180, H = Math.max(420, (window.innerHeight || 820) - (el.getBoundingClientRect ? Math.max(0, el.getBoundingClientRect().top) : 64) - 8);
    const L = B / H < 0.85 ? HOCH : QUER, s = Math.min(B / L.w, H / L.h, 1.25);
    el.style.height = Math.round(L.h * s) + 'px';
    el.innerHTML = `<div class="wk-flaeche${opts.zoom ? ' wk-zoom' : ''}" style="width:${L.w}px;height:${L.h}px;transform:scale(${s});left:${Math.max(0, (B - L.w * s) / 2)}px">${karteHtml(L)}</div><div class="wk-hinweis" id="wk-hinweis" aria-live="polite" hidden></div>`;
    el.dataset.lage = L === HOCH ? 'hoch' : 'quer';
    el.querySelectorAll('.wk-ort').forEach(b => b.addEventListener('click', () => ortTippen(+b.dataset.ort, b)));
  }
  let hinweisUhr = null;
  function hinweis(text) {
    const h = $('#wk-hinweis'); if (!h) return;
    h.textContent = text; h.hidden = false; clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => { h.hidden = true; }, 2800);
  }
  function ortTippen(ci, b) {
    if (!CA.kapitelOffen(ci)) {
      if (b) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); }
      return hinweis(`${CA.KAPITEL[ci].name} ist noch zu. Erst ${CA.KAPITEL[ci - 1].name.replace(/^(Das|Der|Die) /, m => ({ 'Das ': 'das ', 'Der ': 'den ', 'Die ': 'die ' })[m])} schaffen!`);
    }
    if (ci === 0 && CA.katzendorf) return CA.katzendorf.dorf();
    kapitel(ci);
  }

  // ---------- Kapitelseite: der Lernpfad eines Kapitels ----------
  function kapitel(ci) {
    const ch = CA.KAPITEL[ci], app = $('#app');
    app.classList.remove('station-view', 'kd-view'); app.classList.add('wk-view');
    const O = ortStand(ci), K = ch.stationen;
    const fertig = K.filter(st => CA.starsOf(st.id) > 0).length, summe = I.sterneKapitel(ch);
    app.innerHTML = `<div class="wk-kapitel"><div class="kd-kopf"><button class="btn kd-zurueck" id="wk-zurueck">‹ Landkarte</button><div class="kd-titel">${ch.titel} · ${esc(kurzName(ch.name))}</div><div class="kd-summe">⭐ ${summe} von ${K.length * 3}</div></div>
      <div class="wk-held"><span class="wk-held-symbol" aria-hidden="true">${SYMBOL[ci] || '🐾'}</span><div><h1>${esc(ch.name)}</h1><p>${esc(ch.untertitel)} · ${fertig} von ${K.length} Stationen${O.fertig ? ' · ' + O.zeile : ''}</p></div></div>
      <div class="wk-pfad-rahmen"><div class="wk-pfad" id="wk-pfad"></div><aside class="wk-seite" id="wk-seite"></aside></div>
      <div class="tools wk-werkzeuge"><button class="linkbtn" id="wk-geschichte">📖 Geschichte ansehen</button></div></div>`;
    $('#wk-zurueck').addEventListener('click', () => CA.showHome());
    $('#wk-geschichte').addEventListener('click', async () => { await I.showScene(ch.id, 'start'); if (CA.kapitelGeschafft(ch)) { await I.showScene(ch.id, 'vorPruefung'); await I.showScene(ch.id, 'ende'); } });
    pfad(ci);
    window.scrollTo(0, 0);
  }
  function pfad(ci) {
    const ch = CA.KAPITEL[ci], K = ch.stationen, el = $('#wk-pfad'), seite = $('#wk-seite');
    const chOffen = CA.kapitelOffen(ci);
    const haupt = [], bonus = [];
    let naechste = -1;
    K.forEach((st, i) => {
      const n = CA.starsOf(st.id), offen = chOffen && I.unlocked(ch, i), frei = I.uebersprungen(ch, i);
      if (naechste < 0 && offen && !n && !st.bonus && !frei) naechste = i;
      (st.bonus ? bonus : haupt).push({ st, i, n, offen, frei });
    });
    const B = el.clientWidth || (el.parentNode && el.parentNode.clientWidth - 32) || 860, sp = B >= 820 ? 5 : B >= 560 ? 4 : 3, colW = B / sp, rowH = 150;
    const pts = haupt.map((_, j) => { const r = Math.floor(j / sp), c = j % sp, cc = r % 2 ? sp - 1 - c : c; return [Math.round(colW * (cc + 0.5)), 52 + r * rowH]; });
    const h = pts.length ? pts[pts.length - 1][1] + 110 : 120;
    const d = pts.length ? 'M' + pts.map(p => p.join(' ')).join(' L') : '';
    let s = `<svg class="wk-pfad-weg" width="${B}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="#C9A46E" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#F0DDB4" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    let nr = 0;
    haupt.forEach((H, j) => {
      const [x, y] = pts[j]; nr++;
      const cls = ['wk-stein', H.n ? 'fertig' : '', H.offen ? '' : 'zu', H.i === naechste ? 'jetzt' : '', H.st.boss ? 'boss' : ''].join(' ');
      const inhalt = H.offen ? (H.st.boss ? '★' : nr) : '🔒';
      s += `<button type="button" class="${cls}" data-i="${H.i}" aria-label="${esc(nr + '. ' + H.st.titel)}${H.offen ? '' : ' (noch zu)'}" style="left:${x - 32}px;top:${y - 32}px">${inhalt}</button>
        <span class="wk-stein-name" style="left:${x - colW / 2 + 4}px;top:${y + 38}px;width:${colW - 8}px">${esc(H.st.titel)}${H.frei && !H.n ? '<small>freiwillig</small>' : ''}${H.n ? `<i>${'★'.repeat(H.n)}</i>` : ''}</span>`;
    });
    el.style.height = h + 'px'; el.innerHTML = s;
    seite.innerHTML = bonus.length ? `<b class="wk-seite-titel">Seitenweg · freiwillig</b>` + bonus.map(H => `<button type="button" class="wk-bonus${H.n ? ' fertig' : ''}${H.offen ? '' : ' zu'}" data-i="${H.i}">+ ${esc(H.st.titel)}${H.n ? ` <i>${'★'.repeat(H.n)}</i>` : H.offen ? '' : ' 🔒'}</button>`).join('') : '';
    seite.hidden = !bonus.length;
    document.querySelectorAll('.wk-kapitel [data-i]').forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('zu')) { b.classList.remove('wackeln'); void b.offsetWidth; b.classList.add('wackeln'); return; }
      CA.openStation(ci, +b.dataset.i);
    }));
  }
  let uhr = null;
  window.addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(() => { if ($('#weltkarte')) zeichne(); }, 150); });

  CA.weltkarte = { zeichne, kapitel, ortTippen, SYMBOL, QUER, HOCH };
})();
