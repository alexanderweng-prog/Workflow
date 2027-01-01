# To-dos

## Als Nächstes

### Differenzierte Folgeblätter (gebaut 28.12.2026, Lern-App Version 23)
Nach der Abgabe schlägt die App «Nochmals üben» oder «Weiterdenken» vor. Entscheide Alex 28.12.2026: Vorschlag mit Wahl, Grenze 60 % (pro Blatt änderbar).
- [x] Freitexte zählen für den Vorschlag (29.12.2026, Lern-App Version 30), sobald sie bewertet sind. Bis dahin vorläufiger Vorschlag.
- [ ] In der Klasse messen, wie lange es bis zum endgültigen Vorschlag dauert.
- [ ] Mit einem echten Arbeitsblatt ausprobieren: Taugen die beiden Blätter von Claude, passt die Grenze?
- [ ] Mit ein paar Geräten in der Klasse testen.
- [ ] Später: Differenzieren im Blatt selbst (Tipp oder leichtere Zwischenaufgabe nach einer falschen Antwort). Verrät während dem Ausfüllen, was falsch ist.

Bekannte Grenzen: Raten verfälscht bei wenigen Auswahlaufgaben; Alex sieht nicht, wer welches Blatt hat; die Klasse merkt, welches Blatt leichter ist; drei Blätter prüfen statt eines.

### Kästchen in Tabellen, z. B. Ampel (gebaut 28.12.2026, Lern-App Version 24)
Antippbar auf Beamer und Geräten, Auswertung nur als Summe der Klasse ab 5 Geräten.
- [ ] Alex: Merksatz «Niemand sieht dein Blatt» anpassen, «Änderung freigeben» tippen, auf einem Gerät und am Mac testen.

### Live-Statistik im Unterricht (gebaut 23.12.2026, Lern-App Version 21)
Tab «3 Unterricht»: pro Aufgabe richtig, teilweise, falsch, offen, alle 5 Sekunden neu; Meldung ab 60 % falsch (einstellbar, ab 4 Antworten). Tabelle `lernapp_zwischen`, Funktion `lernapp_zwischenstand`.
- [ ] Mit ein paar Geräten im Schul-WLAN ausprobieren.
- [ ] Mit der Schulleitung klären: zufällige Kennung pro Gerät und Blatt, nach 20 Stunden gelöscht.
- [x] Knopf «Stopp» (25.12.2026): Ampel rot, Timer angehalten, Aufgabe gross ohne Lösung; «Weiter arbeiten» stellt den Stand davor her.

### Lehrplanbezug in der Präparation für die PH (gebaut 25.12.2026)
Einstellungen → Lehrplan: PDF pro Fach, Claude liest die Kompetenzen, die App vergleicht Code und Wortlaut mit dem PDF, Alex gibt die Liste frei. Auswahl pro Thema und Lektion, Abschnitt «Lehrplanbezug» in der Präparation.
- [x] Plakate des Kantons (NuT, Sport, MuI) reichen (28.12.2026): Die App liest sie direkt nach dem Aufbau, ohne Claude, mit Zyklus und verbindlichen Inhalten. Alle Stufen gefunden (NuT 107, Sport 97, MuI 64), Wortlaut gleich wie im PDF.
- [ ] Alex: die drei Plakate in den Einstellungen hochladen, Stichproben machen, freigeben.
- Bekannt: Anwendungskompetenzen (MuI) haben keinen eigenen Code und fehlen. Grundanspruch (grau) wird nicht markiert. Ändert der Kanton den Aufbau der Plakate, liest wieder Claude.
- [x] Grobkonzept pro Thema aus der Jahresplanung (1.1.2027) nach der Vorlage der PH, als Word, PDF, HTML. Die Vorlage und ihr Logo liegen nicht im Repo.
- [ ] Alex: erstes Grobkonzept durchlesen, Handlungsaspekte kontrollieren.
- [x] PH-Präparation als eigene Unterlage (28.12.2026) nach zwei Beispielpräparationen der PHSG: Deckblatt, Verlauf, Prüfung der offenen Punkte.
- [ ] Alex: mit einer echten Lektion ausprobieren, Abkürzungen mit dem Merkblatt BPS vergleichen, der Praktikumsleitung zeigen.
- Bekannt: Die Spalte «Bilder, Skizzen» (nur im Beispiel Phil I) fehlt. Ein Grobkonzept erstellt die App nicht.
- PDF und Wortlaut bleiben in der privaten App, nicht im öffentlichen Repo.

