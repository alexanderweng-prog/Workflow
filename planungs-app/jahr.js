/* Teil 7: Jahresplanung v2.
   Schuljahr (Ferienplan einmal für alle Klassen), Abschnitte zwischen den Ferien, Vorschlag von Claude als Blöcke,
   Prüfung durch die App, Zeitleiste zum Bearbeiten, Übernehmen mit Sicherung, Ausfall mit Puffer auffangen.
   Grundsatz: Die App rechnet (Termine, Kapazität, Regeln), Claude ordnet und begründet. */
{
"use strict";
const P = window.__P, K = window.__K, TH = window.__TH;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, lektionenVon, termine, heute, neueId, fmt, fmtLang, dialog, loeschen, klassenName, fehlerText, route, kw } = P;
const { frage, beschaeftigt, REGELN, erfahrungenText, klasseText } = K;
const { einheiten } = TH;

const sj = () => S.einstellungen.schuljahr || {};
const pufferZiel = () => Math.min(30, Math.max(0, +(sj().puffer ?? 12)));
const istDatum = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
const kurz = (d) => d ? fmt(d, false) : "?";
const GEHALTEN = (l) => l.status === "gehalten" || l.status === "besprochen";
const hatInhalt = (l) => !!((l.phasen || []).length || l.feedback?.chat?.length || l.feedback?.phasen?.length || liste("material", m => m.lektionId === l.id).length);
const ART = { ferien: "Ferien", feiertag: "Feiertag", besonders: "Besonderer Tag" };
const TYP = { thema: "Thema", sicherung: "Sicherung", wiedereinstieg: "Wiedereinstieg", puffer: "Puffer", pruefung: "Prüfung", besprechung: "Besprechung" };
const THEMATYP = new Set(["thema", "sicherung", "wiedereinstieg"]);

