/* Teil 20: Probetest pro Prüfung für die Lern-App (Klasse → Themen & Prüfungen).
   Ein Dokument pro Prüfung: lerninhalte/pt-<Prüfung> { probetest: true, klasseId, pruefungId, inhalt: { probetest: { id, titel, minuten, hinweis, fragen } } }.
   Weg in die Lern-App: Tabelle lernapp_inhalte wie die anderen Inhalte. Nie ohne Freigabe von Alex; «Prüfung geschrieben» zieht ihn zurück. */
{
"use strict";
const P = window.__P, K = window.__K, LI = window.__LI;
const { S, ui, aktionen, speichern, liste, render, esc, toast, heute, dialog } = P;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, CODE_RE = /^[a-z0-9-]{4,32}$/, TAG_RE = /^\d{4}-\d\d-\d\d$/;
const sql = (x) => window.__AUSW.sql(x), q = (s) => "'" + String(s ?? "").replace(/\u0000/g, "").replace(/'/g, "''") + "'";
const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9äöüéèà]+/g, " ").trim();
const dok = (pid) => S.lerninhalte["pt-" + pid] || null, fragen = (x) => x?.inhalt?.probetest?.fragen || [];
const punkte = (f) => Number(f.punkte) > 0 ? Number(f.punkte) : f.typ === "zuordnen" ? (f.paare || []).length : 1;
const HINWEIS = "Übe unter Prüfungsbedingungen: mit Zeit und ohne Unterlagen. Der Test hier ist nicht die richtige Prüfung.";