### Material vollständig erstellen (gebaut 29.12.2026)
- [x] Auftragsliste pro Lektion mit «Fehlende nachholen», zweiter Versuch bei Fehlern, Prüfung gegen den Ablauf, Lösungsblätter.
- [ ] Alex: bei den Lektionen vom 12.1., 15.1., 19.1. und 22.1. ausprobieren.
- Bekannt: Bilder und Grafiken kann Claude nicht erstellen.

### Themen aus einem Lehrmittel (gebaut 29.12.2026)
- [x] Inhaltsverzeichnis als Foto, PDF oder Text einlesen, Kapitel wählen, Seiten bleiben beim Thema.
- [ ] Mit einem echten Lehrmittel und einem Foto vom iPhone ausprobieren.

### Archiv für Lektionen und Klassen (gebaut 25.12.2026)
- [x] Ganze Klasse übernehmen mit neuer Verteilung der Termine (29.12.2026).
- [ ] Mit einer echten, vollen Klasse ausprobieren. Probetests kommen nicht mit.
- [ ] Idee «Klasse klonen» (Alex 29.12.2026, noch nicht bauen), vor allem für Parallelklassen im laufenden Schuljahr. Knopf in den Einstellungen der Klasse, neuer Name genügt.
  - Kopiert: Fach, Farbe, Schultage, Ferien, Themen, Prüfungen, alle Lektionen mit Unterlagen an denselben Daten. Andere Schultage wählbar: Lektionen rutschen auf den passenden Termin derselben Woche.
  - Nicht kopiert: Klassencode, Freigaben, Abgaben, Auswertungen, Spitznamen, Nachbesprechungen, Notiz zur Klasse. Gehaltene Lektionen stehen im Klon auf «geplant».
  - Unterschied zu «Ganze Klasse übernehmen»: Das verteilt alles auf Termine ab heute.
Menü «Archiv»: vergangene Lektionen stehen von selbst dort, Suche, Übernahme als Kopie (einzeln oder ganzes Thema), Klassen archivieren und zurückholen. Beim Löschen einer Klasse bleiben ihre vergangenen Lektionen im Archiv.
- [ ] Mit einer echten gehaltenen Lektion ausprobieren.
- Bekannt: Dateien, die nur in OneDrive liegen, werden nicht kopiert.
- Bekannt: Der Speicher ist auf 100 MB Daten begrenzt; Bilder und Videos zählen beim Kopieren nicht doppelt.

### Wochenüberblick (gebaut 23.12.2026)
In der Übersicht (bis 29.12. eigenes Menü): pro Lektion Ablauf, Material, Drucken, Bereitlegen; dazu Prüfungen, offene Nachbesprechungen, fällige Wiederholungen. Rechnet nur mit den Daten der App, schickt keine Erinnerung.
- [ ] Mit einer echten Woche ausprobieren.

### Wiederholung in der Lern-App (gebaut 23.12.2026, Lern-App Version 20)
Klasse → «Lern-App» → «Wiederholung» (Zusatzfunktion): Aufgaben unter 60 % (mindestens 5 Antworten, Lern-App und digitale Arbeitsblätter) kommen nach 2 bis 6 Wochen als Kapitel «Nochmals üben» wieder, gleich oder von Claude neu gestellt. Nur mit Freigabe von Alex. Nutzt `lernapp_inhalte`, keine Änderung an Supabase.
- [ ] Mit echten Ergebnissen einer Klasse prüfen (bisher nur mit nachgebauter Gegenstelle getestet).
- Bekannt: Alle bekommen dieselben Aufgaben, weil die Daten anonym sind.