// ---------- Schuljahr: Ferienplan einlesen ----------
function karte() {
  const s = sj(), v = ui.sjVorschlag;
  const fer = [...(s.ferien || [])].map((f, i) => ({ ...f, i })).sort((a, b) => (a.von || "").localeCompare(b.von || ""));
  const zg = (s.zeugnis || []).map((z, i) => ({ ...z, i }));
  return `<section class="karte" style="grid-column:1/-1" id="schuljahr"><div class="reihe zwischen"><h2>Schuljahr und Ferienplan</h2><a class="klein-t" href="#hilfe-schuljahr">? Hilfe</a></div>
    <p class="klein-t">Gilt für alle Klassen. Lade den Ferienplan deiner Schulgemeinde hoch (PDF, Foto oder Text). Claude liest Ferien, Feiertage und besondere Tage aus, du prüfst und übernimmst. Ferien und Ausfälle in den Einstellungen einer Klasse kommen zusätzlich dazu.</p>
    <div class="zwei"><div class="feld"><label for="sj-name">Schuljahr</label><input id="sj-name" data-b="einstellungen|schuljahr|name" value="${esc(s.name || "")}" placeholder="2026/27"></div>
    <div class="feld"><label for="sj-puffer">Puffer in % der Lektionen</label><input id="sj-puffer" type="number" min="0" max="30" data-b="einstellungen|schuljahr|puffer" value="${esc(s.puffer ?? 12)}" style="max-width:110px"></div></div>
    <div class="zwei"><div class="feld"><label for="sj-start">Erster Schultag</label><input id="sj-start" type="date" data-b="einstellungen|schuljahr|start" value="${esc(s.start || "")}"></div>
    <div class="feld"><label for="sj-ende">Letzter Schultag</label><input id="sj-ende" type="date" data-b="einstellungen|schuljahr|ende" value="${esc(s.ende || "")}"></div></div>
    <div class="karte flach" style="margin-bottom:12px"><h3>Ferienplan hochladen</h3>
      <div class="feld"><label for="sj-datei">PDF oder Foto</label><input id="sj-datei" type="file" accept="application/pdf,image/*,.txt"></div>
      <div class="feld"><label for="sj-text">… oder Text aus dem Ferienplan einfügen</label><textarea id="sj-text" rows="3" placeholder="Herbstferien 03.10.2026 – 18.10.2026 …"></textarea></div>
      <button class="pri" data-a="sj-lesen" ${ui.busy.sj ? "disabled" : ""}>${ui.busy.sj ? '<span class="lade"></span> Claude liest …' : "Mit Claude auslesen"}</button>
      <p class="mut klein-t">Die Datei geht nur an Claude, sie wird nicht gespeichert. Prüfe das Ergebnis: Daten aus Fotos können falsch gelesen sein.</p></div>
    ${v ? vorschlagTabelle(v) : ""}
    <h3>Ferien, Feiertage und besondere Tage</h3>
    ${fer.length ? `<table class="stack"><thead><tr><th>von</th><th>bis</th><th>Bezeichnung</th><th>Art</th><th></th></tr></thead><tbody>
    ${fer.map(f => `<tr><td data-l="von"><input type="date" data-b="einstellungen|schuljahr|ferien.${f.i}.von" value="${esc(f.von || "")}" aria-label="von"></td>
      <td data-l="bis"><input type="date" data-b="einstellungen|schuljahr|ferien.${f.i}.bis" value="${esc(f.bis || "")}" aria-label="bis"></td>
      <td data-l="Bezeichnung"><input data-b="einstellungen|schuljahr|ferien.${f.i}.name" value="${esc(f.name || "")}" aria-label="Bezeichnung"></td>
      <td data-l="Art"><select data-b="einstellungen|schuljahr|ferien.${f.i}.art" aria-label="Art">${Object.entries(ART).map(([a, n]) => `<option value="${a}" ${f.art === a ? "selected" : ""}>${n}</option>`).join("")}</select></td>
      <td><button class="klein ghost" data-a="sj-weg" data-v="ferien" data-i="${f.i}" aria-label="Eintrag entfernen">✕</button></td></tr>`).join("")}</tbody></table>` : `<p class="mut">Noch keine Einträge.</p>`}
    <button class="klein" data-a="sj-neu" data-v="ferien">+ Eintrag</button>
    <h3 style="margin-top:16px">Zeugnistermine (Semesterende)</h3>
    ${zg.length ? `<table class="stack"><tbody>${zg.map(z => `<tr><td data-l="Datum"><input type="date" data-b="einstellungen|schuljahr|zeugnis.${z.i}.datum" value="${esc(z.datum || "")}" aria-label="Datum"></td>
      <td data-l="Bezeichnung"><input data-b="einstellungen|schuljahr|zeugnis.${z.i}.name" value="${esc(z.name || "")}" aria-label="Bezeichnung"></td>
      <td><button class="klein ghost" data-a="sj-weg" data-v="zeugnis" data-i="${z.i}" aria-label="Zeugnistermin entfernen">✕</button></td></tr>`).join("")}</tbody></table>` : `<p class="mut klein-t">Ohne Zeugnistermin rechnet die App mit Semesterende am 31. Januar und Schuljahresende.</p>`}
    <button class="klein" data-a="sj-neu" data-v="zeugnis">+ Zeugnistermin</button>
  </section>`;
}
function vorschlagTabelle(v) {
  return `<div class="hinweis"><strong>Von Claude ausgelesen – bitte prüfen</strong>
    <p class="klein-t">${esc(v.name || "")} · ${esc(kurz(v.start))}–${esc(kurz(v.ende))} · ${v.ferien.length} Einträge · ${v.zeugnis.length} Zeugnistermine</p>
    <table class="stack"><thead><tr><th>von</th><th>bis</th><th>Bezeichnung</th><th>Art</th></tr></thead><tbody>
    ${v.ferien.map(f => `<tr><td data-l="von">${esc(fmtLang(f.von))}</td><td data-l="bis">${esc(fmtLang(f.bis))}</td><td data-l="Bezeichnung">${esc(f.name)}</td><td data-l="Art">${esc(ART[f.art])}</td></tr>`).join("")}
    ${v.zeugnis.map(z => `<tr><td data-l="Datum">${esc(fmtLang(z.datum))}</td><td></td><td>${esc(z.name)}</td><td>Zeugnis</td></tr>`).join("")}</tbody></table>
    ${v.unsicher.length ? `<p class="klein-t"><strong>Unsicher:</strong> ${esc(v.unsicher.join(" · "))}</p>` : ""}
    <div class="reihe"><button class="pri" data-a="sj-uebernehmen">Übernehmen (ersetzt die Liste unten)</button><button data-a="sj-ergaenzen">Nur ergänzen</button><button class="ghost" data-a="sj-verwerfen">Verwerfen</button></div></div>`;
}
async function pdfLesen(datei, max = 6) {
  const lib = await import(new URL("lib/pdfjs.js", document.baseURI).href);
  lib.GlobalWorkerOptions.workerSrc = new URL("lib/pdfjs-worker.js", document.baseURI).href;
  const doc = await lib.getDocument({ data: new Uint8Array(await datei.arrayBuffer()) }).promise;
  let text = ""; const bilder = [];
  for (let s = 1; s <= Math.min(doc.numPages, max); s++) {
    const seite = await doc.getPage(s); const tc = await seite.getTextContent();
    let zeile = "", y = null;
    for (const it of tc.items) { const yy = Math.round(it.transform?.[5] ?? 0); if (y !== null && Math.abs(yy - y) > 3) { text += zeile.trim() + "\n"; zeile = ""; } y = yy; zeile += it.str + " "; }
    text += zeile.trim() + "\n";
    if (tc.items.length < 5) { // gescanntes PDF: als Bild an Claude
      const vp = seite.getViewport({ scale: 1.6 }), c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
      await seite.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      bilder.push(await new Promise(ok => c.toBlob(ok, "image/png")));
    }
  }
  return { text: text.trim(), bilder, seiten: doc.numPages };
}
async function bilderErlaubt() { try { return !!(await P.sample?.limits?.())?.images; } catch { return false; } }
function sjNormal(r) {
  const fer = (r.ferien || []).map(f => ({ von: String(f.von || ""), bis: String(f.bis || f.von || ""), name: String(f.name || "").slice(0, 80) || "Ferien", art: ART[f.art] ? f.art : "ferien" }))
    .filter(f => istDatum(f.von) && istDatum(f.bis) && f.von <= f.bis).sort((a, b) => a.von.localeCompare(b.von));
  const zg = (r.zeugnis || []).map(z => ({ datum: String(z.datum || ""), name: String(z.name || "Zeugnis").slice(0, 60) })).filter(z => istDatum(z.datum)).sort((a, b) => a.datum.localeCompare(b.datum));
  return { name: String(r.schuljahr || r.name || "").slice(0, 20), start: istDatum(r.start) ? r.start : "", ende: istDatum(r.ende) ? r.ende : "", ferien: fer, zeugnis: zg, unsicher: (r.unsicher || []).map(String).slice(0, 6) };
}
aktionen["sj-lesen"] = () => {
  const datei = $("#sj-datei")?.files?.[0], eingabe = $("#sj-text")?.value.trim() || "";
  if (!datei && !eingabe) return toast("Bitte eine Datei wählen oder Text einfügen.");
  return beschaeftigt("sj", async () => {
    let text = eingabe, bilder = [];
    if (datei) {
      if (/pdf$/i.test(datei.type) || /\.pdf$/i.test(datei.name)) { try { const r = await pdfLesen(datei); text = (r.text + "\n" + eingabe).trim(); bilder = r.bilder; } catch (e) { throw new Error("Das PDF liess sich nicht lesen (" + fehlerText(e) + "). Bitte ein Foto oder den Text einfügen."); } }
      else if (/^image\//.test(datei.type)) bilder = [datei];
      else text = ((await datei.text()) + "\n" + eingabe).trim();
    }
    if (bilder.length && !(await bilderErlaubt())) { if (!text) throw new Error("Bilder kann Claude in dieser Ansicht nicht lesen. Bitte den Text des Ferienplans einfügen."); bilder = []; }
    if (!text && !bilder.length) throw new Error("Im PDF wurde kein Text gefunden.");
    const r = await frage(`Lies aus einem Schweizer Ferienplan (Volksschule) die Daten des Schuljahrs aus. Heute ist ${heute()}.
Gib nur Daten an, die im Plan stehen. Erfinde nichts. Daten im Format JJJJ-MM-TT. «von» ist der erste, «bis» der letzte schulfreie Tag (inklusive Wochenende, wenn so angegeben).
Art: «ferien» (Ferienwochen), «feiertag» (einzelne freie Tage, Brücken), «besonders» (Projektwoche, Sporttag, Lager, Weiterbildung/SCHILW, Examen).
Zeugnistermine/Semesterende in «zeugnis». Was unklar ist (z. B. zwei Schuljahre im Plan, Jahr fehlt), schreibe in «unsicher» und nimm das Schuljahr, das ${heute().slice(0, 4)} oder später beginnt.
${text ? "Text des Ferienplans:\n" + text.slice(0, 12000) : "Der Ferienplan ist als Bild angehängt."}
Antworte nur mit JSON:
{"schuljahr":"2026/27","start":"JJJJ-MM-TT","ende":"JJJJ-MM-TT","ferien":[{"von":"","bis":"","name":"Herbstferien","art":"ferien"}],"zeugnis":[{"datum":"","name":"Semesterzeugnis"}],"unsicher":[]}`, { tier: "complex", bilder });
    const v = sjNormal(r); if (!v.ferien.length && !v.start) throw new Error("Claude hat keine Daten gefunden. Bitte den Text des Ferienplans einfügen.");
    ui.sjVorschlag = v;
  });
};
aktionen["sj-uebernehmen"] = async () => { const v = ui.sjVorschlag; if (!v) return; await speichern("einstellungen", "schuljahr", { ...sj(), name: v.name || sj().name || "", start: v.start || sj().start || "", ende: v.ende || sj().ende || "", ferien: v.ferien, zeugnis: v.zeugnis }); ui.sjVorschlag = null; toast("Ferienplan übernommen."); render(); };
aktionen["sj-ergaenzen"] = async () => {
  const v = ui.sjVorschlag; if (!v) return; const s = sj();
  const schon = new Set((s.ferien || []).map(f => f.von + f.bis)), schonZ = new Set((s.zeugnis || []).map(z => z.datum));
  await speichern("einstellungen", "schuljahr", { ...s, name: s.name || v.name, start: s.start || v.start, ende: s.ende || v.ende, ferien: [...(s.ferien || []), ...v.ferien.filter(f => !schon.has(f.von + f.bis))], zeugnis: [...(s.zeugnis || []), ...v.zeugnis.filter(z => !schonZ.has(z.datum))] });
  ui.sjVorschlag = null; toast("Ergänzt."); render();
};
aktionen["sj-verwerfen"] = () => { ui.sjVorschlag = null; render(); };
aktionen["sj-neu"] = async (el) => { const s = sj(), f = el.dataset.v; await speichern("einstellungen", "schuljahr", { ...s, [f]: [...(s[f] || []), f === "ferien" ? { von: "", bis: "", name: "", art: "besonders" } : { datum: "", name: "Zeugnis" }] }); render(); };
aktionen["sj-weg"] = async (el) => { const s = sj(), f = el.dataset.v, a = [...(s[f] || [])]; a.splice(+el.dataset.i, 1); await speichern("einstellungen", "schuljahr", { ...s, [f]: a }); render(); };

// ---------- Abschnitte zwischen den Ferien ----------
function ferienPerioden(k) {
  const lang = (f) => (Date.parse(f.bis) - Date.parse(f.von)) / 864e5 >= 3;
  const aus = [...(sj().ferien || []).filter(f => f.art === "ferien" && istDatum(f.von)), ...P.ferienListe(k.ferien).filter(lang)];
  return aus.sort((a, b) => a.von.localeCompare(b.von)).filter((f, i, a) => !i || f.von > a[i - 1].bis);
}
function zeugnisse(k) {
  const z = (sj().zeugnis || []).filter(x => istDatum(x.datum)).map(x => x.datum).sort();
  const start = k.start || sj().start || heute(), ende = k.ende || sj().ende || "";
  const g1 = z[0] || `${+start.slice(0, 4) + 1}-01-31`;
  return { grenze: g1, liste: [g1, z[1] || ende].filter(Boolean) };
}
const semester = (k, d) => d <= zeugnisse(k).grenze ? 1 : 2;
// Freie (planbare) Termine ab «ab»: ohne Ausfälle, ohne gehaltene Lektionen
function offeneSlots(kid, ab) {
  const k = S.klassen[kid], ls = lektionenVon(kid);
  const fest = new Set(ls.filter(l => GEHALTEN(l) || (l.status === "ausfall" && !l.jpUebrig)).map(l => l.datum));
  return termine(k).filter(t => !t.ausfall && t.datum >= ab && !fest.has(t.datum));
}
function abschnitte(kid, ab) {
  const k = S.klassen[kid], per = ferienPerioden(k), slots = offeneSlots(kid, ab), out = [];
  for (const s of slots) {
    const idx = per.filter(f => f.bis < s.datum).length;
    let a = out.at(-1); if (!a || a.idx !== idx) out.push(a = { idx, slots: [], nach: per[idx - 1]?.name || "", vor: per[idx]?.name || "" });
    a.slots.push(s);
  }
  return out.map((a, i) => ({ ...a, nr: i + 1, von: a.slots[0].datum, bis: a.slots.at(-1).datum, einheiten: a.slots.reduce((x, s) => x + einheiten(s.dauer), 0) }));
}
const startDatum = (k) => [heute(), k.start || sj().start || ""].sort().at(-1);

// ---------- Blöcke auf Termine legen ----------
// Gerechnet wird in Einheiten à 45′: Eine Doppellektion hat zwei Einheiten und kann zwei Blöcke tragen
// (z. B. Abschluss eines Themas und Prüfung).
function belegen(kid, e) {
  const abs = abschnitte(kid, e.ab), out = [];
  abs.forEach((a, s) => {
    const U = []; a.slots.forEach(sl => { for (let j = 0; j < einheiten(sl.dauer); j++) U.push(sl); });
    const bl = e.abschnitte[s]?.bloecke || []; let p = 0;
    const seg = { ...a, bloecke: [], frei: 0, zuviel: 0 };
    bl.forEach((b, i) => {
      const n = b.typ === "pruefung" || b.typ === "besprechung" ? Math.min(2, Math.max(1, Math.round(+b.lektionen || 1))) : Math.max(1, Math.round(+b.lektionen || 1));
      const take = Math.min(n, U.length - p), units = U.slice(p, p + take); p += take;
      if (take < n) seg.zuviel += n - take;
      seg.bloecke.push({ ...b, i, n: take, slots: units.filter((x, j) => units.indexOf(x) === j), einh: units });
    });
    const frei = U.slice(p); seg.frei = frei.length;
    const belegt = new Set(seg.bloecke.flatMap(x => x.slots));
    seg.rest = a.slots.filter(sl => !belegt.has(sl));
    out.push(seg);
  });
  const ueber = (e.abschnitte || []).slice(abs.length).flatMap(x => x.bloecke || []);
  return { abschnitte: out, ueber };
}
const thName = (e, kap) => e.themen.find(t => t.kapitelId === kap)?.titel || kap || "";
function blockName(e, b) {
  if (b.typ === "puffer") return "Puffer";
  if (b.typ === "pruefung") return "Prüfung" + (b.titel ? ": " + b.titel : (b.themen || []).length ? ": " + b.themen.map(x => thName(e, x)).join(", ") : "");
  if (b.typ === "besprechung") return "Prüfungsbesprechung";
  return (b.typ === "thema" ? "" : TYP[b.typ] + ": ") + thName(e, b.kapitelId);
}

// ---------- Regeln prüfen ----------
function pruefen(kid, e, bel = belegen(kid, e)) {
  const k = S.klassen[kid], m = [], zg = zeugnisse(k);
  const f = (stufe, text) => m.push({ stufe, text });
  const alle = bel.abschnitte.flatMap(a => a.bloecke.map(b => ({ ...b, a })));
  for (const a of bel.abschnitte) {
    if (a.zuviel) f("fehler", `Abschnitt ${a.nr} (${kurz(a.von)}–${kurz(a.bis)}): ${a.zuviel} Lektionen zu viel. Blöcke kürzen oder verschieben.`);
    const erste = a.bloecke[0];
    if (a.nr > 1 && a.nach && erste?.typ === "pruefung") f("warnung", `Prüfung als erste Lektion nach den ${a.nach}. Besser zuerst repetieren.`);
  }
  if (bel.ueber.length) f("fehler", `${bel.ueber.length} Blöcke liegen nach dem Schuljahresende.`);
  // Prüfungen pro Semester
  const vorher = liste("pruefungen", p => p.klasseId === kid && istDatum(p.datum) && p.datum < e.ab);
  const prs = alle.filter(b => b.typ === "pruefung" && b.slots.length);
  const sems = new Set(bel.abschnitte.flatMap(a => a.slots.map(s => semester(k, s.datum))));
  for (const sem of [1, 2]) {
    const n = vorher.filter(p => semester(k, p.datum) === sem).length + prs.filter(b => semester(k, b.slots[0].datum) === sem).length;
    if (n < 2) f(sems.has(sem) ? "fehler" : "info", `${sem}. Semester: ${n === 0 ? "keine Prüfung" : "nur 1 Prüfung"} – mindestens 2 nötig.`);
  }
  // Prüfung → Besprechung vor dem Zeugnis
  alle.forEach((b, j) => {
    if (b.typ !== "pruefung" || !b.slots.length) return;
    const d = b.slots[0].datum, z = zg.liste[semester(k, d) - 1];
    const besp = alle.slice(j + 1).find(x => x.typ === "besprechung" && x.slots.length);
    const naechste = alle.slice(j + 1).find(x => x.typ === "pruefung" && x.slots.length);
    if (!besp || (naechste && besp.slots[0].datum > naechste.slots[0].datum)) f("warnung", `Prüfung am ${kurz(d)}: keine Besprechung danach eingeplant.`);
    else if (z && besp.slots[0].datum > z) f("warnung", `Besprechung der Prüfung vom ${kurz(d)} liegt nach dem Zeugnistermin (${kurz(z)}).`);
    const vorletzte = alle.slice(0, j).reverse().find(x => THEMATYP.has(x.typ));
    if (vorletzte && b.themen?.length && !b.themen.includes(vorletzte.kapitelId)) f("info", `Prüfung am ${kurz(d)} liegt nicht direkt am Ende eines geprüften Themas.`);
  });
  // Themen über Ferien: Sicherung vorher, Wiedereinstieg nachher
  for (let s = 1; s < bel.abschnitte.length; s++) {
    const a = bel.abschnitte[s - 1], b = bel.abschnitte[s];
    const letzt = [...a.bloecke].reverse().find(x => THEMATYP.has(x.typ)), erst = b.bloecke.find(x => THEMATYP.has(x.typ));
    if (letzt && erst && letzt.kapitelId === erst.kapitelId) {
      const nm = thName(e, erst.kapitelId);
      if (!b.bloecke.some(x => x.typ === "wiedereinstieg" && x.kapitelId === erst.kapitelId)) f("warnung", `«${nm}» läuft über die ${b.nach || "Ferien"}: Wiedereinstieg nach den Ferien fehlt.`);
      if (!a.bloecke.some(x => x.typ === "sicherung" && x.kapitelId === erst.kapitelId)) f("info", `«${nm}» läuft über die ${b.nach || "Ferien"}: eine Sicherung vor den Ferien hilft beim Wiedereinstieg.`);
    }
  }
  // Puffer
  const total = bel.abschnitte.reduce((x, a) => x + a.einheiten, 0);
  const puf = bel.abschnitte.reduce((x, a) => x + a.frei + a.bloecke.filter(b => b.typ === "puffer").reduce((y, b) => y + b.n, 0), 0);
  if (total && puf / total < pufferZiel() / 100 * 0.6) f("warnung", `Nur ${puf} Puffer-Lektionen (${Math.round(puf / total * 100)} %). Ziel: etwa ${pufferZiel()} %.`);
  // Soll pro Thema
  for (const t of e.themen) {
    const ist = alle.filter(b => THEMATYP.has(b.typ) && b.kapitelId === t.kapitelId).reduce((x, b) => x + b.n, 0);
    if (t.lektionen && Math.abs(ist - t.lektionen) >= Math.max(2, t.lektionen * 0.25)) f("info", `«${t.titel}»: ${ist} statt ${t.lektionen} Lektionen geplant.`);
  }
  // Prüfungsdichte über alle Klassen (nur Hinweis)
  const andere = liste("pruefungen", p => p.klasseId !== kid && istDatum(p.datum) && S.klassen[p.klasseId] && P.lektionAktiv(p));
  for (const b of prs) {
    const d = b.slots[0].datum, woche = (x) => `${x.slice(0, 4)}-${kw(x)}`;
    const gleich = andere.filter(p => woche(p.datum) === woche(d));
    const gleicheKlasse = gleich.filter(p => (S.klassen[p.klasseId].klasse || "").trim().toLowerCase() === (k.klasse || "").trim().toLowerCase());
    if (gleicheKlasse.length) f("warnung", `KW ${kw(d)}: Die Klasse ${k.klasse} schreibt schon ${gleicheKlasse.map(p => S.klassen[p.klasseId].fach).join(", ")} – Belastung der Schüler/innen.`);
    if (gleich.length >= 2) f("info", `KW ${kw(d)}: ${gleich.length + 1} Prüfungen über alle Klassen zu korrigieren.`);
  }
  return m;
}
const fehlerVon = (m) => m.filter(x => x.stufe === "fehler");

// ---------- Claude: Vorschlag ----------
function abschnittText(kid, abs) {
  const k = S.klassen[kid], zg = zeugnisse(k);
  return abs.map(a => `A${a.nr} | ${a.von} bis ${a.bis} | ${a.einheiten} Lektionen à 45′ (${a.slots.length} Termine${a.slots.some(s => +s.dauer === 90) ? ", mit Doppellektionen" : ""}) | ${a.nach ? "nach " + a.nach : "Beginn"} | ${a.vor ? "danach " + a.vor : "bis Schuljahresende"} | Semester ${semester(k, a.von)}${semester(k, a.von) !== semester(k, a.bis) ? "→2 (Zeugnis " + zg.grenze + " liegt in diesem Abschnitt)" : ""}`).join("\n");
}
function andereText(kid) {
  const ps = liste("pruefungen", p => p.klasseId !== kid && istDatum(p.datum) && p.datum >= heute() && S.klassen[p.klasseId] && P.lektionAktiv(p)).sort((a, b) => a.datum.localeCompare(b.datum));
  return ps.length ? ps.slice(0, 40).map(p => `${p.datum} (KW ${kw(p.datum)}) ${klassenName(S.klassen[p.klasseId])}`).join("\n") : "(keine)";
}
async function claudePlan(kid, e, { wunsch = "", vorher = null, fehler = [] } = {}) {
  const k = S.klassen[kid], abs = abschnitte(kid, e.ab), zg = zeugnisse(k);
  if (!abs.length) throw new Error("Keine freien Termine. Schuljahr, Ferienplan und Wochentage prüfen.");
  const total = abs.reduce((x, a) => x + a.einheiten, 0);
  const fest = lektionenVon(kid).filter(l => GEHALTEN(l)).length;
  const r = await frage(`Du planst die Jahresplanung einer Klasse als Folge von Blöcken pro Abschnitt zwischen den Ferien. Die App rechnet die Daten selbst aus; du entscheidest Reihenfolge, Umfang und Begründung. ${REGELN}
${klasseText(k)}
Heute: ${heute()}. ${fest ? `${fest} Lektionen sind schon gehalten und bleiben fest; geplant wird ab ${e.ab}.` : ""}
Abschnitte (Kapazität in Lektionen à 45′; eine Doppellektion zählt 2):
${abschnittText(kid, abs)}
Zeugnistermine: ${zg.liste.join(", ")}.
Themen in der gewünschten Reihenfolge (kapitelId | Titel | geschätzte Lektionen à 45′${e.themen.some(t => t.info) ? " | Hinweise" : ""}):
${e.themen.map(t => `${t.kapitelId} | ${t.titel} | ${t.lektionen}${t.info ? " | " + t.info : ""}`).join("\n")}
${e.notiz ? "Angaben der Lehrperson: " + e.notiz : ""}
Prüfungen anderer Klassen derselben Lehrperson (für die Prüfungsdichte):
${andereText(kid)}
Erfahrungen der Lehrperson:
${erfahrungenText(kid)}
Regeln:
- Die Summe der Lektionen eines Abschnitts soll genau seiner Kapazität entsprechen.
- Themen möglichst vor den Ferien abschliessen. Ein langes Thema darf über die Ferien weiterlaufen: dann vor den Ferien ein Block «sicherung» (1 Lektion) und danach ein Block «wiedereinstieg» (1 Lektion) zum selben Thema, mit Begründung.
- Pro Semester mindestens 2 Prüfungen (Block «pruefung», 1 Lektion, mit «themen» = geprüfte kapitelIds), am Ende eines Themas, nicht als erste Lektion nach den Ferien. Nach jeder Prüfung ein Block «besprechung» (1 Lektion), vor dem Zeugnistermin des Semesters.
- Puffer: etwa ${pufferZiel()} % der Lektionen (${Math.round(total * pufferZiel() / 100)} von ${total}) als Blöcke «puffer», verteilt (z. B. vor Prüfungen, vor den Ferien, an Stellen mit Ausfallrisiko wie Dezember und Juni). Jeder Puffer mit kurzem Grund.
- Vermeide Prüfungen in Wochen, in denen dieselbe Klasse schon eine Prüfung hat, und mehr als 2 Prüfungen pro Woche über alle Klassen.
- Ein Thema darf auf mehrere Blöcke verteilt werden. Lektionen eines Themas nicht beliebig kürzen; wenn es nicht passt, sag es in «begruendung».
- «grund»: ein kurzer Satz, warum der Block dort steht.
${vorher ? "Bisheriger Plan (JSON):\n" + JSON.stringify(vorher.abschnitte.map((a, i) => ({ nr: i + 1, bloecke: a.bloecke.map(b => ({ typ: b.typ, kapitelId: b.kapitelId, lektionen: b.lektionen, themen: b.themen, titel: b.titel })) }))) : ""}
${wunsch ? "Änderungswunsch der Lehrperson: " + wunsch + "\nÄndere nur, was dafür nötig ist." : ""}
${fehler.length ? "Die App hat in deinem letzten Vorschlag diese Fehler gefunden, behebe sie:\n- " + fehler.join("\n- ") : ""}
Neue Themen nur, wenn die Lehrperson es verlangt: dann in «neueThemen».
Antworte nur mit JSON:
{"abschnitte":[{"nr":1,"bloecke":[{"typ":"thema|sicherung|wiedereinstieg|puffer|pruefung|besprechung","kapitelId":"","lektionen":4,"themen":["nur bei pruefung"],"titel":"nur bei pruefung, optional","grund":""}]}],"neueThemen":[{"kapitelId":"","titel":"","lektionen":0}],"begruendung":"2–4 Sätze"}`, { tier: "complex" });
  return normal(kid, e, r, abs.length);
}
function normal(kid, e, r, n) {
  const themen = [...e.themen];
  for (const t of r.neueThemen || []) if (t?.titel) { const kap = P.slug(t.kapitelId || t.titel); if (!themen.some(x => x.kapitelId === kap)) themen.push({ kapitelId: kap, titel: String(t.titel).slice(0, 120), lektionen: Math.max(0, Math.round(+t.lektionen || 0)), lp21: "" }); }
  const kaps = new Set(themen.map(t => t.kapitelId));
  const abschn = Array.from({ length: n }, () => ({ bloecke: [] }));
  for (const a of r.abschnitte || []) {
    const i = Math.round(+a.nr) - 1; if (!(i >= 0 && i < n)) continue;
    for (const b of a.bloecke || []) {
      const typ = TYP[b?.typ] ? b.typ : null; if (!typ) continue;
      const blk = { typ, lektionen: Math.max(1, Math.min(60, Math.round(+b.lektionen || 1))), grund: String(b.grund || "").slice(0, 300) };
      if (THEMATYP.has(typ)) { if (!kaps.has(b.kapitelId)) continue; blk.kapitelId = b.kapitelId; }
      if (typ === "pruefung") { blk.themen = (b.themen || []).filter(x => kaps.has(x)); blk.titel = String(b.titel || "").slice(0, 120); blk.lektionen = 1; }
      if (typ === "besprechung") blk.lektionen = 1;
      abschn[i].bloecke.push(blk);
    }
  }
  if (!abschn.some(a => a.bloecke.length)) throw new Error("Claude hat keinen auswertbaren Plan geliefert. Bitte nochmals versuchen.");
  return { ...e, themen, abschnitte: abschn, begruendung: String(r.begruendung || "").slice(0, 1500), erstellt: Date.now() };
}
async function planMitPruefung(kid, e, opt) {
  let neu = await claudePlan(kid, e, opt);
  const f = fehlerVon(pruefen(kid, neu));
  if (f.length) { try { neu = await claudePlan(kid, neu, { ...opt, vorher: neu, fehler: f.map(x => x.text) }); } catch {} }
  return neu;
}

// ---------- Entwurf: aus der Schätzung oder aus dem Bestand ----------
function ausSchaetzung(kid) {
  const k = S.klassen[kid], s = k.jpSchaetzung;
  const antw = (s.fragen || []).map((q, i) => s.antworten?.[i] ? `${q} → ${s.antworten[i]}` : "").filter(Boolean);
  return { ab: startDatum(k), themen: s.themen.map(t => ({ kapitelId: P.slug(t.kapitelId || t.titel), titel: t.titel, lektionen: Math.max(1, Math.round(+t.lektionen || 1)), lp21: t.lp21 || "", info: t.antwort || "", ...(t.buch ? { buch: t.buch } : {}) })),
    notiz: [k.jpPruef && "Prüfungen: " + k.jpPruef, k.jpWunsch && "Wünsche: " + k.jpWunsch, ...antw].filter(Boolean).join(" · "), quelle: "neu", abschnitte: [] };
}
function ausBestand(kid) {
  const k = S.klassen[kid], ab = startDatum(k), abs = abschnitte(kid, ab);
  const ls = lektionenVon(kid).filter(l => (l.datum || "") >= ab && !GEHALTEN(l) && l.status !== "ausfall");
  const nachDatum = new Map(ls.map(l => [l.datum, l]));
  const prs = liste("pruefungen", p => p.klasseId === kid && p.status !== "geschrieben" && istDatum(p.datum) && p.datum >= ab);
  const ts = liste("themen", t => t.klasseId === kid).sort((a, b) => (a.reihe || 0) - (b.reihe || 0));
  const themen = ts.map(t => {
    const geh = lektionenVon(kid).filter(l => l.themaId === t.id && GEHALTEN(l)).reduce((x, l) => x + einheiten(l.dauer), 0);
    const offen = ls.filter(l => l.themaId === t.id && (l.jpTyp ? THEMATYP.has(l.jpTyp) : !TH.istPuffer?.(l))).reduce((x, l) => x + einheiten(l.dauer), 0);
    return { kapitelId: t.kapitelId || P.slug(t.titel), titel: t.titel, lektionen: offen, lp21: t.lp21 || "", tid: t.id, gehalten: geh };
  });
  const kapVon = (tid) => themen.find(t => t.tid === tid)?.kapitelId || "";
  const abschn = abs.map(a => {
    const bl = [];
    for (const sl of a.slots) {
      const l = nachDatum.get(sl.datum), pr = prs.find(p => p.datum === sl.datum);
      let b;
      if (pr) b = { typ: "pruefung", themen: (pr.themen || []).map(kapVon).filter(Boolean), titel: pr.titel || "", lektionen: 1, pid: pr.id };
      else if (!l) b = { typ: "puffer", lektionen: einheiten(sl.dauer) };
      else {
        const typ = l.jpTyp && TYP[l.jpTyp] ? l.jpTyp : (TH.istPuffer?.(l) || !l.themaId) ? "puffer" : "thema";
        b = { typ, kapitelId: THEMATYP.has(typ) ? kapVon(l.themaId) : undefined, lektionen: einheiten(sl.dauer) };
        if (THEMATYP.has(typ) && !b.kapitelId) b = { typ: "puffer", lektionen: b.lektionen };
      }
      const vor = bl.at(-1);
      if (vor && vor.typ === b.typ && vor.kapitelId === b.kapitelId && (b.typ === "thema" || b.typ === "puffer")) vor.lektionen += b.lektionen;
      else bl.push(b);
    }
    return { bloecke: bl };
  });
  return { ab, themen, abschnitte: abschn, quelle: "bestand", notiz: "", begruendung: "", erstellt: Date.now() };
}
const entwurfSpeichern = (kid, e) => speichern("klassen", kid, { ...S.klassen[kid], jpEntwurf: e });

aktionen["jv-vorschlag"] = () => { const e0 = { jpThemen: $("#jp-themen")?.value ?? "", jpPruef: $("#jp-pruef")?.value ?? "", jpWunsch: $("#jp-wunsch")?.value ?? "" }; return beschaeftigt("jp", async () => {
  const kid = route().id; await speichern("klassen", kid, { ...S.klassen[kid], ...e0 });
  if (!S.klassen[kid].jpSchaetzung?.themen?.length) throw new Error("Zuerst «Weiter: Lektionen pro Thema».");
  const e = await planMitPruefung(kid, ausSchaetzung(kid));
  await entwurfSpeichern(kid, e);
}); };
aktionen["jv-bearbeiten"] = async () => {
  const kid = route().id; const e = ausBestand(kid);
  if (!e.abschnitte.length) return toast("Ab heute gibt es keine planbaren Termine mehr.");
  await entwurfSpeichern(kid, e); render();
};
aktionen["jv-claude-neu"] = () => beschaeftigt("jp", async () => {
  const kid = route().id, e = S.klassen[kid].jpEntwurf;
  await entwurfSpeichern(kid, await planMitPruefung(kid, { ...e, abschnitte: [] }));
});
aktionen["jv-ueberarbeiten"] = () => { const w = $("#jv-wunsch")?.value.trim(); if (!w) return toast("Bitte schreiben, was anders sein soll."); return beschaeftigt("jp", async () => {
  const kid = route().id, e = S.klassen[kid].jpEntwurf;
  await entwurfSpeichern(kid, await planMitPruefung(kid, e, { wunsch: w, vorher: e }));
}); };
// Für das Gespräch mit Claude: Entwurf erstellen/überarbeiten, nicht übernehmen
async function ueberarbeiten(kid, wunsch) {
  const k = S.klassen[kid]; const basis = k.jpEntwurf || (lektionenVon(kid).length ? ausBestand(kid) : k.jpSchaetzung ? ausSchaetzung(kid) : null);
  if (!basis) throw new Error("Für diese Klasse gibt es noch keine Themen. Zuerst in der Jahresplanung Themen eintragen.");
  const e = await planMitPruefung(kid, basis, { wunsch, vorher: basis.abschnitte.length ? basis : null });
  await entwurfSpeichern(kid, e); return e;
}
aktionen["jv-verwerfen"] = async () => { const kid = route().id; await entwurfSpeichern(kid, null); render(); };

// ---------- Direkt bearbeiten ----------
async function aendern(fn) { const kid = route().id; const e = structuredClone(S.klassen[kid].jpEntwurf); fn(e); e.abschnitte.forEach(a => a.bloecke = a.bloecke.filter(Boolean)); await entwurfSpeichern(kid, e); render(); }
const si = (el) => [+el.dataset.s, +el.dataset.i];
aktionen["jv-plus"] = (el) => aendern(e => { const [s, i] = si(el); e.abschnitte[s].bloecke[i].lektionen++; });
aktionen["jv-minus"] = (el) => aendern(e => { const [s, i] = si(el); const b = e.abschnitte[s].bloecke[i]; if (b.lektionen > 1) b.lektionen--; });
aktionen["jv-weg"] = (el) => aendern(e => { const [s, i] = si(el); e.abschnitte[s].bloecke.splice(i, 1); });
aktionen["jv-hoch"] = (el) => aendern(e => {
  const [s, i] = si(el), a = e.abschnitte[s].bloecke;
  if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; else if (s > 0) e.abschnitte[s - 1].bloecke.push(a.shift());
});
aktionen["jv-runter"] = (el) => aendern(e => {
  const [s, i] = si(el), a = e.abschnitte[s].bloecke;
  if (i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]]; else if (s < e.abschnitte.length - 1) e.abschnitte[s + 1].bloecke.unshift(a.pop());
});
aktionen["jv-add"] = (el) => aendern(e => {
  const s = +el.dataset.s, typ = el.dataset.v, a = e.abschnitte[s].bloecke;
  if (typ === "thema") { const kap = $(`#jv-th-${s}`)?.value; if (!kap) return; const t = e.themen.find(x => x.kapitelId === kap); a.push({ typ: $(`#jv-typ-${s}`)?.value || "thema", kapitelId: kap, lektionen: $(`#jv-typ-${s}`)?.value === "thema" ? Math.max(1, Math.min(t?.lektionen || 2, 4)) : 1, grund: "von Hand" }); }
  else a.push({ typ, lektionen: 1, grund: "von Hand", ...(typ === "pruefung" ? { themen: [], titel: "" } : {}) });
});

