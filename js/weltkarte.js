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
  const SYMBOL = CA.ORT_SYMBOL || {};
  const kurzName = n => (n === 'Das Große Katzenturnier' ? 'Großes Katzenturnier' : n.replace(/^(Das|Der|Die) /, ''));

  // ---------- Lagen der Orte (Lehrkraft 18.12.: Hauptweg zum Turnier, darunter der freiwillige Trainingsweg) ----------
  // Quer (Tablet, Computer): Fläche 1180 × 756. Hauptweg in der Reihenfolge der Kapitel, Trainingsorte nach Kennung.
  const QUER = { w: 1180, h: 756,
    haupt: { k1: [140, 266], k2: [370, 151], k3: [600, 271], k4: [820, 161], k5: [1045, 241], k5c: [1010, 421], k5b: [785, 381], k6: [560, 431], kl: [340, 411], k10: [125, 486] },
    training: { k5t: [1045, 618], k5d: [850, 640], k7: [650, 618], k8: [450, 640], k9: [270, 628] },
    zugang: [['k5b', 'k5d'], ['k6', 'k7']],
    baeume: [[250, 336], [470, 236], [700, 196], [930, 336], [1120, 356], [470, 520], [680, 500], [900, 520], [40, 366], [1150, 700], [40, 690]],
    meer: 'M0 0 H1180 V32 Q1060 86 900 54 Q760 28 640 76 Q520 118 400 86 Q300 58 220 86 Q120 118 0 76 Z', meerText: [600, 28], trainingText: [600, 742] };
  // Hochkant (Handy): drei Orte je Reihe in Schlangenlinien, darunter der Trainingsweg; Fläche 600 × 1460
  const HOCH = (() => {
    const schlange = (n, y0) => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / 3), c = i % 3, cc = r % 2 ? 2 - c : c; return [110 + cc * 190, y0 + r * 200 + (c === 1 ? -30 : 0)]; });
    const H = schlange(10, 175), T = schlange(5, 1080);
    const haupt = {}, training = {};
    ['k1', 'k2', 'k3', 'k4', 'k5', 'k5c', 'k5b', 'k6', 'kl', 'k10'].forEach((id, i) => { haupt[id] = H[i]; });
    ['k5t', 'k5d', 'k7', 'k8', 'k9'].forEach((id, i) => { training[id] = T[i]; });
    return { w: 600, h: 1460, haupt, training, zugang: [['k5b', 'k5t'], ['k6', 'k7']],
      baeume: [[300, 300], [40, 260], [560, 470], [300, 690], [40, 680], [300, 960], [560, 1230], [40, 1400]],
      meer: 'M0 0 H600 V40 Q500 90 380 60 Q270 34 180 74 Q90 104 0 70 Z', meerText: [300, 30], trainingText: [300, 985] };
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
    const orden = (window.ORDEN || []).some(o => o.kap === ch.id), pokal = ch.id === 'k10';
    return { fertig, offen, jetzt, gold: I.kapitelGold(ch), zeile: fertig ? (pokal ? '🏆 Pokal' : orden ? '✓ Orden' : '✓ geschafft') : jetzt ? 'Hier geht’s weiter' : offen ? (ch.training ? 'freiwillig' : 'offen') : '🔒' };
  }
  const fellFarbe = () => { const v = (window.KAETZCHEN || []).find(k => k.id === (CA.progress().kaetzchen || {}).variante); return v ? (v.id === 'sw' ? '#2e2a2a' : v.farbe) : '#C66A35'; };
  const KATZE = f => `<svg width="52" height="52" viewBox="0 0 58 58" aria-hidden="true"><path d="M10 26 L8 6 L24 16 Z M48 26 L50 6 L34 16 Z" fill="${f}" stroke="#4A2A14" stroke-width="2.5" stroke-linejoin="round"/><circle cx="29" cy="32" r="20" fill="${f}" stroke="#4A2A14" stroke-width="2.5"/><ellipse cx="29" cy="40" rx="11" ry="8" fill="#F4D6B8"/><circle cx="22" cy="30" r="3" fill="#2E2A2A"/><circle cx="36" cy="30" r="3" fill="#2E2A2A"/><path d="M27 37 L31 37 L29 40 Z" fill="#8E4520"/></svg>`;

  // ---------- Die Karte ----------
  const posVon = (L, id) => L.haupt[id] || L.training[id] || null;
  function karteHtml(L) {
    const K = CA.KAPITEL, hauptIds = K.filter(c => !c.training).map(c => c.id).filter(id => L.haupt[id]);
    const trainIds = K.filter(c => c.training).map(c => c.id).filter(id => L.training[id]);
    const d = kurve(hauptIds.map(id => L.haupt[id])), dt = trainIds.length > 1 ? kurve(trainIds.map(id => L.training[id])) : '';
    const zug = L.zugang.filter(([a, b]) => posVon(L, a) && posVon(L, b)).map(([a, b]) => { const p = posVon(L, a), q = posVon(L, b); return `M${p[0]} ${p[1]} L${q[0]} ${q[1]}`; }).join(' ');
    let s = `<svg class="wk-boden" width="${L.w}" height="${L.h}" viewBox="0 0 ${L.w} ${L.h}" aria-hidden="true"><rect width="${L.w}" height="${L.h}" fill="#EAF0D8"/>
      <path d="${L.meer}" fill="#9FC3D9"/><text x="${L.meerText[0]}" y="${L.meerText[1]}" font-weight="800" font-size="20" fill="#2F5A78" text-anchor="middle">Großes Katzenmeer</text>
      ${L.baeume.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#9DBB7E"/><circle cx="${x + 10}" cy="${y + 6}" r="12" fill="#86AA66"/><rect x="${x - 2}" y="${y + 10}" width="5" height="12" fill="#8E6A45"/>`).join('')}
      ${zug ? `<path d="${zug}" fill="none" stroke="#B9A57E" stroke-width="10" stroke-dasharray="4 14" stroke-linecap="round"/>` : ''}
      ${dt ? `<path d="${dt}" fill="none" stroke="#B9A57E" stroke-width="18" stroke-linecap="round" opacity=".7"/><path d="${dt}" fill="none" stroke="#F4EBD3" stroke-width="12" stroke-linecap="round" stroke-dasharray="14 10"/>` : ''}
      <text x="${L.trainingText[0]}" y="${L.trainingText[1]}" font-weight="800" font-size="17" fill="#6B5A40" text-anchor="middle">Trainingsweg · freiwillig</text>
      <path d="${d}" fill="none" stroke="#C9A46E" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F0DDB4" stroke-width="22" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#A8542A" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" opacity=".55"/></svg>`;
    let katze = null; const n = CA.naechsteStation();
    K.forEach((ch, ci) => {
      const p = posVon(L, ch.id); if (!p) return;
      const [x, y] = p, O = ortStand(ci);
      if (n && n.ci === ci) katze = [x, y];
      const cls = ['wk-ort', ch.training ? 'training' : '', O.fertig ? 'fertig' : '', O.offen ? '' : 'zu', O.jetzt ? 'jetzt' : '', O.gold ? 'gold' : ''].join(' ');
      s += `<button type="button" class="${cls}" data-ort="${ci}" aria-label="${esc((ch.training ? 'Trainingsort' : ch.titel) + ': ' + ch.name + ', ' + O.zeile.replace(/^[^A-Za-zÄÖÜäöüß]+/, ''))}" style="left:${x - 46}px;top:${y - 46}px">${SYMBOL[ch.id] || '🐾'}</button>
        <span class="wk-schild${O.offen ? '' : ' zu'}" style="left:${x - 90}px;top:${y + 52}px"><b>${esc(kurzName(ch.name))}</b><small class="${O.fertig ? 'ok' : O.jetzt ? 'weiter' : ''}">${O.zeile}</small></span>`;
    });
    const letzt = K.filter(c => !c.training).pop();
    if (!katze && letzt && CA.kapitelGeschafft(letzt)) katze = posVon(L, letzt.id);
    if (katze) s += `<span class="wk-katze" aria-hidden="true" style="left:${katze[0] + 40}px;top:${katze[1] - 34}px">${KATZE(fellFarbe())}</span>`;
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
      const davor = CA.kapitelDavor ? CA.kapitelDavor(ci) : CA.KAPITEL[ci - 1];
      return hinweis(`${CA.KAPITEL[ci].name} ist noch zu. Erst ${davor.name.replace(/^(Das|Der|Die) /, m => ({ 'Das ': 'das ', 'Der ': 'den ', 'Die ': 'die ' })[m])} schaffen!`);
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
    app.innerHTML = `<div class="wk-kapitel"><div class="kd-kopf"><button class="btn kd-zurueck" id="wk-zurueck">‹ Landkarte</button><div class="kd-titel">${ch.training ? 'Trainingsort' : ch.titel} · ${esc(kurzName(ch.name))}</div><div class="kd-summe">⭐ ${summe} von ${K.length * 3}</div></div>
      <div class="wk-held"><span class="wk-held-symbol" aria-hidden="true">${SYMBOL[ch.id] || '🐾'}</span><div><h1>${esc(ch.name)}</h1><p>${esc(ch.untertitel)} · ${fertig} von ${K.length} Stationen${O.fertig ? ' · ' + O.zeile : ''}</p></div></div>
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
