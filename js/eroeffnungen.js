// Zwölf echte Eröffnungen (deutsche Notation). Genutzt von „Züge lesen/aufschreiben“ (notation-stationen.js) und für die
// ruhigen Stellungen in „Wer wird angegriffen?“ (tools/gen-k2-stellungen.js). Läuft im Browser (window.EROEFFNUNGEN) und in Node.
(function (root) {
  const LISTE = [
    ['Italienische Partie', 'e4 e5 Sf3 Sc6 Lc4 Lc5 c3 Sf6 d4 exd4 cxd4 Lb4+ Ld2 Lxd2+ Sbxd2 d5 exd5 Sxd5 Db3 Sce7 0-0 0-0 Tfe1 c6'],
    ['Schottische Partie', 'e4 e5 Sf3 Sc6 d4 exd4 Sxd4 Lc5 Le3 Df6 c3 Sge7 Lc4 0-0 0-0 Lb6 Sc2 d6'],
    ['Spanische Partie', 'e4 e5 Sf3 Sc6 Lb5 a6 Lxc6 dxc6 0-0 f6 d4 exd4 Sxd4 c5 Sb3 Dxd1 Txd1 Lg4 f3 Le6'],
    ['Damengambit', 'd4 d5 c4 e6 Sc3 Sf6 Lg5 Le7 e3 0-0 Sf3 Sbd7 Tc1 c6 Ld3 dxc4 Lxc4 Sd5 Lxe7 Dxe7 0-0 Sxc3 Txc3 e5'],
    ['Sizilianische Verteidigung', 'e4 c5 Sf3 d6 d4 cxd4 Sxd4 Sf6 Sc3 a6 Le2 e5 Sb3 Le7 0-0 0-0 Le3 Le6 f4 Dc7'],
    ['Französische Verteidigung', 'e4 e6 d4 d5 exd5 exd5 Ld3 Sc6 c3 Ld6 Sf3 Lg4 0-0 Sge7 Te1 Dd7 Sbd2 0-0'],
    ['Caro-Kann', 'e4 c6 d4 d5 Sc3 dxe4 Sxe4 Lf5 Sg3 Lg6 h4 h6 Sf3 Sd7 h5 Lh7 Ld3 Lxd3 Dxd3 e6'],
    ['Vierspringerspiel', 'e4 e5 Sf3 Sc6 Sc3 Sf6 Lb5 Lb4 0-0 0-0 d3 d6 Lg5 Lxc3 bxc3 De7 Te1 Sd8'],
    ['Londoner System', 'd4 d5 Lf4 Sf6 e3 e6 Sf3 Ld6 Lg3 0-0 Ld3 c5 c3 Sc6 Sbd2 b6 Se5 Lb7'],
    ['Skandinavische Verteidigung', 'e4 d5 exd5 Dxd5 Sc3 Da5 d4 Sf6 Sf3 Lf5 Lc4 e6 Ld2 c6 De2 Lb4 0-0-0 Sbd7'],
    ['Philidor-Verteidigung', 'e4 e5 Sf3 d6 d4 exd4 Sxd4 Sf6 Sc3 Le7 Lc4 0-0 0-0 c6 Lb3 Sbd7 Lf4 Sc5'],
    ['Englische Eröffnung', 'c4 e5 Sc3 Sf6 Sf3 Sc6 g3 d5 cxd5 Sxd5 Lg2 Sb6 0-0 Le7 d3 0-0 Le3 Le6']
  ].map(([name, z]) => ({ name, zuege: z.split(' ') }));
  if (typeof module !== 'undefined' && module.exports) module.exports = LISTE; else root.EROEFFNUNGEN = LISTE;
})(typeof window !== 'undefined' ? window : globalThis);
