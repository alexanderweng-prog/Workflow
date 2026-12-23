# To-dos

## Als Nächstes

### Live-Statistik im Unterricht (Wunsch Alex 23.12.2026, noch nicht gebaut)
Während die Klasse ein digitales Arbeitsblatt ausfüllt, sieht Alex auf dem eigenen Bildschirm pro Aufgabe, wie viele sie richtig, falsch oder noch nicht gelöst haben. So kann er sofort unterbrechen und etwas nochmals erklären.
- Heute: Antworten kommen erst an, wenn das ganze Blatt abgegeben ist. Im Tab «3 Unterricht» steht nur die Anzahl Abgaben, die Quote pro Aufgabe steht in der Auswertung des Blatts.
- [ ] Zwischenstand senden: Das Gerät schickt jede fertige Aufgabe schon vor der Abgabe. Braucht eine neue Tabelle und Funktion in Supabase und eine neue Version der Lern-App.
- [ ] Ansicht im Tab «3 Unterricht»: Balken pro Aufgabe (richtig, falsch, offen), Anzahl Geräte, häufigste falsche Antwort, Markierung ab z. B. 40 % falsch. Aktualisiert sich alle paar Sekunden.
- [ ] Knopf «Stopp»: Ampel auf dem Beamer rot, dazu die Aufgabe gross zeigen (Vorschlag).
- Offene Antworten zählen nur als ausgefüllt, nicht als richtig oder falsch.
- Zu entscheiden: Damit Korrekturen nicht doppelt zählen, braucht jedes Gerät pro Blatt eine zufällige Kennung (ohne Namen, danach löschen). Heute gibt es bewusst keine Geräte-Kennung; mit dem Datenschutz klären.
- Zu entscheiden: Statistik nur für Alex oder auf Wunsch auch auf dem Beamer.
- Zu prüfen: ob die Planungs-App Supabase alle paar Sekunden abfragen darf, und das Schul-WLAN.

### Lehrplanbezug in der Präparation für die PH (Wunsch Alex 23.12.2026, noch nicht gebaut)
Alex lädt den Lehrplan als PDF hoch (Plakate). Die Präparation bekommt daraus einen offiziellen Lehrplanbezug und lässt sich so an der PH abgeben.
- Heute: Pro Thema gibt es nur ein Textfeld «LP 21», das Claude aus eigenem Wissen vorschlägt. Es wird nicht mit dem echten Lehrplan verglichen.
- [ ] Lehrplan pro Fach hochladen (Einstellungen). Claude liest Kompetenzbereiche, Kompetenzen, Stufen und Codes heraus, Alex prüft die Liste einmal.
- [ ] Pro Thema und Lektion passende Kompetenzen vorschlagen, Alex wählt. Nur Einträge aus der geprüften Liste, Code und Wortlaut unverändert; nie erfundene Codes.
- [ ] Abschnitt «Lehrplanbezug» in der Präparation (Word, PDF, HTML): Fachbereich, Kompetenz, Kompetenzstufe, Code, Bezug zu den Lernzielen, Quelle.
- Braucht von Alex: die PDF (NuT, Sport, MuI) und die Vorlage oder Vorgaben der PH für Präparationen.
- Zu prüfen: ob die Schrift auf den Plakaten beim Einlesen gut genug lesbar ist und ob alle Kompetenzstufen darauf stehen. Sonst die Fachbereichs-PDF des Lehrplans nehmen.
- PDF und Wortlaut bleiben in der privaten App, nicht im öffentlichen Repo.

