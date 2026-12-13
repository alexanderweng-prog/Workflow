---
name: workflow-jahresplanung
description: Jahresplanung für ein Fach und eine Klasse erstellen oder anpassen (Themen = Kapitel der Lern-App, Prüfungen, Wochenplan mit Status). Auslöser: "Jahresplanung", "Semesterplanung", "Themen planen", "Planung verschieben".
---

# Jahresplanung

Datei: `faecher/<fach>-<klasse>/jahresplanung.md`, Muster `vorlagen/jahresplanung.md`.

## Neu erstellen
1. Abfragen (gesammelt, nicht einzeln): Fach, Klasse, Schuljahr, Lektionen pro Woche und Wochentage, Lehrmittel, Ferien und bekannte Ausfälle, gewünschte Themen und Prüfungen, Besonderheiten der Klasse.
   Ferien­daten nicht raten; fehlen sie, Platzhalter setzen und darauf hinweisen.
2. Themen festlegen und jedem eine **Kapitel-id** geben (Thema, nicht Termin: `phishing`, `ausdauer`, `stromkreis`). Ist die Lern-App des Fachs schon befüllt, zuerst `node werkzeuge/lektion.mjs kapitel --app <app>` ansehen und bestehende ids wiederverwenden.
3. Themen den Lehrplan-21-Kompetenzen zuordnen (nur Codes nennen, die sicher stimmen; sonst «LP21: prüfen»).
4. Wochenplan: jede Lektion eine Zeile mit Thema und Ziel. Puffer einplanen (ca. 1 Lektion pro 6). Prüfungen mit zugehörigen Kapitel-ids.
5. `erfahrungen.md` lesen und berücksichtigen (z. B. Zeitbedarf früherer Themen).
6. Alex den Entwurf zeigen, Rückmeldungen einarbeiten, dann committen («Jahresplanung <fach>-<klasse>»).

## Anpassen
Gründe: Rückstand oder Vorsprung aus der Nachbesprechung, Ausfall, neue Prüfung.
- Betroffene Zeilen im Wochenplan verschieben, Status setzen, nie stillschweigend Themen streichen. Muss ein Thema gekürzt werden, Alex fragen, was wegfällt.
- Prüft, ob Prüfungstermine noch realistisch sind; wenn nicht, offen sagen.
- Eintrag im Änderungsprotokoll mit Datum und Grund. Committen.