// ---------- Claude ----------
function unterlagen(pid) {
  const p = S.pruefungen[pid], ts = (p.themen || []).map(id => ({ id, ...S.themen[id] })).filter(t => t.titel);
  const teile = ts.map((t, i) => {
    const ls = P.lektionenVon(p.klasseId).filter(l => l.themaId === t.id && l.status !== "ausfall" && (!p.datum || !l.datum || l.datum <= p.datum)), ids = new Set(ls.map(l => l.id));
    const ziele = ls.map(l => l.ziele || l.ziel).filter(Boolean).join("\n"), offen = ls.map(l => l.feedback?.offen).filter(Boolean).join("; ");
    const mat = liste("material", m => ids.has(m.lektionId) && m.inhalt && !P.NUR_LP.has(m.art) && m.art !== "loesung").map(m => `${P.MATERIALARTEN[m.art]} «${m.titel}»: ${JSON.stringify(m.inhalt, (k, v) => k === "bild" || k === "video" ? undefined : v).slice(0, 3500)}`).join("\n").slice(0, 14000);
    const li = liste("lerninhalte", x => ids.has(x.lektionId)), karten = li.flatMap(x => x.inhalt?.kapitel?.karten || []).map(c => `${c.titel}: ${c.text}`).join("\n").slice(0, 4000), da = li.flatMap(x => x.inhalt?.uebungen || []).map(u => u.frage);
    return { t, da, leer: !ls.length || !(ziele || mat || karten), text: `### Thema ${i + 1}: ${t.titel}\nLernziele:\n${ziele || "(keine)"}\n${offen ? `Im Unterricht offen geblieben (nicht prüfen, wenn unklar): ${offen}\n` : ""}Lernkarten:\n${karten || "(keine)"}\nMaterial:\n${mat || "(keins)"}` };
  });
  return { p, ts, teile, da: teile.flatMap(x => x.da) };
}
aktionen["pt-ki"] = (el) => {
  const pid = el.dataset.id, u = unterlagen(pid), k = S.klassen[u.p.klasseId], x = dok(pid), wunsch = document.getElementById("pt-w-" + pid)?.value.trim() || "", minuten = x?.inhalt.probetest.minuten || 20;
  if (!u.ts.length) return toast("Zuerst die Themen der Prüfung ankreuzen.");
  if (u.teile.every(t => t.leer)) return toast("Zu diesen Themen gibt es noch keine Lernziele, Lernkarten oder Unterlagen. Ohne sie müsste Claude den Stoff raten.", 7000);
  return K.beschaeftigt("pt-" + pid, async () => {
    const { r, pruefen } = await window.__PR.frage(`${x ? "Überarbeite" : "Erstelle"} einen Probetest für eine Lern-App. Die Lernenden machen ihn am Gerät, mit Zeitlimit, als Vorbereitung auf die Prüfung «${u.p.titel}». ${window.__PR.REGELN_KLASSE}
${K.klasseText(k)}
${u.teile.map(t => t.text).join("\n\n")}

${x ? `Bisheriger Probetest (JSON): ${JSON.stringify(fragen(x)).slice(0, 14000)}\nÄnderungswunsch: ${wunsch || "Prüfe Qualität und Verständlichkeit, ändere nur, was nötig ist."}` : wunsch ? "Wünsche der Lehrperson: " + wunsch : ""}
Regeln:
- 10 bis 16 Fragen, lösbar in etwa ${minuten} Minuten, alle Themen ausgewogen, nur Stoff aus Lernzielen und Unterlagen oben.
- Etwa ein Drittel Wissen, ein Drittel Verstehen, ein Drittel Anwenden. Vom Einfachen zum Schwierigen.
- Jede Frage ist allein verständlich, ohne Bild, Blatt oder Text von ausserhalb.
- Typen: "auswahl" (optionen, richtig = Index ab 0), "mehrfach" (optionen, richtig = Liste von Indizes; in der Frage steht, dass mehrere stimmen können), "zuordnen" (paare mit links/rechts, rechte Seiten verschieden), höchstens 3 "offen" (musterloesung mit den Punkten: Die Lernenden bewerten sich damit selbst).
- "punkte" pro Frage: ganze Zahl 1 bis 6; bei "zuordnen" die Anzahl Paare. "thema": Nummer des Themas.
${u.da.length ? `- Diese Übungen kennen sie schon, stelle andere Fragen: ${u.da.join(" | ").slice(0, 5000)}` : ""}
Antworte nur mit JSON: {"fragen":[{"typ":"auswahl","thema":1,"frage":"...","optionen":["..."],"richtig":0,"punkte":1}]}`);
    const da = new Set(), alle = r.fragen || [], gut = alle.filter(f => K.pruefeFrage(f) && !da.has(norm(f.frage)) && da.add(norm(f.frage))).slice(0, 30).map(({ thema, ...f }) => {
      const t = u.ts[+thema - 1] || u.ts[0]; return { ...f, punkte: Math.min(12, Math.max(1, Math.round(punkte(f)))), kapitel: P.kapId(t.kapitelId || t.titel) }; });
    if (!gut.length) throw new Error("Claude hat keine brauchbaren Fragen geliefert. Bitte nochmals versuchen.");
    const { id, ...alt } = x || {}, leer = u.teile.filter(t => t.leer).map(t => `Zum Thema «${t.t.titel}» gab es keine Lernziele oder Unterlagen: Fragen dazu genau kontrollieren.`);
    await speichern("lerninhalte", "pt-" + pid, { klasseId: u.p.klasseId, pruefungId: pid, probetest: true, erstellt: Date.now(), ...alt,
      inhalt: { probetest: { hinweis: HINWEIS, titel: "Probetest: " + u.p.titel, ...(x?.inhalt.probetest || {}), id: pid, minuten, fragen: gut } }, pruefen: window.__PR.dazu([], [...leer, ...pruefen]) });
    toast(gut.length < alle.length ? `Entwurf erstellt. ${alle.length - gut.length} fehlerhafte oder doppelte Fragen aussortiert.` : "Entwurf erstellt. Prüfen, dann freigeben.", 5000);
  });
};

