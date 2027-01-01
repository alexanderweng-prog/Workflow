/* Angaben, die pro Lehrperson anders sind: Schule, Logo, Zielgruppe, eigene Lern-App.
   einstellungen/schule = { name, zielgruppe, url, projekt, logo: {w, h, grau, weiss} }. Leere Felder nehmen die Werte aus eigen.js (fehlt in der neutralen Version).
   Im Code stehen keine eigenen Adressen: alles über window.__SCH. */
{
"use strict";
const P = window.__P, E = window.__EIGEN || {};
const { S, aktionen, speichern, render, esc, $, toast, klapp } = P;
const d = () => S.einstellungen.schule || {};
const urlOk = (u) => { try { const x = new URL(u); return x.protocol === "https:" ? x.origin + x.pathname.replace(/[^/]*\.html$/, "").replace(/\/?$/, "/") : ""; } catch { return ""; } };
const name = () => d().name || E.schule || "", ziel = () => d().zielgruppe || E.zielgruppe || "Sekundarstufe I in der Deutschschweiz", url = () => d().url || E.lernapp || "";
const projekt = () => d().projekt || E.projekt || "", lernapp = () => projekt() && url() ? url() : "", logo = () => d().logo || window.__LOGO || null;
const logoText = () => "Logo" + (name() ? " " + name() : "");

// Bild verkleinern, dazu eine weisse Fassung für dunkle Titelfolien: Helles wird durchsichtig, Dunkles weiss
async function logoAus(datei) {
  const u = URL.createObjectURL(datei), i = new Image(); try { i.src = u; await i.decode(); } catch { throw new Error("Das Bild lässt sich nicht öffnen. Nimm PNG oder JPG."); } finally { URL.revokeObjectURL(u); }
  const k = Math.min(1, 800 / i.naturalWidth, 400 / i.naturalHeight), w = Math.max(1, Math.round(i.naturalWidth * k)), h = Math.max(1, Math.round(i.naturalHeight * k)), c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(i, 0, 0, w, h);
  const b64 = () => c.toDataURL("image/png").split(",")[1], grau = b64(), p = x.getImageData(0, 0, w, h), a = p.data; let klar = false; for (let n = 3; n < a.length; n += 4) if (a[n] < 20) { klar = true; break; }
  for (let n = 0; n < a.length; n += 4) { if (!klar) a[n + 3] = Math.round(255 - (a[n] * .299 + a[n + 1] * .587 + a[n + 2] * .114)); a[n] = a[n + 1] = a[n + 2] = 255; } x.putImageData(p, 0, 0);
  const r = { w, h, grau, weiss: b64() }; if (r.grau.length + r.weiss.length > 700000) throw new Error("Das Logo ist zu gross. Nimm eine einfachere oder kleinere Fassung."); return r;
}
const feld = (f, n, wert, platz, mehr = "") => `<div class="feld"><label for="sch-${f}">${n}</label><input id="sch-${f}" data-sch="${f}" value="${esc(wert || "")}" placeholder="${esc(platz)}" ${mehr}></div>`;
function karte() {
  const x = d(), l = logo();
  return klapp("e-schule", "Schule und Lern-App", [name() || "noch nicht eingetragen", lernapp() ? "Lern-App verbunden" : "ohne Lern-App"].join(" · "), `<div class="zwei">${feld("name", "Name der Schule", x.name, E.schule || "z. B. Sekundarschule Muster")}${feld("zielgruppe", "Zielgruppe (Claude schreibt dafür)", x.zielgruppe, E.zielgruppe || "Sekundarstufe I in der Deutschschweiz")}</div>
  <div class="reihe" style="margin-bottom:14px">${l ? `<img src="data:image/png;base64,${esc(l.grau)}" alt="${esc(logoText())}" style="max-width:220px;max-height:60px;background:#fff;padding:4px">` : `<span class="klein-t mut">Kein Logo: Die Unterlagen erscheinen ohne.</span>`}<label class="btn klein" style="margin:0;color:inherit">${l ? "Anderes Logo" : "Logo wählen"}<input type="file" id="sch-logo" accept="image/png,image/jpeg,image/webp" hidden></label>${x.logo ? `<button class="klein ghost" data-a="sch-logo-weg">Logo entfernen</button>` : ""}</div>
  <p class="klein-t"><strong>Eigene Lern-App (freiwillig).</strong> Ohne sie funktionieren Planung, Unterlagen, Beamer und Nachbesprechung. Für Freigaben an die Geräte der Klasse braucht es eine eigene Kopie der Lern-App und ein eigenes Supabase-Projekt.</p>
  <div class="zwei">${feld("url", "Adresse der Lern-App", x.url, E.lernapp || "https://…", 'type="url" inputmode="url"')}${feld("projekt", "Supabase-Projekt (Reference ID)", x.projekt, E.projekt || "20 Buchstaben", 'autocomplete="off"')}</div>`);
}
document.addEventListener("change", async (ev) => {
  const el = ev.target, f = el?.dataset?.sch;
  try {
    if (el?.id === "sch-logo") { const b = el.files[0]; el.value = ""; if (!b) return; await speichern("einstellungen", "schule", { ...d(), logo: await logoAus(b) }); render(); toast("Logo gespeichert. Es gilt ab dem nächsten Herunterladen."); return; }
    if (!f) return; let w = el.value.trim().slice(0, 200);
    if (f === "url" && w && !(w = urlOk(w))) return toast("Die Adresse muss mit https:// beginnen.");
    if (f === "projekt" && w && !/^[a-z0-9]{20}$/.test(w)) return toast("Die Reference ID hat 20 Kleinbuchstaben oder Ziffern. Du findest sie in Supabase unter Project Settings.", 6000);
    await speichern("einstellungen", "schule", { ...d(), [f]: w }); render();
  } catch (e) { toast(P.fehlerText(e), 6000); }
});
aktionen["sch-logo-weg"] = async () => { const { logo: _, ...x } = d(); await speichern("einstellungen", "schule", x); render(); };
window.__SCH = { name, ziel, url, projekt, lernapp, logo, logoText, karte, grundstil: E.grundstil || "Klassisch", gruen: E.gruen || "Grün" };
}
