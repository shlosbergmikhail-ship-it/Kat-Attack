// ===== Kapitel 2: Schlagen und Beschützen (Rohbau) =====
// Erst schlafen die schwarzen Figuren (Lichess-Art), dann passen sie auf und schlagen zurück (ChessMatec-Art).
// Regel für Schwarz: Schwarz schlägt nur, wenn es sich lohnt – deine Figur ist nicht beschützt
// oder sie ist mehr wert als die schwarze Figur, die schlägt.
window.KAPITEL2 = {
  id: 'k2', titel: 'Kapitel 2', name: 'Der Mäusehafen', untertitel: 'Schlagen und Beschützen',
  stationen: [
    { id: 'k2-schlagen', titel: 'Figuren schlagen', gruppe: 'Schlagen', typ: 'collect', figur: 'r', schwarzeFiguren: true,
      auftrag: 'Schlag alle schwarzen Figuren.',
      intro: 'Die schwarzen Figuren schlafen. Schlag sie alle! Du schlägst, indem du auf ihr Feld ziehst.',
      runden: [
        { help: 1, figur: 'r', start: 'a1', mice: ['a6', 'e6'], schwarz: ['n', 'b'] },
        { help: 1, figur: 'b', start: 'c1', mice: ['g5', 'e7'], schwarz: ['p', 'n'] },
        { help: 1, figur: 'n', start: 'b1', mice: ['c3', 'd5', 'b6'], schwarz: ['p', 'b', 'r'] },
        { help: 2, figur: 'q', gen: { mice: 3, walls: 0, min: 3, max: 4 } },
        { help: 2, figur: 'p', start: 'd2', mice: ['e3', 'd5', 'c6'], schwarz: ['n', 'b', 'r'] }
        // Runde 6 (König) gestrichen, Lehrkraft 7.12.: Der König lief zu einer beschützten Dame. Dafür die eigene Station
        // „Auch der König schlägt“ mit echten Regeln.
      ] },
    { id: 'k2-koenig', titel: 'Auch der König schlägt', gruppe: 'Schlagen', typ: 'guard', help: 1, mitKoenig: true, aufgaben: ['koenig', 'koenig', 'koenig'],
      intro: 'Auch der König kann schlagen! Aber er darf nur Figuren schlagen, die nicht beschützt sind. Und er darf nie auf ein Feld ziehen, das angegriffen wird. Schlag mit deinem König alle schwarzen Figuren außer dem König.' },
    { id: 'k2-angegriffen', titel: 'Wer wird angegriffen?', gruppe: 'Angreifen und Beschützen', typ: 'attacked', runden: 8, frage: 'Welche deiner Figuren wird angegriffen?',
      intro: 'Eine Figur wird angegriffen, wenn eine gegnerische Figur sie schlagen könnte. Tippe auf die weiße Figur, die angegriffen wird.' },
    { id: 'k2-beschuetzt', titel: 'Wer wird beschützt?', gruppe: 'Angreifen und Beschützen', typ: 'defended', runden: 8, frage: 'Welche deiner Figuren ist beschützt?',
      intro: 'Eine Figur ist beschützt, wenn eine eigene Figur zurückschlagen könnte. Tippe auf die weiße Figur, die beschützt ist.' },
    { id: 'k2-bedroht', bonus: true, titel: 'Wer ist bedroht?', gruppe: 'Angreifen und Beschützen', typ: 'bedroht', zeit: 45, stufe: 1, sterne: [4, 8, 11], // Lehrkraft 6.12.: alle Zeitspiele 45 s
      intro: 'Schnell! Tippe jede deiner weißen Figuren an, die gerade geschlagen werden könnte, egal ob sie beschützt ist. Hast du alle, kommt sofort ein neues Brett. Falsch tippen zieht einen Punkt ab. Du hast 45 Sekunden.' }, // Lehrkraft 7.12.: nur aus Sicht von Weiß
    { id: 'k2-aepfel', bonus: true, titel: 'Pferdeäpfel mit Schlagen', gruppe: 'Angreifen und Beschützen', typ: 'apples2', stufe: 1,
      intro: 'Das Spiel aus Kapitel 1 geht weiter, jetzt mit zwei Springern auf jeder Seite. Und jetzt darf geschlagen werden! Die weißen Pferde lassen rote Äpfel fallen, die schwarzen grüne. Auf Pferdeäpfel darf keiner springen. Wer nicht mehr springen kann oder keinen Springer mehr hat, verliert.',
      auftrag: 'Du bist Weiß. Tippe einen Springer an und spring los!' },
    { id: 'k2-angreifen', titel: 'Angreifen ohne Gefahr', gruppe: 'Angreifen und Beschützen', typ: 'aim', modus: 'figur', help: 2, vorfuehrung: true,
      runden: [['r', ['b']], ['b', ['r']], ['n', ['q']], ['r', ['n']], ['q', ['n']], ['b', ['n']]],
      intro: 'Die schwarze Figur schläft. Greif sie an, aber stell dich so hin, dass sie dich nicht schlagen kann. Auch unterwegs nie auf ein Feld, das sie angreift!' },
    { id: 'k2-kontrolle', titel: 'Das Feld erobern', gruppe: 'Angreifen und Beschützen', typ: 'aim', modus: 'feld', help: 2,
      runden: [['r', ['b']], ['b', ['r']], ['q', ['n']]], // seit 1.12.2026 Pflicht, drei kurze Aufgaben
      intro: 'Jetzt greifst du keine Figur an, sondern ein Feld: die Zielscheibe. Wer ein Feld angreift, dem gehört es. Greif sie an, ohne dass eine Wache dich schlagen kann. Nicht draufziehen!' }, // Johannes 7.12.: Unterschied zu „Angreifen ohne Gefahr“
    { id: 'k2-werte', titel: 'Was ist mehr wert?', gruppe: 'Was ist sicher?', typ: 'values', // seit 7.12. als Memory (Lehrkraft)
      intro: 'Jede Figur hat einen Wert. Je mehr sie kann, desto mehr ist sie wert: Bauer 1, Springer 3, Läufer 3, Turm 5, Dame 9. Ein Turm ist also so viel wert wie fünf Bauern. Deck zwei Karten auf: Sie passen, wenn sie gleich viel wert sind, zum Beispiel der Turm und die Zahl 5.' }, // Johannes 7.12.: Werte vorher erklären
    { id: 'k2-sicher', titel: 'In Sicherheit!', gruppe: 'Was ist sicher?', typ: 'safe', anzahl: 6,
      intro: 'Der rote Pfeil zeigt: Deine Figur wird angegriffen! Zieh sie weg oder beschütze sie mit einer anderen Figur. Die Könige schauen nur zu.' },
    { id: 'k2-tausch', titel: 'Lohnt sich der Tausch?', gruppe: 'Was ist sicher?', typ: 'trade', runden: 9,
      intro: 'Der grüne Pfeil zeigt einen Schlag von Weiß. Schlägt Schwarz zurück? Und was bleibt übrig? Der Schlag lohnt sich, ist gleich gut oder lohnt sich nicht.' },
    // „Maus in der Falle“ gestrichen (Lehrkraft 7.12.: schwer und verfrüht)
    { id: 'k2-vorsicht1', titel: 'Vorsicht! Turm und Läufer', gruppe: 'Vorsicht', typ: 'guard', help: 1, vorfuehrung: true,
      aufgaben: ['vorsicht.r', 'vorsicht.b', 'vorsicht.r', 'vorsicht.b'],
      intro: 'Jetzt sind die schwarzen Figuren wach! Schwarz schlägt deine Figur, wenn sie nicht beschützt ist. Oder wenn sie mehr wert ist als die schwarze Figur, die schlägt: Einen Turm (5) für einen Bauern (1) tauscht Schwarz gern. Die Könige schauen nur zu.' },
    { id: 'k2-vorsicht2', titel: 'Vorsicht! Dame und Springer', gruppe: 'Vorsicht', typ: 'guard', help: 2,
      tipp: 'Geh zuerst auf die Verteidiger los: Schlag die Figur, die die anderen beschützt!', // Lehrkraft 7.12.
      aufgaben: ['vorsicht.q', 'vorsicht.n', 'vorsicht.q', 'vorsicht.n'],
      intro: 'Schlag alle schwarzen Figuren, ohne deine zu verlieren. Tipp: Geh zuerst auf die Verteidiger los! Manchmal musst du erst einen Umweg ziehen.' },
    { id: 'k2-armee1', titel: 'Armee 1', gruppe: 'Armee gegen Armee', typ: 'guard', help: 2, aufgaben: ['armee.a1', 'armee.a1'],
      intro: 'Zwei Türme gegen eine ganze Armee. Schlag alles, ohne eine Figur zu verlieren.' },
    { id: 'k2-armee2', titel: 'Armee 2', gruppe: 'Armee gegen Armee', typ: 'guard', help: 2, aufgaben: ['armee.a2', 'armee.a2'],
      intro: 'Dame und Läufer gegen fünf Figuren. Pass auf, welche schwarzen Figuren sich gegenseitig beschützen.' },
    // „Armee 3“ gestrichen (Lehrkraft 7.12.: eindeutig zu schwer)
    { id: 'k2-zuglesen', titel: 'Züge lesen', gruppe: 'Notation', typ: 'zuglesen', runden: 6, arten: ['zug', 'schlag'], partien: true, formular: true, // Lehrkraft 7.12.: Formular, echte Partien
      intro: 'Im Turnier schreibt jeder Spieler alle Züge auf ein Partieformular. So schreibt man einen Zug: Buchstabe der Figur, dann das Zielfeld. Ein x heißt „schlägt“. Lf4 heißt also: Läufer zieht nach f4. Sxe5 heißt: Springer schlägt auf e5.' },
    { id: 'k2-zugschreiben', titel: 'Züge aufschreiben', gruppe: 'Notation', typ: 'zugschreiben', runden: 6, arten: ['zug', 'schlag'], partien: true,
      intro: 'Jetzt andersherum: Du siehst einen Zug. Wie schreibt man ihn auf? Bei Bauern, die schlagen, schreibt man die Linie vorne dran: exd5.' },

    { id: 'k2-boss', titel: 'Kann ich das?', gruppe: 'Prüfung', typ: 'boss2', boss: true,
      intro: 'Sechs Aufgaben ohne Tipps: Gewinne Material mit einem Schlag oder bring deine angegriffene Figur in Sicherheit. Der erste Zug zählt. Mit 5 richtigen hast du bestanden.' }
  ]
};