### Lektionen archivieren und nächstes Jahr wiederverwenden (Wunsch Alex 23.12.2026, noch nicht gebaut)
Nach der Lektion alles ablegen, vor allem Präsentation und Dokumente, und im nächsten Schuljahr wieder herausholen, ohne neu zu generieren.
- Heute: Lektionen und Material bleiben in der App gespeichert, solange die Klasse nicht gelöscht wird. Es gibt aber keine Suche über alte Lektionen und keinen Weg, sie in eine neue Klasse zu übernehmen. Wird die Klasse gelöscht, ist auch das Material weg.
- [ ] Nach der Nachbesprechung «Ins Archiv»: Ablauf, Lernziele, Methoden, alle Unterlagen samt Bildern und Originaldateien, digitale Arbeitsblätter, Lern-App-Inhalte und die eigene Nachbesprechung.
- [ ] Archiv mit Suche nach Fach, Thema und Stufe, unabhängig von der Klasse: Das Löschen einer Klasse lässt es unberührt.
- [ ] «In diese Lektion übernehmen»: Alles kommt als Kopie in eine neue Lektion, das Archiv bleibt unverändert. Unterlagen einzeln wählbar. Zuerst zeigen, was laut Nachbesprechung zu ändern ist. Anderes Zeitgefäss (45′/90′) beachten.
- [ ] Ganze Themen auf einmal übernehmen, verteilt auf die neuen Termine.
- Nicht ins Archiv: Abgaben, Ergebnisse, Klassencode, Freigaben, QR-Code. In der neuen Klasse ist alles zuerst gesperrt.
- Zu entscheiden: automatisch nach jeder Nachbesprechung (Vorschlag) oder nur auf Knopfdruck.
- Zu prüfen: Speicherplatz bei vielen Videos und PDF.

### Wochenüberblick (gebaut 23.12.2026)
Menü «Woche»: pro Lektion Ablauf, Material, Drucken, Bereitlegen; dazu Prüfungen, offene Nachbesprechungen, fällige Wiederholungen. Rechnet nur mit den Daten der App, schickt keine Erinnerung.
- [ ] Mit einer echten Woche ausprobieren.

### Wiederholung in der Lern-App (gebaut 23.12.2026, Lern-App Version 20)
Klasse → «Lern-App-Auswertung» → «Wiederholung»: Aufgaben unter 60 % (mindestens 5 Antworten, Lern-App und digitale Arbeitsblätter) kommen nach 2 bis 6 Wochen als Kapitel «Nochmals üben» wieder, gleich oder von Claude neu gestellt. Nur mit Freigabe von Alex. Nutzt `lernapp_inhalte`, keine Änderung an Supabase.
- [ ] Mit echten Ergebnissen einer Klasse prüfen (bisher nur mit nachgebauter Gegenstelle getestet).
- Bekannt: Alle bekommen dieselben Aufgaben, weil die Daten anonym sind.

### Beamer im Unterricht (gebaut 23.12.2026)
Tab «3 Unterricht» → «Beamer»: Material gross, daneben bis zu vier Werkzeuge. Steuerung im Tab, Anzeige im zweiten Fenster (`#beamer-<Lektion>`). Der Stand ist pro Lektion automatisch gespeichert, dazu Vorlagen.
- Entscheide Alex 22.12.2026: Der Beamer zeigt immer, was Alex auswählt, auch Gesperrtes. Projiziert wird vom Mac über Apple TV als separater Bildschirm.
- [ ] Am Mac testen: Apple TV als separater Bildschirm, Beamer-Fenster im Vollbild, Ton des Timers.
- [ ] Aufbau, Bilder der Sozialformen und Werkzeuge abnehmen.
- [ ] «Mitschauen» auf den Geräten der Klasse: nur ein Knopf, nie automatisch, nur Freigegebenes (Vorschlag, noch zu bestätigen). Vorher die Verzögerung testen: Heute fragen die Geräte alle 5 Sekunden; eine Live-Verbindung über Supabase ist mit Gratisplan und Schul-WLAN ungeprüft.
- Textfeld (23.12.2026): eigener Text als Band unten auf dem Beamer, zusätzlich zu Material und Werkzeugen.