// ---------- Zeitleiste ----------
const FARBE = { thema: "var(--plane)", sicherung: "light-dark(#e3efe6,#21382a)", wiedereinstieg: "light-dark(#e3efe6,#21382a)", puffer: "transparent", pruefung: "var(--acc)", besprechung: "light-dark(#fff6a8,#4a4520)" };
function balken(seg) {
  const tot = Math.max(1, seg.einheiten);
  const teile = seg.bloecke.map(b => ({ b, n: b.n })).filter(x => x.n);
  if (seg.frei) teile.push({ b: { typ: "puffer", frei: true }, n: seg.frei });
  return `<div class="jv-balken" aria-hidden="true">${teile.map(({ b, n }) => `<span style="flex:${n};background:${FARBE[b.typ]};${b.typ === "puffer" ? "border:1px dashed var(--line);" : ""}color:${b.typ === "pruefung" ? "var(--acc-ink)" : "inherit"}" title="${esc(b.frei ? "frei" : TYP[b.typ])}">${n * 100 / tot > 7 ? n : ""}</span>`).join("")}</div>`;
}
function zeitleiste(kid, e, { bearbeiten }) {
  const k = S.klassen[kid], bel = belegen(kid, e), zg = zeugnisse(k);
  // Lange Pläne: nur der erste Abschnitt und solche mit Platzproblem sind offen, bis du sie selbst öffnest
  const viele = bel.abschnitte.reduce((n, a) => n + a.bloecke.length, 0) > 12, auf = (a, s) => ui.jvAuf?.[kid + s] ?? (!viele || s === 0 || !!a.zuviel), zu = bel.abschnitte.some((a, s) => !auf(a, s));
  return (bel.abschnitte.length > 1 ? `<p style="margin:10px 0 0"><button class="klein ghost" data-a="jv-alle" data-id="${esc(kid)}" data-n="${bel.abschnitte.length}" data-v="${zu ? 1 : 0}">${zu ? "Alle Abschnitte öffnen" : "Alle Abschnitte schliessen"}</button></p>` : "") + bel.abschnitte.map((a, s) => {
    const zMark = zg.liste.filter(z => z >= a.von && z <= a.bis);
    const kopf = `<section class="jv-abschnitt"><div class="reihe zwischen"><h3 style="margin:0"><button class="jv-kopf" data-a="jv-auf" data-id="${esc(kid)}" data-s="${s}" aria-expanded="${auf(a, s)}">${auf(a, s) ? "▾" : "▸"} Abschnitt ${a.nr} · ${esc(kurz(a.von))}–${esc(kurz(a.bis))}</button></h3>
      <span class="klein-t mut">${a.einheiten} Lektionen${a.nach ? " · nach den " + esc(a.nach) : ""}${a.vor ? " · vor den " + esc(a.vor) : ""}</span></div>
      ${balken(a)}${auf(a, s) ? "" : `<p class="klein-t" style="margin:6px 0 0">${a.bloecke.map(b => `${esc(blockName(e, b))} <span class="mut">${b.n || 0} L.</span>`).join(" · ") || `<span class="mut">Noch leer</span>`}${a.frei ? ` · <span class="mut">Frei: ${a.frei} L.</span>` : ""}</p></section>`}`; if (!auf(a, s)) return kopf; return kopf + `
      ${bearbeiten && (a.bloecke.length || a.zuviel) ? `<div class="reihe klein-t" style="margin-bottom:4px">${a.zuviel ? `<span style="color:var(--schlecht)">${a.zuviel} Lektionen haben keinen Platz.</span><button class="klein" data-a="jv-ueberzaehlig" data-s="${s}">Überzähliges entfernen</button>` : ""}${a.bloecke.length ? `<button class="klein ghost" data-a="jv-leeren" data-s="${s}">Abschnitt leeren</button>` : ""}</div>` : ""}
      <ol class="jv-liste">${a.bloecke.map((b, i) => {
        const n = b.n, d0 = b.slots[0]?.datum, d1 = b.slots.at(-1)?.datum;
        const z = zMark.filter(x => d0 && x < d0 && !(a.bloecke[i - 1]?.slots.at(-1)?.datum >= x)).map(x => `<li class="jv-zeugnis">📄 Zeugnis ${esc(kurz(x))}</li>`).join("");
        return `${z}<li class="jv-block" style="border-inline-start-color:${b.typ === "pruefung" ? "var(--acc-ink)" : "var(--line)"}">
          <div class="reihe zwischen"><div><span class="chip" style="background:${FARBE[b.typ]}">${TYP[b.typ]}</span> <strong>${esc(blockName(e, b))}</strong>
          <span class="mut klein-t">${d0 ? `${esc(kurz(d0))}${d1 !== d0 ? "–" + esc(kurz(d1)) : ""}` : "kein Termin"} · ${n || 0} L.${n !== b.lektionen && b.typ !== "pruefung" ? ` (soll ${b.lektionen})` : ""}</span></div>
          ${bearbeiten ? `<div class="reihe" style="gap:4px;flex-wrap:nowrap">
            ${b.typ !== "pruefung" && b.typ !== "besprechung" ? `<button class="klein" data-a="jv-minus" data-s="${s}" data-i="${i}" aria-label="Eine Lektion weniger">−</button><button class="klein" data-a="jv-plus" data-s="${s}" data-i="${i}" aria-label="Eine Lektion mehr">+</button>` : ""}
            <button class="klein ghost" data-a="jv-hoch" data-s="${s}" data-i="${i}" aria-label="Nach vorne">↑</button><button class="klein ghost" data-a="jv-runter" data-s="${s}" data-i="${i}" aria-label="Nach hinten">↓</button>
            <button class="klein ghost" data-a="jv-weg" data-s="${s}" data-i="${i}" aria-label="Block entfernen">✕</button></div>` : ""}</div>
          ${b.typ === "pruefung" && bearbeiten ? `<div class="reihe klein-t" style="margin-top:4px"><input style="max-width:280px" data-b="klassen|${esc(kid)}|jpEntwurf.abschnitte.${s}.bloecke.${i}.titel" value="${esc(b.titel || "")}" placeholder="Titel der Prüfung" aria-label="Titel der Prüfung">
            ${e.themen.map(t => `<label class="chip" style="color:inherit"><input type="checkbox" style="width:auto" data-a="jv-pthema" data-s="${s}" data-i="${i}" data-v="${esc(t.kapitelId)}" ${(b.themen || []).includes(t.kapitelId) ? "checked" : ""}> ${esc(t.titel)}</label>`).join("")}</div>` : ""}
          ${b.grund ? `<p class="klein-t mut" style="margin:2px 0 0">${esc(b.grund)}</p>` : ""}</li>`;
      }).join("")}
      ${zMark.filter(x => !a.bloecke.some(b => b.slots[0]?.datum > x)).map(x => `<li class="jv-zeugnis">📄 Zeugnis ${esc(kurz(x))}</li>`).join("")}
      ${a.frei ? `<li class="jv-block mut" style="border-style:dashed">Frei: ${a.frei} Lektionen${a.rest[0] ? " ab " + esc(kurz(a.rest[0].datum)) : ""} (zählen als Puffer)</li>` : ""}</ol>
      ${bearbeiten ? `<div class="reihe klein-t"><button class="klein" data-a="jv-add" data-s="${s}" data-v="puffer">+ Puffer</button><button class="klein" data-a="jv-add" data-s="${s}" data-v="pruefung">+ Prüfung</button><button class="klein" data-a="jv-add" data-s="${s}" data-v="besprechung">+ Besprechung</button>
        <select id="jv-typ-${s}" style="width:auto" aria-label="Art"><option value="thema">Thema</option><option value="sicherung">Sicherung</option><option value="wiedereinstieg">Wiedereinstieg</option></select>
        <select id="jv-th-${s}" style="width:auto;max-width:220px" aria-label="Thema">${e.themen.map(t => `<option value="${esc(t.kapitelId)}">${esc(t.titel)}</option>`).join("")}</select><button class="klein" data-a="jv-add" data-s="${s}" data-v="thema">+ hinzufügen</button></div>` : ""}
    </section>`;
  }).join("") + (bel.ueber.length ? `<div class="hinweis">Nach Schuljahresende ohne Termin: ${bel.ueber.map(b => esc(blockName(e, b))).join(", ")}</div>` : "");
}
aktionen["jv-auf"] = (el) => { const k = el.dataset.id + el.dataset.s; (ui.jvAuf ||= {})[k] = el.getAttribute("aria-expanded") !== "true"; render(); document.querySelector(`[data-a=jv-auf][data-s="${el.dataset.s}"]`)?.focus({ preventScroll: true }); };
aktionen["jv-alle"] = (el) => { ui.jvAuf ||= {}; for (let s = 0; s < +el.dataset.n; s++) ui.jvAuf[el.dataset.id + s] = el.dataset.v === "1"; render(); };
aktionen["jv-leeren"] = (el) => aendern(e => { e.abschnitte[+el.dataset.s].bloecke = []; });
aktionen["jv-ueberzaehlig"] = (el) => { const kid = route().id, s = +el.dataset.s, seg = belegen(kid, S.klassen[kid].jpEntwurf).abschnitte[s];
  return aendern(e => { const bl = e.abschnitte[s].bloecke; seg.bloecke.forEach(b => { if (!b.n) bl[b.i] = null; else if (b.n < b.lektionen && b.typ !== "pruefung") bl[b.i].lektionen = b.n; }); }); };
