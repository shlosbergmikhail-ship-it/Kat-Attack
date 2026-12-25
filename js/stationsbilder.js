// Gemalte Stationssteine auf der Karte (Lehrkraft und Johannes 25.12.2026). Zuerst das Turm-Land als Musterland.
// Neues Bild einsetzen: bilder/<bild>.webp ersetzen (transparent, Motiv steht unten auf, ohne eigenen Schatten, ohne Nummer) und unten STAND hochzählen.
// Weiteres Land umstellen: Namen bei `laender` ergänzen und seine Steine eintragen. Liste aller Motive: docs/STATIONSBILDER.md
//   breite = Breite des Bildes, seite = Höhe : Breite des Bildes. Maß ist der frühere runde Stein (1 = ein Stein breit).
(function () {
  const STAND = 1;
  window.STATIONSBILDER = {
    an: true, laender: ['Turm-Land'], stand: STAND, sterne: 0.9, bonus: 0.9,
    bilder: {
      'demo:k1-turm1': { bild: 'station-turm-vorfuehrung', breite: 0.98, seite: 1 },   // Kreis 1 -> Sockel 0,75 breit (25 % kleiner)
      'k1-turm1': { bild: 'station-turm-fische', breite: 1, seite: 1 },                // Motiv füllt so viel Fläche wie ein 22 % kleinerer Kreis
      'k1-turm1b': { bild: 'station-turm-kisten', breite: 1, seite: 1 },
      'k1-turm-farbroller': { bild: 'karte-putz', breite: 1.32, seite: 226 / 300 },    // 1,5 -> 12 % kleiner
      'k1-turm-lab': { bild: 'karte-hecke', breite: 1.426, seite: 237 / 320 }          // 1,62 -> 12 % kleiner
    }
  };
})();
