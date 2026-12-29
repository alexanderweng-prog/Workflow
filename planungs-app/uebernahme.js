/* Teil 16: Eine ganze Klasse in eine neue Klasse übernehmen.
   1. Die alte Klasse wird zum Entwurf der Jahresplanung in der neuen (klassen.jpEntwurf mit vorlage), verteilt auf die neuen Abschnitte.
   2. Alex verschiebt, kürzt und verlängert die Blöcke in der gewohnten Zeitleiste (jahr.js).
   3. Beim Übernehmen legt jahr.js Lektionen und Prüfungen an, danach kopiert diese Datei die Inhalte (archiv.js, uebernehmen).
   klassen.jpKopie = laufende oder fertige Übernahme { id, von, name, paare: [[alte Lektion, neue Lektion]], ohne, nicht, n, fertig }. Bricht sie ab, geht es dort weiter. */
{
"use strict";
const P = window.__P, J = window.__JAHR, AR = window.__AR;
const { S, ui, aktionen, speichern, liste, render, esc, $, toast, dialog, klassenName, lektionenVon, heute, fmt, neueId, route, slug } = P;
const { einheiten } = window.__TH;
const wort = (n, e, m) => `${n} ${n === 1 ? e : m}`, norm = (s) => String(s || "").toLowerCase().trim();
const STANDARD = /^(Puffer|Prüfung|Prüfungsbesprechung|Sicherung vor|Wiedereinstieg nach)/;
const wertvoll = (l) => AR.hatInhalt(l) || !!l.titel || !!l.ziel && !STANDARD.test(l.ziel) || !!(S.unterricht[l.id]?.teile || []).length;
const WEITERE = "weitere-lektionen";

// ---------- Alte Klasse lesen ----------
// Ereignisse in der Reihenfolge des alten Jahres. Ausfälle und leere Puffer kommen nicht mit
function ereignisse(von) {
  const prs = liste("pruefungen", p => p.klasseId === von && p.datum), r = [];
  for (const l of lektionenVon(von)) {
    if (!l.datum || l.status === "ausfall" || l.archiv === false) continue;
    const pr = prs.find(p => p.datum === l.datum && !r.some(x => x.pr === p));
    if (pr || l.jpTyp === "pruefung") { r.push({ typ: "pruefung", datum: l.datum, l, pr }); continue; }
    if (l.jpTyp === "besprechung") { r.push({ typ: "besprechung", datum: l.datum, l }); continue; }
    const t = S.themen[l.themaId], puffer = l.jpTyp === "puffer" || window.__TH.istPuffer(l);
    if ((puffer || !t) && !wertvoll(l)) continue;
    r.push({ typ: "thema", datum: l.datum, l, tid: t ? l.themaId : "" });
  }
  for (const pr of prs) if (!r.some(x => x.pr === pr)) r.push({ typ: "pruefung", datum: pr.datum, pr });
  return r.sort((a, b) => a.datum.localeCompare(b.datum));
}
const vorlagen = () => liste("klassen").filter(k => ereignisse(k.id).some(x => x.l && wertvoll(x.l))).sort((a, b) => String(b.schuljahr || "").localeCompare(String(a.schuljahr || "")) || klassenName(a).localeCompare(klassenName(b)));

// ---------- Entwurf ----------
function entwurf(kid, von) {
  const k = S.klassen[kid], ab = [heute(), k.start || J.sj().start || ""].sort().at(-1), abs = J.abschnitte(kid, ab), ev = ereignisse(von);
  if (!abs.length) throw new Error("Die neue Klasse hat keine freien Termine. Zuerst Schuljahr, Ferien und Wochentage eintragen.");
  // Themen: gleiches Thema der neuen Klasse wiederverwenden
  const kaps = {}, themen = [], eigene = liste("themen", t => t.klasseId === kid);
  const kapVon = (tid) => {
    if (kaps[tid]) return kaps[tid]; const a = S.themen[tid] || { titel: "Weitere Lektionen", kapitelId: WEITERE }, kap0 = a.kapitelId || slug(a.titel);
    const da = eigene.find(t => t.kapitelId === kap0 || norm(t.titel) === norm(a.titel)), kap = da?.kapitelId || kap0;
    if (!themen.some(t => t.kapitelId === kap)) themen.push({ kapitelId: kap, titel: da?.titel || a.titel, lektionen: 0, lp21: a.lp21 || "", ...(da ? { tid: da.id, gehalten: lektionenVon(kid).filter(l => l.themaId === da.id && ["gehalten", "besprochen"].includes(l.status)).reduce((n, l) => n + einheiten(l.dauer), 0) } : {}), extra: Object.fromEntries(["stil", "design", "schrift", "komp", "buch"].filter(f => a[f]).map(f => [f, structuredClone(a[f])])) });
    return kaps[tid] = kap;
  };
  const kurz1 = Math.min(...abs.flatMap(a => a.slots.map(s => einheiten(s.dauer)))), bl = [];
  for (const x of ev) {
    if (x.typ === "thema") {
      const kap = kapVon(x.tid), n = einheiten(x.l.dauer), vor = bl.at(-1); themen.find(t => t.kapitelId === kap).lektionen += n;
      if (vor?.typ === "thema" && vor.kapitelId === kap) vor.lektionen += n; else bl.push({ typ: "thema", kapitelId: kap, lektionen: n });
    } else bl.push({ typ: x.typ, lektionen: Math.min(2, kurz1, einheiten(x.l?.dauer || x.pr?.dauer)), ...(x.l ? { vl: x.l.id } : {}), ...(x.typ === "pruefung" ? { titel: x.pr?.titel || x.l?.titel || "", themen: [...new Set((x.pr?.themen || []).filter(t => S.themen[t]).map(kapVon))] } : {}) });
  }
  return { ab, themen, abschnitte: verteilen(abs, bl), quelle: "vorlage", vorlage: { von, kaps }, notiz: "Die Klasse übernimmt die Jahresplanung einer früheren Klasse. Reihenfolge und Umfang der Themen möglichst beibehalten.", begruendung: "", erstellt: Date.now() };
}
// Gleichmässig über das Jahr: Jeder Abschnitt bekommt seinen Anteil, übrige Termine bleiben als Puffer am Ende des Abschnitts.
// Reicht der Platz nicht, steht der Rest überzählig im letzten Abschnitt.
function verteilen(abs, bl) {
  const U = abs.reduce((n, a) => n + a.einheiten, 0), T = bl.reduce((n, b) => n + b.lektionen, 0), rest = bl.map(b => ({ ...b })), out = []; let summe = 0, gelegt = 0;
  abs.forEach((a, s) => {
    const letzter = s === abs.length - 1, hier = []; summe += a.einheiten; let platz = 0;
    if (letzter) platz = Infinity; else if (T >= U) platz = a.einheiten; else { const soll = T * summe / U - gelegt; for (const sl of a.slots) { if (platz >= soll) break; platz += einheiten(sl.dauer); } }
    let n = 0;
    while (rest.length && n < platz) {
      const b = rest[0];
      if (b.typ !== "thema") { if (!letzter && n + b.lektionen > a.einheiten) break; hier.push(rest.shift()); n += b.lektionen; continue; }
      const m = Math.min(b.lektionen, platz - n); hier.push({ ...b, lektionen: m }); n += m; if (m === b.lektionen) rest.shift(); else b.lektionen -= m;
    }
    // Prüfung nicht als erste Lektion nach den Ferien, wenn sie noch Platz hat
    while (!letzter && rest[0]?.typ === "pruefung" && n + rest[0].lektionen <= a.einheiten) { n += rest[0].lektionen; hier.push(rest.shift()); }
    gelegt += n; out.push({ bloecke: hier });
  });
  return out;
}

// ---------- Welche alte Lektion kommt auf welchen Termin? ----------
function zuordnen(kid, e) {
  const { von, kaps } = e.vorlage, bel = J.belegen(kid, e), ev = ereignisse(von), paare = [], ohne = [];
  const bloecke = bel.abschnitte.flatMap(a => a.bloecke), plaetze = new Map();
  for (const b of bloecke) if (["thema", "sicherung", "wiedereinstieg"].includes(b.typ)) { if (!plaetze.has(b.kapitelId)) plaetze.set(b.kapitelId, []); plaetze.get(b.kapitelId).push(...b.einh); }
  const nachThema = new Map(); for (const x of ev) if (x.typ === "thema") { const kap = kaps[x.tid]; if (!nachThema.has(kap)) nachThema.set(kap, []); nachThema.get(kap).push(x.l); }
  for (const [kap, ls] of nachThema) {
    const E = plaetze.get(kap) || [], slots = [...new Set(E)], alt = ls.map(l => einheiten(l.dauer)), schnitt = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    // Lektion für Lektion, solange es genug ähnlich lange Termine gibt. Sonst nach Zeit: zwei kurze in eine Doppellektion, eine lange auf zwei Termine
    const eins = slots.length >= ls.length && schnitt(alt) <= schnitt(slots.map(s => einheiten(s.dauer))) * 1.25; let u = 0;
    ls.forEach((l, i) => { const sl = eins ? slots[i] : E[u]; u += alt[i]; if (sl) paare.push([l.id, sl.datum]); else ohne.push(l); });
  }
  for (const typ of ["pruefung", "besprechung"]) {
    const bs = bloecke.filter(b => b.typ === typ && b.slots.length), ls = ev.filter(x => x.typ === typ && x.l).map(x => x.l), mit = bs.some(b => b.vl);
    ls.forEach((l, i) => { const b = mit ? bs.find(b => b.vl === l.id) : bs[i]; if (b) paare.push([l.id, b.slots[0].datum]); else ohne.push(l); });
  }
  const f = (id) => wertvoll({ id, ...S.lektionen[id] }), datum = (id) => S.lektionen[id].datum;
  return { paare: paare.filter(p => f(p[0])).sort((a, b) => a[1].localeCompare(b[1]) || datum(a[0]).localeCompare(datum(b[0]))), ohne: ohne.filter(wertvoll) };
}
const titelVon = (l) => l?.titel || l?.ziel || S.themen[l?.themaId]?.titel || "Lektion";
const tag = (d) => `${fmt(d, false)}${String(d).slice(0, 4)}`;

// Karte über der Zeitleiste
function karte(kid, e) {
  const k = S.klassen[e.vorlage.von]; if (!k) return `<div class="hinweis">Die Vorlage gibt es nicht mehr. Beim Übernehmen entstehen nur leere Lektionen.</div>`;
  const z = zuordnen(kid, e), l = (id) => S.lektionen[id];
  return `<div class="hinweis" id="ue-karte"><strong>Vorlage: ${esc(klassenName(k))}${k.schuljahr ? " · " + esc(k.schuljahr) : ""}</strong>
    <p style="margin:6px 0">Verschiebe, kürze oder verlängere unten die Blöcke, bis die Termine passen. Beim Übernehmen kommen Ablauf und Unterlagen von ${wort(z.paare.length, "Lektion", "Lektionen")} mit.</p>
    ${z.ohne.length ? `<p style="margin:6px 0"><strong>Ohne Platz, werden nicht kopiert (${z.ohne.length}):</strong> ${z.ohne.slice(0, 8).map(x => esc(titelVon(x))).join(" · ")}${z.ohne.length > 8 ? " …" : ""}</p>` : ""}
    <details><summary>Was kommt auf welchen Termin?</summary><ol class="klein-t">${z.paare.map(([a, d]) => `<li>${esc(tag(d))}: ${esc(titelVon(l(a)))} <span class="mut">(bisher ${esc(tag(l(a).datum))})</span></li>`).join("")}</ol></details></div>`;
}
const dialogZeilen = (kid, e) => { if (!S.klassen[e.vorlage.von]) return ""; const z = zuordnen(kid, e); return `<li><strong>${wort(z.paare.length, "Lektion kommt", "Lektionen kommen")} mit Ablauf und Unterlagen</strong> aus ${esc(klassenName(S.klassen[e.vorlage.von]))}</li>${z.ohne.length ? `<li><strong>${wort(z.ohne.length, "Lektion hat", "Lektionen haben")} keinen Platz</strong> und ${z.ohne.length === 1 ? "bleibt" : "bleiben"} im Archiv</li>` : ""}`; };

// ---------- Kopieren ----------
// Nach dem Anlegen der Lektionen: Termine in Lektionen übersetzen und merken, damit es nach einem Abbruch weitergeht
function auftrag(kid, e, z) {
  const ls = lektionenVon(kid).filter(l => l.status === "geplant"), k = S.klassen[e.vorlage.von];
  const paare = z.paare.map(([a, d]) => [a, ls.find(l => l.datum === d)?.id]).filter(p => p[1]);
  return { id: neueId(), von: e.vorlage.von, name: klassenName(k), paare, n: paare.length, ohne: z.ohne.map(titelVon), nicht: [], fertig: false };
}
const laeuft = new Set();
const merken = (kid, j) => speichern("klassen", kid, { ...S.klassen[kid], jpKopie: j });
async function kopieren(kid) {
  if (laeuft.has(kid) || !S.klassen[kid]?.jpKopie || S.klassen[kid].jpKopie.fertig) return; laeuft.add(kid); const id = S.klassen[kid].jpKopie.id; neu(kid);
  try {
    for (;;) {
      const j = S.klassen[kid]?.jpKopie; if (!j || j.id !== id || j.fertig) break;
      if (!j.paare.length) { await merken(kid, { ...j, fertig: true }); break; }
      const [von, nach] = j.paare[0], nicht = S.lektionen[von] && S.lektionen[nach] ? await eine(j, von, nach) : [];
      const jetzt = S.klassen[kid]?.jpKopie; if (!jetzt || jetzt.id !== id) break;
      await merken(kid, { ...jetzt, paare: jetzt.paare.slice(1), nicht: [...jetzt.nicht, ...nicht].slice(0, 60) }); neu(kid);
    }
  } catch (x) { console.warn(x); toast("Übernahme unterbrochen: " + P.fehlerText(x), 8000); } finally { laeuft.delete(kid); neu(kid, true); }
}
async function eine(j, von, nach) {
  const ziel = { id: nach, ...S.lektionen[nach] }, name = titelVon(S.lektionen[von]), dazu = ziel.aus?.ue === j.id;
  if (dazu && ziel.aus.alle.includes(von)) return [];
  if (!dazu && AR.hatInhalt(ziel) && !AR.istKopie(nach)) return [`${name}: Die Lektion vom ${tag(ziel.datum)} hatte schon einen Inhalt.`];
  const teile = AR.auswahl(von).teile, aus = await AR.uebernehmen(von, nach, new Set(["ablauf", ...teile.filter(t => t.geht).map(t => t.ref)]), { fort: true, dazu });
  const l = S.lektionen[nach]; await speichern("lektionen", nach, { ...l, aus: { ...l.aus, ue: j.id, alle: [...(dazu ? ziel.aus.alle : []), von] } });
  return [...teile.filter(t => !t.geht).map(t => `${name}: ${t.name} (liegt nur in OneDrive)`), ...aus.map(x => `${name}: ${x}`)];
}
// Anzeige auf der Seite der Klasse
function neu(kid, ganz) { if (location.hash !== "#k-" + kid) return; const e = $("#ue-stand"); if (e && !ganz) e.outerHTML = banner(kid); else if (!$("#dlg")?.open) render(); }
function banner(kid) {
  const j = S.klassen[kid].jpKopie; if (!j) return "";
  if (!j.fertig) return `<div class="hinweis" id="ue-stand" role="status"><strong>Übernahme aus ${esc(j.name)}: ${j.n - j.paare.length} von ${wort(j.n, "Lektion", "Lektionen")} kopiert.</strong> ${laeuft.has(kid) ? "Lass die App offen, bis alles da ist." : `<button class="klein pri" data-a="ue-weiter">Fortsetzen</button>`}</div>`;
  return `<div class="hinweis" id="ue-stand" role="status"><div class="reihe zwischen"><strong>Übernahme aus ${esc(j.name)} fertig: ${wort(j.n, "Lektion", "Lektionen")}.</strong><button class="klein ghost" data-a="ue-weg">Ausblenden</button></div>
    ${j.ohne.length ? `<p class="klein-t" style="margin:6px 0 0"><strong>Ohne Platz:</strong> ${j.ohne.map(esc).join(" · ")}</p>` : ""}${j.nicht.length ? `<details><summary>Nicht kopiert (${j.nicht.length})</summary><ul class="klein-t">${j.nicht.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
    <p class="klein-t" style="margin:6px 0 0">Die Klasse sieht nichts davon, bis du es freigibst. Daten in Texten und Hausaufgaben stammen noch vom alten Jahr.</p></div>`;
}
aktionen["ue-weiter"] = () => { kopieren(route().id); };
aktionen["ue-weg"] = async () => { await merken(route().id, null); render(); };

// ---------- Start ----------
aktionen["ue-start"] = (el) => {
  const vs = vorlagen(), auf = P.klassenAktiv(); if (!vs.length) return dialog("<h2>Noch keine Vorlage</h2><p>Es gibt noch keine Klasse mit geplanten oder gehaltenen Lektionen.</p>", null);
  const v0 = vs.some(k => k.id === el.dataset.von) ? el.dataset.von : vs.find(k => k.id !== el.dataset.nach)?.id, z0 = el.dataset.nach || "";
  if (!auf.some(k => vs.some(v => v.id !== k.id))) return dialog("<h2>Zuerst die neue Klasse anlegen</h2><p>Lege in der Übersicht die neue Klasse an und trage in ihren Einstellungen Schultage und Ferien ein. Danach übernimmst du hier die alte Klasse.</p>", null);
  dialog(`<h2>Ganze Klasse übernehmen</h2><div class="zwei"><div class="feld"><label for="ue-von">Vorlage</label><select id="ue-von">${vs.map(k => `<option value="${esc(k.id)}" ${k.id === v0 ? "selected" : ""}>${esc(klassenName(k))}${k.schuljahr ? " · " + esc(k.schuljahr) : ""}${k.archiviert ? " (archiviert)" : ""}</option>`).join("")}</select></div>
    <div class="feld"><label for="ue-nach">Neue Klasse</label><select id="ue-nach"></select></div></div><div id="ue-info" role="status"></div>
    <p class="klein-t">Es entsteht zuerst ein Entwurf der Jahresplanung. Darin verschiebst du die Termine. Kopiert wird erst, wenn du den Entwurf übernimmst.</p>`, async (d) => {
    const von = $("#ue-von", d).value, nach = $("#ue-nach", d).value; if (!nach) return false;
    const e = entwurf(nach, von); await speichern("klassen", nach, { ...S.klassen[nach], jpEntwurf: e }); ui.klasseTab = "plan"; location.hash = "k-" + nach;
  }, "Entwurf erstellen");
  const d = $("#dlg"), sv = $("#ue-von", d), sn = $("#ue-nach", d), info = $("#ue-info", d), ja = d.querySelector("button[value=ja]");
  const zeig = () => {
    const kid = sn.value; if (!kid) { info.innerHTML = "<p>Keine andere Klasse vorhanden.</p>"; ja.disabled = true; return; } let e; ja.disabled = false;
    try { e = entwurf(kid, sv.value); } catch (x) { info.innerHTML = `<div class="hinweis">${esc(P.fehlerText(x))} <a href="#k-${esc(kid)}">Klasse öffnen</a></div>`; ja.disabled = true; return; }
    const T = e.abschnitte.flatMap(a => a.bloecke).reduce((n, b) => n + b.lektionen, 0), U = J.abschnitte(kid, e.ab).reduce((n, a) => n + a.einheiten, 0), voll = lektionenVon(kid).filter(l => l.datum >= e.ab && l.status === "geplant" && AR.hatInhalt(l)).length;
    info.innerHTML = `<p>${wort(e.themen.length, "Thema", "Themen")}, ${wort(e.abschnitte.flatMap(a => a.bloecke).filter(b => b.typ === "pruefung").length, "Prüfung", "Prüfungen")}, ${T} Lektionen à 45′. Die neue Klasse hat ab ${esc(tag(e.ab))} Platz für ${U}. ${T > U ? `<strong>${T - U} sind zu viel</strong>, die kürzst du im Entwurf.` : `${U - T} bleiben als Puffer.`}</p>
      ${S.klassen[kid].jpEntwurf ? `<p><strong>Achtung:</strong> Diese Klasse hat schon einen Entwurf. Er wird ersetzt.</p>` : ""}${voll ? `<p><strong>Achtung:</strong> ${wort(voll, "kommende Lektion hat", "kommende Lektionen haben")} schon einen Inhalt. Passt eine nicht in den neuen Plan, wird sie beim Übernehmen als «fällt aus» markiert.</p>` : ""}`;
  };
  const ziele = () => { const alt = sn.value || z0; sn.innerHTML = P.klassenAktiv().filter(k => k.id !== sv.value).sort((a, b) => (b.fach === S.klassen[sv.value]?.fach) - (a.fach === S.klassen[sv.value]?.fach)).map(k => `<option value="${esc(k.id)}" ${k.id === alt ? "selected" : ""}>${esc(klassenName(k))}${k.schuljahr ? " · " + esc(k.schuljahr) : ""}</option>`).join(""); zeig(); };
  sv.onchange = ziele; sn.onchange = zeig; ziele();
};
const knopf = (attr = "", text = "Ganze Klasse übernehmen …") => vorlagen().length ? `<button class="klein" data-a="ue-start" ${attr}>${text}</button>` : "";

window.__UE = { karte, dialogZeilen, zuordnen, auftrag, kopieren, banner, knopf, entwurf, verteilen };
}