aktionen["jv-themen-auf"] = () => { ui.jvThemenOffen = !ui.jvThemenOffen; render(); };
aktionen["jv-thema-weg"] = (el) => { const kap = el.dataset.v; ui.jvThemenOffen = true; return aendern(e => {
  e.themen = e.themen.filter(t => t.kapitelId !== kap);
  e.abschnitte.forEach(a => { a.bloecke = a.bloecke.filter(b => !(THEMATYP.has(b.typ) && b.kapitelId === kap)); a.bloecke.forEach(b => { if (b.themen) b.themen = b.themen.filter(x => x !== kap); }); });
}); };
aktionen["jv-thema-neu"] = () => { const titel = $("#jv-neu-titel")?.value.trim(), n = Math.max(1, Math.min(60, Math.round(+$("#jv-neu-n")?.value || 0))); if (!titel) return toast("Bitte einen Titel eingeben."); ui.jvThemenOffen = true;
  return aendern(e => { let kap = P.slug(titel); while (e.themen.some(t => t.kapitelId === kap)) kap += "-2"; e.themen.push({ kapitelId: kap, titel, lektionen: n, lp21: "" }); }); };
aktionen["jv-pthema"] = (el) => aendern(e => { const [s, i] = si(el), b = e.abschnitte[s].bloecke[i]; const set = new Set(b.themen || []); el.checked ? set.add(el.dataset.v) : set.delete(el.dataset.v); b.themen = [...set]; });

