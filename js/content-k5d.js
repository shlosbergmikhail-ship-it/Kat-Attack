// ===== Kapitel 7 (neu, Lehrkraft 12.12.2026): Das Damenschloss – Damenmatt =====
// König und Dame gegen König, bis das Kind es sicher beherrscht: Todeskuss (wird im Damenmatt gebraucht), Phase 1 mit
// Käfiglinien, dann Patt (erst hier, wo es wirklich droht), Phase 2 mit den zwei grünen Feldern, Phase 3 mit dem Todeskuss,
// Damenmatt allein und die Prüfung ohne Hilfe. Stationen aus dem früheren Kapitel 5, Kennungen bleiben.
// Lehrkraft 19.12.2026 (Stern der fünf Orden): Sternort. Der Todeskuss ist hier Kür (eingeführt wird er im Mattturm);
// Patt wird aus der Sicht des Gewinners gelehrt: vermeiden (im Nebelwald aus der Sicht des Verteidigers: Rettung).
window.KAPITEL_DAME = {
  id: 'k5d', titel: 'Kapitel 7', name: 'Das Damenschloss', untertitel: 'Damenmatt',
  stationen: [
    // Lehrkraft 14.12. („zu schwer“): erst zwei einfache Kussmatts mit dem König als Beschützer (gerade, dann schräg),
    // dann zeigt Mira, wie der Läufer die Dame beschützt, zwei leichte Läufer-Kussmatts, zum Schluss eines wie in der Partie
    { id: 'k5-kuss', bonus: true, titel: 'Todeskuss', gruppe: 'Der Todeskuss', typ: 'mate', motiv: 'kuss', anzahl: 5, demo: true, stufen: [1, 'schraeg', 'laeufer', 'laeufer', 2],
      zwischenDemo: { vor: 2, stufe: 'laeufer', schuetzer: 'B',
        text: 'Schau zu: Jetzt steht dein König weit weg. Kann die Dame trotzdem einen Todeskuss geben? Ja, wenn eine andere Figur sie beschützt.',
        schutzText: 'Der Läufer schaut auf der langen Diagonale bis zum Feld vor dem König. Er beschützt die Dame dort, auch von ganz weit weg.',
        matt: 'Matt! Der König kann die Dame nicht schlagen, denn dann würde der Läufer ihn schlagen. Und fliehen kann er auch nicht. Jetzt du: Such den Läufer, der die Dame beschützt!' },
      intro: 'Todeskuss (auch Kussmatt genannt): Die Dame stellt sich direkt vor den König. Sie muss beschützt sein, sonst schlägt er sie. Zuerst beschützt sie dein König, danach eine andere Figur.' },
    { id: 'k5-damen-1', titel: 'Damenmatt 1: Mach den Käfig kleiner!', gruppe: 'Damenmatt: Einkasten', typ: 'mattlehrgang', phase: 'Q1', hilfen: ['voll', 'kasten'],
      intro: 'König und Dame gegen König: Damit gewinnst du eine ganze Partie, wenn nur noch wenige Figuren übrig sind. Wir lernen es in drei Phasen. Phase 1: Die Dame kastet den König ein und drängt ihn an den Rand. Steht er am Rand, sperr ihn sofort dort ein. Mira zeigt dir zuerst, wie es geht.' },
    { id: 'k5-erkennen', titel: 'Matt, Patt oder nur Schach?', gruppe: 'Vorsicht, Patt!', typ: 'pattquiz', arten: ['matt', 'patt', 'schach', 'keins'], runden: 10, demo: true, einstieg: ['matt', 'schach', 'patt', 'keins'], schau: ['patt'],
      intro: 'Bevor die Dame den Käfig ganz klein macht, musst du das Patt kennen. Der König steht NICHT im Schach, aber Schwarz kann gar nicht ziehen. Dann ist es unentschieden! Manchmal ist es auch nichts davon: Dann kann Schwarz ganz normal weiterziehen. Schwarz ist am Zug: Was ist es?' },
    { id: 'k5-pattfalle', titel: 'Vorsicht, Patt!', gruppe: 'Vorsicht, Patt!', typ: 'pattfalle', anzahl: 5,
      intro: 'König und Dame gegen König: Hier kannst du matt setzen. Aber ein Zug sieht gut aus und ist trotzdem nur Patt. Genau diese Falle lauert beim Damenmatt. Lass dich nicht reinlegen!' },
    { id: 'k5-damen-2', titel: 'Damenmatt 2: Stopp! Nicht zu eng!', gruppe: 'Damenmatt: Matt setzen', typ: 'mattlehrgang', phase: 'Q2', hilfen: ['voll', 'kasten'],
      intro: 'Phase 2: Der König steht am Rand. Die Dame macht den Kasten kleiner, bis er nur noch zwei Felder hat. Dann Stopp, denn noch enger wäre Patt.' },
    { id: 'k5-damen-3', titel: 'Damenmatt 3: Hol Verstärkung!', gruppe: 'Damenmatt: Matt setzen', typ: 'mattlehrgang', phase: 'Q3', hilfen: ['voll', 'kasten'],
      intro: 'Phase 3: Die Dame hält den König fest. Dein König kommt dazu und hilft beim Matt. Erinnerst du dich an den Todeskuss? Genau den brauchst du jetzt.' },
    { id: 'k5-damenmatt', titel: 'Damenmatt allein: Setz matt!', gruppe: 'Damenmatt: Matt setzen', typ: 'mattlehrgang', phase: 'Q', hilfen: ['kasten', 'ohne'], ohneVorfuehrung: true,
      intro: 'Jetzt alles zusammen: einkasten, am Rand einsperren, zwei Felder lassen, König holen, Todeskuss. Erst mit goldenem Kasten und Käfiglinien, dann ganz ohne Hilfe. So kommt es auch in der Prüfung.' },
    // Audit 19.12.: kurze Pflichtübung zur Unterverwandlung (Bauerndiplom Nr. 6); „Nicht immer die Dame!“ bleibt Kür
    { id: 'k5-umwandlung-kurz', titel: 'Welche Figur wird es?', gruppe: 'Damenmatt', typ: 'special',
      intro: 'Kommt ein Bauer auf die letzte Reihe, darfst du dir eine Figur aussuchen. Meistens ist die Dame am besten, aber nicht immer: Manchmal setzt sie patt, und manchmal setzt nur ein Springer matt. Denk bei jeder Umwandlung kurz nach!',
      falsch: 'Hier geht es um den Bauern. Zieh ihn auf die letzte Reihe!',
      runden: [
        { fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'c7c8r', text: 'Mach aus dem Bauern eine starke Figur. Aber Vorsicht vor Patt!', gut: 'Richtig, ein Turm! Eine Dame wäre hier Patt gewesen.' },
        { fen: '4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1', ziel: 'd7d8n', text: 'Hier setzt nur eine einzige Figur matt. Welche?', gut: 'Springer-Matt! Eine Dame auf d8 gibt kein Schach. Das nennt man Unterverwandlung.' }
      ] },
    // Lehrkraft 19.12.: Unterverwandlung (Bauerndiplom Nr. 6) als Kür: Patt vermeiden mit dem Turm, Matt mit dem Springer
    { id: 'k5-umwandlung', bonus: true, titel: 'Nicht immer die Dame!', gruppe: 'Extra: Nicht immer die Dame!', typ: 'special',
      intro: 'Kommt ein Bauer auf die letzte Reihe, darfst du dir eine Figur aussuchen: Dame, Turm, Läufer oder Springer. Meistens ist die Dame am besten. Aber nicht immer: Manchmal setzt die Dame patt, dann ist der Turm besser. Und manchmal setzt nur der Springer matt! Zieh den Bauern nach vorn und wähl die Figur.',
      falsch: 'Hier geht es um den Bauern. Zieh ihn auf die letzte Reihe!',
      runden: [
        { fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'c7c8r', text: 'Mach aus dem Bauern eine starke Figur. Aber Vorsicht vor Patt!', gut: 'Richtig, ein Turm! Eine Dame wäre hier Patt gewesen. Mit dem Turm setzt du bald matt.' },
        { fen: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1', falle: true, ziel: 'f7f8r', text: 'Noch einmal: Welche Figur gewinnt, ohne Patt zu setzen?', gut: 'Genau! Mit der Dame wäre es Patt gewesen.' },
        { fen: '4K3/3P4/3pkp2/7R/8/8/8/8 w - - 0 1', ziel: 'd7d8n', text: 'Hier setzt nur eine einzige Figur matt. Welche?', gut: 'Springer-Matt! Eine Dame auf d8 gibt kein Schach. Das nennt man Unterverwandlung.' },
        { fen: '8/6Pp/5K1k/7p/8/8/8/8 w - - 0 1', ziel: 'g7g8n', text: 'Matt mit Umwandlung! Welche Figur?', gut: 'Springer-Matt! Er springt dem König direkt ins Gesicht.' },
        { fen: '8/pP6/k1K5/p7/8/8/8/8 w - - 0 1', ziel: 'b7b8n', text: 'Und hier?', gut: 'Wieder der Springer! Du hast es raus.' },
        { fen: '1K6/2P5/pk6/pp6/8/2R5/8/8 w - - 0 1', ziel: 'c7c8n', text: 'Die letzte: Welche Figur setzt matt?', gut: 'Springer-Matt! Du weißt jetzt: Bei der Umwandlung immer kurz nachdenken.' }
      ] },
    { id: 'kd-boss', sprecher: 'koenigin', titel: 'Prüfung des Damenschlosses', gruppe: 'Prüfung', typ: 'damenpruefung', boss: true, hilfeNach: 2,
      hilfeText: 'Das Damenmatt ist schwer, und du hast es schon zweimal versucht. Möchtest du diesmal den goldenen Kasten sehen? Er zeigt dir, wo der König noch hinkann.',
      intro: 'König und Dame gegen König, ohne Hilfe: kein Kasten, kein Tipp, kein Zurücknehmen. Setz innerhalb von 50 Zügen matt, ohne Patt.' }
  ]
};
