/* Teil 5: Lektionen löschen, Lektionen pro Thema (Claude fragt nach und schlägt vor), Themen auf Termine verteilen. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, lektionenVon, termine, heute, neueId, fmt, fmtLang, dialog, loeschen, klassenName, fehlerText, route } = P;
const { frage, beschaeftigt, REGELN, erfahrungenText, klasseText } = K;

// Lektionen werden in 45-Minuten-Einheiten gezählt: eine Doppellektion zählt 2.
const einheiten = (dauer) => Math.max(1, Math.round((+dauer || 45) / 45));
const istPuffer = (l) => /puffer|repetition|reserve/i.test(l.ziel || "") && !(l.phasen || []).length && !l.titel;

// ---------- Lektionen löschen ----------
async function lektionLoeschen(id) {
  for (const m of liste("material", m => m.lektionId === id)) await loeschen("material", m.id);
  for (const p of liste("pakete", p => p.lektionId === id && (p.status === "entwurf" || p.status === "verworfen"))) await loeschen("pakete", p.id);
  await loeschen("lektionen", id);
}
aktionen["lektion-weg"] = () => {
  const id = route().id, l = S.lektionen[id]; if (!l) return;
  const nm = liste("material", m => m.lektionId === id).length;
  const ls = lektionenVon(l.klasseId), i = ls.findIndex(x => x.id === id);
  const inhalt = [(l.phasen || []).length ? "die Planung" : "", l.feedback?.chat?.length || l.feedback?.phasen?.length ? "die Nachbesprechung" : "", nm ? (nm === 1 ? "1 Material" : nm + " Materialien") : ""].filter(Boolean);
  dialog(`<h2>Lektion vom ${esc(fmtLang(l.datum))} löschen?</h2>
    <p>${inhalt.length ? `Gelöscht werden auch ${esc(inhalt.join(", ").replace(/, ([^,]*)$/, " und $1"))}.` : "Die Lektion ist noch leer."} Das lässt sich nicht rückgängig machen.</p>
    <p class="mut klein-t">Willst du die Lektion nur nicht halten (z. B. Ausfall), setze stattdessen den Status «fällt aus».</p>`, async () => {
    await lektionLoeschen(id);
    const weiter = ls[i + 1] || ls[i - 1];
    location.hash = weiter && weiter.id !== id ? "l-" + weiter.id : "k-" + l.klasseId;
    toast("Lektion gelöscht.");
  }, "Löschen");
};
aktionen["lektionen-alle-weg"] = () => {
  const kid = route().id, k = S.klassen[kid], ls = lektionenVon(kid);
  if (!ls.length) return toast("Diese Klasse hat keine Lektionen.");
  const geh = ls.filter(l => l.status === "gehalten" || l.status === "besprochen").length;
  dialog(`<h2>Lektionen von ${esc(klassenName(k))} löschen</h2>
    <fieldset style="border:0;padding:0"><legend class="mut klein-t">Welche?</legend>
    <label class="reihe" style="color:inherit"><input type="radio" name="welche" value="offen" style="width:auto" checked> Nur noch nicht gehaltene (${ls.length - geh})</label>
    <label class="reihe" style="color:inherit"><input type="radio" name="welche" value="alle" style="width:auto"> Alle (${ls.length}), auch gehaltene mit Nachbesprechung</label></fieldset>
    <label class="reihe" style="color:inherit"><input type="checkbox" id="lw-themen" style="width:auto"> Auch Themen und Prüfungen löschen (für eine ganz neue Jahresplanung)</label>
    <p>Material dieser Lektionen wird mitgelöscht. Das lässt sich nicht rückgängig machen.</p>`, async (d) => {
    const alle = $('input[name="welche"]:checked', d).value === "alle";
    const weg = ls.filter(l => alle || !(l.status === "gehalten" || l.status === "besprochen"));
    for (const l of weg) await lektionLoeschen(l.id);
    if ($("#lw-themen", d).checked) {
      for (const p of liste("pruefungen", p => p.klasseId === kid)) await loeschen("pruefungen", p.id);
      for (const t of liste("themen", t => t.klasseId === kid)) await loeschen("themen", t.id);
      await speichern("klassen", kid, { ...S.klassen[kid], jpSchaetzung: null });
    }
    toast(`${weg.length === 1 ? "1 Lektion" : weg.length + " Lektionen"} gelöscht.`);
  }, "Löschen");
};

// ---------- Claude: wie viele Lektionen braucht ein Thema? ----------
async function schaetzen(kid, themenText, zusatz = "") {
  const k = S.klassen[kid];
  const verf = termine(k).filter(s => !s.ausfall).reduce((s, x) => s + einheiten(x.dauer), 0);
  const r = await frage(`Eine Lehrperson plant Themen. Schätze für jedes Thema, wie viele Lektionen à 45 Minuten es braucht (eine Doppellektion zählt 2). ${REGELN}
${klasseText(k)}
Verfügbar im Schuljahr: ${verf || "unbekannt"} Lektionen à 45′ (ohne Ferien). Plane etwa jede sechste Lektion als Puffer/Repetition ein, zähle diese aber NICHT zu den Themen.
Themen:
${themenText}
${zusatz}
Erfahrungen der Lehrperson:
${erfahrungenText(kid)}
Begründe kurz (Umfang, Schwierigkeit, Lehrmittel). Wenn für eine gute Schätzung etwas fehlt (Lehrmittel, Vorwissen, Schwerpunkt), stelle dazu eine kurze Frage an die Lehrperson.
Antworte nur mit JSON:
{"themen":[{"titel":"...","kapitelId":"nur-kleinbuchstaben-und-bindestriche","lp21":"Code oder «prüfen»","lektionen":6,"begruendung":"...","frage":"optional"}],"fragen":["optional, allgemeine Rückfragen"]}`, { tier: "complex" });
  const ts = (r.themen || []).filter(t => t && t.titel).map(t => ({ titel: String(t.titel).trim(), kapitelId: P.slug(t.kapitelId || t.titel), lp21: String(t.lp21 || ""), lektionen: Math.max(1, Math.round(+t.lektionen || 1)), begruendung: String(t.begruendung || ""), frage: String(t.frage || "") }));
  if (!ts.length) throw new Error("Claude hat keine Themen erkannt. Bitte die Themenliste prüfen.");
  return { themen: ts, fragen: (r.fragen || []).map(String).filter(Boolean).slice(0, 5), verfuegbar: verf, erstellt: Date.now() };
}

// ---------- Jahresplanung in zwei Schritten ----------
function jpSchritt(k, kid) {
  const s = k.jpSchaetzung;
  const knopfSchaetzen = `<button class="${s ? "" : "pri"}" data-a="jp-schaetzen" ${ui.busy.jps ? "disabled" : ""}>${ui.busy.jps ? '<span class="lade"></span> Claude schätzt …' : s ? "Nochmals schätzen lassen" : "Weiter: Lektionen pro Thema"}</button>`;
  if (!s) return `<p class="mut klein-t">Claude schätzt zuerst, wie viele Lektionen jedes Thema braucht, und fragt nach, wo etwas unklar ist. Du passt die Zahlen an, dann verteilt die App die Themen auf die Termine.</p>
    <div class="reihe">${knopfSchaetzen}<button data-a="jp-leer">Nur Termine anlegen</button></div>`;
  const verf = termine(k).filter(x => !x.ausfall).reduce((a, x) => a + einheiten(x.dauer), 0);
  const summe = s.themen.reduce((a, t) => a + (Math.round(+t.lektionen) || 0), 0);
  const rest = verf - summe;
  return `<h3 style="margin-top:18px">Wie viele Lektionen pro Thema?</h3>
    <p class="mut klein-t">Vorschlag von Claude. Zahlen in Lektionen à 45′ (Doppellektion = 2). Passe sie an; die Reihenfolge ist die der Planung.</p>
    ${s.fragen.length ? `<div class="hinweis"><strong>Rückfragen von Claude:</strong><ul style="margin:4px 0 0">${s.fragen.map(f => `<li>${esc(f)}</li>`).join("")}</ul><span class="klein-t">Antworten unter «Themen» oder «Weitere Wünsche» ergänzen und «Nochmals schätzen lassen».</span></div>` : ""}
    <table class="stack"><thead><tr><th>Thema</th><th>Lektionen</th><th>Begründung / Frage von Claude</th><th></th></tr></thead><tbody>
    ${s.themen.map((t, i) => `<tr><td><input data-b="klassen|${esc(kid)}|jpSchaetzung.themen.${i}.titel" value="${esc(t.titel)}" aria-label="Thema"></td>
      <td><input type="number" min="1" max="200" style="max-width:90px" data-b="klassen|${esc(kid)}|jpSchaetzung.themen.${i}.lektionen" value="${esc(t.lektionen)}" aria-label="Lektionen für ${esc(t.titel)}"></td>
      <td class="klein-t">${esc(t.begruendung)}${t.frage ? `<br><strong>Frage:</strong> ${esc(t.frage)}` : ""}</td>
      <td><button class="klein ghost" data-a="jp-th-weg" data-v="${i}" aria-label="Thema entfernen">✕</button></td></tr>`).join("")}
    </tbody></table>
    <p><strong>${summe}</strong> Lektionen für Themen, <strong>${verf}</strong> verfügbar · ${rest >= 0 ? `${rest} bleiben als Puffer/Repetition` : `<span style="color:var(--schlecht)">es fehlen ${-rest} Lektionen: Zahlen reduzieren oder Themen streichen</span>`}</p>
    <div class="reihe"><button class="pri" data-a="jp-ki" ${ui.busy.jp || rest < 0 ? "disabled" : ""}>${ui.busy.jp ? '<span class="lade"></span> Claude plant …' : "Jahresplanung erstellen"}</button>${knopfSchaetzen}<button data-a="jp-leer">Nur Termine anlegen</button></div>`;
}
aktionen["jp-th-weg"] = async (el) => { const kid = route().id, k = structuredClone(S.klassen[kid]); k.jpSchaetzung.themen.splice(+el.dataset.v, 1); await speichern("klassen", kid, k); render(); };
const jpEingabe = () => ({ jpThemen: $("#jp-themen")?.value ?? "", jpPruef: $("#jp-pruef")?.value ?? "", jpWunsch: $("#jp-wunsch")?.value ?? "" });
aktionen["jp-schaetzen"] = () => { const e = jpEingabe(); return beschaeftigt("jps", async () => {
  const kid = route().id; const k = { ...S.klassen[kid], ...e };
  await speichern("klassen", kid, k);
  if (!termine(k).filter(s => !s.ausfall).length) throw new Error("Keine Termine: Schuljahr und Wochentage unter «Einstellungen» eintragen.");
  if (!k.jpThemen.trim()) throw new Error("Bitte Themen eintragen.");
  const s = await schaetzen(kid, k.jpThemen, `Prüfungen: ${k.jpPruef || "(keine Angabe)"}\nWünsche: ${k.jpWunsch || "(keine)"}`);
  await speichern("klassen", kid, { ...S.klassen[kid], jpSchaetzung: s });
}); };

// Feste Zuteilung: Themen der Reihe nach, Puffer gleichmässig nach den Themen, Rest am Schluss
function zuteilen(slots, themen) {
  const frei = slots.map((s, i) => ({ ...s, i })).filter(s => !s.ausfall);
  const verf = frei.reduce((a, s) => a + einheiten(s.dauer), 0), summe = themen.reduce((a, t) => a + t.lektionen, 0);
  const puffer = Math.max(0, verf - summe), proThema = Math.floor(puffer / Math.max(1, themen.length));
  const out = new Map(); let p = 0;
  const nimm = (kap, n, istP) => { let rest = n; while (rest > 0 && p < frei.length) { const s = frei[p++]; out.set(s.i, { kapitelId: kap, puffer: istP }); rest -= einheiten(s.dauer); } };
  for (const t of themen) { nimm(t.kapitelId, t.lektionen, false); nimm(t.kapitelId, proThema, true); }
  while (p < frei.length) { const s = frei[p++]; out.set(s.i, { kapitelId: themen.at(-1)?.kapitelId || "", puffer: true }); }
  return out;
}
aktionen["jp-ki"] = () => { const e = jpEingabe(); return beschaeftigt("jp", async () => {
  const kid = route().id; const k = { ...S.klassen[kid], ...e };
  await speichern("klassen", kid, k);
  const slots = termine(k);
  const s = k.jpSchaetzung; if (!s?.themen?.length) throw new Error("Zuerst «Weiter: Lektionen pro Thema».");
  const themen = s.themen.map(t => ({ ...t, lektionen: Math.max(1, Math.round(+t.lektionen || 1)), kapitelId: P.slug(t.kapitelId || t.titel) }));
  const verf = slots.filter(x => !x.ausfall).reduce((a, x) => a + einheiten(x.dauer), 0), summe = themen.reduce((a, t) => a + t.lektionen, 0);
  if (summe > verf) throw new Error(`Es fehlen ${summe - verf} Lektionen. Bitte Zahlen reduzieren.`);
  const plan = zuteilen(slots, themen);
  const r = await frage(`Du erstellst eine Jahresplanung. Die Verteilung der Themen auf die Lektionen ist FEST vorgegeben, ändere sie nicht. ${REGELN}
${klasseText(k)}
Themen (kapitelId: Titel, Lektionen à 45′):
${themen.map(t => `${t.kapitelId}: ${t.titel} (${t.lektionen})`).join("\n")}
Prüfungen: ${k.jpPruef || "(keine Angabe)"}
Wünsche: ${k.jpWunsch || "(keine)"}
Erfahrungen:
${erfahrungenText(kid)}
Lektionen (Index i; Datum; Dauer; kapitelId; P = Puffer/Repetition):
${slots.map((x, i) => x.ausfall ? null : `${i}; ${x.datum}; ${x.dauer}; ${plan.get(i)?.kapitelId || ""}${plan.get(i)?.puffer ? "; P" : ""}`).filter(Boolean).join("\n")}
Aufgabe: Schreibe für jede Lektion ein kurzes Ziel in sinnvoller Abfolge innerhalb des Themas (Doppellektionen mehr Inhalt; Puffer-Lektionen: «Puffer/Repetition: …»). Setze die Prüfungen auf passende Lektionen (Index, möglichst Ende eines Themas) und nenne ihre Themen. Ergänze LP21-Codes, wenn sicher, sonst «prüfen».
Antworte nur mit JSON:
{"plan":[{"i":0,"ziel":"..."}],"themen":[{"kapitelId":"...","lp21":"..."}],"pruefungen":[{"titel":"...","i":0,"themen":["kapitelId"]}],"hinweise":"kurz, nur wenn nötig"}`, { tier: "complex" });
  const ziele = new Map((r.plan || []).map(x => [+x.i, String(x.ziel || "")]));
  const lp = new Map((r.themen || []).map(x => [x.kapitelId, x.lp21]));
  const tids = new Map(); let reihe = liste("themen", t => t.klasseId === kid).length;
  for (const t of themen) { const tid = neueId(); tids.set(t.kapitelId, tid); await speichern("themen", tid, { klasseId: kid, titel: t.titel, kapitelId: t.kapitelId, lp21: lp.get(t.kapitelId) || t.lp21 || "", reihe: ++reihe, geplant: t.lektionen }); }
  let nr = 0;
  for (let i = 0; i < slots.length; i++) {
    const x = slots[i]; if (x.ausfall) continue; const z = plan.get(i) || {};
    await speichern("lektionen", neueId(), { klasseId: kid, datum: x.datum, dauer: x.dauer, nr: ++nr, themaId: tids.get(z.kapitelId) || "", ziel: ziele.get(i) || (z.puffer ? "Puffer/Repetition" : ""), status: "geplant", erstellt: Date.now() });
  }
  for (const p of r.pruefungen || []) { const x = slots[p.i]; if (!x || x.ausfall) continue; await speichern("pruefungen", neueId(), { klasseId: kid, titel: p.titel || "Prüfung", datum: x.datum, themen: (p.themen || []).map(y => tids.get(y)).filter(Boolean), status: "geplant" }); }
  await speichern("klassen", kid, { ...S.klassen[kid], jpSchaetzung: null });
  if (r.hinweise) setTimeout(() => dialog(`<h2>Hinweis von Claude</h2><p>${esc(r.hinweise)}</p>`, null), 50);
  toast(`${nr} Lektionen und ${themen.length} Themen geplant.`);
}); };

// ---------- Ein Thema auf Lektionen verteilen (nach der Jahresplanung) ----------
function freiePlaetze(kid, ab) {
  const k = S.klassen[kid], ls = lektionenVon(kid).filter(l => (l.datum || "") >= ab && (l.status || "geplant") === "geplant");
  const ohne = ls.filter(l => !l.themaId || !S.themen[l.themaId]);
  const puffer = ls.filter(l => l.themaId && S.themen[l.themaId] && istPuffer(l));
  const belegt = new Set(lektionenVon(kid).map(l => l.datum));
  const termin = termine(k).filter(s => !s.ausfall && s.datum >= ab && !belegt.has(s.datum));
  const sum = (a) => a.reduce((x, y) => x + einheiten(y.dauer), 0);
  return { ohne, puffer, termin, n: { ohne: sum(ohne), puffer: sum(puffer), termin: sum(termin) } };
}
// Nimmt zuerst Lektionen ohne Thema, dann Puffer-Lektionen, dann legt sie neue Lektionen an freien Terminen an.
async function verteilen(kid, tid, anzahl, ab, { mitPuffer = true } = {}) {
  const f = freiePlaetze(kid, ab); let rest = anzahl; const ids = [];
  for (const l of [...f.ohne, ...(mitPuffer ? f.puffer : [])]) { if (rest <= 0) break; await speichern("lektionen", l.id, { ...S.lektionen[l.id], themaId: tid, ziel: istPuffer(l) ? "" : (S.lektionen[l.id].ziel || "") }); ids.push(l.id); rest -= einheiten(l.dauer); }
  for (const s of f.termin) { if (rest <= 0) break; const id = neueId(); await speichern("lektionen", id, { klasseId: kid, datum: s.datum, dauer: s.dauer, themaId: tid, status: "geplant", erstellt: Date.now() }); ids.push(id); rest -= einheiten(s.dauer); }
  return { ids, fehlen: Math.max(0, rest) };
}
async function zieleSchreiben(tid, ids) {
  if (!ids.length || !P.sample) return;
  const t = S.themen[tid], k = S.klassen[t.klasseId];
  const ls = ids.map(id => ({ id, ...S.lektionen[id] })).sort((a, b) => (a.datum || "").localeCompare(b.datum || ""));
  const r = await frage(`Schreibe für jede Lektion eines Themas ein kurzes Ziel in sinnvoller Abfolge (Einstieg ins Thema → Erarbeitung → Vertiefung → Abschluss). ${REGELN}
${klasseText(k)}
Thema: ${t.titel}${t.lp21 ? " (LP21 " + t.lp21 + ")" : ""}
Lektionen (id; Datum; Dauer):
${ls.map(l => `${l.id}; ${l.datum}; ${l.dauer || 45}`).join("\n")}
Antworte nur mit JSON: {"ziele":[{"id":"...","ziel":"..."}]}`);
  for (const z of r.ziele || []) { const l = S.lektionen[z.id]; if (l && ids.includes(z.id) && !l.ziel) await speichern("lektionen", z.id, { ...l, ziel: String(z.ziel || "") }); }
}

function themaDialog(kid, tid) {
  const t = tid ? S.themen[tid] : null, k = S.klassen[kid];
  const start = [heute(), k.start || ""].sort().at(-1);
  const f = freiePlaetze(kid, start);
  const bisher = tid ? lektionenVon(kid).filter(l => l.themaId === tid).reduce((a, l) => a + einheiten(l.dauer), 0) : 0;
  dialog(`<h2>${t ? `Lektionen für «${esc(t.titel)}» verteilen` : "Neues Thema"}</h2>
    ${t ? `<p class="mut klein-t">Bisher ${bisher} Lektionen mit diesem Thema.</p>` : `<div class="zwei"><div class="feld"><label for="tn-titel">Titel</label><input id="tn-titel" required placeholder="z. B. Künstliche Intelligenz"></div>
    <div class="feld"><label for="tn-lp">LP 21 (optional)</label><input id="tn-lp" placeholder="z. B. MI.1.3"></div></div>
    <div class="feld"><label for="tn-info">Was gehört dazu? (optional, hilft Claude beim Schätzen)</label><input id="tn-info" placeholder="Lehrmittel, Schwerpunkte, Vorwissen"></div>`}
    <div class="feld"><label for="tn-n">Wie viele ${t ? "zusätzliche " : ""}Lektionen braucht das Thema? (à 45′, Doppellektion = 2)</label>
      <div class="reihe"><input id="tn-n" type="number" min="0" max="100" style="max-width:110px" value="${t ? "" : ""}" placeholder="z. B. 6">
      <button type="button" class="klein" data-a="tn-schaetzen" data-kid="${esc(kid)}" data-tid="${esc(tid || "")}">Claude fragen</button></div>
      <p id="tn-claude" class="klein-t" aria-live="polite"></p></div>
    <div class="feld"><label for="tn-ab">Ab Datum</label><input id="tn-ab" type="date" value="${esc(start)}" style="width:auto"></div>
    <p class="klein-t mut">Verwendet werden der Reihe nach: Lektionen ohne Thema (${f.n.ohne}), dann Puffer-Lektionen (${f.n.puffer}), dann neue Lektionen an freien Terminen (${f.n.termin}) – jeweils ab heute. Bereits geplante Lektionen anderer Themen werden nicht verschoben.</p>
    <label class="reihe" style="color:inherit"><input type="checkbox" id="tn-puffer" style="width:auto" checked> Puffer-Lektionen verwenden</label>
    <label class="reihe" style="color:inherit"><input type="checkbox" id="tn-ziele" style="width:auto" ${P.sample ? "checked" : "disabled"}> Ziele der Lektionen von Claude vorschlagen lassen</label>`,
  async (d) => {
    const n = Math.round(+$("#tn-n", d).value || 0), ab = $("#tn-ab", d).value || start;
    let id = tid;
    if (!t) {
      const titel = $("#tn-titel", d).value.trim(); if (!titel) { $("#tn-titel", d).focus(); return false; }
      const anz = liste("themen", x => x.klasseId === kid).length;
      id = neueId(); await speichern("themen", id, { klasseId: kid, titel, kapitelId: P.slug(titel), lp21: $("#tn-lp", d).value.trim(), reihe: anz + 1, geplant: n });
    } else if (n) await speichern("themen", tid, { ...S.themen[tid], geplant: (S.themen[tid].geplant || bisher) + n });
    const knoepfe = [...d.querySelectorAll("button")]; knoepfe.forEach(b => b.disabled = true);
    try { await themaSpeichern(d, n, ab, id); } finally { knoepfe.forEach(b => b.disabled = false); }
  }, t ? "Verteilen" : "Anlegen und verteilen");
  async function themaSpeichern(d, n, ab, id) {
    if (!n) { toast("Thema angelegt. Lektionen kannst du später mit «Lektionen verteilen» zuteilen."); return; }
    const r = await verteilen(kid, id, n, ab, { mitPuffer: $("#tn-puffer", d).checked });
    if ($("#tn-ziele", d).checked) { toast("Lektionen zugeteilt. Claude schreibt die Ziele …", 8000); try { await zieleSchreiben(id, r.ids); } catch (e) { toast("Ziele: " + fehlerText(e)); } }
    toast(`${r.ids.length === 1 ? "1 Lektion" : r.ids.length + " Lektionen"} dem Thema zugeteilt.${r.fehlen ? ` Es fehlen ${r.fehlen}: keine freien Termine mehr. Termine unter «Einstellungen» prüfen oder Lektionen anderer Themen umstellen.` : ""}`, r.fehlen ? 9000 : 4000);
  }
}
aktionen["thema-neu"] = () => themaDialog(route().id, null);
aktionen["thema-verteilen"] = (el) => themaDialog(route().id, el.dataset.id);
aktionen["tn-schaetzen"] = async (el) => {
  const kid = el.dataset.kid, tid = el.dataset.tid, d = $("#dlg"), out = $("#tn-claude", d);
  const titel = tid ? S.themen[tid].titel : $("#tn-titel", d).value.trim();
  if (!titel) { $("#tn-titel", d).focus(); return toast("Zuerst einen Titel eingeben."); }
  el.disabled = true; out.textContent = "Claude schätzt …";
  try {
    const s = await schaetzen(kid, `${titel}${!tid && $("#tn-lp", d).value ? " (LP21 " + $("#tn-lp", d).value + ")" : ""}${!tid && $("#tn-info", d).value ? ": " + $("#tn-info", d).value : ""}`, tid ? `Bereits geplant: ${lektionenVon(kid).filter(l => l.themaId === tid).length} Lektionen. Schätze, wie viele ZUSÄTZLICH nötig sind.` : "Schätze nur dieses eine Thema.");
    const t = s.themen[0]; $("#tn-n", d).value = t.lektionen;
    out.textContent = `Vorschlag: ${t.lektionen} Lektionen. ${t.begruendung}${t.frage ? " Frage: " + t.frage : ""}${s.fragen.length ? " " + s.fragen.join(" ") : ""}`;
  } catch (e) { out.textContent = fehlerText(e); }
  finally { el.disabled = false; }
};

window.__TH = { jpSchritt, verteilen, zieleSchreiben, lektionLoeschen, einheiten, freiePlaetze };
}
