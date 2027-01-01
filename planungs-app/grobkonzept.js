/* Grobkonzept für die PH: Jahresplanung eines Themas in der Vorlage «Grobkonzept nach LP Volksschule» als Word, PDF, HTML.
   themen.gk = { kopf: {fach, bereich, aspekte, nachweis}, zeilen: { <lektionId>: {stufe, thema, hinweis, medien, bem} } }
     Gespeichert sind nur Änderungen und Vorschläge von Claude. Alles andere kommt bei jeder Ausgabe frisch aus der Planung.
   Die Vorlage gibt Aufbau, Spalten und Reihenfolge vor: nichts ergänzen, was dort nicht steht. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, liste, esc, toast, dialog, klapp, fmt, lektionenVon, heute } = P;
const KOPF = [["fach", "Fachbereich"], ["bereich", "Kompetenzbereich"], ["aspekte", "Handlungsaspekte"], ["nachweis", "Kompetenznachweis"]];
const SPALTEN = ["Kompetenzstufe/Kompetenzen/didaktisch-methodische Hinweise", "Medien/Aufgaben/Material", "Bemerkungen"];
const FELDER = [["stufe", "Kompetenzstufe", 1], ["thema", "Inhalt", 2], ["hinweis", "Kompetenzen, didaktisch-methodische Hinweise", 4], ["medien", "Medien, Aufgaben, Material", 3], ["bem", "Bemerkungen", 2]];
const rein = (x, n = 1200) => String(x ?? "").replace(/ß/g, "ss").replace(/\r/g, "").trim().slice(0, n);
const einmal = (a) => [...new Set(a.map(x => String(x || "").trim()).filter(Boolean))];
const tagJahr = (d) => d ? fmt(d) + d.slice(0, 4) : "";

// ---------- Inhalt zusammentragen ----------
const themenMit = (kid) => liste("themen", t => t.klasseId === kid && lektionenDes(t.id, kid).length).sort((a, b) => (a.reihe || 0) - (b.reihe || 0));
function lektionenDes(tid, kid) { return lektionenVon(kid).filter(l => l.themaId === tid && l.status !== "ausfall" && !l.jpUebrig); }
const kompThema = (t) => window.__LP?.kompVon({ komp: t.komp || [] }) || [];
const kompLektion = (l) => Array.isArray(l.komp) ? window.__LP?.kompVon(l) || [] : [];
function kopfAuto(t) {
  const ks = [...kompThema(t), ...lektionenDes(t.id, t.klasseId).flatMap(kompLektion)];
  return { fach: S.klassen[t.klasseId]?.fach || "", bereich: einmal(ks.map(k => k.e.bereich)).join("; "), aspekte: "",
    nachweis: liste("pruefungen", p => p.klasseId === t.klasseId && (p.themen || []).includes(t.id)).sort((a, b) => (a.datum || "").localeCompare(b.datum || "")).map(p => `${p.titel || "Prüfung"}${p.datum ? ` (${tagJahr(p.datum)})` : ""}`).join("; ") };
}
function zeileAuto(l) {
  const ph = l.phasen || [], mat = liste("material", m => m.lektionId === l.id && !P.NUR_LP.has(m.art) && m.art !== "loesung" && (m.inhalt || m.datei)).map(m => { const n = P.MATERIALARTEN[m.art] || "Datei"; return String(m.titel || "").toLowerCase().startsWith(n.toLowerCase()) ? m.titel : `${n}: ${m.titel}`; });
  return { stufe: kompLektion(l).map(k => k.code).join(", "), thema: rein(l.titel || l.ziel || "", 400),
    hinweis: [l.titel && (l.ziele || l.ziel), ph.length && "Ablauf: " + ph.map(p => [p.phase, [p.methode, p.sozialform].filter(Boolean).join(", ")].filter(Boolean).join(" – ")).join("; ")].filter(Boolean).join("\n"),
    medien: einmal([...ph.map(p => p.material), ...mat]).join("\n"), bem: l.hausaufgabe ? "Hausaufgabe: " + l.hausaufgabe : "" };
}
function daten(tid) {
  const t = { id: tid, ...S.themen[tid] }, gk = t.gk || {}, ka = kopfAuto(t), komp = [], da = new Set(); let n = 0;
  for (const k of [...kompThema(t), ...lektionenDes(tid, t.klasseId).flatMap(kompLektion)].sort((a, b) => a.e.code.localeCompare(b.e.code, "de", { numeric: true }))) {
    if (!da.has(k.e.code)) { da.add(k.e.code); komp.push([`Kompetenz ${k.e.code}`, k.e.kompetenz]); }
    if (k.s && !da.has(k.code)) { da.add(k.code); komp.push([`Kompetenzstufe ${k.code}`, k.s.text.replace(/ » /g, "\n")]); }
  }
  // Ohne Lehrplan-Auswahl: von Hand eingetragene Codes, sichtbar als ungeprüft
  const frei = rein(t.lp21, 200); if (!komp.length && frei && !/^«?prüfen»?$/i.test(frei)) komp.push(["Kompetenz", `${frei}${/prüfen/i.test(frei) ? "" : " (prüfen)"}`]);
  const zeilen = lektionenDes(tid, t.klasseId).map(l => { const e = window.__TH.einheiten(l.dauer), von = n + 1; n += e; return { id: l.id, l, nr: e > 1 ? `${von}.–${n}. Lektion` : `${von}. Lektion`, datum: tagJahr(l.datum), ...zeileAuto(l), ...(gk.zeilen?.[l.id] || {}) }; });
  return { t, titel: "Grobkonzept " + t.titel, kopf: { ...ka, ...(gk.kopf || {}) }, komp, zeilen };
}
// Kopfzeilen wie in der Vorlage. Ohne Auswahl bleiben die leeren Zeilen stehen
const kopfZeilen = (d) => [["Kompetenzbereich", d.kopf.bereich], ["Handlungsaspekte", d.kopf.aspekte], ...(d.komp.length ? d.komp : [["Kompetenz", ""], ["Kompetenzstufe", ""]]), ["Kompetenznachweis", d.kopf.nachweis]];
// Drei Zellen einer Lektion als Zeilen mit Stücken [Text, fett, kursiv]
const zellen = (z) => { const tx = (s) => String(s || "").split("\n").map(x => x.trim()).filter(Boolean).map(x => [[x]]); return [[[[z.nr, 1], ...(z.stufe ? [[" (", 1], [z.stufe, 0, 1], [")", 1]] : [])], ...tx(z.thema), ...tx(z.hinweis)], tx(z.medien), [...tx(z.datum), ...tx(z.bem)]]; };
function offen(d) {
  const o = []; if (!d.komp.length) o.push("Kompetenz und Kompetenzstufen"); for (const [f, n] of KOPF) if (!String(d.kopf[f] || "").trim()) o.push(n);
  const fehlt = (f) => d.zeilen.filter(z => !String(z[f] || "").trim()).length; for (const [f, n] of [["stufe", "Kompetenzstufe"], ["hinweis", "Hinweise"], ["medien", "Material"]]) { const x = fehlt(f); if (x) o.push(`${n} bei ${x} von ${d.zeilen.length} Terminen`); } return o;
}

// ---------- Word ----------
const VORLAGE = "Berufspraktische Studien Sek I", logo = () => window.__PHLOGO || null;
async function alsDocx(d) {
  const x = await K.lade("lib/docx.js", "docx"), { Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, Header, ImageRun, TabStopType } = x, s = K.sauber, L = logo();
  const T = (text, o = {}) => new TextRun({ text, ...o }), br = (t) => String(t || "").split("\n").flatMap((q, i) => [new TextRun({ text: s(q), ...(i ? { break: 1 } : {}) })]);
  const rand = { style: BorderStyle.SINGLE, size: 4, color: "000000" }, rahmen = Object.fromEntries(["top", "bottom", "left", "right", "insideHorizontal", "insideVertical"].map(k => [k, rand])), W = [6237, 5103, 3544], zelle = (w, children) => new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 40, bottom: 40, left: 70, right: 70 }, children });
  const tab = (w, rows) => new Table({ width: { size: w.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: w, borders: rahmen, rows });
  const doc = new x.Document({
    title: d.titel, styles: { default: { document: { run: { font: "Arial", size: 20, language: { value: "de-CH" } } }, heading1: { run: { font: "Arial", size: 28, bold: true, color: "000000" }, paragraph: { spacing: { before: 120, after: 200 } } } } },
    sections: [{ properties: { page: { size: { orientation: x.PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 1500, right: 851, bottom: 748, left: 1134, header: 480, footer: 400 } } },
      headers: { default: new Header({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 14850 }], border: { bottom: { style: BorderStyle.DOTTED, size: 4, space: 1, color: "000000" } }, children: [T(VORLAGE, { bold: true, size: 18 }), T("\t"), ...(L ? [new ImageRun({ type: "png", data: Uint8Array.from(atob(L.png), c => c.charCodeAt(0)), transformation: { width: 81, height: Math.round(81 * L.h / L.w) }, altText: { name: "Logo", title: "Logo", description: "Logo der PH" } })] : [])] })] }) },
      children: [new Paragraph({ heading: x.HeadingLevel.HEADING_1, children: [T("1   ", { bold: false }), T("Grobkonzept")] }),
        tab([3243, 11492], [new TableRow({ children: [zelle(3243, [new Paragraph({ children: [T("Grobkonzept", { bold: true, size: 28 })] })]), zelle(11492, [new Paragraph({ children: [T("Fachbereich: ", { bold: true, size: 28 }), T(s(d.kopf.fach), { size: 28 })] })])] })]),
        new Paragraph({ spacing: { before: 240 }, children: [T("LP Volksschule", { bold: true })] }),
        ...kopfZeilen(d).map(([n, w]) => new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: 2835 }, { type: TabStopType.LEFT, position: 3060 }], indent: { left: 3060, hanging: 3060 }, children: [T(s(n) + "\t:\t", { bold: true }), ...br(w)] })), new Paragraph({ text: "" }),
        tab(W, [new TableRow({ tableHeader: true, children: SPALTEN.map((t, i) => zelle(W[i], [new Paragraph({ children: [T(t, { bold: true, size: 18 })] })])) }),
          ...d.zeilen.map(z => new TableRow({ cantSplit: true, height: { value: 1190, rule: x.HeightRule.ATLEAST }, children: zellen(z).map((c, i) => zelle(W[i], (c.length ? c : [[[""]]]).map(q => new Paragraph({ spacing: { after: 40 }, children: q.map(([t, f, k]) => T(s(t), { bold: !!f, italics: !!k })) })))) }))])] }]
  });
  return x.Packer.toBlob(doc);
}

// ---------- PDF ----------
async function alsPdf(d) {
  const J = await K.lade("lib/jspdf.js", "jspdf"), doc = new J.jsPDF({ orientation: "landscape", unit: "mm", format: "a4" }), s = K.pdfNormal, X = 20, R = 282, UNTEN = 197, OBEN = 26, lh = 4.3, L = logo(); let y = OBEN;
  const stil = (f, k, g = 10) => { doc.setFont("helvetica", f ? (k ? "bolditalic" : "bold") : k ? "italic" : "normal"); doc.setFontSize(g); };
  const seite = (neu) => { if (neu) doc.addPage(); stil(1, 0, 9); doc.text(VORLAGE, X, 20); if (L) doc.addImage("data:image/png;base64," + L.png, "PNG", R - 21.5, 9, 21.5, 21.5 * L.h / L.w, "phlogo", "FAST"); doc.setLineWidth(.2); doc.setLineDashPattern([.3, .7], 0); doc.line(X, 21.5, R, 21.5); doc.setLineDashPattern([], 0); y = OBEN; };
  doc.setProperties({ title: d.titel }); doc.setDrawColor("#000000"); seite();
  stil(0, 0, 14); doc.text("1", X, y + 4); stil(1, 0, 14); doc.text("Grobkonzept", X + 8, y + 4); y += 10;
  const fach = (stil(0, 0, 14), doc.splitTextToSize(s(d.kopf.fach), 160)), fh = Math.max(1, fach.length) * 5.8 + 1.6; doc.rect(X, y, 57.2, fh); doc.rect(X + 57.2, y, R - X - 57.2, fh); doc.text(fach, X + 92, y + 5.4); stil(1, 0, 14); doc.text("Grobkonzept", X + 1.5, y + 5.4); doc.text("Fachbereich:", X + 58.7, y + 5.4); y += fh + 7;
  stil(1); doc.text("LP Volksschule", X, y); y += lh;
  for (const [n, w] of kopfZeilen(d)) { stil(0); const z = doc.splitTextToSize(s(w || ""), R - X - 54); z.forEach((q, i) => { if (y > UNTEN) { seite(1); y += 3; } if (!i) { stil(1); doc.text(s(n), X, y); doc.text(":", X + 50, y); } stil(0); doc.text(q, X + 54, y); y += lh; }); }
  y += 4;
  // Stücke in Zeilen umbrechen: nur die erste Zeile einer Lektion hat gemischte Schrift
  const W = [110, 90, R - X - 200], zeilen = (c, w) => c.flatMap(q => { if (q.length === 1 && !q[0][1]) { stil(0); return doc.splitTextToSize(s(q[0][0]), w - 3).map(t => [[t]]); } const r = [[]]; let b = 0; for (const [t, f, k] of q) for (const wort of s(t).match(/\s+|\S+/g) || []) { stil(f, k); const g = doc.getTextWidth(wort); if (b + g > w - 3 && b) { r.push([]); b = 0; if (!wort.trim()) continue; } r.at(-1).push([wort, f, k]); b += g; } return r; });
  const kopf = () => { let x = X; stil(1, 0, 9); SPALTEN.forEach((t, i) => { doc.rect(x, y, W[i], 6.5); doc.text(t, x + 1.5, y + 4.3); x += W[i]; }); y += 6.5; };
  if (y + 30 > UNTEN) seite(1); kopf();
  for (const z of d.zeilen) {
    let c = zellen(z).map((q, i) => zeilen(q, W[i])), h = () => Math.max(Math.max(...c.map(q => q.length)) * lh + 2.5, 21);
    if (y + h() > UNTEN) { seite(1); kopf(); }
    for (;;) { // höher als eine Seite: auf der nächsten weiterfahren
      const platz = Math.floor((UNTEN - y - 2.5) / lh), hh = Math.min(h(), UNTEN - y); let x = X;
      c.forEach((q, i) => { doc.rect(x, y, W[i], hh); q.slice(0, platz).forEach((st, j) => { let xx = x + 1.5; for (const [t, f, k] of st) { stil(f, k); doc.text(t, xx, y + 3.9 + j * lh); xx += doc.getTextWidth(t) + (k ? .25 : 0); } }); x += W[i]; });
      y += hh; c = c.map(q => q.slice(platz)); if (!c.some(q => q.length)) break; seite(1); kopf();
    }
  }
  return doc.output("blob");
}

// ---------- HTML ----------
function alsHtml(d) {
  const e = K.maskiert, L = logo(), stueck = ([t, f, k]) => { let h = e(t); if (k) h = `<em>${h}</em>`; return f ? `<strong>${h}</strong>` : h; };
  return new Blob([`<!DOCTYPE html>
<html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(d.titel)}</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f0f0f0;color:#000;font:16px/1.4 Arial,Helvetica,sans-serif}main{max-width:1160px;margin:24px auto;padding:clamp(14px,3vw,40px);background:#fff;overflow-wrap:break-word}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px dotted #000;padding-bottom:3px;font-weight:700;font-size:.9em}header img{width:90px;height:auto}
h1{font-size:1.4em;margin:18px 0}h1 span{font-weight:400;margin-right:.7em}.titel{display:grid;grid-template-columns:22% 1fr;border:1px solid #000;font-size:1.3em;margin-bottom:20px}.titel>*{padding:3px 8px;margin:0}.titel>*+*{border-left:1px solid #000}
dl{display:grid;grid-template-columns:minmax(0,220px) 1fr;gap:2px 14px;margin:0 0 22px}dt{font-weight:700}dt::after{content:" :"}dd{margin:0;white-space:pre-line}
table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:1px solid #000;padding:5px 7px;text-align:left;vertical-align:top}th{font-size:.9em}td{height:4.6em}td p{margin:0 0 .25em}
@media screen and (max-width:640px){.titel{grid-template-columns:1fr}.titel>*+*{border-left:0;border-top:1px solid #000}dl{grid-template-columns:1fr}dd{margin-bottom:8px}table,tbody,tr,td{display:block}thead{display:none}td{height:auto;border-bottom:0}td:last-child{border-bottom:1px solid #000;margin-bottom:12px}td:empty{display:none}td[data-n]::before{content:attr(data-n);display:block;font-weight:700;font-size:.9em}}
@page{size:A4 landscape;margin:12mm 15mm}@media print{body{background:#fff;font-size:10pt}main{max-width:none;margin:0;padding:0}tr{break-inside:avoid}}</style></head><body><main>
<header><span>${VORLAGE}</span>${L ? `<img src="data:image/png;base64,${L.png}" alt="Logo der PH">` : ""}</header>
<h1><span>1</span>Grobkonzept</h1>
<div class="titel"><strong>Grobkonzept</strong><p><strong>Fachbereich:</strong> ${e(d.kopf.fach)}</p></div>
<p style="margin:0"><strong>LP Volksschule</strong></p>
<dl>${kopfZeilen(d).map(([n, w]) => `<dt>${e(n)}</dt><dd>${e(w || "")}</dd>`).join("")}</dl>
<table><colgroup><col style="width:42%"><col style="width:34%"><col style="width:24%"></colgroup><thead><tr>${SPALTEN.map(t => `<th scope="col">${t}</th>`).join("")}</tr></thead>
<tbody>${d.zeilen.map(z => `<tr>${zellen(z).map((c, i) => `<td${i && c.length ? ` data-n="${SPALTEN[i]}"` : ""}>${c.map(q => `<p>${q.map(stueck).join("")}</p>`).join("")}</td>`).join("")}</tr>`).join("\n")}</tbody></table>
</main></body></html>`], { type: "text/html" });
}

// ---------- Mit Claude ergänzen: nur, was leer ist ----------
const leer = (x) => !String(x ?? "").trim();
async function ergaenzen(tid) {
  const d = daten(tid), t = d.t, k = S.klassen[t.klasseId], ks = kompThema(t), nr = new Map(ks.map((x, i) => [String(i + 1), x.code])), alle = d.zeilen.map((z, i) => `${i + 1}. ${z.nr} (${z.l.dauer || 45} Minuten): ${z.thema || "(offen)"}`).join("\n");
  const braucht = d.zeilen.map((z, i) => ({ z, i, f: FELDER.map(x => x[0]).filter(f => f === "thema" ? !z.l.titel && t.gk?.zeilen?.[z.id]?.thema === undefined : f === "stufe" ? ks.length && leer(z.stufe) : leer(z[f])) })).filter(x => x.f.some(f => f !== "bem"));
  const kopfLeer = ["aspekte", "nachweis"].filter(f => leer(d.kopf[f])); if (!braucht.length && !kopfLeer.length) { toast("Es ist schon alles ausgefüllt."); return false; }
  const teile = []; for (let i = 0; i < Math.max(1, braucht.length); i += 8) teile.push(braucht.slice(i, i + 8));
  const antw = await Promise.all(teile.map((b, n) => K.frage(`Ergänze ein Grobkonzept (Übersicht einer Unterrichtsreihe) für die Pädagogische Hochschule. Es liest eine Praktikumsleitung. ${K.REGELN}
${K.klasseText(k)}
Thema der Reihe: ${t.titel}${t.buch ? `\nLehrmittel: ${t.buch} (Inhalt liegt dir nicht vor, nichts daraus erfinden)` : ""}
Alle Termine:
${alle}
${ks.length ? `Kompetenzstufen zur Auswahl (Nummer | Code | Text):\n${ks.map((x, i) => `${i + 1} | ${x.code} | ${x.s ? x.s.text : x.e.kompetenz}`).join("\n")}` : "Es sind keine Kompetenzen gewählt. Nenne keine LP21-Codes."}
${b.length ? `Bearbeite nur diese Termine:\n${b.map(x => `${x.i + 1}. ${x.z.thema || "(offen)"}${x.z.hinweis ? `\n   Schon geplant: ${x.z.hinweis.replace(/\n/g, " / ")}` : ""}${x.z.medien ? `\n   Material: ${x.z.medien.replace(/\n/g, "; ")}` : ""}`).join("\n")}` : ""}
Vorgaben pro Termin:
- "thema": Inhalt in 2 bis 8 Wörtern, z. B. «Trennverfahren: Filtrieren und Destillieren». Keine Du-Form.
- "stufen": Nummern aus der Auswahl, an denen wirklich gearbeitet wird, höchstens 2. Passt keine, leere Liste.
- "hinweis": zuerst ein Satz «Die SuS können …» mit beobachtbarem Verb (nicht verstehen, kennen, wissen), dann auf neuer Zeile in Stichworten Methode, Sozialform und Festhalten der Ergebnisse. Höchstens 45 Wörter.
- "medien": Medien, Aufgaben, Material in Stichworten. Versuche als Schülerversuch (SV) oder Demonstrationsversuch (DV) bezeichnen.
- "bem": nur wenn nötig: Sicherheit, Lernkontrolle, Organisation. Sonst leer.
- Sieh in der ganzen Reihe mindestens eine formative Lernkontrolle vor. Prüfung, Besprechung und Puffer bleiben, was sie sind.
${n ? "" : `Dazu für den Kopf:
- "aspekte": Handlungsaspekte nach Lehrplan 21, die zur Reihe passen. In NMG und NT sind es: die Welt wahrnehmen, sich die Welt erschliessen, sich in der Welt orientieren, in der Welt handeln. In anderen Fächern die des Fachs. Bist du nicht sicher, schreibe «prüfen».
- "nachweis": womit am Schluss überprüft wird, ob die Kompetenz erreicht ist, ein Satz.`}
Antworte nur mit JSON: {${n ? "" : `"aspekte":"…","nachweis":"…",`}"termine":[{"nr":1,"thema":"…","stufen":[1],"hinweis":"…","medien":"…","bem":""}]}`, { tier: "complex" })));
  // Während Claude schreibt, kann von Hand etwas dazugekommen sein: nochmals am aktuellen Stand prüfen
  const neu = structuredClone(S.themen[tid]), gk = neu.gk ||= {}, jetzt = daten(tid); gk.kopf ||= {}; gk.zeilen ||= {}; let n = 0;
  for (const f of kopfLeer) { const w = rein([].concat(antw[0]?.[f] ?? []).join(", "), 500); if (w && leer(jetzt.kopf[f])) { gk.kopf[f] = w; n++; } }
  for (const x of antw.flatMap(r => Array.isArray(r?.termine) ? r.termine : [])) {
    const b = braucht.find(y => y.i + 1 === +x?.nr), z = b && jetzt.zeilen.find(y => y.id === b.z.id); if (!z) continue; const alt = gk.zeilen[z.id] || {}, w = { stufe: [].concat(x.stufen ?? []).map(q => nr.get(String(q))).filter(Boolean).slice(0, 2).join(", "), ...Object.fromEntries(["thema", "hinweis", "medien", "bem"].map(f => [f, rein([].concat(x[f] ?? []).join("\n"))])) };
    for (const f of b.f) if (w[f] && !/^(–|-|keine?)\.?$/i.test(w[f]) && (f === "thema" ? alt.thema === undefined : leer(z[f]))) { alt[f] = w[f]; n++; } gk.zeilen[z.id] = alt;
  }
  if (!n) throw new Error("Claude hat nichts Brauchbares geliefert. Bitte nochmals."); await speichern("themen", tid, neu); return true;
}

// ---------- Anzeige in der Jahresplanung ----------
function gewaehlt(kid) { const ts = themenMit(kid), w = (ui.gkThema ||= {})[kid]; return ts.find(t => t.id === w) || ts.find(t => lektionenDes(t.id, kid).some(l => (l.datum || "") >= heute())) || ts[0]; }
function box(kid) {
  const t = gewaehlt(kid); if (!t) return ""; const d = daten(t.id), o = offen(d), busy = ui.busy["gk" + t.id], i = esc(t.id);
  const feld = (ziel, f, n, r, w) => `<div class="feld"><label for="gk-${esc(ziel)}-${f}">${n}</label>${r > 1 ? `<textarea id="gk-${esc(ziel)}-${f}" rows="${r}" data-gk="${i}|${esc(ziel)}|${f}">${esc(w || "")}</textarea>` : `<input id="gk-${esc(ziel)}-${f}" data-gk="${i}|${esc(ziel)}|${f}" value="${esc(w || "")}">`}</div>`;
  return klapp("gk-" + kid, "Grobkonzept für die PH", "ein Thema als Word, PDF oder HTML", `<div class="feld"><label for="gk-thema">Thema</label><select id="gk-thema" data-gk-thema="${esc(kid)}">${themenMit(kid).map(x => `<option value="${esc(x.id)}" ${x.id === t.id ? "selected" : ""}>${esc(x.titel)}</option>`).join("")}</select></div>
  ${o.length ? `<p class="klein-t"><strong>Noch leer:</strong> ${esc(o.join(", "))}.</p>` : ""}
  <div class="reihe" style="margin-bottom:12px">${window.__LP && !d.komp.length ? window.__LP.knopfThema(t.id) || `<a class="klein-t" href="#einstellungen">Lehrplan einlesen</a>` : ""}<button class="klein" data-a="gk-ki" data-id="${i}" ${busy ? "disabled" : ""}>${busy ? '<span class="lade"></span> Claude schreibt …' : "Claude füllt Leeres aus"}</button>${[["docx", "Word"], ["pdf", "PDF"], ["html", "HTML"]].map(([v, n]) => `<button class="klein" data-a="gk-export" data-id="${i}" data-v="${v}">${n}</button>`).join("")}</div>
  ${klapp("gkt-" + t.id, "Inhalt ansehen und ändern", `${d.zeilen.length} Termine`, `<div class="zwei">${KOPF.map(([f, n]) => feld("kopf", f, n, 1, d.kopf[f])).join("")}</div>
    ${d.zeilen.map(z => `<fieldset style="border:0;border-top:1px solid var(--line);margin:0;padding:10px 0;min-width:0"><legend class="klein-t" style="padding-inline-end:8px"><strong>${esc(z.nr)}</strong> ${esc(z.datum)}</legend><div class="zwei">${FELDER.map(([f, n, r]) => feld(z.id, f, n, r, z[f])).join("")}</div></fieldset>`).join("")}
    ${t.gk ? `<button class="klein ghost" data-a="gk-zurueck" data-id="${i}">Alles wieder aus der Planung nehmen</button>` : ""}`)}`);
}
document.addEventListener("change", (ev) => {
  const el = ev.target, kid = el?.dataset?.gkThema, x = el?.dataset?.gk; if (kid) { (ui.gkThema ||= {})[kid] = el.value; P.render(); return; } if (!x) return;
  const [tid, ziel, f] = x.split("|"), t = structuredClone(S.themen[tid]); if (!t) return; const gk = t.gk ||= {}, o = ziel === "kopf" ? gk.kopf ||= {} : (gk.zeilen ||= {})[ziel] ||= {};
  o[f] = rein(el.value); speichern("themen", tid, t).catch(e => toast(P.fehlerText(e)));
});
aktionen["gk-ki"] = (el) => { const tid = el.dataset.id; return K.beschaeftigt("gk" + tid, async () => { if (await ergaenzen(tid)) { P.oeffne("gkt-" + tid); toast("Ergänzt. Lies alles durch, bevor du es abgibst.", 6000); } }); };
aktionen["gk-zurueck"] = (el) => { const tid = el.dataset.id; dialog(`<h2>Zurück zur Planung?</h2><p>Deine Änderungen am Grobkonzept «${esc(S.themen[tid].titel)}» und die Ergänzungen von Claude werden gelöscht. Die Lektionen bleiben unverändert.</p>`, async () => { const { gk, ...t } = S.themen[tid]; await speichern("themen", tid, t); }, "Zurücksetzen"); };
aktionen["gk-export"] = async (el) => {
  const v = el.dataset.v, d = daten(el.dataset.id); if (!P.downloads) return toast("Herunterladen ist in dieser Ansicht nicht möglich.");
  try { const data = await { docx: alsDocx, pdf: alsPdf, html: alsHtml }[v](d); await P.downloads.save({ filename: K.dateiname({ titel: `Grobkonzept ${P.klassenName(S.klassen[d.t.klasseId])} ${d.t.titel}` }, v), data }); } catch (e) { if (e?.code !== "declined") toast(P.fehlerText(e), 6000); }
};
window.__GK = { box, daten, offen };
}