### Eigene Dateien, Bilder, Videos, Links (gebaut 23.12.2026)
Tab «2 Material»: Word und PowerPoint werden bearbeitbar übernommen, PDF, Bilder und MP4 bleiben, wie sie sind. Editor mit Bild, Link und Video. Die Dateien liegen im privaten Speicher des Artifacts.
- [ ] Mit echten Word- und PowerPoint-Dateien von Alex testen (bisher nur mit einfachen Testdateien).
- Bekannt: Das genaue Aussehen von Word und PowerPoint geht verloren; Textfelder in Word und Diagramme fehlen.
- Die vollständige Sicherung (Einstellungen → Sicherung) enthält auch die Dateien. «Nur Daten (JSON)» enthält sie nicht.
- Bekannt: Lange PDF auf den Geräten der Klasse brauchen Datenvolumen (Test: 10 Seiten rund 3 MB pro Gerät).

### Planungs-App teilen, exportieren und ohne Claude nutzen (Wunsch Alex 23.12.2026, noch nicht gebaut)
Heute läuft die App nur in Claude: Datenbank, Dateispeicher, Anmeldung, KI, Diktat und die Verbindungen zu OneDrive und Supabase kommen von dort. Der Code liegt offen auf GitHub, startet allein aber nicht.
- [x] **Exportieren** (gebaut 23.12.2026): vollständige Sicherung als ZIP (Daten, hochgeladene Dateien, alle Unterlagen als HTML) und Wiedereinlesen. Grundlage für die beiden anderen Punkte.
- [ ] **Teilen:** andere Lehrpersonen mit eigenen, getrennten Daten. Klären: Kopie pro Person in Claude (braucht je ein Claude-Konto) oder eigene Web-Version mit Anmeldung. Vorher: Logo der Schule, eigene Lern-App und eigenes Supabase-Projekt pro Person, Datenschutz.
- [ ] **Ohne Claude nutzen:** eigene Web-Version. Daten, Dateien und Anmeldung über Supabase oder den Mac zu Hause (Docker). OneDrive bräuchte eine eigene Anmeldung bei Microsoft, die das Schulkonto erlauben muss (ungeprüft).
- Zu entscheiden: ganz ohne KI (Planung, Editor, Beamer, Freigaben von Hand) oder mit KI über einen eigenen API-Zugang (kostet nach Verbrauch, zusätzlich zum Claude-Abo).
- Vorschlag Reihenfolge: zuerst Export, dann Version ohne Claude, dann Teilen.

### Lern-App: anonyme Auswertung pro Aufgabe (gebaut und online seit 21.12.2026)
Supabase-Projekt «NuT Gaming» (EU, Irland). Tabellen `lernapp_klassen`, `lernapp_antworten`, Funktion `lernapp_auswertung`. Lernende dürfen nur einfügen (mit aktivem Klassencode, max. 3000 pro Klasse und Tag), nichts lesen. Die alten Tabellen `players`, `challenge_results` sind unberührt.
- [x] Lern-App-Gerüst hochgeladen (Version 13).
- [x] Supabase-Connector aus der Planungs-App funktioniert (Klasse, Lektionen und Arbeitsblätter angelegt, geprüft 23.12.2026). Auf welchem Gerät, ist nicht festgehalten.
- [ ] Erster echter Durchgang: Code erstellen, mit Link üben, Ergebnisse laden. Bisher nur mit nachgebauter Gegenstelle getestet.
- [ ] Datenschutz mit der Schulleitung bzw. den Vorgaben der Gemeinde klären.
- Bekannt: Das Connector-Werkzeug `execute_sql` darf in der Planungs-App beliebiges SQL ausführen; die App nutzt nur Einfügen/Deaktivieren von Codes und die Lese-Funktion.
- Bekannt: Im Gratis-Plan pausiert Supabase ein Projekt nach rund einer Woche ohne Nutzung; dann gehen keine Ergebnisse ein.
- Bekannt: «Erster Versuch» zählt pro Gerät und Browser.

