/* Teil 19: Offene Antworten zum Korrigieren, auf jeder Seite im Kopf sichtbar.
   Fragt Supabase beim Start, beim Zurückkehren in die App und alle 3 Minuten nach neuen Abgaben. Die Antworten bleiben nur im Speicher.
   blaetter.korrBis = höchste Abgabe-Nummer, die ohne Punkte als erledigt gilt («Nicht bewerten»). */
{
"use strict";
const P = window.__P, B = window.__BLATT;
const { S, ui, aktionen, speichern, esc, $, toast, dialog } = P;
const TAKT = 180000, UUID_RE = /^[0-9a-f-]{36}$/;
const zeilen = new Map(); // Blatt (Supabase) → Abgaben
let schluessel = "", letzte = 0, wann = 0, laeuft = null, stoerung = "";

const hatOffene = (b) => [b.aufgaben, ...Object.values(b.versionen || {})].some(v => (v || []).some(a => a.typ === "offen" || !a.typ));
const quellen = () => Object.entries(S.blaetter).filter(([, b]) => UUID_RE.test(String(b.supabaseId)) && S.klassen[b.klasseId] && !S.klassen[b.klasseId].archiviert && hatOffene(b));
const lesen = (x) => { if (Array.isArray(x)) return x; try { return JSON.parse(x) || []; } catch { return []; } };

async function holen(neu) {
  if (laeuft) { await laeuft; if (!neu) return; }
  laeuft = (async () => {
    const ids = quellen().map(([, b]) => b.supabaseId).sort(), key = ids.join();
    if (neu || key !== schluessel) { zeilen.clear(); letzte = 0; schluessel = key; }
    if (ids.length && P.mcp) {
      for (let n = 0; n < 5; n++) {
        const r = await window.__AUSW.sql(`select id, blatt, version, antworten from public.lernapp_abgaben where blatt in (${ids.map(i => `'${i}'`).join(", ")}) and id > ${letzte} order by id limit 1000`);
        for (const z of r) { const e = { id: Number(z.id), version: Number(z.version) || 1, antworten: lesen(z.antworten) }; if (!zeilen.has(z.blatt)) zeilen.set(z.blatt, []); zeilen.get(z.blatt).push(e); letzte = Math.max(letzte, e.id); }
        if (r.length < 1000) break;
      }
    }
    wann = Date.now(); stoerung = "";
  })();
  try { await laeuft; } catch (e) { console.warn(e); wann = Date.now(); stoerung = P.fehlerText(e); } finally { laeuft = null; zeichne(); }
}

// Offene Antworten ohne Punkte; Leeres zählt nicht
function offeneVon(b) {
  const z = (zeilen.get(b.supabaseId) || []).filter(x => x.id > (b.korrBis || 0)); if (!z.length) return 0;
  return B.berechnen(b, { zeilen: z }).abg.reduce((s, a) => s + a.offen, 0);
}
function stand() {
  return quellen().map(([bid, b]) => ({ bid, b, n: offeneVon(b) })).filter(x => x.n)
    .map(x => { const l = S.lektionen[x.b.lektionId]; return { ...x, datum: l?.datum || "", klasse: P.klassenName(S.klassen[x.b.klasseId]) }; }).sort((a, b) => a.datum.localeCompare(b.datum));
}
const antw = (n) => `${n} ${n === 1 ? "Antwort" : "Antworten"}`;

function zeichne() {
  const k = $("#ko"); if (!k) return; let n = 0;
  try { n = stand().reduce((s, x) => s + x.n, 0); } catch (e) { console.warn(e); }
  k.hidden = !n; if (!n) return;
  const html = `<span aria-hidden="true">✎</span> <strong>${n}</strong><span class="ko-text"> zu korrigieren</span>`;
  if (k.innerHTML !== html) k.innerHTML = html; k.setAttribute("aria-label", `${antw(n)} zu korrigieren`);
}
const listeHtml = () => { const s = stand(); return `<h2>Zu korrigieren</h2>${s.length ? s.map(x => `<div class="ko-zeile"><div><strong>${esc(x.b.titel || "Arbeitsblatt")}</strong><br><span class="klein-t mut">${esc([x.klasse, x.datum && P.fmt(x.datum), x.b.stufe ? "Folgeblatt" : ""].filter(Boolean).join(" · "))}</span></div>
    <div class="reihe"><button type="button" class="pri" data-a="ko-auf" data-id="${esc(x.bid)}">${antw(x.n)} korrigieren</button><button type="button" class="ghost klein" data-a="ko-weg" data-id="${esc(x.bid)}" aria-label="Nicht bewerten: ${esc(x.b.titel || "Arbeitsblatt")}">Nicht bewerten</button></div></div>`).join("") : "<p>Alles erledigt.</p>"}
  <p class="mut klein-t">«Nicht bewerten» nimmt die jetzigen Antworten aus dieser Liste. Sie bleiben gespeichert, neue Abgaben erscheinen wieder.</p>${stoerung ? `<p class="hinweis fehler">Letzte Abfrage nicht geklappt: ${esc(stoerung)}</p>` : ""}`; };
aktionen["ko-liste"] = () => dialog(`<div id="ko-inhalt">${listeHtml()}</div>`, null);
aktionen["ko-weg"] = async (el) => {
  const bid = el.dataset.id, b = S.blaetter[bid], z = zeilen.get(b?.supabaseId); if (!z?.length) return;
  await speichern("blaetter", bid, { ...b, korrBis: Math.max(...z.map(x => x.id)) }); zeichne(); const i = $("#ko-inhalt"); if (i) i.innerHTML = listeHtml();
};
aktionen["ko-auf"] = async (el) => {
  const bid = el.dataset.id; $("#dlg").close(); ui.blTab = "auswertung"; location.hash = "b-" + bid; P.render();
  await B.laden(bid); setTimeout(() => { if (P.route().id === bid) $("[data-ko-offen]")?.scrollIntoView({ block: "center" }); }, 80);
};

// ---------- Auslösen ----------
const faellig = () => { if (!document.hidden && P.db && P.mcp && !document.body.classList.contains("nur-beamer") && (Date.now() - wann > TAKT || quellen().map(([, b]) => b.supabaseId).sort().join() !== schluessel)) holen(); };
setInterval(faellig, 5000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - wann > 20000) { wann = 0; faellig(); } });
let t = 0; document.addEventListener("input", (ev) => { if (ev.target.dataset?.b?.startsWith("blaetter|")) { clearTimeout(t); t = setTimeout(zeichne, 400); } });
window.__KO = { zeichne, holen, stand };
}
