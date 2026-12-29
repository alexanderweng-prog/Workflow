/* Teil 21: Punkte, Pokale und Abzeichen der Lern-App einstellen (Klasse → Lern-App-Auswertung).
   Ein Dokument pro Klasse: lerninhalte/pk-<Klasse> { punkte: true, klasseId, inhalt: { punkte: { an, bonus } } }. Ohne Dokument gilt in der Lern-App: an, 5 %.
   Weg in die Lern-App: Tabelle lernapp_inhalte wie die anderen Inhalte. */
{
"use strict";
const P = window.__P, K = window.__K, LI = window.__LI;
const { S, ui, aktionen, speichern, render, esc, toast, heute } = P;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, CODE_RE = /^[a-z0-9-]{4,32}$/, q = (s) => "'" + String(s ?? "").replace(/'/g, "''") + "'";
const dok = (kid) => S.lerninhalte["pk-" + kid] || null, werte = (kid) => ({ an: true, bonus: 5, ...(dok(kid)?.inhalt?.punkte || {}) });
// Allgemein: eine Einstellung pro Klasse speichern und in die Lern-App geben (auch für das Klassenziel)
async function senden(kid, docId, marke, inhalt) {
  const k = S.klassen[kid]; if (!CODE_RE.test(k?.lernCode || "")) throw new Error("Zuerst einen Klassencode erstellen.");
  const x = S.lerninhalte[docId] || {}, json = q(JSON.stringify(inhalt)) + "::jsonb", sql = window.__AUSW.sql; let z = [];
  if (UUID_RE.test(String(x.supabaseId)) && x.code === k.lernCode) z = await sql(`update public.lernapp_inhalte set inhalt = ${json}, aktiv = true where id = ${q(x.supabaseId)} and klasse = ${q(k.lernCode)} returning id`);
  if (!z.length) z = await sql(`insert into public.lernapp_inhalte (klasse, datum, inhalt) values (${q(k.lernCode)}, ${q(heute())}::date, ${json}) returning id`);
  if (!UUID_RE.test(String(z[0]?.id))) throw new Error("Supabase hat keine Kennung zurückgegeben.");
  const { id, ...alt } = x, neu = { erstellt: Date.now(), ...alt, klasseId: kid, ...marke, inhalt };
  await speichern("lerninhalte", docId, { ...neu, supabaseId: z[0].id, code: k.lernCode, aktiv: true, version: (x.version || 0) + 1, freigabeStand: LI.stand(neu), freigegeben: heute() });
}
const punkteSenden = (kid, w) => senden(kid, "pk-" + kid, { punkte: true }, { punkte: { an: !!w.an, bonus: w.bonus } });
aktionen["pk-speichern"] = async (el) => {
  const kid = el.dataset.id, b = Number(document.getElementById("pk-bonus").value.replace(",", ".")), an = document.getElementById("pk-an").checked;
  if (document.getElementById("pk-bonus").value.trim() === "" || !(b >= 0 && b <= 100)) return toast("Der Bonus muss zwischen 0 und 100 % liegen.");
  (ui.pk ||= {})[kid] = { an, bonus: Math.round(b) };
  try { await K.beschaeftigt("pk-" + kid, () => punkteSenden(kid, ui.pk[kid])); delete ui.pk[kid]; toast("Gespeichert. Gilt, sobald die Lernenden die Lern-App neu öffnen.", 5000); } catch (e) { toast(P.fehlerText(e), 6000); } render();
};
function karte(kid) {
  const k = S.klassen[kid]; if (!k?.lernCode) return ""; const w = ui.pk?.[kid] || werte(kid), busy = ui.busy["pk-" + kid];
  return `<div class="karte"><div class="reihe zwischen"><h2>Punkte und Pokale</h2>${window.__HILFE_LINK ? window.__HILFE_LINK("punkte") : ""}</div>
    <label class="reihe"><input type="checkbox" id="pk-an" style="width:22px;height:22px" ${w.an ? "checked" : ""}><span>Punkte, Pokale, Abzeichen, Tagesaufgabe und Hund gestalten in der Lern-App zeigen</span></label>
    <div class="feld"><label for="pk-bonus">Lernen gibt mehr Punkte als Spielen (in %)</label><input id="pk-bonus" type="number" inputmode="numeric" min="0" max="100" step="1" style="max-width:110px" value="${esc(w.bonus)}"></div>
    <p class="klein-t mut">Pro richtige Antwort: Spielen 100, Lernen ${esc(100 + Math.round(+w.bonus))} Punkte. Die Punkte bleiben auf dem Gerät der Lernenden, du siehst sie nicht.</p>
    <button class="klein pri" data-a="pk-speichern" data-id="${esc(kid)}" ${busy ? "disabled" : ""}>${busy ? "Speichert …" : "Speichern"}</button></div>`;
}
// Neuer Klassencode: eigene Einstellung mitnehmen
const nachCode = async (kid) => { if (dok(kid)) await punkteSenden(kid, werte(kid)); };
window.__PK = { karte, nachCode, senden };
}
