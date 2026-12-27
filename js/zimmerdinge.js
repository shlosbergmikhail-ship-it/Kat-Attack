// Dinge, die dem Kätzchen gehören (Lehrkraft 27.12.: „mehr Charakter durch die Dinge, die dem kleinen Kätzchen gehören“):
// zwei selbst gemalte Bilder an der Wand und ein Wollknäuel. Als Kinderzeichnung mit Buntstift, darum mit Absicht krumm.
(function () {
  const FELL = { rot: ['#e8832e', '#a94a12'], grau: ['#8b97a5', '#4f5b69'], sw: ['#3a3a40', '#1d1d22'], creme: ['#f0d3a4', '#c08a4a'] };
  const stift = (d, f, b = 4) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const blatt = (cls, inhalt, tesa) => `<svg class="zi-blatt ${cls}" viewBox="0 0 120 140" aria-hidden="true"><path d="M5 8 114 4 117 133 8 137Z" fill="#fffaf0" stroke="#4a2208" stroke-width="2.5" stroke-linejoin="round"/>${inhalt}<path d="${tesa}" fill="#f4d98a" opacity=".85" stroke="#b98f3a" stroke-width="1"/></svg>`;
  // „Ich gewinne den Pokal“: das eigene Kätzchen in seiner Fellfarbe, mit Sonne und viel zu großem Pokal
  function traum(v) {
    const [f, d] = FELL[v.id] || FELL.rot, kritzel = (x, y) => stift(`M${x - 13} ${y - 8} ${x + 9} ${y - 13} ${x - 14} ${y - 1} ${x + 13} ${y - 5} ${x - 13} ${y + 7} ${x + 13} ${y + 3} ${x - 8} ${y + 13} ${x + 9} ${y + 11}`, f, 4.5);
    return blatt('traum', stift('M13 122C30 117 45 124 62 119S95 122 109 116M18 128 24 119M44 127 48 118M88 126 92 117', '#6fae4a')
      + stift('M97 23a9 9 0 1 1-2-4M97 6l1-6M112 22l6-1M108 34l5 5M84 33l-5 4', '#f2b21c', 4.5).replace('M97 6l1-6', 'M97 11l1-3')
      + kritzel(38, 58) + stift('M22 47 23 33 33 42M44 41 53 31 55 47M21 55C20 73 56 74 56 54 54 39 24 39 21 55', d, 3.5) + stift('M31 54v1M45 53v1M33 62c4 5 9 5 12 0', '#2b1608', 4)
      + kritzel(38, 91) + stift('M28 74C18 92 24 110 38 110S56 92 48 74M29 109l-3 8M46 109l4 8M27 82 17 74M50 82 66 70M22 101C8 102 9 88 14 85', d, 3.5)
      + stift('M66 50C67 72 74 79 82 79S99 71 99 48ZM82 79 83 95M72 97 95 95M66 55C54 54 58 70 70 69M99 53C112 52 108 68 95 68', '#e0a012', 4.5) + stift('M74 55 90 53M75 62 91 60M78 69 88 68', '#f7cf4a', 5), 'M44 0 75-2 77 13 46 15Z');
  }
  // Der Baron, wie ihn das Kätzchen sieht: Zylinder, Riesenschnurrbart, Einglas, und rundherum gezackter Ärger
  const baron = () => blatt('baron', stift('M34 50 35 22 82 20 84 48M24 51 95 47M37 42 83 40M38 34 82 32M37 27 81 25', '#33303a', 5)
    + stift('M33 55C28 92 48 106 61 106S93 90 87 52', '#8f8a84', 4) + stift('M42 63 53 68M80 60 69 66', '#2b1608', 5) + stift('M49 74v1', '#2b1608', 6) + stift('M82 74a9 9 0 1 1-1-4M82 78c4 9 3 17 1 24', '#e0a012', 3.5) + stift('M73 74v1', '#2b1608', 5)
    + stift('M60 88C50 80 38 84 26 97c12 3 25 1 34-6 10 7 22 8 34 3-12-12-24-14-34-6', '#2b1608', 4.5) + stift('M48 104c7-6 17-6 24-1', '#c0392b', 4) + stift('M30 112 44 120 50 111 61 121 70 110 80 119 91 109', '#a3243b', 5)
    + stift('M14 28l6 9-8 4 8 8M104 26l-6 9 9 4-8 9', '#c0392b', 3.5), 'M42 1 72-3 74 12 45 15Z');
  const bilder = v => traum(v) + baron();
  const wolle = () => `<button type="button" class="zi-wolle" id="z-wolle" aria-label="Wollknäuel"><svg viewBox="0 0 150 90" aria-hidden="true"><path class="faden" d="M52 78C78 90 92 66 112 76S140 82 146 70" fill="none" stroke="#4a2208" stroke-width="6.5" stroke-linecap="round"/><path class="faden" d="M52 78C78 90 92 66 112 76S140 82 146 70" fill="none" stroke="#5b8fd0" stroke-width="3.5" stroke-linecap="round"/><g class="knaeuel"><circle cx="44" cy="46" r="36" fill="#5b8fd0" stroke="#4a2208" stroke-width="4"/><path d="M14 32C30 18 54 16 74 30M9 46C28 30 58 30 79 46M12 60C30 46 58 46 76 60M30 14C22 34 24 60 40 80M52 12C42 32 46 60 62 76" fill="none" stroke="#33619c" stroke-width="3.2" stroke-linecap="round"/><path d="M24 26c8-7 18-9 27-8" fill="none" stroke="#a9cbf2" stroke-width="4" stroke-linecap="round"/></g></svg></button>`;
  window.ZIMMERDINGE = { bilder, wolle };
})();
