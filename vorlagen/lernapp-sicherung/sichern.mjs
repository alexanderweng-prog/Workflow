// Holt alle Lern-App-Daten über die Funktion lernapp_sicherung und schreibt pro Tabelle eine JSON-Datei nach daten/.
// Der öffentliche Schlüssel (publishable) darf hier stehen; die Daten gibt die Funktion nur mit dem geheimen LERNAPP_SICHERUNG heraus.
import { mkdir, writeFile } from "node:fs/promises";

const URL = "https://pkyvwegohgljtvdarahb.supabase.co";
const OEFFENTLICH = "sb_publishable_0-o95-dBE8MPg_TVyQSzuA_4OQkneJ8";
const TEILE = ["klassen", "kapitel", "inhalte", "blaetter", "abgaben", "antworten", "unterricht", "unterricht_teile"];

const schluessel = process.env.LERNAPP_SICHERUNG;
if (!schluessel) { console.error("Secret LERNAPP_SICHERUNG fehlt (Settings → Secrets and variables → Actions)."); process.exit(1); }

let antwort;
for (let versuch = 1; versuch <= 3; versuch++) {
  antwort = await fetch(`${URL}/rest/v1/rpc/lernapp_sicherung`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: OEFFENTLICH },
    body: JSON.stringify({ t: schluessel })
  }).catch(e => ({ ok: false, status: 0, text: async () => String(e) }));
  if (antwort.ok) break;
  console.error(`Versuch ${versuch}: HTTP ${antwort.status} ${(await antwort.text()).slice(0, 300)}`);
  if (antwort.status === 401 || antwort.status === 403) break;
  await new Promise(r => setTimeout(r, 20000 * versuch));
}
if (!antwort.ok) {
  console.error("Sicherung fehlgeschlagen. Häufige Gründe: Supabase-Projekt pausiert (im Supabase-Dashboard wieder starten) oder Schlüssel ungültig (in der Planungs-App neu erstellen und hier als Secret eintragen).");
  process.exit(1);
}
const daten = await antwort.json();
if (!daten || typeof daten !== "object" || !TEILE.every(t => Array.isArray(daten[t]))) { console.error("Unerwartete Antwort von Supabase."); process.exit(1); }

await mkdir("daten", { recursive: true });
for (const t of TEILE) await writeFile(`daten/${t}.json`, JSON.stringify(daten[t], null, 1) + "\n");
// Datum der letzten Sicherung: ändert sich jede Nacht, so bleibt das Repo aktiv
// (GitHub stoppt Zeitpläne in Repos ohne Aktivität nach 60 Tagen).
await writeFile("daten/stand.json", JSON.stringify({ stand: daten.stand, anzahl: Object.fromEntries(TEILE.map(t => [t, daten[t].length])) }, null, 1) + "\n");
console.log("Gesichert:", TEILE.map(t => `${t} ${daten[t].length}`).join(", "));
