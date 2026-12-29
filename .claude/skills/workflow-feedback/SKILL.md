---
name: workflow-feedback
description: Nachbesprechung nach einer gehaltenen Lektion. Bespricht mit Alex jede Phase (Sozialform, Methode, Material, Zeit), hält fest, was gut lief und wie weit die Klasse kam, passt die Jahresplanung an, veröffentlicht die Schülerunterlagen in OneDrive (Link für OneNote) und ergänzt die Lern-App thematisch. Auslöser: "Lektion ist vorbei", "Feedback zur Lektion", "Nachbesprechung", "heute kam dran".
---

# Nachbesprechung, Anpassung, Veröffentlichung, Lern-App

## 1. Lektion finden
Geplante Lektionsdatei suchen (Datum, Fach, Klasse). Gibt es keine (Lektion ohne Planung), Alex fragen, was drankam, und eine Lektionsdatei mit dem tatsächlichen Ablauf anlegen.

## 2. Besprechung, Phase für Phase
Als Gespräch, nicht als Formular. Pro Phase aus dem Ablauf eine kurze Frage, z. B.:
«Einstieg, stummer Impuls im Plenum, 5′ geplant: Wie kam er an, wie lange dauerte er?»
- Pro Phase festhalten: + / ~ / −, Beobachtung, reale Zeit, was nächstes Mal anders.
- Nachfragen, wenn etwas unklar ist; eigene Einschätzung geben (auch kritisch), z. B. zu viel Stoff, Methode passt nicht zur Phase.
- Am Schluss: Welche Ziele erreicht (ganz/teilweise/nicht)? Was ist offen? Besonderheiten der Klasse?
- Schüler­namen nicht übernehmen.
Wenn Alex kurz angebunden ist: alle Phasen in einer Nachricht abfragen.

## 3. Festhalten
- Lektionsdatei: Abschnitt «Nachbesprechung» füllen, Stand «besprochen».
- `erfahrungen.md`: nur übertragbare Erkenntnisse, kurz, mit Datum und Fach/Klasse, im passenden Abschnitt (Sozialformen, Methoden, Material, Zeitplanung, Klassen). Bestehende Einträge ergänzen statt doppeln.
- Material verbessern, wenn in der Besprechung Fehler oder Unklarheiten auftauchten (neue Version, gleicher Name).

## 4. Jahresplanung anpassen
- Status der Lektion: gehalten / teilweise.
- Was offen blieb, in die nächste Lektion des Themas übernehmen; folgende Zeilen verschieben, wenn nötig.
- Zeigt sich, dass ein Prüfungstermin nicht mehr reicht: Alex sagen, Vorschlag machen.
- Eintrag im Änderungsprotokoll. Änderungen Alex kurz zeigen.

## 5. Lern-App ergänzen
Lern-App-Inhalte werden vor der Lektion in der Planungs-App erstellt (Tab «2 Material») und freigegeben (Tab «3 Unterricht»). Nach der Lektion: in der Planungs-App, Tab «4 Nachbesprechung» → «Ergänzungen vorschlagen». In Claude Code ohne Planungs-App nur einen Vorschlag zeigen (Karten, Übungen, was entfernt werden soll) und Alex auf die Planungs-App verweisen. Nie `inhalt/thema.js` des Gerüsts ändern.

## 6. Freigabe (Pflicht)
Alex in einer Nachricht zeigen:
- Liste der Dateien für OneDrive (nur Schülerunterlagen; Lösungen nur, wenn Alex das will),
- den Vorschlag für die Lern-App (freigeben in der Planungs-App),
- die Änderungen an der Jahresplanung.
Frage: «Soll ich die Unterlagen in OneDrive veröffentlichen?» Ohne Ja nichts veröffentlichen. Einzeln freigeben ist möglich.

## 7. OneDrive (nach Ja)
Ordner laut `config/apps.json`: `<hauptordner>/<Fach> <Klasse>/<Thema>/` – thematisch, nicht nach Datum. Dateinamen tragen das Datum.
1. `sharepoint_folder_search` nach den Ordnern; fehlende mit `sharepoint_create_folder` anlegen (eine Ebene pro Aufruf).
2. Dateien mit `sharepoint_upload_file` hochladen (Dateireferenz `sha256:<hash>:<pfad>`), `conflictBehavior: "fail"`. Bei Konflikt (verbesserte Version) Alex fragen, dann `replace`.
3. `webUrl` von Themenordner und Dateien notieren.
OneNote: Die Anbindung kann OneNote nicht beschreiben. Alex bekommt am Schluss einen fertigen Textblock zum Einfügen in die OneNote-Seite der Lektion (Datum, Thema, Ziele in Schülersprache, Links zu den Dateien und zum Themenordner).
Die Klassen-Freigabe (Link, nur Ansehen) setzt Alex einmal pro Themenordner oder einmal für den Fach-Ordner selbst.

## 9. Abschluss
Workflow-Repo committen und pushen («Nachbesprechung <datum> <thema>»). Alex kurz: was gespeichert, was veröffentlicht (Links), was in der App neu ist, was in der Jahresplanung verschoben wurde, OneNote-Textblock.