### Digitale Arbeitsblätter / Lernkontrolle (gebaut 21.12.2026, online seit 22.12.2026)
Supabase-Tabellen `lernapp_blaetter` (mit Lösungen, für Lernende nicht lesbar) und `lernapp_abgaben`; Lernende nutzen nur die Funktionen `lernapp_blaetter_liste` (ohne Lösungen) und `lernapp_abgeben`.
- [x] Lern-App-Gerüst Version 14 hochgeladen.
- [ ] Erster echter Durchgang mit einer Klasse (bisher nur mit nachgebauter Gegenstelle getestet).
- Arbeitsblätter sind nur anonym (Entscheid 21.12.2026: keine Nummern/Pseudonyme). Keine Einzelergebnisse, keine Noten.
- Bekannt: Lückentext verlangt exakte Schreibweise (ohne Gross-/Kleinschreibung); Tippfehler geben 0 Punkte.
- Bekannt: Bewertungen offener Antworten liegen in der Planungs-App, nicht in Supabase.

### Lern-App-Inhalte vor der Lektion (gebaut 22.12.2026, Lern-App Version 15)
Lektion → «2 Material» → «Lern-App für diese Lektion»: Claude erstellt, Alex gibt frei, Inhalte gehen über Supabase (`lernapp_inhalte`, für Lernende nur über `lernapp_inhalte_liste` mit aktivem Code) direkt in die Lern-App. Nach der Lektion schlägt Claude in «5 Veröffentlichen» Ergänzungen aus der Nachbesprechung vor.
- [ ] Erster echter Durchgang vor einer Lektion (bisher nur mit nachgebauter Gegenstelle getestet).
- Bekannt: Nur Geräte mit Klassenlink sehen die Inhalte. Wer das Kapitel ohne Code oder später in der Repetition will, legt es zusätzlich fürs GitHub-Archiv frei (`/workflow-app-sync`). Dann steht es in `thema.js`; Doppel mit den Supabase-Inhalten werden in der Lern-App übersprungen.
- Bekannt: Neue Inhalte erscheinen beim nächsten Öffnen der Lern-App (oder nach einigen Sekunden auf der Startseite), nicht mitten in einer Übung.
- Bekannt: Die «Repetition nach der Prüfung» wirkt nur auf Kapitel im GitHub-Archiv, nicht auf reine Supabase-Inhalte.

### Lern-App nur noch über Supabase (gebaut 22.12.2026, Lern-App Version 16)
Entscheid Alex 22.12.2026: alles in der Planungs-App freigeben, kein `/workflow-app-sync` mehr (Skill entfernt), nur mit Klassenlink, jede Klasse sieht nur ihre Inhalte.
- Supabase: `lernapp_kapitel` (aktuell/Repetition pro Klasse und Kapitel), Funktion `lernapp_stand(c)` (Titel, Inhalte, Bereiche) für die Lern-App.
- Planungs-App: Themen-Tabelle mit Knopf «aktuell ⇄ Repetition»; «Prüfung geschrieben» setzt die Repetition direkt; neue Inhalte zu einem Thema in der Repetition machen es wieder aktuell. Ansicht «Lern-Apps» und GitHub-Archiv entfernt.
- Lern-App: ohne Klassenlink leeres Gerüst mit Hinweis; Titel = Klassenname.
- [ ] Erster echter Durchgang (bisher nur mit nachgebauter Gegenstelle getestet).
- [ ] Probetest: kam bisher aus `thema.js`, lässt sich über die Planungs-App noch nicht freigeben. Ersatz vorerst: digitales Arbeitsblatt zur Repetition. Entscheiden, ob ein Probetest über Supabase gebaut werden soll.
- [ ] Alte Funktion `lernapp_inhalte_liste` löschen, wenn keine Geräte mehr Version 15 nutzen (z. B. nach den Sportferien).
- Bekannt: Ohne Klassenlink sieht man das Platzhalter-Kapitel des Gerüsts.