function meldungen(m) {
  if (!m.length) return `<div class="hinweis">✓ Alle Regeln erfüllt.</div>`;
  const zeichen = { fehler: "✕", warnung: "!", info: "i" };
  return `<div class="hinweis" role="status"><strong>Prüfung durch die App</strong><ul class="jv-meldungen">${m.map(x => `<li class="${x.stufe}"><span aria-hidden="true">${zeichen[x.stufe]}</span> ${esc(x.text)}</li>`).join("")}</ul>
    ${m.some(x => x.stufe === "fehler") ? `<p class="klein-t">Mit ✕ markierte Punkte verhindern das Übernehmen nicht, sollten aber gelöst werden.</p>` : ""}</div>`;
}
function entwurfAnsicht(kid) {
  const k = S.klassen[kid], e = k.jpEntwurf, m = pruefen(kid, e), b = ui.busy.jp;
  const summe = e.themen.map(t => `${esc(t.titel)}: ${t.lektionen}`).join(" · ");
  return `<div class="karte flach"><div class="reihe zwischen"><h2 style="margin:0">${e.quelle === "bestand" ? "Jahresplanung bearbeiten" : e.vorlage ? "Klasse übernehmen: Termine verteilen" : "Vorschlag Jahresplanung"}</h2>
    <span class="klein-t mut">ab ${esc(fmtLang(e.ab))} · noch nicht übernommen</span></div>
    ${e.begruendung ? `<p><strong>Claude:</strong> ${esc(e.begruendung)}</p>` : ""}
    <details class="jv-themen" ${ui.jvThemenOffen ? "open" : ""}><summary data-a="jv-themen-auf"><strong>Themen im Entwurf</strong> <span class="klein-t mut">${summe || "–"}</span></summary>
      <ul class="jv-liste">${e.themen.map(t => `<li class="jv-block reihe zwischen"><span><strong>${esc(t.titel)}</strong> <span class="klein-t mut">geschätzt ${t.lektionen} L.</span></span>
        <button class="klein" data-a="jv-thema-weg" data-v="${esc(t.kapitelId)}" aria-label="${esc(t.titel)} aus dem Entwurf entfernen">✕ Entfernen</button></li>`).join("")}</ul>
      <div class="reihe klein-t"><input id="jv-neu-titel" placeholder="Neues Thema" style="max-width:240px" aria-label="Titel des neuen Themas"><input id="jv-neu-n" type="number" min="1" max="60" placeholder="Lekt." style="max-width:90px" aria-label="Lektionen"><button class="klein" data-a="jv-thema-neu">+ Thema</button></div>
      <p class="klein-t mut">Ein neues Thema steht danach in der Auswahl jedes Abschnitts («+ hinzufügen»). Entfernen nimmt alle seine Blöcke aus dem Entwurf; beim Übernehmen werden leere Lektionen dieses Themas gelöscht, solche mit Inhalt als «fällt aus» markiert. Das Thema selbst bleibt unter «Themen & Prüfungen».</p></details>
    ${e.quelle === "bestand" ? `<p class="klein-t mut">Gehaltene Lektionen sind fest und erscheinen hier nicht.</p>` : ""}
    ${e.vorlage && window.__UE ? window.__UE.karte(kid, e) : ""}
    ${meldungen(m)}
    ${zeitleiste(kid, e, { bearbeiten: !b })}
    <div class="feld" style="margin-top:14px"><label for="jv-wunsch">Was soll anders sein? (Claude überarbeitet den Entwurf)</label>
      <textarea id="jv-wunsch" rows="2" placeholder="z. B. Prüfung zu Internet erst nach den Herbstferien, mehr Puffer im Juni"></textarea></div>
    <div class="reihe"><button data-a="jv-ueberarbeiten" ${b ? "disabled" : ""}>${b ? '<span class="lade"></span> Claude plant …' : "Mit Claude überarbeiten"}</button>
      ${e.quelle === "bestand" ? `<button data-a="jv-claude-neu" ${b ? "disabled" : ""}>Claude neu verteilen lassen</button>` : ""}
      <span style="flex:1"></span><button class="ghost" data-a="jv-verwerfen" ${b ? "disabled" : ""}>Verwerfen</button><button class="pri" data-a="jv-uebernehmen" ${b ? "disabled" : ""}>Übernehmen …</button></div></div>`;
}

