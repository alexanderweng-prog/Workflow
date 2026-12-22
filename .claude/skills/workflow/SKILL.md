---
name: workflow
description: Übersicht über den Unterrichts-Workflow von Alex (Jahresplanung → Lektion planen mit Material → Lektion halten → Nachbesprechung mit Anpassung, Veröffentlichung in OneDrive/OneNote und Update der Lern-App → Prüfung abschliessen). Verwenden, wenn Alex "/workflow" sagt oder unklar ist, welche Phase gemeint ist; leitet an den passenden Teil-Skill weiter.
---

# Workflow – Übersicht

| Phase | Skill | Auslöser |
|---|---|---|
| 1. Jahresplanung erstellen oder anpassen | `workflow-jahresplanung` | «Jahresplanung», «Semesterplanung», «Themen verschieben» |
| 2. Lektion planen und Material erstellen | `workflow-lektion` | «Lektion planen», «nächste Lektion», «Arbeitsblatt / Folien für …» |
| 3. Lektion halten | – | Alex unterrichtet mit dem Material |
| 4. Nachbesprechung, Anpassung, Veröffentlichung, Lern-App | `workflow-feedback` | «Lektion ist vorbei», «Feedback», «Nachbesprechung», «heute kam dran» |
| 5. Prüfung abschliessen | `workflow-pruefung` | «Prüfung war», «Test ist vorbei», «neues Thema beginnt» |

Hauptwerkzeug ist die Planungs-App (Artifact «Unterrichtsplanung», Slug `607545b3-2446-455e-86e0-e367ce2b89bb`). Lern-App-Inhalte, Arbeitsblätter und «aktuell/Repetition» pro Thema gibt Alex in der Planungs-App frei; sie gehen über Supabase («NuT Gaming») direkt in die Lern-App, nur für Geräte mit Klassenlink.

Ohne klare Angabe: kurz fragen, welche Phase, Fach und Klasse.
Stand prüfen: `faecher/<fach>-<klasse>/jahresplanung.md` (Wochenplan, Status) und die letzte Datei in `faecher/<fach>-<klasse>/lektionen/`. Daraus vorschlagen, was als Nächstes ansteht.

## Grundregeln für alle Phasen
- Schweizer Hochdeutsch, kein ß, kurze Sätze, keine Floskeln. Kritik offen aussprechen. Wenn etwas unbekannt ist (z. B. Ferien­daten, Lehrmittel-Seiten), sagen statt erfinden.
- Ablage: alles im Repo `Workflow` unter `faecher/<fach>-<klasse>/` (Kleinbuchstaben, z. B. `mui-7a`, `sport-7a`, `nut-8b`). Nach jeder Phase committen und pushen.
- Lern-App-Kapitel sind **Themen**, nie Termine. Eine Lektion ergänzt das passende Thema-Kapitel.
- Alles, was Schüler/innen sehen (OneDrive-Freigabe, Lern-App), geht erst nach ausdrücklichem Ja von Alex hinaus.
- Keine Namen oder Personendaten von Schüler/innen in Dateien, Repo, App oder OneDrive. In der Nachbesprechung genannte Namen nicht übernehmen («eine Schülerin», «drei SuS»).
- Konfiguration (verbundene Lern-App = Gerüst, OneDrive-Ordner): `config/apps.json`. MuI- und Sporttheorie-App sind nicht verbunden. `inhalt/thema.js` des Gerüsts bleibt das leere Gerüst; nie Inhalte dort einfügen.
