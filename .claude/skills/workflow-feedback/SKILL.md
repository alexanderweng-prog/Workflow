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

## 5. Lern-App-Paket erstellen
Normalerweise sind die Lern-App-Inhalte schon vor der Lektion in der Planungs-App erstellt und über Supabase freigegeben (Tab «2 Material»). Dann hier nur Ergänzungen aus der Nachbesprechung vorschlagen; ein Paket fürs GitHub-Archiv nur, wenn Alex es will.
Aus dem tatsächlich behandelten Stoff und dem Material (nicht aus dem geplanten, falls abweichend):
- Datei `faecher/<fach>-<klasse>/app-pakete/<JJJJ-MM-TT>-<kapitel-id>.json` nach `vorlagen/lektion-beispiel.json`.
- **Kapitel = Thema.** Mit `node werkzeuge/lektion.mjs kapitel --app <app>` prüfen, ob das Thema schon ein Kapitel hat (auch in der Repetition) und dessen id verwenden. Neue id nur für ein neues Thema. Das Werkzeug lehnt Termin-Namen ab.
- 1–4 neue Lernkarten (nur was nicht schon da ist), 4–10 Übungen (auswahl, mehrfach, zuordnen, höchstens 1 offen, jede mit Erklärung), 0–1 Sortieraufgabe.
- Schwerpunkt auf Stoff, der laut Nachbesprechung noch nicht sitzt.
- Lern-App-Repo laut `config/apps.json` → `lernapp` (nur das Gerüst) mit `add_repo` (access "push") holen, dann `pruefen` und `vorschau`. Die MuI- und die Sporttheorie-App sind nicht verbunden und werden nie geändert.

## 6. Freigabe (Pflicht)
Alex in einer Nachricht zeigen:
- Liste der Dateien für OneDrive (nur Schülerunterlagen; Lösungen nur, wenn Alex das will),
- die App-Vorschau,
- die Änderungen an der Jahresplanung.
Frage: «Soll ich die Unterlagen in OneDrive veröffentlichen und die Lern-App aktualisieren?» Ohne Ja nichts veröffentlichen. Einzeln freigeben ist möglich.

## 7. OneDrive (nach Ja)
Ordner laut `config/apps.json`: `<hauptordner>/<Fach> <Klasse>/<Thema>/` – thematisch, nicht nach Datum. Dateinamen tragen das Datum.
1. `sharepoint_folder_search` nach den Ordnern; fehlende mit `sharepoint_create_folder` anlegen (eine Ebene pro Aufruf).
2. Dateien mit `sharepoint_upload_file` hochladen (Dateireferenz `sha256:<hash>:<pfad>`), `conflictBehavior: "fail"`. Bei Konflikt (verbesserte Version) Alex fragen, dann `replace`.
3. `webUrl` von Themenordner und Dateien notieren.
OneNote: Die Anbindung kann OneNote nicht beschreiben. Alex bekommt am Schluss einen fertigen Textblock zum Einfügen in die OneNote-Seite der Lektion (Datum, Thema, Ziele in Schülersprache, Links zu den Dateien und zum Themenordner).
Die Klassen-Freigabe (Link, nur Ansehen) setzt Alex einmal pro Themenordner oder einmal für den Fach-Ordner selbst.

## 8. Lern-App (nach Ja)
`node werkzeuge/lektion.mjs einfuegen <paket> --app <app>`, im App-Repo `git diff --stat`, Commit «Lektion <datum>: <Thema>», Push auf `main` (Veröffentlichung siehe `config/apps.json` → `lernapp`).
Ohne Push-Recht: geänderte `inhalt/thema.js` an Alex geben mit Hinweis «GitHub → inhalt → Add file → Upload files».

## 9. Abschluss
Workflow-Repo committen und pushen («Nachbesprechung <datum> <thema>»). Alex kurz: was gespeichert, was veröffentlicht (Links), was in der App neu ist, was in der Jahresplanung verschoben wurde, OneNote-Textblock.
