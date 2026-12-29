// Gemalte Stationssteine auf der Karte (Lehrkraft und Johannes 25.12.2026). Alle Länder von Kapitel 1.
// Neues Bild einsetzen: bilder/<bild>.webp ersetzen (transparent, Motiv steht unten auf, ohne eigenen Schatten, ohne Nummer) und unten STAND hochzählen.
// Liste aller Motive: docs/STATIONSBILDER.md
//   breite = Breite des Bildes, seite = Höhe : Breite des Bildes. Maß ist der frühere runde Stein (1 = ein Stein breit).
(function () {
  const STAND = 7;
  const neu = (name, breite = 1.12) => ({ bild: 'station-' + name, breite, seite: 1 }), alt = (bild, b, h, breite = 1.32) => ({ bild, breite, seite: h / b, stand: 'neu1' });
  window.STATIONSBILDER = {
    an: true, laender: ['Turm-Land', 'Läufer-Land', 'Damen-Land', 'Königs-Land', 'Springer-Wiese', 'Bauern-Feld', 'Dorfplatz'], stand: STAND, sterne: 0.9, bonus: 0.9,
    bilder: {
      // Neue Bilder: Kreis 1 -> Sockel 0,75 breit (25 % kleiner); die übrigen füllen so viel Fläche wie ein 22 % kleinerer Kreis
      ...Object.fromEntries([['k1-turm1', 'turm'], ['k1-laeufer1', 'laeufer'], ['k1-dame1', 'dame'], ['k1-koenig1', 'koenig'], ['k1-springer1', 'springer'], ['k1-bauer1', 'bauer']]
        .flatMap(([id, f]) => [['demo:' + id, neu(f + '-vorfuehrung', 0.98)], [id, neu(f + '-fische')]])),
      'k1-bauer1': neu('bauer-fische', 1), // hochkant eng untereinander
      'k1-turm1b': neu('turm-kisten'), 'k1-laeufer1b': neu('laeufer-kisten'), 'k1-dame1b': neu('dame-kisten'), 'k1-koenig1b': neu('koenig-kisten'),
      'k1-springer-parken': neu('springer-parken', 1.12),
      'demo:k1-bauer-stopp': neu('bauer-blockiert', 0.98), 'k1-bauer-stopp': neu('bauer-hindernis'), 'k1-bauer3': neu('bauer-dame'),
      'k1-aufstellung': neu('grundstellung', 1.12), 'k1-boss': neu('pruefung-k1', 1.25),
      // Bilder von Johannes: 12 % kleiner als bisher (1,5 -> 1,32; Labyrinthe und Thron 1,62 -> 1,426)
      'k1-turm-farbroller': alt('karte-putz', 300, 226), 'k1-laeufer-disco': alt('karte-disco', 300, 226), 'k1-springer2': alt('karte-ziel', 300, 226), 'k1-pferderennen': alt('karte-renn', 300, 226),
      'k1-turm-lab': alt('karte-hecke', 320, 237, 1.426), 'k1-laeufer-lab': alt('karte-hecke', 320, 237, 1.426), 'k1-dame2': alt('karte-hecke', 320, 237, 1.426), 'k1-koenig3': alt('karte-hecke', 320, 237, 1.426),
      'k1-dame2d': alt('karte-hecke-nacht', 320, 226, 1.426), 'k1-koenig-thron': alt('karte-thron', 305, 247, 1.426)
    }
  };
})();
