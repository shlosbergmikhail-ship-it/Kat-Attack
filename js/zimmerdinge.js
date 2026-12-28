// Dinge, die dem Kätzchen gehören (Lehrkraft 27.12.: „mehr Charakter durch die Dinge, die dem kleinen Kätzchen gehören“):
// ein selbst gemaltes Bild an der Wand (28.12.: „nur eins“) und ein Wollknäuel. Als Kinderzeichnung mit Buntstift, darum mit Absicht krumm.
(function () {
  const FELL = { rot: ['#d9561f', '#7a2c0c'], grau: ['#f39a2d', '#4a2a18'], sw: ['#f6e6cd', '#4a2f22'], creme: ['#f0d3a4', '#c08a4a'], weiss: ['#ffffff', '#b9b0d8'], plauder: ['#3a3a40', '#1d1d22'] };
  const stift = (d, f, b = 4) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const blatt = (cls, inhalt, tesa, hoch = 150) => `<svg class="zi-blatt ${cls}" viewBox="0 0 120 ${hoch}" aria-hidden="true"><path d="M4 8 115 4 118 ${hoch - 7} 7 ${hoch - 3}Z" fill="#fffaf0" stroke="#4a2208" stroke-width="2.5" stroke-linejoin="round"/>${inhalt}<path d="${tesa}" fill="#f4d98a" opacity=".85" stroke="#b98f3a" stroke-width="1"/></svg>`;
  // „Ich gewinne den Pokal“: das eigene Kätzchen in seiner Fellfarbe, mit Sonne und viel zu großem Pokal
  function traum(v, name) {
    const [f, d] = FELL[v.id] || FELL.rot, kritzel = (x, y) => stift(`M${x - 13} ${y - 8} ${x + 9} ${y - 13} ${x - 14} ${y - 1} ${x + 13} ${y - 5} ${x - 13} ${y + 7} ${x + 13} ${y + 3} ${x - 8} ${y + 13} ${x + 9} ${y + 11}`, f, 4.5);
    return blatt('traum', stift('M12 124C26 119 44 126 68 120M18 131 24 121M44 130 48 121', '#6fae4a')
      + stift('M95 26a8 8 0 1 1-2-4M88 12v-2M102 26l5-1M98 36l4 4M77 35l-4 3M76 19l-4-3', '#f2b21c', 4.5)
      + kritzel(38, 58) + stift('M22 47 23 33 33 42M44 41 53 31 55 47M21 55C20 73 56 74 56 54 54 39 24 39 21 55', d, 3.5) + stift('M31 54v1M45 53v1M33 62c4 5 9 5 12 0', '#2b1608', 4)
      + kritzel(38, 91) + stift('M28 74C18 92 24 110 38 110S56 92 48 74M29 109l-3 8M46 109l4 8M27 82 17 74M50 82 66 70M22 101C8 102 9 88 14 85', d, 3.5)
      + stift('M66 50C67 72 74 79 82 79S99 71 99 48ZM82 79 83 95M72 97 95 95M66 55C54 54 58 70 70 69M99 53C112 52 108 68 95 68', '#e0a012', 4.5) + stift('M74 55 90 53M75 62 91 60M78 69 88 68', '#f7cf4a', 5) + baron() + schrift(name), 'M44 0 75-2 77 13 46 15Z', name ? 178 : 150);
  }
  // Der Spitzname, selbst dazugeschrieben (Lehrkraft 28.12.): jeder Buchstabe in einer anderen Buntstiftfarbe, ein bisschen krumm. Lange Namen werden kleiner.
  const esc = c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] || c;
  function schrift(name) {
    const b = [...(name || '')]; if (!b.length) return ''; const g = Math.min(33, 100 / (b.length * .52)), F = ['#d6402b', '#2f7fc1', '#3f9a45', '#e0890f', '#8a4fb0'];
    return `<text class="zi-name" x="61" y="${(157 + g * .32).toFixed(1)}" text-anchor="middle" font-size="${g.toFixed(1)}">` + b.map((c, i) => `<tspan fill="${F[i % F.length]}" dy="${i ? (i % 2 ? -g * .1 : g * .1).toFixed(1) : 0}">${esc(c)}</tspan>`).join('') + '</text>';
  }
  // … und klein in der Ecke der Baron, wie ihn das Kätzchen sieht: Zylinder, Riesenschnurrbart, Einglas, sehr verärgert
  const baron = () => `<g transform="translate(73 100) scale(.36)">` + stift('M34 50 35 22 82 20 84 48M24 51 95 47M37 42 83 40M38 34 82 32M37 27 81 25', '#33303a', 8)
    + stift('M33 55C28 92 48 106 61 106S93 90 87 52', '#8f8a84', 7) + stift('M42 63 53 68M80 60 69 66', '#2b1608', 7) + stift('M48 76v1M73 76v1', '#2b1608', 9) + stift('M83 75a10 10 0 1 1-1-4', '#e0a012', 5)
    + stift('M60 88C50 80 38 84 26 97c12 3 25 1 34-6 10 7 22 8 34 3-12-12-24-14-34-6', '#2b1608', 7) + stift('M12 28l6 9-8 4 8 8M106 26l-6 9 9 4-8 9', '#c0392b', 6) + '</g>';
  const bilder = (v, name) => traum(v, name);
  const wolle = frisch => `<button type="button" class="zi-wolle${frisch ? ' frisch' : ''}" id="z-wolle" aria-label="Wollknäuel"><svg viewBox="0 0 150 90" aria-hidden="true"><path class="faden" d="M52 78C78 90 92 66 112 76S140 82 146 70" fill="none" stroke="#4a2208" stroke-width="6.5" stroke-linecap="round"/><path class="faden" d="M52 78C78 90 92 66 112 76S140 82 146 70" fill="none" stroke="#5b8fd0" stroke-width="3.5" stroke-linecap="round"/><g class="knaeuel"><circle cx="44" cy="46" r="36" fill="#5b8fd0" stroke="#4a2208" stroke-width="4"/><path d="M14 32C30 18 54 16 74 30M9 46C28 30 58 30 79 46M12 60C30 46 58 46 76 60M30 14C22 34 24 60 40 80M52 12C42 32 46 60 62 76" fill="none" stroke="#33619c" stroke-width="3.2" stroke-linecap="round"/><path d="M24 26c8-7 18-9 27-8" fill="none" stroke="#a9cbf2" stroke-width="4" stroke-linecap="round"/></g></svg></button>`;
  // Ist das Schachcafé erreicht, dampft eine Tasse auf dem Tisch
  const tasse = () => '<svg class="tasse" viewBox="0 0 60 70" aria-hidden="true"><g class="dampf" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"><path d="M22 26c-6-6 6-9 0-17"/><path d="M34 24c-6-6 6-9 0-17"/></g><ellipse cx="29" cy="61" rx="25" ry="7" fill="#fffaf0" stroke="#4a2208" stroke-width="3"/><path d="M44 37c14-3 14 15-1 14" fill="none" stroke="#4a2208" stroke-width="8"/><path d="M44 37c14-3 14 15-1 14" fill="none" stroke="#c2553a" stroke-width="3.5"/><path d="M11 32h36c1 16-5 27-18 27S10 48 11 32Z" fill="#c2553a" stroke="#4a2208" stroke-width="3" stroke-linejoin="round"/><ellipse cx="29" cy="32" rx="18" ry="5.5" fill="#6b3a1c" stroke="#4a2208" stroke-width="3"/><path d="M18 41c0 5 1 8 4 12" fill="none" stroke="#e98a6c" stroke-width="3" stroke-linecap="round"/></svg>';
  window.ZIMMERDINGE = { bilder, wolle, tasse };
})();
