# Workflow

Nach jeder Lektion sagst du kurz, was drankam. Daraus entstehen:
1. Arbeitsblatt, Lösung und Folien im OneDrive-Ordner (Link kommt in die OneNote-Seite der Lektion)
2. neue Lernkarten, Übungen und Sortieraufgaben für die Lern-App des Fachs

Neue App-Inhalte gehen erst nach deiner Freigabe live.

## Benutzen

In einer Claude-Code-Sitzung mit diesem Repo:

```
/workflow MuI, 7. Klasse, 15.12.: Phishing. Echte und gefälschte Mails verglichen, Merkmale gesammelt.
```

Claude erstellt das Lektions-Paket, prüft es gegen die App, erstellt die Unterlagen und zeigt dir alles.
Erst nach deinem Ja wird hochgeladen und veröffentlicht.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `.claude/skills/workflow/SKILL.md` | der Ablauf Schritt für Schritt |
| `config/apps.json` | Fach → App-Repo, OneDrive-Ordner |
| `werkzeuge/lektion.mjs` | prüft ein Lektions-Paket und fügt es in `inhalt/thema.js` ein |
| `vorlagen/lektion-beispiel.json` | Muster für ein Lektions-Paket |
| `lektionen/` | alle bisherigen Lektions-Pakete (Protokoll) |

## Werkzeug

```
node werkzeuge/lektion.mjs pruefen   lektionen/x.json --app ../Klasse-Wartmann
node werkzeuge/lektion.mjs vorschau  lektionen/x.json --app ../Klasse-Wartmann
node werkzeuge/lektion.mjs einfuegen lektionen/x.json --app ../Klasse-Wartmann
```

- Geprüft wird mit `pruefeMaterial()` aus `gemeinsam.js` der App, also mit denselben Regeln wie im App-Editor.
- Die Lektion **erweitert** das Thema: Gibt es die Kapitel-id schon, werden Karten angehängt, sonst entsteht ein neues Kapitel.
  Doppelte Karten (gleicher Titel), Fragen (gleicher Fragetext) und Sortieraufgaben werden übersprungen.
- Probetest, Maskottchen, Spiele und Passwort bleiben unverändert.
- Braucht nur Node.js, keine Pakete.

## Entscheide

- OneNote ist über die Microsoft-365-Anbindung nicht beschreibbar. Dateien kommen in OneDrive, OneNote bekommt pro Lektion einen Link auf den Ordner.
- Pro Lektion wird `thema.js` erweitert, nicht ersetzt (offener Punkt 4 aus dem Projektplan).
- Veröffentlichung: Push auf `main`, Vercel baut automatisch (laut README beider Apps).

## Offen

1. **Schreibrecht auf die App-Repos** in der Claude-Sitzung (beim Anhängen `push` verlangen). Ohne das gibt Claude dir die fertige `thema.js` zum Hochladen.
2. **Konto:** Der Microsoft-365-Connector ist zurzeit mit einem *privaten* Microsoft-Konto verbunden. Soll der Ordner im Schulkonto liegen, muss der Connector dort verbunden werden (Schul-IT fragen, auch ob Link-Freigabe an Schüler erlaubt ist).
3. **Klassen-Freigabe** des Ordners (Link, nur Ansehen) machst du einmal selbst in OneDrive. Der Connector kann keine Freigaben setzen.
4. **NuT-App:** in `config/apps.json` eintragen, sobald das Repo feststeht.
5. **Dauerhafter Rechner** (Mac Mini / altes MacBook): nicht nötig für diesen Ablauf, da er in der Cloud-Sitzung läuft.
6. Die erste Lektion schreibt `thema.js` der MuI-App einmalig neu formatiert (Listen auf mehreren Zeilen). Inhalt bleibt gleich, der Diff ist beim ersten Mal gross.
