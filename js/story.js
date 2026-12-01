// ===== Geschichte: Szenen am Kapitelanfang, vor der Prüfung und am Kapitelende =====
// Jede Szene: 2–3 Bilder mit Sprechblase. `bild` ist der feste Dateiname (bilder/<bild>.png, später aus Scenario),
// `motiv` beschreibt das Bild für die Grafikliste. Kein Text im Bild – der Text steht in der Sprechblase.
// Seit 1.12.2026 roter Faden: das Große Katzenturnier. Jede Kapitelprüfung gibt einen Stempel im Turnierpass.
window.SPRECHER = {
  mira: { name: 'Meisterin Mira', kurz: 'M', farbe: '#7a6a9e', bild: 'kopf-mira' },
  baron: { name: 'Baron von Schnurr', kurz: 'B', farbe: '#a0673a', bild: 'kopf-baron' },
  koenigin: { name: 'Königin Samtpfote', kurz: 'K', farbe: '#b08a2e', bild: 'kopf-koenigin' }
};
window.STORY = {
  k1: {
    start: [
      { bild: 'k1-start-1', sprecher: 'mira', motiv: 'Ankunft im Katzendorf: kleine Häuser, überall Katzen an Schachbrettern; Mira (alte Katze, Brille, Schal) begrüßt die neue Katze', text: 'Willkommen im Katzendorf! Hier spielt jede Katze Schach. Ich bin Meisterin Mira.' },
      { bild: 'k1-start-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein großes Plakat am Dorfplatz: Pokal über einem Schachbrett, viele Katzen davor (Plakat ohne Schrift)', text: 'Siehst du das Plakat? Bald ist das Große Katzenturnier. Mitspielen darf, wer in jedem Ort des Katzenlands einen Stempel für seinen Turnierpass sammelt.' },
      { bild: 'k1-start-3', sprecher: 'mira', motiv: 'Mira hält einen Fisch hoch, auf dem Brett liegen Fische verteilt', text: 'Den ersten Stempel holst du dir hier. Aber zuerst: Der Wind hat meine Fische übers Brett geweht! Hilfst du mir? Jede Figur zieht anders, so lernst du sie kennen.' }
    ],
    vorPruefung: [
      { bild: 'k1-baron-1', sprecher: 'baron', motiv: 'Baron von Schnurr (eingebildeter Adelskater, Monokel, Weste) taucht hochnäsig auf', text: 'Na so was, ein Neuling! Ich bin Baron von Schnurr. Das Große Turnier gewinne natürlich ich, wie jedes Jahr.' },
      { bild: 'k1-baron-2', sprecher: 'baron', motiv: 'Der Baron zeigt mit der Pfote auf die neue Katze, grinst', text: 'Ich wette, du weißt nicht mal, wie ein Springer springt. Beweis es mir!' }
    ],
    ende: [
      { bild: 'k1-ende-1', sprecher: 'baron', motiv: 'Der Baron verschränkt beleidigt die Arme, Monokel rutscht', text: 'Pah! Anfängerglück. Beim nächsten Mal bin ich vorbereitet!' },
      { bild: 'k1-ende-2', sprecher: 'mira', motiv: 'Mira lächelt, im Hintergrund der Weg zum Hafen', text: 'Lass ihn reden. Du kennst jetzt alle Figuren, hier ist dein erster Stempel! Als Nächstes gehen wir zum Mäusehafen.' }
    ]
  },
  k2: {
    start: [
      { bild: 'k2-start-1', sprecher: 'mira', motiv: 'Hafen mit Booten, Fischer-Katzen, freche Mäuse huschen über Kisten', text: 'Das ist der Mäusehafen. Die Fischer-Katzen fangen hier Fische und manchmal auch freche Mäuse.' },
      { bild: 'k2-start-2', sprecher: 'mira', motiv: 'Mira erklärt an einem Brett auf einer Kiste', text: 'Im Schach heißt fangen: schlagen. Du ziehst auf das Feld einer fremden Figur und nimmst sie vom Brett.' },
      { bild: 'k2-start-3', sprecher: 'mira', motiv: 'Eine Katze balanciert am Steg, fast fällt sie ins Wasser', text: 'Die Fischer brauchen Hilfe: Freche Mäuse stehlen ihren Fang. Fang sie! Aber pass auf: Wer gierig schlägt, wird selbst geschlagen.' }
    ],
    vorPruefung: [
      { bild: 'k2-baron-1', sprecher: 'baron', motiv: 'Der Baron steht als Kapitän auf einem Boot', text: 'Da bist du ja wieder! Meine Matrosen warten schon auf dich.' },
      { bild: 'k2-baron-2', sprecher: 'baron', motiv: 'Der Baron zeigt auf seine Mannschaft', text: 'Mal sehen, ob du weißt, was sicher ist und was nicht!' }
    ],
    ende: [
      { bild: 'k2-ende-1', sprecher: 'baron', motiv: 'Der Baron sitzt nass auf dem Steg', text: 'Hmpf. Meine Matrosen waren heute müde.' },
      { bild: 'k2-ende-2', sprecher: 'mira', motiv: 'Mira und die neue Katze gehen Richtung einer großen Arena', text: 'Du schlägst klug und beschützt deine Figuren. Das ist Stempel Nummer zwei! Jetzt bist du bereit für die Katzenarena.' }
    ]
  },
  k3: {
    start: [
      { bild: 'k3-start-1', sprecher: 'mira', motiv: 'Große runde Arena mit Zuschauer-Katzen und Fahnen', text: 'Das ist die Katzenarena. Hier finden die Vorrunden des Großen Katzenturniers statt.' },
      { bild: 'k3-start-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein Brett ohne Könige', text: 'Noch kämpfen wir ohne König. Wer alle Figuren schlägt oder einen Bauern ganz nach hinten bringt, gewinnt.' },
      { bild: 'k3-start-3', sprecher: 'mira', motiv: 'Gegenüber sitzt eine gegnerische Katze am Brett', text: 'Meine Arena-Katzen brauchen jemanden zum Üben. Spielst du gegen sie? Jetzt zieht dein Gegner auch. Denk vor jedem Zug: Was hat er vor?' }
    ],
    vorPruefung: [
      { bild: 'k3-baron-1', sprecher: 'baron', motiv: 'Der Baron betritt die Arena, Zuschauer jubeln ihm zu', text: 'Die Vorrunde? Die habe ich noch nie verloren!' },
      { bild: 'k3-baron-2', sprecher: 'baron', motiv: 'Der Baron stellt seine Figuren auf', text: 'Meine beste Truppe gegen deine! Jetzt zeige ich dir, wie ein Baron kämpft.' }
    ],
    ende: [
      { bild: 'k3-ende-1', sprecher: 'baron', motiv: 'Der Baron starrt fassungslos aufs Brett', text: 'Das ... das war das erste Mal! Wie hast du das gemacht?' },
      { bild: 'k3-ende-2', sprecher: 'mira', motiv: 'Mira zeigt auf ein Schloss mit Krone auf dem Tor', text: 'Du hast die Vorrunde geschafft, Stempel Nummer drei! Jetzt darfst du an den Königshof. Dort wartet die wichtigste Figur.' }
    ]
  },
  k4: {
    start: [
      { bild: 'k4-start-1', sprecher: 'koenigin', motiv: 'Thronsaal, Königin Samtpfote (elegante Katze mit Krone) begrüßt die neue Katze', text: 'Willkommen am Königshof, junge Katze! Ich bin Königin Samtpfote und lade jedes Jahr zum Großen Katzenturnier ein. Hier dreht sich alles um den König.' },
      { bild: 'k4-start-2', sprecher: 'mira', motiv: 'Mira neben einem König auf dem Brett, ein Pfeil zeigt auf ihn', text: 'Wird der König angegriffen, heißt das Schach. Dann muss er sofort gerettet werden.' },
      { bild: 'k4-start-3', sprecher: 'mira', motiv: 'Wachen-Katzen stehen schützend um einen König', text: 'Die Königin bittet um Hilfe: Ihre Wachen sollen lernen, den König zu beschützen. Zeig ihnen, wie man Schach gibt und wie man den König rettet!' }
    ],
    vorPruefung: [
      { bild: 'k4-baron-1', sprecher: 'baron', motiv: 'Der Baron verbeugt sich übertrieben vor der Königin', text: 'Mein König steht immer sicher! Den kriegst du nie.' },
      { bild: 'k4-baron-2', sprecher: 'baron', motiv: 'Der Baron grinst listig', text: 'Aber deinen König werde ich jagen. Pass gut auf!' }
    ],
    ende: [
      { bild: 'k4-ende-1', sprecher: 'baron', motiv: 'Der Baron springt empört auf, Monokel fällt heraus', text: 'Schach? Mir? Das ist ja unerhört!' },
      { bild: 'k4-ende-2', sprecher: 'mira', motiv: 'Mira zeigt auf einen hohen Turm hinter dem Schloss', text: 'Gut gemacht, die Königin schenkt dir den vierten Stempel. Jetzt fehlt nur noch ein Schritt: das Matt. Wir steigen auf den Mattturm.' }
    ]
  },
  k5: {
    start: [
      { bild: 'k5-start-1', sprecher: 'mira', motiv: 'Hoher Turm mit Wendeltreppe, oben eine Fahne', text: 'Das ist der Mattturm. Ganz oben lernt man das Wichtigste im Schach.' },
      { bild: 'k5-start-2', sprecher: 'mira', motiv: 'Mira zeigt einen umgekippten König auf dem Brett', text: 'Matt heißt: Der König steht im Schach und kann sich nicht mehr retten. Dann ist die Partie gewonnen.' },
      { bild: 'k5-start-3', sprecher: 'mira', motiv: 'Treppenstufen, auf jeder liegt ein kleines Schachbrett', text: 'Auf jeder Stufe versperrt ein Rätsel den Weg. Hilf mir hinauf: Finde den Zug, der matt setzt!' }
    ],
    vorPruefung: [
      { bild: 'k5-baron-1', sprecher: 'baron', motiv: 'Der Baron wartet oben auf der Turmspitze, Wind im Fell', text: 'Ganz oben treffen wir uns wieder! Diesmal setze ICH dich matt.' },
      { bild: 'k5-baron-2', sprecher: 'baron', motiv: 'Der Baron hält sechs Rätselkarten hoch', text: 'Sechs Rätsel. Wer sie löst, bekommt den Stempel vom Mattturm. Das schaffst du nie!' }
    ],
    ende: [
      { bild: 'k5-ende-1', sprecher: 'baron', motiv: 'Der Baron reicht der neuen Katze die Pfote', text: 'Matt ... ich bin matt. Weißt du was? Du bist richtig gut. Wir sehen uns beim Turnier!' },
      { bild: 'k5-ende-2', sprecher: 'mira', motiv: 'Mira hängt der neuen Katze eine Medaille um', text: 'Für dich: die Mattmedaille und der fünfte Stempel! Jetzt kannst du eine ganze Partie gewinnen.' },
      { bild: 'k5-ende-3', sprecher: 'mira', motiv: 'Blick vom Turm auf einen bunten Fischmarkt in der Ferne', text: 'Dein Turnierpass ist schon halb voll. Bald geht die Reise weiter, zum großen Fischmarkt!' }
    ]
  }
};
