/* Teil 8: Unterrichtsbereich. Pro Lektion ein QR-Code mit Link; die Lehrperson gibt Material nach und nach frei.
   Tab «3 Unterricht». Die Seite der Lernenden ist unterricht.html der Lern-App; sie sieht nur Freigegebenes
   (Supabase: lernapp_unterricht, lernapp_unterricht_teile). Der Stand hier (Sammlung «unterricht», gleiche ID wie die Lektion)
   merkt sich, was wo freigegeben ist. */
{
"use strict";
const P = window.__P;
const { S, ui, aktionen, speichern, liste, render, esc, toast, neueId, dialog, kopieren } = P;
const CODE_RE = /^u-[a-z0-9]{10,24}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const q = (s) => "'" + String(s ?? "").replace(/\u0000/g, "").replace(/'/g, "''") + "'";
const sql = (x) => window.__AUSW.sql(x);
const lidAkt = () => P.route().r === "l" ? P.route().id : "";
const EIGENE = { auftrag: "Auftrag", info: "Information", zusatz: "Zusatzaufgabe für Schnelle", hausaufgabe: "Hausaufgabe", link: "Link" };
const HA = "ha", ZUSATZ = "zu";

const von = (lid) => S.unterricht[lid] || null;
const link = (lid) => { const x = von(lid); return x?.code && CODE_RE.test(x.code) && window.__SCH.url() ? window.__SCH.url() + "unterricht.html?l=" + x.code : ""; };
const norm = (s) => String(s || "").toLowerCase();
function kurz(s) { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); }
const urlOk = (u) => /^https:\/\/\S+$/i.test(String(u || "").trim());

// ---------- Was gehört zur Lektion ----------
function phaseVorschlag(l, e) {
  const ph = l.phasen || [], such = (re) => ph.findIndex(p => re.test(norm(p.phase)));
  if (e.art === "hausaufgabe") return HA;
  if (e.art === "zusatz") return ZUSATZ;
  const imMaterial = ph.findIndex(p => { const m = norm(p.material); return m && ((e.titel.length > 3 && m.includes(norm(e.titel))) || (e.art === "praesentation" ? /folie|präsentation/ : e.art === "dossier" ? /dossier/ : e.art === "merkblatt" ? /merkblatt/ : e.art === "postenblatt" ? /posten|auftragskart/ : e.art === "arbeitsblatt" ? /arbeitsblatt/ : /$^/).test(m)); });
  if (imMaterial >= 0) return imMaterial;
  const i = e.art === "praesentation" ? 0 : e.art === "blatt" ? such(/sicherung|übung/) : e.art === "lernapp" ? such(/übung|sicherung/) : e.art === "loesung" ? such(/sicherung/) : such(/erarbeitung|hauptteil/);
  return ph.length ? Math.max(0, i) : "";
}
function eintraege(lid) {
  const l = S.lektionen[lid], x = von(lid) || {}, r = [];
  for (const m of liste("material", m => m.lektionId === lid && !P.NUR_LP.has(m.art)).sort((a, b) => (a.erstellt || 0) - (b.erstellt || 0))) {
    if (m.inhalt) { const dig = window.__BLATT.digital(m.id); r.push({ ref: "m:" + m.id, art: P.MATERIALARTEN[m.art] ? m.art : "arbeitsblatt", titel: m.titel || "Material", stand: kurz(JSON.stringify([m.titel, m.art, m.inhalt, window.__D?.design({ ...m }), ...(dig ? [dig.stand] : []), ...(window.__D?.hatKaesten(m) ? ["kreuze"] : [])])), dig, fehlt: dig?.fehlt || "" }); }
    else if (m.datei) r.push({ ref: "m:" + m.id, art: "datei", titel: m.titel || "Datei", stand: kurz(JSON.stringify([m.titel, m.datei.seiten])), fehlt: m.datei.typ === "video" ? "nur am Beamer möglich" : "" });
    else if (urlOk(m.onedriveUrl)) r.push({ ref: "m:" + m.id, art: "link", titel: m.titel || "Datei", url: m.onedriveUrl, stand: kurz(m.titel + m.onedriveUrl), datei: true });
  }
  for (const b of liste("blaetter", b => b.lektionId === lid && !b.materialId && !b.stufe)) r.push({ ref: "b:" + b.id, art: "blatt", titel: b.titel || "Arbeitsblatt", stand: window.__BLATT.stand(b), fehlt: window.__BLATT.bereit(b) ? "" : "noch nicht fertig (Aufgaben prüfen)" });
  for (const i of liste("lerninhalte", i => i.lektionId === lid)) { const n = i.inhalt || {}; r.push({ ref: "l:" + i.id, art: "lernapp", titel: "Üben: " + (n.kapitel?.titel || "Lern-App"), stand: window.__LI.stand(i), fehlt: n.kapitel?.karten?.length || n.uebungen?.length || n.sortieren?.length ? "" : "noch leer" }); }
  for (const t of x.teile || []) r.push({ ref: "e:" + t.id, art: EIGENE[t.art] ? t.art : "info", titel: t.titel || EIGENE[t.art] || "Auftrag", text: t.text || "", url: t.url || "", stand: kurz(JSON.stringify([t.art, t.titel, t.text, t.url])), eigen: t.id });
  const ph = l.phasen || [];
  r.forEach((e, n) => {
    const eig = e.eigen && (x.teile || []).find(t => t.id === e.eigen);
    let p = x.phase?.[e.ref] ?? eig?.phase; if (p == null || (typeof p === "number" && p >= ph.length)) p = phaseVorschlag(l, e);
    e.phase = p; e.rang = (p === "" ? 0 : p === ZUSATZ ? 900 : p === HA ? 950 : 1 + p) * 1000 + n;
    const f = x.frei?.[e.ref] || {};
    // Zurückgezogene Arbeitsblätter und Lern-App-Inhalte gelten auch hier als gesperrt
    const quelle = e.art === "blatt" ? S.blaetter[e.ref.slice(2)] : e.art === "lernapp" ? S.lerninhalte[e.ref.slice(2)] : null;
    e.frei = !!f.an && (!quelle || !!quelle.aktiv); e.offenApp = !!quelle?.aktiv && !f.an; e.geaendert = e.frei && f.stand !== e.stand;
    e.schon = !!x.frei?.[e.ref]; e.nurEinzeln = e.art === "loesung";
  });
  return r.sort((a, b) => a.rang - b.rang);
}
const phasenName = (l, p) => p === "" ? "" : p === HA ? "Hausaufgaben" : p === ZUSATZ ? "Für Schnelle" : (l.phasen?.[p]?.phase || `Phase ${p + 1}`);
function gruppen(lid) {
  const l = S.lektionen[lid], g = [];
  for (const e of eintraege(lid)) { const z = g[g.length - 1]; if (z && z.phase === e.phase) z.teile.push(e); else g.push({ phase: e.phase, name: phasenName(l, e.phase), teile: [e] }); }
  return g;
}
const bidE = (e) => e.art === "blatt" ? e.ref.slice(2) : e.dig ? e.dig.bid : ""; // digitales Blatt hinter einem Teil
const freigebbar = (e) => !e.frei && !e.nurEinzeln && !e.fehlt;
const neuFreigebbar = (e) => freigebbar(e) && !e.schon; // «Nächste Phase» holt bewusst Gesperrtes nicht zurück

// ---------- QR-Code ----------
function qrModule(lid) {
  const u = link(lid); if (!u || typeof qrcode !== "function") return null;
  const c = qrcode(0, "M"); c.addData(u); c.make(); return c;
}
function qrSvg(lid) {
  const c = qrModule(lid); if (!c) return "";
  const n = c.getModuleCount(), r = 4; let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c.isDark(y, x)) d += `M${x + r} ${y + r}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 2 * r} ${n + 2 * r}" role="img" aria-label="QR-Code zur Lektion" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><path fill="#fff" d="M0 0h${n + 2 * r}v${n + 2 * r}H0z"/><path fill="#000" d="${d}"/></svg>`;
}
function qrPng(lid, px = 16) {
  const c = qrModule(lid); if (!c) return "";
  const n = c.getModuleCount(), r = 4, cv = document.createElement("canvas"); cv.width = cv.height = (n + 2 * r) * px;
  const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "#000";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c.isDark(y, x)) g.fillRect((x + r) * px, (y + r) * px, px, px);
  return cv.toDataURL("image/png");
}

