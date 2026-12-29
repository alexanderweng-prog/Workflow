/* Teil 13: Wochenüberblick (#woche). Zeigt pro Lektion, was noch fehlt, was zu drucken und bereitzulegen ist. Rechnet nur mit den Daten der App.
   Felder: material.druck = "ja" (gedruckt) | "nein" (nicht drucken), lektionen.ohneMaterial = true (braucht keines). */
{
"use strict";
const P = window.__P;
const { S, ui, aktionen, speichern, liste, render, esc, klassenName, heute, fmt } = P;
const PAPIER = new Set(["arbeitsblatt", "dossier", "merkblatt", "postenblatt"]), TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const d0 = (iso) => new Date(iso + "T12:00:00Z"), plus = (iso, n) => { const d = d0(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montag = (iso) => plus(iso, -((d0(iso).getUTCDay() + 6) % 7));
// Ab Freitagnachmittag und am Wochenende interessiert die nächste Woche
function start() { const h = heute(), t = d0(h).getUTCDay(); return t === 6 || t === 0 || t === 5 && new Date().getHours() >= 14 ? plus(montag(h), 7) : montag(h); }
const mo = () => ui.woche || start();
const zeigbar = (m) => m.inhalt || m.datei, wort = (n, e, m) => `${n} ${n === 1 ? e : m}`;
function lage(l) {
  const ms = liste("material", m => m.lektionId === l.id && !P.NUR_LP.has(m.art) && zeigbar(m)).sort((a, b) => (a.erstellt || 0) - (b.erstellt || 0)), frei = S.unterricht[l.id]?.frei || {};
  const ablauf = (l.phasen || []).length > 0, digital = liste("blaetter", b => b.lektionId === l.id && !b.materialId && !b.stufe).length + liste("lerninhalte", x => x.lektionId === l.id).length;
  const legen = [...new Set((l.phasen || []).flatMap(p => String(p.material || "").split(/[,;\n]/)).map(x => x.trim()).filter(x => x && !/^(keine?s?|-|–)$/i.test(x)))];
  const druck = ms.filter(m => PAPIER.has(m.art) && m.druck !== "nein").map(m => ({ ...m, geraet: !!frei["m:" + m.id]?.an }));
  return { ms, ablauf, digital, legen, druck, ohne: !!l.ohneMaterial, fehlt: !ms.length && !digital && !l.ohneMaterial, vorbei: l.status === "gehalten" || l.status === "besprochen" };
}
function daten(m) {
  const bis = plus(m, 6), ls = liste("lektionen", l => l.datum >= m && l.datum <= bis && l.status !== "ausfall" && P.lektionAktiv(l)).sort((a, b) => a.datum.localeCompare(b.datum) || (a.nr || 0) - (b.nr || 0) || klassenName(S.klassen[a.klasseId]).localeCompare(klassenName(S.klassen[b.klasseId]))).map(l => ({ l, ...lage(l) }));
  const offen = ls.filter(x => !x.vorbei); return { bis, ls, plan: offen.filter(x => !x.ablauf), mat: offen.filter(x => x.fehlt), druck: offen.flatMap(x => x.druck.filter(y => y.druck !== "ja").map(y => ({ m: y, l: x.l }))), pr: liste("pruefungen", p => p.datum >= m && p.datum <= bis && p.status !== "geschrieben" && P.lektionAktiv(p)).sort((a, b) => a.datum.localeCompare(b.datum)) };
}
const name = (l) => `${klassenName(S.klassen[l.klasseId])}: ${l.titel || P.themaVon(l)?.titel || "Lektion"}`;
const zurLektion = (l, tab, text) => `<button class="klein" data-a="wo-zu" data-id="${esc(l.id)}" data-v="${tab}">${text}</button>`;
function lektion({ l, ms, ablauf, digital, legen, druck, ohne, fehlt, vorbei }) {
  const chip = (gut, t) => `<span class="chip ${gut ? "gehalten" : "wo-fehlt"}">${gut ? "✓" : "!"} ${t}</span>`, n = ms.length + digital;
  return `<article class="karte wo-l" style="border-inline-start:6px solid ${esc(S.klassen[l.klasseId]?.farbe || "#d8d8d4")}">
    <div class="reihe zwischen"><h3 style="margin:0"><a href="#l-${esc(l.id)}">${esc(name(l))}</a></h3><span class="mut klein-t">${l.dauer ? esc(l.dauer) + "′" : ""}${vorbei ? " · gehalten" : ""}</span></div>
    <div class="reihe" style="margin-top:8px">${chip(ablauf, ablauf ? "Ablauf" : "Ablauf fehlt")}${ohne && !n ? `<span class="chip">braucht kein Material</span>` : chip(!fehlt, fehlt ? "Material fehlt" : wort(n, "Unterlage", "Unterlagen"))}
      ${vorbei ? "" : `${ablauf ? "" : zurLektion(l, "planung", "Planen")}${fehlt ? zurLektion(l, "material", "Material erstellen") + `<button class="klein ghost" data-a="wo-ohne" data-id="${esc(l.id)}">Braucht keines</button>` : ohne && !n ? `<button class="klein ghost" data-a="wo-ohne" data-id="${esc(l.id)}">Doch Material</button>` : ""}`}</div>
    ${druck.length ? `<div style="margin-top:8px">${druck.map(m => `<div class="reihe wo-d"><label class="si-wahl" style="margin:0;flex:1 1 220px"><input type="checkbox" data-a="wo-druck" data-id="${esc(m.id)}" ${m.druck === "ja" ? "checked" : ""}><span>${esc(m.titel || P.MATERIALARTEN[m.art])} gedruckt${m.geraet ? ` <span class="mut klein-t">(auf den Geräten freigegeben)</span>` : ""}</span></label><button class="klein" data-a="dl" data-id="${esc(m.id)}" data-v="pdf">PDF</button><button class="klein ghost" data-a="wo-nicht" data-id="${esc(m.id)}">Nicht drucken</button></div>`).join("")}</div>` : ""}
    ${legen.length ? `<p class="klein-t" style="margin:8px 0 0"><strong>Bereitlegen:</strong> ${legen.map(esc).join(", ")}</p>` : ""}
    ${ms.some(m => PAPIER.has(m.art) && m.druck === "nein") ? `<p class="mut klein-t" style="margin:6px 0 0">Nicht drucken: ${ms.filter(m => PAPIER.has(m.art) && m.druck === "nein").map(m => `${esc(m.titel)} <button class="klein ghost" data-a="wo-nicht" data-id="${esc(m.id)}">Doch drucken</button>`).join(" ")}</p>` : ""}</article>`;
}
function ansicht() {
  const m = mo(), d = daten(m), tage = [...new Set(d.ls.map(x => x.l.datum))], naechste = d.ls.length ? null : liste("lektionen", l => l.datum > d.bis && l.status !== "ausfall" && P.lektionAktiv(l)).sort((a, b) => a.datum.localeCompare(b.datum))[0];
  const nach = liste("lektionen", l => l.datum < heute() && (l.status || "geplant") !== "besprochen" && l.status !== "ausfall" && P.lektionAktiv(l)).length;
  const prOffen = P.pruefungenOffen(), wh = window.__WH ? P.klassenAktiv().filter(k => k.lernCode && P.lernapp(k)).map(k => ({ k, s: window.__WH.faellig(k.id) })).filter(x => !x.s || x.s.n || x.s.datum < plus(heute(), -7)) : [];
  const punkt = (n, t, gut) => `<li>${n ? `<strong>${t}</strong>` : `✓ ${gut}`}</li>`;
  return `<div class="reihe zwischen"><h1>Woche ${P.kw(m)}</h1><div class="reihe">${window.__HILFE_LINK ? window.__HILFE_LINK("woche") : ""}<button data-a="wo-w" data-v="-7" aria-label="Woche zurück">←</button><button data-a="wo-w" data-v="0">Aktuell</button><button data-a="wo-w" data-v="7" aria-label="Woche vor">→</button></div></div>
  <p class="mut">${esc(fmt(m, false))} bis ${esc(fmt(plus(m, 4), false))}${d.bis.slice(0, 4)}</p>
  ${d.ls.length ? `<section class="held"><ul class="wo-kurz"><li>${wort(d.ls.length, "Lektion", "Lektionen")}${d.pr.length ? `, ${wort(d.pr.length, "Prüfung", "Prüfungen")}` : ""}</li>${punkt(d.plan.length, `${wort(d.plan.length, "Lektion", "Lektionen")} ohne Ablauf`, "Alle Abläufe geplant")}${punkt(d.mat.length, `${wort(d.mat.length, "Lektion", "Lektionen")} ohne Material`, "Kein Material fehlt")}${punkt(d.druck.length, `${wort(d.druck.length, "Unterlage", "Unterlagen")} zu drucken`, "Nichts zu drucken")}</ul><button class="klein" data-a="wo-text">Als Text kopieren</button></section>` : `<div class="leer"><p><strong>In dieser Woche ist keine Lektion geplant.</strong></p>${naechste ? `<button class="pri" data-a="wo-w" data-v="${montag(naechste.datum)}">Zur nächsten Woche mit Unterricht (KW ${P.kw(naechste.datum)})</button>` : ""}</div>`}
  ${tage.map(t => `<section style="margin-top:22px"><h2>${TAGE[d0(t).getUTCDay()]}, ${esc(fmt(t, false))}${t === heute() ? " · heute" : ""}</h2>${d.pr.filter(p => p.datum === t).map(pruef).join("")}${d.ls.filter(x => x.l.datum === t).map(lektion).join("")}</section>`).join("")}
  ${d.pr.filter(p => !tage.includes(p.datum)).map(pruef).join("")}
  ${prOffen.length ? `<section style="margin-top:26px"><h2>Prüfungen noch offen</h2><p class="klein-t mut">Das Datum ist vorbei, der Stand noch «geplant».</p>${prOffen.map(P.pruefungZeile).join("")}</section>` : ""}
  ${nach || wh.length ? `<section style="margin-top:26px"><h2>Ausserdem</h2><ul>${nach ? `<li>${wort(nach, "gehaltene Lektion wartet", "gehaltene Lektionen warten")} auf die Nachbesprechung. <a href="#start">Zur Übersicht</a></li>` : ""}${wh.map(({ k, s }) => `<li>${esc(klassenName(k))}: ${s?.n ? `<strong>${wort(s.n, "Aufgabe ist", "Aufgaben sind")} zum Wiederholen fällig.</strong>` : s ? `Wiederholung zuletzt am ${esc(fmt(s.datum, false))} gesucht.` : "Wiederholung noch nie gesucht."} <button class="klein" data-a="wo-wh" data-id="${esc(k.id)}">Ansehen</button></li>`).join("")}</ul></section>` : ""}`;
}
const pruef = (p) => `<p><span class="chip besprochen">Prüfung ${esc(fmt(p.datum))}</span> ${esc(klassenName(S.klassen[p.klasseId]))}: ${esc(p.titel)}</p>`;
function text() {
  const m = mo(), d = daten(m), z = [`Woche ${P.kw(m)}, ${fmt(m, false)} bis ${fmt(plus(m, 4), false)}${d.bis.slice(0, 4)}`];
  for (const x of d.ls) z.push("", `${fmt(x.l.datum)} ${name(x.l)}${x.l.dauer ? ` (${x.l.dauer}′)` : ""}`, ...(x.vorbei ? ["  gehalten"] : [...(x.ablauf ? [] : ["  [ ] Ablauf planen"]), ...(x.fehlt ? ["  [ ] Material erstellen"] : []), ...x.druck.map(y => `  [${y.druck === "ja" ? "x" : " "}] drucken: ${y.titel}`), ...(x.legen.length ? [`  Bereitlegen: ${x.legen.join(", ")}`] : [])]));
  if (d.pr.length) z.push("", ...d.pr.map(p => `Prüfung ${fmt(p.datum)} ${klassenName(S.klassen[p.klasseId])}: ${p.titel}`)); return z.join("\n");
}
aktionen["wo-w"] = (el) => { const v = el.dataset.v; ui.woche = v === "0" ? "" : /^-?7$/.test(v) ? plus(mo(), +v) : v; render(); window.scrollTo(0, 0); };
aktionen["wo-text"] = () => P.kopieren(text());
aktionen["wo-zu"] = (el) => { ui.lektionTab = el.dataset.v; location.hash = "l-" + el.dataset.id; };
aktionen["wo-wh"] = (el) => { ui.klasseTab = "ausw"; location.hash = "k-" + el.dataset.id; setTimeout(() => document.getElementById("wiederholung")?.scrollIntoView({ block: "start" }), 80); };
aktionen["wo-ohne"] = async (el) => { const id = el.dataset.id; await speichern("lektionen", id, { ...S.lektionen[id], ohneMaterial: !S.lektionen[id].ohneMaterial }); render(); };
aktionen["wo-druck"] = async (el) => { const id = el.dataset.id; await speichern("material", id, { ...S.material[id], druck: el.checked ? "ja" : "" }); render(); };
aktionen["wo-nicht"] = async (el) => { const id = el.dataset.id; await speichern("material", id, { ...S.material[id], druck: S.material[id].druck === "nein" ? "" : "nein" }); render(); };
// Häkchen und Auswahlfelder: app.js leitet nur Klicks auf Knöpfe weiter
document.addEventListener("change", (ev) => { const a = ev.target.dataset?.a; if (a === "wo-druck") Promise.resolve(aktionen[a](ev.target)).catch(e => { console.error(e); P.toast(P.fehlerText(e)); }); });
window.__WO = { ansicht, text, start };
}
