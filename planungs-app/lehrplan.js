/* Teil 16: Lehrplanbezug. Lehrplan-PDF pro Fach einlesen, Liste prüfen, Kompetenzen pro Thema und Lektion wählen, Abschnitt in der Präparation.
   Sammlung lehrplan/<id>: {fach, name, erstellt, geprueft, eintraege:[{code, bereich, kompetenz, ok, geprueft, stufen:[{b, text, zyklus, ok, geprueft}]}]}
     geprueft (App) = Code bzw. Wortlaut steht so im PDF. ok (Lehrperson) = darf verwendet werden.
   themen.komp / lektionen.komp: [{lp, code, bezug}]. Lektion ohne eigene Auswahl nimmt die des Themas.
   Claude nennt nur Codes. Wortlaut und Code kommen immer aus der geprüften Liste. */
{
"use strict";
const P = window.__P, K = window.__K;
const { S, ui, aktionen, speichern, loeschen, liste, render, esc, $, toast, dialog, klassenName, themaVon, neueId, route } = P;
const wort = (n, e, m) => `${n} ${n === 1 ? e : m}`, norm = (s) => String(s || "").toLowerCase().trim();
const CODE = /^[A-Z]{1,4}(?:\.[0-9A-Z]{1,3}){1,4}$/;
// Vergleich mit dem PDF: Trennstriche, Umbrüche und Abstände zählen nicht
const blank = (s) => String(s || "").normalize("NFKC").replace(/[\s\u00AD\u200B]+/g, "").replace(/[-‐‑–—]/g, "").replace(/[„“”«»"‹›‚‘’']/g, "").toLowerCase();

// ---------- Plakat des Lehrplans (Kanton): Aufbau ist fest, darum ohne Claude lesbar ----------
const FARBEN = [[238, 163, 32], [44, 143, 206], [151, 201, 65]]; // Balken Zyklus 1, 2, 3
async function plakat(seite, lib) {
  const H = seite.getViewport({ scale: 1 }).height, da = new Set(), t = [];
  for (const i of (await seite.getTextContent()).items) { const s = i.str.trim(); if (!s) continue; const x = i.transform[4], y = H - i.transform[5], h = Math.round(Math.hypot(i.transform[2], i.transform[3])), k = [s, Math.round(x), Math.round(y)].join("|"); if (!da.has(k)) { da.add(k); t.push({ s, x, y, h, w: i.width, f: i.fontName }); } }
  const koepfe = t.filter(i => CODE.test(i.s) && t.some(z => /^Die Schülerinnen und Schüler (\.\.\.|…)$/.test(z.s) && Math.abs(z.y - i.y) < 4 && z.x > i.x && z.x - i.x < 120));
  if (koepfe.length < 3) return null;
  const balken = [], punkte = [], op = await seite.getOperatorList(); let farbe = 0;
  op.fnArray.forEach((fn, n) => { const a = op.argsArray[n]; if (fn === lib.OPS.transform) { if (a[0] > 5 && a[0] < 7 && Math.abs(a[0] - a[3]) < .1) punkte.push({ x: a[4], y: H - a[5] }); } else if (fn === lib.OPS.setFillRGBColor) farbe = FARBEN.findIndex(c => c.every((v, j) => Math.abs(v - a[j]) < 6)) + 1; else if (fn === lib.OPS.constructPath && farbe && a[0]?.length === 1 && a[0][0] === lib.OPS.rectangle) { const [x, y, w, h] = a[1]; if (Math.abs(w) < 40) balken.push({ z: farbe, x: x + w / 2, o: H - Math.max(y, y + h), u: H - Math.min(y, y + h) }); } });
  const fett = new Set(koepfe.map(k => t.find(i => i.x - k.x < 60 && i.x >= k.x - 5 && i.y < k.y && (i.s === k.s && i.h > k.h || /^\d+\.$/.test(i.s)))?.f)), titel = t.filter(i => i.h >= 24 && i.h < 80 && fett.has(i.f)), unter = (l) => l.reduce((m, i) => !m || i.y > m.y ? i : m, null), aus = [], pech = [];
  for (const k of koepfe) {
    const x0 = k.x - 3, spalte = (i, a, b) => i.x >= x0 + a && i.x <= x0 + b, oben = unter(titel.filter(i => i.y < k.y))?.y ?? 0;
    const mitte = (i) => i.x + i.w / 2, reihe = titel.filter(i => i.y <= oben && i.y > oben - 50).sort((a, b) => Math.abs(mitte(a) - x0 - 370) - Math.abs(mitte(b) - x0 - 370)), bereich = reihe.filter(i => Math.abs(mitte(i) - mitte(reihe[0])) < 12).sort((a, b) => a.y - b.y).map(i => i.s).join(" "); // auch zweizeilig
    const bs = unter(t.filter(i => /^[A-Z]\.$/.test(i.s) && spalte(i, 0, 80) && i.y > oben && i.y < k.y)), teil = bs && t.find(i => Math.abs(i.y - bs.y) < 3 && i.x > bs.x && i.x < bs.x + 60)?.s;
    const nr = unter(t.filter(i => i.h > k.h + 2 && (i.s === k.s || /^\d+\.$/.test(i.s)) && spalte(i, 0, 60) && i.y > oben && i.y < k.y)), k1 = nr && t.find(i => i.f === nr.f && Math.abs(i.y - nr.y) < 3 && i.x > nr.x && i.x < nr.x + 120);
    const kz = []; if (k1) for (let y = k1.y, z = k1; z; z = t.find(i => i.f === k1.f && i.h === k1.h && Math.abs(i.x - k1.x) < 3 && i.y > y + 3 && i.y < y + 2 * k1.h)) { kz.push(z.s); y = z.y; }
    const ds = t.find(i => Math.abs(i.y - k.y) < 4 && i.x > k.x && i.x < k.x + 120), thema = unter(t.filter(i => Math.abs(i.x - ds.x) < 4 && i.y < k.y - 5 && i.y > k.y - 40 && i.f !== k1?.f))?.s || "";
    const ende = Math.min(...koepfe.filter(i => Math.abs(i.x - k.x) < 5 && i.y > k.y + 5).map(i => i.y), ...titel.filter(i => i.y > k.y).map(i => i.y), Infinity);
    const bu = t.filter(i => /^\d{0,2}[a-z]{1,2}$/.test(i.s) && spalte(i, 30, 55) && i.y > k.y && i.y < ende).sort((a, b) => a.y - b.y), stufen = [];
    bu.forEach((b, n) => {
      const e = t.find(i => Math.abs(i.y - b.y) < 3 && i.x > b.x + 20 && i.x < b.x + 70); if (!e) { pech.push(`${k.s}.${b.s}`); return; }
      const z = t.filter(i => i.f === e.f && i.h === e.h && Math.abs(i.x - e.x) < 3 && i.y >= e.y - 1 && i.y < Math.min((bu[n + 1]?.y ?? ende) - 3, ende)).sort((a, c) => a.y - c.y);
      const text = z.map((l, m) => (m ? (punkte.some(q => q.x > b.x + 5 && q.x < e.x && l.y - q.y > -2 && l.y - q.y < 7) ? " » " : " ") : "") + l.s).join("");
      const rand = Math.min(...koepfe.filter(i => i.x > k.x + 100).map(i => i.x), Infinity) - 5, klein = t.filter(i => i.f === e.f && i.h < e.h - 2 && i.x >= e.x - 3 && i.x < rand && i.y >= e.y - 1 && i.y < Math.min((bu[n + 1]?.y ?? ende) - 3, ende)).sort((a, c) => a.y - c.y || a.x - c.x); // klein gedruckt: verbindliche Inhalte
      const inhalte = klein.map((l, m) => (m ? (l.x < e.x + 3 && l.y - klein[m - 1].y < 18 ? " " : " · ") : "") + l.s).join("");
      const zy = [...new Set(balken.filter(c => c.x > x0 - 5 && c.x < x0 + 40 && c.o <= b.y - 4 && c.u >= b.y - 4).map(c => c.z))].sort().join("/");
      const vor = bu[n - 1]?.s; if (vor && vor.slice(0, -1) === b.s.slice(0, -1) && b.s.charCodeAt(b.s.length - 1) !== vor.charCodeAt(vor.length - 1) + 1) pech.push(`${k.s} zwischen ${vor} und ${b.s}`);
      stufen.push({ b: b.s, text, zyklus: zy, thema, inhalte });
    });
    if (!stufen.length || !kz.length) pech.push(k.s);
    aus.push({ code: k.s, bereich: [bereich, teil].filter(Boolean).join(": "), kompetenz: kz.join(" "), stufen });
  }
  return { kompetenzen: aus, pech };
}
// ---------- PDF lesen ----------
async function pdfText(datei, melde) {
  let doc, lib; try { lib = await import(new URL("lib/pdfjs.js", document.baseURI).href); lib.GlobalWorkerOptions.workerSrc = new URL("lib/pdfjs-worker.js", document.baseURI).href; doc = await lib.getDocument({ data: new Uint8Array(await datei.arrayBuffer()) }).promise; } catch { throw new Error("Das PDF lässt sich nicht öffnen (beschädigt oder mit Passwort)."); }
  if (doc.numPages > 80) throw new Error(`Das PDF hat ${doc.numPages} Seiten, höchstens 80 sind möglich. Nimm nur den Teil deines Fachs.`);
  let bilderOk = false; try { bilderOk = !!(await P.sample?.limits?.())?.images; } catch { /* unbekannt */ }
  const seiten = [], plakate = [];
  for (let s = 1; s <= doc.numPages; s++) {
    melde(`Seite ${s} von ${doc.numPages} wird geöffnet …`); const seite = await doc.getPage(s); let pl = null; try { pl = await plakat(seite, lib); } catch (e) { console.warn("Plakat", e); } plakate.push(pl); let y = null, zeile = "", text = "";
    for (const it of (await seite.getTextContent()).items) { const yy = Math.round(it.transform?.[5] ?? 0); if (y !== null && Math.abs(yy - y) > 3) { text += zeile.trim() + "\n"; zeile = ""; } y = yy; zeile += it.str + " "; }
    text = (text + zeile).trim(); let bild = null;
    if (text.replace(/\s/g, "").length < 60 && bilderOk) { const v1 = seite.getViewport({ scale: 1 }), vp = seite.getViewport({ scale: 2400 / Math.max(v1.width, v1.height) }), c = document.createElement("canvas"); c.width = Math.round(vp.width); c.height = Math.round(vp.height); await seite.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise; bild = await new Promise(r => c.toBlob(r, "image/jpeg", .9)); }
    seiten.push({ text, bild });
  }
  return { seiten, bilderOk, plakate };
}
function stuecke(seiten) {
  const r = []; let t = "";
  for (const s of seiten) {
    if (s.bild) { if (t) r.push({ text: t }); t = ""; r.push({ bild: s.bild }); continue; }
    for (let x = s.text; x;) { const teil = x.length > 8000 ? x.slice(0, Math.max(x.lastIndexOf("\n", 8000), 4000)) : x; if (t && t.length + teil.length > 8000) { r.push({ text: t }); t = ""; } t += teil + "\n\n"; x = x.slice(teil.length); }
  }
  if (t.trim()) r.push({ text: t }); return r;
}
const auftrag = (st, letzte) => `Lies aus einem Auszug des Lehrplans die Kompetenzen und Kompetenzstufen heraus.
Regeln: Schreibe Codes und Texte genau so ab, wie sie dastehen, Wort für Wort. Kürze nichts, ergänze nichts, erfinde nichts. Ist etwas unleserlich oder unvollständig, lass den Eintrag weg. Der Code der Kompetenz steht ohne die Stufe (z. B. «NT.5.2»), die Stufe separat in "b", mit Zahl, falls eine davor steht (z. B. «a» oder «1e»). Querverweise, Seitenzahlen und Einleitungen weglassen.
${letzte ? `Stufen am Anfang ohne neue Überschrift gehören noch zu ${letzte.code} «${letzte.kompetenz}».` : ""}
Antworte nur mit JSON: {"kompetenzen":[{"code":"...","bereich":"Kompetenzbereich","kompetenz":"Wortlaut der Kompetenz","stufen":[{"b":"a","text":"Wortlaut der Kompetenzstufe","zyklus":"1, 2 oder 3, nur wenn es dasteht"}]}]}
${st.bild ? "Der Auszug liegt als Bild bei." : "Auszug:\n" + st.text}`;
function einordnen(ziel, r, blanko) {
  for (const x of Array.isArray(r?.kompetenzen) ? r.kompetenzen : []) {
    const code = String(x?.code || "").replace(/\s/g, "").replace(/\.(\d{0,2}[a-z])$/, ""); if (!CODE.test(code)) continue;
    const kompetenz = String(x.kompetenz || "").trim().slice(0, 1500); let e = ziel.find(z => z.code === code); const kg = !!kompetenz && blanko.includes(blank(kompetenz)) && blanko.includes(blank(code));
    if (!e) ziel.push(e = { code, bereich: String(x.bereich || "").trim().slice(0, 200), kompetenz, geprueft: kg, ok: kg, stufen: [] }); else if (kg && !e.geprueft) Object.assign(e, { kompetenz, geprueft: true, ok: true });
    for (const s of Array.isArray(x.stufen) ? x.stufen : []) {
      const b = String(s?.b || "").trim().toLowerCase().replace(/[^0-9a-z]/g, "").replace(/^(\d{0,2}[a-z]{1,2}).*$|^.*$/, "$1"), text = String(s?.text || "").trim().slice(0, 2500); if (!b || !text) continue;
      const g = text.split(" » ").every(t => blank(t) && blanko.includes(blank(t))), da = e.stufen.find(y => y.b === b), neu = { b, text, ...(/^[123](\/[123])*$/.test(String(s.zyklus || "").trim()) ? { zyklus: String(s.zyklus).trim() } : {}), ...(s.thema ? { thema: String(s.thema).slice(0, 120) } : {}), ...(s.inhalte ? { inhalte: String(s.inhalte).slice(0, 400) } : {}), geprueft: g, ok: g };
      if (!da) e.stufen.push(neu); else if (g && !da.geprueft) Object.assign(da, neu);
    }
  }
}
async function einlesen(datei, fach, melde) {
  const { seiten, bilderOk, plakate } = await pdfText(datei, melde), leer = seiten.filter(s => !s.bild && s.text.replace(/\s/g, "").length < 60).length;
  if (leer === seiten.length) throw new Error(bilderOk ? "Das PDF ist leer." : "Das PDF enthält keinen Text (nur Bilder), und Claude kann hier keine Bilder lesen. Nimm das PDF des Lehrplans mit auswählbarem Text.");
  const st = stuecke(seiten.filter((x, i) => !plakate[i])), blanko = blank(seiten.map(s => s.text).join(" ")), ein = [], luecken = plakate.flatMap(p => p?.pech || []); let pech = 0; for (const p of plakate) if (p) einordnen(ein, p, blanko);
  for (const [i, x] of st.entries()) {
    melde(`Claude liest Teil ${i + 1} von ${st.length} …`);
    try { einordnen(ein, await K.frage(auftrag(x, ein.at(-1)), { tier: "complex", bilder: x.bild ? [x.bild] : [] }), blanko); } catch (e) { if (!ein.length && i === st.length - 1) throw e; pech++; }
  }
  if (!ein.length) throw new Error("Claude hat im PDF keine Kompetenzen mit Codes gefunden.");
  ein.forEach(e => e.stufen.sort((a, b) => a.b.localeCompare(b.b)));
  const id = neueId(); await speichern("lehrplan", id, { fach, name: datei.name.replace(/\.pdf$/i, "").slice(0, 120), erstellt: Date.now(), geprueft: 0, eintraege: ein, fehlt: pech, ...(luecken.length ? { luecken } : {}), ...(plakate.some(Boolean) ? { plakat: true } : {}), bilder: seiten.some(s => s.bild) }); return id;
}

// ---------- Nachschlagen ----------
const alle = () => liste("lehrplan").sort((a, b) => a.fach.localeCompare(b.fach));
const bereit = (kid) => { const ls = alle().filter(l => l.geprueft), f = norm(S.klassen[kid]?.fach), p = ls.filter(l => norm(l.fach) === f); return p.length ? p : ls; };
// Verwendbar sind nur angekreuzte Einträge einer geprüften Liste
function flach(lp) { const r = []; for (const e of lp.eintraege || []) { if (!e.ok) continue; const st = e.stufen.filter(s => s.ok); if (!e.stufen.length) r.push({ lp: lp.id, code: e.code, e, s: null }); for (const s of st) r.push({ lp: lp.id, code: `${e.code}.${s.b}`, e, s }); } return r; }
function finde(x) { const lp = S.lehrplan[x.lp]; if (!lp?.geprueft) return null; const t = flach({ id: x.lp, ...lp }).find(y => y.code === x.code); return t ? { ...t, bezug: x.bezug || "", quelle: lp } : null; }
const eigene = (l) => Array.isArray(l?.komp);
const gewaehlt = (l) => (eigene(l) ? l.komp : themaVon(l)?.komp || []);
const kompVon = (l) => gewaehlt(l).map(finde).filter(Boolean);
const textVon = (l) => kompVon(l).map(k => `${k.code}: ${k.s ? k.s.text : k.e.kompetenz}`).join("\n");

// ---------- Einstellungen und Prüfliste ----------
const status = (l) => { const off = (l.eintraege || []).reduce((n, e) => n + (e.geprueft ? 0 : 1) + e.stufen.filter(s => !s.geprueft).length, 0), n = (l.eintraege || []).reduce((n, e) => n + e.stufen.length, 0); return { off, n, k: (l.eintraege || []).length }; };
function karte() {
  const fs = [...new Set(P.klassenAktiv().map(k => k.fach).filter(Boolean))];
  return `<section class="karte" style="grid-column:1/-1" id="lehrplaene"><div class="reihe zwischen"><h2>Lehrplan</h2>${window.__HILFE_LINK ? window.__HILFE_LINK("lehrplan") : ""}</div>
  <p class="klein-t">Lade den Lehrplan deines Fachs als PDF hoch. Am besten geht das Plakat des Kantons: Die App liest es direkt. Andere PDF liest Claude. Die App vergleicht jeden Wortlaut mit dem PDF, du gibst die Liste einmal frei.</p>
  ${alle().map(l => { const s = status(l); return `<div class="reihe zwischen" style="border-top:1px solid var(--line);padding:10px 0"><div><strong>${esc(l.fach)}</strong> · ${esc(l.name)}<br><span class="mut klein-t">${wort(s.k, "Kompetenz", "Kompetenzen")}, ${wort(s.n, "Stufe", "Stufen")} · ${l.geprueft ? "freigegeben" : "<strong>noch nicht geprüft</strong>"}</span></div><div class="reihe"><a class="btn klein" href="#lehrplan-${esc(l.id)}">${l.geprueft ? "Ansehen" : "Prüfen"}</a><button class="klein ghost" data-a="lp-weg" data-id="${esc(l.id)}" aria-label="Lehrplan ${esc(l.fach)} löschen">✕</button></div></div>`; }).join("")}
  ${ui.busy.lp ? `<p role="status"><span class="lade"></span> <span id="lp-stand">${esc(ui.lpStand || "PDF wird geöffnet …")}</span></p>` : `<div class="reihe" style="align-items:flex-end;margin-top:8px"><div class="feld" style="margin:0"><label for="lp-fach">Fach</label><input id="lp-fach" list="lp-faecher" value="${esc(fs.length === 1 ? fs[0] : "")}" placeholder="wie bei der Klasse"><datalist id="lp-faecher">${fs.map(f => `<option>${esc(f)}</option>`).join("")}</datalist></div><label class="btn" style="margin:0;color:inherit">Lehrplan-PDF wählen<input type="file" id="lp-datei" accept="application/pdf,.pdf" hidden></label></div>`}</section>`;
}
document.addEventListener("change", (ev) => {
  if (ev.target.id === "lp-datei") { const f = ev.target.files[0], fach = $("#lp-fach").value.trim(); ev.target.value = ""; if (!f) return; if (!fach) { $("#lp-fach").focus(); return toast("Bitte zuerst das Fach eintragen."); }
    const melde = (t) => { ui.lpStand = t; const e = $("#lp-stand"); if (e) e.textContent = t; };
    K.beschaeftigt("lp", async () => { const id = await einlesen(f, fach, melde); location.hash = "lehrplan-" + id; }).catch(e => toast(P.fehlerText(e), 9000)); }
  const h = ev.target.dataset?.lpOk; if (h) { const id = route().id, [i, j] = h.split("."), l = structuredClone(S.lehrplan[id]), e = l.eintraege[+i]; if (j) { e.stufen[+j].ok = ev.target.checked; if (ev.target.checked) e.ok = true; } else { e.ok = ev.target.checked; e.stufen.forEach(s => { s.ok = ev.target.checked; }); } speichern("lehrplan", id, l).then(render).catch(e => toast(P.fehlerText(e))); }
  if (ev.target.id === "lp-nur") { ui.lpNur = ev.target.checked; render(); }
});
aktionen["lp-weg"] = (el) => { const id = el.dataset.id, l = S.lehrplan[id], n = [...liste("themen"), ...liste("lektionen")].filter(x => (x.komp || []).some(k => k.lp === id)).length; dialog(`<h2>Lehrplan ${esc(l.fach)} löschen?</h2><p>${n ? `${wort(n, "Thema oder Lektion verliert", "Themen und Lektionen verlieren")} den Lehrplanbezug. ` : ""}Fertige Präparationen behalten ihren Text.</p>`, async () => { await loeschen("lehrplan", id); if (route().r === "lehrplan") location.hash = "einstellungen"; }, "Löschen"); };
function ansicht(id) {
  const l = { id, ...S.lehrplan[id] }, s = status(l), nur = ui.lpNur && s.off;
  const zeile = (x, i, j) => `<label class="si-wahl" style="margin:6px 0"><input type="checkbox" data-lp-ok="${i}${j == null ? "" : "." + j}" ${x.ok ? "checked" : ""}><span style="flex:1">${j == null ? "" : `<strong>${esc(x.b)}</strong>${x.zyklus || x.thema ? ` <span class="mut klein-t">${esc([x.zyklus && "Zyklus " + x.zyklus, x.thema].filter(Boolean).join(" · "))}</span>` : ""} `}${esc(j == null ? x.kompetenz || "(ohne Wortlaut)" : x.text)}${j != null && x.inhalte ? ` <span class="mut klein-t">Inhalte: ${esc(x.inhalte)}</span>` : ""}${x.geprueft ? "" : ` <span class="chip wo-fehlt">${x.vonHand ? "von Hand geändert" : "nicht im PDF gefunden"}</span>`}</span><button class="klein ghost" data-a="lp-text" data-v="${i}${j == null ? "" : "." + j}" aria-label="Text bearbeiten">✎</button></label>`;
  return `<p class="klein-t"><a href="#einstellungen">← Einstellungen</a></p><div class="reihe zwischen"><h1>Lehrplan ${esc(l.fach)}</h1>${window.__HILFE_LINK ? window.__HILFE_LINK("lehrplan") : ""}</div>
  <p class="mut">${esc(l.name)} · ${wort(s.k, "Kompetenz", "Kompetenzen")}, ${wort(s.n, "Stufe", "Stufen")}</p>
  <div class="hinweis">${s.off ? `<strong>${wort(s.off, "Eintrag stimmt", "Einträge stimmen")} nicht wörtlich mit dem PDF überein.</strong> Sie sind abgewählt. Vergleiche sie mit dem PDF, korrigiere mit ✎ und kreuze sie an.` : "<strong>Codes und Wortlaut stehen alle so im PDF.</strong>"} ${l.plakat ? "Das Plakat hat die App direkt nach seinem Aufbau gelesen, ohne Claude. Tabellen ohne eigene Codes (z. B. Anwendungskompetenzen) sind nicht dabei. " : ""}${l.luecken?.length ? `<strong>Hier könnte etwas fehlen: ${esc(l.luecken.join(", "))}.</strong> ` : ""}Ob etwas fehlt oder eine Stufe bei der falschen Kompetenz steht, kann die App nicht erkennen. Mach darum ein paar Stichproben.${l.bilder ? " Einzelne Seiten waren Bilder: Dort konnte die App nichts vergleichen." : ""}${l.fehlt ? ` <strong>${wort(l.fehlt, "Teil", "Teile")} des PDF konnte Claude nicht lesen.</strong> Lade es nochmals hoch.` : ""}</div>
  <div class="reihe" style="margin:14px 0">${l.geprueft ? `<span class="chip gehalten">freigegeben am ${esc(new Date(l.geprueft).toLocaleDateString("de-CH"))}</span><button class="klein" data-a="lp-frei" data-v="0">Freigabe zurücknehmen</button>` : `<button class="pri" data-a="lp-frei" data-v="1">Geprüft, Liste verwenden</button>`}${s.off ? `<label class="reihe" style="color:inherit;margin:0"><input type="checkbox" id="lp-nur" style="width:auto" ${nur ? "checked" : ""}> Nur unsichere zeigen</label>` : ""}</div>
  ${l.eintraege.map((e, i) => { const st = e.stufen.map((x, j) => [x, j]).filter(([x]) => !nur || !x.geprueft); if (nur && e.geprueft && !st.length) return ""; const neu = i === 0 || l.eintraege[i - 1].bereich !== e.bereich; return `${neu && e.bereich ? `<h2 style="margin-top:24px">${esc(e.bereich)}</h2>` : ""}<details class="karte" style="margin-bottom:10px" ${nur || ui.lpAuf === id + e.code ? "open" : ""}><summary><strong>${esc(e.code)}</strong> <span class="mut klein-t">${e.stufen.filter(x => x.ok).length} von ${e.stufen.length} Stufen</span> ${esc(e.kompetenz.slice(0, 110))}${e.kompetenz.length > 110 ? "…" : ""}</summary>${zeile(e, i)}<div style="padding-inline-start:20px">${st.map(([x, j]) => zeile(x, i, j)).join("")}</div></details>`; }).join("")}`;
}
document.addEventListener("click", (ev) => { const s = ev.target.closest?.("#app details.karte > summary"); if (s && route().r === "lehrplan") { const c = route().id + s.querySelector("strong").textContent; ui.lpAuf = ui.lpAuf === c ? "" : c; } });
aktionen["lp-frei"] = async (el) => { const id = route().id, an = el.dataset.v === "1"; await speichern("lehrplan", id, { ...S.lehrplan[id], geprueft: an ? Date.now() : 0 }); render(); toast(an ? "Freigegeben. Kompetenzen wählst du beim Thema oder in der Lektion." : "Freigabe zurückgenommen."); };
aktionen["lp-text"] = (el) => { const id = route().id, [i, j] = el.dataset.v.split("."), e = S.lehrplan[id].eintraege[+i], x = j ? e.stufen[+j] : e; dialog(`<h2>${esc(e.code)}${j ? "." + esc(x.b) : ""}</h2><p class="klein-t">Schreibe den Text genau so, wie er im Lehrplan steht.</p><div class="feld"><label for="lp-t">Wortlaut</label><textarea id="lp-t" rows="5">${esc(j ? x.text : x.kompetenz)}</textarea></div>`, async (d) => { const t = $("#lp-t", d).value.trim(); if (!t) return false; const l = structuredClone(S.lehrplan[id]), z = j ? l.eintraege[+i].stufen[+j] : l.eintraege[+i], alt = j ? z.text : z.kompetenz; if (t === alt) return; z[j ? "text" : "kompetenz"] = t; Object.assign(z, { geprueft: false, vonHand: true, ok: true }); l.eintraege[+i].ok = true; await speichern("lehrplan", id, l); }, "Speichern"); };

// ---------- Kompetenzen wählen ----------
function boxLektion(id) {
  const l = S.lektionen[id], ks = kompVon(l), da = bereit(l.klasseId).length, prae = liste("material", m => m.lektionId === id && m.art === "praeparation" && m.inhalt)[0], weg = gewaehlt(l).length - ks.length;
  return `<section class="karte" style="margin:0 0 18px" id="lp-box"><div class="reihe zwischen"><h2 style="margin:0">Lehrplanbezug</h2>${window.__HILFE_LINK ? window.__HILFE_LINK("lehrplan") : ""}</div>
  ${!da ? `<p class="mut klein-t" style="margin-top:8px">Noch kein geprüfter Lehrplan. <a href="#einstellungen">In den Einstellungen</a> lädst du ihn als PDF hoch.</p>` : `${ks.length ? `<ul style="margin:10px 0">${ks.map(k => `<li><strong>${esc(k.code)}</strong> ${esc(k.s ? k.s.text : k.e.kompetenz)}${k.bezug ? `<br><span class="mut klein-t">Bezug: ${esc(k.bezug)}</span>` : ""}</li>`).join("")}</ul>${eigene(l) ? "" : `<p class="mut klein-t">Vom Thema übernommen.</p>`}` : `<p class="mut klein-t" style="margin-top:8px">Noch keine Kompetenz gewählt.</p>`}${weg > 0 ? `<p class="klein-t"><strong>${wort(weg, "gewählte Kompetenz ist", "gewählte Kompetenzen sind")} nicht mehr in der freigegebenen Liste.</strong></p>` : ""}
  <div class="reihe"><button data-a="lp-wahl" data-v="lektionen|${esc(id)}">Kompetenzen wählen</button>${ks.length && prae ? `<button data-a="lp-prae" data-id="${esc(prae.id)}">In die Präparation einsetzen</button>` : ""}</div>`}</section>`;
}
const knopfThema = (tid) => bereit(S.themen[tid].klasseId).length ? `<button class="klein" data-a="lp-wahl" data-v="themen|${esc(tid)}">Aus Lehrplan (${(S.themen[tid].komp || []).map(finde).filter(Boolean).length})</button>` : "";
aktionen["lp-wahl"] = (el) => {
  const [koll, id] = el.dataset.v.split("|"), x = S[koll][id], kid = x.klasseId, lekt = koll === "lektionen", ein = bereit(kid).flatMap(flach), w = new Map((lekt ? gewaehlt(x) : x.komp || []).filter(finde).map(k => [k.lp + "|" + k.code, k.bezug || ""]));
  const zeichne = (d) => { const q = norm($("#lp-q", d).value).split(/\s+/).filter(Boolean), tr = ein.filter(k => { const an = w.has(k.lp + "|" + k.code), t = norm([k.code, k.e.bereich, k.e.kompetenz, k.s?.thema, k.s?.inhalte, k.s?.text].join(" ")); return an && !q.length || q.length && q.every(y => t.includes(y)); }), max = 60; let vor = "";
    $("#lp-liste", d).innerHTML = (q.length ? "" : `<p class="klein-t mut">${w.size ? "Gewählt:" : "Suche einen Begriff oder lass Claude vorschlagen."}</p>`) + tr.slice(0, max).map(k => { const key = k.lp + "|" + k.code, an = w.has(key), kopf = k.e.code !== vor ? `<p class="klein-t" style="margin:10px 0 2px"><strong>${esc(k.e.code)}</strong> ${esc(k.e.kompetenz)}</p>` : ""; vor = k.e.code; return `${kopf}<label class="si-wahl" style="margin:4px 0"><input type="checkbox" data-lp-k="${esc(key)}" ${an ? "checked" : ""}><span><strong>${esc(k.code)}</strong>${k.s?.zyklus ? ` <span class="mut klein-t">Zyklus ${esc(k.s.zyklus)}</span>` : ""} ${esc(k.s ? k.s.text : "(ganze Kompetenz)")}${k.s?.inhalte ? ` <span class="mut klein-t">Inhalte: ${esc(k.s.inhalte)}</span>` : ""}</span></label>${an && lekt ? `<input data-lp-b="${esc(key)}" value="${esc(w.get(key))}" placeholder="Bezug zu den Lernzielen" aria-label="Bezug von ${esc(k.code)} zu den Lernzielen" style="margin:0 0 8px 32px;width:calc(100% - 32px)">` : ""}`; }).join("") + (q.length && !tr.length ? "<p>Nichts gefunden.</p>" : tr.length > max ? `<p class="mut klein-t">${tr.length - max} weitere. Suche genauer.</p>` : ""); };
  dialog(`<h2>Kompetenzen ${lekt ? "der Lektion" : `zu «${esc(x.titel)}»`}</h2><div class="reihe" style="flex-wrap:nowrap;align-items:flex-end"><div class="feld" style="flex:1;margin:0"><label for="lp-q">Suchen (Code oder Wort)</label><input id="lp-q" type="search"></div><button type="button" id="lp-ki">Claude schlägt vor</button></div><p id="lp-hin" class="klein-t" role="status"></p><div id="lp-liste" style="max-height:50vh;overflow:auto"></div>`, async (d) => {
    const komp = [...w].map(([key, bezug]) => { const [lp, code] = key.split("|"); return { lp, code, ...(bezug ? { bezug } : {}) }; }); await speichern(koll, id, { ...S[koll][id], komp, ...(lekt ? {} : komp.length ? { lp21: komp.map(k => k.code).join(", ") } : {}) }); toast("Gespeichert.");
  }, "Speichern");
  const d = $("#dlg"); zeichne(d); $("#lp-q", d).oninput = () => zeichne(d);
  $("#lp-liste", d).onchange = (ev) => { const k = ev.target.dataset.lpK; if (k) { ev.target.checked ? w.set(k, "") : w.delete(k); zeichne(d); } }; $("#lp-liste", d).oninput = (ev) => { const b = ev.target.dataset.lpB; if (b && w.has(b)) w.set(b, ev.target.value.slice(0, 300)); };
  $("#lp-ki", d).onclick = async (ev) => {
    const kn = ev.currentTarget, h = $("#lp-hin", d); kn.disabled = true; h.innerHTML = '<span class="lade"></span> Claude sucht passende Kompetenzen …';
    try {
      const t = lekt ? themaVon(x) : x, nr = new Map(ein.map((k, i) => [String(i + 1), k]));
      const r = await K.frage(`Wähle aus der Liste die Kompetenzen des Lehrplans, die zu ${lekt ? "dieser Lektion" : "diesem Thema"} wirklich passen, höchstens ${lekt ? 3 : 6}. Lieber wenige treffende als viele ungefähre. Passt nichts, gib eine leere Liste zurück. Sekundarstufe I ist der 3. Zyklus.
${K.klasseText(S.klassen[kid])}
Thema: ${t?.titel || "?"}${lekt ? `\nLektion: ${x.titel || ""}\nLernziele:\n${x.ziele || x.ziel || "?"}\nAblauf:\n${K.phasenText(x)}` : ""}
Liste (Nummer | Code | Text):
${[...nr].map(([i, k]) => `${i} | ${k.code}${k.s?.zyklus ? " (Zyklus " + k.s.zyklus + ")" : ""} | ${k.s ? k.s.text + (k.s.inhalte ? " [Inhalte: " + k.s.inhalte + "]" : "") : k.e.kompetenz}`).join("\n")}
Antworte nur mit JSON: {"wahl":[{"nr":1,"bezug":"${lekt ? "ein kurzer Satz: welches Lernziel trägt wie dazu bei" : ""}"}],"hinweis":"nur wenn etwas nicht gut passt"}`, { tier: "complex" });
      let n = 0; for (const y of (Array.isArray(r.wahl) ? r.wahl : []).slice(0, lekt ? 3 : 6)) { const k = nr.get(String(y?.nr)); if (!k) continue; const key = k.lp + "|" + k.code; if (!w.get(key)) w.set(key, String(y.bezug || "").slice(0, 300)); n++; }
      $("#lp-q", d).value = ""; zeichne(d); h.textContent = (n ? `${wort(n, "Vorschlag ist", "Vorschläge sind")} angekreuzt. Bitte prüfen.` : "Claude hat nichts Passendes gefunden.") + (r.hinweis ? " " + String(r.hinweis).slice(0, 300) : "");
    } catch (e) { h.textContent = P.fehlerText(e); } finally { kn.disabled = false; }
  };
};

// ---------- Präparation ----------
const IST = (a) => /^lehrplanbezug/i.test(a?.ueberschrift || "");
function abschnitte(l) {
  const ks = kompVon(l); if (!ks.length) return [];
  const q = [...new Set(ks.map(k => `${k.quelle.fach}: ${k.quelle.name}`))].join("; ");
  return [{ typ: "tabelle", ueberschrift: "Lehrplanbezug", kopf: ["Code", "Kompetenzbereich", "Kompetenz", "Kompetenzstufe", "Bezug zu den Lernzielen"], zeilen: ks.map(k => [k.code, k.e.bereich || "–", k.e.kompetenz, k.s ? k.s.text : "–", k.bezug || "–"]) },
    { typ: "text", ueberschrift: "Lehrplanbezug: Quelle", text: `${q}. Codes und Wortlaut unverändert aus dem Lehrplan.` }];
}
// Setzt den Abschnitt nach den Lernzielen ein und ersetzt einen alten
function einsetzen(l, r) { const neu = abschnitte(l); if (!neu.length || !Array.isArray(r?.abschnitte)) return r; const a = r.abschnitte.filter(x => !IST(x)), i = a.findIndex(x => /lernziel/i.test(x.ueberschrift || "")); a.splice(i < 0 ? Math.min(1, a.length) : i + 1, 0, ...neu); r.abschnitte = a; return r; }
// Claude hat das Dokument überarbeitet: Der Abschnitt bleibt, wie er war
function bewahren(alt, neu) { const fest = (alt?.abschnitte || []).filter(IST); if (!fest.length || !Array.isArray(neu?.abschnitte)) return; const a = neu.abschnitte.filter(x => !IST(x)), i = a.findIndex(x => /lernziel/i.test(x.ueberschrift || "")); a.splice(i < 0 ? Math.min(1, a.length) : i + 1, 0, ...structuredClone(fest)); neu.abschnitte = a; }
const vorgabe = (l) => kompVon(l).length ? `Den Lehrplanbezug fügt die App selbst ein: Schreibe keinen eigenen Abschnitt dazu und nenne keine Codes. Richte Lernziele und Verlauf auf diese Kompetenzen aus:\n${textVon(l)}` : "";
aktionen["lp-prae"] = async (el) => { const m = S.material[el.dataset.id], i = einsetzen(S.lektionen[m.lektionId], structuredClone(m.inhalt)); await speichern("material", m.id || el.dataset.id, { ...m, inhalt: i, vorher: m.inhalt, geaendertInhalt: Date.now() }); toast("Der Lehrplanbezug steht in der Präparation."); render(); };

window.__LP = { karte, ansicht, boxLektion, knopfThema, einsetzen, bewahren, vorgabe, textVon, kompVon };
}
