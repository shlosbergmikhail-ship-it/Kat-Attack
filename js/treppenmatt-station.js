// ===== Treppenmatt-Stationen (Kapitel „Die Katzentreppe“, Lehrkraft 12.12.2026) =====
// typ 'treppenmatt': art 'stufe' | 'gefahr' | 'voll'; vorfuehrung: true zeigt zuerst Miras ganze Treppe von Anfang an;
// hilfe: 'voll' (Namen an den Türmen, Treppenstufe markiert, Tipp) | 'ohne'; boss: Prüfung von Anfang an, ohne Hilfe.
// Braucht treppenmatt.js, einkasten.js, k4.js (position).
(function () {
  'use strict';
  const CA = window.CatAttack, TYPES = CA.TYPES, TM = window.Treppenmatt;
  const { position } = CA.k4;
  const knopf = (ctx, text) => new Promise(res => {
    const e = ctx.tray(`<button class="btn primary" style="width:auto;height:auto;min-width:110px">${text}</button>`);
    e.querySelector('button').addEventListener('click', () => { ctx.tray(null); res(ctx.alive()); });
  });
  const ROLLE = {
    riegel: 'Der Riegel-Turm sperrt die Reihe hinter dem König. Zurück kann der König jetzt nicht mehr.',
    schubs: 'Schubs! Der Schubs-Turm gibt Schach. Der König muss eine Stufe weiter zum Rand.',
    retten: 'Gut aufgepasst! Der König kam dem Turm zu nahe. Der Turm geht auf seiner Reihe ans andere Ende, ohne seinem Partner den Weg zu versperren.',
    abstand: 'Der Schubs-Turm geht erst auf Abstand, damit der König ihn nicht erreicht.',
    matt: 'Matt! Die Treppe ist fertig.'
  };
  const FEHLER = {
    haengt: 'Halt! Der König kann deinen Turm schlagen, er steht ungeschützt direkt neben ihm.',
    patt: 'Halt! Jetzt kann der schwarze König nicht mehr ziehen, steht aber nicht im Schach. Das wäre kein Sieg, sondern unentschieden (Patt).',
    rueckschritt: 'Halt! Damit gibst du den Riegel auf, und der König kommt eine Stufe zurück. Der Riegel-Turm bleibt auf seiner Reihe.'
  };
  // Lehrkraft 14.12.: Die Treppe geht nicht immer nach oben. Mira sagt, zu welchem Rand es diesmal geht.
  const RAND = ['nach oben', 'nach unten', 'nach rechts', 'nach links'];
  // Lehrkraft 14.12.: konkrete Tipps – welcher Turm (grün markiert), wohin (Pfeil) und warum. Ohne Feldnamen, weil die
  // Notation noch nicht gelernt ist.
  function tippText(t) {
    return {
      riegel: 'Tipp: Der grün markierte Turm zieht, wohin der Pfeil zeigt: auf die Reihe hinter dem König, weit weg von ihm. Das ist der Riegel. Zurück kann der König dann nicht mehr.',
      schubs: 'Tipp: Der grün markierte Schubs-Turm zieht, wohin der Pfeil zeigt: auf die Reihe des Königs, weit weg von ihm. Er gibt Schach, und der König muss eine Stufe weiter.',
      retten: 'Tipp: Der König bedroht den grün markierten Turm. Zieh ihn auf seiner Reihe ganz ans andere Ende, wohin der Pfeil zeigt. Pass auf, dass er dem anderen Turm nicht den Weg versperrt.',
      abstand: 'Tipp: Der grün markierte Turm geht erst weit weg vom König, wohin der Pfeil zeigt. Von dort kann er im nächsten Zug sicher Schach geben.',
      matt: 'Tipp: Jetzt geht Matt! Der grün markierte Turm zieht, wohin der Pfeil zeigt.'
    }[t.rolle] || 'Der grüne Pfeil zeigt einen guten Zug.';
  }
  // Brett zeichnen: Namen an den Türmen, Treppenstufe (die gesperrte Reihe) leicht markiert
  function zeichne(pos, ctx, hilfe, start) {
    const marks = {}, labels = {};
    if (start != null) marks[start] = 'gruen';
    if (hilfe) {
      const R = TM.rollen(pos.s.b);
      R.stufe.forEach(q => { if (!pos.s.b[q]) marks[q] = 'riegel'; });
      for (const [q, n] of Object.entries(R.namen)) labels[q] = `<small class="rolle">${n}</small>`;
    }
    pos.draw(marks); ctx.board.set({ labels });
  }

  // Miras Vorführung: die ganze Treppe von Anfang an, jeder Zug erklärt
  const VORFUEHRUNG = '8/8/8/3k4/8/8/8/R3K2R w - - 0 1'; // Ablauf (geprüft): Riegel, Schubs, Schubs, Turm retten, Abstand, Schubs, Matt
  async function vorfuehrung(ctx) {
    const pos = position(ctx), b = ctx.board; let fest = 0.37;
    // Lehrkraft 14.12.: Die Vorführung lässt sich unterbrechen
    let weg = false;
    const leiste = ctx.tray('<button class="btn" style="width:auto;height:auto;min-width:110px">⏭ Vorführung überspringen</button>');
    leiste.querySelector('button').addEventListener('click', () => { weg = true; ctx.tray(null); });
    const warte = async ms => { const ende = Date.now() + ms; while (!weg && Date.now() < ende) if (!await ctx.wait(Math.min(200, ende - Date.now()))) return false; return true; };
    const rnd = () => { fest = (fest * 9301 + 49297) % 233280 / 233280; return fest; };
    ctx.select(() => false); ctx.counter('Vorführung');
    pos.load(VORFUEHRUNG); zeichne(pos, ctx, false);
    ctx.say('Schau zu! Mit zwei Türmen setzt du den König ganz ohne deinen eigenen König matt. Die Türme bauen eine Treppe zum Rand.');
    if (!await warte(3400)) return false;
    for (let z = 0; z < 30 && !weg; z++) {
      const t = TM.tipp(pos.s); if (!t) break;
      b.arrow(t.m.from, t.m.to, 'good', 1200);
      if (!await warte(900)) return false;
      if (weg) break;
      pos.apply(t.m); zeichne(pos, ctx, true);
      ctx.say(ROLLE[t.rolle], t.rolle === 'matt' ? 'good' : '');
      if (t.rolle === 'matt') { b.flash(pos.s.b.indexOf('k'), 'bad', 1200); break; }
      if (!await warte(t.rolle === 'riegel' ? 3600 : 3000)) return false;
      if (weg) break;
      const a = TM.antwort(pos.s, rnd); b.arrow(a.from, a.to, 'bad', 900); pos.apply(a); zeichne(pos, ctx, true);
      ctx.say({ schubs: 'Der König musste eine Stufe weiter. Jetzt tauschen die Türme die Rollen: Der Turm, der Schach gegeben hat, ist der neue Riegel.', retten: 'Der Turm ist in Sicherheit und sperrt trotzdem weiter.', riegel: 'Der König sucht einen Ausweg, aber die Reihe ist zu.' }[t.rolle] || 'Schwarz ist dran …');
      if (!await warte(2600)) return false;
    }
    if (!weg && !await warte(1600)) return false;
    ctx.tray(null); b.clearArrows();
    ctx.say('Merke: Riegel sperrt, Schubs gibt Schach, dann tauschen sie. Kommt der König einem Turm zu nahe, geht der Turm ans andere Ende. Und die Treppe geht nicht immer nach oben: Treib den König zu dem Rand, der ihm am nächsten ist. Das kann oben, unten, links oder rechts sein.', 'good');
    return knopf(ctx, 'Jetzt du!');
  }

  TYPES.treppenmatt = async (ctx, st) => {
    const b = ctx.board, pos = position(ctx);
    // Lehrkraft 19.12.: In der Prüfung nach zwei Fehlversuchen auf Wunsch mit Namen und Tipp (ctx.mitHilfe, höchstens Silber)
    const hilfe = (st.hilfe !== 'ohne' && !st.boss) || !!ctx.mitHilfe, exam = !!st.boss, max = st.maxZuege || 30;
    if (st.vorfuehrung && !st.kurz && !await vorfuehrung(ctx)) return;
    let k = 0, P, busy = false, fehler = 0, tips = 0, zuege = 0, hearts = 3;
    const runden = st.runden || 3;
    function laden(text) {
      P = TM.start(st.art || 'voll') || TM.start('stufe'); pos.load(P.fen); busy = false; zuege = 0; b.clearArrows();
      if (!exam) { hearts = CA.VERSUCHE || 3; ctx.hearts(hearts); }
      ctx.counter(`${k + 1}/${runden}`); zeichne(pos, ctx, hilfe); b.select(-1);
      let richtung = '';
      if (hilfe) { // Lehrkraft 14.12.: sagen, wohin die Treppe geht, und den Turm zeigen, der anfängt
        const t = TM.tipp(pos.s), d = TM.richtung(pos.s.b);
        richtung = ` Diesmal geht die Treppe ${RAND[d]}.`;
        if (t) { zeichne(pos, ctx, hilfe, t.m.from); richtung += ` Der grün markierte Turm fängt an.`; }
      }
      ctx.say((text || (exam ? 'Setz mit den zwei Türmen matt, von Anfang an.' : 'Setz mit den zwei Türmen matt!')) + richtung);
    }
    function fertig() {
      busy = true; k++; b.flash(pos.s.b.indexOf('k'), 'bad', 900);
      if (k < runden) { ctx.say(`Matt in ${zuege} Zügen! ${ROLLE.matt}`, 'good'); ctx.later(() => laden(), 1700); return; }
      if (exam) { ctx.later(() => ctx.finish(fehler === 0 ? 3 : 2, `Treppenmatt geschafft, ${runden === 1 ? 'in ' + zuege + ' Zügen' : 'alle Runden'}! Kapitel geschafft!`), 1200); return; }
      const stars = Math.max(1, (fehler === 0 ? 3 : fehler <= 2 ? 2 : 1) - (tips > runden * 2 ? 1 : 0));
      ctx.later(() => ctx.finish(stars, fehler ? `Alle Treppen gebaut, ${fehler} ${fehler === 1 ? 'Fehler' : 'Fehler'}.` : 'Alle Treppen ohne Fehler gebaut!'), 1200);
    }
    function pruefungVorbei(grund, nach) {
      busy = true;
      ctx.later(() => ctx.finish(0, `${grund} Beim nächsten Versuch fängst du neu an. Mira hat ein kurzes Training für dich: „${(CA.findStation(nach) || { st: { titel: 'Treppenmatt' } }).st.titel}“.`, { nachtraining: [nach] }), 1800);
    }
    ctx.select(q => !busy && pos.s.b[q] && pos.s.b[q] === pos.s.b[q].toUpperCase(), null, () => -1);
    b.on('move', (from, to) => {
      if (busy) return;
      const m = legalMoves(pos.s).find(x => x.from === from && x.to === to);
      if (!m) { ctx.shake(); ctx.say(pos.s.b[from] === 'R' ? 'So zieht der Turm nicht.' : 'Dorthin geht das nicht.', 'bad'); return; }
      const r = TM.beurteile(pos.s, m);
      if (!r.gut) {
        fehler++;
        const vorher = pos.s; pos.apply(m); zeichne(pos, ctx, hilfe);
        if (r.pfeil) b.arrow(r.pfeil[0], r.pfeil[1], 'bad', 2200);
        ctx.say(FEHLER[r.art], 'bad'); busy = true;
        // Audit 19.12.: In der Prüfung beendet nicht schon der erste Fehler alles. Bis zu zwei Fehler nimmt Mira zurück (dann
        // höchstens 2 Sterne = Silber), erst der dritte beendet die Prüfung.
        if (exam && fehler <= 2) {
          ctx.later(() => { pos.load(require0(vorher)); zeichne(pos, ctx, hilfe); busy = false; ctx.say(`${FEHLER[r.art]} Mira nimmt den Zug zurück. ${fehler === 1 ? 'Ein Fehler, du darfst weiterspielen.' : 'Das war der zweite Fehler. Beim dritten ist die Prüfung vorbei.'}`, 'bad'); }, 2200);
          return;
        }
        if (exam) { pruefungVorbei(r.art === 'haengt' ? 'Ein Turm wäre verloren gewesen.' : r.art === 'patt' ? 'Das wäre Patt gewesen.' : 'Der Riegel war weg.', r.art === 'haengt' ? 'kt-gefahr' : 'kt-treppe'); return; }
        hearts--; ctx.hearts(hearts); if (fehler >= 2) ctx.pulse('tip');
        ctx.later(() => {
          pos.load(require0(vorher)); zeichne(pos, ctx, hilfe); busy = false;
          if (hearts <= 0) { hearts = CA.VERSUCHE || 3; ctx.hearts(hearts); const t = TM.tipp(pos.s); if (t) b.arrow(t.m.from, t.m.to, 'good', 2500); ctx.say('Der grüne Pfeil zeigt, wie es weitergeht.'); }
          else { // Lehrkraft 14.12.: konkret sagen, was der Turm besser machen soll (grün: dieser Turm)
            const t = hilfe ? TM.tipp(pos.s) : null;
            if (t) { zeichne(pos, ctx, hilfe, t.m.from); ctx.say('Zug zurückgenommen. ' + tippText(t).replace(/^Tipp: /, 'Besser: ').replace(/, wohin der Pfeil zeigt:?|,? wohin der Pfeil zeigt/g, '')); }
            else ctx.say('Zug zurückgenommen. Versuch es noch einmal.');
          }
        }, 2400);
        return;
      }
      pos.apply(m); zuege++; zeichne(pos, ctx, hilfe); ctx.pulse('tip', false); b.clearArrows();
      if (r.art === 'matt') { fertig(); return; }
      if (exam && zuege >= max) { ctx.say(`Schon ${max} Züge, und noch kein Matt.`, 'bad'); pruefungVorbei(`Kein Matt in ${max} Zügen.`, 'kt-treppe'); return; }
      ctx.say(r.art === 'umweg' ? 'Erlaubt, aber das bringt den König keiner Stufe näher zum Rand.' : (hilfe ? ROLLE[r.rolle] || 'Gut!' : 'Gut.'), r.art === 'umweg' ? '' : 'good');
      busy = true;
      ctx.later(() => {
        if (!ctx.alive()) return;
        const a = TM.antwort(pos.s); if (!a) return;
        b.arrow(a.from, a.to, 'bad', 700); pos.apply(a); zeichne(pos, ctx, hilfe); busy = false;
        if (hilfe && TM.rollen(pos.s.b).riegel >= 0 && r.rolle === 'schubs') ctx.say('Der König ist eine Stufe weiter. Jetzt tauschen die Türme die Rollen. Du bist dran.');
        else ctx.say('Du bist dran.');
      }, 650);
    });
    // Zurücknehmen braucht die Stellung als FEN (position() lädt nur FEN)
    function require0(s) { return toFEN(s); }
    ctx.buttons({
      tip: exam && !hilfe ? null : () => {
        if (busy) return;
        tips++; const t = TM.tipp(pos.s); if (!t) return;
        zeichne(pos, ctx, hilfe, t.m.from); b.arrow(t.m.from, t.m.to, 'good', 2500);
        ctx.say(tippText(t));
      },
      restart: exam ? null : () => { if (!busy) { pos.load(P.fen); zuege = 0; zeichne(pos, ctx, hilfe); ctx.say('Neu aufgestellt.'); } }
    });
    laden(st.vorfuehrung && !st.kurz ? 'Jetzt du! Bau die Treppe.' : st.intro);
  };
})();
