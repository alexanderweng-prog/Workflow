/* Teil 23: Gruppen einteilen (Klasse → Gruppen, Beamer: Zeigen → Gruppen).
   Spitznamen (keine echten Namen) liegen dauerhaft in einstellungen/gr-<Klasse> { klasseId, namen, weg: { s, liste }, letzte }.
   Sie gehen nie an Claude, nie in die Lern-App und nie nach Supabase. Abwesende gelten für eine Lektion (s), ältere werden überschrieben:
   Es entsteht bewusst keine Absenzenliste. beamer/<Lektion>.grup enthält nur Listennummern und eine Prüfzahl der Liste. */
{
"use strict";
const P = window.__P, { S, aktionen, speichern, esc, toast, dialog, heute, lektionenVon } = P;
const lies = (kid) => ({ namen: "", weg: null, letzte: null, ...(S.einstellungen["gr-" + kid] || {}) });
const schreib = (kid, neu) => speichern("einstellungen", "gr-" + kid, { ...lies(kid), klasseId: kid, ...neu });
// Wofür die Anwesenheit gilt: die Lektion von heute, ohne Lektion der Tag
const sitzung = (kid) => lektionenVon(kid).find(l => l.datum === heute() && l.status !== "ausfall")?.id || heute();
// Liste mit eindeutigen Schlüsseln (zwei gleiche Vornamen: «Lea», «Lea#2»)
function namen(kid) { const n = {}; return String(lies(kid).namen || "").split(/[\n,;\t]+/).map(x => x.trim().slice(0, 40)).filter(Boolean).slice(0, 60).map(name => { n[name] = (n[name] || 0) + 1; return { name, key: n[name] > 1 ? name + "#" + n[name] : name }; }); }
const gefragt = (kid, s) => lies(kid).weg?.s === s; // Anwesenheit für diese Lektion schon erfasst?
const fehlt = (kid, s) => new Set(gefragt(kid, s) ? lies(kid).weg.liste : []);
function pruefzahl(kid) { let h = 7; for (const c of namen(kid).map(x => x.name).join("|")) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); }

// ---------- Einteilen ----------
// art: "g4" = 4 Gruppen, "t2" = Zweierteams
function anzahlGruppen(n, art) {
  const x = +art.slice(1); if (art[0] === "g") return Math.min(x, n);
  const a = Math.max(1, Math.floor(n / x)), b = Math.ceil(n / x), abw = (k) => Math.max(Math.ceil(n / k) - x, x - Math.floor(n / k)); 
  return abw(b) < abw(a) || abw(b) === abw(a) && Math.floor(n / a) > x && Math.floor(n / b) > 1 ? b : a; // gleich gut: lieber die Aufteilung mit einer Gruppe in Wunschgrösse, nie jemand allein
}
const misch = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const paare = (g) => g.flatMap(x => x.flatMap((a, i) => x.slice(i + 1).map(b => Math.min(a, b) + "-" + Math.max(a, b))));
// Von 40 Versuchen der mit den wenigsten Paaren, die schon letztes Mal zusammen waren
function teile(nrn, art, alt) {
  const k = anzahlGruppen(nrn.length, art), war = new Set(paare(alt || [])); let best = null, bw = Infinity;
  for (let v = 0; v < 40 && bw; v++) { const g = Array.from({ length: k }, () => []); misch(nrn).forEach((x, i) => g[i % k].push(x)); const w = paare(g).filter(p => war.has(p)).length; if (w < bw) { best = g; bw = w; } }
  return best;
}
// Ohne Namen: Nummern 1 bis anz. Gibt die Einteilung zurück oder null, wenn zu wenige da sind.
async function einteilen(kid, art, s, anz) {
  const l = namen(kid), weg = fehlt(kid, s), d = lies(kid), nrn = l.length ? l.map((x, i) => weg.has(x.key) ? 0 : i + 1).filter(Boolean) : Array.from({ length: anz || 0 }, (_, i) => i + 1);
  if (nrn.length < 2) return null; const k = l.length ? pruefzahl(kid) : "", alt = d.letzte?.k === k ? d.letzte.g.map(x => x.split(" ").map(Number)) : null;
  const r = { art, k, g: teile(nrn, art, alt).map(x => x.join(" ")) }; if (k) await schreib(kid, { letzte: { ...r, tag: heute() } }); return r;
}
// Fragt beim ersten Mal in einer Lektion, wer fehlt. danach(Einteilung)
function wer(kid, s, danach, ok = "Weiter") {
  const weg = fehlt(kid, s);
  dialog(`<h2>Wer fehlt?</h2><p>Tippe alle an, die nicht da sind. Das gilt für diese Lektion.</p><div class="gr-wer">${namen(kid).map(x => `<label><input type="checkbox" value="${esc(x.key)}" ${weg.has(x.key) ? "checked" : ""}><span>${esc(x.name)}</span></label>`).join("")}</div>`, async (d) => {
    const liste = [...d.querySelectorAll(".gr-wer input:checked")].map(x => x.value); if (namen(kid).length - liste.length < 2) { toast("Es müssen mindestens zwei da sein."); return false; }
    await schreib(kid, { weg: { s, liste } }); await danach();
  }, ok);
}
function los(kid, art, s, anz, danach) { const tu = async () => danach(await einteilen(kid, art, s, anz)); return namen(kid).length && !gefragt(kid, s) ? wer(kid, s, tu, "Gruppen machen") : tu(); }
// Gruppen mit Namen, sonst mit Nummern: { g: [[...]], namen: true|false }
function aufloesen(kid, r) { const l = namen(kid), ok = !!r.k && r.k === pruefzahl(kid); return { namen: ok, g: r.g.map(x => String(x).split(" ").map(n => ok ? l[n - 1]?.name || n : n)) }; }
const letzte = (kid) => { const x = lies(kid).letzte; return x && x.tag === heute() && (!x.k || x.k === pruefzahl(kid)) ? { art: x.art, k: x.k, g: x.g } : null; };
const GR = [2, 3, 4, 5, 6, 7, 8], TE = [2, 3, 4, 5, 6];
const karten = (g) => g.map((x, i) => `<div class="gr-k"><b>Gruppe ${i + 1}</b><ul>${x.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>`).join("");

