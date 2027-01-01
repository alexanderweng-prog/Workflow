# Workflow

Unterrichts-Workflow von Alex: Jahresplanung → Lektion planen mit Material → Nachbesprechung (Phase für Phase) → Jahresplanung anpassen, Schülerunterlagen in OneDrive veröffentlichen, Lern-App thematisch ergänzen → nach der Prüfung Kapitel in die Repetition.
Einstieg: Skill `workflow` (Übersicht), Phasen in `workflow-jahresplanung`, `workflow-lektion`, `workflow-feedback`, `workflow-pruefung`.

- Schweizer Hochdeutsch (kein ß), keine Floskeln, Kritik offen, Unwissen zugeben.
- Design: Alle Unterlagen folgen immer den aktuellen Designvorgaben von Alex: Skills `halingen-unterricht-design` und `halingen-design-variation` (bei Widerspruch gilt die Variation). Ausnahme: In der App gibt es ein Design pro Fach (NuT, MuI, TZ, Informatik, Sport, Sonstiges; Entscheid Alex 29.12.2026), nicht pro Thema. Vor jedem Erstellen die Skills neu lesen, nicht aus dem Gedächtnis arbeiten. In der Planungs-App stehen die Vorgaben in `planungs-app/design.js` und der Stil-Pool in `planungs-app/stile.js`; weicht sie von den Skills ab, Alex darauf hinweisen und nachführen.
- Der Code im Repo ist die neutrale Version zum Weitergeben (`WEITERGEBEN.md`, `werkzeuge/neutral.sh`). Eigene Adressen, Schulname und Logos nie in den Code schreiben: Sie stehen in `planungs-app/eigen.js`, `logo.js` und `logo-ph.js` (nicht im Repo) und werden über `window.__SCH` gelesen.
- Das Schullogo (`planungs-app/logo.js`) und das Logo der PH (`planungs-app/logo-ph.js`) liegen nur im privaten Artifact, nie in diesem öffentlichen Repo.
- Lern-App-Kapitel = Themen, nie Termine.
- Nichts für Schüler/innen Sichtbares ohne ausdrückliches Ja von Alex veröffentlichen.
- Keine Schülernamen oder Personendaten speichern.
- Material und Lern-App-Inhalte ändern sich nur über die Planungs-App: Die Lern-App holt Inhalte, Arbeitsblätter und
  «aktuell/Repetition» über Supabase («NuT Gaming»), nur mit Klassenlink. `inhalt/thema.js` bleibt das leere Gerüst: nie Inhalte einfügen.