### Beamer im Unterricht (gebaut 23.12.2026)
Tab «3 Unterricht» → «Beamer»: Material gross, daneben bis zu vier Werkzeuge. Steuerung im Tab, Anzeige im zweiten Fenster (`#beamer-<Lektion>`). Der Stand ist pro Lektion automatisch gespeichert, dazu Vorlagen.
- Entscheide Alex 22.12.2026: Der Beamer zeigt immer, was Alex auswählt, auch Gesperrtes. Projiziert wird vom Mac über Apple TV als separater Bildschirm.
- [ ] Am Mac testen: Apple TV als separater Bildschirm, Beamer-Fenster im Vollbild, Ton des Timers.
- [ ] Aufbau, Bilder der Sozialformen und Werkzeuge abnehmen.
- [x] «Mitschauen» auf den Geräten der Klasse (gebaut 25.12.2026): nur per Knopf in der Beamer-Steuerung, nie automatisch, nur Freigegebenes, sonst «Schau nach vorne». Im Test 1 bis 3 Sekunden Verzögerung beim Blättern, bis etwa 6 beim Start. Endet per Knopf, beim Schliessen der Lektion oder nach 3 Stunden.
- [ ] «Mitschauen» im Schul-WLAN mit echten Geräten testen. Während dem Mitschauen fragt jedes Gerät etwa alle 2 Sekunden (sehr kleine Abfrage).
- [x] Zu korrigieren (29.12.2026): Knopf mit der Anzahl offener Antworten im Kopf jeder Seite, Liste der Blätter, Sprung zur ersten offenen Antwort, «Nicht bewerten». Offene Antworten früherer Versionen lassen sich ebenfalls bewerten.
- [x] Freitexte automatisch von Claude korrigieren (29.12.2026): pro Klasse einschaltbar, Unsicheres bleibt zu korrigieren.
- [ ] Alex: etwa 20 automatisch korrigierte Antworten mit eigener Bewertung vergleichen. Mit der Schulleitung klären, dass Freitexte ohne Klick an Claude gehen.
- [x] Unterricht auf einer Seite (28.12.2026): Leiste mit QR-Code oben, links die Beamer-Steuerung, rechts die kleine Live-Statistik und das Freigeben mit Vorschau und Bearbeiten. Unter 1000 Pixel Breite untereinander.
- [ ] Alex: vier alte Prüfhinweise in den Lern-App-Inhalten vom 5.1. und 15.1. entfernen («Mit Claude überarbeiten», «Änderungen freigeben»).
- [x] OneDrive: Upload als PDF funktioniert (Alex, 29.12.2026).
- [ ] Alex: am eigenen Mac anschauen, ob Grösse und Aufteilung passen.
- Textfeld (23.12.2026): eigener Text als Band unten auf dem Beamer, zusätzlich zu Material und Werkzeugen.

### Gleiche Lernende in mehreren Klassen, z. B. NuT, MuI, TZ (geprüft 29.12.2026, Lern-App Version 29)
Jeder Klassenlink öffnet die richtige Klasse, der Name steht oben. Ohne Klassenlink erscheint die zuletzt geöffnete.
- [x] (Version 31, 29.12.2026) Fehler: Noch nicht gesendete Übungsantworten (bis 7) gehen nach einem Klassenwechsel an die neue Klasse. Die Klasse muss an der Antwort hängen bleiben (`auswertung.js`, `senden`).
- [x] (Version 31) Fehler: Sind zwei Klassen gleichzeitig in zwei Tabs offen, zählt die zuletzt geöffnete für beide. Jeder Tab muss seine Klasse behalten.
- [x] (Version 31) Auswahl «Meine Klassen» in der Lern-App zum Umschalten, ab zwei geöffneten Klassenlinks.
- [ ] Mit zwei echten Klassen auf iPhone und iPad ausprobieren.
- Punkte, Pokale und Figur gelten über alle Klassen zusammen. Gleiche Kapitel-Kennung in zwei Klassen: gleicher Lernfortschritt.
- Arbeitsblätter und Lektionslinks sind nicht betroffen, sie gehören fest zu einer Klasse.

### Idee: Persönlicher Zugang mit QR-Code (Alex 29.12.2026, noch nicht entschieden)
Alle Lernenden bekommen einen QR-Code und sind damit angemeldet, ohne Namen oder Passwort. Ein Konto für alle Fächer; Punkte, Fortschritt und Abgaben bleiben beim Gerätewechsel erhalten, Alex kann Ergebnisse zuordnen.
- Hebt den Entscheid vom 21.12.2026 auf (Arbeitsblätter nur anonym, keine Nummern oder Pseudonyme).
- [ ] Zuerst mit der Schulleitung klären: Mit zuordenbaren Codes sind es Personendaten. Zweck, Aufbewahrung, Löschen, Information der Eltern, Supabase in Irland.
- [ ] Entscheiden: Wozu zuordnen (Förderung, Rückmeldung, Noten)? Nur freiwilliges Speichern des Fortschritts oder auch Abgaben mit Zuordnung?
- [ ] Entscheiden: Wo liegt die Liste «Code gehört zu»? Vorschlag: nur bei Alex, die App kennt nur Codes oder Spitznamen.
- Risiken: Wer einen fremden Code fotografiert, ist in dessen Konto (Code sperren und neu ausstellen). Verlorene Codes, geteilte Geräte (Abmelden). Automatische Korrektur durch Claude neu beurteilen, wenn Antworten zuordenbar sind.