// ---------- Übernehmen: Vorschau, Sicherung, Anwenden ----------
function zielText(e, b, idx, n) {
  if (b.typ === "puffer") return "Puffer/Repetition" + (b.grund && b.grund !== "von Hand" ? ": " + b.grund : "");
  if (b.typ === "pruefung") return "Prüfung" + (b.titel ? ": " + b.titel : "");
  if (b.typ === "besprechung") return "Prüfungsbesprechung";
  if (b.typ === "sicherung") return "Sicherung vor den Ferien: " + thName(e, b.kapitelId);
  if (b.typ === "wiedereinstieg") return "Wiedereinstieg nach den Ferien: " + thName(e, b.kapitelId);
  return "";
}
// Rechnet aus, was beim Übernehmen geschieht. Führt nichts aus.
function rechnen(kid, e) {
  const k = S.klassen[kid], bel = belegen(kid, e);
  const offen = lektionenVon(kid).filter(l => (l.datum || "") >= e.ab && !GEHALTEN(l) && (l.status !== "ausfall" || l.jpUebrig));
  const tidVon = new Map(e.themen.map(t => [t.kapitelId, t.tid || ""]));
  const queue = new Map(); const pool = [];
  for (const l of offen) {
    const thema = l.themaId && S.themen[l.themaId] && (l.jpTyp ? THEMATYP.has(l.jpTyp) : !TH.istPuffer(l));
    if (thema) { if (!queue.has(l.themaId)) queue.set(l.themaId, []); queue.get(l.themaId).push(l); } else pool.push(l);
  }
  const ziele = []; let letzteKap = "";
  const PRIO = { pruefung: 0, besprechung: 1, wiedereinstieg: 2, sicherung: 3, thema: 4, puffer: 5 };
  for (const a of bel.abschnitte) for (const sl of a.slots) {
    const bs = a.bloecke.filter(b => b.slots.includes(sl));
    if (!bs.length) { ziele.push({ sl, b: { typ: "puffer", grund: "" }, kap: letzteKap, ziel: zielText(e, { typ: "puffer" }) }); continue; }
    const haupt = [...bs].sort((x, y) => PRIO[x.typ] - PRIO[y.typ])[0];
    for (const b of bs) if (THEMATYP.has(b.typ)) letzteKap = b.kapitelId;
    const kap = THEMATYP.has(haupt.typ) ? haupt.kapitelId : (haupt.typ === "pruefung" && haupt.themen?.length ? haupt.themen.at(-1) : (bs.find(b => THEMATYP.has(b.typ))?.kapitelId || letzteKap));
    const ziel = bs.length > 1 ? bs.map(b => b.typ === "thema" ? "Abschluss " + thName(e, b.kapitelId) : zielText(e, b)).filter(Boolean).join(" + ") : zielText(e, haupt);
    ziele.push({ sl, b: haupt, kap, ziel });
  }
  ziele.sort((x, y) => x.sl.datum.localeCompare(y.sl.datum));
  const ops = []; const benutzt = new Set();
  const leer = (l) => !hatInhalt(l);
  for (const z of ziele) {
    const tid = tidVon.get(z.kap) || null; // null = neues Thema, wird beim Anwenden angelegt
    let l = null;
    if (THEMATYP.has(z.b.typ) && tid) { const q = queue.get(tid) || []; l = q.shift() || null; }
    if (!l) { const i = pool.findIndex(leer); if (i >= 0) l = pool.splice(i, 1)[0]; }
    if (!l && !THEMATYP.has(z.b.typ)) { /* Puffer, Prüfung: keine Inhaltslektion verbrauchen */ }
    const ziel = z.ziel;
    if (l) { benutzt.add(l.id); ops.push({ art: l.datum === z.sl.datum ? "bleibt" : "verschoben", id: l.id, datum: z.sl.datum, dauer: z.sl.dauer, kap: z.kap, typ: z.b.typ, ziel, b: z.b, vorher: l.datum }); }
    else ops.push({ art: "neu", datum: z.sl.datum, dauer: z.sl.dauer, kap: z.kap, typ: z.b.typ, ziel, b: z.b });
  }
  const rest = offen.filter(l => !benutzt.has(l.id));
  for (const l of rest) ops.push(hatInhalt(l) ? { art: "uebrig", id: l.id } : { art: "weg", id: l.id });
  const pr = ops.filter(o => o.typ === "pruefung" && o.b && (o.art !== "uebrig" && o.art !== "weg"));
  const alteP = liste("pruefungen", p => p.klasseId === kid && p.status !== "geschrieben" && istDatum(p.datum) && p.datum >= e.ab).sort((a, b) => a.datum.localeCompare(b.datum));
  return { ops, pruefungen: pr, alteP, n: { verschoben: ops.filter(o => o.art === "verschoben").length, neu: ops.filter(o => o.art === "neu").length, weg: ops.filter(o => o.art === "weg").length, uebrig: ops.filter(o => o.art === "uebrig").length, bleibt: ops.filter(o => o.art === "bleibt").length } };
}
aktionen["jv-uebernehmen"] = () => {
  const kid = route().id, k = S.klassen[kid], e = k.jpEntwurf, r = rechnen(kid, e), m = fehlerVon(pruefen(kid, e));
  const verschobenListe = r.ops.filter(o => o.art === "verschoben" && S.lektionen[o.id] && hatInhalt(S.lektionen[o.id])).slice(0, 12);
  dialog(`<h2>Jahresplanung übernehmen?</h2>
    <ul>${e.vorlage && window.__UE ? window.__UE.dialogZeilen(kid, e) : ""}${r.n.bleibt ? `<li>${r.n.bleibt} Lektionen bleiben am selben Tag</li>` : ""}${r.n.verschoben ? `<li>${r.n.verschoben} Lektionen werden verschoben – Planung und Material gehen mit</li>` : ""}
    ${r.n.neu ? `<li>${r.n.neu} Lektionen werden neu angelegt</li>` : ""}${r.n.weg ? `<li>${r.n.weg} leere Lektionen werden gelöscht</li>` : ""}
    ${r.n.uebrig ? `<li><strong>${r.n.uebrig} Lektionen mit Inhalt haben keinen Platz mehr</strong> und werden als «fällt aus» markiert (nichts wird gelöscht)</li>` : ""}
    <li>Prüfungen: ${r.pruefungen.length} geplant${r.alteP.length ? ` (bisher ${r.alteP.length}; diese werden verschoben oder entfernt)` : ""}</li>
    <li>Gehaltene Lektionen bleiben unverändert.</li></ul>
    ${verschobenListe.length ? `<details><summary>Verschobene Lektionen mit Inhalt</summary><ul class="klein-t">${verschobenListe.map(o => `<li>${esc(fmt(o.vorher))} → ${esc(fmt(o.datum))}: ${esc(S.lektionen[o.id].titel || S.lektionen[o.id].ziel || "")}</li>`).join("")}</ul></details>` : ""}
    ${m.length ? `<div class="hinweis">Noch offen: ${esc(m.map(x => x.text).join(" "))}</div>` : ""}
    <p class="klein-t">Vorher wird eine Sicherung gemacht. Unter «Jahresplanung» kannst du sie mit «Vorherige Jahresplanung wiederherstellen» zurückholen.</p>
    ${e.vorlage ? "" : `<label class="reihe" style="color:inherit"><input type="checkbox" id="jv-ziele" style="width:auto" ${P.sample ? "checked" : "disabled"}> Ziele neuer Lektionen von Claude vorschlagen lassen</label>`}`,
  async (d) => { const z = !e.vorlage && $("#jv-ziele", d).checked; [...d.querySelectorAll("button")].forEach(b => b.disabled = true); await anwenden(kid, z); }, "Übernehmen");
};
async function sichern(kid) {
  const k = S.klassen[kid];
  const eintrag = { zeit: Date.now(), lektionen: lektionenVon(kid).map(l => ({ id: l.id, datum: l.datum, dauer: l.dauer, themaId: l.themaId || "", ziel: l.ziel || "", status: l.status || "geplant", nr: l.nr ?? null, jpTyp: l.jpTyp || "", jpUebrig: !!l.jpUebrig })),
    pruefungen: liste("pruefungen", p => p.klasseId === kid).map(p => { const { id, ...rest } = p; return { id, ...rest }; }),
    themen: liste("themen", t => t.klasseId === kid).map(t => ({ id: t.id, geplant: t.geplant ?? null })), ausfallTage: k.ausfallTage || [] };
  const alt = S.einstellungen["jpsich-" + kid]?.liste || [];
  await speichern("einstellungen", "jpsich-" + kid, { klasseId: kid, liste: [eintrag, ...alt].slice(0, 3) });
}
async function anwenden(kid, mitZielen) {
  const k = S.klassen[kid], e = k.jpEntwurf;
  const kop = e.vorlage && S.klassen[e.vorlage.von] && window.__UE ? window.__UE.zuordnen(kid, e) : null;
  await sichern(kid);
  // Themen anlegen bzw. Soll nachführen
  let reihe = liste("themen", t => t.klasseId === kid).length;
  for (const t of e.themen) {
    const tid = t.tid && S.themen[t.tid] ? t.tid : null;
    if (tid) { await speichern("themen", tid, { ...S.themen[tid], geplant: (t.gehalten || 0) + (t.lektionen || 0) }); continue; }
    const vorh = liste("themen", x => x.klasseId === kid && x.kapitelId === t.kapitelId)[0];
    if (vorh) { t.tid = vorh.id; if (t.buch && !vorh.buch) await speichern("themen", vorh.id, { ...S.themen[vorh.id], buch: t.buch }); continue; }
    t.tid = neueId(); await speichern("themen", t.tid, { ...(t.extra || {}), ...(t.buch ? { buch: t.buch } : {}), klasseId: kid, titel: t.titel, kapitelId: t.kapitelId, lp21: t.lp21 || "", reihe: ++reihe, geplant: t.lektionen });
  }
  const r = rechnen(kid, e); // mit den nun bekannten Themen-ids
  const tidVon = new Map(e.themen.map(t => [t.kapitelId, t.tid]));
  const neu = new Map(); const prDaten = [];
  for (const o of r.ops) {
    if (o.art === "weg") { await TH.lektionLoeschen(o.id); continue; }
    if (o.art === "uebrig") { await speichern("lektionen", o.id, { ...S.lektionen[o.id], status: "ausfall", jpUebrig: true }); continue; }
    const tid = tidVon.get(o.kap) || "";
    const felder = { datum: o.datum, dauer: o.dauer, themaId: tid, jpTyp: o.typ, status: "geplant", jpUebrig: false };
    if (o.art === "neu") { const id = neueId(); await speichern("lektionen", id, { klasseId: kid, ...felder, ziel: o.ziel, erstellt: Date.now() }); if (!o.ziel && tid) (neu.get(tid) || neu.set(tid, []).get(tid)).push(id); }
    else { const l = S.lektionen[o.id]; const altZiel = l.ziel || ""; const istStandard = /^(Puffer|Prüfung|Prüfungsbesprechung|Sicherung vor|Wiedereinstieg nach)/.test(altZiel);
      await speichern("lektionen", o.id, { ...l, ...felder, ziel: o.ziel || (istStandard ? "" : altZiel) });
      if (!o.ziel && (!altZiel || istStandard) && tid && !hatInhalt(l)) (neu.get(tid) || neu.set(tid, []).get(tid)).push(o.id); }
    if (o.typ === "pruefung" && o.b && !prDaten.some(x => x.b === o.b)) prDaten.push({ datum: o.datum, b: o.b });
  }
  // Prüfungen: bestehende der Reihe nach verschieben, fehlende anlegen, überzählige löschen
  const alt = [...r.alteP];
  for (const p of prDaten) {
    const daten = { klasseId: kid, titel: p.b.titel || (p.b.themen || []).map(x => thName(e, x)).join(", ") || "Prüfung", datum: p.datum, themen: (p.b.themen || []).map(x => tidVon.get(x)).filter(Boolean), status: "geplant" };
    const vorh = p.b.pid && alt.find(x => x.id === p.b.pid) || alt[0];
    if (vorh) { alt.splice(alt.indexOf(vorh), 1); await speichern("pruefungen", vorh.id, { ...S.pruefungen[vorh.id], ...daten, titel: p.b.titel || S.pruefungen[vorh.id].titel || daten.titel }); }
    else await speichern("pruefungen", neueId(), daten);
  }
  for (const p of alt) await loeschen("pruefungen", p.id);
  // Nummern neu
  let nr = 0; for (const l of lektionenVon(kid)) if (l.status !== "ausfall" && l.nr !== nr + 1) await speichern("lektionen", l.id, { ...S.lektionen[l.id], nr: ++nr }); else if (l.status !== "ausfall") nr++;
  await speichern("klassen", kid, { ...S.klassen[kid], jpEntwurf: null, jpSchaetzung: null, jpStand: Date.now(), ...(kop ? { jpKopie: window.__UE.auftrag(kid, e, kop) } : {}) });
  if (kop) setTimeout(() => { scrollTo(0, 0); window.__UE.kopieren(kid); }, 0); // läuft weiter, während der Dialog schliesst
  toast(`Jahresplanung übernommen: ${r.n.verschoben} verschoben, ${r.n.neu} neu${r.n.uebrig ? `, ${r.n.uebrig} ohne Platz (fällt aus)` : ""}.`, 6000);
  if (mitZielen && neu.size) { toast("Claude schreibt die Ziele der neuen Lektionen …", 8000); for (const [tid, ids] of neu) { try { await TH.zieleSchreiben(tid, ids); } catch (x) { toast("Ziele: " + fehlerText(x)); break; } } toast("Ziele ergänzt."); }
}

