// ===== Das Schachcafé (Lehrkraft 12.12.2026, nach einem Vorschlag): die erste ganze Partie gegen Krümel =====
// Krümel ist ein freundlicher, schwacher Partner. Das Kind spielt Weiß, ohne Zeitdruck, mit Zurücknehmen, Tipps
// („Krümels Pfote“) und Punkten für erlaubte Züge. Bestanden ist, wer eine Partie zu Ende spielt – Sieg, Niederlage,
// Patt, Remis oder gemeinsam beendet. Krümel spricht sparsam: jeder Kommentar höchstens einmal je Partie.
// Rochade und en passant werden in der Partie erklärt, wenn sie zum ersten Mal möglich sind (Krümel nutzt en passant nicht).
// Die Partie wird nach jedem Zug gespeichert und kann später fortgesetzt werden.
// typ 'cafeplatz': Nimm Platz! (kurze Einführung am vollen Brett) · typ 'cafe': die Partie (st.zufall = Krümels Schwäche)
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES;
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  // Lehrkraft 18.12.: Krümel bietet eine Vorgabe an – er spielt mit weniger Figuren („Ich schlage dich sogar nur mit einem Springer!“)
  const VORGABEN = {
    ganz: { fen: START, knopf: 'Ganze Partie' },
    ohne: { fen: '1nb1kbn1/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1', knopf: 'Krümel ohne Dame und Türme' },
    springer: { fen: '4k1n1/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1', knopf: 'Krümel nur mit einem Springer' }
  };
  const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
  const knopf = (ctx, text) => new Promise(res => {
    const e = ctx.tray(`<button class="btn primary" style="width:auto;height:auto;min-width:110px">${text}</button>`);
    e.querySelector('button').addEventListener('click', () => { ctx.tray(null); res(ctx.alive()); });
  });
  const K = t => t; // Johannes 29.12.: ohne „🐭 Krümel:“ davor, sein gemalter Kopf steht schon in der Sprechblase
  const miene = (name, ms) => { if (window.CAFE) window.CAFE.miene(name, ms); }; // Krümel sitzt gegenüber (js/cafe.js)

  TYPES.cafeplatz = async (ctx, st) => {
    const b = ctx.board, s = parseFEN(START);
    const pieces = []; s.b.forEach((p, q) => { if (p) pieces.push({ id: q + 1, p, sq: q }); });
    b.set({ pieces, marks: {}, items: {} }); ctx.select(() => false); ctx.hearts(null);
    for (const t of ['Du spielst mit Weiß. Weiß beginnt. Danach ziehen wir immer abwechselnd.', 'Wer den anderen König mattsetzt, gewinnt.', 'Brauchst du einen Tipp? Drück auf meine Pfote. Du darfst auch einen Zug zurücknehmen.']) {
      ctx.say(K(t)); if (!await knopf(ctx, 'Weiter')) return;
    }
    ctx.say(K('Na? Traust du dich gegen mich?'));
    miene('freut');
    if (!await knopf(ctx, 'Los geht’s!')) return;
    ctx.finish(3, 'Krümel wartet schon am Brett.');
  };

  // Lehrkraft 19.12.2026 (Paket 6): Mira als stärkere Trainingspartnerin ab dem Fischmarkt (st.gegner = 'mira'). Sie wird mit
  // jedem Sternorden etwas stärker, gibt keine Vorgabe, nutzt auch en passant. Ihre Partien kommen nicht ins Partiebuch
  // (das erzählt die Partie gegen Krümel).
  // Gemessen 19.12. (Computer gegen Computer, je 16–20 Partien): Stufe 1,5/Zufall 0,3 = Baron im Finale (schlägt Krümels
  // Revanche 15:5); 0,15 schlägt den Baron 12:8; 0,06 schlägt ihn 10:6. Mira beginnt also auf Baron-Stärke und wird stärker.
  const miraStaerke = () => { const n = CA.sternGeschafft ? CA.sternGeschafft() : 0; return { level: 1.5, zufall: n >= 4 ? 0.06 : n >= 2 ? 0.15 : 0.3, ernst: n >= 2 }; };
  TYPES.cafe = async (ctx, st) => {
    const mira = st.gegner === 'mira', wer = mira ? 'Mira' : 'Krümel';
    const b = ctx.board, prog = CA.progress();
    prog.cafe = prog.cafe || {}; prog.cafeHinweis = prog.cafeHinweis || {};
    const speichern = () => CA.store.save(prog);
    let s, ids, nid = 1, verlauf = [], zuege = [], busy = false, punkte = true, sel = -1, gesagt = {}, fertig = false;
    prog.cafeVorgabe = prog.cafeVorgabe || {};
    let vorgabe = prog.cafeVorgabe[st.id] in VORGABEN ? prog.cafeVorgabe[st.id] : 'ganz';
    let kommentar = '';
    const einmal = (key, text, kind) => { if (gesagt[key]) return false; gesagt[key] = 1; kommentar = K(text); ctx.say(kommentar, kind); return true; };

    function neu(liste = []) {
      s = parseFEN(VORGABEN[vorgabe].fen); ids = s.b.map(p => (p ? nid++ : null)); verlauf = []; zuege = []; gesagt = {}; fertig = false;
      prog.cafeVorgabe[st.id] = vorgabe;
      for (const u of liste.slice(0, liste.length - (liste.length % 2))) { const m = legalMoves(s).find(x => uci(x) === u); if (!m) break; ziehe(m, true); } // nur ganze Zugpaare: Weiß ist am Zug
      busy = false; zeichne(); knoepfe();
    }
    function ziehe(m, still) {
      verlauf.push({ s, ids }); zuege.push(uci(m));
      const i = ids.slice(); i[m.to] = i[m.from]; i[m.from] = null;
      if (m.ep) i[m.to + (s.turn === 'w' ? -8 : 8)] = null;
      if (m.castle) { const r = m.from + (m.to > m.from ? 3 : -4), z = m.from + (m.to > m.from ? 1 : -1); i[z] = i[r]; i[r] = null; }
      ids = i; s = makeMove(s, m);
      if (!still) { prog.cafe[st.id] = zuege.slice(); speichern(); }
    }
    function zeichne() {
      const pieces = []; s.b.forEach((p, q) => { if (p) pieces.push({ id: ids[q], p, sq: q }); });
      const marks = {};
      if (sel >= 0 && punkte) for (const m of legalMoves(s)) if (m.from === sel) marks[m.to] = m.cap ? 'cap' : 'dot';
      if (s.turn === 'w' && inCheck(s)) marks[s.b.indexOf('K')] = 'threat';
      b.set({ pieces, marks, items: {} }); b.select(sel); if (window.CAFE) window.CAFE.beute(parseFEN(VORGABEN[vorgabe].fen).b, s.b);
      ctx.counter(`Zug ${Math.floor(zuege.length / 2) + 1}`);
    }
    function knoepfe() {
      const darfBeenden = zuege.length >= 80;
      const e = ctx.tray(`<button class="btn" data-k="zurueck" style="width:auto;height:auto"${verlauf.length < 2 ? ' disabled' : ''}>↶ Zurück</button>`
        + `<button class="btn" data-k="punkte" style="width:auto;height:auto">${punkte ? 'Zugfelder aus' : 'Zugfelder an'}</button>`
        + (darfBeenden ? `<button class="btn" data-k="ende" style="width:auto;height:auto">Gemeinsam beenden</button>` : ''));
      e.querySelector('[data-k="zurueck"]').addEventListener('click', () => {
        if (busy || verlauf.length < 2) return;
        verlauf.pop(); zuege.pop(); const v = verlauf.pop(); zuege.pop(); s = v.s; ids = v.ids; sel = -1;
        prog.cafe[st.id] = zuege.slice(); speichern(); b.clearArrows(); zeichne(); knoepfe(); ctx.say(K('Na gut, noch mal. Du bist dran.'));
      });
      e.querySelector('[data-k="punkte"]').addEventListener('click', () => { punkte = !punkte; zeichne(); knoepfe(); });
      const be = e.querySelector('[data-k="ende"]'); if (be) be.addEventListener('click', () => { if (!busy) ende({ result: 'draw', reason: 'gemeinsam' }); });
    }
    function ende(r) {
      if (fertig) return; fertig = true; busy = true; ctx.select(() => false); ctx.tray(null);
      delete prog.cafe[st.id];
      // Lehrkraft 14.12.: Die fertige Partie kommt ins Partiebuch (nur speichern, am Spiel ändert sich nichts)
      if (zuege.length >= 2 && !mira) prog.partiebuch = { zuege: zuege.slice(0, 600), ergebnis: r.result || 'draw', station: st.id, zeit: Date.now(), ...(vorgabe !== 'ganz' ? { start: VORGABEN[vorgabe].fen } : {}) };
      speichern();
      const kq = s.b.indexOf('k'), wq = s.b.indexOf('K');
      let text, sterne;
      if (r.result === 'w') { miene('matt'); b.flash(kq, 'bad', 1500); ctx.say(K('Moment mal … ich komme hier nicht mehr raus! Schachmatt! Du hast mich tatsächlich besiegt!'), 'good'); text = mira ? 'Schachmatt! Du hast Mira besiegt, und Mira spielt richtig gut!' : 'Schachmatt! Und das war deine allererste richtige Partie!'; sterne = 3; }
      else if (r.result === 'b') { miene('freut'); b.flash(wq, 'bad', 1500); ctx.say(K('Schachmatt! Diesmal habe ich gewonnen.')); text = 'Diesmal hat ' + wer + ' gewonnen. Aber du hast eine ganze Schachpartie gespielt. Darauf kannst du stolz sein!'; sterne = 2; }
      else if (r.reason === 'stalemate') { miene('schreck'); ctx.say(K(s.turn === 'b' ? 'Mein König steht nicht im Schach. Aber ich kann überhaupt keinen Zug mehr machen! Das heißt Patt. Wir haben unentschieden gespielt.' : 'Du stehst nicht im Schach, kannst aber nicht mehr ziehen. Das heißt Patt: unentschieden!')); text = 'Patt: unentschieden. Wir beide sind wohl ein ziemlich gutes Gespann!'; sterne = 3; }
      else if (r.reason === 'gemeinsam') { miene('freut'); ctx.say(K('Puh, was für eine lange Partie! Machen wir für heute Schluss?')); text = 'Ihr habt die Partie gemeinsam beendet. Eine ganze Partie gespielt, super!'; sterne = 2; }
      else { const warum = { material: 'Keiner hat mehr genug Figuren, um matt zu setzen.', repetition: 'Dieselbe Stellung kam dreimal vor.', fifty: '50 Züge lang wurde nichts geschlagen und kein Bauer gezogen.', lang: 'Die Partie war sehr lang.' }[r.reason] || ''; ctx.say(K('Unentschieden! ' + warum)); text = 'Unentschieden! ' + warum + ' Wir beide sind wohl ein ziemlich gutes Gespann.'; sterne = 3; }
      if (window.CAFE) setTimeout(() => window.CAFE.stueck(s.b), 700);
      ctx.later(() => ctx.finish(sterne, text), 2300);
    }
    function pruefen() {
      const r = gameStatus(s);
      if (!r.over && zuege.length >= 300) { ende({ result: 'draw', reason: 'lang' }); return true; }
      if (r.over) { ende(r); return true; }
      return false;
    }
    // Hinweise auf Sonderzüge, wenn sie zum ersten Mal möglich sind (einmal pro Kind)
    async function sonderzug() {
      const ms = legalMoves(s);
      const roch = ms.find(m => m.castle), ep = ms.find(m => m.ep);
      if (roch && !prog.cafeHinweis.rochade && !gesagt.rochadeSpaeter) { // „Später“ gilt nur für diese Partie, danach fragt Krümel wieder (29.12.)
        gesagt.rochadeSpaeter = 1;
        const k = await ctx.overlay('<h3>Ein besonderer Zug</h3><p>Dein König und dein Turm können jetzt einen besonderen Zug machen. Möchtest du ihn kennenlernen?</p>', ['Ja, zeig mal!', 'Später']);
        if (k === 0) { prog.cafeHinweis.rochade = 1; speichern(); b.arrow(roch.from, roch.to, 'good', 4000); ctx.say(K('Das ist die Rochade: Der König zieht zwei Felder zum Turm, und der Turm springt über ihn auf die andere Seite. Das geht nur, wenn beide noch nicht gezogen haben, nichts dazwischen steht, der König nicht im Schach steht und der König über kein angegriffenes Feld zieht. Zieh dazu einfach den König zwei Felder.')); return true; }
      }
      if (ep && !prog.cafeHinweis.ep && !gesagt.epSpaeter) {
        gesagt.epSpaeter = 1;
        const k = await ctx.overlay('<h3>Noch ein besonderer Zug</h3><p>Mein Bauer ist gerade zwei Felder nach vorn gezogen, direkt neben deinen. Du darfst ihn jetzt im Vorbeigehen schlagen. Möchtest du sehen, wie?</p>', ['Ja, zeig mal!', 'Später']);
        if (k === 0) { prog.cafeHinweis.ep = 1; speichern(); b.arrow(ep.from, ep.to, 'good', 4000); ctx.say(K('Das heißt en passant: Dein Bauer schlägt schräg auf das Feld, über das mein Bauer gezogen ist. Das geht nur sofort, im nächsten Zug.')); return true; }
      }
      return false;
    }
    async function weissGezogen(m, vorher) {
      sel = -1; b.clearArrows(); zeichne(); knoepfe();
      let gesprochen = false; kommentar = '';
      if (zuege.length === 1) gesprochen = einmal('erster', 'Und schon spielen wir Schach!');
      if (m.promo) gesprochen = einmal('umwandlung', `Geschafft! Dein Bauer ist ${{ q: 'eine Dame', r: 'ein Turm', b: 'ein Läufer', n: 'ein Springer' }[m.promo]} geworden.`, 'good') || gesprochen;
      else if (vorher.b[m.to] || m.ep) gesprochen = einmal('schlag', 'Die hast du dir geschnappt!', 'good') || gesprochen;
      if (inCheck(s) && !gesprochen) gesprochen = einmal('schach', 'Oh! Jetzt muss ich meinen König retten.');
      if (pruefen()) return;
      busy = true;
      const weg = vorher.b[m.to], erschrickt = inCheck(s) || m.promo || (weg && weg !== 'p'); miene(erschrickt ? 'schreck' : 'denkt');
      if (!gesprochen) ctx.say(K('Ich überlege …'));
      if (!await ctx.wait(gesprochen ? 1400 : 700)) return;
      // Krümel: schwach, aber nicht ganz zufällig; en passant nutzt er nicht. Mira: stärker, je mehr Sternorden
      const M = miraStaerke();
      let km = mira ? bestMove(s, M.level, Math.random, M.zufall) : bestMove(s, 1, Math.random, st.zufall ?? 0.35);
      if (km && km.ep && !mira) km = legalMoves(s).filter(x => !x.ep).sort(() => Math.random() - 0.5)[0] || km;
      if (km.promo && km.promo !== 'q') km = legalMoves(s).find(x => x.from === km.from && x.to === km.to && x.promo === 'q') || km;
      const beute = s.b[km.to] || km.ep;
      ziehe(km); miene(beute || inCheck(s) ? 'freut' : 'ruhig', 1900); b.arrow(km.from, km.to, 'good', 900); busy = false; zeichne(); knoepfe();
      if (pruefen()) return;
      if (inCheck(s)) { if (!einmal('imSchach', 'Schach! Erinnerst du dich an die drei Möglichkeiten? 🏃 Wegziehen, ⚔️ schlagen, 🛡️ dazwischenstellen.', 'bad')) ctx.say('Schach! Rette deinen König.', 'bad'); }
      else ctx.say(kommentar ? kommentar + ' Du bist dran.' : 'Du bist dran.');
      await sonderzug();
    }

    ctx.select(q => !busy && !fertig && s.turn === 'w' && s.b[q] && s.b[q] === s.b[q].toUpperCase(), (from, to) => legalMoves(s).some(m => m.from === from && m.to === to));
    b.on('select', q => { sel = q; zeichne(); });
    b.on('move', (from, to) => {
      if (busy || fertig || s.turn !== 'w') return;
      const ms = legalMoves(s).filter(m => m.from === from && m.to === to);
      if (!ms.length) {
        const p = s.b[from];
        if (p && p === p.toUpperCase()) { ctx.shake(); ctx.say(CA.k4.whyIllegal(s, from, to), 'bad'); sel = from; zeichne(); }
        return;
      }
      if (ms.length > 1 && ms.some(m => m.promo)) {
        busy = true; sel = -1; zeichne();
        ctx.say(K('Dein Bauer ist ganz hinten angekommen! Was willst du aus ihm machen? Tipp: Meistens ist die Dame am besten.'));
        const NAMEN = { q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer' };
        const e = ctx.tray(['q', 'r', 'b', 'n'].map(t => `<button class="btn" data-u="${t}" style="width:auto;height:auto">${NAMEN[t]}</button>`).join(''));
        e.querySelectorAll('[data-u]').forEach(x => x.addEventListener('click', () => { const m = ms.find(y => y.promo === x.dataset.u) || ms[0]; const v = s; ziehe(m); busy = false; weissGezogen(m, v); }));
        return;
      }
      const v = s; ziehe(ms[0]); weissGezogen(ms[0], v);
    });
    ctx.buttons({
      tip: () => {
        if (busy || fertig) return;
        const m = (zuege.length < 20 && anfangsZug(s)) || bestMove(s, 2, Math.random, 0); if (!m) return;
        b.arrow(m.from, m.to, 'good', 2600); ctx.say(K(mira ? 'Der grüne Pfeil zeigt dir einen guten Zug. Du musst ihn aber nicht spielen.' : 'Meine Pfote zeigt dir einen guten Zug. Du musst ihn aber nicht spielen.'));
      }
    });

    // Lehrkraft 18.12.: Vor jeder neuen Partie fragt Krümel, ob er eine Vorgabe geben soll (weniger Figuren für ihn)
    async function waehleVorgabe() {
      if (mira) { vorgabe = 'ganz'; return true; } // Mira spielt immer mit allen Figuren
      const keys = Object.keys(VORGABEN);
      const k = await ctx.overlay(`<h3>Wie spielen wir?</h3><span class="avatar cafe-kopf" style="${window.kopfStil(window.SPRECHER.kruemel, true)}" role="img" aria-label="Krümel"></span><p>Ich bin richtig gut! Soll ich dir eine Vorgabe geben? Dann spiele ich mit weniger Figuren. Ich schlage dich sogar nur mit einem Springer!</p>`, keys.map(x => VORGABEN[x].knopf));
      if (k < 0 || !ctx.alive()) return false;
      vorgabe = keys[k]; return true;
    }
    const vorgabeSatz = () => (vorgabe === 'springer' ? ' Ich habe nur meinen König, meine Bauern und einen Springer. Mal sehen, wer gewinnt!' : vorgabe === 'ohne' ? ' Ich spiele ohne Dame und Türme. Das schaffe ich trotzdem!' : '');
    // Gespeicherte Partie fortsetzen?
    const alt = prog.cafe[st.id];
    if (alt && alt.length) {
      const k = await ctx.overlay(`<h3>Eure Partie wartet</h3><p>Ihr wart beim ${Math.floor(alt.length / 2) + 1}. Zug. Weiterspielen oder neu anfangen?</p>`, ['Weiterspielen', 'Neue Partie']);
      if (k < 0 || !ctx.alive()) return;
      if (k === 1 && !await waehleVorgabe()) return;
      neu(k === 0 ? alt : []);
      ctx.say(k === 0 ? K('Schön, dass du wieder da bist! Du bist dran.') : K('Neue Partie! Du spielst Weiß.' + vorgabeSatz()));
      if (k === 0) await sonderzug();
    } else if (mira) { neu(); ctx.say(K(miraStaerke().ernst ? 'Du hast schon viele Orden, also spiele ich heute richtig ernst. Du spielst Weiß. Zeig mir, was du gelernt hast!' : 'Ich spiele stärker als Krümel, aber ich bin fair. Du spielst Weiß und fängst an.')); }
    else { if (!await waehleVorgabe()) return; neu(); ctx.say(K('Du spielst Weiß und fängst an. Viel Spaß!' + vorgabeSatz())); }
  };

  // ---------- Mein Partiebuch (Lehrkraft 14.12.: freiwilliger Seitenweg nach der ersten Partie) ----------
  // Teil 1: Die eigene Partie gegen Krümel Zug für Zug, mit Feldnamen (e2 → e4). Teil 2: Das Kind tippt die Zielfelder
  // seiner eigenen Züge an. Ohne gespeicherte Partie nimmt Mira eine kurze Beispielpartie.
  const BEISPIEL = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1', 'g8f6', 'd2d3', 'd7d6', 'c2c3', 'e8g8'];
  const FIG = { k: 'König', q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer', p: 'Bauer' };
  const DEIN = { k: 'deinen König', q: 'deine Dame', r: 'deinen Turm', b: 'deinen Läufer', n: 'deinen Springer', p: 'deinen Bauern' };
  const SEIN = { k: 'seinen König', q: 'seine Dame', r: 'seinen Turm', b: 'seinen Läufer', n: 'seinen Springer', p: 'seinen Bauern' };
  function beschreibe(s, m, wer) {
    const p = s.b[m.from].toLowerCase(), von = sqName(m.from), nach = sqName(m.to), schlag = s.b[m.to] || m.ep;
    if (m.castle) return `${wer === 'du' ? 'Du hast' : 'Krümel hat'} rochiert: König ${von} → ${nach}, der Turm springt über ihn.`;
    const fig = wer === 'du' ? DEIN[p] : SEIN[p];
    return `${wer === 'du' ? 'Du hast' : 'Krümel hat'} ${fig} von ${von} nach ${nach} gezogen${schlag ? ' und dabei geschlagen' : ''}${m.ep ? ' (en passant)' : ''}${m.promo ? `, er wurde ${{ q: 'eine Dame', r: 'ein Turm', b: 'ein Läufer', n: 'ein Springer' }[m.promo]}` : ''}.`;
  }
  TYPES.partiebuch = async (ctx, st) => {
    const b = ctx.board, pos = CA.k4.position(ctx), prog = CA.progress();
    const pb = prog.partiebuch && Array.isArray(prog.partiebuch.zuege) && prog.partiebuch.zuege.length >= 4 ? prog.partiebuch : null;
    // Züge prüfen und in Stellungen umrechnen (höchstens die ersten 12 Halbzüge zum Anschauen)
    const liste = [];
    { let s = parseFEN(pb && pb.start ? pb.start : START); for (const u of (pb ? pb.zuege : BEISPIEL)) { const m = legalMoves(s).find(x => uci(x) === u || uci(x) === u + 'q'); if (!m) break; liste.push({ s, m }); s = makeMove(s, m); } }
    const eigen = pb ? 'du' : 'mira';
    ctx.select(() => false); ctx.hearts(null);
    const zeigeAnfang = Math.min(liste.length, 12);
    ctx.say(pb ? 'Hier ist deine Partie gegen Krümel. Du spielst Weiß. Schau dir deine ersten Züge an.' : 'Du hast noch keine fertige Partie gegen Krümel. Hier ist eine kurze Partie von Mira. Mira spielt Weiß.');
    let weg = false;
    for (let i = 0; i < zeigeAnfang && !weg; i++) {
      const { s, m } = liste[i];
      pos.load(toFEN(s)); pos.draw({ [m.from]: 'hint', [m.to]: 'good' }); b.arrow(m.from, m.to, 'good', 1800);
      ctx.counter(`Zug ${Math.floor(i / 2) + 1}${i % 2 ? ' · Schwarz' : ' · Weiß'}`);
      const text = s.turn === 'w' ? (eigen === 'du' ? beschreibe(s, m, 'du') : beschreibe(s, m, 'du').replace('Du hast deinen', 'Mira hat ihren').replace('Du hast deine', 'Mira hat ihre').replace('Du hast rochiert', 'Mira hat rochiert')) : beschreibe(s, m, 'kruemel').replace('Krümel hat', pb ? 'Krümel hat' : 'Schwarz hat');
      ctx.say(`${sqName(m.from)} → ${sqName(m.to)}: ${text}`);
      const e = ctx.tray('<button class="btn primary" data-a="w" style="width:auto;height:auto;min-width:110px">Weiter ▶</button><button class="btn" data-a="s" style="width:auto;height:auto">Zum Üben</button>');
      const k = await new Promise(res => e.querySelectorAll('[data-a]').forEach(x => x.addEventListener('click', () => { ctx.tray(null); res(x.dataset.a); })));
      if (!ctx.alive()) return;
      if (k === 's') weg = true;
    }
    // Teil 2: eigene (weiße) Züge – Zielfeld antippen
    const weiss = liste.map((x, i) => ({ ...x, i })).filter(x => x.s.turn === 'w');
    const runden = Math.min(st.runden || 5, weiss.length);
    const auswahl = weiss.length <= runden ? weiss : weiss.slice(0, Math.max(runden, Math.min(weiss.length, 8))).sort(() => Math.random() - 0.5).slice(0, runden).sort((a, c) => a.i - c.i);
    let k = 0, fehler = 0, busy = false, R;
    function laden() {
      R = auswahl[k]; busy = false; b.clearArrows();
      pos.load(toFEN(R.s)); pos.draw({ [R.m.from]: 'hint' });
      ctx.counter(`${k + 1}/${auswahl.length}`);
      const p = R.s.b[R.m.from].toLowerCase();
      ctx.say(`${eigen === 'du' ? 'Dein' : 'Miras'} ${Math.floor(R.i / 2) + 1}. Zug: ${eigen === 'du' ? DEIN[p].replace(/^dein(en|e)? /, 'der ').replace(/^der Dame$/, 'die Dame') : FIG[p]} auf ${sqName(R.m.from)} zog nach ${sqName(R.m.to)}. Tippe auf das Feld ${sqName(R.m.to)}!`);
    }
    b.on('tap', q => {
      if (busy || !R) return; busy = true;
      const ok = q === R.m.to;
      if (!ok) fehler++;
      pos.draw({ [R.m.to]: 'good', ...(ok ? {} : { [q]: 'bad' }) });
      ctx.say(ok ? `Richtig, das ist ${sqName(q)}!` : `Das war ${sqName(q)}. ${sqName(R.m.to)} ist das grüne Feld: erst der Buchstabe unten, dann die Zahl am Rand.`, ok ? 'good' : 'bad');
      ctx.later(() => { pos.apply(R.m); pos.draw({ [R.m.to]: 'good' }); }, ok ? 500 : 1600);
      ctx.later(() => { k++; if (k < auswahl.length) laden(); else ctx.finish(fehler === 0 ? 3 : fehler <= 1 ? 2 : 1, fehler ? `Fast alle Felder gefunden, ${fehler} ${fehler === 1 ? 'Fehler' : 'Fehler'}.` : 'Alle Felder deiner Züge gefunden!'); }, ok ? 1500 : 3200);
    });
    ctx.buttons({});
    if (!auswahl.length) { ctx.finish(1, 'Die Partie war zu kurz zum Üben.'); return; }
    ctx.say('Jetzt du: Tippe die Felder an, auf die die Figuren gezogen sind.');
    if (!await knopf(ctx, 'Los!')) return;
    laden();
  };
})();