// ---------- Ansicht Tab «3 Unterricht» ----------
aktionen["un-mehr"] = (el) => { const k = "um-" + el.dataset.v; (ui.auf ||= {})[k] = !P.istAuf(k); render(); };
// Früher ausserhalb des Unterrichts freigegeben: hier zurückziehen
aktionen["un-appweg"] = (el) => { const lid = lidAkt(), ref = el.dataset.v; return vorgang([ref], () => setzen(lid, ref, false)); };
const HL = () => window.__HILFE_LINK ? window.__HILFE_LINK("unterricht") : "";
function ansicht(lid) {
  const l = S.lektionen[lid], k = S.klassen[l.klasseId] || {}, x = von(lid);
  if (!P.lernapp(k)) return window.__BE.karte(lid) + `<p class="mut">Der Unterrichtsbereich nutzt die Lern-App. ${window.__SCH.lernapp() ? `Für ${esc(P.klassenName(k))} ist sie ausgeschaltet (Klasse → Einstellungen).` : "Du hast noch keine eingetragen (Einstellungen → Schule und Lern-App)."}</p>`;
  const kopf = x?.code ? zugang(lid, x) : `<section class="karte" style="margin-bottom:18px;border-top:6px solid var(--acc)">
    <div class="reihe zwischen"><h2>Unterricht mit QR-Code</h2>${HL()}</div>
    <p>Die Klasse scannt den QR-Code und ist in dieser Lektion. Du gibst hier Schritt für Schritt frei, was sie sieht. Am Anfang ist alles gesperrt.</p>
    <button class="pri" data-a="un-start" ${ui.busy.un ? "disabled" : ""}>${ui.busy.un ? '<span class="lade"></span> Wird vorbereitet …' : "QR-Code und Link erstellen"}</button></section>`;
  return kopf + `<div class="pult"><div class="pult-l">${window.__BE.karte(lid)}</div><div class="pult-r">${freigaben(lid, x)}${window.__LV.karte(lid)}${P.klapp("un-eigen", "Aufträge, Infos und Hausaufgaben", "kurze Texte für die Klasse", eigeneKarte(lid))}</div></div>`;
}
function zugang(lid, x) {
  return `<section class="karte un-zugang" aria-label="QR-Code und Link">
    <button class="un-qr" data-a="un-gross" aria-label="QR-Code gross zeigen">${qrSvg(lid)}</button>
    <span class="chip ${x.aktiv ? "gehalten" : ""}">${x.aktiv ? "Lektion offen" : "Lektion geschlossen"}</span>
    <button class="klein" data-a="un-gross">QR gross zeigen</button><button class="klein" data-a="un-kopie">Link kopieren</button>
    <button class="klein ghost" data-a="un-offen" ${ui.busy.un ? "disabled" : ""}>${x.aktiv ? "Lektion schliessen" : "Lektion wieder öffnen"}</button><button class="klein ghost" data-a="un-mehr" data-v="qr" aria-expanded="${P.istAuf("um-qr")}">Mehr</button>${HL()}
    ${P.istAuf("um-qr") ? `<span class="reihe un-qrmehr"><button class="klein" data-a="un-bild">QR als Bild</button><a class="btn klein" href="${esc(link(lid))}" target="_blank" rel="noopener">Ansicht der Klasse</a><input id="un-link" readonly aria-label="Link zum Verschicken" value="${esc(link(lid))}"></span>` : ""}
  </section>`;
}
function freigaben(lid, x) {
  const g = gruppen(lid), an = !!x?.code && x.aktiv, laeuft = !!ui.busy.un;
  const naechste = g.find(z => z.teile.some(neuFreigebbar) && z.phase !== HA && z.phase !== ZUSATZ);
  const l = S.lektionen[lid], ph = l.phasen || [];
  const mehr = (e) => P.istAuf("um-" + e.ref);
  const zeile = (e) => `<div class="un-zeile ${e.frei ? "an" : ""}">
    <div style="flex:1 1 200px;min-width:0"><strong>${esc(e.titel)}</strong> <span class="chip">${esc(EIGENE[e.art] && !e.datei ? EIGENE[e.art] : e.art === "blatt" ? "Digitales Arbeitsblatt" : e.art === "lernapp" ? "Lern-App" : e.datei ? "Datei in OneDrive" : e.art === "datei" ? "Eigene Datei" : P.MATERIALARTEN[e.art] || "Material")}</span>
      ${((h) => h ? `<br><span class="klein-t pr-kurz" style="color:var(--schlecht)">${esc(h)}</span>` : "")(window.__PR.kurz(e.ref, bidE(e), e.text))}${e.text ? `<br><span class="klein-t mut un-kurz">${esc(e.text)}</span>` : ""}${e.fehlt ? `<br><span class="klein-t" style="color:var(--schlecht)">${esc(e.fehlt)}</span>` : ""}${e.offenApp ? `<br><span class="klein-t">In der Lern-App schon sichtbar.</span>` : ""}
      ${e.dig && mehr(e) ? `<br><span class="klein-t mut">Ausfüllbar: ${esc(window.__BLATT.zusammenfassung(e.dig.aufgaben))}</span>` : ""}${e.dig && e.frei && !S.blaetter[e.dig.bid]?.aktiv ? `<br><span class="klein-t">Die Klasse kann es bisher nur lesen. «Änderung freigeben» macht es ausfüllbar.</span>` : ""}${mehr(e) && S.blaetter[bidE(e)]?.folge ? `<br><span class="klein-t mut">${esc(window.__FO.info(S.blaetter[bidE(e)]))}</span>` : ""}
      ${bidE(e) && ui.unAbg?.[e.ref] != null ? `<br><span class="klein-t">${ui.unAbg[e.ref]} ${ui.unAbg[e.ref] === 1 ? "Abgabe" : "Abgaben"}</span>` : ""}</div>
    <div class="reihe">${mehr(e) ? `<select data-un-phase="${esc(e.ref)}" aria-label="Phase für ${esc(e.titel)}" style="width:auto;max-width:170px">${[["", "Allgemein"], ...ph.map((p, i) => [i, `${i + 1}. ${p.phase || "Phase"}`]), [ZUSATZ, "Für Schnelle"], [HA, "Hausaufgaben"]].map(([v, n]) => `<option value="${esc(v)}" ${v === e.phase ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>` : ""}
      ${!mehr(e) ? "" : e.datei ? `<a class="btn klein" href="${esc(e.url)}" target="_blank" rel="noopener">Öffnen</a>` : `<button class="klein" data-a="un-vor" data-v="${esc(e.ref)}" aria-label="Vorschau: ${esc(e.titel)}">Vorschau</button>`}
      ${!mehr(e) || e.datei || e.art === "datei" ? "" : `<button class="klein" data-a="un-bearb" data-v="${esc(e.ref)}" aria-label="Bearbeiten: ${esc(e.titel)}">Bearbeiten</button>`}
      ${!mehr(e) ? "" : S.blaetter[bidE(e)]?.supabaseId ? `<button class="klein" data-a="bl-ausw" data-id="${esc(bidE(e))}">Auswertung</button>` : e.dig ? `<button class="klein ghost" data-a="bl-m-auf" data-id="${esc(e.ref.slice(2))}">Aufgaben prüfen</button>` : ""}
      ${e.geaendert ? `<button class="klein" data-a="un-neu" data-v="${esc(e.ref)}" ${laeuft ? "disabled" : ""}>Änderung freigeben</button>` : ""}
      ${e.offenApp ? `<button class="klein" data-a="un-appweg" data-v="${esc(e.ref)}" ${laeuft ? "disabled" : ""}>Aus der Lern-App nehmen</button>` : ""}<button class="klein ghost" data-a="un-mehr" data-v="${esc(e.ref)}" aria-expanded="${mehr(e)}" aria-label="Mehr zu ${esc(e.titel)}">Mehr</button>
      <button class="un-schalter" role="switch" aria-checked="${e.frei}" aria-label="${esc(e.titel)} freigeben" data-a="un-schalten" data-v="${esc(e.ref)}" ${!an || (e.fehlt && !e.frei) || laeuft ? "disabled" : ""}><i></i>${ui.busy["un" + e.ref] ? "…" : e.frei ? "Freigegeben" : "Gesperrt"}</button></div>
    ${ui.bearbeiten && e.ref === "m:" + ui.bearbeiten && S.material[ui.bearbeiten] ? `<div class="un-editor">${e.frei ? `<p class="klein-t" style="margin:0">Die Klasse sieht deine Änderung erst nach «Speichern» und «Änderung freigeben».</p>` : ""}${P.editor({ id: ui.bearbeiten, ...S.material[ui.bearbeiten] })}</div>` : ""}</div>`;
  return `<section class="karte" id="un-frei">
    <div class="reihe zwischen"><h2>Freigeben</h2><div class="reihe">${g.some(z => z.teile.some(e => S.blaetter[bidE(e)]?.supabaseId)) ? `<button class="klein" data-a="un-abgaben">Abgaben zählen</button>` : ""}</div></div>
    ${!g.length ? `<p class="mut">Noch nichts da. Unterlagen erstellst du im Tab «2 Material», Aufträge weiter unten.</p>` : ""}
    ${x?.code && !x.aktiv ? `<p class="hinweis">Die Lektion ist geschlossen: Die Klasse sieht nichts. Zum Freigeben zuerst wieder öffnen.</p>` : ""}
    ${an && naechste ? `<button class="pri un-weiter" data-a="un-phase" data-neu="1" data-v="${esc(naechste.phase)}" ${laeuft ? "disabled" : ""}>${laeuft ? '<span class="lade"></span> ' : ""}Nächste Phase freigeben: ${esc(naechste.name || "Allgemein")}</button>` : ""}
    ${g.map((z, i) => { const f = z.teile.filter(e => e.frei).length, ae = z.teile.filter(e => e.geaendert).length, min = typeof z.phase === "number" && ph[z.phase]?.minuten;
      const inhalt = `${an && z.teile.filter(freigebbar).length ? `<button class="klein" data-a="un-phase" data-v="${esc(z.phase)}" ${laeuft ? "disabled" : ""}>Alles in «${esc(z.name || "Allgemein")}» freigeben</button>` : ""}${z.teile.map(zeile).join("")}`;
      return P.klapp("up-" + lid + "-" + z.phase, (z.name || "Allgemein") + (min ? ` ${min}′` : ""), `${f} von ${z.teile.length} frei${ae ? ` · ${ae} geändert` : ""}`, inhalt, g.length < 3 || (naechste ? z === naechste : i === 0)); }).join("")}
    ${an && g.some(z => z.teile.some(e => e.frei)) ? `<div class="reihe" style="margin-top:12px"><button class="klein ghost" data-a="un-sperren" ${laeuft ? "disabled" : ""}>Alles sperren</button></div>` : ""}
    <p class="mut klein-t">Änderungen erscheinen nach etwa 5 Sekunden. Bevor du ein Arbeitsblatt sperrst, lass die Klasse abgeben: Nicht Abgegebenes kommt nicht in die Auswertung.</p></section>`;
}
function eigeneKarte(lid) {
  return `<section class="karte flach"><h2>Aufträge, Infos und Hausaufgaben</h2>
    <p class="klein-t">Kurze Texte, die direkt auf der Seite der Klasse stehen.</p>${window.__PR.kasten("unterricht", lid, null)}
    <div class="reihe"><button data-a="un-ki" ${ui.busy["unki" + lid] ? "disabled" : ""}>${ui.busy["unki" + lid] ? '<span class="lade"></span> Claude schreibt …' : "Aufträge aus dem Ablauf erstellen (Claude)"}</button>
    ${Object.entries(EIGENE).map(([v, n]) => `<button class="klein" data-a="un-teil" data-v="${v}">+ ${esc(n)}</button>`).join("")}</div></section>`;
}

// ---------- Supabase ----------
const merke = (lid, f) => { const x = structuredClone(von(lid) || {}); f(x); return speichern("unterricht", lid, x); };
const kopfStand = (lid) => { const l = S.lektionen[lid], k = S.klassen[l.klasseId] || {}; return JSON.stringify([titelVon(lid), l.datum || "", k.lernCode || ""]); };
const titelVon = (lid) => { const l = S.lektionen[lid]; return String(l.titel || P.themaVon(l)?.titel || "Lektion").slice(0, 160); };
const datumSql = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "") ? `${q(d)}::date` : "null";
async function klassencode(lid) {
  const kid = S.lektionen[lid].klasseId;
  if (!S.klassen[kid]?.lernCode) await window.__AUSW.codeErstellen(kid);
  return S.klassen[kid].lernCode;
}
// Zeile der Lektion anlegen oder Titel, Datum und Klassencode nachführen
async function kopfSichern(lid) {
  const kc = await klassencode(lid), l = S.lektionen[lid], x = von(lid), stand = kopfStand(lid);
  if (x?.code && UUID_RE.test(x.sid || "")) {
    if (x.kopf === stand) return x.sid;
    const z = await sql(`update public.lernapp_unterricht set klasse = ${q(kc)}, titel = ${q(titelVon(lid))}, datum = ${datumSql(l.datum)} where id = ${q(x.sid)} returning id`);
    if (!z.length) throw new Error("Die Lektion ist in Supabase nicht mehr vorhanden. Bitte melden.");
    await merke(lid, y => { y.kopf = stand; }); return x.sid;
  }
  // 32 Zeichen: gleichmässig verteilt, ohne leicht verwechselbare
  const code = "u-" + [...crypto.getRandomValues(new Uint8Array(12))].map(b => "abcdefghijkmnpqrstuvwxyz23456789"[b & 31]).join("");
  const z = await sql(`insert into public.lernapp_unterricht (code, klasse, titel, datum) values (${q(code)}, ${q(kc)}, ${q(titelVon(lid))}, ${datumSql(l.datum)}) returning id`);
  const sid = z[0]?.id; if (!UUID_RE.test(String(sid))) throw new Error("Supabase hat keine Kennung zurückgegeben.");
  await merke(lid, y => { Object.assign(y, { klasseId: l.klasseId, code, sid, aktiv: true, kopf: stand, erstellt: Date.now() }); });
  return sid;
}
async function inhaltVon(e) {
  if (e.ref.startsWith("m:") && !e.datei) {
    const mid = e.ref.slice(2), sid = e.dig && S.blaetter[e.dig.bid]?.supabaseId;
    if (e.dig && !UUID_RE.test(String(sid))) throw new Error("Das Arbeitsblatt hat keine Kennung.");
    return { ...await window.__D.fuerNetz({ id: mid, ...S.material[mid] }, e.dig?.aufgaben), ...(sid ? { blatt: sid } : {}) };
  }
  if (e.art === "blatt") { const id = S.blaetter[e.ref.slice(2)]?.supabaseId; if (!UUID_RE.test(String(id))) throw new Error("Das Arbeitsblatt hat keine Kennung."); return { blatt: id }; }
  if (e.art === "lernapp") return {};
  return { ...(e.text ? { text: e.text } : {}), ...(urlOk(e.url) ? { url: e.url.trim() } : {}) };
}
async function setzen(lid, ref, frei) {
  const finde = () => eintraege(lid).find(x => x.ref === ref);
  let e = finde(); if (!e) return;
  const sid = await kopfSichern(lid), l = S.lektionen[lid], bid = ref.slice(2);
  if (frei) {
    if (e.fehlt) throw new Error(`«${e.titel}»: ${e.fehlt}.`);
    if (e.dig) { const b = await window.__BLATT.ausMaterial(bid); if (!(S.blaetter[b].aktiv && !window.__BLATT.geaendert(S.blaetter[b]))) await window.__BLATT.freigeben(b); }
    if (e.art === "blatt" && !(S.blaetter[bid].aktiv && !window.__BLATT.geaendert(S.blaetter[bid]))) await window.__BLATT.freigeben(bid);
    if (e.art === "lernapp" && !(S.lerninhalte[bid].aktiv && !window.__LI.geaendert(S.lerninhalte[bid]))) await window.__LI.freigeben(lid);
    e = finde();
    const ganz = await inhaltVon(e); e = finde(); // Der automatische Stil des Themas wird beim Erstellen festgelegt
    let inhalt = JSON.stringify(ganz);
    // Viele Bilder: einzeln übertragen, freigegeben wird erst, wenn alle da sind
    const teile = inhalt.length > 600000 && ganz.bilder ? Object.entries(ganz.bilder) : [];
    if (teile.length) {
      inhalt = JSON.stringify({ ...ganz, bilder: {} });
      const y = await sql(`insert into public.lernapp_unterricht_teile as t (unterricht, ref, art, titel, inhalt, frei) values (${q(sid)}, ${q(ref)}, ${q(e.art)}, ${q(e.titel)}, ${q(inhalt)}::jsonb, false) on conflict (unterricht, ref) do update set inhalt = excluded.inhalt, frei = false, version = t.version + 1 returning id`);
      if (!UUID_RE.test(String(y[0]?.id))) throw new Error("Supabase hat die Übertragung nicht bestätigt.");
      for (const [n, [k, v]] of teile.entries()) { toast(`Bild ${n + 1} von ${teile.length} wird übertragen …`, 20000); await sql(`update public.lernapp_unterricht_teile set inhalt = jsonb_set(inhalt, array['bilder', ${q(k)}], to_jsonb(${q(v)}::text)) where id = ${q(y[0].id)} returning id`); }
      await sql(`update public.lernapp_unterricht_teile set phase = ${q(phasenName(l, e.phase))}, reihe = ${e.rang | 0}, titel = ${q(e.titel)}, art = ${q(e.art)}, frei = true, geaendert = now() where id = ${q(y[0].id)} returning id`);
      const st = e.stand; toast("Freigegeben."); return void await merke(lid, x => { (x.frei ||= {})[ref] = { an: true, stand: st, zeit: Date.now() }; });
    }
    const z = await sql(`insert into public.lernapp_unterricht_teile as t (unterricht, ref, art, titel, phase, reihe, inhalt, frei) values (${q(sid)}, ${q(ref)}, ${q(e.art)}, ${q(e.titel)}, ${q(phasenName(l, e.phase))}, ${e.rang | 0}, ${q(inhalt)}::jsonb, true)
      on conflict (unterricht, ref) do update set version = t.version + (case when t.inhalt is distinct from excluded.inhalt or t.titel <> excluded.titel then 1 else 0 end), art = excluded.art, titel = excluded.titel, phase = excluded.phase, reihe = excluded.reihe, inhalt = excluded.inhalt, frei = true, geaendert = now() returning id`);
    if (!z.length) throw new Error("Supabase hat die Freigabe nicht bestätigt.");
    const stand = e.stand; await merke(lid, x => { (x.frei ||= {})[ref] = { an: true, stand, zeit: Date.now() }; });
  } else {
    await sql(`update public.lernapp_unterricht_teile set frei = false, geaendert = now() where unterricht = ${q(sid)} and ref = ${q(ref)} returning id`);
    await merke(lid, x => { (x.frei ||= {})[ref] = { ...(x.frei[ref] || {}), an: false }; });
    const db = ref.startsWith("m:") && window.__BLATT.bidVon(bid); if (db && S.blaetter[db]?.aktiv) await window.__BLATT.zurueck(db);
    if (e.art === "blatt" && S.blaetter[bid]?.aktiv) await window.__BLATT.zurueck(bid);
    if (e.art === "lernapp" && S.lerninhalte[bid]?.aktiv) await window.__LI.zurueck(lid);
  }
}
// Immer nur ein Vorgang gleichzeitig, damit sich Freigaben nicht überholen
async function vorgang(refs, fn) {
  if (ui.busy.un) return;
  ui.busy.un = true; for (const r of refs) ui.busy["un" + r] = true; render();
  try { await fn(); return true; } catch (e) { console.warn(e); toast(e?.message || "Das hat nicht geklappt.", 6000); return false; }
  finally { ui.busy.un = false; for (const r of refs) delete ui.busy["un" + r]; render(); }
}

// ---------- Aktionen ----------
aktionen["un-start"] = async () => { const lid = lidAkt(); if (await vorgang([], () => kopfSichern(lid))) toast("QR-Code erstellt. Alles ist noch gesperrt."); };
aktionen["un-kopie"] = () => kopieren(link(lidAkt()));
aktionen["un-gross"] = () => {
  const lid = lidAkt(); dialog(`<div style="text-align:center"><h2>${esc(titelVon(lid))}</h2><div class="un-qrgross">${qrSvg(lid)}</div><p style="overflow-wrap:anywhere">${esc(link(lid))}</p></div>`, null);
};
aktionen["un-bild"] = async () => {
  const lid = lidAkt(), l = S.lektionen[lid]; if (!P.downloads) return toast("Herunterladen ist in dieser Ansicht nicht möglich.");
  const b = Uint8Array.from(atob(qrPng(lid).split(",")[1]), c => c.charCodeAt(0));
  try { await P.downloads.save({ filename: `${l.datum || ""} QR ${titelVon(lid).replace(/[\\/:*?"<>|]+/g, "-")}.png`.trim(), data: new Blob([b], { type: "image/png" }) }); } catch (e) { if (e?.code !== "declined") toast(P.fehlerText(e)); }
};
aktionen["un-offen"] = () => {
  const lid = lidAkt(), x = von(lid); if (!x?.code) return;
  return vorgang([], async () => {
    const sid = await kopfSichern(lid), an = !x.aktiv;
    await sql(`update public.lernapp_unterricht set aktiv = ${an} where id = ${q(sid)} returning id`);
    if (!an && x.mit) await sql(`update public.lernapp_unterricht set mit_zeit = null, mit_ref = null where id = ${q(sid)} returning id`);
    await merke(lid, y => { y.aktiv = an; delete y.mit; }); toast(an ? "Lektion wieder offen." : "Lektion geschlossen. Die Klasse sieht nichts mehr.");
  });
};
aktionen["un-schalten"] = (el) => {
  const lid = lidAkt(), ref = el.dataset.v, e = eintraege(lid).find(x => x.ref === ref); if (!e) return;
  const los = () => vorgang([ref], () => setzen(lid, ref, !e.frei));
  if (e.nurEinzeln && !e.frei) return dialog(`<h2>Lösung freigeben?</h2><p>Die Klasse sieht danach «${esc(e.titel)}» mit allen Lösungen.</p>`, () => { los(); }, "Freigeben");
  return los();
};
aktionen["un-neu"] = (el) => { const lid = lidAkt(), ref = el.dataset.v; return vorgang([ref], () => setzen(lid, ref, true)); };
aktionen["un-phase"] = (el) => {
  const lid = lidAkt(), es = eintraege(lid).filter(e => String(e.phase) === el.dataset.v && (el.dataset.neu ? neuFreigebbar : freigebbar)(e));
  return vorgang(es.map(e => e.ref), async () => { for (const e of es) await setzen(lid, e.ref, true); });
};
aktionen["un-sperren"] = () => {
  const lid = lidAkt();
  dialog(`<h2>Alles sperren?</h2><p>Die Klasse sieht danach nichts mehr aus dieser Lektion. Angefangene, nicht abgegebene Arbeitsblätter bleiben auf den Geräten gespeichert.</p>`, () => {
    const es = eintraege(lid).filter(e => e.frei);
    vorgang(es.map(e => e.ref), async () => { for (const e of es) await setzen(lid, e.ref, false); });
  }, "Alles sperren");
};
// Zahl aller Abgaben dieser Lektion, für den Beamer
async function abgaben(lid) {
  const ids = eintraege(lid).map(e => S.blaetter[bidE(e)]?.supabaseId).filter(id => UUID_RE.test(String(id))); if (!ids.length) throw new Error("Es ist noch kein ausfüllbares Arbeitsblatt freigegeben.");
  return Number((await sql(`select count(*)::int as n from public.lernapp_abgaben where blatt in (${ids.map(q).join(", ")})`))[0]?.n || 0);
}
aktionen["un-abgaben"] = async () => {
  const bs = eintraege(lidAkt()).filter(bidE).map(e => [e.ref, S.blaetter[bidE(e)]?.supabaseId]).filter(([, id]) => UUID_RE.test(String(id))); if (!bs.length) return;
  try {
    const z = await sql(`select blatt, count(*)::int as n from public.lernapp_abgaben where blatt in (${bs.map(([, id]) => q(id)).join(", ")}) group by blatt`);
    ui.unAbg = { ...(ui.unAbg || {}), ...Object.fromEntries(bs.map(([r, id]) => [r, Number(z.find(y => y.blatt === id)?.n || 0)])) }; render();
  } catch (e) { toast(e.message, 6000); }
};
document.addEventListener("change", async (ev) => {
  const ref = ev.target.dataset?.unPhase, lid = lidAkt(); if (ref == null || !lid) return;
  const v = ev.target.value, p = /^\d+$/.test(v) ? +v : v;
  await merke(lid, x => { (x.phase ||= {})[ref] = p; });
  const e = eintraege(lid).find(y => y.ref === ref), x = von(lid);
  ev.target.blur(); render();
  if (e?.frei && UUID_RE.test(x.sid || "")) vorgang([ref], () => sql(`update public.lernapp_unterricht_teile set phase = ${q(phasenName(S.lektionen[lid], e.phase))}, reihe = ${e.rang | 0} where unterricht = ${q(x.sid)} and ref = ${q(ref)} returning id`));
});

// Vorschau: Unterlagen genau in der Fassung der Klasse (ohne Lösungen), nur auf diesem Bildschirm
const teilVon = (el) => eintraege(lidAkt()).find(e => e.ref === el.dataset.v);
const aufgabeZeile = (a) => `<li><p><strong>${esc(a.frage || (a.teile || []).join(" ____ "))}</strong></p>${(a.optionen || []).length ? `<ul>${a.optionen.map(o => `<li>${esc(o?.text ?? o)}</li>`).join("")}</ul>` : ""}${(a.paare || []).length ? `<ul>${a.paare.map(p => `<li>${esc(p.links ?? p[0])} – ${esc(p.rechts ?? p[1])}</li>`).join("")}</ul>` : ""}</li>`;
aktionen["un-vor"] = async (el) => {
  const e = teilVon(el); if (!e) return; const id = e.ref.slice(2), kopf = `<h2>${esc(e.titel)}</h2>`, auf = (h) => dialog(`<div class="un-vorschau">${kopf}${h}</div>`, null);
  if (e.eigen) return auf(`${e.text ? `<p style="white-space:pre-line">${esc(e.text)}</p>` : ""}${urlOk(e.url) ? `<p><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.url)}</a></p>` : ""}`);
  if (e.art === "blatt") return auf(`<p class="klein-t mut">Bei Zuordnungen stehen die richtigen Paare nebeneinander, die Klasse sieht sie gemischt.</p><ol>${(S.blaetter[id].aufgaben || []).map(aufgabeZeile).join("")}</ol>`);
  if (e.art === "lernapp") { const n = S.lerninhalte[id].inhalt || {}; return auf(`<p class="klein-t mut">Mit den richtigen Zuordnungen, die Klasse sieht sie gemischt.</p>${(n.kapitel?.karten || []).map(c => `<h3>${esc(c.titel)}</h3><p>${esc(c.text)}</p>${c.merksatz ? `<p><strong>Merke:</strong> ${esc(c.merksatz)}</p>` : ""}`).join("")}${(n.uebungen || []).length ? `<h3>Übungen</h3><ol>${n.uebungen.map(aufgabeZeile).join("")}</ol>` : ""}${(n.sortieren || []).map(s => `<h3>${esc(s.titel)}</h3><ul>${(s.kategorien || []).map(k => `<li><strong>${esc(k.name)}:</strong> ${esc((k.begriffe || []).join(", "))}</li>`).join("")}</ul>`).join("")}`); }
  const m = S.material[id]; if (!m) return;
  if (m.datei) { const M = window.__MED; return auf(`<div class="med-seiten">${m.datei.typ === "video" ? (M.ID_RE.test(m.datei.video) ? `<video class="med-gross" src="${M.url(m.datei.video)}" controls playsinline></video>` : "") : (m.datei.seiten || []).map((s, i) => M.ID_RE.test(s.id) ? `<img src="${M.url(s.id)}" loading="lazy" width="${+s.w || 100}" height="${+s.h || 100}" alt="Seite ${i + 1}">` : "").join("")}</div>`); }
  auf(`<p class="klein-t mut">${e.art === "loesung" ? "Lösungsblatt." : "So sieht es die Klasse, ohne Lösungen. Eingaben hier zählen nicht."}</p><div class="un-blattvor" role="status"><span class="lade"></span> Wird geladen …</div>`);
  const platz = document.querySelector("#dlg .un-blattvor"), kopie = structuredClone(m); for (const f of kopie.inhalt?.folien || []) delete f.notiz;
  try {
    const html = await (await window.__K.exporte.html({ id, ...kopie, ohneQr: true, ...(e.dig ? { digital: e.dig.aufgaben } : {}) })).text(); if (!platz.isConnected) return;
    const f = document.createElement("iframe"); f.title = "Vorschau: " + e.titel; f.setAttribute("sandbox", "allow-scripts"); f.srcdoc = html; platz.replaceChildren(f);
  } catch (x) { platz.textContent = P.fehlerText(x); }
};
aktionen["un-bearb"] = (el) => {
  const e = teilVon(el); if (!e) return; const id = e.ref.slice(2);
  if (e.eigen) { el.dataset.id = e.eigen; return aktionen["un-teil"](el); }
  if (e.art === "blatt") { ui.blTab = "aufgaben"; location.hash = "b-" + id; return; }
  if (e.art === "lernapp") { P.oeffne("li-" + lidAkt()); ui.lektionTab = "material"; render(); return; }
  if (ui.bearbeiten === id) return;
  if (ui.bearbeiten && ui.entwurf && JSON.stringify(ui.entwurf) !== JSON.stringify(S.material[ui.bearbeiten]?.inhalt || {})) return toast("Zuerst die offene Unterlage speichern oder abbrechen.");
  aktionen["mat-edit"]({ dataset: { id } }); document.querySelector(".un-editor")?.scrollIntoView({ block: "nearest" });
};

// Eigene Texte
aktionen["un-teil"] = (el) => {
  const lid = lidAkt(), alt = (von(lid)?.teile || []).find(t => t.id === el.dataset.id), art = alt?.art || el.dataset.v, l = S.lektionen[lid];
  const text = alt ? alt.text : art === "hausaufgabe" ? l.hausaufgabe || "" : "";
  dialog(`<h2>${alt ? "Bearbeiten" : esc(EIGENE[art])}</h2>
    <div class="feld"><label for="ut-titel">Titel</label><input id="ut-titel" maxlength="160" value="${esc(alt?.titel || (art === "hausaufgabe" ? "Hausaufgabe" : ""))}"></div>
    <div class="feld"><label for="ut-text">Text für die Klasse</label><textarea id="ut-text" rows="5" maxlength="4000">${esc(text)}</textarea></div>
    <div class="feld"><label for="ut-url">Link (optional, mit https://)</label><input id="ut-url" type="url" value="${esc(alt?.url || "")}"></div>
    ${alt ? `<label class="reihe" style="color:inherit"><input type="checkbox" id="ut-weg" style="width:auto"> Löschen</label>` : ""}`, async (d) => {
    const w = (id) => d.querySelector(id).value.trim();
    if (alt && d.querySelector("#ut-weg").checked) { await teilWeg(lid, "e:" + alt.id); await merke(lid, x => { x.teile = x.teile.filter(t => t.id !== alt.id); }); return; }
    const url = w("#ut-url"); if (url && !urlOk(url)) { toast("Der Link muss mit https:// beginnen."); return false; }
    if (art === "link" && !url) { toast("Bitte einen Link eintragen."); return false; }
    if (!w("#ut-titel") && !w("#ut-text")) { toast("Titel oder Text fehlt."); return false; }
    const neu = { id: alt?.id || neueId(), art, titel: w("#ut-titel") || EIGENE[art], text: w("#ut-text"), url };
    await merke(lid, x => { x.klasseId = l.klasseId; x.teile = alt ? x.teile.map(t => t.id === alt.id ? { ...t, ...neu, ki: false } : t) : [...(x.teile || []), neu]; });
  });
};
aktionen["un-ki"] = () => {
  const lid = lidAkt(); return window.__K.beschaeftigt("unki" + lid, async () => {
    const K = window.__K, l = S.lektionen[lid], k = S.klassen[l.klasseId], ph = l.phasen || [];
    if (!ph.length) return toast("Zuerst im Tab «1 Planung» den Ablauf erstellen.");
    const { r, pruefen } = await window.__PR.frage(`Schreibe Arbeitsaufträge für die Seite, die die Lernenden während der Lektion am Gerät sehen. ${window.__PR.REGELN_KLASSE}
${K.klasseText(k)}
Lektion: ${titelVon(lid)}. Ziel: ${l.ziel || "(keins)"}
Ablauf (Nummer = phase):
${K.phasenText(l)}
Hausaufgabe laut Planung: ${l.hausaufgabe || "(keine)"}
Differenzierung: ${l.differenzierung || "(keine)"}
Regeln:
- Pro Phase höchstens ein Auftrag, nur wenn die Lernenden selbst etwas tun. Keine Hinweise für die Lehrperson, keine Lösungen.
- text: 1 bis 5 kurze Schritte, je eine Zeile, mit Sozialform und Zeit, wo sinnvoll.
- art "auftrag" mit phase; "zusatz" für Schnelle (höchstens 1); "hausaufgabe" nur, wenn oben wirklich eine Hausaufgabe steht (Sicherheit und Organisation sind keine).
Antworte nur mit JSON: {"teile":[{"art":"auftrag","phase":1,"titel":"...","text":"..."}]}`);
    const neu = (r.teile || []).filter(t => t && t.text && ["auftrag", "zusatz", "hausaufgabe", "info"].includes(t.art)).slice(0, 12).map(t => {
      const n = Number(t.phase) - 1; return { id: neueId(), art: t.art, titel: String(t.titel || EIGENE[t.art]).slice(0, 160), text: String(t.text).slice(0, 4000), url: "", ki: true, ...(t.art === "auftrag" || t.art === "info" ? { phase: Number.isInteger(n) && n >= 0 && n < ph.length ? n : 0 } : {}) }; });
    if (!neu.length) throw new Error("Claude hat keine Aufträge geliefert.");
    // Frühere Vorschläge ersetzen, ausser freigegebene und von Hand bearbeitete
    await merke(lid, x => { x.klasseId = l.klasseId; x.teile = [...(x.teile || []).filter(t => !t.ki || x.frei?.["e:" + t.id]?.an), ...neu]; x.pruefen = pruefen; });
    toast(`${neu.length} ${neu.length === 1 ? "Auftrag" : "Aufträge"} erstellt. Bitte lesen, bevor du freigibst.`);
  });
};

// ---------- Mitschauen: Geräte zeigen, was auf dem Beamer steht ----------
// Nur auf Knopfdruck. Der Server gibt nur Freigegebenes weiter; sonst steht auf den Geräten «Schau nach vorne»
const MIT_ZEIT = 3 * 36e5; // danach beendet sich das Mitschauen, auch in Supabase (lernapp_mit)
const mitAn = (lid) => { const x = von(lid); return !!(x?.aktiv && x.mit && Date.now() - x.mit < MIT_ZEIT); };
function mitStand(lid, ref) { const x = von(lid); return { da: !!(x?.code && x.aktiv && UUID_RE.test(x.sid || "")), an: mitAn(lid), e: ref ? eintraege(lid).find(e => e.ref === ref) : null }; }
let mitPlan = null, mitLaeuft = false;
// Bei schnellem Blättern zählt nur der letzte Stand
async function mitSenden(lid, ref, folie) {
  mitPlan = { lid, ref, folie }; if (mitLaeuft) return; mitLaeuft = true;
  try { while (mitPlan) { const p = mitPlan; mitPlan = null; if (!mitAn(p.lid)) continue; await sql(`update public.lernapp_unterricht set mit_ref = ${p.ref ? q(p.ref) : "null"}, mit_folie = ${p.folie | 0}, mit_zeit = now() where id = ${q(von(p.lid).sid)} returning id`); if (Date.now() - von(p.lid).mit > 6e5) await merke(p.lid, x => { x.mit = Date.now(); }); } }
  catch (e) { console.warn(e); toast("Mitschauen: Die Geräte zeigen vielleicht noch das Vorherige. " + (e?.message || ""), 6000); } finally { mitLaeuft = false; }
}
async function mitSchalten(lid, ref, folie) {
  const x = von(lid), an = !mitAn(lid); mitPlan = null;
  await sql(`update public.lernapp_unterricht set mit_ref = ${an && ref ? q(ref) : "null"}, mit_folie = ${an ? folie | 0 : 0}, mit_zeit = ${an ? "now()" : "null"} where id = ${q(x.sid)} returning id`);
  await merke(lid, y => { if (an) y.mit = Date.now(); else delete y.mit; });
}
function mitFreigeben(lid, ref) {
  const e = eintraege(lid).find(x => x.ref === ref); if (!e) return; const los = () => vorgang([ref], () => setzen(lid, ref, true));
  return e.nurEinzeln ? dialog(`<h2>Lösung freigeben?</h2><p>Die Klasse sieht danach «${esc(e.titel)}» mit allen Lösungen.</p>`, () => { los(); }, "Freigeben") : los();
}

// ---------- Aufräumen beim Löschen ----------
async function teilWeg(lid, ref) {
  const x = von(lid); if (!x || !UUID_RE.test(x.sid || "") || !x.frei?.[ref]) return;
  await sql(`delete from public.lernapp_unterricht_teile where unterricht = ${q(x.sid)} and ref = ${q(ref)} returning id`);
  await merke(lid, y => { delete y.frei[ref]; });
}
// Wird vor dem lokalen Löschen aufgerufen (app.js). Fehler: Die Klasse sieht den Teil noch, darum melden.
async function vorLoeschen(koll, id, alt) {
  try {
    if (koll === "lektionen" && von(id)) {
      const sid = von(id).sid;
      if (UUID_RE.test(sid || "")) await sql(`delete from public.lernapp_unterricht where id = ${q(sid)} returning id`);
      await P.loeschen("unterricht", id);
    } else { const pre = { material: "m:", blaetter: "b:", lerninhalte: "l:" }[koll]; if (pre && alt?.lektionId) await teilWeg(alt.lektionId, pre + id);
      const b = koll === "material" && S.blaetter[window.__BLATT.bidVon(id)];
      if (b) { await window.__FO.wegVon(window.__BLATT.bidVon(id)); if (UUID_RE.test(b.supabaseId || "")) await sql(`delete from public.lernapp_blaetter where id = ${q(b.supabaseId)} returning id`); await P.loeschen("blaetter", window.__BLATT.bidVon(id)); } }
  } catch (e) { console.warn(e); toast("Gelöscht, aber für die Klasse vielleicht noch sichtbar (keine Verbindung zu Supabase).", 8000); }
}

window.__UN = { mitAn, mitStand, mitSenden, mitSchalten, mitFreigeben, ansicht, link, qrPng, qrSvg, vorLoeschen, eintraege, abgaben };
}
