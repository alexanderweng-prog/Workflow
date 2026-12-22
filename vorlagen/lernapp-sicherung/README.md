# Lern-App-Sicherung (privat)

Jede Nacht holt GitHub alle Lern-App-Daten aus Supabase («NuT Gaming») und speichert sie unter `daten/`:
Klassen, Kapitel (aktuell/Repetition), Lern-App-Inhalte, Arbeitsblätter **mit Lösungen**, Abgaben, Antworten der Auswertung.

**Dieses Repo muss privat bleiben.**

## Einrichten
1. Planungs-App → Einstellungen → Sicherung → «Schlüssel für die Sicherung erstellen».
2. Hier: Settings → Secrets and variables → Actions → New repository secret, Name `LERNAPP_SICHERUNG`, Wert = Schlüssel.
3. Actions → «Sicherung» → «Run workflow», um es einmal von Hand zu testen.

## Wiederherstellen
Von Hand mit Claude: Die JSON-Dateien zeigen den Stand der letzten Nacht, der Git-Verlauf alle früheren Stände.

## Wenn es fehlschlägt
GitHub schickt eine E-Mail. Häufige Gründe: Supabase-Projekt pausiert (im Supabase-Dashboard wieder starten) oder der Schlüssel wurde in der Planungs-App neu erstellt (neuen Schlüssel hier eintragen).
