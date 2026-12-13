# Workflow

Unterricht vorbereiten, halten, nachbesprechen, veröffentlichen – mit Claude.

```
Jahresplanung ──► Lektion planen + Material ──► Lektion halten ──► Nachbesprechung
      ▲                                                               │
      └──────── Anpassung (Stand, Erfahrungen) ◄──────────────────────┤
                                                                      ├─► OneDrive (Schülerunterlagen) + Textblock für OneNote
                                                                      └─► Lern-App: Thema-Kapitel ergänzen
Prüfung ──► Themen der Prüfung wandern in der Lern-App in die «Repetition» (Schüler/innen wählen an oder ab)
```

## Planungs-App (Hauptwerkzeug)

https://claude.ai/artifact/Cuqo7FyJoG79q1PDTy5g4r – Quellcode in `planungs-app/`.

- Mehrere Klassen und Fächer, je mit Schuljahr, Wochentagen (45′/90′), Ferien und Lern-App.
- Jahresplanung pro Klasse (Themen = Lern-App-Kapitel, Prüfungen), mit Claude erstellt und anpassbar.
- Lektion: Ablauf mit Phasen, Zeit, Sozialform, Methode, Material; Material (Arbeitsblatt, Dossier, Präsentation, Lösung) als Word, PowerPoint, PDF.
- Nachbesprechung als Gespräch (auch diktiert), Bewertung pro Phase, Übernahme in «Erfahrungen» und in die folgenden Lektionen.
- Veröffentlichen: Upload in OneDrive (`Workflow Unterricht/<Fach Klasse>/<Thema>`), Text für OneNote, Lern-App-Paket mit Freigabe.
- Die Datenbank der App ist die Quelle der Wahrheit. Freigegebene Pakete überträgt `/workflow-app-sync` in einer Claude-Code-Sitzung in die Lern-App.

## Neue Lern-App

Leeres Gerüst ohne Thema: `alexanderweng-prog/NuT-Lernapp` (Name wird noch geändert, siehe `config/apps.json` → `vorlage`).
Für ein neues Fach kopieren, `inhalt/thema.js` anpassen, in `config/apps.json` unter `apps` und in der Planungs-App bei der Klasse eintragen.

## Wer darf Inhalte ändern?

Material (Arbeitsblätter, Präsentationen …) und Lern-App-Inhalte ändern sich nur über die Planungs-App und diesen Workflow.
Die Lern-Apps (MuI, Sporttheorie, Gerüst) haben dafür keinen eigenen Editor mehr.

## Benutzen ohne App

In einer Claude-Code-Sitzung mit diesem Repo:

| Was | Sagen | Skill |
|---|---|---|
| Jahresplanung | «Jahresplanung MuI 7a für 2026/27» | `/workflow-jahresplanung` |
| Lektion vorbereiten | «Plane die nächste MuI-Lektion, Gruppenarbeit wäre gut» | `/workflow-lektion` |
| Nach der Lektion | «MuI-Lektion von heute ist vorbei» | `/workflow-feedback` |
| Nach der Prüfung | «MuI-Prüfung 1 ist geschrieben» | `/workflow-pruefung` |
| Lern-App aus der Planungs-App aktualisieren | «Sync» | `/workflow-app-sync` |
| Unklar / Stand | «Was steht an?» | `/workflow` |

Veröffentlicht wird nur nach deinem Ja.

## Ablage

```
faecher/<fach>-<klasse>/
  jahresplanung.md            Themen (= App-Kapitel), Prüfungen, Wochenplan mit Status, Änderungsprotokoll
  lektionen/<datum>-<thema>.md  Ziele, Ablauf (Phase, Zeit, Sozialform, Methode, Material), Nachbesprechung
  material/<thema>/           Arbeitsblätter, Dossiers, Folien, Lösungen (docx, pptx, pdf)
  app-pakete/<datum>-<thema>.json  was in die Lern-App kam
  probetests/                 gesicherte Probetests früherer Prüfungen
erfahrungen.md                was gut geklappt hat (Sozialformen, Methoden, Material, Zeit, Klassen)
vorlagen/                     Muster für Jahresplanung, Lektion, App-Paket
config/apps.json              Fach → App-Repo, OneDrive-Ordner
werkzeuge/lektion.mjs         prüft App-Pakete, fügt sie ein, verschiebt Kapitel in die Repetition
```

## Lern-App: Themen statt Termine

- Jedes Kapitel ist ein Thema. Eine Lektion ergänzt das Kapitel ihres Themas (neue Karten, Übungen, Sortieraufgaben). Das Werkzeug lehnt Kapitelnamen ab, die nach Termin aussehen.
- Bis zur Prüfung: Kapitel im Bereich **aktuell** (Kacheln auf der Startseite, Teil von «Gemischt üben», «Lernen & Spielen» und Probetest).
- Nach der Prüfung: Kapitel bekommen `"bereich": "repetition"` und erscheinen im aufklappbaren Bereich «🔁 Repetition». Alle Inhalte bleiben. Die Schüler/innen wählen pro Kapitel, ob es in «Gemischt üben» und «Lernen & Spielen» mitkommt.
- Kommt ein Thema später wieder, holt das Werkzeug das Kapitel automatisch zurück zu «aktuell».

Diese Funktion ist in beiden Apps auf `main` (seit 13.12.2026).

## Werkzeug

```
node werkzeuge/lektion.mjs kapitel     --app ../klasse-wartmann
node werkzeuge/lektion.mjs pruefen     <paket.json> --app ../klasse-wartmann
node werkzeuge/lektion.mjs vorschau    <paket.json> --app ../klasse-wartmann
node werkzeuge/lektion.mjs einfuegen   <paket.json> --app ../klasse-wartmann
node werkzeuge/lektion.mjs archivieren --kapitel internet,ki --app ../klasse-wartmann
node werkzeuge/lektion.mjs app-pruefen --app ../klasse-wartmann
```

Geprüft wird mit `pruefeMaterial()` aus `gemeinsam.js` der App, also mit denselben Regeln wie im App-Editor. Braucht nur Node.js.

## Grenzen und offene Punkte

1. **OneNote** ist über die Microsoft-365-Anbindung nicht beschreibbar. Claude legt die Dateien in OneDrive ab und gibt dir pro Lektion einen Textblock mit Links zum Einfügen in OneNote.
2. **Konto:** Die Microsoft-365-Anbindung ist zurzeit mit einem *privaten* Microsoft-Konto verbunden. Für das Schulkonto neu verbinden (Schul-IT: erlaubt? Link-Freigabe an Schüler/innen erlaubt?).
3. **Freigabe an die Klasse** (Link, nur Ansehen) setzt du selbst in OneDrive; die Anbindung kann keine Freigaben setzen. Am einfachsten einmal pro Fach-Ordner.
4. **NuT-App** in `config/apps.json` eintragen, sobald das Repo feststeht.
5. **Gedächtnis** steckt in diesem Repo (Jahresplanung, Lektionsdateien, `erfahrungen.md`). Eine neue Claude-Sitzung weiss nur, was hier gespeichert ist. Darum wird nach jeder Phase gepusht.
6. Die erste Änderung an `thema.js` der MuI-App formatiert die Datei einmalig neu (Inhalt gleich, grosser Diff).
