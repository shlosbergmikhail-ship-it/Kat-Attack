// Lädt die Module des Spiels in Node (ohne Browser), damit Prüfskripte dieselben Funktionen
// und Daten verwenden wie das Spiel. Aufruf: const K = require('./lade.js')(repoPfad)
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');

module.exports = function lade(repo) {
  const js = f => path.join(repo, 'js', f);
  const C = require(js('chess.js'));
  // Datendateien setzen window.XYZ = …; wir geben ihnen ein eigenes window
  const win = {};
  const ctx = vm.createContext({ window: win, console });
  for (const f of ['k5-daten.js', 'taktik-pools.js', 'k2-pools.js']) {
    const p = js(f);
    if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f });
  }
  const opt = f => { try { return require(js(f)); } catch (e) { return null; } };
  return {
    C,
    Mattbilder: opt('mattbilder.js'),
    Einkasten: opt('einkasten.js'),
    Taktik: opt('taktik.js'),
    K5DATEN: win.K5DATEN,
    TAKTIK_POOLS: win.TAKTIK_POOLS || win.TAKTIKPOOLS || win.TAKTIK,
    win
  };
};
