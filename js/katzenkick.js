// Katzenkick • Katzenarena. Die Figuren bestimmen die Flugbahn, nur der Ball bewegt sich.
// Brettplan: Anstoß, Mitspieler, Tor. "/" trennt alternative Ziele derselben Nummer.
// Im freien Spiel ist die Reihenfolge der Mitspieler offen. Alle bleiben auf dem Platz.
(function (root) {
  'use strict';
  const STUFEN = ['Leicht', 'Mittel', 'Schwer', 'Weltmeister']; // Lehrkraft 21.12.: kindgerecht statt „Impossible“
  const PLAENE = [
    [
      ['b1 b3 e6 d8'], ['b1 f5 d6 d8'], ['f1 h2 d6 d8'], ['f1 f5 h4 d8']
    ], [
      ['f1 c4/h2 d2 f4 g6 e8', 'd3'], ['e1 g3 c3/d6 e4 g6 e8', 'f4'],
      ['e1 c3 e5 h5/a5 f7 d8', 'c5'], ['f1 c4/f4 e5 a5 c6 d8', 'f2']
    ], [
      ['b1 d3 a3/e5 g3 g6 c6 c4/a5 d8', 'c5 b3'], ['e1 g3 h5/g7 f6 d4 a4/a7 c6 e8', 'b6 g5'],
      ['f1 f4/e3 d5 a2 b4 b7/a6 f6 e8', 'b5 f2'], ['c1 c4 e2/a2 b2/e6 a6 c7 g7 e8', 'd2 b3']
    ], [
      ['e1 e7 e3 b5 h4 d6 f5 h6 d8', 'd5 g5 e2'], ['b1 f3 f6 d6 h3 b5 b7 c3 d8', 'e5 b6 g3'],
      ['c1 h5 h2 e5 b2 c7 c4 e2 e8', 'c3 c2 g3'], ['c1 g2 c5 b2 e6 g7 g5 e3 d8', 'e2 d4 g6']
    ]
  ];
  const NAME = { R: 'Turm', B: 'Läufer', N: 'Springer' };
  const ART = { R: 'gerade', B: 'schräg', N: 'im L' };
  const x = s => s.charCodeAt(0) - 97;
  const y = s => 8 - Number(s[1]);
  const feld = (col, row) => 'abcdefgh'[col] + (8 - row);

  function platz(stufe, nr) {
    const liste = PLAENE[stufe];
    let [weg, sperren = ''] = liste[nr % liste.length];
    const spiegel = s => nr < liste.length ? s : s.replace(/[a-h]/g, c => 'hgfedcba'[x(c)]);
    const gruppen = spiegel(weg).split(' ').map(g => g.split('/'));
    const block = sperren ? spiegel(sperren).split(' ') : [];
    const start = gruppen[0][0], tor = gruppen[gruppen.length - 1][0];
    const frei = stufe === 3, anzahl = frei ? 5 : gruppen.length - 1;
    const alle = gruppen.flat(), besetzt = new Set([...alle, ...block]);
    return { start, tor, gruppen, alle, block, besetzt, frei, anzahl, stufe };
  }

  function linie(p, a, b) {
    const dx = x(b) - x(a), dy = y(b) - y(a);
    if (!dx && !dy) return {};
    if (Math.abs(dx * dy) === 2) return { figur: 'N' };
    const figur = (!dx || !dy) ? 'R' : Math.abs(dx) === Math.abs(dy) ? 'B' : null;
    if (!figur) return {};
    for (let i = 1; i < Math.max(Math.abs(dx), Math.abs(dy)); ++i) {
      const q = feld(x(a) + i * Math.sign(dx), y(a) + i * Math.sign(dy));
      if (p.besetzt.has(q)) return { figur, hindernis: q };
    }
    return { figur };
  }

  function ziele(p, weg) {
    if (weg.length > p.anzahl) return [];
    if (!p.frei) return p.gruppen[weg.length];
    if (weg.length === p.anzahl) return [p.tor];
    return p.alle.filter(q => q !== p.tor && !weg.includes(q));
  }

  // Auf der Bank bleiben bei Weltmeister vier Figuren übrig. Kein Feld zweimal benutzen.
  function bank(p, weg) {
    const bestand = p.frei ? { R: 3, B: 3, N: 3 } : { R: 0, B: 0, N: 0 };
    if (!p.frei) {
      const route = loesung(p, [p.start]);
      for (let i = 1; i < route.length; i++) bestand[linie(p, route[i - 1], route[i]).figur]++;
    }
    for (let i = 1; i < weg.length; i++) bestand[linie(p, weg[i - 1], weg[i]).figur]--;
    return bestand;
  }

  // Suche nur ab dem tatsächlich gewählten Weg, auch für alternative Lösungen.
  function loesung(p, weg) {
    if (weg[weg.length - 1] === p.tor) return weg;
    const rest = p.frei && bank(p, weg);
    for (const q of ziele(p, weg)) {
      const { figur, hindernis } = linie(p, weg[weg.length - 1], q);
      if (!figur || hindernis || (rest && rest[figur] < 1)) continue;
      const treffer = loesung(p, [...weg, q]);
      if (treffer) return treffer;
    }
    return null;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PLAENE, platz, linie, ziele, bank, loesung };
    return;
  }
  const CA = root.CatAttack;
  const svg = (body, box = '0 0 64 64') => `<svg aria-hidden="true" viewBox="${box}" stroke="#26323b" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const ball = svg(`<circle cx="32" cy="32" r="29" fill="#fffdf6"/>
    <path d="M32 20 44 29 39 42H25L20 29Z M5 23 14 23 16 12 11 13Z M26 4 32 10 39 4Z M50 12 50 23 59 24Z M9 49 20 49 22 59Z M43 59 44 49 55 49Z" fill="#26323b"/>
    <path d="M32 20V9M20 29 13 22M44 29 51 22M39 42 45 50M25 42 19 50" fill="none" stroke-width="2"/>`);
  const katze = (rot, trainer = false) => svg(`
    <path fill="${rot ? '#a993dd' : '#ffae55'}" d="M8 28 7 6Q8 2 12 5L24 14Q32 12 40 14L52 5Q56 2 57 6L56 28C69 68 -5 68 8 28Z"/>
    <path fill="#fa897e" stroke="none" d="M12 12 20 18 13 22ZM52 12 44 18 51 22Z"/>
    <path fill="#fff4e0" stroke="none" d="M16 44Q31 32 48 44C45 57 19 57 16 44"/>
    <path d="M20 31v4M44 31v4" stroke-width="4"/>
    <path d="M29 38H35L32 41Z" fill="#26323b"/>
    <path d="M26 43Q29 47 32 43Q35 47 38 43M4 37l10 3M5 45l9-1M60 37l-10 3M59 45l-9-1" fill="none" stroke-width="2"/>
    <path fill="${rot ? '#fc6655' : '#2fb8a4'}" d="M7 21Q32 13 57 21L57 28Q32 22 7 28Z"/>
    ${trainer ? '<path d="M35 45h11a6 6 0 1 1-5 5h-6Z" fill="#ffda59"/><path d="M56 48l5-3M55 54l5 2" />' : ''}`);
  const hut = svg('<path fill="#ff8045" d="M8 47H56L61 56H3Z"/><path fill="#ff8045" d="M16 47 28 9Q32 5 36 9L48 47Z"/><path fill="#fff6d8" d="M20 34 24 22H40L44 34Z"/>');
  const netz = svg(`<path fill="#234e4b" d="M4 52V10H60V52Z"/>
    <path stroke="#bcead3" stroke-width="1.5" d="M14 11v38m9-38v38m9-38v38m9-38v38m9-38v38M4 20h56M4 30h56M4 40h56"/>
    <path fill="none" stroke-width="8" d="M4 52V10H60V52"/><path fill="none" stroke="#fff" stroke-width="4" d="M4 52V10H60V52"/>`);
  const linien = svg(`<g stroke="#fffdeb" stroke-width="0.5" fill="none" opacity=".58">
    <rect x="2" y="2" width="96" height="96" rx="1"/><path d="M2 50H98M24 2v17h52V2M24 98V81h52v17M39 19a13 13 0 0 0 22 0M39 81a13 13 0 0 1 22 0"/>
    <circle cx="50" cy="50" r="14"/><circle cx="50" cy="50" r="1" fill="#fffdeb"/></g>`, '0 0 100 100');
  const pos = q => `left:${(x(q) + .5) * 12.5}%;top:${(y(q) + .5) * 12.5}%`;
  const bild = f => `<img draggable="false" alt="" src="${root.PIECE_IMG[f]}">`;
  const letzte = arr => arr[arr.length - 1];

  CA.TYPES.katzenkick = ctx => {
    const app = document.getElementById('app');
    const feldbox = app.querySelector('.board-wrap'), avatar = app.querySelector('.avatar');
    avatar.innerHTML = katze(false, true);
    avatar.classList.add('kk-tatze');
    const panel = ctx.tray('<div class="kk-panel"></div>').firstElementChild;
    feldbox.innerHTML = '<div id="board" class="board kk-platz" role="group" aria-label="Fußballfeld"></div>';
    const brett = feldbox.firstElementChild;
    const aktiv = () => ctx.alive() && brett.isConnected;
    const reduziert = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const varianten = [0, 0, 0, 0];
    let p, weg, figur, sperre, fehler, tipps, hinweis;
    const amBall = () => letzte(weg);
    const zielText = () => weg.length === p.anzahl ? 'das Tor' : p.frei ? 'eine freie Katze' : 'die ' + (weg.length + 1);
    const anweisung = () => {
      if (p.frei && !loesung(p, weg)) return 'Sackgasse! Nimm einen Pass zurück.';
      if (weg.length === p.anzahl) return 'Tor frei! Welche Figur schafft den Schuss?';
      if (p.frei) return 'Finde den Weg über vier Katzen. Jede darf nur einmal an den Ball.';
      if (p.stufe === 0 && weg.length === 1) return ctx.st.intro;
      if (ziele(p, weg).length > 1) return 'Zweimal die ' + (weg.length + 1) + '! Welcher Pass kommt durch?';
      return 'Wähle eine Figur für den Pass von ' + weg.length + ' zu ' + (weg.length + 1) + '.';
    };
    function start(stufe, wechsel = false) {
      ctx.bump();
      if (wechsel) varianten[stufe] = (varianten[stufe] + 1) % (2 * PLAENE[stufe].length);
      p = platz(stufe, varianten[stufe]);
      weg = [p.start]; figur = hinweis = null; fehler = tipps = 0; sperre = false;
      zeichne();
      ctx.say(anweisung());
    }

    function zeichne() {
      const z = ziele(p, weg), q = amBall(), fertig = q === p.tor;
      const punkte = weg.map(s => (x(s) + .5) * 12.5 + ',' + (y(s) + .5) * 12.5).join(' ');
      brett.innerHTML = linien + svg(`<polyline points="${punkte}" fill="none" stroke="#174c45" stroke-width="1.6"/>
        <polyline points="${punkte}" fill="none" stroke="#ffdf72" stroke-dasharray="1 1.5" stroke-width=".58"/>`, '0 0 100 100') +
        p.block.map(s => `<span class="kk-block" style="${pos(s)}" role="img" aria-label="${p.stufe === 1 ? 'Hütchen' : 'Abwehrkatze'} auf ${s}">${p.stufe === 1 ? hut : katze(true)}</span>`).join('');
      for (const [i, gruppe] of p.gruppen.entries()) {
        for (const s of gruppe) {
          const index = weg.indexOf(s), vorbei = index >= 0 && s !== q;
          const tor = s === p.tor;
          const nummer = p.frei ? index + 1 : i + 1;
          const label = tor ? 'Tor' : p.frei ? 'Katze' : 'Nummer ' + nummer;
          const inhalt = tor ? netz : vorbei ? bild(linie(p, s, weg[index + 1]).figur) : p.frei && index < 0 ? katze(false) : nummer;
          const cls = [tor && 'tor', z.includes(s) && 'ziel', vorbei && 'gespielt', s === q && 'aktiv', s === hinweis && 'tipp'].filter(Boolean).join(' ');
          brett.insertAdjacentHTML('beforeend', `<button class="kk-feld ${cls}" data-feld="${s}" style="${pos(s)}" aria-label="${label} auf ${s}${s === q ? ', am Ball' : z.includes(s) ? ', Ziel' : ''}" ${vorbei || fertig ? 'disabled' : ''}>${inhalt}</button>`);
        }
      }
      brett.insertAdjacentHTML('beforeend', `<span aria-hidden="true" class="kk-ball" style="${pos(q)}">${ball}</span>`);
      ctx.counter(`${weg.length - 1} / ${p.anzahl} Pässe`);
      const anzahl = bank(p, weg);
      panel.innerHTML = `<div class="kk-stufen" aria-label="Schwierigkeit">${STUFEN.map((s, i) =>
        `<button data-stufe="${i}" aria-pressed="${p.stufe === i}">${s}</button>`).join('')}</div>
        <div class="kk-aufbau"><strong>${fertig ? 'Tor!' : 'Deine Mannschaft'}</strong>
          <div class="kk-folge">${Array.from({ length: p.anzahl }, (_, i) =>
            `<i class="${i < weg.length - 1 ? 'voll' : ''}"></i>`).join('')}</div></div>
        <div class="kk-bank">${Object.keys(NAME).map(f =>
          `<button data-figur="${f}" aria-pressed="${figur === f}" ${!anzahl[f] || fertig ? 'disabled' : ''}>
            ${bild(f)}<span>${NAME[f]}</span><b>×${anzahl[f]}</b></button>`).join('')}</div>
        <div class="kk-regel">${['Tippe erst auf eine Figur, dann aufs gelbe Ziel. Der Ball zieht wie die Figur.', 'Hütchen sperren den Weg. Der Springer hüpft darüber.', 'Die lila Katzen blockieren. Der Springer hüpft darüber.', 'Lila sperrt den Weg. Nach vier Pässen darfst du aufs Tor schießen.'][p.stufe]}</div>`;
      app.querySelector('[data-a="demo"]').disabled = weg.length === 1 || fertig;
    }

    function waehle(f) {
      if (sperre || !bank(p, weg)[f]) return;
      figur = f;
      panel.querySelectorAll('[data-figur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.figur === f));
      ctx.say(`${NAME[f]} am Ball! Tippe auf ${zielText()}.`);
    }
    function falsch(text) {
      fehler++;
      ctx.say(text, 'bad');
    }
    async function pass(s) {
      if (sperre || !aktiv()) return;
      if (!figur) { ctx.say('Wähle zuerst eine Figur aus deiner Mannschaft.'); return; }
      if (!ziele(p, weg).includes(s)) { ctx.say(`Spiele jetzt auf ${zielText()}.`); return; }
      const von = amBall(), zug = linie(p, von, s);
      if (zug.figur !== figur) return falsch(`Der ${NAME[figur]} spielt ${ART[figur]}. Schau dir den Weg noch einmal an.`);
      if (zug.hindernis) {
        const wer = p.block.includes(zug.hindernis) ? p.stufe === 1 ? 'Ein Hütchen' : 'Eine lila Katze' : 'Ein Mitspieler';
        return falsch(wer + ' steht im Weg. Probiere einen anderen Pass!');
      }
      sperre = true;
      const kugel = brett.querySelector('.kk-ball');
      const dauer = reduziert() ? 0 : zug.figur === 'N' ? 510 : 380;
      if (dauer && kugel.animate) {
        const frames = [von, s].map(q => ({ left: (x(q) + .5) * 12.5 + '%', top: (y(q) + .5) * 12.5 + '%' }));
        if (zug.figur === 'N') {
          const waagrecht = Math.abs(x(von) - x(s)) === 2;
          frames.splice(1, 0, { left: frames[waagrecht ? 1 : 0].left, top: frames[waagrecht ? 0 : 1].top, transform: 'translate(-50%, -50%) scale(1.45)', offset: .62 });
        }
        kugel.animate(frames, { duration: dauer, fill: 'forwards', easing: 'ease-in-out' });
      }
      if (!await ctx.wait(dauer) || !aktiv()) return;
      weg.push(s); figur = hinweis = null;
      zeichne(); ctx.arena?.(s === p.tor ? 'jubel' : 'setzen');
      if (s === p.tor) {
        brett.classList.add('kk-jubel');
        ctx.say('Tooor! Genau ins Netz!', 'good');
        if (!await ctx.wait(reduziert() ? 0 : 810) || !aktiv()) return;
        brett.classList.remove('kk-jubel');
        const sterne = tipps ? (tipps === 1 ? 2 : 1) : fehler ? 2 : 3;
        const weiter = (p.stufe + 1) % STUFEN.length;
        ctx.finish(sterne, `${STUFEN[p.stufe]} · ${p.anzahl} Pässe ins Tor! ${sterne === 3 ? 'Alles auf Anhieb.' : 'Drei Sterne gibt es ohne Fehlpass und ohne Tipp.'}`, {
          spiel: { titel: 'Tor!', zurueck: 'Zur Arena', label: 'Weiter · ' + STUFEN[weiter], start: nochmal => start(nochmal ? p.stufe : weiter) }
        });
        return;
      }
      sperre = false;
      ctx.say(anweisung(), p.frei && !loesung(p, weg) ? 'bad' : 'good');
    }
    function tipp() {
      if (sperre) return;
      const route = loesung(p, weg);
      if (!route) { ctx.say('Sackgasse! Tippe auf „Zurück“, bis du wieder einen Weg findest.'); return; }
      tipps++;
      hinweis = route[weg.length];
      const f = linie(p, amBall(), hinweis).figur;
      zeichne();
      ctx.say('Der ' + NAME[f] + ' spielt ' + ART[f] + '. Ziele auf das markierte Feld.');
    }
    function zurueck() {
      if (sperre || weg.length <= 1) return;
      weg.pop(); figur = hinweis = null;
      zeichne(); ctx.say(anweisung());
    }
    ctx.buttons({ tip: tipp, demo: zurueck, restart: () => { if (!sperre) start(p.stufe, true); } });
    app.querySelector('[data-a="demo"]').textContent = 'Zurück';
    app.querySelector('[data-a="restart"]').textContent = 'Neues Feld';
    panel.addEventListener('click', e => {
      if (sperre) return;
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.figur) waehle(b.dataset.figur);
      if (b.dataset.stufe !== undefined && +b.dataset.stufe !== p.stufe) start(+b.dataset.stufe);
    });
    brett.addEventListener('click', e => {
      const b = e.target.closest('[data-feld]');
      if (b) pass(b.dataset.feld);
    });
    start(0);
  };
})(typeof window !== 'undefined' ? window : globalThis);