// ---------- Wiederherstellen ----------
aktionen["jv-wiederherstellen"] = () => {
  const kid = route().id, sl = S.einstellungen["jpsich-" + kid]?.liste || [];
  if (!sl.length) return toast("Keine Sicherung vorhanden.");
  dialog(`<h2>Vorherige Jahresplanung wiederherstellen</h2>
    <fieldset style="border:0;padding:0">${sl.map((x, i) => `<label class="reihe" style="color:inherit"><input type="radio" name="sich" value="${i}" style="width:auto" ${i ? "" : "checked"}> Stand vor ${esc(new Date(x.zeit).toLocaleString("de-CH", { dateStyle: "medium", timeStyle: "short" }))} (${x.lektionen.length} Lektionen)</label>`).join("")}</fieldset>
    <p class="klein-t">Daten, Themen-Zuteilung und Prüfungen kommen zurück. Planung, Material und Nachbesprechung der Lektionen bleiben, wie sie jetzt sind. Seither neu angelegte leere Lektionen werden gelöscht. Vorher wird der jetzige Stand gesichert.</p>`, async (d) => {
    const x = sl[+$('input[name="sich"]:checked', d).value];
    await sichern(kid);
    const ids = new Set(x.lektionen.map(l => l.id));
    for (const l of lektionenVon(kid)) if (!ids.has(l.id)) { if (hatInhalt(l)) await speichern("lektionen", l.id, { ...l, status: "ausfall", jpUebrig: true }); else await TH.lektionLoeschen(l.id); }
    for (const l of x.lektionen) {
      const { id, ...f } = l; const jetzt = S.lektionen[id];
      if (jetzt && GEHALTEN(jetzt)) continue; // gehaltene Lektionen nicht zurückdrehen
      await speichern("lektionen", id, { ...(jetzt || { klasseId: kid, erstellt: Date.now() }), ...f });
    }
    const pids = new Set(x.pruefungen.map(p => p.id));
    for (const p of liste("pruefungen", p => p.klasseId === kid)) if (!pids.has(p.id)) await loeschen("pruefungen", p.id);
    for (const p of x.pruefungen) { const { id, ...f } = p; await speichern("pruefungen", id, f); }
    for (const t of x.themen) if (S.themen[t.id]) await speichern("themen", t.id, { ...S.themen[t.id], geplant: t.geplant });
    await speichern("klassen", kid, { ...S.klassen[kid], ausfallTage: x.ausfallTage, jpEntwurf: null, jpKopie: null });
    toast("Vorherige Jahresplanung wiederhergestellt.");
  }, "Wiederherstellen");
};

