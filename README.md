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
- Material: Upload in OneDrive (`Workflow Unterricht/<Fach Klasse>/<Thema>`), Text für OneNote; Lern-App-Inhalte und Arbeitsblätter mit Freigabe im Tab «3 Unterricht», direkt über Supabase.
- Die Datenbank der App ist die Quelle der Wahrheit. Was die Lernenden sehen, liegt in Supabase und wird jede Nacht in ein privates Repo gesichert.

## Weitergeben

Der Code ist neutral. Eine eigene Version einrichten: [`WEITERGEBEN.md`](WEITERGEBEN.md).

## Verbundene Lern-App

Verbunden ist nur das Lern-App-Gerüst `alexanderweng-prog/Lernapp-Geruest`, online unter https://alexanderweng-prog.github.io/Lernapp-Geruest/ (`config/apps.json` → `lernapp`).
Die MuI-App (Klasse-Wartmann) und die Sporttheorie-App bestehen weiter, sind aber nicht verbunden: Planungs-App und Workflow ändern sie nicht.

## Wer darf Inhalte ändern?

Material (Arbeitsblätter, Präsentationen …) und Lern-App-Inhalte ändern sich nur über die Planungs-App und diesen Workflow.
Das Lern-App-Gerüst hat dafür keinen eigenen Editor; `inhalt/thema.js` bleibt leer.

## Benutzen ohne App

In einer Claude-Code-Sitzung mit diesem Repo:

| Was | Sagen | Skill |
|---|---|---|
| Jahresplanung | «Jahresplanung MuI 7a für 2026/27» | `/workflow-jahresplanung` |
| Lektion vorbereiten | «Plane die nächste MuI-Lektion, Gruppenarbeit wäre gut» | `/workflow-lektion` |
| Nach der Lektion | «MuI-Lektion von heute ist vorbei» | `/workflow-feedback` |
| Nach der Prüfung | «MuI-Prüfung 1 ist geschrieben» | `/workflow-pruefung` |
| Unklar / Stand | «Was steht an?» | `/workflow` |

Veröffentlicht wird nur nach deinem Ja.

## Ablage

```
faecher/<fach>-<klasse>/
  jahresplanung.md            Themen (= App-Kapitel), Prüfungen, Wochenplan mit Status, Änderungsprotokoll
  lektionen/<datum>-<thema>.md  Ziele, Ablauf (Phase, Zeit, Sozialform, Methode, Material), Nachbesprechung
  material/<thema>/           Arbeitsblätter, Dossiers, Folien, Lösungen (docx, pptx, pdf)
  probetests/                 gesicherte Probetests früherer Prüfungen
erfahrungen.md                was gut geklappt hat (Sozialformen, Methoden, Material, Zeit, Klassen)
vorlagen/                     Muster für Jahresplanung, Lektion; lernapp-sicherung/ für das private Sicherungs-Repo
config/apps.json              verbundene Lern-App (Gerüst), OneDrive-Ordner
werkzeuge/lektion.mjs         früheres Werkzeug für App-Pakete (nicht mehr im Ablauf)
```

## Lern-App: Themen statt Termine

- Jedes Kapitel ist ein Thema. Eine Lektion ergänzt das Kapitel ihres Themas (neue Karten, Übungen, Sortieraufgaben).
- Bis zur Prüfung: Kapitel im Bereich **aktuell**. Nach der Prüfung («Prüfung geschrieben → Themen in Repetition» in der Planungs-App) im Bereich **Repetition**; alle Inhalte bleiben, die Schüler/innen wählen pro Kapitel, ob es mitkommt.
- Pro Thema umschaltbar in der Planungs-App (Klasse → «Themen & Prüfungen», Spalte «Lern-App»). Neue Inhalte zu einem Thema in der Repetition machen es wieder «aktuell».
- Alles kommt über Supabase und gilt nur für Geräte, die den Klassenlink geöffnet haben. Jede Klasse sieht nur ihre eigenen Inhalte.

## Früheres Werkzeug

`werkzeuge/lektion.mjs` fügte App-Pakete in `inhalt/thema.js` ein. Es ist nicht mehr Teil des Ablaufs (seit 22.12.2026 läuft alles über Supabase) und bleibt nur zum Nachschlagen.

## Grenzen und offene Punkte

1. **OneNote** ist über die Microsoft-365-Anbindung nicht beschreibbar. Claude legt die Dateien in OneDrive ab und gibt dir pro Lektion einen Textblock mit Links zum Einfügen in OneNote.
2. **Konto:** Die Microsoft-365-Anbindung ist zurzeit mit einem *privaten* Microsoft-Konto verbunden. Für das Schulkonto neu verbinden (Schul-IT: erlaubt? Link-Freigabe an Schüler/innen erlaubt?).
3. **Freigabe an die Klasse** (Link, nur Ansehen) setzt du selbst in OneDrive; die Anbindung kann keine Freigaben setzen. Am einfachsten einmal pro Fach-Ordner.
4. **Gerüst online:** https://alexanderweng-prog.github.io/Lernapp-Geruest/ (GitHub Pages, aktualisiert sich bei jedem Push auf main).
5. **Gedächtnis** steckt in diesem Repo (Jahresplanung, Lektionsdateien, `erfahrungen.md`). Eine neue Claude-Sitzung weiss nur, was hier gespeichert ist. Darum wird nach jeder Phase gepusht.
