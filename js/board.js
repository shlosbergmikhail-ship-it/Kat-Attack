// ===== Brett-Baustein für Cat-Attack =====
// Zeigt ein 8×8-Brett mit Figuren, Gegenständen (Fische, Mäuse, Kisten, Wasser …), Markierungen und Pfeilen.
// Bedienung: Figur antippen und Zielfeld antippen ODER Figur ziehen (Maus und Finger).
// Das Brett kennt keine Regeln. Es meldet Ereignisse; die Station entscheidet, was erlaubt ist.
(function () {
  const FILES = 'abcdefgh';
  const name = i => FILES[i & 7] + ((i >> 3) + 1);
  // Figuren als Schriftzeichen; ︎ verhindert die bunte Emoji-Darstellung auf Handys
  const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  // Gegenstände: Platzhalter, später Bilder aus Scenario (feste Namen, siehe Grafikliste)
  const ITEM = {
    fish: { cls: 'it-fish', label: 'Fisch' },
    wool: { cls: 'it-wool', label: 'Wollknäuel' },
    mouse: { cls: 'it-mouse', label: 'Maus' },
    wall: { cls: 'it-wall', label: 'Kiste' },
    heu: { cls: 'it-wall it-heu', label: 'Heuballen' }, // Pferderennen (Lehrkraft 21.12.): darüber springen ja, darauf landen nein
    puddle: { cls: 'it-puddle', label: 'Pfütze' },
    fels: { cls: 'it-wall it-fels', label: 'Felsbrocken' }, // Nachbeben (Lehrkraft 21.12.)
    stamm: { cls: 'it-wall it-stamm', label: 'Baumstamm' },
    // Gemalte Trümmer im Nachbeben (Lehrkraft 24.12.), Bilder in SVG weiter unten
    trFels: { cls: 'it-wall it-truemmer', label: 'Felsbrocken' }, trKiste: { cls: 'it-wall it-truemmer', label: 'zerbrochene Kiste' }, trStamm: { cls: 'it-wall it-truemmer', label: 'Baumstamm' },
    trPfuetze: { cls: 'it-wall it-truemmer', label: 'Pfütze' }, trTopf: { cls: 'it-wall it-truemmer', label: 'Blumentopf' }, trZiegel: { cls: 'it-wall it-truemmer', label: 'Dachziegel' },
    teller: { cls: 'it-teller', label: 'Teller' }, // Zum Thron (Lehrkraft 22.12.)
    thron: { cls: 'it-thron', label: 'Thron' },
    apple: { cls: 'it-apple', label: 'Pferdeapfel' },
    seeigel: { cls: 'it-seeigel', label: 'Seeigel' },
    appleG: { cls: 'it-apple', label: 'grüner Pferdeapfel' }, // Kapitel 2: Äpfel der schwarzen Springer (Lehrkraft 7.12.)
    target: { cls: 'it-target', label: 'Ziel' }
  };
  const SVG = {
    fish: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="32.500" rx="12" ry="2.200" fill="#2A1408" opacity=".22"/><path d="M27.500 19.500Q33 12.500 37 11.500Q35.500 17 35.700 20Q35.500 23.500 37 28.500Q32.500 27.500 27.500 21z" fill="#E9762B" stroke="#4A2A14" stroke-width="1.700" stroke-linejoin="round"/><path d="M14 12.500Q19 6.500 25 9.500Q24 12.500 22.500 14z" fill="#E9762B" stroke="#4A2A14" stroke-width="1.600" stroke-linejoin="round"/><path d="M3 20.500Q9 10.500 18.500 11.500Q26 12.500 30 20Q25.500 28.500 17.500 29Q8.500 29 3 20.500z" fill="#F7A23B" stroke="#4A2A14" stroke-width="1.700" stroke-linejoin="round"/><path d="M5.500 22.500Q10.500 27.300 17.500 27.300Q23.500 27 27.500 21.800Q21 25.500 15 24.800Q9.500 24.300 5.500 22.500z" fill="#FFE2A6"/><path d="M14.500 14.500Q18.500 20 14.800 26.500" fill="none" stroke="#C25A1C" stroke-width="1.500" stroke-linecap="round"/><path d="M19.500 16.500q2 1.800 0 3.600M23 18q1.800 1.600 0 3.300M19.500 21.800q2 1.500 .2 3" fill="none" stroke="#C25A1C" stroke-width="1.300" stroke-linecap="round"/><path d="M9.500 14.800Q13 12.800 17 13" fill="none" stroke="#FFF3D2" stroke-width="1.800" stroke-linecap="round"/><circle cx="9.700" cy="19" r="2.600" fill="#fff" stroke="#4A2A14" stroke-width="1"/><circle cx="9.200" cy="19.200" r="1.300" fill="#2A1408"/><path d="M4.500 22.300q1.800 1 3.400 .3" fill="none" stroke="#4A2A14" stroke-width="1.200" stroke-linecap="round"/></svg>',
    wool: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="var(--wool)" stroke="var(--item-line)" stroke-width="1.5"/><path d="M10 16q10 4 20-3M9 23q12 3 22-5M13 29q8-4 16-14" fill="none" stroke="var(--item-line)" stroke-width="1.2"/></svg>',
    mouse: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="33" rx="13" ry="2.200" fill="#2A1408" opacity=".22"/><path d="M31 26q8 0 6-9" fill="none" stroke="#4A2A14" stroke-width="3.600" stroke-linecap="round"/><path d="M31 26q8 0 6-9" fill="none" stroke="#F0A0A0" stroke-width="1.700" stroke-linecap="round"/><path d="M4 25Q7 15.500 18 14.500Q32 14 33 26Q33 32.500 24 32.500H12Q6 32 4 25z" fill="#A9ADB5" stroke="#4A2A14" stroke-width="1.700" stroke-linejoin="round"/><path d="M8 29Q14 31.300 24 31Q30 30.500 31.500 27.500Q24 29.500 17 28.500Q11 27.800 8 29z" fill="#D9DCE1"/><circle cx="17.500" cy="12.500" r="5.600" fill="#A9ADB5" stroke="#4A2A14" stroke-width="1.700"/><circle cx="17.500" cy="12.700" r="3.200" fill="#F3AFAF"/><circle cx="11.500" cy="21" r="1.700" fill="#2A1408"/><circle cx="11" cy="20.500" r=".5" fill="#fff"/><circle cx="4.300" cy="24.800" r="1.700" fill="#E0605E" stroke="#4A2A14" stroke-width=".9"/></svg>',
    wall: '<svg viewBox="0 0 40 40"><path d="M4 34h34l-2 2.500H6z" fill="#2A1408" opacity=".25"/><rect x="4" y="4.500" width="32" height="30.500" rx="2.500" fill="#C98F4E" stroke="#4A2A14" stroke-width="1.800"/><path d="M4.900 14.500H35M4.900 24.500H35" stroke="#7A4E22" stroke-width="1.300"/><path d="M9.500 9.500L30.500 30" stroke="#4A2A14" stroke-width="7.500"/><path d="M9 9L31 30.500" stroke="#E0AE6C" stroke-width="4.800"/><path d="M4.900 5.400H35.100V10H4.900zM4.900 29.500H35.100V34.100H4.900z" fill="#E0AE6C" stroke="#4A2A14" stroke-width="1.300"/><path d="M7.200 7.700h.1M32.700 7.700h.1M7.200 31.800h.1M32.700 31.800h.1" stroke="#4A2A14" stroke-width="2.200" stroke-linecap="round"/><path d="M12 7.300h9M19 32.300h8" stroke="#B97F3E" stroke-width="1" stroke-linecap="round"/></svg>',
    heu: '<svg viewBox="0 0 40 40"><rect x="4" y="9" width="32" height="24" rx="6" fill="#E8C25A" stroke="#7A5A1E" stroke-width="1.8"/><path d="M8 16h24M8 22h24M8 28h24" stroke="#B88A2E" stroke-width="1.4"/><path d="M14 9v24M26 9v24" stroke="#A0522D" stroke-width="2.2"/></svg>',
    puddle: '<svg viewBox="0 0 40 40"><path d="M7 22c0-7 7-9 13-8s14-1 14 7-8 10-14 9-13 0-13-8z" fill="var(--puddle)" stroke="var(--item-line)" stroke-width="1.2"/><path d="M14 20q4-3 9 0" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/></svg>',
    fels: '<svg viewBox="0 0 40 40"><path d="M6 31l4-11 7-7 9 1 7 8 2 9z" fill="#9A958C" stroke="#4E4A44" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 13l3 8 6 2M10 20l7 3" fill="none" stroke="#6E6A62" stroke-width="1.3"/></svg>',
    stamm: '<svg viewBox="0 0 40 40"><rect x="5" y="15" width="28" height="11" rx="5" fill="#A0693A" stroke="#5A3A1E" stroke-width="1.6"/><ellipse cx="32" cy="20.5" rx="4" ry="5.5" fill="#E2B97E" stroke="#5A3A1E" stroke-width="1.6"/><path d="M32 18.5a2 2 0 1 1-.1 0M10 19h12M13 23h10" fill="none" stroke="#5A3A1E" stroke-width="1.1"/></svg>',
    teller: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="21" rx="15" ry="12" fill="#fff" stroke="#2F6FB0" stroke-width="2"/><ellipse cx="20" cy="21" rx="9" ry="7" fill="none" stroke="#9CC3E6" stroke-width="1.6"/><path d="M8 17q2-3 5-4M27 13q3 1 5 4" stroke="#2F6FB0" stroke-width="1.2" fill="none"/></svg>',
    thron: '<svg viewBox="0 0 40 40"><path d="M11 6h18v16H11z" fill="#C0392B" stroke="#5A2A14" stroke-width="1.8"/><path d="M11 6l3-3 3 3 3-3 3 3 3-3 3 3" fill="#F2B33D" stroke="#5A2A14" stroke-width="1.4"/><rect x="8" y="21" width="24" height="7" rx="2" fill="#F2B33D" stroke="#5A2A14" stroke-width="1.8"/><path d="M10 28v8M30 28v8" stroke="#5A2A14" stroke-width="3"/></svg>',
    seeigel: '<img src="bilder/seeigel.webp?v=1" alt="" draggable="false">',
    apple: '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="10" fill="var(--apple)" stroke="var(--item-line)" stroke-width="1.5"/><path d="M20 12q2-5 6-6" fill="none" stroke="var(--item-line)" stroke-width="1.5"/><path d="M21 12q5-4 9-1q-4 4-9 1z" fill="#3c9a4a" stroke="var(--item-line)" stroke-width="1"/></svg>',
    appleG: '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="10" fill="#7cc242" stroke="var(--item-line)" stroke-width="1.5"/><path d="M20 12q2-5 6-6" fill="none" stroke="var(--item-line)" stroke-width="1.5"/><path d="M21 12q5-4 9-1q-4 4-9 1z" fill="#2f6b34" stroke="var(--item-line)" stroke-width="1"/></svg>',
    target: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#FFF9EA" stroke="#4A2A14" stroke-width="1.5"/><circle cx="20" cy="20" r="13" fill="none" stroke="var(--target)" stroke-width="4"/><circle cx="20" cy="20" r="6" fill="none" stroke="var(--target)" stroke-width="3.5"/><circle cx="20" cy="20" r="2" fill="var(--target)"/></svg>'
  };

  ['Fels', 'Kiste', 'Stamm', 'Pfuetze', 'Topf', 'Ziegel'].forEach(n => { SVG['tr' + n] = `<img src="bilder/truemmer-${n.toLowerCase()}.webp?v=1" alt="" draggable="false" decoding="sync">`; });

  function Board(el, opts = {}) {
    const listeners = {};
    const emit = (ev, ...a) => { if (ev === 'move') zuletzt = a; return melde(ev, ...a); }, melde = (ev, ...a) => (listeners[ev] || []).forEach(f => f(...a));
    let state = { pieces: [], items: {}, water: new Set(), marks: {}, coords: true, flipped: false, labels: {}, lens: null };
    let selected = -1, wechsel = false, auftritt = null, geholt = [], frei = false, zuletzt = null;
    el.classList.add('board');
    el.innerHTML = '<div class="sq-layer"></div><div class="item-layer"></div><svg class="arrow-layer" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="piece-layer"></div><div class="drag-hover" hidden></div>';
    const sqLayer = el.querySelector('.sq-layer'), itemLayer = el.querySelector('.item-layer'),
      pieceLayer = el.querySelector('.piece-layer'), arrowLayer = el.querySelector('.arrow-layer');
    const sqEls = [];
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      const d = document.createElement('div');
      sqLayer.appendChild(d); sqEls.push(d);
    }
    // Feld <-> Bildschirm (mit Drehung)
    const cell = sq => { const f = sq & 7, r = sq >> 3; return state.flipped ? { col: 7 - f, row: r } : { col: f, row: 7 - r }; };
    const sqAt = (col, row) => state.flipped ? (row * 8 + (7 - col)) : ((7 - row) * 8 + col);
    const pos = sq => { const c = cell(sq); return `left:${c.col * 12.5}%;top:${c.row * 12.5}%`; };

    function drawSquares() {
      for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
        const sq = sqAt(col, row), d = sqEls[row * 8 + col];
        const light = ((sq & 7) + (sq >> 3)) % 2 === 1;
        const m = state.marks[sq] || '';
        const L = state.lens, lm = L && L.marks[sq];
        d.className = 'sq ' + (light ? 'light' : 'dark') + (state.water.has(sq) ? ' water' : '') + (sq === selected ? ' sel' : '') + (m ? ' ' + m.split(' ').map(x => 'm-' + x).join(' ') : '') +
          (L && !L.sqs.has(sq) ? ' fog' : '') + (lm ? ' l-' + lm : '');
        d.dataset.sq = name(sq);
        let inner = '';
        if (state.coords && !state.water.has(sq)) {
          if (row === 7) inner += `<span class="co co-f">${FILES[sq & 7]}</span>`;
          if (col === 0) inner += `<span class="co co-r">${(sq >> 3) + 1}</span>`;
        }
        if (state.labels[sq]) inner += `<span class="sq-label">${state.labels[sq]}</span>`;
        d.innerHTML = inner;
      }
    }
    function drawItems() {
      // Seit 25.12.: Was liegen bleibt, bleibt dasselbe Element (sonst bräche jede Bewegung beim nächsten Zeichnen ab)
      const da = new Map([...itemLayer.children].filter(e => !e.classList.contains('geht')).map(e => [e.dataset.sq + e.dataset.kind, e])); let n = 0; geholt = [];
      for (const [sq, kind] of Object.entries(state.items)) {
        const k = name(+sq) + kind; let e = da.get(k); if (e) { da.delete(k); e.setAttribute('style', pos(+sq)); continue; }
        const t = document.createElement('div'); t.innerHTML = `<span class="item ${ITEM[kind].cls}" style="${pos(+sq)}" data-sq="${name(+sq)}" data-kind="${kind}" title="${ITEM[kind].label}">${SVG[kind]}</span>`; e = t.firstChild; itemLayer.appendChild(e);
        if (auftritt && bewegt(e)) e.animate(...kommt(kind, Math.min(500, auftritt.ab + 30 * n++)));
      }
      da.forEach(e => {
        if (!auftritt && opts.geholt && bewegt(e) && state.pieces.some(p => name(p.sq) === e.dataset.sq)) { e.classList.add('geht'); geholt.push(e); } // eingesammelt: verschwindet, wenn die Figur ankommt
        else if (auftritt && bewegt(e)) { e.classList.add('geht'); const a = e.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], { duration: 200, fill: 'forwards' }); a.onfinish = a.oncancel = () => e.remove(); }
        else e.remove();
      });
    }
    // So kommen Gegenstände bei einer neuen Aufgabe aufs Brett: Fische hüpfen, Mäuse huschen, Kisten wachsen aus dem Feld
    function kommt(kind, delay) {
      const o = { delay, duration: 340, easing: 'ease-out', fill: 'backwards' };
      if (kind === 'mouse') return [[{ transform: 'translateX(-70%) scaleX(1.15)', opacity: 0 }, { transform: 'translateX(8%)', opacity: 1, offset: 0.75 }, { transform: 'none' }], o];
      if (/wall|heu|fels|stamm|^tr/.test(kind)) return [[{ transform: 'translateY(45%) scaleY(.1)', opacity: 0 }, { transform: 'translateY(-4%) scaleY(1.1)', opacity: 1, offset: 0.65 }, { transform: 'none' }], o];
      return [[{ transform: 'translateY(-55%) scale(.3) rotate(-14deg)', opacity: 0 }, { transform: 'translateY(6%) scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'none' }], o];
    }
    // Lehrkraft 25.12.: Über das Brett gleitet eine Figur nur bei einem richtigen Zug. Alles andere (neue Aufgabe, zurückgestellte
    // Figur) schrumpft auf dem alten Feld weg und springt auf dem neuen auf, sonst lernt das Kind eine falsche Gangart.
    function uebernimm(neue) { // neue Aufgabe auf demselben Brett (js/buehne.js): alle alten Figuren gehen, dann kommen die neuen
      const alte = [...pieceLayer.children].filter(d => !d.classList.contains('geht')), bleibt = neue.map(pc => alte.find(d => d.dataset.p === pc.p && d.dataset.sq === name(pc.sq)));
      alte.forEach((d, i) => { d.dataset.id = 'alt' + i; }); bleibt.forEach((d, i) => { if (d) d.dataset.id = neue[i].id; }); // steht dieselbe Figur schon dort, bleibt sie einfach stehen
      auftritt = { n: 0, ab: alte.length || itemLayer.children.length ? 200 : 0 };
    }
    const gangart = (p, a, z) => {
      const dx = Math.abs((a.charCodeAt(0)) - z.charCodeAt(0)), dy = Math.abs(a[1] - z[1]);
      return { r: !dx || !dy, b: dx === dy, q: !dx || !dy || dx === dy, n: dx * dy === 2, k: Math.max(dx, dy) < 2 || (!dy && dx === 2), p: (!dx && dy < 3) || (dx === 1 && dy === 1) }[p.toLowerCase()];
    };
    // Zugtempo (Lehrkraft 25.12.: „Zieht der Turm nicht zu schnell?“): je weiter, desto länger, damit das Kind mit den Augen mitkommt.
    // Hat das Kind die Figur selbst hingezogen, liegt sie sofort da und läuft nicht noch einmal los.
    const zugdauer = (a, z) => Math.min(680, 260 + 60 * Math.max(Math.abs(a.charCodeAt(0) - z.charCodeAt(0)), Math.abs(a[1] - z[1])));
    let gezogen = false, unterwegs = 0;
    function geh(d) {
      if (!bewegt(d)) return d.remove();
      delete d.dataset.p; d.dataset.id = 'weg' + Math.random(); d.classList.add('geht');
      const a = d.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); a.onfinish = a.oncancel = () => d.remove();
    }
    const bewegt = d => { try { return !!d.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const gleiten = new WeakMap();
    function gleite(d, x, y, ms) { // x, y: Abstand zum alten Feld in Prozent der Figurengröße
      const vorher = gleiten.get(d); if (vorher) { gleiten.delete(d); vorher.cancel(); }
      if (!ms || !isFinite(x) || !isFinite(y) || !bewegt(d)) return;
      const a = d.animate([{ transform: `translate(${x}%, ${y}%)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.45, .05, .3, 1)' });
      gleiten.set(d, a); a.onfinish = () => { if (gleiten.get(d) === a) gleiten.delete(d); };
    }
    function lande(d, ab = auftritt.ab + 55 * auftritt.n++) {
      if (bewegt(d)) d.animate([{ transform: 'translateY(-26%) scale(.2)', opacity: 0 }, { transform: 'scale(1.14)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 320, delay: ab, easing: 'ease-out', fill: 'backwards' });
    }
    function drawPieces() {
      unterwegs = 0;
      const keep = new Set();
      for (const pc of state.pieces) {
        keep.add(String(pc.id));
        let d = pieceLayer.querySelector(`[data-id="${pc.id}"]`);
        if (!d) { d = document.createElement('div'); d.dataset.id = pc.id; pieceLayer.appendChild(d); if (auftritt) lande(d); }
        const white = pc.p === pc.p.toUpperCase(), ziel = name(pc.sq);
        if (!auftritt && !frei && bewegt(d) && d.dataset.sq && d.dataset.sq !== ziel && !(zuletzt && zuletzt[0] === d.dataset.sq && zuletzt[1] === ziel) && !gangart(d.dataset.p, d.dataset.sq, ziel)) {
          geh(d); d = document.createElement('div'); d.dataset.id = pc.id; pieceLayer.appendChild(d); lande(d, 180);
        }
        d.className = 'piece ' + (white ? 'pw' : 'pb') + (pc.sq === selected ? ' sel' : '');
        // eigener Zug (nicht der Aufbau einer neuen Aufgabe): die Welt darf eine Spur zeigen (js/buehne.js)
        const vonFeld = d.dataset.sq; let dauer = gezogen ? 0 : 250;
        if (opts.zug && !auftritt && vonFeld && vonFeld !== name(pc.sq)) {
          const ms = !bewegt(d) || gezogen ? 0 : zugdauer(vonFeld, name(pc.sq)); unterwegs = Math.max(unterwegs, ms);
          dauer = ms;
          opts.zug(el, cell((vonFeld.charCodeAt(0) - 97) + 8 * (vonFeld[1] - 1)), cell(pc.sq), white, [...pieceLayer.children].some(x => x !== d && x.dataset.sq === name(pc.sq)), ms);
        }
        const img = window.PIECE_IMG && PIECE_IMG[pc.p];
        if (img) d.style.backgroundImage = `url("${img}")`; else d.textContent = GLYPH[pc.p.toLowerCase()];
        d.setAttribute('aria-label', (white ? 'weiß ' : 'schwarz ') + ({ k: 'König', q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer', p: 'Bauer' })[pc.p.toLowerCase()] + ' auf ' + name(pc.sq));
        d.dataset.sq = name(pc.sq); d.dataset.p = pc.p;
        // Johannes 25.12. (iPad): Die Figur steht immer sofort fest auf ihrem neuen Feld, das Gleiten liegt nur als Effekt darüber. Früher
        // rutschte sie über left/top; auf dem iPad blieb sie dabei sichtbar stehen, obwohl das Spiel sie längst auf dem neuen Feld hatte.
        const c = cell(pc.sq), alt = [parseFloat(d.style.left), parseFloat(d.style.top)], neu = [c.col * 12.5, c.row * 12.5];
        d.style.left = neu[0] + '%'; d.style.top = neu[1] + '%';
        if (alt[0] !== neu[0] || alt[1] !== neu[1]) gleite(d, (alt[0] - neu[0]) * 8, (alt[1] - neu[1]) * 8, dauer);
      }
      for (const d of [...pieceLayer.children]) if (!keep.has(d.dataset.id) && !d.classList.contains('geht')) {
        // geschlagen: Auf dem Feld steht jetzt eine andere Figur (die Welt darf darauf reagieren, siehe js/hafen.js)
        if (!auftritt && opts.geschlagen && state.pieces.some(p => name(p.sq) === d.dataset.sq && (p.p === p.p.toUpperCase()) !== (d.dataset.p === d.dataset.p.toUpperCase()))) {
          const p = d.dataset.p, weg = () => { opts.geschlagen(p, d.getBoundingClientRect()); d.remove(); };
          if (!unterwegs) { weg(); continue; }
          // erst wenn die schlagende Figur ankommt, fliegt die geschlagene vom Brett
          delete d.dataset.p; d.dataset.id = 'weg' + Math.random(); d.classList.add('geht'); setTimeout(() => { if (d.isConnected) weg(); }, unterwegs * 0.72); continue;
        }
        if (auftritt) geh(d); else d.remove();
      }
      geholt.forEach(e => { const kind = e.dataset.kind; setTimeout(() => { if (!e.isConnected) return; opts.geholt(kind, e.getBoundingClientRect(), e.innerHTML); e.remove(); }, unterwegs * 0.8); }); geholt = [];
      auftritt = null; frei = false; gezogen = false;
      if (opts.gezeichnet) opts.gezeichnet(state.pieces);
    }
    function render() { el.classList.toggle('dark', !!state.dark); drawSquares(); drawItems(); drawPieces(); }

    // Pfeile (grün = Vorschlag, rot = Fehler/Bedrohung); verschwinden nach ms
    function arrow(from, to, kind = 'good', ms = 0) {
      const a = cell(from), b = cell(to);
      const x1 = a.col + .5, y1 = a.row + .5, x2 = b.col + .5, y2 = b.row + .5;
      const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const ex = x2 - ux * .28, ey = y2 - uy * .28;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'arrow a-' + kind);
      g.innerHTML = `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke-width=".16" stroke-linecap="round"/>` +
        `<polygon points="${x2},${y2} ${ex - uy * .22},${ey + ux * .22} ${ex + uy * .22},${ey - ux * .22}"/>`;
      arrowLayer.appendChild(g);
      if (ms) setTimeout(() => g.remove(), ms);
      return g;
    }
    function clearArrows() { arrowLayer.innerHTML = ''; }

    // ----- Bedienung: Tippen oder Ziehen -----
    let drag = null, active = null; // active: der Finger (Pointer), der gerade bedient; weitere Finger werden ignoriert
    // Johannes 23.12.: Größe der Feldebene, nicht des Bretts samt Holzrand, sonst landen Tipps nahe der Feldkanten im Nachbarfeld
    const flaeche = () => { const r = sqLayer.getBoundingClientRect(); return r.width ? r : el.getBoundingClientRect(); };
    const sqFromEvent = e => {
      const r = flaeche();
      const col = Math.floor((e.clientX - r.left) / r.width * 8), row = Math.floor((e.clientY - r.top) / r.height * 8);
      return col < 0 || col > 7 || row < 0 || row > 7 ? -1 : sqAt(col, row);
    };
    const pieceAt = sq => state.pieces.find(p => p.sq === sq);
    el.addEventListener('pointerdown', e => {
      if (active !== null && active !== e.pointerId && drag) return; // ohne laufendes Ziehen übernimmt ein neuer Finger (Fable S11)
      active = e.pointerId;
      const sq = sqFromEvent(e); if (sq < 0) return;
      const pc = pieceAt(sq);
      if (pc && (opts.canSelect ? opts.canSelect(sq, pc) : true)) {
        drag = { from: sq, x: e.clientX, y: e.clientY, moved: false, el: pieceLayer.querySelector(`[data-id="${pc.id}"]`) };
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* manche Geräte erlauben das nicht */ }
      }
    });
    el.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== active) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 8) {
        drag.moved = true; drag.el.classList.add('dragging');
        if (selected !== drag.from) { selected = drag.from; emit('select', selected); render(); drag.el = pieceLayer.querySelector(`[data-id="${pieceAt(drag.from).id}"]`); drag.el.classList.add('dragging'); }
      }
      if (drag.moved) { drag.el.style.transform = `translate(${dx}px,${dy}px)`; zeigeZiel(e); }
    });
    // Johannes 9.12. (iPad): beim Ziehen leuchtet das Feld, auf dem die Figur beim Loslassen landet
    function zeigeZiel(e) {
      const h = el.querySelector('.drag-hover'); if (!h) return;
      const r = flaeche();
      const col = Math.floor((e.clientX - r.left) / r.width * 8), row = Math.floor((e.clientY - r.top) / r.height * 8);
      if (!e || col < 0 || col > 7 || row < 0 || row > 7) { h.hidden = true; return; }
      h.hidden = false; h.style.left = col * 12.5 + '%'; h.style.top = row * 12.5 + '%';
    }
    const zielAus = () => { const h = el.querySelector('.drag-hover'); if (h) h.hidden = true; };
    const endDrag = e => {
      if (e.pointerId !== active) return;
      active = null; zielAus();
      const sq = sqFromEvent(e);
      if (drag && drag.moved) {
        drag.el.classList.remove('dragging'); drag.el.style.transform = '';
        const from = drag.from; drag = null;
        if (sq >= 0 && sq !== from) { selected = -1; gezogen = true; emit('move', from, sq); gezogen = false; } else render();
        return;
      }
      const wasDrag = drag; drag = null;
      if (sq < 0) return;
      if (selected >= 0 && sq !== selected) {
        const pc = pieceAt(sq);
        // anderes eigenes Stück angetippt: Auswahl wechseln
        if (pc && opts.canSelect && opts.canSelect(sq, pc) && !(opts.isTarget && opts.isTarget(selected, sq))) { selected = sq; emit('select', sq); render(); return; }
        const from = selected; selected = -1; emit('move', from, sq); return;
      }
      if (wasDrag && selected !== wasDrag.from) { selected = wasDrag.from; emit('select', selected); render(); return; }
      if (selected === sq) {
        // nur eine Figur zum Ziehen (autoFrom): Markierung bleibt stehen, sonst wirkt sie abgewählt und zieht trotzdem
        const af0 = opts.autoFrom ? opts.autoFrom() : -1;
        if (af0 === sq) { render(); return; }
        selected = -1; emit('select', -1); render(); return;
      }
      const af = opts.autoFrom ? opts.autoFrom() : -1;
      if (af != null && af >= 0 && af !== sq) { emit('move', af, sq); return; } // nur eine Figur: Tippen aufs Ziel reicht
      emit('tap', sq);
    };
    el.addEventListener('pointerup', endDrag);
    const cancel = e => { if (e.pointerId !== active) return; active = null; zielAus(); if (drag) { drag.el.classList.remove('dragging'); drag.el.style.transform = ''; drag = null; render(); } };
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('lostpointercapture', e => { if (drag && e.pointerId === active) cancel(e); });

    return {
      set(patch) {
        state = { ...state, ...patch };
        el.classList.toggle('gedreht', !!state.flipped); // Schwarz unten
        if (wechsel && patch.pieces) { wechsel = false; uebernimm(patch.pieces); }
        if (patch.water && !(patch.water instanceof Set)) state.water = new Set(patch.water);
        render();
      },
      get state() { return state; },
      get selected() { return selected; },
      select(sq) { selected = sq; render(); },
      arrow, clearArrows, zugdauer,
      purzelt() { frei = true; }, // Erdbeben: Beim nächsten Zeichnen dürfen die Figuren durcheinanderrutschen
      neueAufgabe() { wechsel = true; }, // der nächste set({ pieces }) ist eine neue Aufgabe
      flash(sq, kind = 'bad', ms = 700) { state.marks = { ...state.marks, [sq]: ((state.marks[sq] || '') + ' ' + kind).trim() }; render(); setTimeout(() => { const m = { ...state.marks }; m[sq] = (m[sq] || '').split(' ').filter(x => x !== kind).join(' '); if (!m[sq]) delete m[sq]; state.marks = m; render(); }, ms); },
      on(ev, fn) { listeners[ev] = [fn]; return this; }, // genau ein Empfänger pro Ereignis (neue Runde ersetzt die alte)
      name
    };
  }
  window.Board = Board;
})();
