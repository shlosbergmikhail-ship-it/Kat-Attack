// ===== Kapitel 5: Matt in 1 (Rohbau) =====
// Neugewichtung vom 6.12.2026 (Entscheidung der Lehrkraft): Ziel von Kapitel 5 ist, eine ganze Partie selbstständig zu
// spielen und König und Dame gegen König sicher zu verwerten. Pflichtweg (12 Stationen und Prüfung):
// Fluchtfelder · Grundreihenmatt, Treppenmatt, Todeskuss · Matt in 1, Teil 1 und 2 · Matt, Patt oder Schach · Vorsicht, Patt!
// · Damenmatt 1 bis 3 und Damenmatt allein · Prüfung in zwei Teilen (Matt in 1, dann Damenmatt ohne Hilfe).
// Bonus: Welches Mattbild?, Matt in 1 Teil 3, Unterverwandlung als Mattmotiv, Partien nachspielen, Schachpfad für Starke.
// Das Turmmatt steht ganz in Kapitel 10. Die Regel, dass ein Bauer sich in Dame, Turm, Läufer oder Springer verwandelt,
// lehren Kapitel 1 und die Notation in Kapitel 4; in jeder ganzen Partie wählt das Kind die Figur selbst.
// Stationskennungen bleiben, gespeicherte Sterne bleiben gültig. Die Prüfung zieht nur Aufgaben, die mit dem Stoff lösbar sind.
window.KAPITEL5 = {
  id: 'k5', ueberspringen: true, titel: 'Kapitel 5', name: 'Der Mattturm', untertitel: 'Matt in 1 und Damenmatt',
  stationen: [
    // Lehrkraft 12.12.: Matt harmonisch einführen – erst verstehen (Was ist Matt?), dann setzen, dann vom Patt abgrenzen, dann Damenmatt
    { id: 'k5-flucht', titel: 'Wo kann der König hin?', gruppe: 'Erdgeschoss: Was ist Matt?', typ: 'flight', runden: 6, demo: true,
      intro: 'Der schwarze König steht im Schach und muss weg. Tippe alle Felder an, auf die er fliehen darf. Aufgepasst: Manche freien Felder sind angegriffen, dort stünde er wieder im Schach.' },
    { id: 'k5-matt-schach', titel: 'Matt oder nur Schach?', gruppe: 'Erdgeschoss: Was ist Matt?', typ: 'pattquiz', arten: ['matt', 'schach'], runden: 6, demo: true, einstieg: ['matt', 'schach'], mattCheck: 3,
      intro: 'Erinnerst du dich an die drei Rettungswege? Wegziehen, schlagen, dazwischenstellen. Hilft keiner davon, ist es Matt. Hilft einer, ist es nur Schach. Schwarz ist am Zug: Was ist es?' },
    { id: 'k5-grundreihe', titel: 'Grundreihenmatt', gruppe: '1. Stock: Matt setzen', typ: 'mate', motiv: 'grundreihe', anzahl: 3, demo: true,
      intro: 'Grundreihenmatt: Der König hat sich hinter seinen eigenen Bauern versteckt. Doch jetzt versperren sie ihm den Fluchtweg. Kommt ein Turm oder die Dame auf die letzte Reihe, ist er matt.' },
    { id: 'k5-treppe', titel: 'Treppenmatt', gruppe: '1. Stock: Matt setzen', typ: 'mate', motiv: 'treppe', anzahl: 3, demo: true,
      intro: 'Treppenmatt: Ein Turm sperrt die Reihe vor dem König, der andere setzt auf der Randreihe matt, wie zwei Stufen einer Treppe. Erst mit zwei Türmen, zum Schluss hilft die Dame.' },
    { id: 'k5-kuss', titel: 'Todeskuss', gruppe: '1. Stock: Matt setzen', typ: 'mate', motiv: 'kuss', anzahl: 3, demo: true,
      intro: 'Todeskuss (auch Kussmatt genannt): Die Dame stellt sich direkt vor den König. Sie muss beschützt sein, sonst schlägt er sie. Zuerst beschützt sie dein König, danach eine andere Figur.' },
    { id: 'k5-pfad1-1', titel: 'Matt in 1 aus dem Schachpfad', gruppe: '1. Stock: Matt setzen', typ: 'mate', uebung: true,
      liste: ['4k3/8/4K3/8/8/8/R7/8', '4k3/7R/8/8/8/3K4/8/R7', '5k2/p7/5K2/8/8/8/Q7/8', '5qk1/Q7/6K1/8/8/8/8/8', 'kr6/7Q/1P6/8/2K5/8/8/8', '6k1/5ppp/8/8/8/6P1/5PK1/R7', 'kbK5/p7/pP6/8/8/8/8/8', 'R7/8/8/8/8/5K2/7p/6k1', '8/kppN4/8/8/8/1P6/1KP5/2R5', '4k3/7R/3KN3/8/8/8/8/q7'],
      intro: 'Echte Aufgaben aus dem Schachpfad. Schau zuerst: Welche Felder hat der schwarze König noch? Dann finde das Matt in einem Zug!' },
    { id: 'k5-erstickt', titel: 'Ersticktes Matt', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true, motiv: 'erstickt', anzahl: 4, stufen: [1, 1, 2, 3],
      intro: 'Ersticktes Matt: Der König ist von seinen eigenen Figuren eingesperrt. Nur der Springer kann ihn jetzt noch erreichen.' },
    { id: 'k5-mehr', titel: 'Matt in 1 für Starke', gruppe: '1. Stock: Matt setzen', typ: 'mate', bonus: true, zufall: 10, stark: true, extra: ['4qrk1/5ppp/8/8/8/6P1/1Q4K1/B7', '1N3rk1/5p2/1Q3Bp1/8/8/8/6K1/7R', 'k1b5/p2R4/1pN5/8/8/1K6/8/8', '6k1/5p1p/1r4N1/8/8/1P2P2q/1Q3P1P/6K1', '5rk1/5N1p/6p1/8/8/8/6K1/B7'],
      intro: 'Für Starke: zehn Aufgaben aus dem ganzen Schachpfad, jedes Mal andere, auch mit vielen Figuren. Steht „Profi-Aufgabe“ dabei, braucht sie einen Trick aus einem späteren Kapitel. Der Tipp-Knopf hilft.' },
    { id: 'k5-erkennen', titel: 'Matt, Patt oder nur Schach?', gruppe: '2. Stock: Matt oder Patt?', typ: 'pattquiz', arten: ['matt', 'patt', 'schach', 'keins'], runden: 10, demo: true, einstieg: ['matt', 'schach', 'patt', 'keins'], schau: ['patt'],
      intro: 'Jetzt kommt etwas Neues: das Patt. Der König steht NICHT im Schach, aber Schwarz kann gar nicht ziehen. Dann ist es unentschieden! Manchmal ist es auch nichts davon: Dann kann Schwarz ganz normal weiterziehen. Schwarz ist am Zug: Was ist es?' },
    { id: 'k5-pattfalle', titel: 'Vorsicht, Patt!', gruppe: '2. Stock: Matt oder Patt?', typ: 'pattfalle', anzahl: 5,
      intro: 'Hier kannst du matt setzen. Aber ein Zug sieht gut aus und ist trotzdem nur Patt. Lass dich nicht reinlegen!' },
    { id: 'k5-damen-1', titel: 'Damenmatt 1: Mach den Käfig kleiner!', gruppe: 'Turmspitze: Damenmatt', typ: 'mattlehrgang', phase: 'Q1', hilfen: ['voll', 'kasten'],
      intro: 'König und Dame gegen König: Damit gewinnst du eine ganze Partie, wenn nur noch wenige Figuren übrig sind. Wir lernen es in drei Phasen. Phase 1: Die Dame kastet den König ein und drängt ihn an den Rand. Mira zeigt dir zuerst, wie es geht.' },
    { id: 'k5-damen-2', titel: 'Damenmatt 2: Stopp! Nicht zu eng!', gruppe: 'Turmspitze: Damenmatt', typ: 'mattlehrgang', phase: 'Q2', hilfen: ['voll', 'kasten'],
      intro: 'Phase 2: Der König steht am Rand. Die Dame macht den Kasten kleiner, bis er nur noch zwei Felder hat. Dann Stopp, denn noch enger wäre Patt.' },
    { id: 'k5-damen-3', titel: 'Damenmatt 3: Hol Verstärkung!', gruppe: 'Turmspitze: Damenmatt', typ: 'mattlehrgang', phase: 'Q3', hilfen: ['voll', 'kasten'],
      intro: 'Phase 3: Die Dame hält den König fest. Dein König kommt dazu und hilft beim Matt, zum Beispiel beim Todeskuss.' },
    { id: 'k5-damenmatt', titel: 'Damenmatt allein: Setz matt!', gruppe: 'Turmspitze: Damenmatt', typ: 'mattlehrgang', phase: 'Q', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: einkasten, an den Rand drängen, König holen, matt. Erst mit goldenem Kasten, dann ganz ohne Hilfe. So kommt es auch in der Prüfung.' },
    { id: 'k5-boss', titel: 'Prüfung des Mattturms', gruppe: 'Prüfung', typ: 'mattturm', boss: true,
      intro: 'Die Prüfung hat zwei Teile. Teil 1: vier Matt-in-1-Aufgaben, ohne Tipps, der erste Zug zählt; mit 3 richtigen ist er bestanden. Teil 2: König und Dame gegen König, ohne Hilfe; setz innerhalb von 50 Zügen matt, ohne Patt. Wer einen Teil schon bestanden hat, muss ihn nicht noch einmal machen.' }
  ]
};