// ---------- Bearbeiten ----------
const aendern = async (pid, f) => { const x = structuredClone(dok(pid)); f(x.inhalt.probetest); await speichern("lerninhalte", "pt-" + pid, x); render(); };
aktionen["pt-weg"] = (el) => aendern(el.dataset.id, t => t.fragen.splice(+el.dataset.i, 1));
document.addEventListener("change", (ev) => {
  const d = ev.target.dataset; if (!d?.ptR) return; const i = +d.i, j = +d.j;
  aendern(d.ptR, t => { const f = t.fragen[i]; f.richtig = f.typ === "auswahl" ? j : ev.target.checked ? [...new Set([...f.richtig, j])].sort((a, b) => a - b) : f.richtig.filter(x => x !== j); });
});

// ---------- Freigeben und zurückziehen ----------
function fehler(x) {
  const t = x.inhalt.probetest, f = fragen(x), i = f.findIndex(a => !K.pruefeFrage(a) || (a.optionen || []).some(o => !String(o).trim()));
  if (!f.length) return "Der Probetest hat keine Fragen."; if (i >= 0) return `Frage ${i + 1} ist unvollständig.`; if (!(+t.minuten >= 1 && +t.minuten <= 180)) return "Die Zeit muss zwischen 1 und 180 Minuten liegen."; return "";
}
async function freigeben(pid) {
  const x = dok(pid), p = S.pruefungen[pid], k = S.klassen[x.klasseId]; if (!CODE_RE.test(k?.lernCode || "")) throw new Error("Zuerst einen Klassencode erstellen (Tab «Lern-App-Auswertung»).");
  const f = fehler(x); if (f) throw new Error(f);
  const json = q(JSON.stringify({ probetest: { ...x.inhalt.probetest, id: pid, minuten: Math.round(+x.inhalt.probetest.minuten), fragen: fragen(x).map(a => ({ ...a, punkte: Math.max(1, Math.round(punkte(a))) })) } })) + "::jsonb", datum = q(TAG_RE.test(p?.datum || "") ? p.datum : heute());
  let id = x.supabaseId, version = x.version || 1, z = [];
  if (UUID_RE.test(String(id)) && x.code === k.lernCode) { version = x.aktiv && LI.geaendert(x) ? version + 1 : version; z = await sql(`update public.lernapp_inhalte set inhalt = ${json}, datum = ${datum}::date, version = ${version}, aktiv = true where id = ${q(id)} and klasse = ${q(k.lernCode)} returning id`); }
  if (!z.length) { z = await sql(`insert into public.lernapp_inhalte (klasse, datum, inhalt) values (${q(k.lernCode)}, ${datum}::date, ${json}) returning id`); version = 1; }
  id = z[0]?.id; if (!UUID_RE.test(String(id))) throw new Error("Supabase hat keine Kennung zurückgegeben.");
  await speichern("lerninhalte", "pt-" + pid, { ...dok(pid), supabaseId: id, code: k.lernCode, aktiv: true, version, freigabeStand: LI.stand(x), freigegeben: heute() });
}
async function zurueck(pid) {
  const x = dok(pid); if (!x?.aktiv) return false;
  if (UUID_RE.test(String(x.supabaseId))) await sql(`update public.lernapp_inhalte set aktiv = false where id = ${q(x.supabaseId)} returning id`);
  await speichern("lerninhalte", "pt-" + pid, { ...dok(pid), aktiv: false }); return true;
}
async function entfernen(pid) {
  const x = dok(pid); if (!x) return;
  if (UUID_RE.test(String(x.supabaseId))) await sql(`delete from public.lernapp_inhalte where id = ${q(x.supabaseId)} returning id`);
  await P.loeschen("lerninhalte", "pt-" + pid);
}
aktionen["pt-frei"] = async (el) => { const pid = el.dataset.id; try { await K.beschaeftigt("ptf-" + pid, async () => { await freigeben(pid); toast("Freigegeben. Die Klasse sieht den Probetest beim nächsten Öffnen der Lern-App.", 5000); }); } catch (e) { toast(P.fehlerText(e), 6000); } };
aktionen["pt-zurueck"] = async (el) => { try { await zurueck(el.dataset.id); toast("Zurückgezogen. Der Probetest verschwindet beim nächsten Öffnen."); } catch (e) { toast(P.fehlerText(e), 6000); } render(); };
aktionen["pt-loeschen"] = (el) => dialog(`<h2>Probetest löschen?</h2><p>${dok(el.dataset.id)?.supabaseId ? "Er verschwindet auch aus der Lern-App." : "Der Entwurf wird gelöscht."}</p>`, () => entfernen(el.dataset.id), "Löschen");

