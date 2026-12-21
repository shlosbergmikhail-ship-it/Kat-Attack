// Sprechtexte und Rückmeldung am Partieende. Aufruf: node tests/test-dialoge.js
const assert = require('node:assert/strict');
global.window = { CatAttack: { TYPES: {} } };
require('../js/story.js');
require('../js/kompetenzen.js');
require('../js/content-k10.js');
require('../js/k10.js');
const { STORY, SPRECHER, ERINNERUNGEN, CatAttack: CA } = window;

const szenen = Object.values(STORY).flatMap(k => Object.values(k));
const bilder = szenen.flat();
const stimmen = new Set();
const ids = new Set();
function pruefe(id, wer, text) {
  assert.ok(SPRECHER[wer], id + ' hat keine bekannte Stimme');
  stimmen.add(wer);
  // Bei personalisierter Ansprache zählt der Name hier als ein Wort.
  const gesprochen = text.replace('{hallo}', 'Hallo, Mia! ');
  const n = gesprochen.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu)?.length || 0;
  assert.ok(n > 0 && n <= 18, id + ' hat ' + n + ' Wörter');
  assert.doesNotMatch(gesprochen, /[{}<>]/, id);
}
for (const p of bilder) {
  assert.ok(p.bild && !ids.has(p.bild), 'Fehlende oder doppelte Bild-ID ' + p.bild);
  ids.add(p.bild);
  pruefe(p.bild, p.sprecher, p.text);
  if (p.spaet) {
    assert.notEqual(p.text, p.spaet);
    pruefe(p.bild + ' (spät)', p.sprecher, p.spaet);
  }
}
for (const e of ERINNERUNGEN) pruefe(e.id, e.von, e.satz);
assert.equal(stimmen.size, Object.keys(SPRECHER).length);
assert.match(STORY.prolog.start[0].text, /^\{hallo\}/);
assert.deepEqual([szenen.length, ids.size, bilder.filter(p => p.spaet).length, ERINNERUNGEN.length], [51, 163, 7, 15]);
console.log('OK', stimmen.size, 'Stimmen, 51 Szenen, 163 Bild-IDs, 7 Alternativen, 15 Geschenke');

// Auch ein Remis erlaubt eine neue Partie. Es ist aber keine Niederlage.
async function rueckmeldung(st, result) {
  let onEnd, meldung;
  CA.playGame = (_, fen, opts) => { onEnd = opts.onEnd; };
  CA.TYPES.partie({
    bump() {}, buttons() {}, wait: async () => false,
    say: (text, art) => { meldung = { text, art }; }
  }, st);
  await onEnd({ result });
  return meldung;
}
(async () => {
  for (const st of window.KAPITEL10.stationen.filter(x => x.typ === 'partie')) {
    const remis = await rueckmeldung(st, 'd');
    assert.match(remis.text, /unentschieden/i);
    assert.match(remis.text, st.boss ? /Pokal/ : /weiter/);
    assert.doesNotMatch(remis.text, /verlor|gewonnen/);
    assert.notEqual(remis.art, 'bad');
    const verloren = await rueckmeldung(st, 'b');
    assert.match(verloren.text, /hat gewonnen.*wiederholen/);
  }
  const probe = await rueckmeldung({ gegner: 'mira' }, 'd');
  assert.match(probe.text, /Generalprobe/);
  assert.doesNotMatch(probe.text, /Pokal|Orden/);
  console.log('OK Remis und Niederlage in allen Turnierrunden, Remis bei der Generalprobe');
})().catch(err => { console.error(err); process.exitCode = 1; });
