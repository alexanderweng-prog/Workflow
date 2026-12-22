---
name: workflow-lektion
description: Eine Lektion planen (Ziele, Ablauf mit Phasen, Sozialform, Methode, Zeit, Differenzierung) und das Material erstellen (Arbeitsblatt, Dossier, Präsentation, Lösung als Word, PowerPoint, PDF). Auslöser: "Lektion planen", "nächste Lektion", "bereite … vor", "Arbeitsblatt/Folien/Dossier für …".
---

# Lektion planen und Material erstellen

## 1. Ausgangslage holen
- `faecher/<fach>-<klasse>/jahresplanung.md`: welche Lektion steht an, Thema (Kapitel-id), Ziel.
- Letzte Lektionsdatei in `faecher/<fach>-<klasse>/lektionen/`: Abschnitt «Nachbesprechung» → wo stehen wir, was ist offen.
- `erfahrungen.md`: was hat in dieser Klasse / mit diesen Methoden funktioniert.
- Wünsche von Alex (Methode, Sozialform, vorhandenes Material). Hochgeladenes Material von Alex lesen und verwenden.

## 2. Planung
Datei `faecher/<fach>-<klasse>/lektionen/<JJJJ-MM-TT>-<kapitel-id>.md` nach `vorlagen/lektion.md`.
- 1–3 beobachtbare Lernziele.
- Ablauf in Phasen (Einstieg, Erarbeitung, Sicherung, Ausstieg; im Sport z. B. Einlaufen, Hauptteil, Spiel, Ausklang) mit Zeit, Sozialform (Plenum, Einzel-, Partner-, Gruppenarbeit), Methode (z. B. Think-Pair-Share, Gruppenpuzzle, Stationen, Lernkontrolle, Exit-Ticket) und Material.
- Sozialformen und Methoden abwechseln und begründen, wenn eine Wahl von `erfahrungen.md` abweicht.
- Zeiten summieren und prüfen, dass sie aufgehen (45′ oder Doppellektion 90′).
- Differenzierung nennen. Im Sport: Sicherheit und Organisation (Geräte, Gruppen, Platz).
Entwurf Alex zeigen und bereinigen, bevor Material entsteht.

## 3. Material
Nur was der Ablauf braucht. Formate:
- Arbeitsblatt / Dossier / Lösung: .docx (Skill `anthropic-skills:docx`), auf Wunsch zusätzlich PDF (Skill `anthropic-skills:pdf`).
- Präsentation: .pptx (Skill `anthropic-skills:pptx`); für Schüler/innen zusätzlich als PDF.
- Gestaltung: immer Skills `halingen-unterricht-design` und `halingen-design-variation` laden und einhalten (Farbe und Schriftpaar pro Thema, Logo). Fehlen sie, Alex das sagen.
- Jede Unterlage auf Wunsch auch als HTML (eine Datei).
- Dateinamen: `<JJJJ-MM-TT> <Thema> <Art>.<ext>`. Ablage: `faecher/<fach>-<klasse>/material/<kapitel-id>/`.
- Inhalte fachlich prüfen. Unsichere Fakten markieren und Alex sagen.
Material­tabelle in der Lektionsdatei ausfüllen (für wen, wird veröffentlicht ja/nein/nach der Lektion).

## 4. Abschluss
- Jahresplanung: Zeile der Lektion auf «geplant» mit Verweis auf die Lektionsdatei.
- Commit «Lektion <datum> <thema> geplant», push.
- Alex: kurze Übersicht (Ziele, Ablauf in 4–6 Zeilen, Dateien). Fragen, ob Folien oder Arbeitsblatt schon vor der Lektion in OneDrive sollen; wenn ja, Schritt «OneDrive» aus `workflow-feedback` für diese Dateien ausführen (nach Ja).
