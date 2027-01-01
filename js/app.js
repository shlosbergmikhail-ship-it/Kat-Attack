// ===== Cat-Attack Rohbau: Startseite, Stationen, Hilfesystem, Fortschritt =====
// Braucht: chess.js (Regeln und Generatoren), board.js (Brett), content-*.js (Kapitel).
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const rnd = Math.random;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = n => (typeof n === 'number' ? n : sqIdx(n));
  const NAME = { k: 'König', q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer', p: 'Bauer' };
  const DER = { k: 'der König', q: 'die Dame', r: 'der Turm', b: 'der Läufer', n: 'der Springer', p: 'der Bauer' };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  // Lehrkraft 12.12.: Nach dem Mattturm kommen das Schachcafé (erste ganze Partie), Treppenmatt und Damenmatt als eigene Kapitel. Die Kapitelnummer im Titel
  // ergibt sich aus der Reihenfolge (die internen Kennungen k6 … k10 bleiben, damit gespeicherte Sterne gültig bleiben).
  // Lehrkraft 19.12.2026 („Verbindliche didaktische Ausrichtung“, Stern der fünf Orden): Pflichtweg bis zum Fischmarkt, der
  // Reihe nach. Danach öffnen sich die fünf Sternorte gleichzeitig; alle sind Pflicht, die Reihenfolge ist frei (Miras
  // Empfehlung = Reihenfolge in STERN). Das Turniertor in der Mitte öffnet sich erst, wenn alle fünf geschafft sind; dahinter
  // Turnierlager und Großes Katzenturnier. Jedes Kapitel nennt in `voraus` die Kapitel, die vorher geschafft sein müssen.
  const PFLICHTWEG = [window.KAPITEL1, window.KAPITEL2, window.KAPITEL3, window.KAPITEL4, window.KAPITEL5, window.KAPITEL_CAFE, window.KAPITEL_MATT2, window.KAPITEL6].filter(Boolean);
  const STERN = [window.KAPITEL7, window.KAPITEL_TREPPE, window.KAPITEL_DAME, window.KAPITEL8, window.KAPITEL9].filter(Boolean);
  const ZIELWEG = [window.KAPITEL_LAGER, window.KAPITEL10].filter(Boolean);
  PFLICHTWEG.forEach((ch, i) => { ch.titel = 'Kapitel ' + (i + 1); ch.stern = false; ch.voraus = i ? [PFLICHTWEG[i - 1].id] : []; });
  const vorStern = PFLICHTWEG.length ? [PFLICHTWEG[PFLICHTWEG.length - 1].id] : [];
  STERN.forEach(ch => { ch.titel = 'Sternort'; ch.stern = true; ch.voraus = vorStern; });
  // Das Turnier verlangt zusätzlich alle Sternorte, damit auch ein alter Spielstand (Turnierlager vor dem 19.12. geschafft)
  // nicht am Stern vorbei ins Turnier führt.
  ZIELWEG.forEach((ch, i) => { ch.titel = 'Kapitel ' + (PFLICHTWEG.length + i + 1); ch.stern = false; ch.voraus = i ? [ZIELWEG[i - 1].id, ...STERN.map(c => c.id)] : STERN.map(c => c.id); });
  const KAPITEL = [...PFLICHTWEG, ...STERN, ...ZIELWEG];
  // Parkplatz (Lehrkraft 9.12.2026): ausgeklammerte Stationen, deren Platz noch nicht feststeht. Für Kinder unsichtbar
  // (keine Karte, keine Sterne, keine Abzeichen); im Testmodus als eigener Abschnitt unten auf der Karte, damit man sie
  // weiter prüfen kann. Er hängt als „Kapitel“ hinter dem letzten Kapitel (Index KAPITEL.length) nur für openStation/findStation.
  const PARK = window.PARKPLATZ || null;
  const KAPITEL_ALLE = PARK ? [...KAPITEL, PARK] : KAPITEL;
  // Seit 3.12.2026 (Fable S11): Ohne Zusatz spielt man frei wie die Kinder (?kind bleibt als alte Adresse gültig).
  // Testmodus nur für Lehrkräfte: ?test plus Lehrer-Code (einmal eingeben, das Gerät merkt es sich; oder ?test=CODE).
  // Dann ist alles offen, und es gibt Abkürzungen: Station als geschafft markieren, alles freispielen, Wiederholungen fällig machen.
  const LEHRER_CODE = 'turnier2027';
  const testAngabe = location.search.match(/[?&]test(?:=([^&]*))?/);
  let lehrer = false;
  try { lehrer = localStorage.getItem('catattack-lehrer') === '1'; } catch (e) { /* kein Speicher */ }
  if (testAngabe && testAngabe[1] && decodeURIComponent(testAngabe[1]).trim().toLowerCase() === LEHRER_CODE) {
    lehrer = true; try { localStorage.setItem('catattack-lehrer', '1'); } catch (e) { /* kein Speicher */ }
  }
  const TEST_GEWUENSCHT = !!testAngabe;
  const TEST = TEST_GEWUENSCHT && lehrer;
  const ALLE_FREI = TEST;

  // ---------- Fortschritt (nur im Browser) ----------
  const KEY = 'catattack-rohbau-v1';
  // Gespeicherten Stand prüfen: falsche Form darf nie zu einer leeren Seite führen (Fable S1)
  const istObjekt = x => x && typeof x === 'object' && !Array.isArray(x);
  function pruefeStand(d) {
    if (!istObjekt(d)) return { stars: {} };
    const stars = {};
    if (istObjekt(d.stars)) for (const [id, n] of Object.entries(d.stars)) { const z = Math.round(Number(n)); if (z > 0) stars[id] = Math.min(3, z); }
    const out = { ...d, stars };
    for (const f of ['log', 'seen', 'nachtraining', 'fehlversuche']) if (f in out && !istObjekt(out[f])) delete out[f];
    if ('ausgegeben' in out && !(Number(out.ausgegeben) >= 0)) delete out.ausgegeben;
    // Kätzchen (seit 12.12.): Variante aus der festen Liste, Spitzname höchstens 12 Zeichen
    if ('kaetzchen' in out) {
      const k = out.kaetzchen, ids = (window.KAETZCHEN || []).map(v => v.id);
      if (istObjekt(k) && ids.includes(k.variante)) out.kaetzchen = { variante: k.variante, name: typeof k.name === 'string' ? k.name.trim().slice(0, 12) : '', geschlecht: /^[mw]$/.test(k.geschlecht) ? k.geschlecht : window.KAETZCHEN.find(v => v.id === k.variante).alt || 'w' }; // Spielstände von vor den sechs Kätzchen behalten ihr Geschlecht
      else delete out.kaetzchen;
    }
    if ('ordenGesehen' in out && !Array.isArray(out.ordenGesehen)) delete out.ordenGesehen;
    if ('zimmerDa' in out && !(Array.isArray(out.zimmerDa) && out.zimmerDa.every(x => typeof x === 'string'))) delete out.zimmerDa;
    if ('schrankGesehen' in out && !(Array.isArray(out.schrankGesehen) && out.schrankGesehen.every(x => typeof x === 'string'))) delete out.schrankGesehen;
    if ('kleidung' in out && !(istObjekt(out.kleidung) && Object.entries(out.kleidung).every(([k, v]) => /^(kopf|augen|hals|pfote)$/.test(k) && typeof v === 'string' && /^[a-z]{1,12}$/.test(v)))) delete out.kleidung;
    // Partiebuch (seit 14.12.): die letzte fertige Partie gegen Krümel als Liste von Zügen (z. B. 'e2e4')
    if ('partiebuch' in out && !(istObjekt(out.partiebuch) && Array.isArray(out.partiebuch.zuege) && out.partiebuch.zuege.every(z => typeof z === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(z)))) delete out.partiebuch;
    if (istObjekt(out.partiebuch) && 'start' in out.partiebuch && !(typeof out.partiebuch.start === 'string' && /^[1-8pnbrqkPNBRQK\/]{15,90} [wb] [KQkq-]{1,4} [a-h1-8-]{1,2} \d+ \d+$/.test(out.partiebuch.start))) delete out.partiebuch.start;
    if ('cafeVorgabe' in out && !istObjekt(out.cafeVorgabe)) delete out.cafeVorgabe;
    if ('titelWahl' in out && !(typeof out.titelWahl === 'string' && /^[a-z0-9]{1,8}$/.test(out.titelWahl))) delete out.titelWahl;
    stufenUebernehmen(out); bauerUebernehmen(out); schlagenUebernehmen(out); mattbilderUebernehmen(out);
    return out;
  }
  // Seit 22.12.2026 ist in Kapitel 2 jede Runde ein eigener Stein (id, id-2, id-3 …). Wer die Station vorher geschafft hat,
  // hatte alle Runden gespielt: Die Sterne von Stufe 1 gelten einmalig auch für die übrigen Stufen. Jeder gespeicherte Stand
  // trägt danach `stufenK2`. Das Fischkonto bleibt gleich (die übernommenen Sterne bringen keine neuen Fische).
  function stufenUebernehmen(d) {
    if (d.stufenK2) return;
    const neu = ((window.KAPITEL2 || {}).stationen || []).filter(x => x.basis && x.id !== x.basis);
    if (neu.some(x => d.stars[x.id])) return; // schon mit einzelnen Stufen gespielt
    let mehr = 0;
    neu.forEach(x => { const n = d.stars[x.basis]; if (n) { d.stars[x.id] = n; mehr += n; } });
    if (mehr) d.ausgegeben = (Number(d.ausgegeben) || 0) + mehr;
  }
  // Seit 24.12.2026 ist die vierte Runde des Bauern ein eigener Stein („Bauer und Hindernis“). Wer den Bauern vorher geschafft hat,
  // hat sie gespielt und behält die Sterne dafür. Das Fischkonto bleibt gleich.
  function bauerUebernehmen(d) {
    const n = d.stars['k1-bauer1']; if (d.bauerK1 || !n || d.stars['k1-bauer-stopp']) return;
    d.stars['k1-bauer-stopp'] = n; d.ausgegeben = (Number(d.ausgegeben) || 0) + n;
  }
  // Seit 25.12.2026 beginnt der Mäusehafen mit „Was heißt Schlagen?“. Wer „Der Turm schlägt“ schon geschafft hat, muss nicht zurück.
  function schlagenUebernehmen(d) {
    const n = d.stars['k2-schlagen']; if (d.schlagenK2 || !n || d.stars['k2-was-schlagen']) return;
    d.stars['k2-was-schlagen'] = n; d.ausgegeben = (Number(d.ausgegeben) || 0) + n;
  }
  // Seit 27.12.2026 sind die vier Mattbilder des Mattturms eine Station. Wer alle vier geschafft hatte, behält sie (die schwächsten Sterne zählen).
  function mattbilderUebernehmen(d) {
    const alt = ['k5-grundreihe', 'k5-todeskuss', 'k5-treppe', 'k5-einfach'].map(id => d.stars[id] || 0); if (d.stars['k5-mattbilder'] || !alt.some(Boolean)) return;
    const n = Math.min(...alt), summe = alt.reduce((x, y) => x + y, 0); ['k5-grundreihe', 'k5-todeskuss', 'k5-treppe', 'k5-einfach'].forEach(id => { delete d.stars[id]; });
    if (n) d.stars['k5-mattbilder'] = n; d.ausgegeben = Math.max(0, (Number(d.ausgegeben) || 0) - (summe - n));
  }
  const store = {
    load() { let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; } return pruefeStand(d); },
    // Befund D-02 (Dezember 2026): Scheitert das Speichern (Privatmodus, voller Speicher, gesperrter Speicher), merkte
    // das bisher niemand. Jetzt erscheint ein dauerhafter Hinweis für Kind und Lehrkraft.
    save(d) { d.stufenK2 = 1; d.bauerK1 = 1; d.schlagenK2 = 1; try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { speicherWarnung(); return false; } }
  };
  function speicherWarnung() {
    if (document.getElementById('speicher-warnung')) return;
    const w = document.createElement('div');
    w.id = 'speicher-warnung'; w.setAttribute('role', 'alert');
    w.style.cssText = 'position:sticky;top:0;z-index:50;background:#fff3cd;color:#5c4400;border-bottom:2px solid #e0b100;padding:10px 14px;font-size:16px;line-height:1.35';
    w.textContent = 'Achtung: Dieser Browser speichert deine Sterne nicht. Wenn du die Seite schließt, sind sie weg. Sag bitte deiner Lehrerin oder deinem Lehrer Bescheid.';
    document.body.prepend(w);
  }
  // Schreibprobe beim Start: So sieht man das Problem sofort, nicht erst nach einer Stunde Spielen.
  try { localStorage.setItem(KEY + '-probe', '1'); localStorage.removeItem(KEY + '-probe'); } catch (e) { speicherWarnung(); }
  let progress = store.load();
  const starsOf = id => progress.stars[id] || 0;
  // Fischkonto (Kapitel 6): Jeder Stern bringt einen Fisch, und zwar nur einmal (Sterne einer Station steigen nur).
  // Ausgegeben wird an den Spielautomaten. Kontostand = alle Sterne − ausgegebene Fische.
  function fischKonto() { let n = 0; KAPITEL.forEach(ch => ch.stationen.forEach(x => { n += starsOf(x.id); })); return Math.max(0, n - (progress.ausgegeben || 0)); }
  function fischAusgeben(n) { if (fischKonto() < n) return false; progress.ausgegeben = (progress.ausgegeben || 0) + n; store.save(progress); return true; }
  function setStars(id, n) { if (n > starsOf(id)) { progress.stars[id] = n; store.save(progress); } }
  // Befunde D-04, C-04 (Dezember 2026): Ein Kapitel gilt als geschafft, wenn seine Prüfung bestanden ist, nicht wenn die
  // letzte Station Sterne hat. Vorher sperrte eine Station hinter der Prüfung das ganze nächste Kapitel, und eine Prüfung
  // in der Mitte ließ das nächste Kapitel ohne Prüfung öffnen.
  function kapitelGeschafft(ch) {
    const boss = ch.stationen.find(x => x.boss);
    return starsOf((boss || ch.stationen[ch.stationen.length - 1]).id) > 0;
  }
  // Ein Kapitel ist offen, wenn alle Kapitel in `voraus` geschafft sind oder hier schon Sterne liegen (dann bleibt Gelöstes
  // spielbar, auch aus Spielständen vor dem Sternmodell).
  const kapIdx = id => KAPITEL.findIndex(c => c.id === id);
  const ORT_SYMBOL = { k1: '🏡', k2: '🐭', k3: '🏟️', k4: '👑', k5: '🏰', k5c: '☕', k5b: '🗼', k6: '🐟', kl: '⛺', k10: '🏆', k5t: '🪜', k5d: '🏯', k7: '🎪', k8: '🔭', k9: '🌲' };
  const vorausKapitel = ci => (KAPITEL[ci].voraus || []).map(kapIdx).filter(j => j >= 0).map(j => KAPITEL[j]);
  // das Kapitel, das noch fehlt (für Sperrtexte); beim Turnierlager der erste noch offene Sternort
  const kapitelDavor = ci => { const v = vorausKapitel(ci); return v.find(c => !kapitelGeschafft(c)) || v[v.length - 1] || null; };
  // Kindertest (26.12.): Mit window.KAT_FORTSETZUNG endet das Spiel für Kinder nach Kapitel 1. Gespeicherte Sterne bleiben unangetastet; im Testmodus ist alles offen.
  const NUR_K1 = !!window.KAT_FORTSETZUNG && !TEST;
  const kapitelOffen = ci => ci === 0 || ALLE_FREI || !NUR_K1 && (vorausKapitel(ci).every(kapitelGeschafft) || KAPITEL[ci].stationen.some(x => starsOf(x.id) > 0));
  const sternGeschafft = () => STERN.filter(kapitelGeschafft).length;
  const turniertorOffen = () => STERN.length > 0 && sternGeschafft() === STERN.length;
  // Sperrtext für ein Kapitel, das noch zu ist (ohne Satzzeichen am Ende)
  const akkusativ = n => n.replace(/^(Das|Der|Die) /, m => ({ 'Das ': 'das ', 'Der ': 'den ', 'Die ': 'die ' })[m]);
  function sperrText(ci) {
    if (NUR_K1 && kapitelGeschafft(KAPITEL[0])) return 'Fortsetzung folgt';
    if (KAPITEL[ci].stern) return 'Die Sternorte öffnen sich nach dem Fischmarkt';
    if (ZIELWEG[0] === KAPITEL[ci]) return `Erst alle fünf Sternorte schaffen (${sternGeschafft()} von ${STERN.length}), dann öffnet sich das Turniertor`;
    const davor = kapitelDavor(ci); return davor ? `Erst ${akkusativ(davor.name)} schaffen` : 'Erst das Kapitel davor schaffen';
  }
  // Nach einer bestandenen Prüfung: das eine Kapitel, das genau jetzt dahinter folgt (nach dem Fischmarkt keins, die Wahl ist frei)
  function folgeKapitel(ci) {
    const id = KAPITEL[ci].id, nach = KAPITEL.map((c, j) => j).filter(j => (KAPITEL[j].voraus || []).includes(id) && vorausKapitel(j).every(kapitelGeschafft));
    return nach.length === 1 ? nach[0] : -1;
  }
  // Johannes 30.12.: Übergang zwischen den Kapiteln. Prüfung → Orden und Geschenk → Zimmer → Sprung aus dem Fenster (nach Kapitel 1 mit Hafenfilm) →
  // Landkarte: Das Schloss springt auf, die Welt wird farbig, das Kätzchen läuft hin. progress.weltNeu = { von, nach } merkt sich, was noch aufgeht.
  const IMMER_AUF = KEY === 'catattack-pruefseite'; // Prüfseite: bei jeder bestandenen Prüfung wieder zeigen, auch wenn dort schon alles gespielt ist
  const unbespielt = c => IMMER_AUF || !c.stationen.some(x => starsOf(x.id) > 0), filmDran = () => (IMMER_AUF || !seen('hafenfilm')) && !!window.Vorspann;
  const neueWelten = ci => KAPITEL.filter((c, j) => (c.voraus || []).includes(KAPITEL[ci].id) && vorausKapitel(j).every(kapitelGeschafft) && unbespielt(c)).map(c => c.id);
  function weltNeu() { // noch nicht aufgeschlossen; hat das Kind dort schon gespielt, ist nichts mehr zu zeigen
    const w = progress.weltNeu, nach = w && !NUR_K1 ? (w.nach || []).filter(id => kapIdx(id) >= 0 && unbespielt(KAPITEL[kapIdx(id)])) : [];
    return nach.length && kapIdx(w.von) >= 0 ? { von: w.von, nach } : null;
  }
  function weltGezeigt() { delete progress.weltNeu; store.save(progress); }
  // Johannes 1.1.: Das Kätzchen bleibt auf der Landkarte vor der Welt stehen, in der das Kind zuletzt war (progress.katzeAn = Kapitel-Kennung)
  function amOrt(ci) { const id = typeof ci === 'string' ? ci : KAPITEL[ci] && KAPITEL[ci].id; // oder ein Anleger von Flosses Boot
    if (id && progress.katzeAn !== id) { progress.katzeAn = id; store.save(progress); } }
  // Freischaltung: Die letzte Pflichtstation davor muss geschafft sein. Bonus-Stationen (Zeitrennen, Blitz, Labyrinth) sperren nichts.
  // Überspringen für Starke (Lehrkraft 11.12.): In Kapiteln mit `ueberspringen` gilt: Wer in der ersten Station einer Figur
  // (erste Station der Gruppe) 3 Sterne holt, für den werden die Übungen dieser Figur freiwillig (Labyrinth, Rennen,
  // fleißige Station, Pferdeäpfel). Regelstationen wie „Bauer wird Dame“ bleiben Pflicht, die Prüfung sowieso.
  const UEBUNG = new Set(['maze', 'race', 'mower', 'target', 'apples', 'apples2']);
  function gruppenStart(ch, i) { let f = i; while (f > 0 && ch.stationen[f - 1].gruppe === ch.stationen[i].gruppe) f--; return f; }
  function uebersprungen(ch, i) {
    const st = ch.stationen[i];
    const uebung = x => UEBUNG.has(x.typ) || !!x.uebung; // `uebung: true`: z. B. Blitz-Runden in Kapitel 4
    if (!ch.ueberspringen || st.bonus || st.pflicht || !uebung(st)) return false; // `pflicht: true`: bleibt auch mit 3 Sternen Pflicht (Lehrkraft 20.12.)
    const f = gruppenStart(ch, i);
    return f < i && !uebung(ch.stationen[f]) && starsOf(ch.stationen[f].id) === 3;
  }
  const freiwillig = (ch, i) => !!ch.stationen[i].bonus || uebersprungen(ch, i);
  function unlocked(ch, i) {
    // Johannes 25.12.: `nach: '<Station>'` öffnet eine Extra-Station erst, wenn das Kind dort vorbeikommt (Anlegestelle im Mäusehafen). Wer davon schon Sterne hat, behält den Zugang
    const nach = ch.stationen[i].nach; if (nach && !ALLE_FREI && !starsOf(nach) && !ch.stationen.some(x => x.nach === nach && starsOf(x.id))) return false;
    // Lehrkraft 19.12. (Paket 6): `ab: '<Kapitel>'` öffnet eine Station erst, wenn dieses Kapitel geschafft ist (Training mit Mira)
    const ab = ch.stationen[i].ab; if (ab && !ALLE_FREI) { const c = KAPITEL[kapIdx(ab)]; if (c && !kapitelGeschafft(c)) return false; }
    if (ALLE_FREI || i === 0 || starsOf(ch.stationen[i].id) > 0) return true;
    for (let j = i - 1; j >= 0; j--) if (!freiwillig(ch, j)) return starsOf(ch.stationen[j].id) > 0;
    return true;
  }
  // Goldener Stempel (Lehrkraft 11.12.): alle Stationen des Kapitels mit 3 Sternen
  const sterneKapitel = ch => ch.stationen.reduce((n, x) => n + starsOf(x.id), 0);
  // Lehrkraft 19.12.2026: Silber = Pflichtstationen und Prüfung geschafft (= kapitelGeschafft, der Orden).
  // Gold = zusätzlich alle Extra-Stationen (früher „Kür“) geschafft und die Prüfung fehlerfrei (3 Sterne). Vergolden geht jederzeit.
  // goldFehlt(ch): was noch fehlt (null, solange das Kapitel nicht geschafft ist)
  function goldFehlt(ch) {
    if (!ch || !kapitelGeschafft(ch)) return null;
    const boss = ch.stationen.find(x => x.boss);
    // Audit 19.12.: Spielautomaten (typ 'automat') vergeben nie Sterne und zählen deshalb nicht zur Kür
    // Lehrkraft 20.12. (Test Kapitel 1): Übungen, die nach 3 Sternen freiwillig wurden, sind Extra-Stationen und gehören zu Gold
    // Reine Freizeitspiele (ohneGold) dürfen bestehende Goldorden nicht verändern.
    return { kuer: ch.stationen.filter((x, j) => ((x.bonus && !x.ohneGold && x.typ !== 'automat') || uebersprungen(ch, j)) && !starsOf(x.id)), pruefung: !!boss && starsOf(boss.id) < 3, boss };
  }
  const kapitelGold = ch => { const f = goldFehlt(ch); return !!f && !f.kuer.length && !f.pruefung; };
  // Erkennungsaufgaben: bestanden erst ab drei Vierteln richtig (z. B. 6 von 8); Sterne zeigen die Güte
  // Lösungspfeil (Fable W6): in einer Aufgabe gebraucht → höchstens 2 Sterne, in mehreren → höchstens 1
  const pfeilDeckel = (stars, pfeilIn) => pfeilIn.size > 1 ? Math.min(stars, 1) : pfeilIn.size === 1 ? Math.min(stars, 2) : stars;
  // ersterVersuch: errors = Zahl der Aufgaben, die nicht beim ersten Versuch klappten (Stationen mit mehreren Versuchen, Fable W1)
  function quizResult(errors, n, ersterVersuch = false) {
    const right = Math.max(0, n - errors), need = Math.ceil(n * 0.75), wie = ersterVersuch ? ' beim ersten Versuch' : '';
    if (right < need) return [0, `${right} von ${n}${wie} richtig. Zum Weiterkommen brauchst du mindestens ${need}. Versuch es gleich noch einmal!`];
    return [errors === 0 ? 3 : errors === 1 ? 2 : 1, errors ? `${right} von ${n}${wie} richtig.` : 'Alles richtig!'];
  }
  // ---------- Lernprotokoll und verteilte Wiederholung (seit 1.12.2026) ----------
  // Je Station: wie oft, wann zuletzt, letzte und beste Sterne, Wiederholungsstufe, nächste fällige Wiederholung.
  // Stufe steigt bei 2–3 Sternen (Abstand 1, 2, 4, 8, 16, 32 Tage), fällt bei 0–1 Sternen auf 0 zurück.
  const KOMP = window.KOMPETENZ || {}, ABZ = window.ABZEICHEN || [], ORTE = window.TURNIER_ORTE || [];
  // Übungen: drei Versuche pro Aufgabe; danach zeigt Mira die Lösung, und die Aufgabe kommt gleich noch einmal
  const VERSUCHE = 3;
  const DAY = 864e5, STUFEN = [1, 2, 4, 8, 16, 32];
  const ALLES_FAELLIG = /[?&]alles-faellig\b/.test(location.search); // zum Testen: alle Wiederholungen sofort fällig
  function logResult(id, stars, training) {
    progress.log = progress.log || {};
    const L = progress.log[id] || { n: 0, stufe: 0 };
    L.n++; L.last = Date.now(); L.stars = stars; L.best = Math.max(L.best || 0, stars);
    if (training) L.training = (L.training || 0) + 1;
    L.stufe = stars >= 2 ? Math.min((L.n > 1 ? L.stufe + 1 : 0), STUFEN.length - 1) : 0;
    L.faellig = Date.now() + STUFEN[L.stufe] * DAY;
    progress.log[id] = L; store.save(progress);
  }
  function findStation(id) {
    for (let ci = 0; ci < KAPITEL_ALLE.length; ci++) { const i = KAPITEL_ALLE[ci].stationen.findIndex(x => x.id === id); if (i >= 0) return { ci, i, st: KAPITEL_ALLE[ci].stationen[i] }; }
    return null;
  }
  // Kurzfassung einer Station für das Training (null = eignet sich nicht, z. B. Partien, Zeitrennen, Prüfungen)
  const KURZ = {
    quiz: st => (st.zeit ? null : { runden: 4 }),
    collect: st => { const g = st.runden.filter(x => x.gen); return { demo: false, runden: (g.length >= 2 ? g : st.runden).slice(-2).map(x => ({ ...x, help: Math.max(2, x.help) })) }; },
    bauernwahl: () => ({ demo: false }),
    mower: st => ({ maeuse: st.maeuse.length > 1 ? st.maeuse.slice(1, 3) : st.maeuse }),
    target: () => ({ ziele: 2 }),
    whofish: () => ({ runden: 3 }),
    setup: () => ({}),
    attacked: () => ({ runden: 3 }), defended: () => ({ runden: 3 }), trade: st => (st.aufgaben ? { aufgaben: shuffle(st.aufgaben).slice(0, 4) } : { runden: 3 }), values: () => ({ runden: 3 }), // trade: die Station zählt st.aufgaben (Fehlerliste 18.12., F6)
    guard: st => ({ aufgaben: st.aufgaben.slice(0, 1) }),
    falle: () => ({ anzahl: 2 }),
    safe: () => ({ anzahl: 2 }),
    aim: st => ({ runden: st.runden.slice(0, 2) }),
    attack: st => ({ figuren: st.figuren.slice(0, 3) }),
    kingwalk: () => ({ runden: 2 }),
    checkquiz: () => ({ runden: 4 }),
    kingduel: () => ({ runden: 2, stufen: [[3, 5, 1], [4, 6, 2]] }),
    givecheck: st => (st.blitz ? null : { aufgaben: shuffle(st.aufgaben).slice(0, 3) }),
    escape: st => (st.blitz ? null : { aufgaben: st.aufgaben.slice(0, 2) }),
    flight: () => ({ runden: 3 }), mattquiz: () => ({ runden: 4 }), pattquiz: () => ({ runden: 3 }), pattfalle: () => ({ anzahl: 2 }),
    mate: st => (st.boss || st.zufall ? null : st.pfad != null ? { auswahl: 3 } : { anzahl: 3 }),
    special: st => ({ runden: st.runden.filter(r => !r.frage).slice(0, 2).concat(st.runden.filter(r => r.frage).slice(0, 1)) }),
    buchstaben: () => ({ runden: 4 }), zaehlen: () => ({ runden: 3 }), aufbau: () => ({ runden: 2, groessen: [3, 4] }),
    zuglesen: () => ({ runden: 3 }), zugschreiben: () => ({ runden: 3 }),
    bedroht: st => ({ zeit: 30, sterne: (st.sterne || [5, 10, 15]).map(x => Math.ceil(x / 2)) }),
    taktik: st => (st.boss ? null : { anzahl: 3 }), gabelfeld: () => ({ runden: 3 }), linienfeld: () => ({ runden: 3 }), remisquiz: st => (st.boss ? null : { runden: 4 }), dauerschach: () => ({ anzahl: 1 }), alleschach: () => ({ runden: 2 }), zugwahl: st => ({ runden: shuffle(st.runden).slice(0, 2) }), quadrat: () => ({ runden: 3 }), diplom: () => ({ kurz: true }),
    preise: () => ({ runden: 4 }), material: () => ({ runden: 3 }), einkauf: st => ({ runden: st.runden.slice(0, 2) }),
    mattlehrgang: st => ({ runden: 1, hilfen: [st.phase.length === 1 ? 'ohne' : 'kasten'] }) // Wiederholung: eine Stellung, ohne Vorführung
  };
  function kurz(st) {
    if (st.boss || st.bonus) return null;
    const f = KURZ[st.typ], o = f && f(st);
    return o ? { ...st, ...o, kurz: true, intro: 'Kurz wiederholen: ' + st.intro } : null;
  }
  // Miras Trainingsplatz: zuletzt Schwieriges, fällige Wiederholungen, dazu das aktuelle Lernziel. Höchstens eine Station je Fähigkeit.
  function trainingsplan(max = 5) {
    const L = progress.log || {}, now = Date.now(), out = [], cand = [];
    KAPITEL.forEach((ch, ci) => ch.stationen.forEach((st, i) => { const l = L[st.id]; if (l && KOMP[st.id] && kurz(st)) cand.push({ ci, i, st, l }); }));
    const add = (x, grund) => {
      if (out.length >= max || out.some(o => o.st.id === x.st.id || KOMP[o.st.id].f === KOMP[x.st.id].f)) return;
      out.push({ ...x, grund });
    };
    cand.filter(x => x.l.stars <= 1).sort((a, b) => b.l.last - a.l.last).slice(0, 2).forEach(x => add(x, 'Zuletzt schwierig'));
    cand.filter(x => ALLES_FAELLIG || x.l.faellig <= now).sort((a, b) => a.l.faellig - b.l.faellig).forEach(x => add(x, 'Wiederholung'));
    if (out.length) { const cur = cand.slice().sort((a, b) => b.l.last - a.l.last)[0]; if (cur) add(cur, 'Aktuelles Lernziel'); }
    return out;
  }
  const kannHtml = (st, stars) => (stars > 0 && KOMP[st.id] ? `<p class="kann">✓ ${KOMP[st.id].kann}</p>` : '');
  // Fenster ohne Bindung an eine Station (Startseite, Ende eines Trainings)
  function popup(html, btns) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'overlay';
      o.innerHTML = `<div class="card">${html}<div class="row">${btns.map((b, k) => `<button class="btn${k === 0 ? ' primary' : ''}" data-k="${k}">${b}</button>`).join('')}</div></div>`;
      document.body.appendChild(o);
      o.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { o.remove(); res(+b.dataset.k); }));
    });
  }
  // ---------- Training (Miras Trainingsplatz und Nachtraining nach einer Prüfung) ----------
  let trainingRun = null; // { items: [{ ci, i, st }], k, results, titel, back: { ci, i } | null }
  function startTraining(ids, titel, back = null, nurKurz = false) {
    const items = ids.map(findStation).filter(Boolean).map(x => ({ ...x, st: kurz(x.st) || (nurKurz ? null : x.st) })).filter(x => x.st);
    if (!items.length) { showHome(); return; }
    trainingRun = { items, k: 0, results: [], titel, back };
    openStation(items[0].ci, items[0].i, { training: true, st: items[0].st });
  }
  async function trainingNext(stars) {
    const R = trainingRun; if (!R) { showHome(); return; }
    R.results.push({ titel: R.items[R.k].st.titel, stars }); R.k++;
    if (R.k < R.items.length) { const it = R.items[R.k]; openStation(it.ci, it.i, { training: true, st: it.st }); return; }
    trainingRun = null;
    progress.trainiert = Date.now();
    if (R.back) { const id = KAPITEL[R.back.ci].stationen[R.back.i].id; progress.nachtraining = progress.nachtraining || {}; progress.nachtraining[id] = (progress.nachtraining[id] || 0) + 1; }
    store.save(progress);
    showHome();
    const liste = R.results.map(r => `<li>${r.titel} ${starHtml(r.stars)}</li>`).join('');
    if (R.back) {
      const k = await popup(`<h3>Training geschafft!</h3><ul class="tlist">${liste}</ul><p>Jetzt bist du gut vorbereitet. Versuchst du die Prüfung noch einmal?</p>`, ['Zur Prüfung', 'Später']);
      if (k === 0) openStation(R.back.ci, R.back.i);
    } else await popup(`<h3>Training geschafft!</h3><ul class="tlist">${liste}</ul><p>Mira: „Gut gemacht! Was man wiederholt, vergisst man nicht.“</p>`, ['Weiter']);
  }
  // Prüfungsende (Kapitel 1, 2, 4, 5): bestanden ab einem Fehler weniger als Aufgaben, sonst Nachtraining anbieten
  function examEnd(ctx, st, o) {
    // Lehrkraft 19.12.: In den Sternorten und im Finale genügen 4 von 6 (st.bestehen); alles richtig = 3 Sterne (Gold möglich)
    const n = o.results.length, right = o.results.filter(r => r.ok).length, need = Math.min(n, st.bestehen || n - 1);
    if (right >= need) { ctx.finish(right === n ? 3 : right >= n - 1 ? 2 : 1, `${right} von ${n} richtig. ${o.bossText || 'Geschafft!'}${right < n ? ' Alles richtig ergibt drei Sterne, das kannst du jederzeit nachholen.' : ''}`); return; }
    // Nachtraining zum verfehlten Lernziel: erst nach Aufgabentopf (z. B. gabel.p → Bauerngabel), sonst nach Motiv
    const arts = [...new Set(o.results.filter(r => !r.ok).flatMap(r => [r.pool, r.art]).filter(a => a && (o.nachtraining || {})[a]))];
    const ids = [...new Set(arts.flatMap(a => (o.nachtraining || {})[a] || []))].slice(0, 3);
    const namen = ids.map(id => { const f = findStation(id); return f ? `„${f.st.titel}“` : ''; }).filter(Boolean).join(', ');
    ctx.finish(0, `${right} von ${n} richtig. Zum Bestehen brauchst du ${need}.` + (namen ? ` Mira hat ein kurzes Training für dich: ${namen}.` : ''), { nachtraining: ids });
  }
  const starHtml = (n, max = 3) => '<span class="stars">' + '★'.repeat(n) + '<span class="off">' + '★'.repeat(max - n) + '</span></span>';

  // ---------- Vorlesen (Stimme des Geräts) ----------
  const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  function speak(text) {
    if (!canSpeak) return;
    if (window.STIMME) window.STIMME.still(); // nie zwei Stimmen gleichzeitig
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 0.95;
      const v = speechSynthesis.getVoices().find(x => /^de/i.test(x.lang)); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* Vorlesen nicht möglich */ }
  }
  function stopSpeak() { if (window.STIMME) window.STIMME.still(); if (canSpeak) try { speechSynthesis.cancel(); } catch (e) { } }
  const speakBtn = () => (canSpeak ? '<button class="speak" aria-label="Vorlesen">🔊</button>' : '');

  // ---------- Kätzchen, Namensschild und Orden (UX-Konzept 1, Lehrkraft 12.12.) ----------
  const ORDEN = window.ORDEN || [], KAETZCHEN = window.KAETZCHEN || [];
  // Lehrkraft 21.12.: Erinnerungsstücke (window.ERINNERUNGEN in kompetenzen.js). Man besitzt ein Stück, sobald der Ort geschafft ist.
  const ERINNERUNGEN = window.ERINNERUNGEN || [], PLATZ = window.ERINNERUNG_PLATZ || {};
  const escHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const katze = () => progress.kaetzchen || null;
  const variante = () => KAETZCHEN.find(v => katze() && v.id === katze().variante) || KAETZCHEN[0] || { name: '', farbe: '#999' };
  const istMaedchen = () => ((katze() || {}).geschlecht || variante().alt) !== 'm'; // Mädchen oder Junge wählt das Kind (28.12.), davon hängen die Titel ab
  // Lehrkraft 24.12.: gemalte Orden (bilder/orden-<kapitel>.webp in Silber, -gold in Gold) und gemalter Pokal
  // Seit 27.12. liegen alle 22 Orden in einem Bild (tools/orden/sammeln.py): oben silbern, unten golden
  const ORDEN_REIHE = ['k1', 'k2', 'k3', 'k4', 'k5', 'k5d', 'k5t', 'k6', 'k7', 'k8', 'k9'];
  const ordenBild = (o, gold) => `<svg class="orden-bild" viewBox="${ORDEN_REIHE.indexOf(o.kap) * 174} ${gold ? 193 : 0} 168 187" aria-hidden="true"><image href="bilder/orden-alle.webp?v=1" width="1914" height="386"/></svg>`;
  const POKAL_BILD = '<img class="orden-bild" src="bilder/orden-pokal.webp?v=1" alt="" draggable="false">';
  const ordenTitel = o => o.titel[istMaedchen() ? 1 : 0];
  const kapIndex = id => KAPITEL.findIndex(ch => ch.id === id);
  const ordenVon = ch => ORDEN.find(o => ch && o.kap === ch.id) || null;
  // „Orden vom Fischmarkt“, „Orden von der Zirkuswiese“
  const ordenVom = o => (/e$/.test(o.ort) ? 'von der ' : 'vom ') + o.ort;
  const ordenHat = o => { const ci = kapIndex(o.kap); return ci >= 0 && kapitelGeschafft(KAPITEL[ci]); };
  const ordenGold = o => { const ci = kapIndex(o.kap); return ci >= 0 && kapitelGold(KAPITEL[ci]); };
  // Fehlerliste 18.12. (F5): Nach dem Sieg im Finale gibt es den Pokal und den Ehrentitel „Turniersieger/-in“.
  const POKAL_TITEL = ['Turniersieger', 'Turniersiegerin'];
  const pokalGewonnen = () => { const ci = kapIndex('k10'); return ci >= 0 && kapitelGeschafft(KAPITEL[ci]); };
  // Lehrkraft 20.12. („Ordenstitel nach Wahl“): Im Regal wählt das Kind, welcher Titel auf dem Namensschild steht
  // (progress.titelWahl = Kennung des Kapitels oder 'pokal'). Ohne Wahl: Pokal, sonst der zuletzt erworbene Orden.
  const titelGewaehlt = () => { const w = progress.titelWahl; if (w === 'pokal') return pokalGewonnen() ? w : null; const o = ORDEN.find(x => x.kap === w); return o && ordenHat(o) ? w : null; };
  function ehrentitel() {
    const w = titelGewaehlt();
    if (w === 'pokal') return POKAL_TITEL[istMaedchen() ? 1 : 0];
    if (w) return ordenTitel(ORDEN.find(x => x.kap === w));
    if (pokalGewonnen()) return POKAL_TITEL[istMaedchen() ? 1 : 0];
    const hat = ORDEN.filter(ordenHat); return hat.length ? ordenTitel(hat[hat.length - 1]) : '';
  }
  function namensschild() { const n = (katze() || {}).name || '', t = ehrentitel(); return n && t ? n + ' · ' + t : n || t; }
  // Prolog: {hallo} wird zur persönlichen Begrüßung
  const mitHallo = t => String(t).replace('{hallo}', katze() && katze().name ? 'Hallo, ' + escHtml(katze().name) + '! ' : 'Hallo! ');
  // Weiterlernen: erste noch nicht geschaffte Pflichtstation am aktuellen Ort, sonst die Prüfung; Bonus nie von selbst
  function naechsteStation() {
    // erst der Pflichtweg; danach ein angefangener Sternort, sonst der nächste in Miras Empfehlung; dann Turnierlager und Turnier
    const offenNoch = c => kapitelOffen(c) && !kapitelGeschafft(KAPITEL[c]);
    let ci = KAPITEL.findIndex((ch, c) => !ch.stern && PFLICHTWEG.includes(ch) && offenNoch(c));
    if (ci < 0) ci = KAPITEL.findIndex((ch, c) => ch.stern && offenNoch(c) && sterneKapitel(ch) > 0);
    if (ci < 0) ci = KAPITEL.findIndex((ch, c) => ch.stern && offenNoch(c));
    if (ci < 0) ci = KAPITEL.findIndex((ch, c) => ZIELWEG.includes(ch) && offenNoch(c));
    if (ci < 0) return null;
    const ch = KAPITEL[ci];
    let i = ch.stationen.findIndex((st, j) => !st.bonus && !uebersprungen(ch, j) && !starsOf(st.id) && unlocked(ch, j));
    if (i < 0) i = ch.stationen.findIndex(st => st.boss);
    if (i < 0) i = 0;
    return { ci, i, ch, st: ch.stationen[i] };
  }

  // ---------- Szenen der Geschichte (Bilder mit Sprechblase) ----------
  const seen = key => (progress.seen || {})[key];
  // st.demoTitel: Name des ▶-Steins. (In Kapitel 5 heißt `demo` etwas anderes, dort bleibt alles, wie es ist.)
  // Lehrkraft 24.12.: In Kapitel 1 ist die Vorführung (▶) ein eigener Stein ohne Sterne. Die Station danach geht erst auf, wenn man sie einmal gesehen hat.
  const demoKey = st => 'demo-' + (st.demo === true ? st.figur : st.demo);
  const demoOffen = st => !!st.demoTitel && !ALLE_FREI && !starsOf(st.id) && !seen(demoKey(st));
  // Nummer im Titel: in Kapitel 1 je Gebiet neu und gleich der Zahl auf dem Stein, in den anderen Kapiteln laufend; Extra-Stationen ohne Nummer
  function stationsNummer(ch, i) {
    const st = ch.stationen[i]; if (st.bonus) return '';
    if (ch.id === 'k2') return st.boss ? '' : new Set(ch.stationen.slice(0, i + 1).filter(x => !x.bonus).map(STEIN_VON)).size; // Hafenkarte: alle Stufen eines Steins haben dieselbe Nummer, die Prüfung keine
    if (ch.id !== 'k1') return ch.stationen.slice(0, i + 1).filter(x => !x.bonus).length;
    return st.boss || st.gruppe === 'Aufstellung' ? '' : ch.stationen.slice(0, i + 1).filter(x => !x.bonus && x.gruppe === st.gruppe).length;
  }
  function markSeen(key) { progress.seen = progress.seen || {}; if (!progress.seen[key]) { progress.seen[key] = 1; store.save(progress); } }
  let hafenEinstieg = null;
  const bildVon = p => `bilder/${p.bild}.webp?v=${/^k3-(start-[34]|baron-2|dank)$|^k1-thron/.test(p.bild) ? 4 : /^k[23]-(start-[34]|baron-2|dank)$|^k1-thron/.test(p.bild) ? 3 : /^(k5-(start-3|baron-2|dank)|k5t-dank|k5b-ende-1)$/.test(p.bild) ? 5 : /^(k1-(thron|(start-3|baron-2|dank|kekse-[13])$)|k4-(start-([134]|kruemel)|baron|dank|ende-(kruemel|versprechen)))/.test(p.bild) ? 2 : 1}`;
  // Bilder der Startgeschichte eines Kapitels zum Vorausladen (js/vorladen.js); leer, wenn das Kind sie schon kennt
  const startBilder = chId => (seen(chId + '-start') ? [] : ((window.STORY || {})[chId] || {}).start || []).filter(p => p.bild).map(bildVon);
  function showScene(chId, part, alive = () => true) {
    // Hafenfilm als Einführung in Kapitel 2: nur für Spielstände, die ihn nach dem ersten Orden weder gesehen noch übersprungen haben
    if (chId === 'k2' && part === 'start' && hafenEinstieg) return hafenEinstieg; // Karte wird während des Films neu gezeichnet (Handy gedreht): nichts doppelt
    if (chId === 'k2' && part === 'start' && !seen('k2-start') && !seen('hafenfilm') && kapitelGeschafft(KAPITEL[0]) && window.Vorspann) {
      stopSpeak(); const film = Vorspann.spiele('hafen'); markSeen('hafenfilm'); return (hafenEinstieg = film.then(() => { hafenEinstieg = null; return showScene(chId, part, alive); }));
    }
    const panels = (window.STORY && STORY[chId] && STORY[chId][part]) || [];
    if (!panels.length) return Promise.resolve();
    // Fable 20.12. (K3): An den Sternorten spricht der Baron „spät“ (p.spaet), wenn das Kind schon drei Sternorden
    // aus anderen Orten hat. So passt sein Wandel zu jeder Reihenfolge der Sternorte.
    const spaet = STERN.filter(c => c.id !== chId && kapitelGeschafft(c)).length >= 3;
    // Lehrkraft 23.12.: Bilder ruckelten beim Laden. Jetzt WebP, und alle Bilder einer Szene werden sofort im Voraus geholt.
    // Lehrkraft 24.12.: Das gewählte Kätzchen reagiert auf die Szene, jedes nach seinem Wesen (kz in js/story.js)
    // Seit 28.12.: Drückt der Ausruf eines Kätzchens ein anderes Gefühl aus als bei den übrigen, hat es dort seine eigene Haltung (kz.eigen)
    const kzId = variante().id || 'rot', mitHaltung = z => ({ ...z, pose: (z.eigen && z.eigen[kzId]) || z.pose }), kzBild = z => z.pose === 'sitzt' ? `bilder/kaetzchen-${kzId}.png?v=2` : `bilder/kz-${kzId}-${z.pose}.webp?v=2`;
    const kzHtml = z => { const h = z.h || 56, art = `${z.pose}${z.dreh ? ' dreh' : ''}`;
      return `${z.steg ? `<i class="scene-steg${z.dreh ? ' dreh' : ''}"></i>` : ''}<div class="scene-kz ${art}${z.steg ? ' steht' : ''}" style="left:${z.x}%;height:${h}%"><img alt="" src="${kzBild(z)}"></div>${z.sagt && z.sagt[kzId] ? `<span class="kz-sagt ${art}${z.oben ? ' oben' : ''}" style="max-width:${z.breit || 37}%;--h:${z.pose === 'rennt' ? Math.round(h * .77) : h}%">${z.sagt[kzId]}</span>` : ''}`; };
    const vorrat = panels.flatMap(p => p.kz ? [bildVon(p), kzBild(mitHaltung(p.kz))] : [bildVon(p)]).map(src => { const b = new Image(); b.src = src; return b; });
    return new Promise(res => {
      let k = 0;
      const o = document.createElement('div'); o.className = 'overlay scene'; o.vorrat = vorrat;
      document.body.appendChild(o);
      const close = () => { stopSpeak(); o.remove(); clearInterval(stop); res(); };
      const stop = setInterval(() => { if (!alive()) close(); }, 300);
      // Befund C-14: Regieanweisung und Bildname nur im Testmodus; Kinder sehen bis zu den echten Bildern nur den Sprecher.
      function draw() {
        const gesichter = true; // seit 24.12. haben alle Figuren ein gemaltes Gesicht
        const p0 = panels[k], sp = SPRECHER[p0.sprecher] || { name: '', kurz: '?', farbe: '#777' };
        const p = { ...p0, text: mitHallo(spaet && p0.spaet ? p0.spaet : p0.text) };
        o.innerHTML = `<div class="card scene-card">
          <div class="scene-pic" data-licht="${p.bild === 'k4-ende-2' ? 'nacht' : /^k5(-(baron-1|dank|ende-kruemel|ende-3)|c-start-1|c-ende-2|t-.*|b-ende-[12])$/.test(p.bild) ? 'arena' : { k2: 'hafen', k3: 'arena', k4: 'saal', k5: 'saal', k5c: 'saal', k5b: 'saal', k6: 'hafen' }[chId] || 'dorf'}"><img class="scene-bild" alt="" src="${bildVon(p)}" onload="this.classList.add('da')" onerror="this.remove()">${p.kz ? kzHtml(mitHaltung(p.kz)) : ''}${TEST ? `<span class="scene-ph">Bild ${p.bild}<br><small>${p.motiv}</small></span>` : `<span class="scene-ph"><span class="avatar" style="${window.kopfStil(sp, gesichter)};width:84px;height:84px;font-size:36px;display:inline-flex;align-items:center;justify-content:center">${window.kopfText(sp, gesichter)}</span></span>`}</div>
          <div class="bubble"><span class="avatar" style="${window.kopfStil(sp, gesichter)}">${window.kopfText(sp, gesichter)}</span><div><b>${sp.name}</b><p>${p.text}</p></div>${speakBtn()}</div>
          <div class="row"><button class="btn" data-a="skip">Überspringen</button><button class="btn primary" data-a="next">${k + 1 < panels.length ? 'Weiter' : 'Los geht es!'}</button></div>
          <div class="dots">${panels.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div></div>`;
        if (window.STIMME) window.STIMME.spiele(p0.bild); // die ID einer Szene ist der Name ihres Bildes (vertonung/)
        o.querySelector('[data-a=next]').addEventListener('click', () => { stopSpeak(); if (++k < panels.length) draw(); else close(); });
        o.querySelector('[data-a=skip]').addEventListener('click', close);
        const sb = o.querySelector('.speak'); if (sb) sb.addEventListener('click', () => { if (!window.STIMME || !window.STIMME.nochmal(p0.bild)) speak(p.text); });
      }
      draw();
    });
  }

  // Kann-Sätze eines Kapitels (jeder Satz einmal), abgehakt, wenn eine zugehörige Station bestanden ist
  function kannListe(ch) {
    const m = new Map();
    ch.stationen.forEach(st => { const K = KOMP[st.id]; if (!K || st.bonus) return; const ok = starsOf(st.id) > 0; m.set(K.kann, (m.get(K.kann) || false) || ok); });
    return [...m].map(([kann, ok]) => ({ kann, ok }));
  }
  // ---------- Druckseite „Das kann ich schon“ (für die Mappe oder die Eltern) ----------
  function showDruck() {
    current = null; stopSpeak();
    const app = $('#app');
    const datum = new Date().toLocaleDateString('de-DE');
    const has = a => a.stationen.every(id => starsOf(id) >= (a.min || 2));
    let html = `<div class="druck"><div class="no-print tools"><button class="btn primary" id="print">Drucken</button><button class="btn" id="zurueck">Zurück</button></div>
      <h1>Das kann ich schon!</h1><p>Name: ______________________ &nbsp;&nbsp; Klasse: ______ &nbsp;&nbsp; Stand: ${datum}</p>
      <h2>Meine Orden <small>(${ORDEN.filter(ordenHat).length} von ${ORDEN.length})</small></h2><ul class="kannliste">${ORDEN.map(o => `<li>${ordenHat(o) ? '☑' : '☐'} ${o.ort}: ${ordenTitel(o)}${ordenGold(o) ? ' (golden)' : ''}</li>`).join('')}</ul>`;
    KAPITEL.forEach(ch => {
      const L = kannListe(ch), n = L.filter(x => x.ok).length;
      html += `<h2>${ch.titel} · ${ch.name} <small>(${n} von ${L.length})</small></h2><ul class="kannliste">${L.map(x => `<li>${x.ok ? '☑' : '☐'} ${x.kann}</li>`).join('')}</ul>`;
    });
    const ab = ABZ.filter(has);
    html += `<h2>Abzeichen</h2><p>${ab.length ? ab.map(a => `${a.icon} ${a.name}`).join(' · ') : 'Noch keine – das kommt!'}</p></div>`;
    app.innerHTML = html;
    $('#print').addEventListener('click', () => { try { window.print(); } catch (e) { /* Drucken nicht möglich */ } });
    $('#zurueck').addEventListener('click', showHome);
    window.scrollTo(0, 0);
  }
  // ---------- Katzenzimmer (UX-Konzept 1, Lehrkraft 12.12.) ----------
  // Erster Start: Kätzchen wählen, Spitzname (freiwillig), Prolog. Danach öffnet die App immer im Zimmer:
  // Landkarte (die Übersicht mit allen Stationen), Schrank (vorerst Kätzchen und Spitzname), Regal (Orden), „Weiterlernen“.
  function seiteLeeren() { current = null; stopSpeak(); trainingRun = null; const app = $('#app'); app.classList.remove('station-view', 'kd-view', 'wk-view'); return app; }
  const erinnerungHat = e => { const ci = kapIndex(e.kap); return ci >= 0 && kapitelGeschafft(KAPITEL[ci]); };
  const getragen = () => Object.entries(progress.kleidung || {}).map(([slot, id]) => ERINNERUNGEN.find(e => e.id === id && e.slot === slot)).filter(e => e && erinnerungHat(e));
  // Lehrkraft 24.12.: gemalte Geschenke statt Emojis (bilder/stueck-<id>.webp); das Monokel bleibt gezeichnet, es sitzt genau auf dem Auge
  const stueckBild = e => e.id === 'monokel' ? e.symbol : `<img class="stueck" src="bilder/stueck-${e.id}.webp?v=1" alt="" draggable="false">`;
  const trageHtml = liste => liste.map(e => `<span class="kz-trage ${e.slot} st-${e.id}">${stueckBild(e)}</span>`).join('');
  // Lehrkraft 23.12.: gezeichnete Kätzchen statt Kopf aus Formen (bilder/kaetzchen-<id>.png, alle im selben Rahmen, damit Hut, Brille und Schal passen)
  const fellHtml = (v, cls = '', tragen = '') => `<span class="kz-figur${cls ? ' ' + cls : ''}" data-kz="${v.id || 'rot'}" aria-hidden="true"><img src="bilder/kaetzchen-${v.id || 'rot'}.png?v=2" alt="" draggable="false">${tragen}</span>`;
  const schrankNeu = () => ERINNERUNGEN.some(e => erinnerungHat(e) && !(progress.schrankGesehen || []).includes(e.id));
  function anziehen(e, an = true) {
    const k = { ...(progress.kleidung || {}) };
    if (an) k[e.slot] = e.id; else if (k[e.slot] === e.id) delete k[e.slot];
    progress.kleidung = k; store.save(progress);
  }
  // Film abspielen; fehlt er oder lädt er nicht, kommt die Bildergeschichte. Verändert keinen Spielstand.
  function vorspann() {
    stopSpeak(); const film = window.Vorspann ? Vorspann.spiele() : Promise.resolve('ersatz');
    return film.then(wie => wie === 'ersatz' ? showScene('prolog', 'start').then(() => 'ersatz') : wie);
  }
  // Hafenfilm nach dem ersten Orden (Mike 26.12., claude/maeusehafen-cliffhanger.md). Einmal von selbst; gemerkt wird vor dem Abspielen.
  // Solange Kapitel 2 zu ist (Testversion) oder auf der Prüfseite, steht am Ende „Fortsetzung folgt …“
  async function hafenfilm(knopf = 'Zurück ins Katzenzimmer') {
    stopSpeak(); const film = Vorspann.spiele('hafen'); markSeen('hafenfilm'); await film;
    await Vorspann.abspann(['Kapitel 2', 'Mäusehafen', ...(knopf === 'Zurück ins Katzenzimmer' && (!kapitelOffen(1) || window.KAT_FORTSETZUNG) ? ['Fortsetzung folgt …'] : [])], knopf);
  }
  // Der Fernseher im Zimmer (Johannes 30.12.): Hier schaut man die Filme noch einmal an. Ein Film startet gleich, bei mehreren sucht das Kind aus.
  // Filme, die es noch nicht gab, stehen nicht dabei. Neue Übergangsfilme hier anhängen, dazu sechs Szenen untereinander als bilder/film-<id>.webp (tools/fernseher/szenen.sh).
  const FERNSEHFILME = [
    { id: 'vorspann', titel: 'Wie alles begann', da: () => true, los: vorspann },
    { id: 'hafen', titel: 'Eine kleine Stärkung', da: () => !!window.Vorspann && kapitelGeschafft(KAPITEL[0]), los: () => { stopSpeak(); return Vorspann.spiele('hafen'); } }
  ];
  // Auf dem Schirm laufen die Szenen der Filme reihum, bei jedem Wechsel rauscht es kurz (style.css, .tv-schirm)
  const fernsehGeraet = L => `<span class="tv-geraet"><span class="tv-schirm" style="--szenen:${L.length * 6}"><span class="tv-band">${L.map(f => `<img src="bilder/film-${f.id}.webp?v=2" alt="" draggable="false">`).join('')}</span></span><img class="tv-kasten" src="bilder/fernseher.webp?v=3" alt="" draggable="false"><svg class="tv-los" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13L19 12z"/></svg></span>`;
  function fernseher() {
    const da = FERNSEHFILME.filter(f => f.da());
    return `<button type="button" class="zi-fernseher" id="z-fernseher" aria-label="Fernseher: ${da.length > 1 ? 'Such dir einen Film aus' : 'Film noch einmal ansehen'}">${fernsehGeraet(da)}</button>`;
  }
  // Klänge des alten Fernsehers (WebAudio, ohne Dateien): 'knopf' beim Antippen, 'an' mit kurzem Rauschen, 'aus' mit fallendem Pfeifen
  function fernsehKlang(was) {
    if (window.STIMME && !STIMME.an() || window.K1Klang && K1Klang.an() === false) return;
    try {
      const ac = window.TON.kontext(), t = ac.currentTime + .01, zu = (q, g, laut, ab, dauer) => { g.gain.setValueAtTime(laut, t + ab); g.gain.exponentialRampToValueAtTime(.0001, t + ab + dauer); q.connect(g); g.connect(ac.destination); };
      const pfiff = (art, von, bis, laut, ab, dauer) => { const o = ac.createOscillator(); o.type = art; o.frequency.setValueAtTime(von, t + ab); o.frequency.exponentialRampToValueAtTime(bis, t + ab + dauer); zu(o, ac.createGain(), laut, ab, dauer); o.start(t + ab); o.stop(t + ab + dauer + .02); };
      const rausch = (laut, ab, dauer) => { const n = Math.ceil(ac.sampleRate * dauer), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const q = ac.createBufferSource(), f = ac.createBiquadFilter(); q.buffer = b; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .5; q.connect(f); zu(f, ac.createGain(), laut, ab, dauer); q.start(t + ab); };
      pfiff('square', 190, 70, .06, 0, .05); rausch(.09, 0, .03);
      if (was === 'an') rausch(.07, .06, .55); if (was === 'aus') pfiff('sine', 1500, 90, .05, .03, .34);
    } catch (e) { /* dann eben still */ }
  }
  // Alter Röhrenfernseher: beim Start rauscht das Bild kurz, am Ende schrumpft es zu einem Strich und einem hellen Punkt. Der Film startet sofort (im Antippen, wegen des Tons).
  function fernsehBild(was) {
    if (!document.body.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const o = document.createElement('div'); o.className = 'tv-voll ' + was; o.setAttribute('aria-hidden', 'true'); o.innerHTML = '<i></i>'; document.body.appendChild(o); setTimeout(() => o.remove(), was === 'an' ? 650 : 800);
  }
  function filmAb(f) {
    const film = f.los(); fernsehKlang('an'); fernsehBild('an'); const raum = $('.raum'); if (raum && raum.fernguck) raum.fernguck(); // nach dem Film sitzt das Kätzchen davor
    return film.then(wie => { if (wie === 'fertig') { fernsehKlang('aus'); fernsehBild('aus'); } return wie; });
  }
  function fernsehen() {
    const da = FERNSEHFILME.filter(f => f.da()); if (da.length === 1) return filmAb(da[0]);
    if ($('.fernsehwahl')) return; stopSpeak(); fernsehKlang('knopf');
    const o = document.createElement('div'), zu = () => { o.remove(); const b = $('#z-fernseher'); if (b) b.focus({ preventScroll: true }); };
    o.className = 'overlay fernsehwahl'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'tv-frage');
    o.innerHTML = `<div class="card"><h2 id="tv-frage">Was möchtest du sehen?</h2><div class="tv-filme">${da.map((f, i) => `<button type="button" class="tv-film" data-film="${i}">${fernsehGeraet([f])}<b>${f.titel}</b></button>`).join('')}</div><button type="button" class="btn" data-zu>Zurück ins Zimmer</button></div>`;
    o.addEventListener('click', e => { const b = e.target.closest('[data-film]'); if (b) { const f = da[+b.dataset.film]; filmAb(f); zu(); } else if (e.target === o || e.target.closest('[data-zu]')) zu(); }); // filmAb() direkt im Antippen, sonst sperrt das Handy den Ton
    o.addEventListener('keydown', e => { const L = [...o.querySelectorAll('button')], i = L.indexOf(document.activeElement); if (e.key === 'Escape') zu(); else if (e.key === 'Tab') { e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); } });
    document.body.appendChild(o); o.querySelector('.tv-film').focus({ preventScroll: true });
  }
  // Startseite mit Logo (js/startseite.js); danach die Kätzchenwahl, mit vorhandenem Kätzchen gleich das Zimmer
  function showStart() {
    const da = !!katze();
    STARTSEITE.zeige(seiteLeeren(), { knopf: da ? 'Weiterspielen' : 'Abenteuer starten', weiter: () => { stopSpeak(); if (window.STIMME) STIMME.still(); if (da) showZimmer(); else { showWahl(true); const w = $('.home.wahl'); if (w) w.classList.add('von-start'); } },
      sprich: (id, text) => { if (!window.STIMME || !STIMME.spiele(id)) speak(text); } });
    window.scrollTo(0, 0);
  }
  function showWahl(erst = !katze()) {
    const app = seiteLeeren();
    const k = katze() || { variante: (KAETZCHEN[0] || {}).id, name: '' };
    let wahl = k.variante, art = k.geschlecht || (erst ? '' : istMaedchen() ? 'w' : 'm');
    const steckbrief = v => `<b>${v.wesen}</b> <small>${v.rasse}, ${v.zug}</small><span>${v.satz}</span><q>${v.spruch}</q>`;
    // Lehrkraft 24.12.: Schrank geordnet: oben die Kätzchen, darunter der Spitzname, dann die Erinnerungsstücke (ohne Geschenke nur eine kurze Zeile)
    const habe = ERINNERUNGEN.filter(erinnerungHat).length;
    app.innerHTML = `<div class="home wahl${erst ? '' : ' im-schrank'}">${erst ? '' : '<button class="btn zurueck" id="z-zimmer">‹ Zurück ins Zimmer</button>'}
      <h1>${erst ? 'Wähle dein Kätzchen' : 'Schrank'}</h1>
      <p class="sub">${erst ? 'Mit diesem Kätzchen reist du durchs Katzenland.' : habe ? 'Such dir dein Kätzchen aus und zieh ihm an, was du geschenkt bekommen hast.' : 'Such dir dein Kätzchen und deinen Spitznamen aus.'}</p>
      <div class="kz-wahl" role="radiogroup" aria-label="Kätzchen">${KAETZCHEN.map(v => `<button class="kz-btn" role="radio" data-v="${v.id}" aria-checked="${v.id === wahl}">${fellHtml(v)}<b>${v.wesen}</b></button>`).join('')}</div>
      <p class="kz-steckbrief" id="kz-steckbrief" aria-live="polite">${steckbrief(KAETZCHEN.find(v => v.id === wahl) || variante())}</p>
      <div class="kz-art" id="kz-art" role="radiogroup" aria-label="Mädchen oder Junge">${[['w', 'Mädchen'], ['m', 'Junge']].map(([w, n]) => `<button type="button" class="btn" role="radio" data-art="${w}" aria-checked="${w === art}">${n}</button>`).join('')}</div>
      <p class="kz-art-frage" id="kz-art-frage" role="alert" hidden>Ist dein Kätzchen ein Mädchen oder ein Junge?</p>
      <label class="kz-label" for="kz-name">Spitzname <small>(freiwillig, höchstens 12 Zeichen)</small></label>
      <input id="kz-name" class="kz-name" maxlength="12" autocomplete="off" placeholder="z. B. Flitzer" value="${escHtml(k.name || '')}">
      ${erst ? '' : `<h2 class="schrank-titel">Erinnerungsstücke <small>(${habe} von ${ERINNERUNGEN.length})</small></h2><div class="schrank-anprobe${habe ? '' : ' nix'}">${habe ? '<div class="schrank-vorschau" id="schrank-vorschau"></div>' : ''}<div class="schrank-faecher" id="schrank-faecher"></div></div>`}
      <div class="row"><button class="btn primary big" id="kz-los">${erst ? 'Los geht’s!' : 'Fertig'}</button></div></div>`;
    app.querySelectorAll('.kz-btn').forEach(b => b.addEventListener('click', () => {
      wahl = b.dataset.v; app.querySelectorAll('.kz-btn').forEach(x => x.setAttribute('aria-checked', String(x === b)));
      $('#kz-steckbrief').innerHTML = steckbrief(KAETZCHEN.find(v => v.id === wahl));
    }));
    app.querySelectorAll('[data-art]').forEach(b => b.addEventListener('click', () => {
      art = b.dataset.art; app.querySelectorAll('[data-art]').forEach(x => x.setAttribute('aria-checked', String(x === b))); $('#kz-art-frage').hidden = true;
    }));
    const zb = $('#z-zimmer'); if (zb) zb.addEventListener('click', showZimmer);
    if (!erst) {
      const neu = new Set(ERINNERUNGEN.filter(e => erinnerungHat(e) && !(progress.schrankGesehen || []).includes(e.id)).map(e => e.id));
      progress.schrankGesehen = ERINNERUNGEN.filter(erinnerungHat).map(e => e.id); store.save(progress);
      const malen = () => {
        const tr = getragen(), v = KAETZCHEN.find(x => x.id === wahl) || variante();
        if (habe) $('#schrank-vorschau').innerHTML = fellHtml(v, 'gross', trageHtml(tr)) + `<small>${tr.length ? tr.map(e => e.name).join(' · ') : 'Tippe ein Stück an, um es anzuziehen.'}</small>`;
        // nur das nächste Geschenk steht als leeres Fach da, die übrigen als Zahl
        const fehlt = ERINNERUNGEN.filter(e => !erinnerungHat(e)).sort((x, y) => kapIndex(x.kap) - kapIndex(y.kap)), rest = fehlt.length - 1;
        $('#schrank-faecher').innerHTML = ERINNERUNGEN.filter(erinnerungHat).map(e => {
          const an = tr.includes(e);
          return `<button class="schrank-fach${an ? ' an' : ''}" data-e="${e.id}" aria-pressed="${an}"><span class="fach-symbol" aria-hidden="true">${stueckBild(e)}</span><b>${e.name}</b><small>${PLATZ[e.slot]}${an ? ' · trägst du' : ''}</small>${neu.has(e.id) ? '<span class="neu-mark">Neu!</span>' : ''}</button>`;
        }).join('') + (fehlt.length ? `<div class="schrank-fach leer"><span class="fach-symbol" aria-hidden="true">?</span><small>${habe ? 'Das nächste Geschenk kommt' : 'Hier ist noch Platz! Dein erstes Geschenk kommt'} ${fehlt[0].woher}.${rest > 0 ? ` Danach ${rest === 1 ? 'wartet noch eins' : `warten noch ${rest}`}.` : ''}</small></div>` : '');
        app.querySelectorAll('.schrank-fach[data-e]').forEach(b => b.addEventListener('click', () => {
          const e = ERINNERUNGEN.find(x => x.id === b.dataset.e); anziehen(e, b.getAttribute('aria-pressed') !== 'true'); malen();
        }));
      };
      malen();
      // Lehrkraft 23.12.: Kätzchen und Spitzname gelten im Schrank sofort, wie die Kleidung (sonst saß nach „Zurück“ wieder das alte im Zimmer)
      const merken = () => { progress.kaetzchen = { variante: wahl, name: $('#kz-name').value.trim().slice(0, 12), geschlecht: art }; store.save(progress); };
      app.querySelectorAll('.kz-btn').forEach(b => b.addEventListener('click', () => { merken(); malen(); }));
      app.querySelectorAll('[data-art]').forEach(b => b.addEventListener('click', merken));
      $('#kz-name').addEventListener('input', merken);
    }
    let bestaetigt = false; // Doppeltippen oder Enter und Tippen: nur einmal
    if (erst && !seen('prolog-start') && window.Vorspann) Vorspann.vorladen();
    $('#kz-los').addEventListener('click', async () => {
      if (bestaetigt) return;
      if (!art) { const f = $('#kz-art-frage'), a = $('#kz-art'); f.hidden = false; a.classList.remove('fehlt'); void a.offsetWidth; a.classList.add('fehlt'); if (a.scrollIntoView) a.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      bestaetigt = true;
      progress.kaetzchen = { variante: wahl, name: $('#kz-name').value.trim().slice(0, 12), geschlecht: art };
      store.save(progress);
      if (erst && !seen('prolog-start')) {
        // 26.12.: Vorspann als Film. Er startet noch im Antippen; gemerkt wird sofort, damit er nach einem Neuladen nicht ungefragt noch einmal kommt.
        const film = vorspann(); markSeen('prolog-start'); markSeen('gruss-offen');
        if (await film === 'ersatz') markSeen('gruss-kurz'); // die Bildergeschichte hat die elf Orden schon erklärt
        showZimmer({ ankunft: true }); return;
      }
      showZimmer();
    });
    $('#kz-name').addEventListener('keydown', e => { if (e.key === 'Enter') $('#kz-los').click(); });
    window.scrollTo(0, 0);
  }
  // Lehrkraft 23.12.: Das Kätzchen sitzt bei jedem Besuch woanders: im Karton, auf dem Schrank auf der Fensterbank oder auf dem Katzenbaum
  // Seit dem Fensterplatz (27.12.) liegt es am liebsten auf der Bank am Fenster; abends und nachts schläft es dort eingerollt
  // Das Zimmer wächst mit (Lehrkraft 28.12.: „Zu Beginn ist das Zimmer aufgeräumter, nix lenkt vom Fenster ab!!!“): Karton nach „Turm und Hindernisse“,
  // Wollknäuel nach dem Läufer, Katzenbaum nach der Dame, Sessel und Schachtisch nach Kapitel 1. Je Besuch kommt höchstens eins dazu.
  const ZIMMER_NACH = [['karton', () => starsOf('k1-turm1b') > 0], ['wolle', () => starsOf('k1-laeufer-disco') > 0], ['baum', () => starsOf('k1-dame2d') > 0], ['tisch', () => kapitelGeschafft(KAPITEL[0])]];
  function zimmerDinge() { // [was schon da ist, was gerade dazukommt]
    const da = new Set(progress.zimmerDa || []), neu = (ZIMMER_NACH.find(([d, ab]) => !da.has(d) && ab()) || [])[0] || '';
    if (neu) { progress.zimmerDa = [...da, neu]; store.save(progress); da.add(neu); } return [da, neu];
  }
  let stehtDa = new Set();
  const PLAETZE = ['karton', 'schrank', 'bank', 'bank', 'baum', 'sessel', 'fernseher', 'fernseher'], platzDa = p => p === 'karton' ? stehtDa.has('karton') && !!progress.kartonOffen : p === 'baum' ? stehtDa.has('baum') : p === 'sessel' ? stehtDa.has('tisch') : true;
  let platz = null;
  function katzenPlatz() { const frei = PLAETZE.filter(p => p !== platz && platzDa(p)); return (platz = frei[Math.floor(Math.random() * frei.length)]); }
  // Haltung je Platz: im Karton sitzt es, auf dem Schrank liegt es ausgestreckt, auf der Fensterbank schläft es eingerollt (oder sitzt)
  const katzenHaltung = p => p === 'schrank' ? 'lang' : (p === 'bank' || p === 'baum') && Math.random() < (CatAttack.fenster && /abend|nacht/.test(CatAttack.fenster.zeit()) ? 1 : .45) ? 'rolle' : 'sitzt';
  function stillsitzen(k) { k.classList.remove('schaut', 'kratzt', 'miaut', 'ruft', 'schnuppert'); document.querySelectorAll('.kz-arme, .kz-miau').forEach(x => x.remove()); document.querySelectorAll('.fe-ruettelt').forEach(x => x.classList.remove('fe-ruettelt')); }
  function katzeLegen(k, haltung, weiter) {
    k.dataset.haltung = haltung; const kratzt = weiter && k.classList.contains('kratzt'); stillsitzen(k); if (kratzt) k.classList.add('kratzt');
    k.querySelector('.kz-figur > img').src = `bilder/kaetzchen-${variante().id || 'rot'}${haltung === 'sitzt' ? '.png' : '-' + haltung + '.webp'}?v=2`;
  }
  // Miras Begrüßung bei der Ankunft im Zimmer, genau einmal. Der Spitzname wird als Text eingesetzt (escHtml).
  function gruss() {
    if (!seen('gruss-offen') || seen('gruss-da')) return '';
    const kurz = !!seen('gruss-kurz'), name = katze().name; markSeen('gruss-da');
    const text = kurz ? 'Tippe auf das Fenster! Deinen ersten Orden kannst du im Katzendorf gewinnen.' : 'Für das große Katzenturnier brauchst du elf Orden. Deinen ersten kannst du im Katzendorf gewinnen.';
    return `<div class="bubble zimmer-gruss" data-spruch="zimmer-gruss${kurz ? '-kurz' : ''}"><span class="avatar" style="${window.kopfStil(SPRECHER.mira, true)}">${window.kopfText(SPRECHER.mira, true)}</span><div><b>${SPRECHER.mira.name}</b><p>Willkommen${name ? ', ' + escHtml(name) : ''}! ${text}</p></div>${speakBtn()}</div>`;
  }
  function showZimmer(opts) {
    if (!katze()) { showWahl(true); return; }
    const app = seiteLeeren();
    const n = naechsteStation(), hat = ORDEN.filter(ordenHat);
    const neuOrden = hat.some(o => !(progress.ordenGesehen || []).includes(o.kap));
    const frisch = hat.filter(o => !(progress.ordenGesehen || []).includes(o.kap)).pop(); // nur der neueste Orden blinkt
    const welt = weltNeu(), neuOrt = !!welt || !!n && n.ci > (progress.karteGesehen || 0);
    if (welt && welt.von === KAPITEL[0].id && filmDran()) Vorspann.vorladen('hafen');
    const schild = namensschild(), hallo = gruss(), ankunft = !!(opts && opts.ankunft);
    // Nur eine Sache leuchtet: erst der neue Orden, dann der neue Ort, dann der Schrank (beim Gruß immer das Fenster)
    const [zi, ziNeu] = zimmerDinge(); stehtDa = zi; const kartonZu = zi.has('karton') && !progress.kartonOffen;
    const blickfang = hallo || welt ? 'karte' : ziNeu || kartonZu ? 'ding' : neuOrden ? 'regal' : neuOrt ? 'karte' : schrankNeu() ? 'schrank' : '';
    // Der Schachtisch (Lehrkraft 28.12.): Es steht immer eine Partie darauf. Beim Antippen setzt sich das Kätzchen ans Brett. Ist das Schachcafé
    // erreicht, kommt eine Tasse dazu und der Tisch führt dorthin (im Testmodus zählt der Weg, nicht „alles offen“).
    const cafe = kapIndex('k5c'), cafeDa = cafe >= 0 && kapitelOffen(cafe) && (!ALLE_FREI || starsOf('kc-partie') > 0 || kapitelGeschafft(KAPITEL[kapIndex('k5')]));
    if (cafeDa) zi.add('tisch'); // der Tisch führt dann ins Schachcafé, darum steht er sicher da
    const raumBild = b => (window.PRUEF_BILD || {})[b] || `bilder/${b}.webp?v=10`;
    const ziel = n ? `${n.ch.name} · ${demoOffen(n.st) ? n.st.demoTitel : n.st.titel}` : NUR_K1 ? 'Kapitel 1 geschafft! Auf der Landkarte kannst du alles wiederholen.' : 'Alles geschafft! Auf der Landkarte kannst du alles wiederholen.';
    app.innerHTML = `<div class="home zimmer${hallo ? ' mit-gruss' : ''}">
      <div class="zimmer-kopf"><h1>Mein Zimmer</h1>${schild ? `<div class="namensschild${ehrentitel() ? '' : ' nur-name'}">${ehrentitel() && katze().name ? `<span class="nur-vorlesen">${escHtml(katze().name)} · </span>${escHtml(ehrentitel())}` : escHtml(schild)}</div>` : ''}<button class="linkbtn" id="z-lehrkraft">Lehrkraft</button></div>${hallo}
      <div class="raum${welt ? ' welt-neu' : ''}${kartonZu ? ' karton-zu' : ''}" data-neu="${blickfang}"${CatAttack.fenster ? ` data-zeit="${CatAttack.fenster.zeit()}"` : ''}>
        ${CatAttack.fenster ? CatAttack.fenster.html() : ''}<picture class="zi-bild"><source media="(min-aspect-ratio: 1/1)" srcset="${raumBild('zimmer-breit')}"><img src="${raumBild('zimmer-hoch')}" alt="" draggable="false"></picture>
        <button class="objekt karte${neuOrt || hallo ? ' neu' : ''}" id="z-karte"><span class="schildchen"><b>Fenster</b><small>${welt ? welt.nach.length > 1 ? 'Neue Welten!' : '<span class="ort-vor">Neue Welt: </span>' + KAPITEL[kapIdx(welt.nach[0])].name.replace(/^(Das|Der|Die) /, '') : n ? '<span class="ort-vor">Nächster Ort: </span>' + n.ch.name.replace(/^(Das|Der|Die) /, '') : NUR_K1 ? 'Katzendorf geschafft' : 'Alle Orte geschafft'}</small>${neuOrt ? '<span class="neu-mark">Neu!</span>' : ''}</span></button>
        ${window.ZIMMERDINGE ? ZIMMERDINGE.bilder(variante(), katze().name) : ''}
        ${zi.has('baum') ? `<img class="zi-baum${ziNeu === 'baum' ? ' frisch' : ''}" src="${raumBild('zimmer-baum')}" alt="" draggable="false">` : ''}
        <button class="objekt schrank${schrankNeu() ? ' neu' : ''}" id="z-schrank"><i class="zi-moebel" style="background-image:url(${raumBild('zimmer-schrank')})"></i><i class="zi-spalt"></i><i class="zi-tuer" style="background-image:url(${raumBild('zimmer-schrank')})"></i><span class="schildchen"><b>Schrank</b><small>${ERINNERUNGEN.some(erinnerungHat) ? 'Erinnerungsstücke' : 'Aussehen'}</small>${schrankNeu() ? '<span class="neu-mark">Neu!</span>' : ''}</span></button>
        <button class="objekt regal-moebel${neuOrden ? ' neu' : ''}" id="z-regal"><span class="zi-bretter" aria-hidden="true"><i></i><i></i><i></i></span><span class="regal-faecher" aria-hidden="true">${ORDEN.map(o => ordenHat(o) ? `<i class="da${ordenGold(o) ? ' gold' : ''}${o === frisch ? ' frisch' : ''}">${ordenBild(o, ordenGold(o))}</i>` : '<i></i>').join('')}${pokalGewonnen() ? `<i class="pokal-da">${POKAL_BILD}</i>` : '<i></i>'}</span><span class="schildchen"><b>Regal</b><small>${hat.length} von ${ORDEN.length} Orden</small>${neuOrden ? '<span class="neu-mark">Neu!</span>' : ''}</span></button>
        ${zi.has('karton') ? `<img class="karton hinten" src="bilder/karton-hinten.webp?v=3" alt="" draggable="false">` : ''}<button type="button" class="mein-kaetzchen" id="z-katze" data-platz="${ankunft ? (platz = 'bank') : katzenPlatz()}" aria-label="Dein Kätzchen: antippen, dann hüpft es weiter">${fellHtml(variante(), 'gross', trageHtml(getragen()))}</button>${zi.has('karton') ? `<img class="karton vorn" src="bilder/karton-vorn.webp?v=3" alt="" draggable="false">` : ''}${kartonZu ? `<button type="button" class="karton zu${ziNeu === 'karton' ? ' frisch' : ''}" id="z-karton" aria-label="Karton: aufmachen"><img src="bilder/karton-zu.webp?v=2" alt="" draggable="false"></button>` : ''}
        ${zi.has('tisch') ? `<img class="zi-sessel${ziNeu === 'tisch' ? ' frisch' : ''}" src="${raumBild('zimmer-sessel')}" alt="" draggable="false"><button type="button" class="zi-tisch${cafeDa ? ' cafe' : ''}${ziNeu === 'tisch' ? ' frisch' : ''}" id="z-tisch" aria-label="${cafeDa ? 'Schachtisch: ins Schachcafé' : 'Schachtisch: Dein Kätzchen setzt sich ans Brett'}"><img src="${raumBild('zimmer-tisch')}" alt="" draggable="false">${cafeDa && window.ZIMMERDINGE ? ZIMMERDINGE.tasse() : ''}</button>` : ''}
        ${window.ZIMMERDINGE && zi.has('wolle') ? ZIMMERDINGE.wolle(ziNeu === 'wolle') : ''}${zi.has('baum') ? `<button type="button" class="zi-maus${ziNeu === 'baum' ? ' frisch' : ''}" id="z-maus" aria-label="Spielmaus am Katzenbaum"><svg viewBox="0 0 60 120" aria-hidden="true"><path d="M30 0V72" stroke="#4a2208" stroke-width="5"/><path d="M30 0V72" stroke="#f3dfb4" stroke-width="2.4"/><path d="M44 106q12 8 12-6" fill="none" stroke="#4a2208" stroke-width="3" stroke-linecap="round"/><g stroke="#4a2208" stroke-width="3"><circle cx="15" cy="76" r="10" fill="#f2a3a0"/><circle cx="45" cy="76" r="10" fill="#f2a3a0"/><path d="M30 68c14 0 20 12 18 24-2 11-9 18-18 18s-16-7-18-18c-2-12 4-24 18-24Z" fill="#b9b4b0"/></g><circle cx="23" cy="88" r="3" fill="#2b1608"/><circle cx="37" cy="88" r="3" fill="#2b1608"/><ellipse cx="30" cy="98" rx="4" ry="3" fill="#e06b6b"/></svg></button>` : ''}<button type="button" class="zi-lampe" id="z-lampe" aria-label="Laterne an- und ausmachen"></button>
        ${fernseher()}
        <span class="zi-sonne" aria-hidden="true"></span><span class="zi-licht" aria-hidden="true"></span>      </div>
      <button class="btn primary weiterlernen" id="z-weiter"><span>▶ Weiterlernen</span><small>${escHtml(ziel)}</small></button>
    </div>`;
    const sprungbild = new Image(); sprungbild.src = `bilder/kz-${variante().id || 'rot'}-jubelt.webp?v=2`; // liegt bereit, wenn das Kätzchen aus dem Fenster springt
    const kz = $('#z-katze'); let landung = null, imSprung = null;
    katzeLegen(kz, ankunft ? 'sitzt' : katzenHaltung(platz));
    // Kiste (Lehrkraft 27.12., ein Gag): Manchmal schauen nur die Ohren heraus. Beim Antippen schießt das Kätzchen heraus und erschrickt vor sich selbst.
    const ducken = () => { if (kz.isConnected && kz.dataset.platz === 'karton' && !kz.classList.contains('schaut')) kz.classList.add('ohren'); };
    if (platz === 'karton' && !ankunft && !hallo && Math.random() < .6) ducken();
    const schreck = new Image(); schreck.src = `bilder/kz-${variante().id || 'rot'}-staunt.webp?v=2`;
    const erschrecken = () => { // true: der Schreck läuft, danach hüpft es weiter
      if (!kz.classList.contains('ohren') || !kz.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
      kz.classList.remove('ohren'); kz.classList.add('springt', 'schreck'); kz.querySelector('.kz-figur > img').src = schreck.src;
      landung = setTimeout(() => { kz.classList.remove('springt', 'schreck'); if (kz.isConnected) kz.click(); }, 950);
      return true;
    };
    // Springen wie eine Katze (Lehrkraft 28.12.: „Bis jetzt teleportiert sie sich“): ducken und mit dem Po wackeln, abstoßen,
    // im Bogen fliegen, weich auf den Pfoten landen. Auf den Schrank geht es über die Fensterbank, zwei Sätze wie bei einer echten Katze.
    const pose = {}; ['duck', 'ab', 'flug', 'land', 'hinten', 'hinaus'].forEach(p => { (pose[p] = new Image()).src = `bilder/kz-${variante().id || 'rot'}-${p}.webp?v=2`; });
    const stelle = p => { kz.dataset.platz = p; return { x: kz.offsetLeft, y: kz.offsetTop + kz.offsetHeight, w: kz.offsetWidth }; };
    const KS = window.KATZENSPRUNG, kzId2 = variante().id || 'rot'; if (KS && kz.animate) KS.laden(kzId2); // fließende Sprünge, siehe js/katzensprung.js
    function huepfe(ziel, fertig) {
      const von = kz.dataset.platz, bild = kz.querySelector('.kz-figur > img');
      if (wende) { wende.ab(); wende = null; }
      kz.classList.remove('huepft', 'ohren', 'springt', 'tatzt', 'links'); platz = ziel;
      if (!kz.animate || von === ziel || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { katzeLegen(kz, 'sitzt'); kz.dataset.platz = ziel; fertig(); return; }
      const lauf = imSprung = { a: null, ab() { imSprung = null; if (this.a) this.a.cancel(); kz.classList.remove('springt', 'links'); kz.dataset.platz = ziel; } };
      katzeLegen(kz, 'sitzt'); kz.classList.add('springt'); if (KS) KS.tonAn();
      const weg = (von === 'schrank') !== (ziel === 'schrank') && von !== 'bank' && ziel !== 'bank' && von !== 'fenster' && ziel !== 'fenster' ? [von, 'bank', ziel] : [von, ziel];
      const bewege = (bilder, opt) => { lauf.a = kz.animate(bilder, opt); return lauf.a.finished; }, G = 1.8; // Tierbilder im Sprung etwas größer, damit das Kätzchen gleich groß wirkt
      const satz = i => {
        if (imSprung !== lauf || !kz.isConnected) return;
        if (i >= weg.length - 1) { imSprung = null; kz.classList.remove('springt', 'links'); katzeLegen(kz, 'sitzt'); fertig(); return; }
        const A = stelle(weg[i]), Z = stelle(weg[i + 1]), dx = A.x - Z.x, dy = A.y - Z.y, s = A.w / Z.w, R = kz.offsetParent.offsetWidth, weit = Math.hypot(dx, dy) / R;
        const links = weg[i + 1] === 'maus' && Math.abs(dx) < R * .1 || dx > 0, v = links ? -1 : 1, hoch = Math.max(0, dy) + R * (.03 + weit * .06); // Scheitel über dem Start
        const T = (x, y, g, dreh, sx, sy) => `translate(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px) rotate(${dreh.toFixed(1)}deg) scale(${(g * G * (sx || 1)).toFixed(3)}, ${(g * G * (sy || 1)).toFixed(3)})`;
        kz.classList.toggle('links', links);
        const kiste = p => p === 'karton' || p === 'sessel' ? 3 : 6, duck = (d, sy) => T(dx, dy, s, d * v, 2 - sy, sy), raus = weg[i] === 'karton', rein = weg[i + 1] === 'karton';
        // Aus der Kiste: erst hinter der Pappe ducken; in die Kiste: hineinplumpsen und wieder herausschauen
        const fliegen = () => { kz.dataset.platz = weg[i]; if (raus) kz.classList.remove('springt'); const f = KS && KS.flug(kz, kzId2, A, Z, { links, raus, rein, hoch, ebeneA: kiste(weg[i]), ebeneB: kiste(weg[i + 1]), hart: /schrank|karton/.test(weg[i + 1]), kurz: i > 0, beiLandung() { kz.dataset.platz = weg[i + 1]; } }); return f; };
        const danach = f => { lauf.a = { cancel: f.ab }; return f.fertig.then(gut => { if (imSprung !== lauf) return; kz.dataset.platz = weg[i + 1]; kz.classList.remove('springt', 'links'); katzeLegen(kz, 'sitzt'); if (rein && !f.kartonFertig) return bewege([30, -5, 0].map(n => ({ transform: `translate(-50%, ${n}%)` })), { duration: 230, easing: 'ease-out' }).then(() => satz(i + 1)); satz(i + 1); }); };
        if (!raus || (KS && KS.kann && KS.kann(kzId2))) { kz.classList.remove('springt', 'links'); const f = fliegen(); if (f) { danach(f).catch(() => {}); return; } kz.classList.add('springt'); kz.classList.toggle('links', links); kz.dataset.platz = weg[i + 1]; }
        // Ohne WebGL: Einzelbilder. In der Kiste duckt es sich hinter der Pappe, sonst wackelt es mit dem Po
        if (raus) { kz.classList.remove('springt'); kz.dataset.platz = 'karton'; } else bild.src = pose.duck.src;
        bewege(raus ? [0, 20, 17, 24, 26].map(n => ({ transform: `translate(-50%, ${n}%)` })) : [{ transform: duck(0, 1) }, { transform: duck(3, .84) }, { transform: duck(-3, .82) }, { transform: duck(3, .82) }, { transform: duck(-2, .78) }].map(k => ({ ...k, zIndex: kiste(weg[i]) })), { duration: i ? 190 : 400, easing: 'ease-in-out', fill: 'forwards' }).then(() => {
          if (imSprung !== lauf) return; const vor = lauf.a; kz.classList.add('springt'); kz.dataset.platz = weg[i + 1]; bild.src = pose.flug.src;
          // Wurfparabel: Start (dx, dy) nach (0, 0) mit Scheitel „hoch“ über dem Start
          const N = 16, ex = rein ? -Z.w * .55 : 0, F6 = 1.12, b = -2 * (hoch + Math.sqrt(hoch * (hoch + -dy > 0 ? hoch - dy + ex : 0))), a = ex - dy - b, F = [], wechsel = [];
          for (let k = 0; k <= N; k++) {
            const t = k / N, y = dy + b * t + a * t * t, steig = Math.atan2(b + 2 * a * t, Math.max(Math.abs(dx), R * .22)) * 57.3, art = steig < -24 ? 'ab' : steig < 20 || t < .45 ? 'flug' : 'land', dreh = Math.max(-14, Math.min(14, steig * .8 - { ab: -42, flug: -4, land: 26 }[art]));
            if (!wechsel.length || wechsel[wechsel.length - 1][1] !== art) wechsel.push([t, art]); // Bild zur Flugrichtung: Absprung, Flug, Landung
            F.push({ transform: T(dx * (1 - t), y, (s + (1 - s) * t) * F6, dreh * v, 1 + .1 * Math.sin(Math.PI * t), 1), zIndex: t < .2 ? kiste(weg[i]) : t > .86 ? kiste(weg[i + 1]) : 6 });
          }
          const p = bewege(F, { duration: 430 + 330 * Math.min(1, weit), easing: 'linear', fill: 'forwards' }); vor.cancel();
          const flieg = lauf.a, dauer = flieg.effect.getTiming().duration, zeig = () => { if (lauf.a !== flieg || imSprung !== lauf || flieg.playState === 'finished') return; const t = Math.max(0, flieg.currentTime || 0) / dauer, w = wechsel.filter(x => x[0] <= t).pop() || wechsel[0]; if (bild.dataset.p !== w[1]) { bild.dataset.p = w[1]; bild.src = pose[w[1]].src; } requestAnimationFrame(zeig); }; bild.dataset.p = ''; zeig();
           return p.then(() => {
            if (imSprung !== lauf) return; const flug = lauf.a; if (/^(wolle|maus|sessel)/.test(weg[i + 1])) kz.classList.toggle('links', /^(wolle2|maus)$/.test(weg[i + 1])); /* zum Spielzeug drehen */ if (rein) { kz.classList.remove('springt', 'links'); katzeLegen(kz, 'sitzt'); } else bild.src = pose.duck.src; const z = kiste(weg[i + 1]);
            const l = bewege(rein ? [30, -5, 0].map(n => ({ transform: `translate(-50%, ${n}%)` })) : [{ transform: T(0, 0, 1, 0, 1.12, .74), zIndex: z }, { transform: T(0, 0, 1, 0, .97, 1.05), zIndex: z }, { transform: T(0, 0, 1, 0, 1, 1), zIndex: z }], { duration: 230, easing: 'ease-out' }); flug.cancel(); return l.then(() => satz(i + 1));
          });
        }).catch(() => {});
      };
      satz(0);
    }
    kz.addEventListener('click', () => { // aufwachen, hüpfen, am neuen Platz wieder hinlegen
      if (kz.classList.contains('schreck') || erschrecken()) return;
      if (imSprung) return; clearTimeout(landung);
      const nach = katzenPlatz(); huepfe(nach, () => { const h = katzenHaltung(nach); landung = setTimeout(() => { if (kz.isConnected) katzeLegen(kz, h); if (nach === 'karton' && Math.random() < .7) landung = setTimeout(ducken, 5200); if (nach === 'fernseher' && kz.isConnected) drehen(false); }, 650); });
    });
    // Zum Spielen: Die Maus am Katzenbaum schaukelt, das Kätzchen springt hin und hascht danach. Die Laterne lässt sich ausknipsen.
    // Geht das Fenster auf, dreht sich das Kätzchen um und schaut hinaus, danach wieder zum Kind (siehe js/fenster.js, auf())
    const bild = kz.querySelector('.kz-figur > img');
// Umdrehen (Lehrkraft 28.12.): über halb und seitlich, siehe drehe() in js/katzensprung.js; ohne WebGL dieselben Haltungen als Einzelbilder
    let wende = null; const hin = () => { kz.classList.add('schaut'); bild.src = pose.hinten.src; };
    const drehen = (zurueck, danach) => {
      if (wende) wende.ab(); katzeLegen(kz, 'sitzt', true);
      const w = wende = KS && KS.drehe && KS.drehe(kz, kzId2, zurueck, { ebene: /karton|sessel/.test(kz.dataset.platz) ? 3 : 6, karton: kz.dataset.platz === 'karton' });
      if (w) { w.fertig.then(gut => { if (wende === w) wende = null; if (gut && kz.isConnected && !imSprung) { if (!zurueck) hin(); danach && danach(); } }); return; }
      let aus = false; const folge = ['troestet', 'tatzt'].map(p => `bilder/kz-${kzId2}-${p}.webp?v=2`); if (zurueck) folge.reverse(); kz.classList.add('dreht');
      wende = { ab() { aus = true; kz.classList.remove('dreht'); } }; folge.forEach((b, k) => setTimeout(() => { if (!aus) bild.src = b; }, k * 110));
      setTimeout(() => { if (aus) return; wende.ab(); wende = null; if (!kz.isConnected || imSprung) return; katzeLegen(kz, 'sitzt', true); if (!zurueck) hin(); danach && danach(); }, 220);
    };
    // Fernsehen (Johannes 31.12.): Ab und zu sitzt es vor dem Fernseher und schaut zu, nach einem Film immer
    if (platz === 'fernseher' && !ankunft) hin();
    $('.raum').fernguck = () => { if (kartonZu && $('#z-karton')) return; clearTimeout(landung); if (imSprung) imSprung.ab(); if (wende) { wende.ab(); wende = null; } kz.classList.remove('ohren', 'schreck', 'tatzt', 'springt', 'links'); kz.dataset.platz = platz = 'fernseher'; katzeLegen(kz, 'sitzt'); hin(); };
    const schaue = $('.raum').schaue = ms => {
      if (imSprung || !kz.isConnected || !kz.animate || /schrank|maus|wolle|schnupper|fernseher/.test(kz.dataset.platz) || ['schreck', 'tatzt', 'springt', 'schaut', 'miaut'].some(c => kz.classList.contains(c)) || !pose.hinten.naturalWidth) return;
      const h = kz.dataset.haltung, ohren = kz.classList.contains('ohren'), ort = kz.dataset.platz;
      const bleibt = () => !imSprung && kz.dataset.platz === ort && !['schreck', 'tatzt', 'springt'].some(c => kz.classList.contains(c));
      kz.classList.remove('ohren'); setTimeout(() => { if (bleibt()) drehen(false); }, ohren ? 400 : 0); // erst aus der Kiste hochkommen
      setTimeout(() => { if (kz.classList.contains('schaut') && bleibt()) drehen(true, () => { if (ohren) setTimeout(ducken, 2500); }); }, ms + 700);
    };
    // Das Kätzchen will hinaus (Idee der Lehrkraft 28.12.): Es springt auf die Fensterbank, kratzt an der Scheibe, dreht sich um und miaut. Dann geht das Fenster auf.
    const winkt = new Image(); winkt.src = `bilder/kz-${kzId2}-winkt.webp?v=2`;
    const kratze = $('.raum').kratze = auf => {
      const F = CatAttack.fenster, raum = $('.raum'), klang = n => { if (!$('.zimmer-gruss')) F.klang(n); }; // Mira nicht ins Wort miauen
      if (imSprung || !kz.animate || !pose.hinten.naturalWidth || !pose.hinaus.naturalWidth || ['schreck', 'tatzt', 'springt'].some(c => kz.classList.contains(c))) return auf();
      huepfe('fenster', () => {
        if (!kz.isConnected) return; kz.classList.add('kratzt'); const da = c => kz.isConnected && !imSprung && kz.classList.contains(c);
        drehen(false, () => { if (!da('kratzt')) return;
          bild.insertAdjacentHTML('beforebegin', `<span class="kz-arme" aria-hidden="true"><img src="${pose.hinaus.src}" alt=""><img src="${pose.hinaus.src}" alt=""></span>`); raum.classList.add('fe-ruettelt'); klang('kratzen'); });
        setTimeout(() => { raum.classList.remove('fe-ruettelt'); if (!da('kratzt')) return auf(); kz.querySelectorAll('.kz-arme').forEach(x => x.remove());
          drehen(true, () => { if (!da('kratzt')) return; stillsitzen(kz); kz.classList.add('miaut'); if (!getragen().length && winkt.naturalWidth) { kz.classList.add('ruft'); bild.src = winkt.src; }
            raum.insertAdjacentHTML('beforeend', '<span class="kz-miau" aria-hidden="true">Miau!</span>'); klang('miau'); });
          setTimeout(() => { if (da('miaut')) { const m = raum.querySelector('.kz-miau'); if (m) m.remove(); } auf(); setTimeout(() => { if (da('miaut')) katzeLegen(kz, 'sitzt'); }, 900); }, 1700);
        }, 2350);
      });
    };
    if (CatAttack.fenster) CatAttack.fenster.auf($('.raum'), schaue, kratze);
    const haschen = new Image(); haschen.src = `bilder/kz-${variante().id || 'rot'}-tatzt.webp?v=2`;
    // Der Karton vom Brett steht im Zimmer: Das Kätzchen schnuppert daran, er wackelt. Beim Antippen geht er auf, das Kätzchen springt hinein, und ab dann versteckt es sich darin.
    { const zu = $('#z-karton'), kiste = $('.raum'), nase = new Image(); if (zu) {
      nase.src = `bilder/kz-${kzId2}-schnuppert.webp?v=2`;
      const schnuppern = () => { if (!zu.isConnected || imSprung || !kz.animate || document.querySelector('.overlay, .startseite')) return;
        huepfe('schnupper', () => { if (!zu.isConnected) return; kz.classList.add('springt', 'schnuppert'); bild.src = nase.src; zu.classList.remove('stupst'); void zu.offsetWidth; zu.classList.add('stupst');
          landung = setTimeout(() => { if (kz.isConnected && !imSprung) { kz.classList.remove('springt'); katzeLegen(kz, 'sitzt'); } }, 1900); }); };
      setTimeout(schnuppern, ziNeu === 'karton' ? 2600 : 3800);
      zu.addEventListener('click', () => {
        if (kiste.classList.contains('geht-auf')) return; progress.kartonOffen = true; store.save(progress); kiste.classList.add('geht-auf'); if (CatAttack.fenster && CatAttack.fenster.klang) CatAttack.fenster.klang('karton');
        const rein = () => { if (!zu.isConnected) return; zu.remove(); kiste.classList.remove('geht-auf', 'karton-zu'); kiste.dataset.neu = ''; clearTimeout(landung); if (imSprung) imSprung.ab(); kz.classList.remove('springt', 'tatzt', 'links');
          huepfe('karton', () => { landung = setTimeout(ducken, 2600); }); };
        if (kz.animate) setTimeout(rein, 520); else rein();
      }); } }
    if ($('#z-maus')) $('#z-maus').addEventListener('click', () => {
      const maus = $('#z-maus'); maus.classList.remove('schaukelt'); void maus.offsetWidth; maus.classList.add('schaukelt');
      if (kz.classList.contains('schreck')) return;
      if (imSprung) return; clearTimeout(landung);
      huepfe('maus', () => { kz.classList.add('springt', 'tatzt', 'links'); kz.querySelector('.kz-figur > img').src = haschen.src; maus.classList.remove('schaukelt'); void maus.offsetWidth; maus.classList.add('schaukelt');
        landung = setTimeout(() => { if (kz.isConnected) { kz.classList.remove('springt', 'tatzt', 'links'); katzeLegen(kz, 'sitzt'); } }, 1700); });
    });
    { // Wollknäuel (Lehrkraft 28.12.): Es wackelt, das Kätzchen springt hin und stupst es an, dann rollt es davon. Beim nächsten Mal kommt es von der anderen Seite.
      const w = $('#z-wolle'); if (w) w.addEventListener('click', () => {
        w.classList.remove('wackelt'); void w.offsetWidth; w.classList.add('wackelt');
        if (imSprung || kz.classList.contains('schreck')) return; clearTimeout(landung);
        const zurueck = w.classList.contains('gerollt');
        huepfe(zurueck ? 'wolle2' : 'wolle', () => { kz.classList.add('springt', 'tatzt'); kz.classList.toggle('links', zurueck); kz.querySelector('.kz-figur > img').src = haschen.src;
          w.classList.remove('wackelt'); w.classList.toggle('gerollt', !zurueck);
          landung = setTimeout(() => { if (kz.isConnected) { kz.classList.remove('springt', 'tatzt', 'links'); katzeLegen(kz, 'sitzt'); } }, 1500); });
      }); }
    if ($('#z-tisch')) $('#z-tisch').addEventListener('click', () => {
      if (cafeDa) { stopSpeak(); amOrt(cafe); const W = CatAttack.weltkarte; if (karteVon(cafe)) karteVon(cafe).dorf(); else if (W) W.kapitel(cafe); else showHome(); return; }
      if (imSprung || kz.classList.contains('schreck')) return; clearTimeout(landung); // Das Kätzchen setzt sich in den Sessel und greift nach den Figuren
      huepfe('sessel', () => { kz.classList.add('springt', 'tatzt'); kz.querySelector('.kz-figur > img').src = haschen.src; landung = setTimeout(() => { if (kz.isConnected) { kz.classList.remove('springt', 'tatzt'); katzeLegen(kz, 'sitzt'); } }, 1500); });
    });
    $('#z-lampe').addEventListener('click', () => { const r = $('.raum'); r.dataset.lampe = r.dataset.lampe === 'aus' ? '' : 'aus'; });
    $('#z-weiter').addEventListener('click', () => { if (welt) return $('#z-karte').click(); if (n) openStation(n.ci, n.i); else showHome(); });
    // Kinderfinger (Mike 1.1.): Der Fensterknopf reicht bis über die Bank. Knapp neben das Kätzchen getippt meint das Kätzchen, sonst springt es gleich hinaus.
    // Kurz nach einem Tipp aufs Kätzchen zählt dieselbe Stelle noch nicht als Fenster. Tastatur und Vorlesehilfe (detail 0) öffnen das Fenster immer.
    let katzTipp = { t: 0, x: 0, y: 0 }; kz.addEventListener('click', e => { if (e.detail) katzTipp = { t: Date.now(), x: e.clientX, y: e.clientY }; });
    const meintKatze = e => {
      if (!e || !e.detail) return false; if (Date.now() - katzTipp.t < 1600 && Math.hypot(e.clientX - katzTipp.x, e.clientY - katzTipp.y) < 50) return true;
      const q = kz.querySelector('.kz-figur').getBoundingClientRect(); return e.clientX > q.left - 30 && e.clientX < q.right + 30 && e.clientY > q.top - 26 && e.clientY < q.bottom + 40;
    };
    $('#z-karte').addEventListener('click', e => {
      if (meintKatze(e)) { if (Date.now() - katzTipp.t >= 1600) { katzTipp = { t: Date.now(), x: e.clientX, y: e.clientY }; kz.click(); } return; }
      // Der Hafenfilm startet erst nach dem Sprung. Handys erlauben den Ton nur, wenn der Film schon im Antippen angefasst wurde (Vorspann.wecken)
      const mitFilm = welt && welt.von === KAPITEL[0].id && filmDran(); if (mitFilm) Vorspann.wecken('hafen');
      const hin = () => { const film = mitFilm ? hafenfilm('Zur Landkarte') : null; showHome({ zoom: true, film }); }; if (!CatAttack.fenster) return hin();
      clearTimeout(landung); if (imSprung) imSprung.ab(); if (wende) { wende.ab(); wende = null; } kz.classList.remove('ohren', 'schreck', 'tatzt', 'links'); stillsitzen(kz); stopSpeak(); if (window.STIMME) STIMME.still();
      const b = kz.querySelector('.kz-figur > img'); if (kz.animate) { kz.dataset.haltung = 'sitzt'; b.src = sprungbild.src; }
      CatAttack.fenster.sprung(hin);
    });
    $('#z-schrank').addEventListener('click', () => showWahl(false));
    $('#z-fernseher').addEventListener('click', fernsehen); // Wiederholung: danach ist das Zimmer unverändert da
    const g = $('.zimmer-gruss'); if (g) { const id = g.dataset.spruch, sag = () => { if (!window.STIMME || !STIMME.spiele(id)) speak(g.querySelector('p').textContent); }; if (window.STIMME) STIMME.spiele(id); const b = g.querySelector('.speak'); if (b) b.addEventListener('click', sag); }
    $('#z-regal').addEventListener('click', showRegal);
    $('#z-lehrkraft').addEventListener('click', () => { showHome(); const a = $('#lehrkraft-bereich'); if (a && a.scrollIntoView) a.scrollIntoView(); });
    // Begrüßung: Mira bietet das Training an, wenn Übungen fällig sind und heute noch nicht trainiert wurde
    const plan = trainingsplan();
    if (!begruesst && plan.some(x => x.grund !== 'Aktuelles Lernziel') && !(progress.trainiert > new Date().setHours(0, 0, 0, 0))) {
      begruesst = true;
      const name = katze().name ? ', ' + escHtml(katze().name) : '';
      popup(`<h3>Schön, dass du wieder da bist${name}!</h3><p>Mira: „Trainieren wir kurz, bevor dein Abenteuer weitergeht?“</p><ul class="tlist">${plan.map(x => `<li><span>${KOMP[x.st.id].f}</span><small>${x.grund}</small></li>`).join('')}</ul>`, ['Training starten', 'Später'])
        .then(k => { if (k === 0) startTraining(plan.map(x => x.st.id), 'Miras Trainingsplatz', null, true); });
    }
    begruesst = true;
    window.scrollTo(0, 0);
  }
  // Was zum goldenen Orden noch fehlt (Regal und Kapitelseite)
  function goldText(ch) {
    const f = goldFehlt(ch); if (!f) return '';
    if (!f.kuer.length && !f.pruefung) return '<p class="kann gold-text">🏆 Goldener Orden: alle Extra-Stationen und eine fehlerfreie Prüfung!</p>';
    const teile = [];
    if (f.kuer.length) teile.push(`die Extra-Stationen (${f.kuer.map(x => '„' + x.titel + '“').join(', ')})`);
    if (f.pruefung) teile.push('die Prüfung ohne Fehler und ohne Hilfe');
    return `<p class="kann">🥈 Silberner Orden. Für Gold fehlt noch: ${teile.join(' und ')}.</p>`;
  }
  function showRegal() {
    const app = seiteLeeren();
    const hat = ORDEN.filter(ordenHat), pokal = pokalGewonnen();
    progress.ordenGesehen = hat.map(o => o.kap); store.save(progress);
    app.innerHTML = `<div class="home regal"><button class="btn zurueck" id="z-zimmer">‹ Zurück ins Zimmer</button>
      <h1>Regal</h1><p class="sub">${hat.length} von ${ORDEN.length} Orden${hat.length > 1 ? ' · Tippe einen Orden an: Sein Titel kann auf dein Namensschild.' : ''}</p>
      <div class="orden-kasten">${ORDEN.map((o, j) => { const on = ordenHat(o), gold = ordenGold(o); return `<button class="orden${on ? ' on' : ''}${gold ? ' gold' : ''}" data-orden="${j}"><span class="orden-symbol" aria-hidden="true">${on ? ordenBild(o, gold) : ''}</span><b>${o.ort}</b><small>${on ? ordenTitel(o) : 'noch leer'}</small></button>`; }).join('')}</div>
      <button class="orden pokal${pokal ? ' on gold' : ''}" id="pokal"><span class="orden-symbol" aria-hidden="true">${pokal ? POKAL_BILD : ''}</span><b>Pokal</b><small>${pokal ? POKAL_TITEL[istMaedchen() ? 1 : 0] : 'Finale gegen den Baron'}</small></button>
      <div class="tools"><button class="linkbtn" id="druck">📄 Das kann ich schon (zum Drucken)</button></div></div>`;
    $('#z-zimmer').addEventListener('click', showZimmer);
    $('#druck').addEventListener('click', showDruck);
    // Titel aufs Namensschild: zweiter Knopf im Fenster eines erworbenen Ordens oder des Pokals
    const schildKnopf = (id, titel) => ehrentitel() === titel ? ['OK'] : ['OK', '🏷️ Aufs Namensschild'];
    const schildHinweis = btns => btns.length === 1 ? '<p class="ch-sub">🏷️ Dieser Titel steht auf deinem Namensschild.</p>' : '';
    const aufsSchild = id => { progress.titelWahl = id; store.save(progress); showRegal(); };
    $('#pokal').addEventListener('click', async () => {
      const titel = POKAL_TITEL[istMaedchen() ? 1 : 0], btns = pokal ? schildKnopf('pokal', titel) : ['OK'];
      const k = await popup(pokal ? '<div class="orden-gross" aria-hidden="true">' + POKAL_BILD + '</div><h3>Der große Pokal</h3><p>Du hast das Finale gegen den Baron gewonnen. Der Pokal des Großen Katzenturniers gehört dir!</p>' + schildHinweis(btns)
        : '<h3>Pokal</h3><p>Den Pokal gibt es nur für einen Sieg im Finale gegen den Baron, ganz am Ende beim Großen Katzenturnier.</p>', btns);
      if (btns[k] && btns[k].includes('Namensschild')) aufsSchild('pokal');
    });
    app.querySelectorAll('[data-orden]').forEach(x => x.addEventListener('click', () => {
      const o = ORDEN[+x.dataset.orden], ch = KAPITEL[kapIndex(o.kap)], on = ordenHat(o);
      const liste = ch ? `<p class="ch-sub">Das lernst du hier:</p><ul class="tlist">${kannListe(ch).map(k => `<li><span>${k.ok ? '✅' : '⬜'} ${k.kann}</span></li>`).join('')}</ul>` : '';
      const btns = on ? schildKnopf(o.kap, ordenTitel(o)) : ['OK'];
      popup(on ? `<div class="orden-gross" aria-hidden="true">${ordenBild(o, ordenGold(o))}</div><h3>${ordenTitel(o)}</h3><p>${o.kann}</p>${schildHinweis(btns)}${goldText(ch)}${liste}`
        : `<h3>${o.ort}</h3><p>Noch leer. Diesen Orden gibt es nach der Prüfung im Kapitel „${ch ? ch.name : o.ort}“.</p>${liste}`, btns)
        .then(k => { if (btns[k] && btns[k].includes('Namensschild')) aufsSchild(o.kap); });
    }));
    window.scrollTo(0, 0);
  }
  // ---------- Landkarte (bis 12.12. die Startseite) ----------
  let begruesst = false;
  // Lehrkraft 18.12.: Kapitel 1 hat eine eigene Dorfkarte (js/katzendorf.js); Stationen von dort führen dorthin zurück
  // Lehrkraft 22.12.: Kapitel 2 hat eine Hafenkarte im selben Aufbau (CatAttack.karten[ci] je Kapitel mit eigener Karte)
  const karteVon = ci => (window.CatAttack && window.CatAttack.karten && window.CatAttack.karten[ci]) || null;
  const imDorf = (ci, opts = {}) => !opts.st && !!karteVon(ci);
  // Lehrkraft 18.12.: Aus einer Station geht es zurück auf den Lernpfad ihres Kapitels (Kapitelseite der Landkarte)
  function zurKarte(ci, i, opts = {}) {
    if (window.STIMME) window.STIMME.still();
    current = null; // verzögerte Aktionen der verlassenen Station verfallen (sonst sprach die Vorführung ins Leere)
    const W = window.CatAttack && window.CatAttack.weltkarte;
    if (imDorf(ci, opts)) karteVon(ci).zeige(KAPITEL[ci].stationen[i].id);
    else if (W && !opts.st && ci > 0 && ci < KAPITEL.length) W.kapitel(ci);
    else showHome();
  }
  function showHome(opts) {
    current = null; stopSpeak(); trainingRun = null;
    const zoom = !!(opts && opts.zoom === true); // aus dem Zimmer: die Karte an der Wand geht über den ganzen Bildschirm auf
    const app = $('#app'); app.classList.remove('station-view', 'kd-view'); app.classList.add('wk-view');
    // Lehrkraft 12.12.: Die Übersicht ist jetzt die Landkarte; man kommt aus dem Zimmer hierher. Turnierpass und Fischkonto
    // entfallen (Orden statt Stempel, UX-Konzept 1); die Orden stehen im Regal.
    const jetzt = naechsteStation();
    if (jetzt || !NUR_K1) progress.karteGesehen = Math.max(progress.karteGesehen || 0, jetzt ? jetzt.ci : KAPITEL.length); store.save(progress);
    const WK = window.CatAttack && window.CatAttack.weltkarte;
    let html = WK ? `<div class="home landkarte mit-weltkarte"><div class="kd-kopf wk-kopf"><button class="btn kd-zurueck" id="z-zimmer">‹ Zimmer</button><div class="kd-titel">Katzmattdu</div><div class="wk-unter">Dein Weg zum Großen Katzenturnier</div><div class="wk-orden" aria-label="${ORDEN.filter(ordenHat).length} von ${ORDEN.length} Orden"><svg viewBox="0 0 40 48" aria-hidden="true"><g stroke="#4A2A14" stroke-width="2.400" stroke-linejoin="round"><path d="M9 2H19L24 18L16 22Z" fill="#C8402C"/><path d="M31 2H21L16 18L24 22Z" fill="#E8604A"/><circle cx="20" cy="31" r="14.500" fill="#F2B33D"/><circle cx="20" cy="31" r="10.800" fill="#FFD766" stroke-width="1.400"/></g><g fill="#8A4F14"><ellipse cx="20" cy="34" rx="5" ry="4"/><circle cx="13.800" cy="29.500" r="2"/><circle cx="17.700" cy="26" r="2"/><circle cx="22.300" cy="26" r="2"/><circle cx="26.200" cy="29.500" r="2"/></g></svg><span>${ORDEN.filter(ordenHat).length} / ${ORDEN.length}</span></div></div><div class="weltkarte" id="weltkarte"></div>`
      : '<div class="home landkarte"><button class="btn zurueck" id="z-zimmer">‹ Zurück ins Zimmer</button><div class="reise-kopf"><span class="reise-symbol" aria-hidden="true">🗺️</span><h1>Landkarte</h1><p class="sub">Dein Weg zum Großen Katzenturnier</p></div>';
    // Lehrkraft 12.12.: Nach der ersten Partie im Schachcafé ist das freie Spiel gegen Krümel freigeschaltet
    if (starsOf('kc-partie') > 0) html += `<section class="frei"><button class="btn primary" id="freispiel">♟️ Freie Partie gegen Krümel</button>${kapitelGeschafft(KAPITEL[kapIdx('k6')]) ? ' <button class="btn primary" id="freispiel-mira">♟️ Training mit Mira</button>' : ''}</section>`;
    const plan = trainingsplan();
    if (plan.some(x => x.grund !== 'Aktuelles Lernziel')) {
      html += `<section class="training"><div class="say-row"><span class="avatar" style="${window.kopfStil(SPRECHER.mira, true)}"></span><div><b>Miras Trainingsplatz</b><br><span class="ch-sub">${plan.length} kurze ${plan.length === 1 ? 'Übung' : 'Übungen'} · etwa ${plan.length * 2} Minuten</span></div></div>
        <ul class="tlist">${plan.map(x => `<li><span>${KOMP[x.st.id].f}</span><small>${x.grund}</small></li>`).join('')}</ul>
        <button class="btn primary" id="train">Training starten</button></section>`;
    }
    // Lehrkraft 18.12.: Die Orte stehen auf der Karte; die Liste aller Kapitel und Stationen bleibt aufklappbar darunter
    if (WK) html += '<details class="kapitel-liste"><summary>Alle Kapitel und Stationen als Liste</summary>';
    KAPITEL.forEach((ch, ci) => {
      if (ch === STERN[0]) html += `<h2 class="trainingsweg-titel">Stern der fünf Orden</h2><p class="ch-sub">Alle fünf Sternorte gehören zum Weg. Die Reihenfolge wählst du selbst, und du kannst jederzeit wechseln. Mira empfiehlt, mit der Zirkuswiese anzufangen.</p>`;
      if (ch === ZIELWEG[0]) html += `<h2 class="trainingsweg-titel">🚪 Das Turniertor</h2><p class="ch-sub">${turniertorOffen() ? 'Das Tor ist offen! Dahinter warten das Turnierlager und das Große Katzenturnier.' : `Es öffnet sich mit allen elf Orden. Du hast ${ORDEN.filter(ordenHat).length} von ${ORDEN.length}.`}</p>`;
      const done = ch.stationen.filter(s => starsOf(s.id) > 0).length;
      const chapterOpen = kapitelOffen(ci);
      const gold = kapitelGold(ch), od = ordenVon(ch), davor = kapitelDavor(ci), vorOrden = !!davor && ordenVon(davor);
      const zustand = kapitelGeschafft(ch) ? `<span class="ort-zustand geschafft">✓ geschafft${od ? ' · ' + od.symbol + ' Orden' : ''}</span>`
        : jetzt && jetzt.ci === ci ? '<span class="ort-zustand jetzt">Hier geht’s weiter</span>'
        : chapterOpen ? '' : `<span class="ort-zustand zu">🔒 ${!NUR_K1 && !ch.stern && vorOrden && PFLICHTWEG.includes(ch) ? 'Erst den Orden davor holen' : sperrText(ci)}</span>`;
      const ortSymbole = ORT_SYMBOL; // wie auf der Landkarte, nach Kapitel-Kennung
      html += `<section class="chapter ort-${ci}${gold ? ' gold' : ''}${jetzt && jetzt.ci === ci ? ' aktuell' : ''}"><div class="ort-kopf"><span class="ort-symbol" aria-hidden="true">${ortSymbole[ch.id] || '🐾'}</span><div><h2>${ch.titel} · ${ch.name}${gold ? ' <span class="gold-mark" title="Gold: Extra-Stationen und fehlerfreie Prüfung">🏆</span>' : ''}</h2>${zustand}</div></div><div class="ch-sub">${ch.untertitel} · ${done} von ${ch.stationen.length} Stationen · ⭐ ${sterneKapitel(ch)} von ${ch.stationen.length * 3} Sternen${gold ? (od ? ' · Goldener Orden!' : ' · Gold!') : ''}</div>
        <div class="progress"><i style="width:${Math.round(done / ch.stationen.length * 100)}%"></i></div>`;
      // Lehrkraft 11.12.: Bonus-Stationen stehen am Seitenweg neben dem Hauptweg, je Gruppe
      let nextMarked = false; const gruppen = [];
      const mitFreizeitspiel = ch.stationen.some(s => s.ohneGold);
      ch.stationen.forEach((st, i) => {
        if (!gruppen.length || gruppen[gruppen.length - 1].name !== st.gruppe) gruppen.push({ name: st.gruppe, haupt: [], seite: [] });
        const open = chapterOpen && unlocked(ch, i), n = starsOf(st.id);
        const frei = uebersprungen(ch, i);
        const isNext = open && !n && !st.bonus && !frei && !nextMarked; if (isNext) nextMarked = true;
        gruppen[gruppen.length - 1][st.bonus ? 'seite' : 'haupt'].push(`<button class="st-btn${n ? ' done' : ''}${open ? '' : ' locked'}${isNext ? ' next' : ''}${st.boss ? ' boss' : ''}${st.bonus || frei ? ' bonus' : ''}" data-ch="${ci}" data-i="${i}" ${open ? '' : 'aria-disabled="true"'}>
          <span class="num">${open ? (st.bonus ? '+' : stationsNummer(ch, i) || '★') : '🔒'}</span><span>${st.titel}${st.bonus ? `<br><small style="color:var(--muted)">${st.ohneGold ? 'Freies Spiel' : mitFreizeitspiel ? 'für Gold' : 'Bonus'}</small>` : frei && !n ? '<br><small style="color:var(--muted)">freiwillig</small>' : ''}</span>${starHtml(n)}</button>`);
      });
      // Lehrkraft 14.12. (nur optisch): links der Hauptweg, alle freiwilligen Stationen rechts daneben, damit man den
      // Hauptlernpfad auf einen Blick sieht. Auf schmalen Handys steht der Seitenweg unter dem Hauptweg.
      const haupt = gruppen.filter(g => g.haupt.length), seite = gruppen.filter(g => g.seite.length);
      html += `<div class="wege${seite.length ? ' mit-seitenweg' : ''}"><div class="hauptweg">` +
        haupt.map(g => `<div class="group">${g.name}</div><div class="weg"><div class="stations">${g.haupt.join('')}</div></div>`).join('') + '</div>';
      if (seite.length) html += `<aside class="seitenweg"><span class="sw-label">Extra-Stationen · freiwillig${mitFreizeitspiel ? '' : ', für Gold'}</span>` +
        seite.map(g => `<div class="sw-gruppe">${g.name}</div><div class="stations">${g.seite.join('')}</div>`).join('') + '</aside>';
      html += '</div>';
      if (karteVon(ci)) {
        // Lehrkraft 18.12.: Das Katzendorf hat eine eigene Karte mit Figuren-Ländern; die Liste bleibt aufklappbar (22.12.: auch der Mäusehafen)
        const pos = html.lastIndexOf('<div class="wege');
        html = html.slice(0, pos) + `<button class="btn primary kd-rein"${ci === 0 ? ' id="kd-rein"' : ''} data-karte="${ci}">${ci === 0 ? '🏡 Ins Katzendorf' : /^Die /.test(ch.name) ? '🏟️ In die ' + escHtml(ch.name.replace(/^Die /, '')) : (ch.id === 'k2' ? '⚓' : ORT_SYMBOL[ch.id] || '⚓') + ' In den ' + escHtml(ch.name.replace(/^Der /, ''))}</button><details class="kd-liste"><summary>Alle Stationen als Liste</summary>` + html.slice(pos) + '</details>';
      }
      html += `<div class="tools" style="margin-top:12px"><button class="linkbtn" data-story="${ci}">📖 Geschichte ansehen</button></div></section>`;
    });
    if (WK) html += '</details>';
    if (TEST && PARK) {
      html += `<section class="chapter parkplatz"><h2>🅿️ ${PARK.name}</h2><div class="ch-sub">${PARK.untertitel}</div><div class="stations">` +
        PARK.stationen.map((st, i) => `<button class="st-btn" data-ch="${KAPITEL.length}" data-i="${i}"><span class="num">P${i + 1}</span><span>${st.titel}<br><small style="color:var(--muted)">${st.herkunft || ''}</small></span>${starHtml(starsOf(st.id))}</button>`).join('') + '</div></section>';
    }
    // Abzeichen: jedes steht für eine Fähigkeit (alle zugehörigen Stationen mit mindestens 2 Sternen)
    if (ABZ.length) {
      const has = a => a.stationen.every(id => starsOf(id) >= (a.min || 2));
      html += `<section class="badges"><h2>Abzeichen</h2><div class="badge-row">${ABZ.map((a, j) => `<button class="badge${has(a) ? ' on' : ''}" data-badge="${j}" title="${a.text}"><span>${a.icon}</span><small>${a.name}</small></button>`).join('')}</div></section>`;
    }
    html += `<div class="tools"><button class="linkbtn" id="druck">📄 Das kann ich schon (zum Drucken)</button></div>`;
    html += '<div id="lehrkraft-bereich"></div>';
    if (TEST_GEWUENSCHT && !TEST) html += `<section class="testmodus"><h2>🔒 Testmodus</h2><p class="ch-sub">Der Testmodus ist für Lehrkräfte. Bitte den Lehrer-Code eingeben (nur einmal je Gerät).</p>
      <p><input id="lehrer-code" type="password" autocomplete="off" style="font-size:18px;padding:8px;border-radius:8px;border:1px solid var(--line)"> <button class="btn" id="lehrer-ok">Freischalten</button></p><p class="ch-sub" id="lehrer-msg"></p></section>`;
    if (TEST) html += `<section class="testmodus"><h2>🧪 Testmodus</h2><p class="ch-sub">Abkürzungen zum Ausprobieren. In jeder Station gibt es oben den Knopf ✓ „geschafft“.</p>
      <div class="tools"><button class="btn" id="t-alles">Alles geschafft (3 Sterne)</button><button class="btn" id="t-halb">Kapitel 1–2 geschafft</button><button class="btn" id="t-faellig">Wiederholungen fällig</button><button class="btn" id="t-szenen">Alle Szenen ansehen</button></div></section>`;
    html += `<div class="tools"><button class="linkbtn" id="reset">Fortschritt löschen</button>${ALLE_FREI ? '<span>Testversion: alle Stationen offen</span>' : ''}</div></div>`;
    app.innerHTML = html;
    if (WK) { WK.zeichne({ zoom, welt: weltNeu() }); if (weltNeu()) Promise.resolve(opts && opts.film).then(() => WK.aufschliessen()); }
    app.querySelectorAll('.st-btn').forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('locked')) return;
      openStation(+b.dataset.ch, +b.dataset.i);
    }));
    app.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', async () => {
      const ch = KAPITEL[+b.dataset.story];
      await showScene(ch.id, 'start');
      if (kapitelGeschafft(ch)) { await showScene(ch.id, 'vorPruefung'); await showScene(ch.id, 'ende'); }
    }));
    $('#z-zimmer').addEventListener('click', showZimmer);
    app.querySelectorAll('.kd-rein[data-karte]').forEach(b => b.addEventListener('click', () => { amOrt(+b.dataset.karte); karteVon(+b.dataset.karte).dorf(); }));
    // Abzeichen: Wie bekomme ich es?
    app.querySelectorAll('[data-badge]').forEach(x => x.addEventListener('click', () => {
      const a = ABZ[+x.dataset.badge];
      const liste = a.stationen.map(id => { const f = findStation(id); return f ? `<li><span>${starsOf(id) >= (a.min || 2) ? '✅' : '⬜'} ${f.st.titel} <small>(${KAPITEL[f.ci].titel})</small></span>${starHtml(starsOf(id))}</li>` : ''; }).join('');
      popup(`<h3>${a.icon} ${a.name}</h3><p>${a.text}</p><p class="ch-sub">So bekommst du es: alle diese Stationen mit mindestens ${a.min || 2} Sternen.</p><ul class="tlist">${liste}</ul>`, ['OK']);
    }));
    $('#druck').addEventListener('click', showDruck);
    if (TEST_GEWUENSCHT && !TEST) {
      const pruefen = () => {
        if ($('#lehrer-code').value.trim().toLowerCase() !== LEHRER_CODE) { $('#lehrer-msg').textContent = 'Der Code stimmt nicht.'; return; }
        try { localStorage.setItem('catattack-lehrer', '1'); location.reload(); } catch (e) { location.search = '?test=' + LEHRER_CODE; }
      };
      $('#lehrer-ok').addEventListener('click', pruefen);
      $('#lehrer-code').addEventListener('keydown', e => { if (e.key === 'Enter') pruefen(); });
    }
    if (TEST) {
      const alle = bis => { delete progress.katzeAn; KAPITEL.slice(0, bis).forEach(ch => ch.stationen.forEach(x => { progress.stars[x.id] = 3; logResult(x.id, 3, false); })); progress.seen = progress.seen || {}; KAPITEL.forEach(ch => ['start', 'vorPruefung', 'ende'].forEach(t => progress.seen[ch.id + '-' + t] = 1)); store.save(progress); begruesst = true; showHome(); };
      $('#t-alles').addEventListener('click', () => alle(KAPITEL.length));
      $('#t-halb').addEventListener('click', () => alle(2));
      $('#t-faellig').addEventListener('click', () => {
        // jede gespielte Station sofort fällig, eine davon „zuletzt schwierig“
        const L = progress.log || {}; Object.values(L).forEach(l => { l.faellig = Date.now() - 1000; });
        const ids = Object.keys(L); if (ids.length) L[ids[Math.floor(Math.random() * ids.length)]].stars = 1;
        progress.trainiert = 0; store.save(progress); begruesst = false; showHome();
      });
      $('#t-szenen').addEventListener('click', async () => { for (const ch of KAPITEL) { await showScene(ch.id, 'start'); await showScene(ch.id, 'vorPruefung'); await showScene(ch.id, 'ende'); } });
    }
    const fb = $('#freispiel');
    if (fb) fb.addEventListener('click', () => { const f = findStation('kc-frei'); if (f) openStation(f.ci, f.i); });
    const fm = $('#freispiel-mira');
    if (fm) fm.addEventListener('click', () => { const f = findStation('kc-mira'); if (f) openStation(f.ci, f.i); });
    const tb = $('#train');
    if (tb) tb.addEventListener('click', () => startTraining(plan.map(x => x.st.id), 'Miras Trainingsplatz', null, true));
    // Begrüßung beim ersten Öffnen: Mira bietet das Training an, wenn heute noch nicht trainiert wurde
    if (!begruesst && tb && !(progress.trainiert > new Date().setHours(0, 0, 0, 0))) {
      begruesst = true;
      popup(`<h3>Schön, dass du wieder da bist!</h3><p>Mira: „Trainieren wir kurz, bevor dein Abenteuer weitergeht?“</p><ul class="tlist">${plan.map(x => `<li><span>${KOMP[x.st.id].f}</span><small>${x.grund}</small></li>`).join('')}</ul>`, ['Training starten', 'Später'])
        .then(k => { if (k === 0) startTraining(plan.map(x => x.st.id), 'Miras Trainingsplatz', null, true); });
    }
    begruesst = true;
    const r = $('#reset');
    r.addEventListener('click', () => {
      if (r.dataset.sure) { progress = { stars: {} }; store.save(progress); begruesst = false; showZimmer(); return; }
      r.dataset.sure = '1'; r.textContent = 'Wirklich alles löschen? Nochmal tippen.';
      setTimeout(() => { if (r.isConnected) { delete r.dataset.sure; r.textContent = 'Fortschritt löschen'; } }, 4000);
    });
    window.scrollTo(0, 0);
  }

  // ---------- Stationsrahmen ----------
  let current = null; // { token }
  const KULISSE_K1 = { 'k1-turm2': 'lorenbahn', 'k1-laeufer2': 'seilbahn', 'k1-dame-rennen': 'karussell', 'k1-koenig2': 'burghof', 'k1-aufstellung': 'dorfplatz', 'k1-boss': 'pruefung' }; // eigene Kulisse je Station (25.12.)
  const KULISSE = { disco: 'disco', pferderennen: 'wiese', kekse: 'baeckerei', target: 'stall', wischmopp: 'putz', thron: 'thron', maze: 'keller', erdbeben: 'beben', collect: 'hafen', bauernwahl: 'hafen', race: 'hafen' };
  function openStation(ci, i, opts = {}) {
    const ch = KAPITEL_ALLE[ci], st = opts.st || ch.stationen[i], training = !!opts.training;
    const nurDemo = !training && !opts.st && !!st.demoTitel && (!!opts.vorfuehrung || demoOffen(st)); // ▶-Stein: nur zusehen, keine Sterne
    // 24.12. (Pilot, js/buehne.js): gemeinsame Übergänge; bleib = Brett und Rahmen der Stufe davor, die stehen bleiben
    const buehne = window.BUEHNE ? window.BUEHNE.fuer(ci, st, opts, !training && !opts.st, nurDemo) : null, bleib = (buehne && opts.bleib) || null;
    if (window.BUEHNE) window.BUEHNE.schnell();
    const vonKarte = buehne && !bleib ? buehne.vorher() : null;
    const token = {}; current = token;
    if (window.STIMME) window.STIMME.still();
    // Fehlerliste 18.12. (F4): Sprecher je Station (st.sprecher), sonst Mira. Seit 20.12. (Fable G1) gibt der Baron keine
    // Prüfung mehr: jede Prüfung nennt ihre Ortskatze, nur das Finale den Baron.
    const sprecher = SPRECHER[st.sprecher || 'mira'] || {};
    const app = $('#app'); app.classList.remove('kd-view', 'wk-view'); app.classList.add('station-view');
    // Kulisse des Spiels (spiele.css): Kapitel 1, alles andere bleibt auf Pergament
    if (!bleib) {
    const kulisse = ci === 0 ? KULISSE_K1[st.id] || KULISSE[st.typ] : ''; if (kulisse) app.dataset.kulisse = kulisse; else delete app.dataset.kulisse; delete app.dataset.welt; delete app.dataset.weg;
    app.innerHTML = `<div class="topbar"><button class="back" aria-label="Zurück">‹</button><div class="title">${training && trainingRun ? `Training ${trainingRun.k + 1}/${trainingRun.items.length}: ` : nurDemo ? '▶\uFE0E ' : st.bonus ? '+ ' : stationsNummer(ch, i) ? stationsNummer(ch, i) + '. ' : ''}${nurDemo ? st.demoTitel : st.titel}</div>${TEST && !nurDemo ? '<button class="btn" data-a="testok" title="Testmodus: Station als geschafft markieren" style="width:auto;height:auto;padding:4px 10px">✓</button>' : ''}
      <span class="hearts" hidden></span><span class="counter" hidden></span><span class="timer" hidden></span></div>
      <div class="say-row"><span class="avatar" style="${window.kopfStil(sprecher, true)}" title="${sprecher.name}">${window.kopfText(sprecher, true)}</span><div class="say" aria-live="polite"></div>${speakBtn()}</div><div class="board-wrap"><div id="board"></div></div><div class="tray" hidden></div>
      <div class="actions"><button class="btn" data-a="tip">Tipp</button><button class="btn" data-a="demo">Zeig es mir</button><button class="btn" data-a="restart">Neu</button><button class="btn" data-a="wachen" hidden>👁 Wachen-Felder</button></div>`;
    // Lehrkraft 12.12.: Werte-Tafel neben dem Brett (z. B. „Lohnt sich der Tausch?“)
    if (st.wertetafel) app.querySelector('.actions').insertAdjacentHTML('beforeend', `<div class="wertetafel"><b>Was ist wie viel wert?</b><span>${[['P', 1], ['N', 3], ['B', 3], ['R', 5], ['Q', 9]].map(([p, v]) => `<span class="wert"><img src="${window.PIECE_IMG[p]}" alt="">${v}</span>`).join('')}</span></div>`);
    }
    if (!training && !buehne && !opts.st && !bleib) amOrt(ci);
    const halt = bleib || { regel: {}, handlers: {} }; // was beim Brett bleibt, wenn die nächste Stufe darauf aufbaut
    halt.zurueck = training ? showHome : buehne ? () => { current = null; if (window.STIMME) window.STIMME.still(); buehne.heim('abbruch'); } : () => zurKarte(ci, i, opts);
    if (!bleib) app.querySelector('.back').addEventListener('click', async () => { if (!halt.frage || await halt.frage()) halt.zurueck(); }); halt.frage = null;
    if (buehne && !nurDemo) app.querySelector('.topbar .title').textContent = buehne.titel;
    const tok = app.querySelector('[data-a="testok"]'); halt.testok = () => ctx.finish(3, 'Im Testmodus als geschafft markiert.'); if (tok && !bleib) tok.addEventListener('click', () => halt.testok());
    const sb = app.querySelector('.say-row .speak'); if (sb && !bleib) sb.addEventListener('click', () => { if (!window.STIMME || !window.STIMME.nochmal(app.querySelector('.say').dataset.spruch)) speak(app.querySelector('.say').textContent); });
    stopSpeak();
    const handlers = halt.handlers, regel = halt.regel;
    if (!bleib) app.querySelectorAll('.actions .btn').forEach(b => b.addEventListener('click', () => handlers[b.dataset.a] && handlers[b.dataset.a]()));
    Object.assign(regel, { canSelect: () => false, isTarget: () => false, autoFrom: () => -1 });
    const welt = bleib ? bleib.welt : ch.id === 'k1' && window.DORF ? window.DORF(app, st) : ch.id === 'k2' && window.HAFEN ? window.HAFEN(app, st) : ch.id === 'k3' && window.ARENA ? window.ARENA(app, st) : ch.id === 'k4' && window.HOF ? window.HOF(app, st) : ch.id === 'k5' && window.TURM ? window.TURM(app, st) : ch.id === 'k5c' && window.CAFE ? window.CAFE(app, st) : {}; // eigene Welt je Kapitel: Brett, Kulisse, kleine Bewegungen
    const board = bleib ? bleib.board : Board($('#board'), { ...welt, zug: buehne && !st.zeit ? window.BUEHNE.spur : null, geholt: buehne ? window.BUEHNE.geholt : null, canSelect: (sq, pc) => regel.canSelect(sq, pc), isTarget: (a, b) => regel.isTarget(a, b), autoFrom: () => regel.autoFrom() });
    welt.klang = n => ctx.hafen(n);
    Object.assign(halt, { welt, board });
    if (buehne) board.neueAufgabe();
    // Lehrkraft 8.12.: Feldnamen erst ab „Brett und Notation“ (Anfang Kapitel 6). Davor keine Randbeschriftung a–h, 1–8.
    // Maßgeblich ist das Kapitel, in dem die Station steht (auch im Training); st.coords erzwingt sie.
    board.set({ coords: st.coords !== false }); // Lehrkraft 12.12.: Koordinaten von Anfang an sichtbar (Reihen 1/2 Weiß, 7/8 Schwarz, Buchstaben) // Parkplatz: ohne Randbeschriftung wie in K1–K5
    const alive = () => current === token;
    if (!bleib) { window.K1Klang?.stop(); window.ArenaKlang?.stop(); window.HafenKlang?.stop('boot'); }
    if (ci === 0) window.K1Klang?.bereit(app.querySelector('.actions'));
    if (ch.id === 'k3' && !nurDemo) window.ArenaKlang?.bereit(app.querySelector('.actions'));
    if (ch.id === 'k2' && !nurDemo) window.HafenKlang?.bereit(app.querySelector('.actions'));
    let beispiel = false; // für die Klänge im Mäusehafen
    let epoch = 0; // wird bei jedem Neustart innerhalb der Station erhöht: alte verzögerte Aktionen verfallen dann
    const ctx = {
      klang(n) { if (ci === 0 && !nurDemo && !ctx._demo && alive()) window.K1Klang?.spiel(n); },
      arena(n) { return ch.id === 'k3' && !nurDemo && !ctx._demo && alive() && !!window.ArenaKlang?.spiel(n); }, // Klänge der Katzenarena; false: Ersatzton erlaubt
      hafen(n) { return ch.id === 'k2' && !nurDemo && !ctx._demo && !beispiel && alive() && !!window.HafenKlang?.spiel(n); }, // Klänge im Mäusehafen
      st, board, alive, nurDemo, buehne, restartStation: () => openStation(ci, i),
      bump() { epoch++; board.clearArrows(); if (window.STIMME) window.STIMME.still(); },
      vorHeim(f) { halt.frage = f; }, // darf vor dem Zurück-Pfeil nachfragen; f() liefert true, wenn es losgehen soll
      heim() { halt.zurueck(); }, // zurück auf die Karte, von der das Kind kam
      // Sprechblase mit fester ID (js/stimme.js). bei = { marke: fn }: Bewegungen im Takt der Sprache. Ergebnis wie ctx.wait: false, wenn die Station inzwischen weg ist
      sprich(id, { bei = {}, danach = 220 } = {}) {
        const S = window.STIMME, e = epoch; ctx.say(S.text(id), S.ART[id] || '', id);
        return new Promise(res => S.starte(id, dauer => {
          if (!alive() || e !== epoch) return res(false);
          const m = S.marken(id, dauer); Object.keys(bei).forEach(k => ctx.later(bei[k], m[k] || 0)); setTimeout(() => res(alive() && e === epoch), dauer + danach);
        }));
      },
      // Weiter-Pfeil unter dem Brett: wenn es etwas zu lesen oder anzuschauen gibt, bestimmt das Kind das Tempo
      pfeil() { return new Promise(res => { const e = epoch, b = ctx.tray('<button class="btn primary bn-weiter">Weiter</button>').querySelector('button'); b.addEventListener('click', () => { if (e !== epoch || !alive()) return res(false); ctx.tray(null); res(true); }, { once: true }); }); },
      alive() { return alive(); },
      later(fn, ms) { const e = epoch; setTimeout(() => { if (alive() && e === epoch) fn(); }, ms); },
      // wartet, bis in der Welt des Kapitels die letzte geschlagene Figur versorgt ist; false, wenn die Station inzwischen weg ist
      async ausklang() { for (let n = 0; n < 60 && welt.nochUnterwegs && welt.nochUnterwegs(); n++) if (!await ctx.wait(60)) return false; return alive(); },
      wait(ms) { const e = epoch; return new Promise(res => setTimeout(() => res(alive() && e === epoch), ms)); },
      say(t, kind = '', eigen = '') { if (kind === 'bad') ctx.hafen('falsch'); const e = app.querySelector('.say'); const S = window.STIMME, id = eigen || (S && S.zu(t, st.sprecher || 'mira')); if (id) e.dataset.spruch = id; else delete e.dataset.spruch; if (S && !eigen) S.spiele(id); e.textContent = t === st.intro && st.kurz && !kind ? st.kurz : t; /* 24.12.: langer Text steht auf der Einführungskarte, über dem Brett genügt ein Satz */ e.className = 'say' + (kind ? ' ' + kind : ''); mitZeichen(e); if (kind === 'good' && welt.gut) welt.gut(); },
      // Prüfung: ✓ / ✗ je Aufgabe statt Herzen
      score(results, n) {
        const e = app.querySelector('.hearts'); e.hidden = false;
        e.innerHTML = Array.from({ length: n }, (_, j) => j < results.length ? (results[j].ok ? '<span class="ok">✓</span>' : '<span class="no">✗</span>') : '<span class="off">○</span>').join('');
        e.setAttribute('aria-label', `${results.filter(r => r.ok).length} richtig`);
      },
      // Versuche (seit dem Testbericht): drei Pfoten pro Aufgabe, bei jeder neuen Aufgabe wieder voll
      hearts(n, max = VERSUCHE) { const e = app.querySelector('.hearts'); if (n == null) { e.hidden = true; return; } e.hidden = false; const z = buehne ? '♥' : '🐾'; /* Pfoten zeigen dort die Stufen */ e.classList.toggle('bn-herzen', !!buehne); e.innerHTML = z.repeat(Math.max(0, n)) + '<span class="off">' + z.repeat(Math.max(0, max - n)) + '</span>'; e.setAttribute('aria-label', n + ' Versuche'); e.title = 'Versuche für diese Aufgabe'; },
      // Blitz-Runden: 9 Leben wie eine Katze
      leben(n) { const e = app.querySelector('.hearts'); e.hidden = n == null; if (n != null) { e.innerHTML = `<img class="zaehler-katze" src="bilder/rang-rot.webp?v=2" alt="">${n}`; e.setAttribute('aria-label', n + ' Leben'); e.title = 'Leben'; } },
      counter(t) {
        beispiel = t === 'Beispiel'; // im Hafen bleibt die Vorführung still
        const e = app.querySelector('.counter'), r = buehne && buehne.alle.length < 2 && /^(?:Runde )?(\d+)\/([2-5])$/.exec(t || ''), pf = !!buehne && (!!r || (buehne.alle.length > 1 && t != null && t !== 'Beispiel')); e.hidden = t == null; e.classList.toggle('bn-zaehler', pf);
        if (r) { if (buehne.runde(+r[1], +r[2], e)) board.neueAufgabe(); } // neue Runde auf demselben Brett: Pfote für die alte, die nächste baut sich auf
        else if (pf) { e.innerHTML = buehne.zaehler(); e.setAttribute('aria-label', buehne.zaehlerText); } else if (t != null) {
          e.textContent = t; e.removeAttribute('aria-label');
          if (/^⚡ /.test(t)) { e.innerHTML = '<svg class="zaehler-blitz" viewBox="0 0 20 26" aria-hidden="true"><path d="M12 1 2 15h6L6 25 18 10h-7z" fill="#F9BE2E" stroke="#4A2A14" stroke-width="2" stroke-linejoin="round"/></svg>'; e.append(String(t).slice(2)); }
          if (/^🐟 /.test(t)) { const f = document.createElement('img'); f.src = 'bilder/ding-fisch.webp?v=1'; f.alt = 'Fische: '; f.className = 'zaehler-fisch'; e.textContent = String(t).slice(3); e.prepend(f); } // gemalter Fisch statt Emoji
        }
      },
      timer(t, low) { const e = app.querySelector('.timer'); e.hidden = t == null; if (t != null) { e.textContent = t; e.classList.toggle('low', !!low); } },
      buttons(h) {
        for (const a of ['tip', 'demo', 'restart', 'wachen']) { handlers[a] = h[a] || null; const b = app.querySelector(`[data-a="${a}"]`); b.hidden = !h[a]; b.classList.remove('pulse'); }
      },
      showBoard(on) { app.querySelector('.board-wrap').hidden = !on; },
      pulse(a, on = true) { app.querySelector(`[data-a="${a}"]`).classList.toggle('pulse', on); },
      tray(html) { const e = app.querySelector('.tray'); e.hidden = html == null; e.innerHTML = html || ''; return e; },
      select(fn, target, auto) { regel.canSelect = fn; regel.isTarget = target || (() => false); regel.autoFrom = auto || (() => -1); },
      shake() { const e = $('#board'); e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); },
      overlay(html, btns, cls = '') {
        return new Promise(res => {
          const o = document.createElement('div'); o.className = 'overlay' + (cls ? ' ' + cls : '');
          o.innerHTML = `<div class="card">${html}<div class="row">${btns.map((b, k) => `<button class="btn${k === 0 ? ' primary' : ''}" data-k="${k}">${b}</button>`).join('')}</div></div>`;
          document.body.appendChild(o);
          const stop = setInterval(() => { if (!alive()) { o.remove(); clearInterval(stop); res(-1); } }, 300);
          o.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { clearInterval(stop); o.remove(); res(+b.dataset.k); }));
        });
      },
      async finish(stars, text, extra = {}) {
        if (!alive()) return;
        beispiel = false;
        if (st.automat) {
          // Spielautomat: nur zum Spaß, keine Sterne, kein Lernprotokoll
          const k = await ctx.overlay(`<h3>${stars ? 'Gewonnen!' : 'Vorbei!'}</h3><p>${text || ''}</p><p class="ch-sub">🐟 Auf deinem Fischkonto: ${fischKonto()}</p>`, ['Zurück zu den Automaten', 'Übersicht']);
          if (k === 0) openStation(ci, i); else if (k === 1) showHome();
          return;
        }
        if (training) {
          // Im Training zählen die Sterne nur fürs Lernprotokoll, nicht für die Station
          logResult(st.id, stars, true);
          const R = trainingRun, last = !R || R.k + 1 >= R.items.length;
          const k = await ctx.overlay(`<h3>${stars >= 2 ? 'Gut!' : stars ? 'Geschafft!' : 'Weiter üben!'}</h3><div class="big-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div><p>${text || ''}</p>${kannHtml(KAPITEL_ALLE[ci].stationen[i], stars)}`, [last ? 'Fertig' : 'Weiter']);
          if (k >= 0) trainingNext(stars);
          return;
        }
        // Lehrkraft 19.12.: Prüfung mit Hilfe bestanden = höchstens 2 Sterne (Silber); vergolden später ohne Hilfe
        if (ctx.mitHilfe && stars > 2) stars = 2;
        if (ctx.mitHilfe && stars > 0) text = (text || '') + ' Mit Hilfe geschafft! Ohne Hilfe kannst du den Orden später noch vergolden.';
        if (st.boss) { progress.fehlversuche = progress.fehlversuche || {}; if (stars === 0) progress.fehlversuche[st.id] = (progress.fehlversuche[st.id] || 0) + 1; store.save(progress); }
        const bossNeu = st.boss && stars > 0 && (IMMER_AUF || !starsOf(st.id));
        const ordenNeu = st.boss && stars > 0 && !starsOf(st.id) && ordenVon(ch); // erste bestandene Prüfung eines Ortes mit Orden
        if (stars > 0) setStars(st.id, stars);
        logResult(st.id, stars, false);
        if (welt.fertig && !buehne) welt.fertig(stars);
        // Optionale Trainingsspiele bleiben für die Revanche in derselben Station.
        if (st.ohneGold && extra.spiel) {
          const spiel = extra.spiel;
          const k = await ctx.overlay(`<h3>${spiel.titel}</h3><div class="big-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div><p>${text}</p>`, spiel.ende ? [spiel.zurueck, 'Noch mal'] : [spiel.label, 'Revanche', spiel.zurueck]);
          if (!alive() || k < 0) return;
          if (k === (spiel.ende ? 0 : 2)) zurKarte(ci, i, opts);
          else spiel.start(k === 1);
          return;
        }
        // nie in den Parkplatz weiter; nur dann ins nächste Kapitel, wenn genau eines folgt (nach dem Fischmarkt ist die Wahl frei)
        const nextCh = st.boss && ci < KAPITEL.length ? folgeKapitel(ci) : -1;
        if (bossNeu && !NUR_K1) { const nach = neueWelten(ci); if (nach.length) { progress.weltNeu = { von: ch.id, nach }; store.save(progress); } } // die Landkarte schließt sie auf, wenn das Kätzchen aus dem Fenster springt
        const hasNext = i + 1 < ch.stationen.length || (stars > 0 && nextCh >= 0);
        const titel = stars > 0 ? (stars === 3 ? 'Super!' : stars === 2 ? 'Gut gemacht!' : 'Geschafft!') : 'Fast!';
        const nach = stars === 0 && extra.nachtraining && extra.nachtraining.length ? extra.nachtraining : null;
        const naechsteStufe = () => ((st.basis || st.stein) && imDorf(ci, opts) ? ch.stationen.findIndex((x, k) => k > i && STEIN_VON(x) === STEIN_VON(st) && !!x.bonus === !!st.bonus && !starsOf(x.id)) : -1);
        const btns = nach ? ['Mit Mira üben', 'Nochmal', 'Übersicht'] : stars > 0 && hasNext ? ['Weiter', 'Nochmal', 'Übersicht'] : ['Nochmal', 'Übersicht'];
        const i0 = buehne ? ch.stationen.findIndex(x => x.id === buehne.alle[0]) : i; // mit Übergängen kommt der Hinweis gesammelt am Ende des Steins
        // Überspringen: freie Übungen dieser Figur nennen; „Weiter“ geht zur nächsten Pflichtstation
        const frei = ch.stationen.map((x, j) => j).filter(j => j > i && uebersprungen(ch, j) && gruppenStart(ch, j) === i0 && !starsOf(ch.stationen[j].id));
        // Lehrkraft 20.12. (Test Kapitel 1): pro Figur bleibt eine Übung Pflicht (`pflicht: true`); nur die übrigen werden Extra-Stationen
        const nochPflicht = ch.stationen.some((x, j) => j > i && gruppenStart(ch, j) === i0 && !x.bonus && !uebersprungen(ch, j) && !starsOf(x.id));
        const namen = (n => n.length > 1 ? n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1] : n[0])(frei.map(j => '„' + ch.stationen[j].titel + '“'));
        const sprung = frei.length ? `<p class="kann">⭐ Drei Sterne! ${nochPflicht ? '' : 'Du darfst gleich weiter zur nächsten Figur. '}${namen} ${frei.length > 1 ? 'sind' : 'ist'} jetzt ${frei.length > 1 ? 'Extra-Stationen' : 'eine Extra-Station'}: Du kannst ${frei.length > 1 ? 'sie' : 'sie'} auch später spielen. Für den goldenen Orden ${frei.length > 1 ? 'gehören sie' : 'gehört sie'} dazu.</p>` : '';
        const goldNeu = stars > 0 && kapitelGold(ch) && !progress['gold-' + ch.id] && (progress['gold-' + ch.id] = 1, store.save(progress), true);
        const goldHtml = goldNeu ? `<p class="kann gold-text">🏆 Gold! Alle Extra-Stationen und eine fehlerfreie Prüfung.${ordenVon(ch) ? ' Dein Orden im Regal ist jetzt golden.' : ''}</p>` : '';
        // Pilot (js/buehne.js): Alles ist gespeichert. Gibt es nichts zu lesen, geht es auf demselben Brett zur nächsten Stufe weiter;
        // die Ergebniskarte kommt erst, wenn der ganze Stein geschafft ist.
        const buehneAn = buehne && stars > 0; let fest = null;
        if (buehneAn) {
          await ctx.ausklang(); if (!alive()) return; // gespeichert ist schon alles
          await buehne.teil(); if (!alive()) return;
          const j = naechsteStufe();
          if (j >= 0 && !goldHtml && !extra.html) {
            // Nach mehreren Fehlern (ein Stern) eine kurze Pause: ein Merksatz, dann tippt das Kind selbst weiter
            if (stars === 1 && window.STIMME && window.STIMME.text('k2-pause-' + (st.figur || 'k'))) { ctx.sprich('k2-pause-' + (st.figur || 'k')); if (!await ctx.pfeil()) return; }
            ctx.klang(4); openStation(ci, j, { bleib: halt }); return;
          }
          fest = ctx.overlay(buehne.festHtml(stars, text, kannHtml(ch.stationen.find(x => x.id === st.basis) || st, stars), (extra.html || '') + sprung + goldHtml), btns, 'bn-fest');
          buehne.fest([...document.querySelectorAll('.bn-fest')].pop());
          if (welt.fertig && !buehne.vorherWert) welt.fertig(buehne.wert());
        }
        if (stars > 0 && !st.boss) ctx.klang(5);
        if (stars > 0 && st.boss) ctx.hafen('akkordeon');
        const k = fest ? await fest : await ctx.overlay(`<h3>${titel}</h3><div class="big-stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div><p>${text || ''}</p>${extra.html || ''}${kannHtml(st, stars)}${sprung}${goldHtml}`, btns);
        const choice = btns[k];
        if (fest && !alive()) return;
        if (choice === 'Mit Mira üben') { startTraining(nach, 'Nachtraining', { ci, i }); return; }
        // Befund C-18: Erst die Ergebniskarte mit den Sternen, dann die Abschlussszene. Danach geht es zur Übersicht;
        // die Ankunft im nächsten Ort kommt, wenn das Kind dort die erste Station öffnet (nicht gleich hinterher).
        const endeSzene = st.boss && stars > 0 && !seen(ch.id + '-ende') && choice !== 'Nochmal';
        // Johannes 27.12.: Im Mattturm steigt das Kätzchen erst ganz hinauf, das Licht geht an und man sieht den ganzen Turm; dann beginnt die Geschichte
        if (endeSzene && imDorf(ci, opts) && karteVon(ci).finale) { await karteVon(ci).finale(); if (!alive()) return; }
        if (endeSzene) { await showScene(ch.id, 'ende', alive); markSeen(ch.id + '-ende'); if (!alive()) return; }
        // Lehrkraft 20.12. (K.-o.-Turnier): Szene nach einer gewonnenen Runde, z. B. „Der Baron wirft Krümel raus“
        if (st.nachSzene && stars > 0 && !seen(ch.id + '-' + st.nachSzene) && choice !== 'Nochmal') { await showScene(ch.id, st.nachSzene, alive); markSeen(ch.id + '-' + st.nachSzene); if (!alive()) return; }
        if (ordenNeu) {
          ctx.klang(7);
          const o = ordenNeu; if (ch === KAPITEL[0] && !seen('hafenfilm') && window.Vorspann) Vorspann.vorladen('hafen'); // während der Feier schon laden
          await ctx.overlay(`<div class="orden-gross" aria-hidden="true">${ordenBild(o, kapitelGold(ch))}</div><p class="ch-sub">Orden ${ordenVom(o)}</p><h3>Du bist jetzt ${ordenTitel(o)}!</h3><p>${o.kann}</p><p class="ch-sub">Dein Orden steht jetzt im Regal in deinem Zimmer.${kapitelGold(ch) ? ' Er ist sogar golden!' : ' Er ist silbern. Golden wird er, wenn du alle Extra-Stationen schaffst und die Prüfung ohne Fehler.'}</p>`, ['Weiter']);
          if (!alive()) return;
        }
        // Lehrkraft 21.12.: Wer den Ort geschafft hat, bekommt von der Katze des Ortes ein Erinnerungsstück für den Schrank
        const geschenk = st.boss && stars > 0 && choice !== 'Nochmal' && kapitelGeschafft(ch) && ERINNERUNGEN.find(e => e.kap === ch.id && !seen('geschenk-' + e.id));
        if (geschenk) {
          const sp = (window.SPRECHER || {})[geschenk.von] || {};
          const g = await ctx.overlay(`<div class="orden-gross geschenk" aria-hidden="true">${stueckBild(geschenk)}</div><p class="ch-sub">Ein Geschenk von ${escHtml(sp.name || '')}</p><h3>${geschenk.name}</h3><p>„${geschenk.satz}“</p><p class="ch-sub">Du findest es im Schrank in deinem Zimmer.</p>`, ['Gleich anziehen', 'In den Schrank']);
          markSeen('geschenk-' + geschenk.id);
          if (g === 0) anziehen(geschenk);
          if (!alive()) return;
        }
        // Lehrkraft 19.12.: Mit dem fünften Sternorden (= allen elf Orden) öffnet sich feierlich das Turniertor
        if (ordenNeu && ch.stern && turniertorOffen() && !seen('turniertor-offen')) { await showScene('tor', 'offen', alive); markSeen('turniertor-offen'); if (!alive()) return; }
        // Lehrkraft 19.12.: Der Baron kommentiert nach dem ersten und dritten Sternorden (wachsender Respekt)
        if (ordenNeu && ch.stern) { const n = sternGeschafft(); if (STORY.stern && STORY.stern['orden' + n] && !seen('stern-orden' + n)) { await showScene('stern', 'orden' + n, alive); markSeen('stern-orden' + n); if (!alive()) return; } }
        // Der letzte Tipp der Feier startet den Hafenfilm (ohne Pause dazwischen, sonst sperren Handys den Ton)
        // Seit 30.12. kommt der Film erst nach dem Sprung aus dem Fenster (showZimmer); nur wo das Spiel nach Kapitel 1 endet, läuft er gleich hier
        if (NUR_K1 && ordenNeu && ch === KAPITEL[0] && !seen('hafenfilm') && window.Vorspann) { await hafenfilm(); if (!alive()) return; showZimmer(); return; }
        // Nach einem geschafften Kapitel geht es zurück ins Zimmer (UX-Konzept 1)
        if (choice === 'Weiter' && (endeSzene || ordenNeu || geschenk || (bossNeu && weltNeu()))) { showZimmer(weltNeu() ? { ankunft: true } : undefined); return; }
        // Lehrkraft 23.12.: Mehrere Stufen auf einem Stein (Hafenkarte): „Weiter“ führt gleich zur nächsten offenen Stufe, erst danach auf die Karte
        if (choice === 'Weiter' && st.basis && st.bonus && imDorf(ci, opts) && karteVon(ci).schiff) { current = null; if (karteVon(ci).schiff(st.id)) return; } // Johannes 25.12.: Flosses Schiff hat ein neues Teil
        if (choice === 'Weiter' && (st.basis || st.stein) && imDorf(ci, opts)) { // 24.12.: Pflichtstufen führen nicht in die freiwilligen Stufen und umgekehrt
          const j = naechsteStufe();
          if (j >= 0) { openStation(ci, j); return; }
        }
        // Johannes 26.12.: Nach dem großen Erdbeben rumpelt es noch einmal. „Ja!“ führt ins Nachbeben, „Reicht mir“ zurück auf die Karte
        if (choice === 'Weiter' && st.danach && stars > 0 && !training && !starsOf(st.danach.id)) {
          const wer = SPRECHER[st.danach.von] ? st.danach.von : 'mira'; // Johannes 26.12.: in der Arena fragt Tatze, ohne Beben
          for (let n = 0; n < (st.danach.von ? 0 : 2); n++) { ctx.shake(); if (!await ctx.wait(420)) return; }
          const S = window.STIMME, sp = S && S.zu(st.danach.frage, wer), antwort = ctx.overlay(`<div class="intro-dialog"><p class="id-${wer}"><img src="bilder/${SPRECHER[wer].bild}.png?v=${wer === 'flosse' ? 3 : /tatze|koenigin|brezel|wolke/.test(wer) ? 2 : 1}" alt="${SPRECHER[wer].name}"><span>${st.danach.frage}</span></p></div>`, ['Ja!', 'Reicht mir']);
          if (sp) S.spiele(sp);
          const ja = await antwort; if (!alive()) return;
          if (ja === 0) { openStation(ci, ch.stationen.findIndex(x => x.id === st.danach.id)); return; }
        }
        if (buehneAn && choice !== 'Nochmal') { current = null; buehne.heim(buehne.neu() ? 'neu' : 'gleich'); return; }
        // Nochmal: die schwächste Stufe des Steins; sind alle gleich gut, die gerade gespielte
        if (buehneAn) { const w = Math.min(...buehne.alle.map(starsOf)), s = starsOf(st.id) > w ? buehne.alle.find(id => starsOf(id) === w) : st.id; openStation(ci, ch.stationen.findIndex(x => x.id === s)); return; }
        // Lehrkraft 21.12.: Im Katzendorf geht es nach jedem Stein zurück auf die Dorfkarte; das Kätzchen läuft zum nächsten Stein
        if (choice === 'Weiter' && imDorf(ci, opts)) { current = null; karteVon(ci).zeige(st.id, { von: st.id }); return; }
        if (choice === 'Weiter') {
          // Johannes 14.12.: „Weiter“ führt vom Hauptweg nie in freiwillige Stationen, und aus einer freiwilligen Station
          // nicht zurück auf den Hauptweg, sondern zur nächsten freiwilligen Station oder auf die Karte
          const SW = ch.stationen;
          if (st.bonus) {
            let j = i + 1; while (j < SW.length && !(SW[j].bonus && !starsOf(SW[j].id))) j++;
            if (j < SW.length) openStation(ci, j); else zurKarte(ci, i, opts);
          } else {
            let j = i + 1; while (j < SW.length && (SW[j].bonus || (uebersprungen(ch, j) && !starsOf(SW[j].id)))) j++;
            // Lehrkraft 18.12. (Dorfkarte): Wer im Katzendorf zur nächsten Figur kommt, geht über die Brücke auf der Karte
            if (j < SW.length && imDorf(ci, opts) && karteVon(ci).anderesLand(st.id, SW[j].id)) karteVon(ci).zeige(SW[j].id, { ankunft: true });
            else if (j < SW.length) openStation(ci, j); else if (nextCh >= 0) openStation(nextCh, 0); else zurKarte(ci, i, opts);
          }
        }
        else if (choice === 'Nochmal') openStation(ci, i);
        else if (choice === 'Übersicht') { if (buehne) halt.zurueck(); else zurKarte(ci, i, opts); }
      }
    };
    ctx.buttons({});
    if (!nurDemo && !bleib) ctx.say(buehne && (st.sprechdemo || INTRO_FENSTER(st)) ? 'Gleich geht es los!' : st.intro); // die Erklärung steht gleich auf der Karte mit „Los!“
    const offen = buehne && !bleib ? buehne.auf(vonKarte) : null;
    const run = TYPES[st.typ];
    if (!run) { ctx.say('Diese Station gibt es noch nicht.'); return; }
    (async () => {
      if (offen) { await offen; if (!alive()) return; }
      // Ankunft im Ort: bei der ersten Station, die das Kind dort öffnet (nicht nur bei der ersten in der Liste; die kann Kür sein)
      if (!training && !seen(ch.id + '-start')) { await showScene(ch.id, 'start', alive); markSeen(ch.id + '-start'); }
      if (!training && st.boss && !seen(ch.id + '-vorPruefung')) { await showScene(ch.id, 'vorPruefung', alive); markSeen(ch.id + '-vorPruefung'); }
      // Lehrkraft 21.12.: eine Szene vor einer bestimmten Station (st.vorSzene), z. B. Krümel vor dem Pferderennen
      if (!training && st.vorSzene && !seen(ch.id + '-' + st.vorSzene)) { await showScene(ch.id, st.vorSzene, alive); markSeen(ch.id + '-' + st.vorSzene); }
      // Lehrkraft 19.12.: Nach zwei Fehlversuchen bietet Mira Hilfe an (st.hilfeNach); mit Hilfe gibt es höchstens Silber
      if (alive() && !training && st.boss && st.hilfeNach && ((progress.fehlversuche || {})[st.id] || 0) >= st.hilfeNach) {
        const k = await ctx.overlay(`<h3>Mira hilft dir</h3><p>${st.hilfeText || 'Möchtest du diesmal Hilfe?'}</p><p class="ch-sub">Mit Hilfe bekommst du den Orden in Silber. Ohne Hilfe kannst du ihn jederzeit vergolden.</p>`, ['Mit Hilfe', 'Ohne Hilfe']);
        if (!alive() || k < 0) return;
        ctx.mitHilfe = k === 0;
      }
      if (nurDemo) {
        if (!alive()) return;
        zeigDemo(ctx, st, async () => {
          const k = await ctx.overlay(`<h3>${st.demoTitel}</h3><p>Jetzt bist du dran! Auf Stein ${stationsNummer(ch, i)} wartet „${st.titel}“ auf dich.</p>`, ['Weiter', 'Nochmal ansehen']);
          if (!alive() || k < 0) return;
          if (k === 1) openStation(ci, i, { vorfuehrung: true });
          else if (buehne) { current = null; buehne.heim('demo'); }
          else if (imDorf(ci)) karteVon(ci).zeige(st.id, { von: 'demo:' + st.id });
          else openStation(ci, i);
        });
        return;
      }
      // Längere Erklärungen stehen in einem Fenster mit „Los!“, damit sie nicht nach zwei Sekunden verschwinden (Fable W2)
      if (alive() && st.intro && INTRO_FENSTER(st) && !st.automat && !st.demoTitel && !(buehne && st.sprechdemo) && !(bleib && bleib.intro === st.intro)) {
        // Kleines Gespräch vor der Erklärung (dialog: [[Sprecher, Satz], …], zum Beispiel beim Seepferdchen-Duell)
        if (st.dialog) await ctx.overlay(`<h3>${st.titel}</h3><div class="intro-dialog">${st.dialog.map(([w, t]) => `<p class="id-${w}"><img src="bilder/${SPRECHER[w].bild}.png?v=${w === 'flosse' ? 3 : /tatze|koenigin|brezel|wolke/.test(w) ? 2 : 1}" alt="${SPRECHER[w].name}"><span>${t}</span></p>`).join('')}</div>`, ['Weiter']);
        if (!alive()) return;
        const teile = introTeile(st.intro);
        if (teile.length < 2) await ctx.overlay(`<h3>${st.titel}</h3><p class="einfuehrung">${st.intro}</p>`, ['Los!']);
        else await introSeiten(st.titel, teile, alive);
        if (!alive()) return;
      }
      halt.intro = st.intro;
      if (alive()) run(ctx, st);
    })();
  }

  // Stationen, deren Erklärung sonst sofort vom ersten Auftrag überschrieben würde, oder die viel Neues erklären
  const INTRO_FENSTER = st => !['race', 'minigame', 'bedroht'].includes(st.typ) && !(st.typ === 'apples') && !st.blitz && !st.zeit && (['special', 'taktik', 'gabelfeld', 'linienfeld', 'remisquiz', 'dauerschach', 'alleschach', 'zugwahl', 'quadrat', 'partie', 'diplom', 'nachspielen', 'buchstaben', 'zuglesen', 'zugschreiben', 'aufbau', 'boss', 'preise', 'einkauf', 'markt', 'flight', 'zaehlen', 'mattturm'].includes(st.typ)
    || st.introFenster || st.typ === 'quiz' || (st.intro && st.intro.split(' ').length > 24)); // Stationen mit eigenem Fenster ausgenommen

  // Lehrkraft 21.12. (Fable D11, Variante 1): Lange Erklärungen (über 45 Wörter) stehen nicht mehr in einem Block, sondern
  // Wort für Wort gleich auf zwei bis vier kurzen Seiten mit „Weiter“, getrennt nur an Satzenden. „Los!“ auf der letzten Seite.
  // Johannes 29.12.: Die drei Rettungswege haben gemalte Zeichen (wie im Königshof), auch mitten im Text statt der Emojis
  const WEG_ZEICHEN = { '🏃': 0, '⚔️': 1, '🛡️': 2 };
  function mitZeichen(e) {
    if (!/🏃|⚔️|🛡️/.test(e.textContent)) return;
    e.replaceChildren(...e.textContent.split(/(🏃|⚔️|🛡️)/).map(t => { if (!(t in WEG_ZEICHEN)) return document.createTextNode(t.replace(/^ /, '\u00a0')); const i = document.createElement('i'); i.className = 'weg-zeichen'; i.setAttribute('aria-hidden', 'true'); i.style.backgroundPosition = `${WEG_ZEICHEN[t] * 50}% 0`; return i; }));
    // Zeichen am Anfang stehen in einer eigenen Zeile über dem Text, damit am Handy alle Textzeilen gleich weit links beginnen
    const kopf = document.createElement('span'); kopf.className = 'weg-kopf'; kopf.setAttribute('aria-hidden', 'true');
    while (e.firstChild && (e.firstChild.nodeType === 1 || !e.firstChild.data.trim())) { if (e.firstChild.nodeType === 1) kopf.append(e.firstChild); else e.firstChild.remove(); }
    if (kopf.firstChild) { if (e.firstChild) e.firstChild.data = e.firstChild.data.replace(/^[\s\u00a0]+/, ''); e.prepend(kopf); }
    e.classList.add('mit-zeichen');
  }
  function introTeile(text) {
    const w = t => t.trim().split(/\s+/).length;
    if (!text || w(text) <= 45) return [text];
    const geschuetzt = text.replace(/(^|[.:!?]\s)(\d)\.(?=\s)/g, '$1$2\u0000'); // Aufzählung „Regeln. 1. Besetze …“: kein Satzende
    const saetze = geschuetzt.match(/[^.!?]+[.!?]+[“”"']?(\s+|$)/g);
    if (!saetze || saetze.join('') !== geschuetzt) return [text];
    const teile = []; let cur = '';
    for (const z of saetze) { if (cur && w(cur) >= 14 && w(cur + z) > 30) { teile.push(cur.trim()); cur = ''; } cur += z; }
    if (cur.trim()) { if (teile.length && w(cur) < 8) teile[teile.length - 1] += ' ' + cur.trim(); else teile.push(cur.trim()); }
    return teile.map(t => t.replace(/\u0000/g, '.'));
  }
  function introSeiten(titel, teile, alive) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'overlay';
      o.innerHTML = `<div class="card"><h3>${titel}</h3>${teile.map((t, i) => `<p class="einfuehrung"${i ? ' hidden' : ''}>${t}</p>`).join('')}`
        + `<p class="intro-seite" aria-live="polite">${teile.map((_, i) => `<i${i ? '' : ' class="an"'}></i>`).join('')}</p>`
        + `<div class="row"><button class="btn primary" data-weiter>Weiter</button><button class="btn primary" data-k="0" hidden>Los!</button></div></div>`;
      document.body.appendChild(o);
      let i = 0; const P = o.querySelectorAll('.einfuehrung'), D = o.querySelectorAll('.intro-seite i'), W = o.querySelector('[data-weiter]'), L = o.querySelector('[data-k]');
      const fertig = k => { clearInterval(stop); o.remove(); res(k); };
      const stop = setInterval(() => { if (!alive()) fertig(-1); }, 300);
      W.addEventListener('click', () => {
        P[i].hidden = true; D[i].className = ''; i++; P[i].hidden = false; D[i].className = 'an';
        if (i === teile.length - 1) { W.hidden = true; L.hidden = false; L.focus(); }
      });
      L.addEventListener('click', () => fertig(0));
    });
  }

  // ---------- Hilfen für Sammelspiele ----------
  // Wachen (nach Suchins „Überliste die Wachen“): schwarze Figuren, die stehen bleiben. Sie blockieren wie Kisten,
  // und auf einem Feld, das eine Wache angreift, darf die Katze nicht stehen bleiben. Mäuse und Kisten verdecken die Sicht der Wachen.
  const NOG = new Map();
  function blockers(walls, guards) { if (!guards.size) return walls; const b = new Set(walls); guards.forEach((t, q) => b.add(q)); return b; }
  function guarded(walls, mice, guards) {
    const out = new Set(); if (!guards.size) return out;
    const bl = blockers(walls, guards);
    guards.forEach((t, q) => { for (const x of soloMoves(t, q, bl, mice)) out.add(x); });
    return out;
  }
  // Mögliche Zielfelder einer Figur: Kisten und Wachen blockieren, Mäuse blockieren und werden gefangen, bewachte Felder sind verboten
  function targets(type, from, w) {
    const g = w.guards || NOG, bad = guarded(w.walls, w.mice, g);
    return soloMoves(type, from, blockers(w.walls, g), w.mice).filter(t => !bad.has(t));
  }
  // Kürzester Weg, um alle Fische und Mäuse einzusammeln (Breitensuche; der Bauer wird auf Reihe 8 zur Dame)
  function plan(type, start, fish, mice, walls, guards = NOG) {
    const bl = blockers(walls, guards), badCache = new Map();
    const tg = [...fish, ...mice], all = (1 << tg.length) - 1;
    const key = (t, p, m) => (m * 64 + p) * 2 + t;
    const prev = new Map([[key(0, start, 0), null]]);
    let fr = [[0, start, 0]];
    for (let d = 0; d < 40 && fr.length; d++) {
      const nx = [];
      for (const [t, p, m] of fr) {
        if (m === all) { const path = []; let k = key(t, p, m); while (k != null) { path.unshift(Math.floor(k / 2) % 64); k = prev.get(k); } return { moves: d, path }; }
        const miceLeft = new Set(mice.filter((s, j) => !(m & (1 << (fish.length + j)))));
        if (!badCache.has(m)) badCache.set(m, guarded(walls, miceLeft, guards));
        const bad = badCache.get(m);
        for (const to of soloMoves(t ? 'q' : type, p, bl, miceLeft)) {
          if (bad.has(to)) continue;
          let nm = m; const j = tg.indexOf(to); if (j >= 0) nm |= 1 << j;
          const nt = t || (type === 'p' && (to >> 3) === 7 ? 1 : 0);
          const k = key(nt, to, nm);
          if (!prev.has(k)) { prev.set(k, key(t, p, m)); nx.push([nt, to, nm]); }
        }
      }
      fr = nx;
    }
    return null;
  }
  function genCollect(type, g) {
    return genCollectTry(type, g) || genCollectTry(type, { ...g, walls: 0, wachen: null, min: 1, max: 99 }) || genCollectTry(type, { fish: 1, min: 1, max: 99 });
  }
  function genCollectTry(type, g) {
    const col = s => ((s & 7) + (s >> 3)) % 2;
    for (let tries = 0; tries < 4000; tries++) {
      const used = new Set();
      const take = (ok = () => true) => { for (let k = 0; k < 300; k++) { const s = Math.floor(rnd() * 64); if (!used.has(s) && ok(s)) { used.add(s); return s; } } return -1; };
      const start = take(s => type !== 'p' || ((s >> 3) >= 1 && (s >> 3) <= 5));
      const same = s => !g.sameColor || col(s) === col(start);
      const walls = [], guards = [], fish = [], mice = [];
      // Lehrkraft 8.12.: Ein Wach-Läufer steht auf derselben Farbe wie die eigene Figur (sonst wirkt er nie)
      for (const t of (g.wachen || [])) guards.push([take(s => !(g.wacheGleicheFarbe && t === 'b') || col(s) === col(start)), t]);
      for (let k = 0; k < (g.fish || 0); k++) fish.push(take(same));
      for (let k = 0; k < (g.mice || 0); k++) mice.push(take(same));
      // Kisten nur auf Felder, die die Figur vom Start oder von einem Tier aus erreichen könnte (dort stehen sie im Weg)
      if (g.walls) {
        const leer = new Set(), kandidaten = shuffle([...new Set([start, ...fish, ...mice].flatMap(q => q < 0 ? [] : soloMoves(type, q, leer, leer)))].filter(q => !used.has(q)));
        for (let k = 0; k < g.walls; k++) { const q = kandidaten.pop(); if (q == null) { walls.push(-1); break; } used.add(q); walls.push(q); }
      }
      if ([...walls, ...guards.map(x => x[0]), ...fish, ...mice].includes(-1)) continue;
      const gm = new Map(guards);
      if (guarded(new Set(walls), new Set(mice), gm).has(start)) continue; // nicht schon am Start bedroht
      const p = plan(type, start, fish, mice, new Set(walls), gm);
      if (!p || p.moves < (g.min || 1) || p.moves > (g.max || 99)) continue;
      // Hindernisse müssen im Weg stehen (Lehrkraft 6.12.: „stehen nur abseits und stören gar nicht“): jede Kiste liegt auf
      // einer Zuglinie vom Start oder von einem Tier aus, und zusammen machen die Kisten den kürzesten Weg länger.
      // Beim Läufer schließt das Kisten auf der anderen Feldfarbe aus.
      if (walls.length) {
        const leer = new Set(), punkte = [start, ...fish, ...mice];
        if (!walls.every(q => punkte.some(s => soloMoves(type, s, leer, leer).includes(q)))) continue;
        const ohne = plan(type, start, fish, mice, new Set(), gm);
        if (ohne && ohne.moves >= p.moves) continue;
      }
      return { start, fish, mice, walls, guards, opt: p.moves };
    }
    return null;
  }
  function fixedRound(type, r) {
    // stopper: schwarze Figur, die nur im Weg steht (wie eine Kiste, ohne zu bewachen) – Kapitel 1 kennt noch kein Angreifen
    const R = { start: S(r.start), fish: (r.fish || []).map(S), mice: (r.mice || []).map(S), walls: (r.walls || []).concat((r.stopper || []).map(x => x[0])).map(S), guards: (r.wachen || []).map(([q, t]) => [S(q), t]), stopper: (r.stopper || []).map(([q, t]) => [S(q), t]) };
    const p = plan(type, R.start, R.fish, R.mice, new Set(R.walls), new Map(R.guards));
    R.opt = p ? p.moves : 99;
    return R;
  }
  // Ein Sammelbrett spielen. Gibt ein Objekt mit Steuerfunktionen zurück; onDone(Ergebnis) am Ende.
  // Felder, auf die schwarze Wachen aufpassen, rot einfärben (Rückmeldung 3.12.: anfangs sichtbar, dann schaltbar)
  let wachenFelder = false;
  function playBoard(ctx, type, R, help, onDone, opts = {}) {
    const b = ctx.board;
    const st = { type, pos: R.start, fish: new Set(R.fish), mice: new Set(R.mice), walls: new Set(R.walls), guards: new Map(R.guards || []), stopper: new Map(R.stopper || []) };
    let moves = 0, errors = 0, tipLevel = 0, showDots = help === 1, usedTip = false, finished = false;
    const w = () => ({ walls: st.walls, mice: st.mice, guards: st.guards });
    function draw() {
      const items = {};
      st.walls.forEach(s => { if (!st.stopper.has(s)) items[s] = 'wall'; });
      st.fish.forEach(s => items[s] = 'fish');
      const pieces = [{ id: 1, p: st.type.toUpperCase(), sq: st.pos }];
      st.stopper.forEach((t, q) => pieces.push({ id: 300 + q, p: t, sq: q }));
      st.guards.forEach((t, q) => pieces.push({ id: 200 + q, p: t, sq: q }));
      st.mice.forEach(s => { if (R.miceP) pieces.push({ id: 100 + s, p: R.miceP[s], sq: s }); else items[s] = 'mouse'; });
      const marks = {};
      if (wachenFelder && st.guards.size) guarded(st.walls, st.mice, st.guards).forEach(q => { if (q !== st.pos) marks[q] = 'wache'; });
      if (showDots) {
        for (const t of targets(st.type, st.pos, w())) marks[t] = st.mice.has(t) ? 'cap' : st.fish.has(t) ? 'dot ring' : 'dot'; // Lehrkraft 24.12.: um einen Fisch ein Ring, der Punkt verdeckte ihn
        // erreichbar, aber bewacht: roter Punkt
        if (st.guards.size) { const bad = guarded(st.walls, st.mice, st.guards); for (const t of soloMoves(st.type, st.pos, blockers(st.walls, st.guards), st.mice)) if (bad.has(t)) marks[t] = 'danger'; }
      }
      // Lehrkraft 9.12.: Die letzte Reihe leicht hervorheben – dahin will jeder Bauer
      if (opts.zielreihe && st.type === 'p') for (let q = 56; q < 64; q++) if (!marks[q]) marks[q] = 'zone';
      b.set({ pieces, items, marks, water: [] });
      b.select(st.pos);
    }
    opts.neuZeichnen && opts.neuZeichnen(draw);
    ctx.select(sq => sq === st.pos, null, () => finished ? -1 : st.pos);
    // Welche Wache greift das Feld an?
    function watcher(to) { const bl = blockers(st.walls, st.guards); for (const [q, t] of st.guards) if (soloMoves(t, q, bl, st.mice).includes(to)) return q; return -1; }
    const left = () => st.fish.size + st.mice.size;
    // Lehrkraft 20.12. (Test Kapitel 1): Nach einem falschen Springerzug leuchtet kurz das L zu einem erlaubten Feld auf,
    // das dem getippten am nächsten liegt: zwei Felder gerade, dann eins zur Seite.
    function zeigeL(from, to) {
      const ziele = targets('n', from, w()); if (!ziele.length) return false;
      const d = q => Math.abs((q & 7) - (to & 7)) + Math.abs((q >> 3) - (to >> 3));
      const z = ziele.reduce((a, q) => d(q) < d(a) ? q : a), dx = (z & 7) - (from & 7), dy = (z >> 3) - (from >> 3);
      const ecke = Math.abs(dy) === 2 ? from + 8 * dy : from + dx;
      b.arrow(from, ecke, 'good', 2400); b.arrow(ecke, z, 'good', 2400);
      return true;
    }
    // Lehrkraft 25.12.: zeigen statt erklären – grüne Pfeile in jede Richtung, in die die Figur ziehen kann
    function zeigeWege() {
      const weit = new Map();
      for (const q of targets(st.type, st.pos, w())) {
        const dx = (q & 7) - (st.pos & 7), dy = (q >> 3) - (st.pos >> 3), r = st.type === 'n' ? q : Math.sign(dx) + ',' + Math.sign(dy), n = Math.max(Math.abs(dx), Math.abs(dy));
        if (!weit.has(r) || weit.get(r)[1] < n) weit.set(r, [q, n]);
      }
      b.clearArrows(); weit.forEach(([q]) => b.arrow(st.pos, q, 'good', 1800));
    }
    function bad(from, to) {
      errors++;
      if (st.type === 'n' && zeigeL(from, to)) {
        ctx.shake(); ctx.say('Schau, so springt der Springer!', 'bad');
        if (help === 2) { showDots = true; draw(); }
        if (errors >= 2) ctx.pulse('tip');
        b.select(st.pos);
        return;
      }
      const rule = `So zieht ${DER[st.type]} nicht.`, schau = st.type === 'n' ? 'Schau, so springt der Springer!' : `Schau, so zieht ${DER[st.type]}!`;
      if (help === 1) { ctx.shake(); ctx.say(schau, 'bad'); zeigeWege(); }
      else if (help === 2) { showDots = true; ctx.shake(); ctx.say(schau, 'bad'); draw(); zeigeWege(); }
      else { b.arrow(from, to, 'bad', 2000); ctx.say(rule, 'bad'); }
      if (errors >= 2) ctx.pulse('tip');
      b.select(st.pos);
    }
    // Das erste Hindernis auf dem Weg nach `to`, wenn die Figur ohne Hindernisse dorthin ziehen könnte; sonst -1
    function imWeg(from, to) {
      if (!st.walls.size || !(st.type === 'p' && to === from + 8 && st.walls.has(to)) && !soloMoves(st.type, from, new Set(), st.mice).includes(to)) return -1;
      if (st.type === 'n' || st.type === 'k') return st.walls.has(to) ? to : -1;
      const df = Math.sign((to & 7) - (from & 7)), dr = Math.sign((to >> 3) - (from >> 3));
      for (let q = from + dr * 8 + df; ; q += dr * 8 + df) { if (st.walls.has(q)) return q; if (q === to) return -1; }
    }
    function kisteImWeg(from, to, q) {
      errors++; ctx.shake(); b.flash(q, 'bad');
      const figur = st.stopper.has(q), wer = DER[st.type], Wer = wer[0].toUpperCase() + wer.slice(1);
      ctx.say(figur ? `Halt! ${Wer} kommt hier nicht vorbei.`
        : st.type === 'n' ? 'Hoppla! Darüber springen ja, darauf landen nein.'
        : 'Halt, eine Kiste! Such einen Weg drumherum.', 'bad');
      if (help === 2 && !showDots) { showDots = true; draw(); b.flash(q, 'bad'); }
      if (errors >= 2) ctx.pulse('tip');
      b.select(st.pos);
    }
    b.on('select', sq => { if (sq < 0 && !finished) b.select(st.pos); });
    b.on('tap', sq => onMove(st.pos, sq));
    b.on('move', onMove);
    function onMove(from, to) {
      if (finished || from !== st.pos || to === st.pos) return;
      if (!targets(st.type, st.pos, w()).includes(to)) {
        ctx.klang?.(3);
        // Auf eine Wache ziehen: Schlagen ist hier noch nicht dran (Lehrkraft 6.12.: „So zieht der König nicht“ stimmt nicht)
        if (st.guards.has(to)) {
          const geradeaus = st.type === 'p' && to === st.pos + 8;
          if (geradeaus || soloMoves(st.type, st.pos, blockers(st.walls, new Map()), st.mice).includes(to)) {
            errors++; ctx.shake(); b.select(st.pos);
            ctx.say(geradeaus ? 'Halt! Da steht jemand vor dem Bauern.' : 'Die Wachen darfst du hier nicht schlagen. Das lernst du später.', 'bad');
            return;
          }
        }
        const g = st.guards.size && soloMoves(st.type, st.pos, blockers(st.walls, st.guards), st.mice).includes(to) ? watcher(to) : -1;
        if (g >= 0) { errors++; ctx.shake(); b.arrow(g, to, 'bad', 2000); ctx.say(st.guards.get(g) === 'k' && st.type === 'k' ? 'Halt! Die Könige treffen sich nie. Direkt neben dem schwarzen König darf dein König nicht stehen.' : 'Vorsicht! Der rote Pfeil zeigt: Eine Wache passt auf dieses Feld auf. Dort würde sie dich schlagen.', 'bad'); b.flash(to, 'bad'); b.select(st.pos); if (errors >= 2) ctx.pulse('tip'); return; }
        // Lehrkraft 24.12.: Eine Kiste (oder Figur) im Weg ist kein falscher Zug der Figur, also sagt Mira auch etwas anderes
        const im = imWeg(from, to); if (im >= 0) return kisteImWeg(from, to, im);
        return bad(from, to);
      }
      b.clearArrows(); tipLevel = 0; ctx.pulse('tip', false);
      st.pos = to; moves++;
      let msg = '';
      if (st.fish.delete(to)) { msg = 'Fisch!'; if (opts.onFisch) opts.onFisch(R.fish.length - st.fish.size); }
      if (st.mice.delete(to)) msg = opts.capMsg || 'Maus gefangen!';
      if (!msg) ctx.klang?.(1);
      else if (!left() && opts.zwischenrunde) ctx.klang?.(4);
      else if (left() && msg !== 'Fisch!') ctx.klang?.(2);
      else if (left() && (!ctx.buehne || !window.DORF?.korbAktiv?.())) ctx.klang?.(8);
      if (st.type === 'p' && (to >> 3) === 7) {
        // Lehrkraft 9.12.: Die Auswahl erscheint trotzdem, dazu der Tipp „Nimm die Dame, sie ist die stärkste Figur“
        if (opts.umwandlungWahl) {
          draw(); finished = true;
          ctx.say('Angekommen! Was soll er werden? Die Dame ist am stärksten.');
          const NAMEN = { q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer' };
          ctx.tray(Object.keys(NAMEN).map(t => `<button class="btn" data-u="${t}" style="width:auto;height:auto">${NAMEN[t]}</button>`).join(''))
            .querySelectorAll('[data-u]').forEach(x => x.addEventListener('click', () => {
              ctx.tray(null); st.type = x.dataset.u; finished = false;
              const nachricht = st.type === 'q' ? 'Gute Wahl: eine Dame!' : `Ein ${NAMEN[st.type]}. Geht auch, aber die Dame kann mehr.`;
              weiterNachZug(nachricht);
            }));
          return;
        }
        st.type = 'q'; msg = 'Dein Bauer ist jetzt eine Dame!';
      }
      weiterNachZug(msg);
    }
    // Durchspiel 28.12.: Fische ohne Hindernisse, aber mit Umweg gesammelt. Mira stellt alles noch einmal auf und zeigt den besten Weg.
    async function zeigBestenWeg(stars) {
      const lese = (text, ms) => Math.max(ms, window.STIMME ? window.STIMME.dauer(text) + 200 : 0), sag = async (text, ms, art) => { ctx.say(text, art); return ctx.wait(lese(text, ms)); };
      if (!await sag('Gut gemacht! Probiere beim nächsten Mal, den besten Weg zu nehmen. Schau hier!', 3400, 'good')) return;
      const p = plan(type, R.start, R.fish, R.mice, new Set(R.walls), new Map(R.guards || []));
      if (p) {
        Object.assign(st, { type, pos: R.start, fish: new Set(R.fish), mice: new Set(R.mice) }); showDots = false; b.neueAufgabe(); draw();
        if (!await ctx.wait(900)) return;
        for (const to of p.path.slice(1)) {
          b.clearArrows(); b.arrow(st.pos, to, 'good', 0); if (!await ctx.wait(750)) return;
          st.pos = to; st.fish.delete(to); st.mice.delete(to); b.clearArrows(); draw(); if (!await ctx.wait(850)) return;
        }
      }
      if (!await sag('Denk dran: der beste Weg!', 1900, 'good')) return;
      onDone({ stars, moves, errors });
    }
    function weiterNachZug(msg) {
      if (opts.onMove) opts.onMove(moves);
      draw();
      if (!left()) {
        finished = true;
        if (opts.onClear) opts.onClear();
        const stars = moves <= R.opt ? 3 : moves <= R.opt + 2 ? 2 : 1;
        // Johannes 14.12.: eigene Zugzahl nennen. Seit 25.12. steht die Zahl oben, der gesprochene Satz bleibt immer gleich
        // Im Zeitspiel zählen nur die Fische, nicht die Schritte (Lehrkraft 26.12.)
        if (opts.fast) { ctx.later(() => onDone({ moves, errors }), 250); return; }
        ctx.counter(moves <= R.opt ? `${moves} ${moves === 1 ? 'Zug' : 'Züge'} ✓` : `${moves} statt ${R.opt} ${R.opt === 1 ? 'Zug' : 'Züge'}`);
        if (opts.besterWeg && moves > R.opt) { zeigBestenWeg(usedTip ? Math.min(stars, 2) : stars); return; }
        ctx.say(moves <= R.opt ? 'Perfekt! Kürzer geht es nicht.' : 'Geschafft! Es geht sogar noch kürzer.', 'good');
        ctx.later(() => onDone({ stars: usedTip ? Math.min(stars, 2) : stars, moves, errors }), 900 + (window.DORF ? window.DORF.zauber() : 0));
        return;
      }
      if (!targets(st.type, st.pos, w()).length || !plan(st.type, st.pos, [...st.fish], [...st.mice], st.walls, st.guards)) {
        ctx.say(st.type === 'p' ? 'Oh, so kommt er nicht mehr hin. Noch einmal von vorn!' : 'Sackgasse! Wir fangen neu an.', 'bad');
        finished = true;
        ctx.later(() => { Object.assign(st, { type, pos: R.start, fish: new Set(R.fish), mice: new Set(R.mice) }); moves = 0; finished = false; draw(); ctx.say(opts.text || ''); }, 1600);
        return;
      }
      ctx.say(msg ? msg + ` Noch ${left()}.` : (opts.text || ''), msg ? 'good' : '');
    }
    draw();
    return {
      fertig: () => finished,
      tip() {
        if (finished) return;
        usedTip = true; tipLevel++;
        if (tipLevel === 1 && !showDots) { showDots = true; draw(); ctx.say(`Schau, hierhin kann ${DER[st.type]}.`); return; }
        const p = plan(st.type, st.pos, [...st.fish], [...st.mice], st.walls, st.guards);
        if (p && p.path.length > 1) { b.clearArrows(); b.arrow(p.path[0], p.path[1], 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.'); }
      },
      reset() { if (finished) return; ctx.bump(); Object.assign(st, { type, pos: R.start, fish: new Set(R.fish), mice: new Set(R.mice) }); moves = 0; draw(); ctx.say(opts.text || ''); },
      resume() { ctx.select(sq => sq === st.pos, null, () => finished ? -1 : st.pos); b.on('select', sq => { if (sq < 0 && !finished) b.select(st.pos); }); b.on('tap', sq => onMove(st.pos, sq)); b.on('move', onMove); draw(); ctx.say(opts.text || ''); }
    };
  }

  // Vorführung (Lehrkraft 20.12., Test Kapitel 1): erzählt und langsam (mindestens 12 Sekunden). Erst Name, Aufgabe und Regel,
  // dann die Richtungen nacheinander gezeigt und benannt; Turm, Läufer und Dame bleiben vor einer Kiste stehen, der Springer
  // springt darüber. Wer die Vorführung einer Figur schon einmal ganz gesehen hat, darf sie überspringen.
  // Wird die Vorführung abgebrochen (z. B. „Neu“), geht es trotzdem mit after() weiter, solange die Station offen ist;
  // sonst blieben Brett und Figur ohne Bedienung (Fable K2).
  const VORF = {
    r: { start: 'd4', satz: 'Das ist der Turm. Schau, was er macht!',
      zuege: [['d7', 'Vor …'], ['d2', '… zurück …'], ['g2', '… und zur Seite. Immer gerade!']],
      kiste: { wall: 'g5', bis: 'g4', gegen: 'g7', text: 'Stopp! Eine Kiste.' } },
    b: { start: 'd4', satz: 'Das ist der Läufer. Schau, was er macht!',
      zuege: [['g7', 'Schräg nach oben …'], ['e5', '… schräg zurück …'], ['b8', '… und immer auf derselben Farbe!']],
      kiste: { wall: 'd6', bis: 'c7', gegen: 'e5', text: 'Halt! Hier kommt er nicht durch.' } },
    q: { start: 'd4', satz: 'Das ist die Dame. Schau, was sie alles kann!',
      zuege: [['d7', 'Gerade wie der Turm …'], ['g4', '… schräg wie der Läufer …'], ['b4', '… sie kann beides!']],
      kiste: { wall: 'e4', bis: 'd4', gegen: 'g4', text: 'Nur eine Kiste hält sie auf.' } },
    k: { start: 'e4', satz: 'Das ist der König, die wichtigste Figur. Schau!',
      zuege: [['e5', 'Ein Schritt vor …'], ['f6', '… ein Schritt schräg …'], ['g6', '… ein Schritt zur Seite …'], ['g5', '… immer nur einer!']] },
    n: { start: 'd4', satz: 'Das ist der Springer. Schau, wie er springt!',
      zuege: [['e6', 'Zwei nach vorn, eins zur Seite …', 'd6'], ['g5', '… zwei zur Seite, eins nach unten …', 'g6']],
      sprung: { start: 'g5', walls: ['f4', 'f5', 'f6', 'g4', 'g6', 'h4', 'h5', 'h6'], ziel: 'e4', ueber: 'e5', text: 'Hopp! Er springt über alles drüber.' } },
    p: { start: 'e2', satz: 'Das ist der Bauer. Er läuft nur nach vorn, nie zurück!',
      zuege: [['e4', 'Am Anfang darf er zwei Felder …'], ['e5', '… danach nur noch eins.']],
      stopp: { wall: 'e6', text: 'Steht etwas vor ihm, muss er warten.' } }
  };
  // Vorführung einer Station: die Gangart der Figur (demo: true) oder eine eigene aus VORFUEHRUNG (demo: 'zweiBauern')
  async function zeigDemo(ctx, st, after) {
    if (st.demo === true) return demoPiece(ctx, st.figur, after);
    if (ctx._demo) return;
    ctx._demo = true;
    let da = false;
    try { await VORFUEHRUNG[st.demo](ctx, () => { da = true; }); } finally { ctx._demo = false; }
    if (da) markSeen(demoKey(st));
    if (ctx.alive()) after();
  }
  async function demoPiece(ctx, type, after) {
    if (ctx._demo) return;
    ctx._demo = true;
    let fertig = false;
    try { fertig = await demoRun(ctx, type, after); } finally { ctx._demo = false; }
    if (!fertig && ctx.alive()) { ctx.tray(null); after(); }
  }
  async function demoRun(ctx, type, after) {
    const b = ctx.board, V = VORF[type];
    b.on('move', () => {}); b.on('tap', () => {}); b.on('select', () => {});
    ctx.select(() => false);
    let weiter = null;
    const gesehen = seen('demo-' + type);
    if (gesehen) ctx.tray('<button class="btn" data-demo-weg="1" style="width:auto;height:auto">Überspringen</button>').querySelector('[data-demo-weg]').addEventListener('click', () => weiter && weiter());
    const halt = new Promise(res => { weiter = res; }).then(() => 'weg');
    // in kleinen Schritten warten: „Neu“ oder „Überspringen“ beenden die Vorführung sofort, nicht erst nach dem Schritt (Fable K2)
    const warte = async ms => { for (let t = 0; t < ms; t += 100) { const r = await Promise.race([ctx.wait(Math.min(100, ms - t)), halt]); if (r !== true) return r; } return true; };
    const ende = () => { ctx.tray(null); markSeen('demo-' + type); after(); return true; };
    let pos = S(V.start), walls = new Set();
    const zeige = (punkte = true) => {
      const marks = {}, items = {};
      if (punkte) for (const t of targets(type, pos, { walls, mice: new Set(), guards: NOG })) marks[t] = 'dot';
      walls.forEach(q => { items[q] = 'wall'; });
      b.set({ pieces: [{ id: 1, p: type.toUpperCase(), sq: pos }], items, marks }); b.select(-1);
    };
    const schritt = async (ziel, text, ueber) => {
      ctx.say(text); const z = S(ziel), vor = ueber ? 1100 : 650, zug = b.zugdauer ? b.zugdauer(name(pos), ziel) : 300;
      if (ueber) { b.arrow(pos, S(ueber), 'good', 1200); b.arrow(S(ueber), z, 'good', 1200); } else b.arrow(pos, z, 'good', vor);
      let r = await warte(vor); if (r !== true) return r; // Satz und Pfeil beginnen zusammen; weiter geht es, wenn beides fertig ist
      pos = z; zeige();
      return warte(Math.max(zug + 350, rede(text) - vor + 150));
    };
    const rede = t => (window.STIMME ? window.STIMME.dauer(t) : 60 * t.length), name = q => 'abcdefgh'[q & 7] + ((q >> 3) + 1);
    ctx.say(V.satz); zeige();
    let r = await warte(rede(V.satz) + 350); if (r === 'weg') return ende(); if (!r) return;
    for (const [ziel, text, ueber] of V.zuege) { r = await schritt(ziel, text, ueber); if (r === 'weg') return ende(); if (!r) return; }
    if (V.kiste) {
      walls = new Set([S(V.kiste.wall)]); zeige();
      ctx.say(V.kiste.text);
      b.arrow(pos, S(V.kiste.gegen), 'bad', 2600); b.flash(S(V.kiste.wall), 'bad');
      r = await warte(1400); if (r === 'weg') return ende(); if (!r) return;
      b.arrow(pos, S(V.kiste.bis), 'good', 1400);
      r = await warte(Math.max(1500, rede(V.kiste.text) - 1100)); if (r === 'weg') return ende(); if (!r) return;
    }
    if (V.sprung) {
      pos = S(V.sprung.start); walls = new Set(V.sprung.walls.map(S)); zeige();
      ctx.say(V.sprung.text);
      r = await warte(2200); if (r === 'weg') return ende(); if (!r) return;
      r = await schritt(V.sprung.ziel, V.sprung.text, V.sprung.ueber); if (r === 'weg') return ende(); if (!r) return;
    }
    if (V.stopp) {
      walls = new Set([S(V.stopp.wall)]); zeige();
      ctx.say(V.stopp.text);
      b.arrow(pos, S(V.stopp.wall), 'bad', 2600);
      r = await warte(rede(V.stopp.text) + 700); if (r === 'weg') return ende(); if (!r) return;
    }
    if (!ctx.nurDemo) ctx.say('Jetzt du!', 'good'); markSeen('demo-' + type);
    r = await warte(900); if (r === false) return;
    return ende();
  }

  // Vorführungen vor einzelnen Runden einer Sammelstation
  const VORFUEHRUNG = {
    // Kapitel 4: Angreifen heißt nicht draufziehen (bis 27.12. am Anfang von „Ziel angreifen“, dort wurde der Knopf „Jetzt du!“ am Handy übersehen)
    async angreifen(ctx, gesehen = () => {}) {
      const b = ctx.board, Z = S('e5'), zeige = q => b.set({ pieces: [{ id: 1, p: 'R', sq: S(q) }], items: { [Z]: 'target' }, marks: {} });
      b.on('move', () => {}); b.on('tap', () => {}); b.on('select', () => {}); ctx.select(() => false); b.select(-1); zeige('a1');
      ctx.say('Schau zu! Angreifen heißt nicht draufziehen. Mira nimmt die Zielscheibe aus der Ferne ins Visier.');
      if (!await ctx.wait(3000)) return;
      zeige('a5'); if (!await ctx.wait(900)) return;
      b.arrow(S('a5'), Z, 'bad', 5200); b.flash(Z, 'bad', 900); ruf('Angriff!');
      ctx.say('Siehst du? Der Turm kann die Zielscheibe jetzt treffen, sogar von ganz weit weg. Er greift sie an.', 'good');
      if (!await ctx.wait(5000)) return;
      gesehen();
    },
    async zweiBauern(ctx, gesehen = () => {}) {
      const b = ctx.board;
      b.on('move', () => {}); b.on('tap', () => {}); b.on('select', () => {}); ctx.select(() => false); b.select(-1);
      const zeige = pcs => b.set({ pieces: pcs.map(([p, q], j) => ({ id: 700 + j, p, sq: S(q) })), items: {}, marks: {} });
      zeige([['P', 'e2'], ['P', 'e3']]);
      ctx.say('Schau! Der vordere Bauer versperrt den Weg.');
      b.arrow(S('e2'), S('e3'), 'bad', 2600); if (!await ctx.wait(3600)) return;
      b.arrow(S('e3'), S('e4'), 'good', 900); if (!await ctx.wait(900)) return;
      zeige([['P', 'e2'], ['P', 'e4']]);
      ctx.say('Er zieht weiter. Jetzt ist der Weg frei!');
      if (!await ctx.wait(1600)) return;
      b.arrow(S('e2'), S('e3'), 'good', 900); if (!await ctx.wait(900)) return;
      zeige([['P', 'e3'], ['P', 'e4'], ['n', 'e5']]);
      ctx.say('Und hier steht eine schwarze Figur davor. Stopp!');
      b.arrow(S('e4'), S('e5'), 'bad', 2600); if (!await ctx.wait(3400)) return;
      gesehen(); if (!ctx.nurDemo) { ctx.say('Jetzt du!', 'good'); await ctx.wait(700); }
    },
    // Kapitel 2, Figuren schlagen (Lehrkraft 8.12.: „Hier will ich, dass der Turm tatsächlich den Springer schlägt.
    // Also eine vollwertige Demonstration.“) – dieselbe Stellung wie Runde 1
    async turmSchlaegt(ctx) {
      const b = ctx.board;
      b.on('move', () => {}); b.on('tap', () => {}); b.on('select', () => {}); ctx.select(() => false); b.select(-1);
      const zeige = (pcs, marks = {}) => b.set({ pieces: pcs.map(([p, q], j) => ({ id: 710 + j, p, sq: S(q) })), items: {}, marks });
      zeige([['R', 'a1'], ['n', 'a6'], ['b', 'e6']]);
      ctx.say('Schau zu! Der Turm schlägt so, wie er zieht: Er zieht einfach auf das Feld der schwarzen Figur.');
      if (!await ctx.wait(3400)) return;
      b.arrow(S('a1'), S('a6'), 'good', 1500); if (!await ctx.wait(1400)) return;
      zeige([['R', 'a6'], ['b', 'e6']], { [S('a6')]: 'good' });
      ctx.say('Zack! Der Springer ist geschlagen und muss vom Brett.', 'good');
      if (!await ctx.wait(2800)) return;
      b.arrow(S('a6'), S('e6'), 'good', 1500); if (!await ctx.wait(1400)) return;
      zeige([['R', 'e6']], { [S('e6')]: 'good' });
      ctx.say('Und jetzt der Läufer. Beide geschlagen!', 'good');
      if (!await ctx.wait(2600)) return;
      ctx.say('Jetzt du!', 'good'); await ctx.wait(700);
    }
  };

  // ---------- Stationsarten ----------
  const TYPES = {};

  // Felder finden
  // Felder finden (Kapitel 1). Seit 6.12.2026 (Lehrkraft und Johannes):
  // · zweiSchritte: n – die ersten n Aufgaben wie eine Adresse: erst die Straße antippen (die Linie leuchtet), dann die Hausnummer
  // · bei einem Fehler leuchten Straße und Reihe des gesuchten Feldes als Spur, das Feld selbst nicht
  // · fische: Brezel ruft die Adresse eines verstreuten Fisches; rekord: Zeit nur als Rekord, Sterne für richtige Treffer
  // · zeit (ohne rekord): Zeitspiel wie bisher; randBis: die ersten Runden mit Rand, danach ohne
  TYPES.quiz = (ctx, st) => {
    const b = ctx.board;
    const all = shuffle([...Array(64).keys()]).slice(0, st.runden);
    let k = 0, errors = 0, t0 = 0, tick = null, strasse = false, fertig = false;
    const fehlerIn = new Set();
    const mitRand = () => st.randBis != null ? k < st.randBis : st.coords;
    const zweiSchritte = () => k < (st.zweiSchritte || 0);
    const linie = q => [...Array(8).keys()].map(r => r * 8 + (q & 7)), reihe = q => [...Array(8).keys()].map(f => (q & ~7) + f);
    const markiere = (felder, art) => { const m = {}; felder.forEach(x => m[x] = art); return m; };
    b.set({ pieces: [], items: {}, marks: {}, coords: mitRand() });
    ctx.select(() => false);
    const zeichen = st.fische ? '🐟 ' : st.post ? '✉ ' : '';
    ctx.counter(`${zeichen}0/${st.runden}`);
    const adresse = q => `Straße ${sqName(q)[0]}, Hausnummer ${sqName(q)[1]}`;
    const ask = () => {
      strasse = false;
      const q = all[k], name = sqName(q);
      if (zweiSchritte()) ctx.say(`${k === 0 ? 'Erst die Straße, dann das Haus. ' : ''}Gesucht: ${name}. Tippe zuerst irgendwo in die Straße ${name[0]}.`);
      else if (st.fische) ctx.say(`Brezel ruft: „Da liegt noch ein Fisch! ${adresse(q)}.“ Tippe auf ${name}.`);
      else if (st.randBis != null && k === st.randBis) ctx.say('Jetzt ohne Straßenschilder am Rand! ' + (st.post ? `Brief für ${name}.` : `Tippe auf ${name}.`));
      else ctx.say(st.post ? `Brief für ${name}: ${adresse(q)}.` : `Tippe auf ${name}.`);
      b.set({ coords: mitRand(), marks: {}, items: {} });
    };
    // Vorführung (Lehrkraft 7.12.: „zuerst soll auch hier demonstriert werden“): ein Feld wird vorgemacht
    async function vorfuehrung() {
      const q = S('c4'); ctx.select(() => false);
      ctx.say('Finden wir zusammen ein Feld? Erst die Straße, dann die Hausnummer.'); if (!await ctx.wait(6500)) return false;
      ctx.say('Schau zu! Gesucht ist c4. Zuerst die Straße c …'); b.set({ marks: markiere(linie(q), 'zone') }); if (!await ctx.wait(2600)) return false;
      ctx.say('… dann in der Straße c die Hausnummer 4.'); b.set({ marks: { ...markiere(linie(q), 'zone'), [q]: 'good' }, labels: { [q]: 'c4' } }); if (!await ctx.wait(2800)) return false;
      b.set({ marks: {}, labels: {} }); ctx.say('Jetzt du!', 'good'); return ctx.wait(900);
    }
    async function begin() {
      if (st.vorfuehrung && !await vorfuehrung()) return;
      if (st.zeit || st.rekord) {
        await ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p>${st.rekord && (progress.rekorde || {})[st.id] ? `<p>Dein Rekord: <b>${progress.rekorde[st.id]} Sekunden</b></p>` : ''}`, ['Los!']);
        if (!ctx.alive()) return;
        t0 = Date.now(); tick = setInterval(() => { if (!ctx.alive()) return clearInterval(tick); ctx.timer(((Date.now() - t0) / 1000).toFixed(0) + ' s'); }, 250);
      }
      ask();
    }
    function treffer(sq) {
      // Lehrkraft 7.12.: Das gefundene Haus leuchtet grün und zeigt seinen Namen (ohne Zeitspiel etwas länger)
      const ruhig = !st.zeit && !st.rekord;
      if (ruhig) {
        b.set({ marks: { ...(strasse ? markiere(linie(sq), 'zone') : {}), [sq]: 'good' }, labels: { [sq]: sqName(sq) } });
        ctx.say(`Richtig, ${sqName(sq)}!`, 'good');
        if (k + 1 < all.length) { k++; ctx.counter(`${zeichen}${k}/${st.runden}`); pause = true; ctx.later(() => { pause = false; b.set({ labels: {} }); ask(); }, 1000); return; }
      } else b.flash(sq, 'good', st.fische || st.post ? 700 : 400);
      if (st.fische) { b.set({ items: { [sq]: 'fish' } }); ctx.later(() => { if (!fertig) b.set({ items: {} }); }, 650); }
      k++; ctx.counter(`${zeichen}${k}/${st.runden}`);
      if (k < all.length) { if (st.fische) ctx.say('Fisch gefunden!', 'good'); ctx.later(ask, st.fische ? 650 : 0); return; }
      fertig = true; clearInterval(tick);
      const secs = t0 ? (Date.now() - t0) / 1000 : 0;
      if (st.zeit && !st.rekord) { const score = secs + 3 * errors; ctx.finish(score <= 30 ? 3 : score <= 50 ? 2 : 1, `${Math.round(secs)} Sekunden, ${errors} Fehler.`); return; }
      if (st.rekord) {
        const s2 = Math.round(secs); progress.rekorde = progress.rekorde || {};
        const alt = progress.rekorde[st.id], neu = !alt || s2 < alt; if (neu) { progress.rekorde[st.id] = s2; store.save(progress); }
        const [stars, text] = quizResult(fehlerIn.size, st.runden, true);
        ctx.finish(stars, `${text} ${s2} Sekunden${neu ? (alt ? ' – neuer Rekord!' : '.') : `, dein Rekord: ${alt} Sekunden.`}`);
        return;
      }
      ctx.finish(...quizResult(fehlerIn.size, st.runden, true));
    }
    let pause = false;
    b.on('tap', sq => {
      if (fertig || pause || k >= all.length) return;
      const ziel = all[k];
      if (zweiSchritte() && !strasse) {
        if ((sq & 7) === (ziel & 7)) { strasse = true; b.set({ marks: markiere(linie(ziel), 'zone') }); ctx.say(`Richtig, das ist die Straße ${sqName(ziel)[0]}! Jetzt die Hausnummer ${sqName(ziel)[1]}.`, 'good'); }
        else { errors++; fehlerIn.add(k); b.flash(sq, 'bad', 700); ctx.say(`Das ist die Straße ${sqName(sq)[0]}. Gesucht ist die Straße ${sqName(ziel)[0]}.`, 'bad'); }
        return;
      }
      if (sq === ziel) { treffer(sq); return; }
      errors++; fehlerIn.add(k);
      b.flash(sq, 'bad', 900);
      b.set({ labels: { [sq]: sqName(sq) } });
      ctx.later(() => b.set({ labels: {} }), 900);
      if (strasse) { ctx.say(`Das ist Hausnummer ${sqName(sq)[1]}. Gesucht ist Hausnummer ${sqName(ziel)[1]} in der leuchtenden Straße.`, 'bad'); return; }
      ctx.say(`Das ist ${sqName(sq)}. Gesucht ist ${sqName(ziel)}.`, 'bad');
      // Spur: Straße und Reihe des gesuchten Feldes leuchten kurz, das Feld findet das Kind selbst
      ctx.later(() => { if (!fertig && k < all.length && all[k] === ziel) { b.set({ marks: markiere([...linie(ziel), ...reihe(ziel)], 'zone') }); ctx.later(() => { if (!fertig && all[k] === ziel) b.set({ marks: {} }); }, 1600); } }, 900);
    });
    ctx.buttons({ restart: ctx.restartStation });
    if (!st.zeit && !st.rekord && !st.vorfuehrung) ctx.say(st.intro + ' Los geht es!');
    ctx.later(begin, st.zeit || st.rekord ? 0 : 500); // die Erklärung stand schon im Einführungsfenster
  };

  // Lernen: Fische sammeln, mehrere Runden
  TYPES.collect = (ctx, st) => {
    let type = st.figur;
    const rounds = st.runden.map(r => r.gen ? { gen: r.gen, help: r.help, figur: r.figur, vorfuehrung: r.vorfuehrung } : { ...fixedRound(r.figur || st.figur, r), help: r.help, figur: r.figur, schwarz: r.schwarz, vorfuehrung: r.vorfuehrung });
    let k = 0, results = [], game = null, fehler = 0;
    function blackLetters(R, given) {
      if (!st.schwarzeFiguren) return R;
      R.miceP = {};
      R.mice.forEach((q, j) => { const g = given && given[j]; R.miceP[q] = g || (((q >> 3) === 0 || (q >> 3) === 7) ? pick('nbr') : pick('pnbrq')); });
      return R;
    }
    function round() {
      const r = rounds[k];
      // kurze Vorführung vor einer Runde (Lehrkraft 6.12.: zwei weiße Bauern zeigen, dass der Bauer stecken bleibt)
      if (r.vorfuehrung && VORFUEHRUNG[r.vorfuehrung] && !r.gezeigt) { r.gezeigt = true; VORFUEHRUNG[r.vorfuehrung](ctx).then(() => { if (ctx.alive()) round(); }); return; }
      type = r.figur || st.figur;
      const R = blackLetters(r.gen ? genCollect(type, r.gen) : { ...r }, r.schwarz);
      ctx.counter(`Runde ${k + 1}/${rounds.length}`);
      const neuWache = !st.keinWachenHinweis && R.guards && R.guards.length && !rounds.slice(0, k).some(x => (x.gen && x.gen.wachen) || (x.guards && x.guards.length));
      if (neuWache) wachenFelder = true; // beim ersten Mal sieht man die bewachten Felder
      ctx.say(neuWache ? 'Neu: schwarze Wachen! Die rot gefärbten Felder bewacht eine Wache: Dort darfst du nicht stehen bleiben. Und durch eine Wache kommst du nicht durch. Mit „Wachen-Felder“ kannst du die Farbe ein- und ausschalten.'
        : k === 0 ? st.intro : r.help >= 2 ? 'Jetzt ohne Punkte!' : (st.auftrag || 'Sammle alle Fische.'));
      game = playBoard(ctx, type, R, r.help, res => {
        results.push(res.stars); fehler += res.errors || 0; k++;
        if (k < rounds.length) round();
        else {
          // Lehrkraft 20.12. (Test Kapitel 1): drei Sterne nur ohne unerlaubten Zug; sonst hätte man mit Raten die Übungen übersprungen
          const avg = results.reduce((a, c) => a + c, 0) / results.length, sterne = Math.max(1, Math.round(avg));
          ctx.finish(fehler ? Math.min(sterne, 2) : sterne, (rounds.length === 1 ? 'Geschafft!' : `${rounds.length} Runden geschafft.`) + (fehler && sterne === 3 ? ' Drei Sterne gibt es, wenn du ohne unerlaubten Zug durchkommst.' : ''));
        }
      }, { zwischenrunde: k + 1 < rounds.length, text: st.auftrag || 'Sammle alle Fische.', capMsg: st.schwarzeFiguren ? 'Geschlagen!' : null, neuZeichnen: f => { zeichnen = f; }, umwandlungWahl: !!st.umwandlungWahl, zielreihe: !!st.zielreihe, besterWeg: !!st.demo && !(R.walls && R.walls.length) });
      knoepfe(R.guards && R.guards.length);
    }
    let zeichnen = null;
    const knoepfe = mitWachen => ctx.buttons({ tip: () => game && game.tip(), restart: () => game && game.reset(), demo: st.demo ? () => game && !game.fertig() && zeigDemo(ctx, st, () => game.resume()) : null,
      wachen: mitWachen ? () => { wachenFelder = !wachenFelder; zeichnen && zeichnen(); ctx.say(wachenFelder ? 'Die roten Felder bewachen die schwarzen Figuren.' : 'Wachen-Felder ausgeblendet. Pass selbst auf!'); } : null });
    knoepfe(false);
    round(); // die Vorführung (st.demo) ist seit 24.12. ein eigener Stein davor
  };

  // Mehrere Bauern (Rückmeldung 29.12.: Man holte beide Fische, ohne dass der Springer je störte): Ein Bauer steckt fest, ein anderer kommt los.
  // runden: { bauern: [Felder], fish: [Felder], stopper: [[Feld, Figur]] }; das Kind findet selbst heraus, welcher Bauer ziehen kann.
  TYPES.bauernwahl = (ctx, st) => {
    const b = ctx.board, N = st.runden.length; let k = 0, bauern, fische, stopper, sel = -1, zuege = 0, fehler = 0, hilfe = 0, stufe = 0, fertig = false, punkte = false;
    const ziele = q => soloMoves('p', q, new Set([...stopper.keys(), ...bauern.values()].filter(x => x !== q)), new Set());
    const wer = q => [...bauern].find(([, x]) => x === q);
    const zeichne = () => {
      const marks = {}; if (punkte && sel >= 0) ziele(sel).forEach(t => { marks[t] = fische.has(t) ? 'dot ring' : 'dot'; });
      b.set({ pieces: [...[...bauern].map(([id, sq]) => ({ id, p: 'P', sq })), ...[...stopper].map(([sq, p]) => ({ id: 300 + sq, p, sq }))], items: Object.fromEntries([...fische].map(q => [q, 'fish'])), marks, water: [] }); b.select(sel);
    };
    const text = () => (k === 0 ? st.intro : 'Sammle alle Fische.');
    const start = () => { const R = st.runden[k]; bauern = new Map(R.bauern.map((q, i) => [i + 1, S(q)])); fische = new Set(R.fish.map(S)); stopper = new Map(R.stopper.map(([q, p]) => [S(q), p])); sel = -1; stufe = 0; fertig = false; punkte = false; b.clearArrows(); ctx.counter(`Runde ${k + 1}/${N}`); zeichne(); ctx.say(text()); };
    const versperrt = q => { fehler++; ctx.shake(); b.flash(q + 8, 'bad'); ctx.say('Halt! Da steht jemand vor dem Bauern.', 'bad'); if (fehler >= 2) ctx.pulse('tip'); };
    ctx.hearts(null);
    ctx.select(q => !fertig && !!wer(q), null);
    b.on('select', q => { if (fertig || q === sel) return; if (q < 0 && sel >= 0) { b.select(sel); return; } sel = q; zeichne(); if (q >= 0 && !ziele(q).length) versperrt(q); });
    b.on('move', (von, nach) => {
      if (fertig || von === nach || !wer(von)) return;
      if (!ziele(von).includes(nach)) { sel = von; ctx.klang?.(3); if (!ziele(von).length) versperrt(von); else { fehler++; ctx.shake(); punkte = true; ctx.say('Schau, so zieht der Bauer!', 'bad'); } zeichne(); return; }
      bauern.set(wer(von)[0], nach); zuege++; b.clearArrows(); ctx.pulse('tip', false); punkte = false; stufe = 0; const fisch = fische.delete(nach); sel = fische.size ? nach : -1; zeichne();
      if (fische.size) { if (!fisch) ctx.klang?.(1); else if (!ctx.buehne || !window.DORF?.korbAktiv?.()) ctx.klang?.(8); ctx.say(fisch ? `Fisch! Noch ${fische.size}.` : text(), fisch ? 'good' : ''); return; }
      fertig = true; ctx.say('Geschafft!', 'good'); k++; if (k < N) ctx.klang?.(4);
      ctx.later(() => { if (k < N) start(); else ctx.finish(fehler > 2 || hilfe > 1 ? 2 : 3, `${N} Runden geschafft.`); }, 1000);
    });
    ctx.buttons({ restart: () => { if (!fertig) start(); }, demo: st.demo ? () => !fertig && zeigDemo(ctx, st, () => { ctx.select(q => !fertig && !!wer(q), null); start(); }) : null,
      tip: () => {
        if (fertig) return; hilfe++; stufe++;
        const ziel = [...fische].sort((a, c) => a - c)[0], q = [...bauern.values()].find(x => (x & 7) === (ziel & 7) && x < ziel && ziele(x).length); if (q === undefined) return;
        sel = q; punkte = true; zeichne(); if (stufe === 1) { ctx.say('Schau, hierhin kann der Bauer.'); return; }
        const z = ziele(q); b.clearArrows(); b.arrow(q, z.includes(ziel) ? ziel : z.filter(x => x <= ziel).pop(), 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Zug.');
      } });
    start();
  };

  // Zeitrennen: so viele Fische wie möglich in der Zeit. Lehrkraft 26.12.: Gezählt werden Fische, nicht leere Bretter. Jedes Brett hat gleich
  // viele Fische, darum bleiben die Sterne genau so schwer wie vorher. Alte Rekorde (in Brettern) werden umgerechnet, nichts geht verloren.
  // Rekord für eigene Spiele: merkt sich nur den besseren Wert und gibt den alten zurück
  function rekord(key, n) { const alt = (progress.rekorde || {})[key] || 0; if (n > alt) { progress.rekorde = Object.assign({}, progress.rekorde, { [key]: n }); store.save(progress); } return alt; }
  function fischRekord(st) { const r = progress.rekorde || {}; return r[st.id + '-fische'] || (r[st.id] || 0) * st.gen.fish; }
  TYPES.race = async (ctx, st) => {
    const type = st.figur;
    ctx.board.set({ pieces: [{ id: 1, p: type.toUpperCase(), sq: S('d4') }], items: {}, marks: {} });
    // Eigener Rekord (Lehrkraft 11.12.): nur auf diesem Gerät gespeichert
    const rek = fischRekord(st), jeBrett = st.gen.fish, F = n => `${n} ${n === 1 ? 'Fisch' : 'Fische'}`;
    const k0 = await ctx.overlay(`<h3>${st.titel}</h3><p>${st.intro}</p>${rek ? `<p class="kann">🏅 Dein Rekord: ${F(rek)}. Schaffst du ${rek + 1}?</p>` : ''}`, ['Los!']);
    if (k0 < 0 || !ctx.alive()) return;
    let count = 0, fertig = 0, game = null, over = false;
    const end = Date.now() + st.zeit * 1000;
    ctx.counter('🐟 0');
    const tick = setInterval(() => {
      if (!ctx.alive()) return clearInterval(tick);
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      ctx.timer(left + ' s', left <= 10);
      if (left === 0 && !over) {
        over = true; clearInterval(tick); ctx.select(() => false);
        const [a, b2, c] = st.sterne.map(n => n * jeBrett); const stars = count >= c ? 3 : count >= b2 ? 2 : count >= a ? 1 : 0;
        const neu = count > rek;
        if (neu) { progress.rekorde = Object.assign({}, progress.rekorde, { [st.id + '-fische']: count }); store.save(progress); }
        const rText = neu && rek ? ` Neuer Rekord! Vorher waren es ${rek}.` : neu ? ' Das ist dein erster Rekord!' : rek ? ` Dein Rekord bleibt ${rek}.` : '';
        ctx.finish(stars, `Du hast ${F(count)} gefangen!` + rText + (stars ? '' : ` Für einen Stern brauchst du ${F(a)}.`), neu ? { html: '<p class="kann">🏅 Neuer Rekord!</p>' } : {});
      }
    }, 200);
    function next() {
      if (over) return;
      const R = genCollect(type, st.gen);
      game = playBoard(ctx, type, R, 2, () => { if (!over) next(); }, { fast: true, text: 'Weiter, weiter!', onFisch: n => { if (!over) { count = Math.max(count, fertig * jeBrett + n); ctx.counter('🐟 ' + count); } }, onClear: () => { fertig++; } });
      ctx.say('Sammle alle Fische!');
    }
    ctx.buttons({ tip: () => game && game.tip() });
    next();
  };

  const CA_STERNE = n => window.CatAttack.sterneNachFehlern(n); // gleiche Regel wie bei „… schlägt“ (js/k2.js)
  // Rasenmäher: jeder Zug muss eine Maus fangen
  TYPES.mower = (ctx, st) => {
    const type = st.figur, b = ctx.board;
    let k = 0, hearts = VERSUCHE, lost = 0, umsonst = 0, failed = false, P = null, pos, mice, busy = false;
    const pfeilIn = new Set();
    // Kapitel 2 (Lehrkraft 11.12.): statt Mäusen stehen schwarze Bauern da, die man schlägt
    const B = !!st.bauern, W = B ? { alle: 'Schlag alle Bauern, mit jedem Zug einen.', umsonst: 'Kein Zug umsonst! Schlag mit jedem Zug einen Bauern.', sack: 'Sackgasse! Von hier aus schlägst du keinen Bauern mehr.', tipp: 'Mit diesem Bauern geht es weiter.', fertig: 'Alle geschlagen!', keine: 'Das ist kein Bauer.' }
      : { alle: 'Fang alle Mäuse, mit jedem Zug eine.', umsonst: 'Kein Zug umsonst: Du musst mit jedem Zug eine Maus fangen.', sack: 'Sackgasse! Von hier aus fängst du keine Maus mehr.', tipp: 'Mit dieser Maus geht es weiter.', fertig: 'Alle gefangen!' };
    // schwarze Bauern nie auf der ersten oder letzten Reihe
    const gut = Q => Q && (!B || Q.mice.every(q => (q >> 3) > 0 && (q >> 3) < 7));
    function erzeuge(...a) { for (let i = 0; i < (B ? 300 : 1); i++) { const Q = mowerGenerate(...a); if (gut(Q)) return Q; } return null; }
    function load() {
      hearts = VERSUCHE; ctx.hearts(hearts);
      const kk = k + (st.rundeAb || 0); // Lehrkraft 22.12.: einzelne Stufe einer aufgeteilten Station
      P = erzeuge(type, st.maeuse[k], rnd, kk < 2 ? 3 : 2, kk >= 2 && type !== 'p' ? 1 : 0) || erzeuge(type, st.maeuse[k], rnd, 6, 0) || erzeuge(type, 3, rnd, 50, 0) || mowerGenerate(type, 3, rnd, 50, 0);
      ctx.counter(`${k + 1}/${st.maeuse.length}`);
      reset();
      ctx.say(k === 0 ? st.intro : W.alle);
    }
    let showDots = st.help === 1;
    function draw() {
      const items = {}; if (!B) mice.forEach(s => items[s] = 'mouse');
      const marks = {}; if (showDots) for (const t of mowerMoves(type, pos, mice)) marks[t] = 'cap';
      b.set({ pieces: [{ id: 1, p: type.toUpperCase(), sq: pos }].concat(B ? mice.map(s => ({ id: 100 + s, p: 'p', sq: s })) : []), items, marks });
      b.select(pos);
    }
    function reset() { pos = P.start; mice = P.mice.slice(); busy = false; showDots = st.help === 1; draw(); }
    ctx.select(sq => sq === pos, null, () => busy ? -1 : pos);
    async function loseHeart(text) {
      hearts--; lost++; ctx.hearts(hearts); busy = true;
      ctx.say(text, 'bad');
      if (hearts <= 0) {
        failed = true;
        if (!await ctx.wait(1200)) return;
        ctx.say('Schau zu, so geht es!');
        pos = P.start; mice = P.mice.slice(); draw();
        for (const to of P.path) { b.arrow(pos, to, 'good', 700); if (!await ctx.wait(800)) return; pos = to; mice = mice.filter(x => x !== to); draw(); }
        if (!await ctx.wait(900)) return;
        hearts = VERSUCHE; ctx.hearts(hearts); reset(); ctx.say('Jetzt du! Gleiche Aufgabe.');
        return;
      }
      ctx.later(() => { reset(); ctx.say('Noch mal von vorn.'); }, 1300);
    }
    b.on('move', (from, to) => {
      if (busy || from !== pos) return;
      const legal = soloMoves(type, pos, new Set(), new Set(mice));
      if (!legal.includes(to)) {
        if (st.help >= 3) { b.arrow(from, to, 'bad', 2000); } else { showDots = true; ctx.shake(); }
        if (B) umsonst++; ctx.say(`So zieht ${DER[type]} nicht.`, 'bad'); draw(); return;
      }
      if (!mice.includes(to)) { if (B) umsonst++; ctx.shake(); b.flash(to, 'bad'); ctx.say(W.umsonst, 'bad'); b.select(pos); return; }
      pos = to; mice = mice.filter(x => x !== to); b.clearArrows(); draw();
      if (!mice.length) {
        k++;
        if (k < st.maeuse.length) { ctx.say(W.fertig, 'good'); busy = true; ctx.later(() => ctx.ausklang().then(da => da && load()), 900); }
        else { lost += umsonst; const stars = pfeilDeckel(failed ? 1 : B ? CA_STERNE(lost) : lost === 0 ? 3 : lost <= 2 ? 2 : 1, pfeilIn); ctx.finish(stars, lost ? (B ? window.CatAttack.fehlerText(lost) : `${lost} ${lost === 1 ? 'Fehlversuch' : 'Fehlversuche'}.`) : 'Kein einziger Fehlversuch!'); }
        return;
      }
      if (!mowerMoves(type, pos, mice).length) loseHeart(W.sack);
      else ctx.say(`Noch ${mice.length}.`);
    });
    ctx.buttons({
      tip: () => { if (busy) return; const sol = mowerSolve(type, pos, mice, 1); if (sol.path) { pfeilIn.add(k); b.arrow(pos, sol.path[0], 'good', 2500); ctx.say(W.tipp); } else ctx.say('Von hier geht es nicht mehr. Tippe auf „Neu“.', 'bad'); },
      restart: () => { if (!busy) reset(); }
    });
    load();
  };

  // Zielfeld-Rennen
  TYPES.target = (ctx, st) => {
    const type = st.figur, b = ctx.board;
    let pos = S(pick(['b1', 'g1', 'b8', 'g8'])), k = 0, moves = 0, extra = 0, goal, opt, showDots = st.help === 1, busy = false;
    const pfeilIn = new Set();
    function draw() {
      const marks = { [goal]: 'goal' }; if (showDots) for (const t of soloMoves(type, pos, new Set(), new Set())) if (t !== goal) marks[t] = 'dot';
      b.set({ pieces: [{ id: 1, p: type.toUpperCase(), sq: pos }], items: { [goal]: 'target' }, marks });
      b.select(pos);
    }
    function next() {
      goal = nextTarget(type, pos, k < 2 ? 2 : 3, k < 2 ? 2 : 4, rnd); if (goal == null) goal = nextTarget(type, pos, 1, 6, rnd);
      opt = shortestPath(type, pos, goal).length - 1; moves = 0; showDots = st.help === 1;
      ctx.counter(`${k + 1}/${st.ziele} · ${opt} ${opt === 1 ? 'Sprung' : 'Sprünge'}`);
      ctx.say('Spring ins Ziel!');
      busy = false; draw();
    }
    ctx.select(sq => sq === pos && !busy, null, () => (busy ? -1 : pos));
    b.on('move', (from, to) => {
      if (busy || from !== pos) return;
      if (!soloMoves(type, pos, new Set(), new Set()).includes(to)) {
        if (st.help >= 3) b.arrow(from, to, 'bad', 2000); else { showDots = true; ctx.shake(); }
        ctx.klang?.(3); ctx.say(`So springt ${DER[type]} nicht.`, 'bad'); draw(); return;
      }
      pos = to; moves++; b.clearArrows();
      if (pos !== goal) ctx.klang?.(1); else if (k + 1 < st.ziele) ctx.klang?.(2);
      if (pos === goal) {
        extra += moves - opt; k++; busy = true;
        // Umwege freundlich, aber deutlich zurückmelden (Rückmeldung 3.12.)
        const um = moves - opt;
        if (um) ctx.counter(`${moves} statt ${opt} ${opt === 1 ? 'Sprung' : 'Sprünge'}`);
        ctx.say(um === 0 ? 'Treffer, auf dem kürzesten Weg!' : um === 1 ? 'Treffer! Dein Springer wollte noch die Aussicht genießen.' : um <= 3 ? 'Treffer! Dein Springer schnauft ganz schön.' : 'Puh! Das war ja eine Weltreise.', um === 0 ? 'good' : '');
        // Springer sichtbar auf das Ziel stellen (Johannes 6.12.: „springt am Ende nicht auf das Ziel“)
        b.set({ pieces: [{ id: 1, p: type.toUpperCase(), sq: pos }], items: {}, marks: {} }); b.select(-1);
        const sterneZiele = extra === 0 ? 3 : extra <= 3 ? 2 : 1, textZiele = extra === 0 ? 'Immer der kürzeste Weg!' : `${extra} Sprünge mehr als nötig.`;
        if (k < st.ziele) ctx.later(next, moves === opt ? 800 : 2400);
        else if (st.parken) ctx.later(() => parken(sterneZiele, textZiele), moves === opt ? 1200 : 2600);
        else ctx.later(() => ctx.finish(pfeilDeckel(sterneZiele, pfeilIn), textZiele), 600);
        return;
      }
      ctx.say(moves >= opt ? 'Oh, das wird ein Umweg!' : 'Weiter zum Zielfeld!');
      draw();
    });
    let parkTipp = null;
    ctx.buttons({
      tip: () => { if (parkTipp) { parkTipp(); return; } if (busy) return; const p = shortestPath(type, pos, goal); if (p && p.length > 1) { pfeilIn.add(k); b.arrow(p[0], p[1], 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Sprung.'); } }
    });
    // „Parke die Pferde“ (Lehrkraft 6.12.): acht Springer von Reihe 1 auf Reihe 8, auf jedes Feld einer, ohne Hilfspunkte.
    // Geparkte Springer bleiben stehen. Gezählt werden die Sprünge; die kleinste mögliche Zahl steht in PARK_OPT.
    function parken(sterneZiele, textZiele) {
      if (!ctx.alive()) return;
      let pferde = 'abcdefgh'.split('').map((f, j) => ({ id: 10 + j, sq: S(f + '1') })), spruenge = 0, sel = -1, fertig = false;
      const oben = q => (q >> 3) === 7, belegt = q => pferde.some(p => p.sq === q);
      const zeichne = () => { const marks = {}; for (let f = 0; f < 8; f++) if (!belegt(56 + f)) marks[56 + f] = 'goal park'; b.set({ pieces: pferde.map(p => ({ id: p.id, p: 'N', sq: p.sq })), items: {}, marks }); b.select(sel); };
      ctx.counter('Parken'); busy = false;
      ctx.say((st.nurParken ? '' : 'Zum Schluss: ') + 'Parke alle acht Springer ganz oben!');
      zeichne();
      ctx.select(q => !fertig && belegt(q) && !oben(q));
      b.on('select', q => { sel = q; });
      b.on('move', (von, nach) => {
        if (fertig || !belegt(von) || oben(von)) return;
        if (!soloMoves('n', von, new Set(), new Set()).includes(nach)) { ctx.shake(); ctx.say('So springt der Springer nicht.', 'bad'); sel = -1; zeichne(); return; }
        if (belegt(nach)) { ctx.shake(); ctx.say('Da steht schon ein Pferd.', 'bad'); sel = -1; zeichne(); return; }
        pferde.find(p => p.sq === von).sq = nach; spruenge++; sel = -1; b.clearArrows();
        ctx.counter(`Parken: ${spruenge} Sprünge`);
        if (oben(nach)) b.flash(nach, 'good', 500);
        zeichne();
        const offen = pferde.filter(p => !oben(p.sq)).length;
        if (offen) { ctx.klang?.(oben(nach) ? 2 : 1); ctx.say(oben(nach) ? 'Geparkt!' : '', oben(nach) ? 'good' : ''); return; }
        fertig = true; parkTipp = null;
        // Lehrkraft 23.12.: Wer alle Pferde parkt, bekommt immer drei Sterne, egal mit wie vielen Sprüngen oder Tipps (sonst demotiviert es).
        ctx.say('Alle acht Pferde sind geparkt!', 'good');
        ctx.later(() => ctx.finish(st.nurParken ? 3 : pfeilDeckel(sterneZiele, pfeilIn), `${textZiele} Pferde geparkt mit ${spruenge} Sprüngen.${spruenge <= PARK_OPT ? ' Weniger geht nicht, Rekord!' : ' Stark durchgehalten!'}`), 1200);
      });
      // Tipp: ein Springer, der am schnellsten ein freies Feld oben erreicht, und sein nächster Sprung
      parkTipp = () => {
        if (fertig) return;
        let best = null;
        for (const p of pferde.filter(x => !oben(x.sq))) {
          const prev = new Map([[p.sq, -1]]), Q = [p.sq];
          while (Q.length) { const q = Q.shift(); if (oben(q) && !belegt(q)) { let c = q; while (prev.get(c) !== p.sq) c = prev.get(c); const d = (function l(x, n) { return x === p.sq ? n : l(prev.get(x), n + 1); })(q, 0); if (!best || d < best.d) best = { von: p.sq, nach: c, d }; break; }
            for (const z of soloMoves('n', q, new Set(), new Set())) if (!prev.has(z) && (!belegt(z) || z === p.sq)) { prev.set(z, q); Q.push(z); } }
        }
        if (best) { pfeilIn.add('parken'); b.arrow(best.von, best.nach, 'good', 2500); ctx.say('Der grüne Pfeil zeigt einen guten Sprung.'); }
      };
    }
    // Lehrkraft 21.12.: „Pferde parken“ ist ein eigener Stein (st.nurParken), ohne die Zielfelder davor
    if (st.nurParken) parken(3, 'Alle'); else next();
  };
  // kleinste Zahl an Sprüngen, um acht Springer von Reihe 1 auf Reihe 8 zu bringen (ohne gegenseitige Behinderung)
  const PARK_OPT = (() => {
    const dist = (a, z) => { const seen = new Map([[a, 0]]), Q = [a]; while (Q.length) { const q = Q.shift(); if (q === z) return seen.get(q); for (const n of soloMoves('n', q, new Set(), new Set())) if (!seen.has(n)) { seen.set(n, seen.get(q) + 1); Q.push(n); } } return 99; };
    const D = [...Array(8).keys()].map(i => [...Array(8).keys()].map(j => dist(i, 56 + j)));
    const memo = new Map();
    const best = (i, frei) => { if (i === 8) return 0; const key = i * 256 + frei; if (memo.has(key)) return memo.get(key); let m = 1e9; for (let j = 0; j < 8; j++) if (frei & (1 << j)) m = Math.min(m, D[i][j] + best(i + 1, frei & ~(1 << j))); memo.set(key, m); return m; };
    return best(0, 255);
  })();

  // Dunkles Labyrinth
  // Fable 20.12. (D10): Mit st.hell = n laufen die ersten n Labyrinthe im Hellen. Danach ist die Station geschafft (2 Sterne);
  // den dritten Stern gibt es für den Weg im Dunkeln. So hängt kein Kind am Gedächtnis fest, das die Figur richtig zieht.
  TYPES.maze = (ctx, st) => {
    const type = st.figur, b = ctx.board, FALL = window.DORF ? window.DORF.fall() : 0; // Falltür am Ziel (js/dorf.js)
    let k = 0, hearts = VERSUCHE, lost = 0, failed = false, peeks = 0, M, pos, dark = false, busy = true, stoesse = 0;
    const hellPhase = () => st.hell && k < st.hell;
    // Lehrkraft 21.12.: st.hell >= st.anzahl = nur im Hellen (eigener Stein auf der Dorfkarte); Sterne nach Stößen an Kisten
    const nurHell = st.hell && st.hell >= st.anzahl;
    function draw() {
      const items = { [M.goal]: 'target' };
      if (!dark) M.walls.forEach(s => items[s] = 'wall');
      b.set({ pieces: [{ id: 1, p: type.toUpperCase(), sq: pos }], items, marks: { [M.goal]: 'goal' }, dark });
      b.select(pos);
    }
    // Mit st.bereit bestimmt das Kind selbst, wann es dunkel wird (Rückmeldung 3.12.: mehr Zeit zum Merken)
    async function show(ms, text) {
      busy = true; dark = false; draw(); ctx.say(text);
      if (st.bereit) {
        const e = ctx.tray(`<button class="btn primary" data-a="bereit" style="width:auto;height:auto;min-width:140px">Bereit!</button>`);
        await new Promise(res => e.querySelector('[data-a=bereit]').addEventListener('click', res));
        ctx.tray(null); if (!ctx.alive()) return;
      } else if (!await ctx.wait(ms)) return;
      dark = true; draw(); busy = false; ctx.say('Jetzt im Dunkeln! Findest du den Weg?');
    }
    function load() {
      hearts = VERSUCHE; ctx.hearts(hearts);
      const [wl, mn, mx] = st.stufen ? st.stufen[Math.min(k, st.stufen.length - 1)] : [st.walls, st.min, st.max]; // leicht beginnen
      M = (st.beides && mazeBeides(wl, mn, mx, rnd)) || mazeGenerate(type, wl, mn, mx, rnd) || mazeGenerate(type, Math.max(4, wl - 4), 2, mx + 2, rnd) || mazeGenerate(type, 6, 1, 8, rnd);
      pos = M.start; ctx.counter(`${k + 1}/${st.anzahl} · ${M.moves} ${M.moves === 1 ? 'Zug' : 'Züge'}`);
      if (hellPhase()) { dark = false; busy = false; ctx.hearts(null); draw(); ctx.say(`Zieh ${({ k: 'den König', q: 'die Dame', r: 'den Turm', b: 'den Läufer', n: 'den Springer' })[type]} zum Ziel!`); return; }
      show(st.zeigen || 5000, st.bereit ? 'Merk dir die Kisten! Dann tippe auf „Bereit“.' : 'Merk dir die Kisten!');
    }
    // erste Kiste auf dem Weg (bei Gleitfiguren) oder das Zielfeld selbst
    function blocker(from, to) {
      if (type === 'n' || type === 'k') return M.walls.includes(to) ? to : -1;
      const df = Math.sign((to & 7) - (from & 7)), dr = Math.sign((to >> 3) - (from >> 3));
      let f = (from & 7) + df, r = (from >> 3) + dr;
      while (true) { const s = r * 8 + f; if (M.walls.includes(s)) return s; if (s === to) return -1; f += df; r += dr; }
    }
    ctx.select(sq => sq === pos && !busy, null, () => busy ? -1 : pos);
    b.on('move', async (from, to) => {
      if (busy || from !== pos) return;
      if (!soloMoves(type, pos, new Set(), new Set()).includes(to)) { ctx.klang?.(3); b.arrow(from, to, 'bad', 2000); ctx.say(`So zieht ${DER[type]} nicht.`, 'bad'); b.select(pos); return; }
      const hit = blocker(from, to);
      if (hit >= 0) ctx.klang?.(3); else if (to !== M.goal) ctx.klang?.(1); else if (!FALL) ctx.klang?.(11);
      if (hit >= 0 && !dark) { stoesse++; b.arrow(from, to, 'bad', 1500); ctx.say('Halt, eine Kiste! Such einen Weg drumherum.', 'bad'); b.flash(hit, 'bad'); b.select(pos); return; }
      if (hit >= 0) {
        hearts--; lost++; ctx.hearts(hearts);
        b.set({ items: { [M.goal]: 'target', [hit]: 'wall' }, marks: { [M.goal]: 'goal', [hit]: 'bad' } });
        ctx.say('Autsch, eine Kiste!', 'bad'); busy = true;
        if (!await ctx.wait(1100)) return;
        if (hearts <= 0) { failed = true; hearts = VERSUCHE; ctx.hearts(hearts); show(4000, 'Schau dir die Kisten noch einmal an.'); return; }
        busy = false; draw(); ctx.say('Weiter im Dunkeln.');
        return;
      }
      pos = to; draw();
      if (pos === M.goal) {
        const warHell = hellPhase();
        k++; busy = true; ctx.say('Ziel erreicht!', 'good');
        if (warHell && k === st.hell && !nurHell && st.dunkelPflicht) { // Lehrkraft 22.12.: der dunkle Durchgang gehört zum Stein
          if (!await ctx.wait(900 + FALL)) return;
          const w = await ctx.overlay('<h3>Jetzt wird es dunkel!</h3><p>Ein Labyrinth noch, diesmal im Dunkeln. Merk dir die Kisten, dann tippe auf „Bereit“.</p>', ['Ins Dunkle!']);
          if (!ctx.alive() || w < 0) return;
          load(); return;
        }
        if (warHell && k === st.hell && !nurHell) {
          if (!await ctx.wait(900 + FALL)) return;
          const w = await ctx.overlay('<h3>Weg gefunden!</h3><p>Das Labyrinth ist geschafft. Für den dritten Stern findest du den Weg jetzt im Dunkeln: Merk dir die Kisten, dann wird es dunkel.</p>', ['Ins Dunkle!', 'Fertig']);
          if (!ctx.alive()) return;
          if (w !== 0) { ctx.finish(2, 'Im Hellen geschafft. Den dritten Stern holst du im Dunkeln.'); return; }
          load(); return;
        }
        if (k < st.anzahl) ctx.later(load, 900 + FALL);
        else if (nurHell) { const stars = stoesse === 0 ? 3 : stoesse <= 2 ? 2 : 1; ctx.later(() => ctx.finish(stars, stoesse ? `${stoesse}-mal gegen eine Kiste.` : 'Kein einziges Mal gegen eine Kiste!'), 500 + FALL); }
        else if (st.hell) { const stars = !failed && lost === 0 && peeks <= 1 ? 3 : 2; ctx.later(() => ctx.finish(stars, stars === 3 ? 'Auch im Dunkeln ohne Fehlversuch!' : 'Im Hellen geschafft. Im Dunkeln klappt es beim nächsten Mal ohne Fehlversuch.'), 500 + FALL); }
        else { const stars = failed ? 1 : Math.max(1, (lost === 0 ? 3 : lost <= 2 ? 2 : 1) - (peeks > 1 ? 1 : 0)); ctx.later(() => ctx.finish(stars, lost ? window.CatAttack.fehlerText(lost) : 'Kein einziger Fehlversuch!'), 500 + FALL); }
      }
    });
    ctx.buttons({ tip: () => { if (busy || !dark) return; peeks++; show(2000, 'Noch einmal kurz hinschauen …'); } });
    load();
  };

  // Pferdeäpfel gegen den Computer
  TYPES.apples = (ctx, st) => {
    const b = ctx.board;
    let s = applesStart('b1', 'g8'), busy = false, games = 0, losses = 0;
    function draw() {
      const items = {}; s.apples.forEach(q => items[q] = 'apple');
      const marks = {}; if (s.turn === 'w') for (const t of applesMoves(s)) marks[t] = 'dot';
      b.set({ pieces: [{ id: 1, p: 'N', sq: s.w }, { id: 2, p: 'n', sq: s.b }], items, marks });
      b.select(s.turn === 'w' && !busy ? s.w : -1);
    }
    function over() {
      const r = applesStatus(s);
      if (!r.over) return false;
      busy = true; games++;
      if (r.result === 'w') { ctx.say('Gewonnen!', 'good'); ctx.later(() => ctx.finish(games === 1 ? 3 : 2, 'Der schwarze Springer kann nicht mehr springen.'), 700); }
      else { losses++; ctx.say('Du kannst nicht mehr springen. Schwarz gewinnt.' + (losses >= 3 ? ' Der schwarze Springer spielt jetzt etwas leichter.' : ''), 'bad'); ctx.later(async () => { const k = await ctx.overlay('<h3>Noch mal?</h3><p>Tipp: Lass deinem Springer viel Platz und sperr den schwarzen ein.</p>', ['Noch mal', 'Übersicht']); if (k === 0) start(); else if (k === 1) showHome(); }, 900); }
      return true;
    }
    function start() { ctx.bump(); s = applesStart('b1', 'g8'); busy = false; draw(); ctx.say('Du bist Weiß. Spring los!'); }
    ctx.select(sq => sq === s.w && s.turn === 'w' && !busy, null, () => s.turn === 'w' && !busy ? s.w : -1);
    b.on('move', (from, to) => {
      if (busy || s.turn !== 'w') return;
      if (!applesMoves(s).includes(to)) { ctx.shake(); ctx.say('Da kann der Springer nicht hin.', 'bad'); draw(); return; }
      s = applesMove(s, to); busy = true; draw();
      if (over()) return;
      ctx.say('Schwarz überlegt …');
      ctx.later(() => {
        // nach drei Niederlagen spielt Schwarz immer öfter einen Zufallszug
        const weak = losses >= 3 && rnd() < Math.min(0.9, 0.3 * (losses - 2));
        s = applesMove(s, weak ? pick(applesMoves(s)) : applesBestMove(s, st.stufe, rnd)); busy = false; draw();
        if (!over()) ctx.say('Du bist dran.');
      }, 700);
    });
    ctx.buttons({ restart: start });
    ctx.say(st.intro);
    draw();
  };

  // Partie-Baustein für Bauernkloppen (und später Kapitel 2/3)
  function playGame(ctx, fen, opts) {
    const b = ctx.board;
    let s, ids, busy = false, showDots = false, nextId = 1, ply = 0, extra = {};
    function load() {
      ctx.bump();
      s = parseFEN(fen); Object.assign(s, opts.state || {});
      ids = s.b.map(p => p ? nextId++ : null); busy = false; ply = 0; extra = {}; showDots = false;
      ctx.select(sq => !busy && s.turn === 'w' && s.b[sq] && s.b[sq] === s.b[sq].toUpperCase(), (from, to) => legalMoves(s).some(m => m.from === from && m.to === to));
      draw();
    }
    function draw(sel = -1) {
      const pieces = []; s.b.forEach((p, q) => { if (p) pieces.push({ id: ids[q], p, sq: q }); });
      const marks = { ...extra };
      if (sel >= 0 && showDots) for (const m of legalMoves(s)) if (m.from === sel) marks[m.to] = m.cap ? 'cap' : 'dot';
      if (mitKoenig() && s.turn === 'w' && inCheck(s)) marks[s.b.indexOf('K')] = 'threat'; // Schach sichtbar machen (Fable W3)
      b.set({ pieces, marks, items: {} });
    }
    const mitKoenig = () => s.b.includes('K');
    function apply(m) {
      const nid = ids.slice(); nid[m.to] = nid[m.from]; nid[m.from] = null;
      if (m.ep) nid[m.to + (s.turn === 'w' ? -8 : 8)] = null;
      if (m.castle) { const r = m.from + (m.to > m.from ? 3 : -4), z = m.from + (m.to > m.from ? 1 : -1); nid[z] = nid[r]; nid[r] = null; } // Turm mitnehmen
      ids = nid; s = makeMove(s, m);
    }
    function check() {
      let r = gameStatus(s);
      if (!r.over && opts.maxPly && ply >= opts.maxPly) r = { over: true, result: 'draw', reason: 'lang' };
      if (!r.over) return false;
      busy = true; ctx.select(() => false); opts.onEnd(r); return true;
    }
    b.on('select', sq => { draw(sq); b.select(sq); });
    b.on('move', (from, to) => {
      if (busy || s.turn !== 'w') return;
      const ms = legalMoves(s).filter(m => m.from === from && m.to === to);
      if (!ms.length) {
        showDots = true;
        const p = s.b[from];
        if (p && p === p.toUpperCase()) {
          ctx.shake();
          // Mit Königen: echte Begründung (Schach, Fesselung) wie in Kapitel 4
          const warum = mitKoenig() && window.CatAttack.k4 ? window.CatAttack.k4.whyIllegal(s, from, to) : `So zieht ${DER[p.toLowerCase()]} nicht.`;
          ctx.say(warum + (/zieht .* nicht\./.test(warum) ? ' Die Punkte helfen dir.' : ''), 'bad'); draw(from); b.select(from);
        }
        return;
      }
      // Lehrkraft 12.12.: Bei opts.umwandlungWahl wählt das Kind die Figur selbst, Mira gibt einen kurzen Tipp
      if (opts.umwandlungWahl && ms.length > 1 && ms.some(m => m.promo)) {
        busy = true; b.select(-1);
        ctx.say('Dein Bauer ist auf der letzten Reihe! In welche Figur verwandelt er sich? Tipp von Mira: Meistens ist die Dame am besten.');
        const NAMEN = { q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer' };
        // Lehrkraft 14.12.: die Figuren nicht nur als Wort, sondern als Figur zeigen
        const bild = t => { const src = window.PIECE_IMG && PIECE_IMG[t.toUpperCase()]; return src ? `<span class="umw-fig" aria-hidden="true" style="background-image:url('${src}')"></span>` : `<span class="umw-fig umw-glyph" aria-hidden="true" data-g="${{ q: '♕', r: '♖', b: '♗', n: '♘' }[t]}"></span>`; };
        const e = ctx.tray(['q', 'r', 'b', 'n'].map(t => `<button class="btn umw-btn" data-u="${t}" style="width:auto;height:auto">${bild(t)}${NAMEN[t]}</button>`).join(''));
        e.querySelectorAll('[data-u]').forEach(x => x.addEventListener('click', () => { ctx.tray(null); nachWeiss(ms.find(m => m.promo === x.dataset.u) || ms[0], NAMEN[x.dataset.u]); }));
        return;
      }
      nachWeiss(ms.find(m => !m.promo || m.promo === 'q'));
    });
    function nachWeiss(mw, gewaehlt) {
      apply(mw); ply++; extra = {}; b.clearArrows();
      const lob = opts.onMove ? opts.onMove(s, ply, mw) : null; // onMove darf einen Lob-Satz zurückgeben (z. B. Turm auf der 7. Reihe)
      draw(); b.select(-1);
      if (check()) return;
      busy = true;
      const umw = s.weiter && s.lastPromo === 'w';
      ctx.say(typeof lob === 'string' ? lob : umw ? (gewaehlt && gewaehlt !== 'Dame' ? `Dein Bauer ist zum ${gewaehlt === 'Turm' ? 'Turm' : gewaehlt === 'Läufer' ? 'Läufer' : 'Springer'} geworden! Jetzt schlag alle schwarzen Figuren.` : 'Dein Bauer ist zur Dame geworden! Jetzt schlag alle schwarzen Figuren.') : 'Schwarz überlegt …', typeof lob === 'string' || umw ? 'good' : '');
      ctx.later(() => {
        let m = bestMove(s, opts.level || 1, rnd, opts.randomShare || 0);
        // Lehrkraft 12.12.: In der Arena wird ein schwarzer Bauer zum Springer, nicht zur Dame – das Kind soll nach Möglichkeit gewinnen
        let glueck = false;
        if (opts.schwarzSpringer && m.promo && m.promo !== 'n') { const n = legalMoves(s).find(x => x.from === m.from && x.to === m.to && x.promo === 'n'); if (n) { m = n; glueck = true; } }
        apply(m); ply++; const tipp = opts.onMove ? opts.onMove(s, ply, m) : null; b.arrow(m.from, m.to, 'good', 900); draw(); busy = false;
        if (!check()) {
          if (glueck) ctx.say('Oh, du hast Glück! Der schwarze Bauer ist nur zum Springer geworden, nicht zur Dame.' + (mitKoenig() && inCheck(s) ? ' Schach! Rette deinen König.' : ' Du bist dran.'), 'good');
          // Johannes 9.12.: der Text nannte immer die Dame, auch wenn Schwarz einen Springer nahm
          else if (s.weiter && s.lastPromo === 'b') ctx.say(`Achtung: Ein schwarzer Bauer ist ${{ q: 'zur Dame', r: 'zum Turm', b: 'zum Läufer', n: 'zum Springer' }[(m.promo || 'q').toLowerCase()]} geworden!` + (mitKoenig() && inCheck(s) ? ' Schach! Rette deinen König.' : ''), 'bad');
          else ctx.say((mitKoenig() && inCheck(s) ? 'Schach! Rette deinen König.' : 'Du bist dran.') + (typeof tipp === 'string' ? ' ' + tipp : ''), mitKoenig() && inCheck(s) ? 'bad' : '');
        }
      }, 650);
    }
    load();
    return { restart: load, get s() { return s; }, get busy() { return busy; }, mark(m) { extra = m; draw(); } };
  }

  TYPES.pawngame = (ctx, st) => {
    let games = 0, g;
    const start = () => {
      g = playGame(ctx, '8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1', {
        state: { variant: 'pawns', noEp: true, castle: '' }, level: 1, randomShare: st.stufe === 1 ? 0.35 : 0.1,
        onEnd: async r => {
          games++;
          if (r.result === 'w') { ctx.say('Gewonnen!', 'good'); ctx.later(() => ctx.finish(games === 1 ? 3 : 2, 'Du hast die Bauernschlacht gewonnen!'), 700); return; }
          ctx.say(r.result === 'draw' ? 'Unentschieden: Niemand kann mehr ziehen.' : 'Schwarz hat gewonnen.', 'bad');
          if (!await ctx.wait(900)) return;
          const k = await ctx.overlay('<h3>Noch mal?</h3><p>Tipp: Bauern, die sich gegenseitig schützen, sind schwer zu fangen.</p>', ['Noch mal', 'Übersicht']);
          if (k === 0) { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); } else if (k === 1) showHome();
        }
      });
    };
    ctx.buttons({ restart: () => { ctx.say('Neues Spiel. Du bist Weiß.'); g.restart(); } });
    ctx.say(st.intro);
    start();
  };

  // Wer fängt den Fisch? Mehrere eigene Figuren, nur eine erreicht den Fisch mit einem Zug
  TYPES.whofish = (ctx, st) => {
    const b = ctx.board, KINDS = ['r', 'b', 'q', 'n', 'k', 'p'];
    let k = 0, errors = 0, T, busy = false, showDots = false;
    function reach(pcs, i, walls = true) {
      const others = new Set(pcs.filter((_, j) => j !== i).map(x => x.sq));
      return soloMoves(pcs[i].t, pcs[i].sq, walls ? others : new Set(), new Set());
    }
    function gen(blocked) {
      for (let t = 0; t < 5000; t++) {
        const types = shuffle(KINDS).slice(0, 3), used = new Set(), pcs = [];
        for (const ty of types) { let q; do q = Math.floor(rnd() * 64); while (used.has(q) || (ty === 'p' && ((q >> 3) < 1 || (q >> 3) > 5))); used.add(q); pcs.push({ t: ty, sq: q }); }
        let fish; do fish = Math.floor(rnd() * 64); while (used.has(fish));
        const can = pcs.map((_, i) => reach(pcs, i).includes(fish));
        if (can.filter(Boolean).length !== 1) continue;
        // ohne die eigenen Figuren als Hindernis käme eine zweite Figur hin: die eigene Figur versperrt den Weg
        const blockedOne = pcs.some((_, i) => !can[i] && reach(pcs, i, false).includes(fish));
        if (blocked !== blockedOne) continue;
        return { pcs, fish, who: can.indexOf(true) };
      }
    }
    function draw(sel = -1) {
      const marks = {};
      if (sel >= 0 && showDots) { const i = T.pcs.findIndex(x => x.sq === sel); if (i >= 0) for (const q of reach(T.pcs, i)) marks[q] = 'dot'; }
      b.set({ pieces: T.pcs.map((x, i) => ({ id: k * 10 + i, p: x.t.toUpperCase(), sq: x.sq })), items: { [T.fish]: 'fish' }, marks });
      b.select(sel);
    }
    function load() {
      T = gen(k >= st.runden - 3); busy = false; showDots = false; ctx.counter(`${k + 1}/${st.runden}`);
      draw(); ctx.say(k === 0 ? st.intro : k >= st.runden - 3 ? 'Achtung: Manchmal steht eine eigene Figur im Weg. Wer fängt den Fisch?' : 'Welche Figur fängt den Fisch mit einem Zug?');
    }
    ctx.select(q => !busy && T.pcs.some(x => x.sq === q), (from, to) => { const i = T.pcs.findIndex(x => x.sq === from); return i >= 0 && reach(T.pcs, i).includes(to); });
    b.on('select', q => draw(q));
    b.on('tap', () => {});
    b.on('move', (from, to) => {
      if (busy) return;
      const i = T.pcs.findIndex(x => x.sq === from); if (i < 0) return;
      const ty = T.pcs[i].t;
      if (!reach(T.pcs, i).includes(to)) {
        const blockedByOwn = reach(T.pcs, i, false).includes(to);
        ctx.shake(); showDots = true; draw(from);
        ctx.say(blockedByOwn ? `Da steht eine eigene Figur im Weg. ${cap(DER[ty])} kommt nicht durch.` : `So zieht ${DER[ty]} nicht.`, 'bad');
        return;
      }
      busy = true;
      T.pcs[i] = { ...T.pcs[i], sq: to }; draw();
      if (to === T.fish) { ctx.say(`Richtig, ${DER[ty]} fängt den Fisch!`, 'good'); }
      else { errors++; const w = T.pcs[T.who]; ctx.say(`Kein Fisch. Schau: ${DER[w.t]} hätte ihn fangen können.`, 'bad'); b.arrow(w.sq, T.fish, 'good', 2000); }
      k++;
      ctx.later(() => { if (k < st.runden) load(); else ctx.finish(...quizResult(errors, st.runden)); }, to === T.fish ? 1000 : 2400);
    });
    ctx.buttons({});
    load();
  };

  // Grundstellung aufbauen
  // Die Grundstellung (Lehrkraft 6.12.): alle weißen Figuren werden weggefegt, auch die Bauern. Das Kind stellt erst alles
  // auf und prüft dann selbst („Fertig – prüfen“); falsch stehende Figuren werden rot markiert und können umgestellt werden.
  // Runde 2 „Erdbeben!“: Die weißen Figuren purzeln durcheinander und werden auf Zeit neu aufgestellt (mit Rekord).
  TYPES.setup = (ctx, st) => {
    const b = ctx.board;
    const HOME = { R: ['a1', 'h1'], N: ['b1', 'g1'], B: ['c1', 'f1'], Q: ['d1'], K: ['e1'], P: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'] };
    const LOB = { R: 'Die Türme stehen in den Ecken.', N: 'Die Springer stehen neben den Türmen, wie Pferde neben dem Burgtor.', B: 'Die Läufer stehen neben den Springern.', Q: 'Weiße Dame, helles Feld!', K: 'Der König steht neben seiner Dame.', P: 'Die Bauern stehen wie eine Mauer davor.' };
    const HINT = { R: 'Die Türme stehen in den Ecken.', N: 'Die Springer stehen neben den Türmen.', B: 'Die Läufer stehen neben den Springern.', Q: 'Die Dame steht auf ihrer eigenen Farbe.', K: 'Der König steht neben der Dame.', P: 'Die Bauern stehen direkt vor den anderen.' };
    const TYPEN = ['R', 'N', 'B', 'Q', 'K', 'P'];
    // Auswahl unten gemischt, damit sie die Reihenfolge der Aufstellung nicht verrät (Johannes 6.12.)
    let reihe = TYPEN;
    const mischen = () => { do reihe = shuffle(TYPEN); while (reihe.slice(0, 5).join('') === 'RNBQK'); };
    let placed = [], chosen = null, sel = -1, errors = 0, fehlversuche = 0, runde = 1, nid = 100, t0 = 0, tick = null, busy = true, falsch = new Set();
    const richtig = p => HOME[p.p].map(S).includes(p.sq);
    const left = t => HOME[t].length - placed.filter(p => p.p === t).length;
    const alleDa = () => TYPEN.every(t => !left(t));
    function tray() {
      const fig = runde === 1 ? reihe.map(t => `<button data-t="${t}" class="${chosen === t ? 'on' : ''} ${left(t) ? '' : 'used'}" style="background-image:url('${PIECE_IMG[t]}')" aria-label="${NAME[t.toLowerCase()]}">${left(t) > 1 ? '<b>×' + left(t) + '</b>' : ''}</button>`).join('') : '';
      const e = ctx.tray(fig + `<button class="fertig-knopf" data-pruefen ${alleDa() ? '' : 'disabled'}>Fertig – prüfen<small>${alleDa() ? 'Alle Figuren stehen' : 'Erst alle 16 Figuren aufstellen'}</small><span>✓</span></button>`);
      e.querySelectorAll('[data-t]').forEach(x => x.addEventListener('click', () => { if (busy || !left(x.dataset.t)) return; chosen = x.dataset.t; sel = -1; tray(); draw(); ctx.say(`Wohin gehört ${x.dataset.t === 'P' ? 'ein Bauer' : DER[x.dataset.t.toLowerCase()]}?`); }));
      e.querySelector('[data-pruefen]').addEventListener('click', pruefen);
    }
    function draw(extra = {}) {
      const m = { ...extra };
      falsch.forEach(q => { if (placed.some(p => p.sq === q)) m[q] = 'bad'; });
      b.set({ pieces: placed, items: {}, marks: m });
      b.select(sel >= 0 && placed[sel] ? placed[sel].sq : -1);
    }
    const GRUND = 'RNBQKBNR'.split('');
    const weiss = () => GRUND.map((p, j) => ({ id: 300 + j, p, sq: j })).concat('abcdefgh'.split('').map((f, j) => ({ id: 320 + j, p: 'P', sq: S(f + '2') })));
    const schwarz = () => GRUND.map((p, j) => ({ id: 400 + j, p: p.toLowerCase(), sq: 56 + j })).concat('abcdefgh'.split('').map((f, j) => ({ id: 500 + j, p: 'p', sq: S(f + '7') })));
    async function start(zeigen = true) {
      ctx.bump(); clearInterval(tick); ctx.timer(null); busy = true;
      runde = 1; placed = []; chosen = null; sel = -1; errors = 0; fehlversuche = 0; falsch = new Set(); mischen(); ctx.tray(null); ctx.counter('Runde 1/2');
      if (zeigen) {
        b.set({ pieces: weiss().concat(schwarz()), items: {}, marks: {} });
        // Lehrkraft 20.12. (Test Kapitel 1): Die Grundstellung bleibt stehen, bis das Kind „Ich hab’s mir gemerkt“ tippt.
        // Hier steht auch, was zum Brett gehört: helles Feld rechts unten, Weiß unten, Weiß fängt an.
        // Lehrkraft 25.12.: zeigen statt erklären – ein Satz nach dem anderen, dazu leuchtet das Feld oder läuft der Pfeil. Der Knopf geht jederzeit.
        let gemerkt = false;
        (async () => {
          const rede = t => { ctx.say(t); return Math.max(2000, window.STIMME ? window.STIMME.dauer(t) + 300 : 0); };
          const SCHRITTE = [['Das ist die Grundstellung.', () => {}], ['Rechts unten: immer ein helles Feld!', () => b.flash(S('h1'), 'good', 1800)],
            ['Weiß beginnt …', () => b.arrow(S('e2'), S('e4'), 'good', 1800)], ['… dann ist Schwarz dran.', () => b.arrow(S('e7'), S('e5'), 'good', 1800)]];
          for (const [t, zeig] of SCHRITTE) { const ms = rede(t); zeig(); if (!await ctx.wait(ms) || gemerkt) return; }
          ctx.say('Hast du sie dir gemerkt?');
        })();
        await new Promise(res => { const e = ctx.tray('<button class="btn primary" data-gemerkt="1" style="width:auto;height:auto">Ich hab’s mir gemerkt</button>'); e.querySelector('[data-gemerkt]').addEventListener('click', res); });
        gemerkt = true; b.clearArrows();
        if (!ctx.alive()) return;
        ctx.tray(null);
        ctx.say('Und jetzt … wusch! Alles weg! Bau sie wieder auf.');
        b.set({ pieces: [] });
        if (!await ctx.wait(1400)) return;
      }
      busy = false; draw(); tray(); ctx.say('Tippe unten auf eine Figur, dann auf ihr Feld.');
    }
    async function erdbeben() {
      busy = true; runde = 2; sel = -1; chosen = null; falsch = new Set(); ctx.counter('Runde 2/2');
      const P = progress.rekorde || {}, rek = P[st.id];
      const k = await ctx.overlay(`<h3>Runde 2: Erdbeben!</h3><p>Die Uhr läuft! Tippe zwei Figuren an, dann tauschen sie.</p>${rek ? `<p>Dein Rekord: <b>${rek} Sekunden</b></p>` : ''}`, ['Los!']);
      if (k < 0 || !ctx.alive()) return;
      // Lehrkraft 9.12.: erst einprägen – die Figuren verschwinden erst, wenn das Kind auf „Ich hab’s mir gemerkt“ drückt
      placed = weiss(); draw();
      ctx.say('Hast du sie dir gemerkt?');
      await new Promise(res => { const e = ctx.tray('<button class="btn primary" data-gemerkt="1" style="width:auto;height:auto">Ich hab’s mir gemerkt</button>'); e.querySelector('[data-gemerkt]').addEventListener('click', res); });
      if (!ctx.alive()) return;
      ctx.tray(null); ctx.say('Achtung … ERDBEBEN!', 'bad');
      for (let i = 0; i < 3; i++) { ctx.shake(); if (!await ctx.wait(450)) return; }
      const frei = shuffle([...Array(32).keys()].map(i => i + 16)); // Reihen 3 bis 6
      placed = placed.map((p, j) => ({ ...p, sq: frei[j] }));
      draw(); tray(); busy = false;
      ctx.say('Alles durcheinander! Stell die Figuren wieder auf. Die Uhr läuft.');
      t0 = Date.now(); tick = setInterval(() => { if (!ctx.alive()) return clearInterval(tick); ctx.timer(((Date.now() - t0) / 1000).toFixed(0) + ' s'); }, 250);
    }
    function pruefen() {
      if (busy || !alleDa()) return;
      const F = placed.filter(p => !richtig(p));
      if (F.length) {
        errors += F.length; fehlversuche++; ctx.klang?.(3); falsch = new Set(F.map(p => p.sq)); sel = -1; draw(); tray();
        const typen = [...new Set(F.map(p => p.p))];
        ctx.say(fehlversuche === 1 ? 'Fast! Schau auf die roten Felder.' : HINT[typen[0]], 'bad'); // erst selbst suchen, dann der Tipp
        return;
      }
      busy = true; falsch = new Set(); sel = -1; ctx.tray(null);
      if (runde === 1) {
        ctx.klang?.(4); ctx.say('Alles richtig! Schwarz steht genau gegenüber.', 'good');
        ctx.later(() => b.set({ pieces: placed.concat(schwarz()), marks: {} }), 700);
        ctx.later(erdbeben, 3200);
        return;
      }
      clearInterval(tick);
      const secs = Math.round((Date.now() - t0) / 1000);
      progress.rekorde = progress.rekorde || {};
      const alt = progress.rekorde[st.id], neu = !alt || secs < alt;
      if (neu) { progress.rekorde[st.id] = secs; store.save(progress); }
      b.set({ pieces: placed.concat(schwarz()), marks: {} });
      const stars = fehlversuche === 0 ? 3 : fehlversuche === 1 ? 2 : 1; // gezählt wird, wie oft „Prüfen“ noch Fehler fand
      ctx.say('Alles wieder an seinem Platz!', 'good');
      ctx.later(() => ctx.finish(stars, `Erdbeben in ${secs} Sekunden aufgeräumt${neu ? (alt ? ' – neuer Rekord!' : '.') : `. Dein Rekord: ${alt} Sekunden.`} ${fehlversuche ? `Beim Prüfen ${fehlversuche === 1 ? 'einmal' : fehlversuche + '-mal'} noch etwas falsch.` : 'Jedes Mal sofort richtig!'}`), 1200);
    }
    // Figuren auf dem Brett lassen sich antippen und dann ein Feld antippen, oder mit gedrückter Maus/Finger ziehen
    // (Johannes 6.12.). Steht auf dem Ziel schon eine Figur, tauschen die beiden die Plätze.
    ctx.select(q => !busy && placed.some(p => p.sq === q), () => true);
    const fertigHinweis = () => { if (alleDa()) ctx.say('Alle stehen. Stimmt alles? Dann tippe auf „Fertig“.'); };
    b.on('select', q => {
      if (busy) return;
      if (q < 0) { // dieselbe Figur noch einmal angetippt
        if (runde === 1 && sel >= 0 && placed[sel]) { falsch.delete(placed[sel].sq); placed.splice(sel, 1); ctx.say('Die Figur liegt wieder unten.'); }
        sel = -1; draw(); tray(); return;
      }
      sel = placed.findIndex(p => p.sq === q); chosen = null; tray();
      ctx.say('Wohin soll sie? Tippe auf das Feld!');
    });
    b.on('move', (von, nach) => {
      if (busy) return;
      const i = placed.findIndex(p => p.sq === von); if (i < 0) return;
      const j = placed.findIndex(p => p.sq === nach);
      if (j >= 0) placed[j].sq = von;
      ctx.klang?.(1); placed[i].sq = nach; falsch.delete(von); falsch.delete(nach);
      sel = -1; draw(); tray(); fertigHinweis();
    });
    b.on('tap', sq => {
      if (busy) return;
      if (!chosen) { ctx.say(runde === 1 ? 'Tippe zuerst unten auf eine Figur.' : 'Tippe zuerst eine Figur an, dann ihr Feld.'); return; }
      ctx.klang?.(1); placed = placed.concat({ id: nid++, p: chosen, sq });
      if (!left(chosen)) chosen = null;
      draw(); tray();
      if (alleDa()) fertigHinweis(); else if (!chosen) ctx.say('Welche Figur kommt als Nächstes?');
    });
    ctx.buttons({ restart: () => start(false), tip: () => {
      if (busy) return;
      const t = sel >= 0 ? placed[sel].p : chosen || (placed.find(p => !richtig(p)) || {}).p;
      if (!t) { ctx.say('Tippe zuerst unten auf eine Figur.'); return; }
      const m = {}; HOME[t].forEach(q => { if (!placed.some(p => p.sq === S(q) && p.p === t)) m[S(q)] = 'hint'; });
      draw(m); ctx.say(HINT[t]);
    } });
    start();
  };

  // „Kann ich das?“: jede Figur einmal, Fisch mit einem Zug fangen; Prüfung: der erste Zug zählt
  // ---------- Prüfung Kapitel 1: eine Aufgabe je Figur ----------
  // Befund A-01 (Dezember 2026, Lehrer-Anmerkung L12): Früher stand je Aufgabe genau ein Fisch auf dem Brett, immer
  // erreichbar; wer nur das Tier antippte, bestand jede Prüfung. Jetzt stehen drei Tiere da, nur eines ist mit einem Zug
  // erreichbar. Die beiden anderen stehen auf typischen Verwechslungsfeldern: Turm schräg, Läufer gerade, Dame im
  // Springerabstand, Springer daneben oder zwei Felder geradeaus, König zwei Felder weit, oder hinter einer Kiste.
  // Wer rät, besteht mit etwa 2 % Wahrscheinlichkeit (5 von 6 bei 1/3 je Aufgabe).
  const KOEDER = {
    r: [[1, 1], [1, -1], [-1, 1], [-1, -1], [2, 2], [2, -2], [-2, 2], [-2, -2]],
    b: [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]],
    q: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]],
    n: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]],
    k: [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [2, -2], [-2, 2], [-2, -2], [2, 1], [1, 2], [-2, 1], [-1, 2], [2, -1], [1, -2], [-2, -1], [-1, -2]]
  };
  function bossAufgabe(type) {
    const auf = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
    if (type === 'p') {
      // Lehrkraft 11.12.: In Kapitel 1 nur Ziehen, kein Schlagen – der Bauer geht geradeaus (vom Anfangsfeld auch zwei Felder).
      // Ein Fisch ist erreichbar, die anderen stehen schräg vorn, hinter dem Bauern oder zu weit weg.
      const f = Math.floor(rnd() * 8), r = rnd() < .5 ? 1 : 2 + Math.floor(rnd() * 4), start = r * 8 + f;
      const geht = soloMoves('p', start, new Set(), new Set()), goal = r === 1 && rnd() < .6 ? start + 16 : start + 8;
      const kand = [[0, -1], [0, 3], [0, 2], [-1, 1], [1, 1], [-1, 0], [1, 0]].filter(([df, dr]) => auf(f + df, r + dr)).map(([df, dr]) => start + dr * 8 + df);
      const koeder = shuffle(kand.filter(q => !geht.includes(q)));
      return { type, start, goal, goalKind: 'fish', walls: [], mice: [], fische: shuffle([goal, koeder[0], koeder[1]]), text: 'Welchen Fisch fängt der Bauer?' };
    }
    for (let tries = 0; tries < 2000; tries++) {
      const start = Math.floor(rnd() * 64);
      const walls = new Set(); while (walls.size < 3) { const w = Math.floor(rnd() * 64); if (w !== start) walls.add(w); }
      const ts = soloMoves(type, start, walls, new Set());
      if (ts.length < 3) continue;
      const far = ts.filter(t => Math.max(Math.abs((t & 7) - (start & 7)), Math.abs((t >> 3) - (start >> 3))) >= 2);
      const goal = pick(type === 'k' || type === 'n' || !far.length ? ts : far);
      // Köder: Verwechslungsfelder und Felder hinter einer Kiste (auf der Linie, aber versperrt)
      const frei = q => q !== start && q !== goal && !walls.has(q) && !ts.includes(q);
      const verwechselt = KOEDER[type].map(([df, dr]) => [(start & 7) + df, (start >> 3) + dr]).filter(([f, r]) => auf(f, r)).map(([f, r]) => r * 8 + f).filter(frei);
      const hinterKiste = type === 'r' || type === 'b' || type === 'q' ? soloMoves(type, start, new Set(), new Set()).filter(frei) : [];
      const pool = shuffle([...new Set(verwechselt.concat(hinterKiste))]);
      if (pool.length < 2) continue;
      return { type, start, goal, goalKind: 'fish', walls: [...walls], mice: [], fische: shuffle([goal, pool[0], pool[1]]), text: `Welchen Fisch fängt ${DER[type]}?` };
    }
  }

  TYPES.boss = (ctx, st) => {
    const b = ctx.board;
    const order = shuffle(['r', 'b', 'q', 'k', 'n', 'p']);
    // Prüfung (seit 1.12.2026): Der erste Zug zählt, 5 von 6 richtig zum Bestehen
    let k = 0, T, busy = false;
    const results = [];
    ctx.score(results, order.length);
    const NACH = { r: ['k1-turm1'], b: ['k1-laeufer1'], q: ['k1-dame1'], k: ['k1-koenig1'], n: ['k1-springer1', 'k1-springer2'], p: ['k1-bauer1'] };
    const gen = bossAufgabe;
    function draw() {
      const items = {}; T.walls.forEach(s => items[s] = 'wall'); T.mice.forEach(s => items[s] = 'mouse'); (T.fische || []).forEach(s => items[s] = 'fish');
      b.set({ pieces: [{ id: k + 1, p: T.type.toUpperCase(), sq: T.start }], items, marks: {} });
      b.select(T.start);
    }
    function load() { T = gen(order[k]); ctx.counter(`${k + 1}/6`); busy = false; draw(); ctx.say(T.text); }
    function next() { k++; if (k < order.length) load(); else examEnd(ctx, st, { results, nachtraining: NACH, bossText: 'Kapitel 1 geschafft!' }); }
    async function miss(text) {
      ctx.klang?.(3);
      busy = true; ctx.say(text, 'bad');
      results.push({ ok: false, art: T.type }); ctx.score(results, order.length);
      if (!await ctx.wait(1500)) return;
      draw(); b.arrow(T.start, T.goal, 'good', 2200); ctx.say('So wäre es gegangen. Weiter mit der nächsten Figur.');
      if (!await ctx.wait(2400)) return;
      next();
    }
    ctx.select(sq => !busy && sq === T.start, null, () => busy ? -1 : T.start);
    b.on('move', (from, to) => {
      if (busy || from !== T.start) return;
      const legal = soloMoves(T.type, T.start, new Set(T.walls), new Set(T.mice));
      if (!legal.includes(to)) { b.arrow(from, to, 'bad', 1500); miss(`So zieht ${DER[T.type]} nicht.`); return; }
      const items = { ...b.state?.items }; if (to === T.goal) delete items[to]; // der gefangene Fisch verschwindet
      b.set({ pieces: [{ id: k + 1, p: T.type.toUpperCase(), sq: to }], items });
      if (to !== T.goal) { miss(T.goalKind === 'fish' ? 'Der Zug geht, aber da ist kein Fisch.' : 'Das ist keine Maus.'); return; }
      busy = true; ctx.say('Richtig!', 'good');
      ctx.klang?.(8); results.push({ ok: true }); ctx.score(results, order.length);
      ctx.later(next, 800);
    });
    ctx.buttons({});
    load();
    ctx.say(st.intro);
    ctx.later(() => { if (!busy) ctx.say(T.text); }, 2500);
  };

  // Für Tests und spätere Kapitel
  // Lehrkraft 12.12.: kurze Ausrufe hörbar machen („Angriff!“, „Schach!“), vorerst mit der Gerätestimme, später echte Aufnahmen
  function ruf(text) { if (!canSpeak) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 1.05; u.pitch = 1.2; const v = speechSynthesis.getVoices().find(x => /^de/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { } }
  window.CatAttack = { weltNeu, weltGezeigt, amOrt, kulisse: (ci, st) => (ci === 0 ? KULISSE_K1[st.id] || KULISSE[st.typ] || '' : ''), rekord, fischRekord, kapitelDavor: ci => kapitelDavor(ci), sperrText, turniertorOffen, sternGeschafft, STERN_IDS: STERN.map(c => c.id), ORT_SYMBOL, intern: { startBilder, demoOffen, demoGesehen: st => !!seen(demoKey(st)) || starsOf(st.id) > 0, stationsNummer, unlocked, uebersprungen, freiwillig, showScene, seen, markSeen, kapitelGold, goldFehlt, goldText, sterneKapitel, ALLE_FREI, TEST }, showZimmer, showStart, showScene, showWahl, showRegal, naechsteStation, namensschild, ORDEN, pruefeStand, ruf, kapitelGeschafft, kapitelOffen, bossAufgabe, pfeilDeckel, fischKonto, fischAusgeben, VERSUCHE, showDruck, kannListe, examEnd, startTraining, findStation, kurz, trainingsplan, logResult, progress: () => progress, quizResult, NAME, DER, pick, shuffle, S, TYPES, playBoard, plan, genCollect, fixedRound, targets, playGame, demoPiece, openStation, showHome, store, starsOf, KAPITEL, PARKPLATZ: PARK };
  // Kein versehentliches Zoomen beim Spielen (Lehrkraft 28.12.), siehe touch-action in style.css. Safari meldet zwei Finger zusätzlich als „gesture“.
  {
    const H = document.documentElement, V = window.visualViewport, erlaubt = () => (V && V.scale > 1.02) || !!document.querySelector('#lehrkraft-bereich');
    const stand = () => { H.classList.toggle('gezoomt', !!V && V.scale > 1.02); H.classList.toggle('darf-zoomen', !!document.querySelector('#lehrkraft-bereich')); };
    if (V) V.addEventListener('resize', stand);
    document.addEventListener('touchstart', stand, { passive: true, capture: true }); document.addEventListener('pointerup', () => setTimeout(stand, 60), { passive: true });
    ['gesturestart', 'gesturechange'].forEach(n => document.addEventListener(n, e => { if (!erlaubt()) e.preventDefault(); }, { passive: false }));
    document.addEventListener('dblclick', e => { if (!erlaubt()) e.preventDefault(); }, { passive: false });
  }
  // Startseite nur beim allerersten Start (oder mit ?start zum Ansehen); automatische Tests ohne Animationen beginnen wie bisher mit der Kätzchenwahl
  if (window.STARTSEITE && Element.prototype.animate && (!katze() || /[?&]start\b/.test(location.search))) showStart(); else showZimmer();
})();