// ---------- Tab in der Klasse ----------
function rest(kid) {
  const l = namen(kid), si = sitzung(kid), weg = fehlt(kid, si), r = letzte(kid), kn = (art, n) => `<button class="klein ${r?.art === art ? "pri" : ""}" data-a="gr-los" data-id="${esc(kid)}" data-v="${art}" ${l.length < 2 ? "disabled" : ""}>${n}</button>`, ab = l.filter(x => weg.has(x.key)).map(x => x.name);
  return `<div class="karte"><h2>Einteilen</h2>${l.length < 2 ? `<p class="mut">Gib unten zuerst die Spitznamen ein.</p>` : gefragt(kid, si) ? `<div class="reihe zwischen"><p style="margin:0">${l.length - ab.length} von ${l.length} sind da.${ab.length ? ` Es ${ab.length === 1 ? "fehlt" : "fehlen"}: ${esc(ab.join(", "))}` : ""}</p><button class="klein" data-a="gr-wer" data-id="${esc(kid)}">Ändern</button></div>` : `<p class="klein-t">${l.length} Namen. Beim ersten Einteilen fragt die App, wer fehlt.</p>`}
    <p class="klein-t" style="margin:12px 0 4px"><strong>So viele Gruppen</strong></p><div class="reihe" style="gap:6px">${GR.map(n => kn("g" + n, n)).join("")}</div>
    <p class="klein-t" style="margin:12px 0 4px"><strong>So gross sind die Teams</strong></p><div class="reihe" style="gap:6px">${TE.map(n => kn("t" + n, n + "er")).join("")}</div>
    <p class="klein-t mut">Geht es nicht auf, sind einzelne Gruppen um eine Person grösser oder kleiner. Bei Zweierteams gibt es dann ein Dreierteam.</p></div>
    ${r ? `<div class="karte" id="gr-erg"><div class="gr-r">${karten(aufloesen(kid, r).g)}</div><div class="reihe" style="margin-top:12px"><button class="klein pri" data-a="gr-los" data-id="${esc(kid)}" data-v="${esc(r.art)}">Nochmals mischen</button><button class="klein" data-a="gr-gross" data-id="${esc(kid)}">Gross zeigen</button></div></div>` : ""}`;
}
function ansicht(kid) {
  return `<div id="gr-rest">${rest(kid)}</div><details class="karte" ${namen(kid).length < 2 ? "open" : ""}><summary><strong>Spitznamen der Klasse (<span id="gr-zahl">${namen(kid).length}</span>)</strong></summary><div class="feld" style="margin-top:10px"><label for="gr-namen">Einer pro Zeile oder mit Komma getrennt. Keine echten Namen.</label><textarea id="gr-namen" rows="8" data-b="einstellungen|gr-${esc(kid)}|namen" data-gr="${esc(kid)}" autocomplete="off" spellcheck="false" placeholder="Blitz&#10;Panda">${esc(lies(kid).namen)}</textarea></div>
    <p class="klein-t mut">Die Liste bleibt gespeichert, auf allen deinen Geräten. Sie geht nicht an Claude und nicht in die Lern-App.</p></details>`;
}
const neu = (kid) => { const e = document.getElementById("gr-rest"), n = document.getElementById("gr-zahl"); if (e) e.innerHTML = rest(kid); if (n) n.textContent = namen(kid).length; };
let warte = 0;
document.addEventListener("input", (ev) => { const kid = ev.target.dataset?.gr; if (kid) { clearTimeout(warte); warte = setTimeout(() => neu(kid), 300); } });
aktionen["gr-los"] = (el) => { const { id, v } = el.dataset; return los(id, v, sitzung(id), 0, (r) => { if (!r) return toast("Es müssen mindestens zwei da sein."); neu(id); document.getElementById("gr-erg")?.scrollIntoView({ block: "nearest" }); }); };
aktionen["gr-wer"] = (el) => wer(el.dataset.id, sitzung(el.dataset.id), () => {}, "Speichern");
aktionen["gr-gross"] = (el) => {
  const r = letzte(el.dataset.id); if (!r) return; let d = document.getElementById("gr-voll"); if (!d) { d = document.createElement("dialog"); d.id = "gr-voll"; d.setAttribute("aria-label", "Gruppen"); document.body.append(d); d.addEventListener("close", () => d.replaceChildren()); }
  d.innerHTML = `<div class="gr-r">${karten(aufloesen(el.dataset.id, r).g)}</div><form method="dialog"><button class="klein">Schliessen</button></form>`; d.showModal(); passe(d.firstElementChild, Math.min(innerWidth / 14, innerHeight / 12));
};
// Schrift so gross wie möglich, aber alles sichtbar
function passe(e, start) { let g = start; e.style.fontSize = g + "px"; for (let i = 0; i < 60 && g > 11 && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); i++) e.style.fontSize = (g *= .95) + "px"; }
addEventListener("resize", () => { const d = document.getElementById("gr-voll"); if (d?.open) passe(d.firstElementChild, Math.min(innerWidth / 14, innerHeight / 12)); });

