/* Teil 22: Klassenziel. Die ganze Klasse sammelt richtige Antworten in der Lern-App (Klasse → Lern-App-Auswertung, Beamer-Werkzeug «Klassenziel»).
   Ein Dokument pro Klasse: lerninhalte/kz-<Klasse> { ziel: true, klasseId, inhalt: { ziel: { anzahl, belohnung, ab, bis } } }, gesendet über __PK.senden.
   Stand: Supabase-Funktion lernapp_ziel(code), eine Zahl; jede Aufgabe zählt höchstens 25-mal pro Tag. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, render, esc, toast, heute, dialog } = P;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, CODE_RE = /^[a-z0-9-]{4,32}$/, TAG_RE = /^\d{4}-\d\d-\d\d$/;
const zahl = (n) => Math.round(+n || 0).toLocaleString("de-CH"), staende = {};
const dok = (kid) => S.lerninhalte["kz-" + kid] || null, ziel = (kid) => { const x = dok(kid); return x?.aktiv && x.inhalt?.ziel ? x.inhalt.ziel : null; };
async function holen(kid) {
  const c = S.klassen[kid]?.lernCode; if (!ziel(kid) || !CODE_RE.test(c || "")) return null;
  const n = Number((await window.__AUSW.sql(`select public.lernapp_ziel('${c}') as n`))[0]?.n); if (!Number.isFinite(n)) throw new Error("Der Stand liess sich nicht lesen.");
  staende[kid] = { n, zeit: Date.now(), code: c, ab: ziel(kid).ab }; return n;
}
const stand = (kid) => { const s = staende[kid], z = ziel(kid); return s && z && s.ab === z.ab && s.code === S.klassen[kid]?.lernCode ? s : null; };
const feld = (id) => document.getElementById(id)?.value.trim() || "";
aktionen["kz-speichern"] = async (el) => {
  const kid = el.dataset.id, w = { anzahl: Math.round(+feld("kz-anzahl").replace(/['’\s]/g, "")), belohnung: feld("kz-lohn").slice(0, 160), ab: feld("kz-ab"), bis: feld("kz-bis") };
  if (!(w.anzahl >= 10 && w.anzahl <= 100000)) return toast("Die Anzahl muss zwischen 10 und 100’000 liegen."); if (!TAG_RE.test(w.ab)) return toast("Wähle, ab wann gezählt wird."); if (w.bis && (!TAG_RE.test(w.bis) || w.bis < w.ab)) return toast("Das Ende muss nach dem Beginn liegen."); if (!w.bis) delete w.bis;
  (ui.kz ||= {})[kid] = w;
  try { await K.beschaeftigt("kz-" + kid, async () => { await window.__PK.senden(kid, "kz-" + kid, { ziel: true }, { ziel: w }); delete ui.kz[kid]; await holen(kid).catch(() => {}); }); toast("Gespeichert. Die Klasse sieht das Ziel, sobald sie die Lern-App neu öffnet.", 5000); } catch (e) { toast(P.fehlerText(e), 6000); } render();
};
aktionen["kz-stand"] = async (el) => { const kid = el.dataset.id; try { await K.beschaeftigt("kzs-" + kid, () => holen(kid)); } catch (e) { toast(P.fehlerText(e), 6000); } };
aktionen["kz-ende"] = (el) => { const kid = el.dataset.id; dialog("<h2>Klassenziel beenden?</h2><p>Es verschwindet aus der Lern-App und vom Beamer. Die Antworten bleiben in der Auswertung.</p>", async () => {
  const x = dok(kid); if (UUID_RE.test(String(x.supabaseId))) await window.__AUSW.sql(`update public.lernapp_inhalte set aktiv = false where id = '${x.supabaseId}' returning id`);
  await speichern("lerninhalte", "kz-" + kid, { ...dok(kid), aktiv: false }); toast("Klassenziel beendet."); }, "Beenden"); };
const balken = (n, max) => `<div role="progressbar" aria-label="Klassenziel" aria-valuemin="0" aria-valuemax="${+max}" aria-valuenow="${Math.min(n, max)}" style="height:16px;border-radius:99px;background:var(--line);overflow:hidden;margin:8px 0"><div style="height:100%;width:${Math.min(100, 100 * n / max)}%;background:#1d8a4e"></div></div>`;
function karte(kid) {
  const k = S.klassen[kid]; if (!k?.lernCode) return "";
  const z = ziel(kid), s = stand(kid), w = ui.kz?.[kid] || z || { anzahl: 1000, belohnung: "", ab: heute(), bis: "" }, busy = ui.busy["kz-" + kid], laedt = ui.busy["kzs-" + kid];
  return `<div class="karte"><div class="reihe zwischen"><h2>Klassenziel</h2>${window.__HILFE_LINK ? window.__HILFE_LINK("klassenziel") : ""}</div>
    ${z ? `${s ? `<p><strong>${zahl(s.n)} von ${zahl(z.anzahl)}</strong> richtigen Antworten${s.n >= z.anzahl ? ". Ziel erreicht 🎉" : ""}</p>${balken(s.n, z.anzahl)}` : `<p class="mut">Das Ziel läuft. Der Stand ist noch nicht geladen.</p>`}
      <div class="reihe"><button class="klein" data-a="kz-stand" data-id="${esc(kid)}" ${laedt ? "disabled" : ""}>${laedt ? "Lädt …" : s ? "Stand aktualisieren" : "Stand laden"}</button><button class="klein ghost" data-a="kz-ende" data-id="${esc(kid)}">Ziel beenden</button></div>` : `<p>Die ganze Klasse sammelt richtige Antworten in der Lern-App. Alle sehen denselben Balken, auch auf dem Beamer.</p>`}
    <div class="zwei"><div class="feld"><label for="kz-anzahl">Richtige Antworten</label><input id="kz-anzahl" type="number" inputmode="numeric" min="10" max="100000" value="${esc(w.anzahl)}"></div>
      <div class="feld"><label for="kz-lohn">Belohnung (optional)</label><input id="kz-lohn" maxlength="160" placeholder="z. B. Spiellektion" value="${esc(w.belohnung || "")}"></div></div>
    <div class="zwei"><div class="feld"><label for="kz-ab">Zählt ab</label><input id="kz-ab" type="date" value="${esc(w.ab)}"></div><div class="feld"><label for="kz-bis">Bis (optional)</label><input id="kz-bis" type="date" value="${esc(w.bis || "")}"></div></div>
    <p class="klein-t mut">Faustregel: Anzahl SuS × 10 Antworten × Anzahl Übungstage. 20 SuS an 5 Tagen ergibt 1’000.</p>
    <button class="klein pri" data-a="kz-speichern" data-id="${esc(kid)}" ${busy ? "disabled" : ""}>${busy ? "Speichert …" : z ? "Änderung speichern" : "Ziel starten"}</button></div>`;
}
// Neuer Klassencode: Das Ziel läuft weiter, zählt aber unter dem neuen Code von vorne
const nachCode = async (kid) => { if (ziel(kid)) await window.__PK.senden(kid, "kz-" + kid, { ziel: true }, { ziel: ziel(kid) }); };
// Beamer: Inhalt des Werkzeugs; holt den Stand höchstens alle 30 Sekunden und meldet sich danach
let laeuft = false, versucht = 0;
function beamer(kid) {
  const z = ziel(kid), s = stand(kid); if (!z) return `<p class="klein">Zuerst ein Klassenziel starten (Klasse → Lern-App-Auswertung)</p>`;
  if (!s) return `<p class="klein">Klassenziel wird geladen …</p>`;
  const kl = 'class="klein" style="font-size:max(13px,min(5.6cqw,12cqh));line-height:1.15;margin:0"';
  return `<p ${kl}><b>${s.n >= z.anzahl ? "🎉 Klassenziel erreicht!" : "Klassenziel"}</b></p><p class="gross" style="font-size:max(18px,min(10cqw,24cqh));line-height:1.05;margin:0">${zahl(s.n)} <span style="font-size:.55em">von ${zahl(z.anzahl)}</span></p><div class="kz-balken" style="flex:none;width:86%;height:max(9px,9cqh);border-radius:99px;background:#fff;overflow:hidden"><div style="height:100%;width:${Math.min(100, 100 * s.n / z.anzahl)}%;background:var(--d)"></div></div>${z.belohnung ? `<p ${kl}>🎁 ${esc(z.belohnung)}</p>` : ""}`;
}
async function nachladen(kid, danach) { if (laeuft || !ziel(kid) || Date.now() - versucht < 30000 && stand(kid) || Date.now() - versucht < 5000) return; laeuft = true; versucht = Date.now(); try { await holen(kid); danach(); } catch { /* alter Stand bleibt */ } finally { laeuft = false; } }
window.__KZ = { karte, nachCode, beamer, nachladen };
}