// ---------- Ausfall: mit dem nächsten Puffer auffangen ----------
function aufzufangen(kid) {
  return lektionenVon(kid).filter(l => l.status === "ausfall" && !l.jpUebrig && !l.aufgefangen && (l.datum || "") >= heute() && l.themaId && !(l.jpTyp === "puffer" || TH.istPuffer(l)));
}
aktionen["jv-auffangen"] = async (el) => {
  const l = S.lektionen[el.dataset.id]; if (!l) return; const kid = l.klasseId, k = S.klassen[kid];
  const per = ferienPerioden(k), seg = (d) => per.filter(f => f.bis < d).length;
  const danach = lektionenVon(kid).filter(x => x.datum > l.datum && seg(x.datum) === seg(l.datum) && (x.status || "geplant") === "geplant");
  const pi = danach.findIndex(x => x.jpTyp === "puffer" || TH.istPuffer(x));
  if (pi < 0) return dialog(`<h2>Kein Puffer bis zu den Ferien</h2><p>Zwischen dem ${esc(fmtLang(l.datum))} und den nächsten Ferien ist keine Puffer-Lektion mehr frei. Möglich: das Thema über die Ferien weiterführen oder mit «Jahresplanung bearbeiten» neu verteilen.</p>`, null);
  const kette = danach.slice(0, pi + 1), puf = kette.at(-1);
  const folge0 = [l, ...kette.slice(0, -1)];
  const prs = folge0.map((x, i) => ({ p: liste("pruefungen", p => p.klasseId === kid && p.datum === x.datum && p.status !== "geschrieben" && x.jpTyp === "pruefung")[0], neu: kette[i].datum })).filter(x => x.p);
  dialog(`<h2>Ausfall mit Puffer auffangen</h2><p>Die Lektion vom ${esc(fmtLang(l.datum))} wird am ${esc(fmtLang(kette[0].datum))} nachgeholt. ${kette.length - 1 ? `${kette.length - 1} weitere Lektionen rücken je einen Termin nach.` : ""} Dafür entfällt der Puffer vom ${esc(fmtLang(puf.datum))}.</p>
    ${prs.map(x => `<p><strong>Prüfung «${esc(x.p.titel || "")}» verschiebt sich vom ${esc(fmtLang(x.p.datum))} auf den ${esc(fmtLang(x.neu))}.</strong> Bitte der Klasse mitteilen.</p>`).join("")}`, async () => {
    await sichern(kid);
    const termineK = kette.map(x => ({ datum: x.datum, dauer: x.dauer }));
    const folge = [l, ...kette.slice(0, -1)];
    for (let i = 0; i < folge.length; i++) await speichern("lektionen", folge[i].id, { ...S.lektionen[folge[i].id], datum: termineK[i].datum, dauer: termineK[i].dauer, status: "geplant" });
    for (const x of prs) await speichern("pruefungen", x.p.id, { ...S.pruefungen[x.p.id], datum: x.neu });
    if (hatInhalt(puf)) await speichern("lektionen", puf.id, { ...S.lektionen[puf.id], status: "ausfall", jpUebrig: true }); else await TH.lektionLoeschen(puf.id);
    await speichern("klassen", kid, { ...S.klassen[kid], ausfallTage: [...new Set([...(S.klassen[kid].ausfallTage || []), l.datum])] });
    toast("Ausfall aufgefangen.");
  }, "Auffangen");
};

// ---------- Kopf der Jahresplanung mit Lektionen ----------
function planKopf(kid) {
  const k = S.klassen[kid], sich = S.einstellungen["jpsich-" + kid]?.liste || [], auf = aufzufangen(kid);
  const e = ausBestand(kid), bel = abschnitte(kid, e.ab).length ? belegen(kid, e) : null;
  return `${window.__UE ? window.__UE.banner(kid) : ""}<div class="reihe" style="margin-bottom:10px"><button class="klein pri" data-a="jv-bearbeiten">Jahresplanung bearbeiten</button>${sich.length ? `<button class="klein" data-a="jv-wiederherstellen">Vorherige Jahresplanung wiederherstellen</button>` : ""}</div>
    ${auf.map(l => `<div class="hinweis">Die Lektion vom ${esc(fmtLang(l.datum))} (${esc(S.themen[l.themaId]?.titel || "")}) fällt aus. <button class="klein" data-a="jv-auffangen" data-id="${esc(l.id)}">Mit Puffer auffangen</button></div>`).join("")}
    ${bel ? `<details class="karte" style="margin-bottom:12px"><summary><strong>Übersicht nach Abschnitten</strong> <span class="mut klein-t">ab heute</span></summary>
      ${bel.abschnitte.map(a => `<div style="margin-top:8px"><span class="klein-t"><strong>${esc(kurz(a.von))}–${esc(kurz(a.bis))}</strong>${a.vor ? " · bis " + esc(a.vor) : ""}: ${a.bloecke.filter(b => b.slots.length).map(b => esc(blockName(e, b))).filter((x, i, arr) => arr.indexOf(x) === i).join(" → ")}</span>${balken(a)}</div>`).join("")}</details>` : ""}`;
}
function abschnittUebersicht(k, kid) {
  const abs = abschnitte(kid, startDatum(k)); if (!abs.length) return "";
  return `<p class="klein-t"><strong>Abschnitte zwischen den Ferien:</strong> ${abs.map(a => `${esc(kurz(a.von))}–${esc(kurz(a.bis))} (${a.einheiten})`).join(" · ")} = ${abs.reduce((x, a) => x + a.einheiten, 0)} Lektionen à 45′</p>`;
}

window.__JAHR = { pdfLesen, bilderErlaubt, karte, abschnitte, belegen, pruefen, entwurfAnsicht, planKopf, abschnittUebersicht, ueberarbeiten, ausBestand, rechnen, sj, zeugnisse };
}