### Nächtliche Sicherung (gebaut und eingerichtet 22.12.2026)
Alles (Klassen, Kapitel, Inhalte, Arbeitsblätter mit Lösungen, Abgaben, Antworten) jede Nacht in ein privates Repo. Vorlage: `vorlagen/lernapp-sicherung/` (GitHub Action + `sichern.mjs`). Supabase-Funktion `lernapp_sicherung(t)` gibt die Daten nur mit dem Schlüssel heraus; gespeichert ist nur dessen SHA-256.
- [x] Privates Repo `alexanderweng-prog/Sicherung-Workflow-App` angelegt, Sicherung eingespielt (22.12.2026).
- [x] Schlüssel erstellt und als Secret eingetragen (22.12.2026).
- [x] Erster Lauf 22.12.2026 erfolgreich (noch 0 Datensätze, weil noch keine Klasse angelegt ist). Mit echten Daten nochmals prüfen.
- Offen: Wie lange Abgaben und Antworten aufbewahren (Datenschutz mit der Schule klären). Wiederherstellen: von Hand mit Claude.
- Unklar: Ob der nächtliche Abruf Supabase vor dem Pausieren bewahrt.

### Design der Unterlagen und HTML (gebaut 22.12.2026)
Word, PowerPoint, PDF und HTML folgen dem Halingen-Design (`planungs-app/design.js`): Farbe und Titelschrift pro Thema, Logo, Mindestschrift. HTML gibt es für alle Unterlagen.
- [ ] Alex: in echtem Word und PowerPoint ansehen (geprüft nur mit LibreOffice).
- [x] Fünf weitere Stile (22.12.2026): Feldbuch, Pixel, Akte, Hallenboden (Probe-Blätter abgenommen) und «Halingen Grün» nach der ersten Vorlage. Neun Stile insgesamt.
- [x] Stil-Pool (Retro, Schulheft-Kritzel, Comic, Blaupause): Probe-Blätter abgenommen und eingebaut (`planungs-app/stile.js`, `schriften.js`). Automatisch pro Thema, umstellbar; Präparationen klassisch; Prüfungen und Dossiers mit lesbarer Textschrift.
- Bekannt: Keine passenden Zeichnungen in den Stilen (Comic hat keine automatischen Bilder).
- Bekannt: Das PDF nutzt Ersatzschriften (Times/Helvetica) und schreibt H₂O im klassischen Stil sowie im Fliesstext bei Comic und Kritzel als H2O.
- Bekannt: Die App liest die Design-Skills nicht selbst; geänderte Vorgaben muss Claude in `design.js` nachführen.

### Unterrichtsbereich mit QR-Code (gebaut 22.12.2026, Lern-App Version 17)
Lektion → «3 Unterricht»: ein QR-Code und Link pro Lektion (Entscheid Alex), Freigabe pro Teil oder pro Phase. Seite der Klasse: `unterricht.html?l=CODE` der Lern-App. Supabase: `lernapp_unterricht`, `lernapp_unterricht_teile`; Lernende nur über `lernapp_unterricht_stand` und `lernapp_unterricht_teil`.
- Gewählt: Lektion bleibt offen bis zum Schliessen; Freigaben lassen sich zurücknehmen; Geräte fragen alle 5 Sekunden; Abgaben nur als Anzahl; Lösungen nur einzeln.
- [x] Durchgang mit dem eigenen Handy (Alex, 23.12.2026): Lektion, Freigaben und Abgabe laufen über das echte Supabase-Projekt.
- [ ] Erster Durchgang mit einer Klasse.
- [ ] WLAN im Schulzimmer prüfen (ganze Klasse gleichzeitig).
- [x] Normale Arbeitsblätter sind am Gerät ausfüllbar, Abgaben in der Auswertung (22.12.2026, Lern-App Version 18). Technik: Zu jeder Unterlage mit Aufgaben gehört ein Eintrag in `blaetter` (`materialId`, ID `d` + Material-ID); das Blatt läuft im Rahmen und meldet Eingaben per postMessage.
- [x] Am echten iPhone ausgefüllt und abgegeben (Alex, 23.12.2026; Abgabe in Supabase vorhanden).
- Bekannt: Aufgaben zu Grafiken bleiben auf Papier. Nicht Abgegebenes kommt nicht in die Auswertung. Zweimal abgeben zählt zweimal (anonym, nicht zuordenbar).
- Exporte und Seite der Klasse lassen Lösungen und Abschnitte «für die Lehrperson» weg (ausser Lösungsblatt, Präparation, Methodenerklärung).
- Bekannt: Eigene Word-/PDF-Dateien erscheinen nur als OneDrive-Link.
- Bekannt: Wer den Link hat, kommt hinein. Ein Klassencode, der deaktiviert wird, sperrt auch die Lektionen bis zur nächsten Freigabe.
- Ändert sich ein Stil in `stile.js` oder `schriften.js`, muss der Ordner `stil/` der Lern-App neu erzeugt werden.