- Unterrichtsbereich: `planungs-app/unterricht.js` (Freigabe pro Lektion) und `unterricht.html` der Lern-App. Gesperrtes, Lösungen in Aufgaben, Abschnitte für die Lehrperson und Notizen zu Folien nie an die Seite der Klasse liefern. Arbeitsblätter sind dort ausfüllbar (`blatt.js` → `ausMaterial`, `design.js` → `eingabeHtml`).
- Medien: `planungs-app/medien.js` (Hochladen, Word-/PowerPoint-Import, Bild/Link/Video in Dokumenten, Speicher `assets`). In der Datenbank steht nur die Kennung, nie das Bild. Ein neuer Abschnitt-Typ muss in Vorschau, Word, PowerPoint, PDF, HTML und `fuerNetz` gerendert werden; `retten` schützt Medien, wenn Claude ein Dokument überarbeitet.
- Beamer: `planungs-app/beamer.js`, Stand in der Sammlung `beamer` (ID der Lektion, Vorlagen `vorlage-…`). Zeigt auch Gesperrtes, aber nie Präparation und Methodenerklärung. Gruppen nur mit Nummern.
- Mitschauen: `mitWert()` in `beamer.js` bestimmt Teil und Folie, `mitSenden`/`mitSchalten` in `unterricht.js` schreiben `mit_ref`, `mit_folie`, `mit_zeit` in `lernapp_unterricht`. Die Geräte fragen `lernapp_mit(code)`; der Server gibt nur Freigegebenes weiter. Nie automatisch starten.
- Folgeblätter: `planungs-app/folge.js`, Blätter in der Sammlung `blaetter` mit `stufe` und `haupt`; überall ausfiltern, wo Arbeitsblätter einer Lektion aufgezählt werden (`!b.stufe`). Den Vorschlag rechnet der Server (`lernapp_folge`, `lernapp_anteil`) nach den gleichen Regeln wie `bewerte()` in `blatt.js` und in der Lern-App: Änderungen immer an allen drei Orten. Freitexte mit Musterlösung zählen, sobald sie bewertet sind: `korrektur.js` schreibt die Punkte nach `lernapp_abgaben.offen`, `lernapp_folge` findet die Abgabe über gleiche Antworten (keine Kennung). Nur geprüfte Blätter gehen online.
- Kästchen (☐) in Tabellen: `kreuzZeile`/`kreuzListe` in `design.js` (gleiche Schlüssel!). Die Kreuze liegen in `lernapp_kreuze` mit eigener Kennung; die Planungs-App fragt nur Summen ab, erst ab 5 Geräten. Nie einzelne Zeilen laden.
- Sicherung: `planungs-app/sicherung.js` (ZIP mit `daten.json`, `inhalt.json`, `dateien/`, `Unterlagen/`). Einlesen löscht nie etwas und ändert Supabase nicht, gleicht nur den Freigabestand ab. Neue Kennungen der Dateien stehen in `einstellungen/dateiwege`. ZIP nie ins Repo legen.
- Wiederholung: `planungs-app/wiederholung.js`, ein Dokument `lerninhalte/wh-<Klasse>` pro Klasse, Kapitel-id `nochmals` in der Lern-App (`inhalte.js` zieht die Fragen aus ihrem Kapitel dorthin um). Nie ohne Freigabe von Alex.
- Probetest: `planungs-app/probetest.js`, ein Dokument `lerninhalte/pt-<Prüfung>` pro Prüfung mit `inhalt.probetest` (kein `inhalt.kapitel`!), in der Lern-App `M.probetests`. Nie ohne Freigabe von Alex, nie echte Prüfungsfragen.
- Punkte und Pokale: `planungs-app/punkte.js`, ein Dokument `lerninhalte/pk-<Klasse>` mit `inhalt.punkte` { an, bonus } (kein `inhalt.kapitel`!), in der Lern-App `punkte.js`. Punkte bleiben auf dem Gerät.
- Gruppen: `planungs-app/gruppen.js`. Nur Spitznamen (Entscheid Alex 29.12.2026), in `einstellungen/gr-<Klasse>`; nie in Prompts, Lern-App oder Supabase. Abwesende nur für die laufende Lektion, keine Absenzenliste.
- Klassenziel: `planungs-app/klassenziel.js`, Dokument `lerninhalte/kz-<Klasse>` mit `inhalt.ziel`, Stand über die Supabase-Funktion `lernapp_ziel` (nur eine Zahl, höchstens 25 pro Aufgabe und Tag). Keine Rangliste, keine Einzelwerte.
- Zu korrigieren: `planungs-app/korrektur.js` (Knopf im Kopf jeder Seite, `blaetter.korrBis`). Automatische Korrektur pro Klasse (`klassen.autoKorr`, standardmässig aus), Ergebnis in `blaetter.auto`; eigene Punkte nie überschreiben, Unsicheres und Aufgaben ohne Musterlösung nur vorschlagen.
- Alles erstellen: `planungs-app/komplett.js` (`lektionen.matAuftrag` als fortsetzbare Auftragsliste, `material.vorschlag`, Prüfung «Fehlt noch etwas?», Lösungsblätter aus dem Feld `loesung`).
- Lehrmittel: `planungs-app/lehrmittel.js` (Inhaltsverzeichnis → `klassen.jpBuch` → `themen.buch`). Nur Titel und Seiten, nie Buchinhalte speichern; Prompts sagen immer, dass der Seiteninhalt unbekannt ist.
- Wochenüberblick: `planungs-app/woche.js` (`material.druck`, `lektionen.ohneMaterial`).
- Archiv: `planungs-app/archiv.js`. Keine zweite Ablage: zeigt vergangene Lektionen aller Klassen. `klassen.archiviert`, `klassen.nurArchiv` (gelöscht, Lektionen behalten), `lektionen.archiv`, `lektionen.aus`. Ganze Klasse übernehmen: `uebernahme.js` (Entwurf `jpEntwurf.vorlage` in der Zeitleiste von `jahr.js`, danach Kopie nach `klassen.jpKopie`, fortsetzbar dank `kopieVon`). Neue Übersichten immer mit `P.klassenAktiv()` und `P.lektionAktiv(x)`. Kopien nie mit Code, Freigabe oder Abgaben.
- Lehrplan: `planungs-app/lehrplan.js`, Sammlung `lehrplan`, `themen.komp`/`lektionen.komp`. Claude nennt nur Nummern aus der geprüften Liste; Code und Wortlaut setzt immer die App ein. Lehrplantext nie ins Repo.
- PH-Präparation: `planungs-app/ph.js`, Art `praepph` (nur Lehrperson, ohne Logo). Abschnitte in `FEST` setzt die App ein; Namen (`einstellungen/ph`, `lektionen.ph`) nie in einen Prompt. In Tabellenzellen: «⏎» = neue Zeile, `**…**` = ganze Zelle fett. Beispiele der PH nicht ins Repo.
- Live-Statistik: `planungs-app/live.js`, Zwischenstände in `lernapp_zwischen` (zufällige Kennung pro Blatt, offene Antworten nur als «ausgefüllt», nach 20 Stunden gelöscht, nie in Sicherung oder Auswertung). Zeichnet nur `#un-live`, nie die ganze Ansicht.
- Sicherung: jede Nacht per GitHub Action in ein privates Repo (Repo `Sicherung-Workflow-App`, Vorlage `vorlagen/lernapp-sicherung/`). Nie Lösungen, Abgaben oder Antworten in ein öffentliches Repo.
  Verbunden ist nur das Lern-App-Gerüst (`config/apps.json` → `lernapp`); es hat keinen Editor, keinen KI-Import und kein «Material laden».
