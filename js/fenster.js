// Das Fenster im Zimmer (Idee der Lehrkraft 27.12.2026): Wo die Landkarte hing, sieht man über das Land. Beim Antippen
// duckt sich das Kätzchen, springt aufs Fensterbrett und hinaus; der Blick geht hinterher bis auf die Landkarte.
// Höchstens 1,5 Sekunden, noch ein Tipp überspringt. Ohne Bewegung (Einstellung des Geräts) geht es sofort weiter.
(function () {
  const CA = window.CatAttack; if (!CA) return;
  const AUSSICHT = () => (window.PRUEF_BILD || {})['fenster-aussicht'] || 'bilder/fenster-aussicht.webp?v=1';
  // Aussicht 872 × 764. Nebel über Orten, die noch zu sind: Mitte und Halbachsen. Das Dorf vorn ist immer klar.
  const NEBEL = { k2: [113, 405, 150, 115], k3: [654, 512, 150, 92], k4: [689, 267, 157, 153], k5: [828, 199, 66, 130] };

  // ---------- Tageszeit (Idee der Lehrkraft 27.12.) ----------
  // Die Uhr des Geräts entscheidet. Sonnenauf- und -untergang werden für die Mitte Deutschlands (51° Nord, 10° Ost) aus dem Datum
  // berechnet, damit es im Fenster dunkel wird, wenn es draußen dunkel wird: im Dezember um vier, im Juni erst nach neun.
  let laeuft = false;
  let probe = null; // nur zum Prüfen: CatAttack.fenster.probe('abend') in der Konsole
  function sonne(d) {
    const tag = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5);
    const neigung = -23.44 * Math.cos(2 * Math.PI * (tag + 11) / 365.25) * Math.PI / 180, breite = 51 * Math.PI / 180;
    const halb = Math.acos((Math.sin(-.0145) - Math.sin(breite) * Math.sin(neigung)) / (Math.cos(breite) * Math.cos(neigung))) * 12 / Math.PI;
    const winter = Math.max(new Date(d.getFullYear(), 0, 1).getTimezoneOffset(), new Date(d.getFullYear(), 6, 1).getTimezoneOffset());
    const mittag = 12.35 + (d.getTimezoneOffset() < winter ? 1 : 0); // Sommerzeit
    return [mittag - halb, mittag + halb];
  }
  function zeit(d) {
    if (!d && probe) return probe;
    d = d || new Date(); const u = d.getHours() + d.getMinutes() / 60, [auf, unter] = sonne(d);
    return u < auf - .6 || u >= unter + .6 ? 'nacht' : u < auf + 1 ? 'morgen' : u >= unter - 1 ? 'abend' : 'tag';
  }
  const verlauf = (id, stufen) => `<linearGradient id="fe-${id}" x1="0" y1="0" x2="0" y2="1">${stufen.map(([o, f]) => `<stop offset="${o}" stop-color="${f}"/>`).join('')}</linearGradient>`;
  const DEFS = '<defs>' + verlauf('morgen', [[0, '#b4bdf0'], [.3, '#ffc3b8'], [.4, '#ffb9a0'], [.42, '#e6cfe0'], [1, '#efd3cf']])
    + verlauf('abend', [[0, '#8c7cc4'], [.22, '#f39a94'], [.4, '#ff9a5c'], [.42, '#d99aa0'], [1, '#dc9f92']])
    + verlauf('nacht', [[0, '#1c2a60'], [.3, '#34508f'], [.4, '#4a6aa6'], [.42, '#3f5a99'], [1, '#46558f']])
    + '<radialGradient id="fe-dunst"><stop offset="0" stop-color="#fffbf0" stop-opacity=".9"/><stop offset=".55" stop-color="#fffaee" stop-opacity=".72"/><stop offset="1" stop-color="#fffaee" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="fe-schein"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36b" stop-opacity=".45"/><stop offset="1" stop-color="#ffc04a" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="fe-strahl"><stop offset="0" stop-color="#fff3bf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient>'
    + '<clipPath id="fe-meer"><path d="M0 0H872V307H0Z"/></clipPath><clipPath id="fe-huegel"><path d="M0 0H620V280L575 279 466 307H275L270 305 250 296 212 289 150 296 100 278 40 265 0 270Z"/></clipPath></defs>';
  const schein = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#fe-schein)"/>`;
  // Lichter in den Dorfhäusern (mit Sprossen), im Schloss und im Leuchtturm
  const DORF = [[80, 722, 122, 705, 122, 764, 80, 764], [263, 727, 296, 713, 296, 748, 263, 757], [381, 692, 391, 687, 391, 712, 381, 716], [588, 708, 605, 716, 605, 752, 588, 744], [702, 738, 729, 747, 729, 764, 702, 764]];
  const dorf = DORF.map(p => { const mx = (p[0] + p[2]) / 2, ol = (p[1] + p[3]) / 2, ul = (p[5] + p[7]) / 2; return schein(mx, (ol + ul) / 2, 46)
    + `<path d="M${p[0]} ${p[1]} ${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}Z" fill="#ffd873" stroke="#4a2208" stroke-width="2.5"/><path d="M${mx} ${ol}V${ul}M${p[0]} ${(p[1] + p[7]) / 2} ${p[2]} ${(p[3] + p[5]) / 2}" stroke="#6b3a14" stroke-width="2.5"/>`; }).join('');
  const schloss = schein(686, 300, 110) + [[617, 278], [629, 279], [646, 276], [669, 235], [695, 235], [729, 285], [741, 285], [753, 285], [770, 272], [783, 272], [631, 312], [664, 328], [702, 329], [676, 294, 9, 13], [676, 311, 9, 10], [817, 224]].map(([x, y, b = 5, h = 9]) => `<rect x="${x - b / 2}" y="${y}" width="${b}" height="${h}" rx="2" fill="#ffdf7e"/>`).join('');
  const STERNE = [[40, 40], [95, 24], [262, 60], [310, 120], [352, 190], [300, 210], [240, 190], [418, 160], [448, 245], [585, 205], [560, 60], [505, 30], [610, 40], [848, 40], [838, 190], [30, 200], [92, 215], [160, 190], [205, 232], [380, 260], [560, 250], [180, 30], [410, 70]];
  const sterne = STERNE.map(([x, y], i) => `<circle class="fe-stern s${i % 3}" cx="${x}" cy="${y}" r="${i % 4 ? 2.2 : 3.4}" fill="#fff8dc"/>`).join('');
  const LICHT = {
    morgen: '<g clip-path="url(#fe-huegel)">' + schein(205, 270, 150) + '<circle cx="205" cy="272" r="33" fill="#fff0b8"/></g>',
    tag: '',
    abend: '<g clip-path="url(#fe-meer)">' + schein(410, 292, 190) + '<circle cx="410" cy="290" r="40" fill="#ffe08a"/></g><path d="M372 316h76M384 328h54M376 341h66M392 354h38" stroke="#ffd98a" stroke-width="5" stroke-linecap="round" opacity=".75"/>' + dorf + schein(117, 382, 34),
    nacht: sterne + schein(480, 212, 92) + '<circle cx="480" cy="212" r="31" fill="#fff6d2"/><circle cx="470" cy="204" r="6" fill="#ecdcae"/><circle cx="490" cy="221" r="8" fill="#ecdcae"/><circle cx="488" cy="199" r="4" fill="#ecdcae"/><path d="M455 322h50M464 334h34M452 347h56M468 360h28" stroke="#fff6d2" stroke-width="4" stroke-linecap="round" opacity=".5"/>'
      + '<g class="fe-strahl"><path d="M117 382 410 330V428Z" fill="url(#fe-strahl)"/></g>' + schein(117, 382, 52) + '<circle cx="117" cy="382" r="7" fill="#fff6d2"/>' + schloss + dorf
  };
  // Wegweiser statt Schild: Über dem nächsten Ort hüpft eine goldene Pfote. Ferne Orte: am Ende des Weges.
  const ZIEL = { k1: [205, 568], k2: [117, 362], k3: [656, 452], k4: [684, 160] };
  function pfote() {
    const n = CA.naechsteStation && CA.naechsteStation(); if (!n) return '';
    const [x, y] = ZIEL[CA.KAPITEL[n.ci].id] || [470, 392];
    return `<g class="fe-pfote" transform="translate(${x} ${y})"><ellipse class="fe-welle" rx="30" ry="10" fill="none" stroke="#ffe082" stroke-width="6"/><g class="fe-huepf"><path d="M0 0C-9-22-46-36-46-72a46 46 0 0 1 92 0C46-36 9-22 0 0Z" fill="#ffc83d" stroke="#4a2208" stroke-width="6" stroke-linejoin="round"/><circle cy="-72" r="33" fill="#fff6dc"/><g fill="#7a3d14"><path d="M0-76c12 0 21 11 19 20-2 8-11 5-19 5s-17 3-19-5c-2-9 7-20 19-20Z"/><ellipse cx="-20" cy="-79" rx="6" ry="8"/><ellipse cx="-8" cy="-90" rx="6" ry="9"/><ellipse cx="8" cy="-90" rx="6" ry="9"/><ellipse cx="20" cy="-79" rx="6" ry="8"/></g></g></g>`;
  }
  // Die ganze Aussicht als ein Bild, damit Lichter und Himmel in jeder Größe richtig sitzen (Fenster und ganzer Bildschirm)
  function aussicht(ohnePfote) {
    const z = zeit(), zu = id => { const i = CA.KAPITEL.findIndex(k => k.id === id); return i < 0 || !CA.kapitelOffen(i); };
    const nebel = Object.keys(NEBEL).filter(zu).map(id => { const [x, y, a, b] = NEBEL[id]; return `<ellipse class="fe-nebel" data-ort="${id}" cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#fe-dunst)"${z === 'nacht' ? ' opacity=".5"' : ''}/>`; }).join('');
    return `<svg class="fe-bild" data-zeit="${z}" viewBox="0 0 872 764" preserveAspectRatio="xMidYMid slice">${DEFS}<image href="${AUSSICHT()}" width="872" height="764"/>${z === 'tag' ? '' : `<rect width="872" height="764" fill="url(#fe-${z})" style="mix-blend-mode:multiply"/>`}${LICHT[z]}${nebel}${ohnePfote ? '' : pfote()}</svg>`;
  }

  // Zwei Fensterflügel (Lehrkraft 28.12.: „Es ist nicht klar, dass die Katze aus dem Fenster springen soll“): erst zu, dann schwingen sie nach draußen auf
  const fluegel = r => `<svg class="fe-fluegel ${r ? 'rechts' : 'links'}" viewBox="0 0 228 361" preserveAspectRatio="none"><g${r ? ' transform="matrix(-1 0 0 1 228 0)"' : ''}><path d="M22 22H206V339H22Z" fill="#eaf8fb" opacity=".16"/><path d="M40 150 112 34H150L40 212ZM128 330 206 204V236L150 330Z" fill="#fff" opacity=".3"/>`
    + '<path fill-rule="evenodd" d="M2 2H226V359H2ZM22 22V166H105V22ZM119 22V166H206V22ZM22 180V339H105V180ZM119 180V339H206V180Z" fill="#a4662f" stroke="#4a2208" stroke-width="4" stroke-linejoin="round"/><path d="M7 354V7H221" fill="none" stroke="#c98a4e" stroke-width="4"/>'
    + '<rect x="209" y="160" width="12" height="28" rx="5" fill="#e0b04a" stroke="#4a2208" stroke-width="3"/><path d="M214 176V212" stroke="#4a2208" stroke-width="11" stroke-linecap="round"/><path d="M214 176V212" stroke="#f0c866" stroke-width="5" stroke-linecap="round"/></g></svg>';
  const html = () => `<span class="fe-blick">${aussicht(true)}</span><span class="fe-rahmen" aria-hidden="true">${fluegel(false)}${fluegel(true)}<svg class="fe-bild fe-vorn" viewBox="0 0 872 764" preserveAspectRatio="xMidYMid slice">${pfote()}</svg></span>`;

  // Der Wind in den Vorhängen: Der ausgeschnittene Stoff liegt genau auf dem gemalten und wird Zeile für Zeile ins Fenster hinein gedehnt.
  // Weil er nur breiter wird, bleibt der gemalte Vorhang darunter immer verdeckt. Maße im Zimmerbild, aus tools/zimmer-neu/vorhang.py.
  const quer = () => !!(window.matchMedia && window.matchMedia('(min-aspect-ratio: 1/1)').matches);
  const STOFF = { // je Vorhang: x, y, Breite, Höhe, x im Ausschnitt, Raffhalter, Außenkante (y, x), Stärke oben und unten
    hoch: { B: 1024, H: 1360, y: 252, t: [[186, 144, 447, 0, 500, [[252, 207], [480, 205], [526, 206], [699, 187]], .34, 0], [692, 150, 447, 144, 500, [[252, 813], [480, 815], [526, 814], [699, 838]], .36, .3]] },
    breit: { B: 1094, H: 766, y: 66, t: [[282, 110, 306, 0, 268, [[66, 286], [372, 284]], .3, 0], [704, 114, 362, 110, 270, [[66, 801], [280, 803], [428, 812]], .32, .3]] }
  };
  const stoffBild = {};
  const stoff = art => { let b = stoffBild[art]; if (!b) { b = stoffBild[art] = new Image(); b.src = (window.PRUEF_BILD || {})['zimmer-vorhang-' + art] || `bilder/zimmer-vorhang-${art}.webp?v=1`; } return b; };
  const kante = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
  function wind(raum, staerke, dauer) {
    const art = quer() ? 'breit' : 'hoch', S = STOFF[art], b = stoff(art), bild = raum.querySelector('.zi-bild');
    if (!bild || !bild.after || raum.querySelector('.fe-wind')) return;
    const c = document.createElement('canvas'), y0 = S.y, h = Math.max(...S.t.map(t => t[2])); c.width = S.B; c.height = h; const x = c.getContext && c.getContext('2d'); if (!x) return;
    c.className = 'fe-wind'; c.setAttribute('aria-hidden', 'true'); c.style.top = y0 / S.H * 100 + '%'; c.style.height = h / S.H * 100 + '%'; bild.after(c);
    let t0 = 0; const zeichne = t => {
      if (!raum.isConnected || laeuft || (quer() ? 'breit' : 'hoch') !== art) { c.remove(); return; }
      if (b.complete && b.naturalWidth) {
        t0 = t0 || t; const s = (t - t0) / 1000, u = (t - t0) / dauer; if (u >= 1) { c.remove(); return; }
        const kraft = staerke * Math.min(1, u * 5) * Math.pow(Math.cos(u * Math.PI / 2), 1.2); x.clearRect(0, 0, S.B, h);
        S.t.forEach(([bx, bw, bh, sx, raff, rand, oben, unten], n) => { for (let y = 0; y < bh; y += 2) {
          const Y = y + y0, v = Y < raff ? (Y - y0) / (raff - y0) : (Y - raff) / (y0 + bh - raff);
          const d = kraft * (Y < raff ? oben * Math.sin(Math.PI * Math.pow(v, .8)) * (.62 + .38 * Math.sin(s * 5.2 - v * 3.4 - n * .9)) : unten * v * (.5 + .5 * Math.sin(s * 5.8 - 2.2 - v * 1.6 - n))), a = kante(rand, Y);
          x.drawImage(b, sx, y, bw, 2, a - (a - bx) * (1 + d), y, bw * (1 + d), 2);
        } });
      } else if (t0 === 0 && !b.src) return;
      requestAnimationFrame(zeichne);
    };
    requestAnimationFrame(zeichne);
  }
  // Ablauf im Zimmer: kurz zu, dann öffnet der Wind das Fenster, das Kätzchen schaut hinaus. Tippt niemand, weht es nach einer Weile noch einmal, dann ist Ruhe.
  // Beim ersten Mal nach dem Start und immer, wenn ein neuer Ort dran ist, macht das Kätzchen selbst auf sich aufmerksam (kratze() in js/app.js), sonst öffnet gleich der Wind
  let gekratzt = '';
  // Kratzen und Miauen: leise, ohne Datei. Der Ton wird beim ersten Tippen wach, vorher bleibt es still (Vorgabe der Browser).
  let ac = null; const wecken = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) { /* geht auch ohne Ton */ } };
  if (window.AudioContext || window.webkitAudioContext) document.addEventListener('click', wecken, true);
  function klang(n) {
    try { if (!ac || ac.state !== 'running' || localStorage.getItem('kat-stimme') === 'aus') return; const t = ac.currentTime + .02;
      if (n === 'kratzen') { for (let i = 0; i < 6; i++) { const T = t + .12 + i * .24, N = Math.floor(ac.sampleRate * .15), b = ac.createBuffer(1, N, ac.sampleRate), d = b.getChannelData(0); for (let k = 0; k < N; k++) d[k] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k / N) * (.55 + .45 * Math.sin(k / ac.sampleRate * 520)); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.value = i % 2 ? 2300 : 2900; g.gain.value = .11; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(T); } return; }
      if (n === 'karton') { [[0, .16, 1500, .16], [.17, .22, 700, .2]].forEach(([w, d, f0, l]) => { const N = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, N, ac.sampleRate), x = b.getChannelData(0); for (let k = 0; k < N; k++) x[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / N, 1.6); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.value = f0; g.gain.value = l; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t + w); }); return; }
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(560, t); o.frequency.exponentialRampToValueAtTime(880, t + .2); o.frequency.exponentialRampToValueAtTime(500, t + .7); f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2000, t + .26); f.frequency.linearRampToValueAtTime(850, t + .7);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .06); g.gain.setValueAtTime(.13, t + .42); g.gain.exponentialRampToValueAtTime(.0001, t + .72); o.connect(f); f.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .75); } catch (e) { /* geht auch ohne Ton */ }
  }
  function auf(raum, schaue, kratze) {
    if (!raum || !raum.querySelector('.fe-rahmen') || raum.dataset.fenster) return; raum.dataset.fenster = 'zu';
    if (!Element.prototype.animate || ruhig()) { raum.classList.add('fe-offen', 'fe-sofort'); return; }
    stoff(quer() ? 'breit' : 'hoch');
    const frei = () => raum.isConnected && !laeuft && !document.hidden && !document.querySelector('.overlay, .startseite, .fe-decke');
    const dann = (ms, f) => setTimeout(function warte() { if (!raum.isConnected || laeuft) return; if (frei()) f(); else setTimeout(warte, 400); }, ms); // solange etwas davor liegt, wartet das Fenster
    const still = /regal|schrank|ding/.test(raum.dataset.neu); // immer nur ein Blickfang: Lockt gerade der Orden oder der Schrank, schaut das Kätzchen nicht auch noch hinaus
    const oeffnen = () => {
      if (!raum.isConnected || laeuft || raum.classList.contains('fe-offen')) return;
      raum.classList.add('fe-offen'); setTimeout(() => { if (frei()) wind(raum, 1, 4200); }, 380);
      if (!still) dann(1300, () => schaue && schaue(3000));
      dann(still ? 15000 : 11000, () => { raum.classList.add('fe-boe'); wind(raum, .8, 3600); if (!still && schaue) schaue(2600); });
    };
    const n = CA.naechsteStation && CA.naechsteStation(), ort = 'x' + (n ? n.ci : '');
    dann(900, () => { if (still || !kratze || gekratzt === ort) return oeffnen(); gekratzt = ort; kratze(oeffnen); setTimeout(oeffnen, 7500); }); // spielt das Kind inzwischen mit dem Kätzchen, geht es trotzdem auf
  }
  // Bleibt das Zimmer lange offen, wandert die Tageszeit mit
  function auffrischen() {
    const b = document.querySelector('.fe-blick'), w = document.querySelector('#weltkarte'), z = zeit();
    if (b && !laeuft && b.firstElementChild.dataset.zeit !== z) { b.innerHTML = aussicht(true); b.parentNode.dataset.zeit = z; }
    if (w) w.dataset.zeit = z;
  }
  if (Element.prototype.animate) setInterval(auffrischen, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) auffrischen(); });
  const ruhig = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function sprung(weiter) {
    if (laeuft) return;
    const raum = document.querySelector('.home.zimmer .raum'), blick = raum && raum.querySelector('.fe-blick'), kz = raum && raum.querySelector('#z-katze');
    if (!blick || !kz || !kz.animate || ruhig()) return weiter();
    laeuft = true; if (!raum.classList.contains('fe-offen')) raum.classList.add('fe-offen', 'fe-schnell');
    const f = blick.getBoundingClientRect(), k = kz.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    // Kätzchen: ducken, im Bogen aufs Fensterbrett, dann hinaus auf den Weg hinter dem Dorf
    kz.classList.add('springt');
    const s0 = kz.getBoundingClientRect(), brett = [f.left + f.width * .5 - (s0.left + s0.width / 2), f.bottom - s0.bottom + f.height * .03], fern = [f.left + f.width * .525 - (s0.left + s0.width / 2), f.top + f.height * .64 - s0.bottom];
    const T = (x, y, sx, sy, r) => `translateX(-50%) translate(${x}px, ${y}px) rotate(${r || 0}deg) scale(${sx}, ${sy === undefined ? Math.abs(sx) : sy})`;
    const seite = brett[0] < 0 ? -1 : 1, G = 1.8, bogen = Math.min(brett[1], 0) - Math.max(18, k.height * .3), bild = kz.querySelector('.kz-figur > img'), alt = bild.src;
    const art = p => alt.replace(/kz-([a-z]+)-[a-z]+\.webp/, `kz-$1-${p}.webp`), HB = brett[1] + s0.height * G * .17; // von hinten hängt der Schwanz über die Bank
    const D = 2150, bilder = [[0, 'duck'], [.17, 'ab'], [.27, 'flug'], [.36, 'hinten'], [.6, 'hinaus']];
    const A = [kz.animate([
      { transform: T(0, 0, G * seite, G), offset: 0 }, { transform: T(0, 0, G * 1.05 * seite, G * .84, 2 * seite), offset: .06 }, { transform: T(0, 0, G * 1.05 * seite, G * .82, -2 * seite), offset: .11 }, { transform: T(0, 0, G * 1.07 * seite, G * .78), offset: .169, easing: 'cubic-bezier(.2, .7, .4, 1)' },
      { transform: T(brett[0] * .6, bogen, G * .95 * seite, G * .95), offset: .27, easing: 'ease-in' }, { transform: T(brett[0], brett[1], G * .9 * seite, G * .9), offset: .3595 },
      { transform: T(brett[0], HB, G * .92, G * .8), offset: .36, easing: 'ease-out' }, { transform: T(brett[0], HB, G * .86, G * .88), offset: .43 }, { transform: T(brett[0], HB, G * .86, G * .86, 2), offset: .49 }, { transform: T(brett[0], HB, G * .92, G * .76, -1), offset: .5995 },
      { transform: T(brett[0], brett[1] - f.height * .06, G * .8, G * .72), offset: .6, easing: 'ease-out' },
      { transform: T(brett[0] + (fern[0] - brett[0]) * .4, Math.min(brett[1], fern[1]) - f.height * .16, G * .5), offset: .76, easing: 'ease-in' }, { transform: T(fern[0], fern[1], .16), offset: 1 }
    ], { duration: D, fill: 'forwards' })];
    let jetzt = ''; const zeig = () => { if (fertig || !kz.isConnected) return; const t = Math.max(0, A[0].currentTime || 0) / D, p = bilder.filter(x => x[0] <= t).pop()[1]; if (p !== jetzt) { jetzt = p; bild.src = art(p); } requestAnimationFrame(zeig); };
    // Der Blick geht durchs Fenster: Das Zimmer wächst, bis die Aussicht den ganzen Bildschirm füllt
    const r = raum.getBoundingClientRect(), s = Math.max(W / f.width, H / f.height) * 1.01, mx = f.left + f.width / 2, my = f.top + f.height / 2;
    setTimeout(() => { if (!fertig) raum.classList.add('fe-flug'); }, 810); document.documentElement.classList.add('fe-still');
    raum.style.transformOrigin = `${mx - r.left}px ${my - r.top}px`;
    A.push(raum.animate([{ transform: 'none' }, { transform: `translate(${W / 2 - mx}px, ${H / 2 - my}px) scale(${s})` }], { duration: 860, delay: 1270, easing: 'cubic-bezier(.55, 0, .45, 1)', fill: 'forwards' }));
    let fertig = false; const uhr = setTimeout(() => ende(true), D + 20); zeig();
    const tipp = e => { e.preventDefault(); e.stopPropagation(); ende(false); };
    function ende(weich) {
      if (fertig) return; fertig = true; laeuft = false; clearTimeout(uhr);
      document.removeEventListener('click', tipp, true); document.documentElement.classList.remove('fe-still');
      A.forEach(a => a.cancel());
      if (!raum.isConnected) return; // inzwischen woanders
      let decke = null;
      if (weich) { decke = document.createElement('div'); decke.className = 'fe-decke'; decke.innerHTML = aussicht(); document.body.appendChild(decke); }
      weiter();
      if (decke) { decke.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 320, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => decke.remove(), 330); }
    }
    setTimeout(() => { if (!fertig) document.addEventListener('click', tipp, true); }, 0);
  }
  CA.fenster = { html, sprung, auf, klang, zeit, sonne, probe: z => { probe = z || null; auffrischen(); } };
  // Beim Start zeigt die App das Zimmer schon, bevor diese Datei geladen ist: dann das Fenster nachreichen
  const raum = document.querySelector('.home.zimmer .raum');
  if (raum && !raum.querySelector('.fe-blick')) { raum.insertAdjacentHTML('afterbegin', html()); raum.dataset.zeit = zeit(); auf(raum, raum.schaue, raum.kratze); }
})();