### Frage (offen): Supabase oder eigener Server
- Supabase pausiert Gratis-Projekte nach rund einer Woche ohne Nutzung; in den Ferien ist das sicher der Fall. Ein pausiertes Projekt muss von Hand wieder gestartet werden.
- Möglichkeiten:
  1. Supabase-Bezahlplan (pausiert nicht).
  2. Regelmässiger automatischer Aufruf, damit das Projekt aktiv bleibt (Graubereich, Wirkung unsicher).
  3. Eigener Server: Datenschutz in der Schweiz besser kontrollierbar. Aber Wartung, Updates, Sicherungen und HTTPS liegen bei Alex.
- Klären vor einem Umzug:
  - Server: eigener Rechner, auf dem Programme laufen können (Antwort Alex 22.12.2026). Noch offen:
    - Bekannt: steht zu Hause, macOS, Docker vorhanden, 16 GB Arbeitsspeicher.
    - Läuft rund um die Uhr (Antwort Alex). Noch prüfen: Ruhezustand aus, Neustart nach Stromausfall, Docker startet selbst.
    - Offen: Erreichbarkeit per Tunnel (eigene Domain), Sicherung der Datenbank.
    - Weg für die Planungs-App: Artifacts dürfen keine beliebigen Server aufrufen (keine solche Fähigkeit vorhanden, Stand 22.12.2026), nur Connectors. Möglich wäre ein eigener Connector (MCP-Server) auf dem Mac, in claude.ai als eigener Connector eingetragen. Ungetestet.
  - Einschätzung 22.12.2026:
    - Supabase selbst betreiben passt von der Leistung her. Die Lern-App müsste dann nur Adresse und Schlüssel wechseln.
    - Haken: Der Supabase-Connector der Planungs-App spricht nur mit Supabase in der Cloud, nicht mit einem eigenen Server. Für die Planungs-App braucht es einen anderen Weg. Erst testen.
  - Varianten: Supabase selbst betreiben (Docker, mehrere Dienste, braucht mehr Arbeitsspeicher) oder ein schlankes eigenes Backend (ein Programm mit SQLite-Datenbank). Das zweite ist einfacher zu warten, heisst aber: die Lern-App und Planungs-App umbauen.
  - Kann das Planungs-App-Artifact einen eigenen Server überhaupt erreichen? Heute läuft das über den Supabase-Connector. Ungeprüft.
  - Was verlangen Schule und Gemeinde beim Datenschutz?

### Mit echten Daten testen
- Ferienplan der Schulgemeinde hochladen (PDF lesen in claude.ai ungeprüft; sonst Foto/Text).
- Jahresplanung für eine Klasse vorschlagen, anpassen, übernehmen.
- Lektion planen, Material erstellen, Nachbesprechung.

### Am iPhone prüfen
- Mikrofon und Vorlesen im «Gespräch mit Claude».
- Versionswarnung des Lern-App-Gerüsts weg?

## Bekannte Schwächen
- Zeitleiste der Jahresplanung wird bei vielen Blöcken lang.

## Aufräumen (Entscheid offen)
- Repos «Workflow» und «Lernapp-Geruest» sind öffentlich (GitHub Pages braucht beim Gratis-Konto ein öffentliches Repo).
- Alter Branch `claude/nur-planungsapp` in der MuI-App (Klasse-Wartmann) löschen.