- Die MuI-App (Klasse-Wartmann) und die Sporttheorie-App sind nicht verbunden: nie ändern.
- Nach jeder Phase committen und pushen: das Repo ist das Gedächtnis.

### Planungs-App: Datenverlust vermeiden (seit 29.12.2026)
- `speichern()` meldet Fehler dauerhaft (`#sp-warn`) und holt sie selbst nach (`fehlgeschlagen`, `nachholen`). Verzögerte Eingaben gehen bei `pagehide`/`visibilitychange` sofort hinaus.
- Vor einem Claude-Aufruf gelesene Daten nie zurückschreiben: nach dem Aufruf `S…` frisch lesen.
- Ersetzt Claude eine Planung, liegt die alte in `lektionen.planVorher`. Phasennummern in `unterricht`, `beamer` und `feedback.phasen` ziehen über `phasenNummern` mit.
- Sperren (`ui.busy`) immer mit Lektions- oder Dokument-ID.

## Oberfläche einfach halten (seit 29.12.2026)
- Ein Ort zum Erstellen: Tab «2 Material» → «+ Neu» (`neuesMaterial` in `app.js`). Ein Ort zum Freigeben: Tab «3 Unterricht». Keine weiteren Freigabeknöpfe anderswo einbauen (Ausnahmen: Wiederholung und Probetest, sie gehören zu keiner Lektion).
- Pro Dokument sichtbar nur «Öffnen» und «Mehr», pro Zeile im Unterricht nur «Mehr» und der Schalter.
- Seltenes kommt in `klapp(schlüssel, titel, stand, inhalt)`. Der Stand steht in der Titelzeile. Offen/zu merkt sich `ui.auf`.
- Zusatzfunktionen (`ZUSATZ` in `app.js`): Gruppen, Wiederholung, Probetest, Klassenziel. Zuerst ausgeblendet, sichtbar sobald eingeschaltet oder benutzt.
- Neue Präparationen nur im PH-Format (`ph.js`). Die Art `praeparation` bleibt nur für alte Dokumente.
- Hilfe: rund 1500 Wörter. Neues ersetzt Altes, statt dazuzukommen. Alte Abschnittsnamen leitet `JETZT` in `hilfe.js` um.
- Punkte nur bei Prüfungen, Probeprüfungen, Lernkontrollen und Tests (seit 31.12.2026): `mitPunkten(titel)` in `app.js`, gleiche Regel in `blaetter.js` der Lern-App. Auf allen anderen Unterlagen nie Punkte anzeigen. Intern rechnet die App weiter damit (Auswertung, Folgeblätter).
- OneDrive: Ordner nie nur am Namen erkennen. Ein Treffer gilt nur mit passendem `folderPath` (`sucheOrdner` in `ki.js`), sonst landen Dateien in der falschen Klasse. Gefundene Ordner mit `onedrivePfad` speichern.