// ---------- Ansicht ----------
function frageHtml(pid, f, i) {
  const b = (pfad) => `data-b="lerninhalte|pt-${esc(pid)}|inhalt.probetest.fragen.${i}.${pfad}"`, n = i + 1;
  return `<li><div class="feld"><label for="pt-f-${esc(pid)}-${i}">Frage ${n}</label><textarea id="pt-f-${esc(pid)}-${i}" rows="2" ${b("frage")}>${esc(f.frage)}</textarea></div>
    ${f.optionen ? f.optionen.map((o, j) => `<div class="reihe pt-opt"><input type="${f.typ === "auswahl" ? "radio" : "checkbox"}" name="pt-${esc(pid)}-${i}" data-pt-r="${esc(pid)}" data-i="${i}" data-j="${j}" ${(f.typ === "auswahl" ? f.richtig === j : f.richtig.includes(j)) ? "checked" : ""} aria-label="Frage ${n}: Antwort ${j + 1} ist richtig"><input ${b("optionen." + j)} value="${esc(o)}" aria-label="Frage ${n}, Antwort ${j + 1}"></div>`).join("") : ""}
    ${f.paare ? f.paare.map((a, j) => `<div class="reihe pt-opt"><input ${b(`paare.${j}.links`)} value="${esc(a.links)}" aria-label="Frage ${n}, Paar ${j + 1} links"><span>→</span><input ${b(`paare.${j}.rechts`)} value="${esc(a.rechts)}" aria-label="Frage ${n}, Paar ${j + 1} rechts"></div>`).join("") : ""}
    ${f.typ === "offen" ? `<div class="feld"><label for="pt-m-${esc(pid)}-${i}">Musterlösung</label><textarea id="pt-m-${esc(pid)}-${i}" rows="2" ${b("musterloesung")}>${esc(f.musterloesung)}</textarea></div>` : ""}
    <div class="reihe"><label class="klein-t" for="pt-p-${esc(pid)}-${i}">Punkte</label>${f.typ === "zuordnen" ? `<span id="pt-p-${esc(pid)}-${i}">${punkte(f)}</span>` : `<input id="pt-p-${esc(pid)}-${i}" type="number" min="1" max="12" style="width:80px" ${b("punkte")} value="${esc(punkte(f))}">`}<button class="klein ghost" data-a="pt-weg" data-id="${esc(pid)}" data-i="${i}">Frage entfernen</button></div></li>`;
}
function karte(pid) {
  const p = S.pruefungen[pid], k = S.klassen[p.klasseId], x = dok(pid); if (!P.lernapp(k)) return "";
  const busy = ui.busy["pt-" + pid], frei = ui.busy["ptf-" + pid], t = x?.inhalt.probetest, fertig = x?.supabaseId && x.aktiv && !LI.geaendert(x), auf = ui.ptAuf?.[pid];
  if (p.status === "geschrieben" && !x) return "";
  return `<div class="pt"><div class="reihe zwischen"><h3>Probetest in der Lern-App ${x ? `<span class="chip">${esc(LI.status(x))}</span>` : ""}</h3>${window.__HILFE_LINK ? window.__HILFE_LINK("probetest") : ""}</div>
    ${x ? `${window.__PR.kasten("lerninhalte", "pt-" + pid, x.inhalt)}<p class="klein-t">${fragen(x).length} Fragen · ${fragen(x).reduce((s, f) => s + punkte(f), 0)} Punkte · ${esc(t.minuten)} Minuten</p>
      <details data-pt-auf="${esc(pid)}" ${auf ? "open" : ""}><summary>Ansehen und bearbeiten</summary>
      <div class="zwei"><div class="feld"><label for="pt-t-${esc(pid)}">Titel</label><input id="pt-t-${esc(pid)}" data-b="lerninhalte|pt-${esc(pid)}|inhalt.probetest.titel" value="${esc(t.titel)}"></div><div class="feld"><label for="pt-z-${esc(pid)}">Zeit in Minuten</label><input id="pt-z-${esc(pid)}" type="number" min="1" max="180" data-b="lerninhalte|pt-${esc(pid)}|inhalt.probetest.minuten" value="${esc(t.minuten)}"></div></div>
      <ol class="pt-fragen">${fragen(x).map((f, i) => frageHtml(pid, f, i)).join("")}</ol></details>` : `<p class="klein-t">Claude erstellt aus den angekreuzten Themen einen Test mit Zeit, Punkten und Note. Du prüfst ihn und gibst ihn frei.</p>`}
    ${p.status === "geschrieben" ? `<div class="reihe">${x.aktiv ? `<button class="klein" data-a="pt-zurueck" data-id="${esc(pid)}">Zurückziehen</button>` : ""}<button class="klein ghost" data-a="pt-loeschen" data-id="${esc(pid)}">Probetest löschen</button></div>` : `
    <div class="feld"><label for="pt-w-${esc(pid)}">${x ? "Überarbeiten: was soll Claude ändern?" : "Wünsche an Claude (optional)"}</label><input id="pt-w-${esc(pid)}" placeholder="${x ? "z. B. mehr Anwendung, Frage 3 einfacher" : "z. B. 12 Fragen, keine offenen"}"></div>
    <div class="reihe"><button class="klein ${x ? "" : "pri"}" data-a="pt-ki" data-id="${esc(pid)}" ${busy ? "disabled" : ""}>${busy ? '<span class="lade"></span> Claude arbeitet …' : x ? "Mit Claude überarbeiten" : "Probetest mit Claude erstellen"}</button>
      ${x ? `<button class="klein pri" data-a="pt-frei" data-id="${esc(pid)}" ${fertig || frei || busy || !k.lernCode ? "disabled" : ""}>${frei ? "Wird freigegeben …" : fertig ? "In der Lern-App ✓" : x.supabaseId && x.aktiv ? "Änderungen freigeben" : "Für die Lern-App freigeben"}</button>${x.aktiv ? `<button class="klein" data-a="pt-zurueck" data-id="${esc(pid)}">Zurückziehen</button>` : ""}<button class="klein ghost" data-a="pt-loeschen" data-id="${esc(pid)}">Probetest löschen</button>` : ""}</div>
    ${x && !k.lernCode ? `<p class="hinweis">Die Klasse hat noch keinen Klassencode (Tab «Lern-App-Auswertung»).</p>` : ""}`}</div>`;
}
document.addEventListener("toggle", (ev) => { const pid = ev.target.dataset?.ptAuf; if (pid) (ui.ptAuf ||= {})[pid] = ev.target.open; }, true);
// Probetests, deren Prüfung es nicht mehr gibt (z. B. nach einer neuen Jahresplanung)
function verwaist(kid) {
  const l = liste("lerninhalte", x => x.probetest && x.klasseId === kid && !S.pruefungen[x.pruefungId]); if (!l.length) return "";
  return `<div class="karte"><h3>Probetests ohne Prüfung</h3><p class="klein-t">Die Prüfung dazu wurde gelöscht.</p>${l.map(x => `<div class="reihe zwischen"><span>${esc(x.inhalt.probetest.titel)} <span class="chip">${esc(LI.status(x))}</span></span><div class="reihe">${x.aktiv ? `<button class="klein" data-a="pt-zurueck" data-id="${esc(x.pruefungId)}">Zurückziehen</button>` : ""}<button class="klein ghost" data-a="pt-loeschen" data-id="${esc(x.pruefungId)}">Löschen</button></div></div>`).join("")}</div>`;
}
window.__PT = { karte, verwaist, zurueck, entfernen, da: (pid) => !!dok(pid), aktiv: (pid) => !!dok(pid)?.aktiv };
}