### Eigene Dateien, Bilder, Videos, Links (gebaut 23.12.2026)
Tab «2 Material»: Word und PowerPoint werden bearbeitbar übernommen, PDF, Bilder und MP4 bleiben, wie sie sind. Editor mit Bild, Link und Video. Die Dateien liegen im privaten Speicher des Artifacts.
- [ ] Mit echten Word- und PowerPoint-Dateien von Alex testen (bisher nur mit einfachen Testdateien).
- Bekannt: Das genaue Aussehen von Word und PowerPoint geht verloren; Textfelder in Word und Diagramme fehlen.
- Die vollständige Sicherung (Einstellungen → Sicherung) enthält auch die Dateien. «Nur Daten (JSON)» enthält sie nicht.
- Bekannt: Lange PDF auf den Geräten der Klasse brauchen Datenvolumen (Test: 10 Seiten rund 3 MB pro Gerät).

### Planungs-App teilen, exportieren und ohne Claude nutzen (Wunsch Alex 23.12.2026, noch nicht gebaut)
Heute läuft die App nur in Claude: Datenbank, Dateispeicher, Anmeldung, KI, Diktat und die Verbindungen zu OneDrive und Supabase kommen von dort. Der Code liegt offen auf GitHub, startet allein aber nicht.
- [x] **Exportieren** (gebaut 23.12.2026): vollständige Sicherung als ZIP (Daten, hochgeladene Dateien, alle Unterlagen als HTML) und Wiedereinlesen. Grundlage für die beiden anderen Punkte.
- [x] **Neutrale Version zum Weitergeben** (1.1.2027): eigene private Kopie pro Person, Schule und Logo in den Einstellungen, Lern-App aus. Anleitung in `WEITERGEBEN.md`.
- [ ] Mit einem fremden Claude-Konto ausprobieren.
- [ ] Anleitung für eigene Lern-App mit eigener Datenbank (Tabellen und Funktionen in Supabase).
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
- [x] Probetest pro Prüfung (29.12.2026, Lern-App Version 27): Klasse → Themen & Prüfungen, Claude erstellt, Alex bearbeitet und gibt frei. «Prüfung geschrieben» zieht ihn zurück.
- [ ] Probetest mit einer echten Prüfung ausprobieren.
- [x] Drei neue Spiele (29.12.2026, Lern-App Version 27): Fussball-Match, Elfmeterschiessen, Hühnerjagd.
- [x] Punkte, Pokale, Abzeichen mit einstellbarem Lern-Bonus (29.12.2026, Lern-App Version 28).
- [x] Gemeinsames Klassenziel statt Rangliste (29.12.2026, Lern-App Version 29), auch als Beamer-Werkzeug.
- [x] Tagesaufgabe und Hund gestalten (29.12.2026, Lern-App Version 29).
- [x] Gruppen einteilen mit gespeicherten Spitznamen (29.12.2026): Klasse → Gruppen und Beamer, fragt pro Lektion, wer fehlt.
- [ ] Gruppen am Mac und am iPhone ausprobieren.
- [ ] Idee, noch nicht entschieden: Klassenduell.
- [ ] Spiele auf echten Handys ausprobieren: Steuerung und Schwierigkeit.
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
- [x] Design pro Fach (29.12.2026): NuT, MuI, TZ, Informatik, Sport, Sonstiges statt der sieben Themenfarben. Der Skill `halingen-design-variation` hat noch die alte Tabelle.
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
- [x] Zeitleiste der Jahresplanung war bei vielen Blöcken lang (25.12.2026): Abschnitte sind zuklappbar, bei langen Plänen ist nur der erste offen.

## Aufräumen (Entscheid offen)
- Repos «Workflow» und «Lernapp-Geruest» sind öffentlich (GitHub Pages braucht beim Gratis-Konto ein öffentliches Repo).
- Alter Branch `claude/nur-planungsapp` in der MuI-App (Klasse-Wartmann) löschen.

### Vereinfachung der Planungs-App (gebaut 29.12.2026)
Vier statt fünf Tabs, «+ Neu» statt fünf Kästen, Freigabe nur im Unterricht, Phasen und Seltenes zugeklappt, Woche in der Übersicht, Zusatzfunktionen ausblendbar, nur noch PH-Präparation, kurze Hilfe. Nichts gelöscht.
Offen: auf iPhone, Mac und mit echtem Claude ausprobieren.
Bekannte Lücken: Die Planungs-App sichert ihre Daten nicht von selbst (nur ZIP von Hand). Zwei offene Tabs der Lern-App können Punkte überschreiben.