// ---------- Beamer ----------
const CSS = `.gr-r{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(8.5em,100%),1fr));gap:.6em}.gr-k{background:var(--t,#eaf3f0);color:#1a1d21;border-radius:.3em;padding:.45em .7em;min-width:0}.gr-k b{color:var(--d,#1f4a3e)}.gr-k ul{list-style:none;margin:.15em 0 0;padding:0}.gr-k li{overflow-wrap:anywhere;line-height:1.3}`;
document.head.append(Object.assign(document.createElement("style"), { textContent: CSS + `.gr-wer{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;max-height:55vh;overflow:auto}.gr-wer label{display:flex;align-items:center;gap:8px;min-height:44px;padding:4px 10px;border:1px solid var(--line);border-radius:6px;font-size:16px;color:inherit;margin:0;cursor:pointer}.gr-wer input{width:22px;height:22px;flex:none}.gr-wer span{min-width:0;overflow-wrap:anywhere}.gr-wer input:checked+span{text-decoration:line-through;opacity:.65}#gr-voll{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:2vmin;box-sizing:border-box;background:#fff}#gr-voll[open]{display:flex;flex-direction:column;gap:10px}#gr-voll .gr-r{flex:1;min-height:0;overflow:auto;align-content:start}#gr-voll form{text-align:right}` }));
window.__GR = { ansicht, los, wer, gefragt, fehlt, letzte, aufloesen, karten, passe, namen, GR, TE, CSS };
}
