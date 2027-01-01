/* Teil 10: Beamer-Bildschirm. Zeigt der Klasse Material und Werkzeuge (Timer, Ampel, Sozialform …).
   Adresse #beamer-<Lektion> füllt das ganze Fenster; im Tab «3 Unterricht» steht die gleiche Steuerung als Fernbedienung.
   Der Stand liegt in der Sammlung «beamer» (gleiche ID wie die Lektion), darum ist er immer gespeichert und beide Fenster
   laufen gleich. Vorlagen: beamer/vorlage-<id>. Auf dem Beamer darf auch nicht Freigegebenes stehen (Entscheid von Alex). */
{
"use strict";
const P = window.__P, K = window.__K, M = window.__MED, G = window.__GR;
const { S, ui, aktionen, speichern, liste, esc, dialog, neueId, themaVon } = P;
const ADRESSE = "https://claude.ai/artifact/Cuqo7FyJoG79q1PDTy5g4r";
const pad = (n) => String(n).padStart(2, "0"), klemm = (n, a, b) => Math.max(a, Math.min(b, n));
const WZ = { timer: "Timer", ampel: "Ampel", sozial: "Sozialform", laut: "Lautstärke", uhr: "Uhr und Ende", brauchst: "Das brauchst du", abgaben: "Abgaben", zufall: "Zufall", qrw: "QR-Code", notiz: "Notiz", ziel: "Klassenziel" };
const SOZ = { einzel: "Einzelarbeit", partner: "Partnerarbeit", gruppe: "Gruppenarbeit", plenum: "Plenum" }, LAUT = { still: ["Stillarbeit", "Niemand spricht."], fluestern: ["Flüstern", "Nur dein Tisch hört dich."], reden: ["Redezeit", "Du darfst sprechen."] };
const AMP = { gruen: ["Weiter so", "Arbeitet weiter."], gelb: ["Leiser", "Es ist zu laut."], rot: ["Stopp", "Alle schauen nach vorne."] };
const START = { phase: -1, mat: "", folie: 0, y: 0, zoom: 1, spielt: false, wz: ["timer", "ampel", "sozial", "laut"], soz: "plenum", laut: "reden", ampel: "gruen", dauer: 600, rest: 600, ende: 0, ton: true, brauchst: "", notiz: "", text: "", feld: "", feldAn: true, feldGr: 2, anz: 20, gr: 3, zufall: null, abg: null, stopp: null, grup: null };
const NUR = Object.keys(START);
let z = { ...START }, lid = "", ganz = false; // z gilt immer für die Lektion lid

// Figuren: Haut, Haar und Pullover wechseln, Licht von links
const LEUTE=[["#e8b48c","#3b2618","#d9622b"],["#8d5a3a","#17110e","#2f7f8f"],["#f0c9a5","#a8641f","#7a4b9c"],["#c58a5e","#241812","#3f8a4d"],["#f2d2b6","#d8a642","#c23b4b"]];
const kopf=(x,y,s,i,o={})=>{const[h,r,p]=LEUTE[i%5];return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 78c0-34 14-46 34-46s34 12 34 46z" fill="${p}"/><path d="M8 33c16 4 26 16 26 45H14z" fill="#000" opacity=".16"/><rect x="-8" y="18" width="16" height="20" rx="7" fill="${h}"/><circle r="24" fill="${o.hinten?r:h}"/>${o.hinten?`<path d="M6-23a24 24 0 0 1 2 46c8-12 8-34-2-46z" fill="#000" opacity=".18"/>`:`<path d="M-25 0C-28-30-8-34 2-32c18 0 26 12 23 32-4-10-10-16-18-17-12 4-24 4-32 17z" fill="${r}"/>${i%2?`<path d="M-25-4c-6 14-5 26 0 32l5-24zM25-4c6 14 5 26 0 32l-5-24z" fill="${r}"/>`:""}<circle cx="${-8+(o.b||0)}" cy="${3+(o.u||0)}" r="2.6" fill="#1a1d21"/><circle cx="${8+(o.b||0)}" cy="${3+(o.u||0)}" r="2.6" fill="#1a1d21"/><path d="${o.auf?"M-6 11q6 9 12 0z":"M-6 12q6 5 12 0"}" fill="${o.auf?"#7a2020":"none"}" stroke="#1a1d21" stroke-width="2" stroke-linecap="round"/>`}</g>`};
const tisch=(x,y,w)=>`<path d="M${x} ${y}h${w}l12 20H${x-12}z" fill="#e2b77b"/><path d="M${x-12} ${y+20}h${w+24}v10H${x-12}z" fill="#b98546"/>`;
const heft=(x,y)=>`<path d="M${x} ${y}h34l6 12h-46z" fill="#fff" stroke="#9aa3ad"/>`;
const blase=(x,y,w,sp)=>`<path d="M${x} ${y}h${w}a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9h-${w-18}l-10 12 1-12h-1a9 9 0 0 1-9-9v-18a9 9 0 0 1 9-9z" fill="#fff" stroke="var(--d)" stroke-width="3" ${sp?`transform="translate(${2*x+w} 0) scale(-1 1)"`:""}/>${[.25,.5,.75].map(k=>`<circle cx="${x+w*k}" cy="${y+18}" r="3.5" fill="var(--d)"/>`).join("")}`;
const BILD={
 einzel:`<svg viewBox="0 0 240 180" role="img" aria-label="Eine Person arbeitet allein">${kopf(120,58,1.2,0,{u:4})}${tisch(50,132,140)}${heft(102,134)}<path d="M150 118l-14 22" stroke="var(--a)" stroke-width="6" stroke-linecap="round"/></svg>`,
 partner:`<svg viewBox="0 0 240 180" role="img" aria-label="Zwei Personen sprechen am Tisch">${blase(60,6,50)}${kopf(68,82,1,1,{b:5,auf:1})}${kopf(172,82,1,2,{b:-5})}${tisch(24,136,192)}${heft(102,138)}</svg>`,
 gruppe:`<svg viewBox="0 0 240 180" role="img" aria-label="Vier Personen arbeiten an einem Tisch">${kopf(78,34,.82,0,{b:4,auf:1})}${kopf(162,34,.82,3,{b:-4})}<path d="M44 92h152l22 38H22z" fill="#e2b77b"/><path d="M22 130h196v9H22z" fill="#b98546"/><path d="M92 100h56l7 20H85z" fill="#fff" stroke="#9aa3ad"/><path d="M100 108h32M97 114h44" stroke="var(--a)" stroke-width="3"/>${kopf(64,132,.86,4,{hinten:1})}${kopf(176,132,.86,1,{hinten:1})}</svg>`,
 plenum:`<svg viewBox="0 0 240 180" role="img" aria-label="Die ganze Klasse schaut nach vorne"><rect x="28" y="4" width="132" height="70" rx="3" fill="#fff" stroke="var(--d)" stroke-width="5"/><path d="M44 24h70M44 38h92M44 52h54" stroke="var(--a)" stroke-width="5" stroke-linecap="round"/>${kopf(192,42,.86,2,{b:-3,auf:1})}${[36,92,148,204].map((x,i)=>kopf(x,112,.62,i+1,{hinten:1})).join("")}${[8,64,120,176,232].map((x,i)=>kopf(x,146,.74,i+3,{hinten:1})).join("")}</svg>`};
const wellen=(n)=>[0,1,2].slice(0,n).map(i=>`<path d="M${152+i*18} ${78-i*13}q${16+i*8} ${22+i*13} 0 ${44+i*26}" fill="none" stroke="var(--a)" stroke-width="8" stroke-linecap="round"/>`).join("");
const gesicht=(m,n)=>`<svg viewBox="6 6 210 190" aria-hidden="true"><circle cx="78" cy="96" r="66" fill="#f0c9a5"/><path d="M100 34a66 66 0 0 1 0 124c24-30 24-92 0-124z" fill="#c98f63" opacity=".45"/><path d="M12 92C6 30 44 14 80 20c40-6 70 22 64 72-10-26-24-38-44-42-28 12-66 6-88 42z" fill="#3b2618"/><circle cx="56" cy="90" r="6"/><circle cx="102" cy="90" r="6"/>${m}${wellen(n)}</svg>`;
const LBILD={still:gesicht('<path d="M58 126h42" stroke="#1a1d21" stroke-width="6" stroke-linecap="round"/><path d="M72 172v-54a8 8 0 0 1 16 0v54z" fill="#e8b48c" stroke="#9a6238" stroke-width="3"/><path d="M52 190c0-26 10-30 28-30s30 8 30 30z" fill="#e8b48c" stroke="#9a6238" stroke-width="3"/>',0),fluestern:gesicht('<ellipse cx="80" cy="126" rx="9" ry="7" fill="#7a2020"/>',1),reden:gesicht('<path d="M54 116h50q-4 32-25 32t-25-32z" fill="#7a2020"/><path d="M58 116h42l-3 8H61z" fill="#fff"/>',3)};
const lampe=(y,f,an)=>`<circle cx="60" cy="${y}" r="31" fill="${an?f:"#39404a"}"/>${an?`<circle cx="60" cy="${y}" r="37" fill="none" stroke="${f}" stroke-width="4" opacity=".55"/><path d="M40 ${y-10}a22 22 0 0 1 18-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`:""}`;
const ampel=()=>`<svg viewBox="0 0 120 270" aria-hidden="true"><rect x="8" y="4" width="104" height="250" rx="22" fill="#1a1d21"/><path d="M90 4a22 22 0 0 1 22 22v206a22 22 0 0 1-22 22z" fill="#000" opacity=".35"/><rect x="48" y="254" width="24" height="16" fill="#5b6470"/>${lampe(52,"#e5322b",z.ampel==="rot")}${lampe(130,"#f6b51e",z.ampel==="gelb")}${lampe(208,"#2fae58",z.ampel==="gruen")}</svg>`;
function scheibe(q){const a=q*2*Math.PI,x=100-80*Math.sin(a),y=100-80*Math.cos(a);return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#fff" stroke="var(--d)" stroke-width="6"/>${q>=.999?`<circle cx="100" cy="100" r="80" fill="var(--a)"/>`:q>0?`<path d="M100 100V20A80 80 0 ${q>.5?1:0} 0 ${x.toFixed(1)} ${y.toFixed(1)}z" fill="var(--a)"/>`:""}${[...Array(12)].map((_,i)=>`<path d="M100 6v${i%3?8:14}" stroke="var(--d)" stroke-width="4" transform="rotate(${i*30} 100 100)"/>`).join("")}<circle cx="100" cy="100" r="9" fill="var(--d)"/></svg>`}

// ---------- Stand laden und speichern ----------
const eigen = (id) => id.startsWith("vorlage-");
function lese(id) {
  const x = S.beamer[id]; let r;
  if (x) r = { ...START, ...structuredClone(x) };
  else { // Neue Lektion: Werkzeuge und Klassengrösse von der zuletzt benutzten Lektion dieser Klasse
    const kid = S.lektionen[id]?.klasseId, alt = Object.entries(S.beamer).filter(([i, b]) => !eigen(i) && b.klasseId === kid).sort((a, b) => (b[1].zeit || 0) - (a[1].zeit || 0))[0]?.[1];
    r = { ...START, ...(alt ? { wz: [...alt.wz], ton: alt.ton, anz: alt.anz, gr: alt.gr } : {}) };
    const p = S.lektionen[id]?.phasen?.[0]; if (p) r = { ...r, ...ausPhase(p, 0) };
  }
  if (!Array.isArray(r.wz)) r.wz = []; r.wz = r.wz.filter(w => WZ[w]).slice(0, 4); if (!AMP[r.ampel]) r.ampel = "gruen"; if (!SOZ[r.soz]) r.soz = "plenum"; if (!LAUT[r.laut]) r.laut = "reden"; r.feld = String(r.feld || ""); r.feldGr = klemm(+r.feldGr || 2, 1, 4);
  if (r.ende && Date.now() - r.ende > 36e5) { r.ende = 0; r.rest = r.dauer; } // von einer früheren Stunde
  return r;
}
let warte = 0, offen = false, mitZuletzt = "", stempel = 0;
const meine = new Set(); // Zeitstempel der eigenen Speicherungen: ihre verspätete Rückmeldung darf neuere Klicks nicht überschreiben
// Was davon auf den Geräten der Klasse stehen kann: [Teil, Folie oder Seite]
function mitWert() {
  if (z.mat === "auftrag") return [window.__UN.eintraege(lid).find(e => e.eigen && e.phase === z.phase && e.art === "auftrag")?.ref || "", 0];
  if (!/^[me]:/.test(z.mat)) return ["", 0]; const s = sorte(); return [z.mat, s === "folien" || s === "pdf" ? z.folie : 0];
}
function merke(spaet) {
  const id = lid; offen = true; clearTimeout(warte); status("Wird gespeichert …");
  const vor = S.beamer[id], tu = async () => { try { if (window.__UN.mitAn(id)) { const w = mitWert(), k = JSON.stringify([id, w]); if (k !== mitZuletzt || !vor || vor.mat !== z.mat || vor.folie !== z.folie || vor.phase !== z.phase) { mitZuletzt = k; window.__UN.mitSenden(id, ...w); } } const d = Object.fromEntries(NUR.map(k => [k, z[k]])); offen = false; stempel = Math.max(stempel + 1, Date.now()); meine.add(stempel); if (meine.size > 60) meine.delete(meine.values().next().value); await speichern("beamer", id, { ...d, klasseId: S.lektionen[id]?.klasseId || "", zeit: stempel }); if (id === lid) status("Gespeichert um " + uhr(new Date())); } catch (e) { console.warn(e); status("Nicht gespeichert: " + P.fehlerText(e)); } };
  if (spaet) warte = setTimeout(tu, 500); else return tu();
}
const rest = () => z.ende ? Math.max(0, Math.ceil((z.ende - Date.now()) / 1000)) : z.rest;
let warUm = true;

// ---------- Inhalt aus der Lektion ----------
const phasen = () => S.lektionen[lid]?.phasen || [];
function ausPhase(p, i) {
  const s = String(p.sozialform || "").toLowerCase(), soz = /einzel/.test(s) ? "einzel" : /partner|tandem|zu zweit/.test(s) ? "partner" : /grupp|station|mannschaft|halbklasse|posten/.test(s) ? "gruppe" : "plenum", d = klemm(Math.round(+p.minuten) || 5, 1, 99) * 60;
  return { phase: i, dauer: d, rest: d, ende: 0, soz, laut: soz === "einzel" ? "still" : soz === "plenum" ? "reden" : "fluestern" };
}
// Alles, was sich gross zeigen lässt. Präparation und Methoden sind nur für die Lehrperson.
function auswahl() {
  const r = [["", "Nur Werkzeuge"], ["auftrag", "Auftrag der Phase"]];
  for (const m of liste("material", m => m.lektionId === lid && !P.NUR_LP.has(m.art) && (m.inhalt || m.datei)).sort((a, b) => (a.erstellt || 0) - (b.erstellt || 0))) {
    r.push(["m:" + m.id, m.titel || "Material"]);
    let n = 0; for (const x of [...(m.inhalt?.abschnitte || []), ...(m.inhalt?.folien || [])]) if (x.video && M.ID_RE.test(x.video)) r.push(["v:" + x.video, `▶ ${x.titel || x.text || `Video ${++n} aus ${m.titel}`}`]);
  }
  for (const t of S.unterricht[lid]?.teile || []) if (t.text || t.titel) r.push(["e:" + t.id, t.titel || "Auftrag"]);
  if (window.__UN.link(lid)) r.push(["qr", "QR-Code"]);
  if (G && P.zusatz("gruppen")) r.push(["gruppen", "Gruppen"]);
  r.push(["text", "Eigener Text"]); return r;
}
const matVon = () => z.mat.startsWith("m:") ? S.material[z.mat.slice(2)] : null;
function sorte() { // wie lässt sich das Material bedienen?
  const m = matVon(); if (z.mat.startsWith("v:")) return "video"; if (!m) return "";
  if (m.datei) return m.datei.typ === "pdf" ? "pdf" : m.datei.typ; return m.art === "praesentation" ? "folien" : "blatt";
}
const seitenZahl = () => { const m = matVon(), s = sorte(); return s === "folien" ? (m.inhalt.folien || []).length + 1 : s === "pdf" ? m.datei.seiten.length : 1; };
function links() {
  const m = matVon(), r = []; for (const x of [...(m?.inhalt?.abschnitte || []), ...(m?.inhalt?.folien || [])]) if (M.urlOk(x.url)) r.push([x.url.trim(), x.text && x.typ ? x.text : x.titel || x.url]);
  const t = z.mat.startsWith("e:") && (S.unterricht[lid]?.teile || []).find(t => t.id === z.mat.slice(2)); if (t && M.urlOk(t.url)) r.push([t.url.trim(), t.titel || t.url]);
  if (z.mat === "text") for (const u of z.text.match(/https:\/\/[^\s"<>]+/g) || []) r.push([u, u.replace(/^https:\/\/(www\.)?/, "").slice(0, 40)]);
  if (z.feldAn) for (const u of z.feld.match(/https:\/\/[^\s"<>]+/g) || []) r.push([u, u.replace(/^https:\/\/(www\.)?/, "").slice(0, 40)]);
  return r;
}

// ---------- Oberfläche ----------
const CSS = `:host{color-scheme:light;--ink:#1a1d21;--grau:#5b6470;--linie:#c7ccd1;--titel:Fraunces,Georgia,serif}[hidden]{display:none!important}
*{box-sizing:border-box;min-width:0}
#be{position:fixed;inset:0;z-index:1;background:#fff;color:var(--ink);font:18px/1.4 "Source Sans 3",Carlito,sans-serif;display:flex;flex-direction:column;overflow:hidden}
h1,h2,p,ul,ol{margin:0;padding:0}ul,ol{list-style:none}button,input,select,textarea{font:inherit;color:inherit}
#schirm{flex:1;min-height:0;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) 31%;background:var(--t)}
header{grid-column:1/-1;display:flex;align-items:center;gap:2vw;padding:1.1vh 2vw;background:#fff;border-bottom:3px solid var(--a)}
header h1{font:700 clamp(18px,2.1vw,38px)/1.1 var(--titel);color:var(--d);white-space:nowrap}
#ablauf{flex:1;display:flex;gap:5px}#ablauf li{flex:1;text-align:center;padding:.5vh .5vw;font-size:clamp(13px,1.35vw,25px);background:var(--t);color:var(--d);border-radius:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ablauf li.war{background:var(--l)}#ablauf li.an{background:var(--d);color:#fff;font-weight:700}
header img{width:clamp(70px,8vw,150px);margin-left:auto}
#feld{grid-column:1/-1;background:#fff;border-top:3px solid var(--a);color:var(--d);padding:1.6vh 2vw;max-height:42vh;overflow:hidden;white-space:pre-line;overflow-wrap:anywhere;font-weight:600;line-height:1.25}
#schirm.nurfeld{grid-template:auto minmax(0,1fr)/1fr}.nurfeld #feld{max-height:none;border-top:0;display:flex;align-items:center;justify-content:center;text-align:center}
#mat{background:#fff;position:relative;container-type:size;overflow:hidden}
#mat>div{position:absolute;inset:0;padding:5cqh 5cqw;display:flex;flex-direction:column;font-size:max(15px,min(3.1cqw,5.2cqh))}
#mat h2{font:700 1.75em/1.1 var(--titel);color:var(--d);margin-bottom:.5em}
.auftrag{counter-reset:n;display:grid;gap:.7em;font-size:1.35em;line-height:1.25}.auftrag li{counter-increment:n;padding-left:1.7em;position:relative}.auftrag li::before{content:counter(n);position:absolute;left:0;font:700 1.15em/1 var(--titel);color:var(--a)}
.qr{align-items:center;justify-content:center;text-align:center}.qr svg{height:66cqh;max-width:80cqw}
#blaettern{position:absolute;right:2cqw;bottom:2.4cqh;font-size:max(14px,2cqw);color:var(--grau)}
#rail{display:grid;gap:3px;grid-auto-rows:minmax(0,1fr);min-height:0;padding-left:3px}
.wz{container-type:size;background:var(--t);overflow:hidden;position:relative}.wz:nth-child(even){background:var(--l)}
.wz>div{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:5cqw;padding:4cqh 5cqw}
.wz svg{--r:1;height:min(92cqh,calc(42cqw / var(--r)));aspect-ratio:var(--r);flex:none}.sozial svg{--r:1.333}.laut svg{--r:1.105}.ampel svg{--r:.444}.wz .gross{font:700 min(15cqw,34cqh)/1.15 var(--titel);color:var(--d)}.wz .klein{font-size:max(15px,min(6.2cqw,17cqh));line-height:1.2}
.spalte{flex-direction:column;gap:2cqh!important;text-align:center}
.timer .gross{font-size:min(16.5cqw,46cqh);font-variant-numeric:tabular-nums}.um{background:#b3261e!important}.um *{color:#fff!important}
.ampel .gross{font-size:min(11cqw,25cqh)}
.liste{justify-content:flex-start!important}.liste ul{font-size:max(15px,min(7cqw,13cqh));line-height:1.35}.liste li::before{content:"";display:inline-block;width:.6em;height:.6em;border:2px solid var(--a);margin-right:.5em}
.gruppen{display:flex;flex-wrap:wrap;gap:1.5cqh 2cqw;justify-content:center;font-size:max(13px,min(6cqw,12.5cqh))}.gruppen span{background:#fff;padding:.15em .55em;border-radius:3px;font-variant-numeric:tabular-nums}.gruppen b{color:var(--a)}
${G ? G.CSS : ""}#mat .gr-r{flex:1;min-height:0;align-content:start}
.wz.qrw svg{height:min(92cqh,80cqw)}
#schirm.ohnemat{grid-template-columns:1fr}.ohnemat #mat{display:none}.ohnemat #rail{grid-template-columns:repeat(2,minmax(0,1fr));padding:0}.ohnemat #rail.n1{grid-template-columns:1fr}.ohnemat #rail.n3 .wz:first-child{grid-row:span 2}
#schirm.ohnewz{grid-template-columns:1fr}.ohnewz #rail{display:none}
#steuer{flex:none;background:#1a1d21;color:#fff;padding:10px 16px 12px;display:grid;gap:8px;max-height:46vh;overflow:auto;font-size:16px}
#steuer .z{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#steuer .z>b{width:92px;font-weight:600;color:#c7ccd1}
#steuer button,#steuer select,#steuer input,#steuer textarea{min-height:44px;border:1.5px solid #6b7480;background:#2a2f36;color:#fff;border-radius:4px;padding:4px 13px}#steuer button{cursor:pointer}
#steuer button[aria-pressed=true]{background:#fff;color:#1a1d21;border-color:#fff;font-weight:700}#steuer input[type=number]{width:74px}#steuer textarea{flex:1 1 240px;height:44px;padding-top:9px}
#steuer label{display:flex;align-items:center;gap:6px}#sagt{color:#ffd9a0;min-height:1.3em}
button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #7cc4e8;outline-offset:2px}
#zeigen{position:fixed;right:12px;bottom:12px;min-height:44px;padding:0 16px;border:0;border-radius:4px;background:#1a1d21;color:#fff;cursor:pointer;opacity:0;transition:opacity .2s}#be.maus #zeigen,#zeigen:focus-visible{opacity:1}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media(max-width:760px){#be{overflow:auto;display:block}#schirm,#schirm.ohnemat{display:block}header{flex-wrap:wrap;padding:10px 16px}#ablauf{order:3;flex:1 0 100%}#mat{height:62vw;min-height:300px}#rail,.ohnemat #rail{grid-template-columns:1fr;grid-auto-rows:190px;padding:3px 0 0}#steuer{max-height:none}#steuer .z>b{width:100%}}

#mat>.rahmen{padding:0}#mat iframe{border:0;width:100%;height:100%;display:block;background:#fff}
#mat>.seite{padding:0;display:block;overflow:auto;background:#dfe3e7;scrollbar-width:none}.seite img{display:block;width:100%;height:auto;margin:0 auto}.seite.ganz{overflow:hidden}.seite.ganz img{width:100%;height:100%;object-fit:contain}
#mat>.film{padding:0;background:#000}.film video{width:100%;height:100%;object-fit:contain}
.gtext{white-space:pre-line;font-size:1.5em;line-height:1.3;overflow:hidden}.gtext.lang{font-size:1.1em}.gtext.riesig{font-size:2.1em}.adr{font-size:.9em;color:var(--grau);overflow-wrap:anywhere;margin-top:1em}
#blaettern{background:rgb(255 255 255/.85);padding:.1em .5em;border-radius:3px}
#be.fern{position:static;overflow:visible;display:block}.fern #steuer{max-height:none;border-radius:8px}
#steuer a{color:#fff}#steuer a.kn{min-height:44px;display:inline-flex;align-items:center;border:1.5px solid #6b7480;border-radius:4px;padding:4px 13px;text-decoration:none;max-width:280px;overflow:hidden}
#steuer button{max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#steuer .z>.z{flex:1 1 0}#steuer .z>span.breit{flex:0 1 auto}
.fern #steuer{padding:8px 12px;gap:5px 18px;font-size:14px;display:flex;flex-wrap:wrap}.fern #steuer>.z{flex:1 1 100%}.fern #steuer>.unten{flex:0 1 auto}.fern #steuer>.unten>b{width:auto;min-width:78px}.fern #feld-ein{height:40px!important}.fern #steuer .z{gap:5px}.fern #steuer .z>b{width:78px}.fern #steuer button,.fern #steuer select,.fern #steuer input,.fern #steuer textarea,.fern #steuer a.kn{min-height:40px;padding:3px 10px}.fern #s-mehr{column-gap:18px!important}.fern #s-mehr>.kurz{flex:0 1 auto!important}.fern #s-mehr>.kurz>b{width:auto;min-width:78px}
@media(pointer:fine){.fern #steuer button,.fern #steuer select,.fern #steuer input,.fern #steuer a.kn{min-height:32px}}
@media(max-width:640px){.fern #steuer .z>b,.fern #s-mehr>.kurz>b,.fern #steuer>.unten>b{width:62px;min-width:62px;font-size:12px}.fern #steuer .z>b:empty{display:none}}
#steuer:not(.auf) .nurmehr{display:none}#steuer .mehrzeile button{background:none;border-style:dashed}`;
const FERTIG = `<div id="be"><div id="schirm"><header><h1 id="titel"></h1><ol id="ablauf"></ol><img id="logo" alt="Logo der Schule"></header><main id="mat" aria-live="polite"></main><section id="rail" aria-label="Werkzeuge"></section><div id="feld" aria-live="polite" hidden></div></div>
<section id="steuer" aria-label="Steuerung der Lehrperson"><div class="z" id="z-phase"><b>Phase</b><span class="z" id="s-phase"></span></div><div class="z"><b>Zeigen</b><span class="z" id="s-mat"></span></div><div class="z" id="s-mehr"></div><div class="z mehrzeile"><button id="mehr-auf" aria-expanded="false">Mehr: Textfeld, Werkzeuge, Vorlagen</button></div><div class="z nurmehr"><b>Textfeld</b><span class="z"><textarea id="feld-ein" placeholder="Text für die Klasse, erscheint unten auf dem Beamer" aria-label="Textfeld auf dem Beamer" style="height:66px"></textarea><span class="z breit" id="s-feld"></span></span></div><div class="z" id="z-blatt"><b></b><span class="z" id="s-blatt"></span></div><div class="z nurmehr"><b>Werkzeuge</b><span class="z" id="s-wz"></span></div>
<div class="z unten nurmehr"><b>Vorlagen</b><span class="z" id="s-vor"></span></div>
<div class="z unten"><b>Ansicht</b><span class="z"><button id="voll">Vollbild</button><button id="weg">Steuerung ausblenden (H)</button><a class="kn" id="heim">Zurück zur Planung</a><span id="sagt" role="status">Wird automatisch gespeichert.</span></span></div></section><button id="zeigen">Steuerung zeigen (H)</button></div>`;
const host = document.createElement("div"); host.id = "beamer-host";
const wurzel = host.attachShadow({ mode: "open" }); wurzel.innerHTML = `<style>${CSS}</style>${FERTIG}`;
const $ = (i) => wurzel.getElementById(i);
const status = (t) => { $("sagt").textContent = t; };
if (!document.getElementById("be-schrift")) { const l = document.createElement("link"); l.id = "be-schrift"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Source+Sans+3:wght@400;600;700&display=swap"; document.head.append(l); }
const zeit = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`, uhr = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const WHTML = {
  timer: () => { const r = rest(); return r ? `${scheibe(z.dauer ? Math.min(1, r / z.dauer) : 0)}<div class="gross">${zeit(r)}</div>` : `<div class="gross">Zeit ist um</div>`; },
  ampel: () => `${ampel()}<div><p class="gross">${AMP[z.ampel][0]}</p><p class="klein">${AMP[z.ampel][1]}</p></div>`,
  sozial: () => `${BILD[z.soz]}<p class="klein"><b>${SOZ[z.soz]}</b></p>`, laut: () => `${LBILD[z.laut]}<p class="klein"><b>${LAUT[z.laut][0]}</b><br>${LAUT[z.laut][1]}</p>`,
  uhr: () => `<p class="gross">${uhr(new Date())}</p>${z.wz.includes("timer") || z.ende ? `<p class="klein">${rest() ? `${esc(phasen()[z.phase]?.phase || "Der Timer")} endet um <b>${uhr(new Date(Date.now() + rest() * 1000))}</b>` : "Die Zeit ist um."}</p>` : ""}`,
  brauchst: () => `<div><p class="klein"><b>Das brauchst du</b></p><ul>${zeilen(z.brauchst).slice(0, 6).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`,
  abgaben: () => z.abg == null ? `<p class="klein">Noch nicht gezählt</p>` : `<p class="gross">${+z.abg}</p><p class="klein">${+z.abg === 1 ? "Arbeitsblatt" : "Arbeitsblätter"} abgegeben</p>`,
  zufall: () => !z.zufall ? `<p class="klein">Noch nichts gezogen</p>` : z.zufall.nr ? `<p class="klein">Nummer</p><p class="gross">${+z.zufall.nr}</p>` : `<div class="gruppen">${(z.zufall.gr || []).map((g, i) => `<span><b>${String.fromCharCode(65 + i)}</b> ${esc(g)}</span>`).join("")}</div>`,
  qrw: () => window.__UN.qrSvg(lid) || `<p class="klein">Zuerst im Tab «3 Unterricht» den QR-Code erstellen</p>`,
  ziel: () => window.__KZ ? window.__KZ.beamer(S.lektionen[lid]?.klasseId) : "",
  notiz: () => `<p class="gross" style="font-size:max(16px,min(9cqw,17cqh));line-height:1.2;white-space:pre-line">${esc(z.notiz)}</p>` };
const zeilen = (t) => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
const SPALTE = new Set(["uhr", "abgaben", "zufall", "notiz", "ziel"]);
function werkzeug(w) { const e = $("w-" + w); if (!e) return; e.firstChild.innerHTML = WHTML[w](); if (w === "timer") e.classList.toggle("um", !rest()); }

// Textfeld: Band unter Material und Werkzeugen. Zu langer Text wird kleiner, bis er Platz hat.
const feldDa = () => z.feldAn && !!z.feld.trim();
function feld() {
  if (!ganz) return; const e = $("feld"), da = feldDa(); e.hidden = !da; $("schirm").className = (z.mat ? "" : "ohnemat ") + (z.wz.length ? "" : "ohnewz ") + (da && !z.mat && !z.wz.length ? "nurfeld" : ""); if (!da) return;
  e.textContent = z.feld.trim(); let g = Math.max(17, Math.min(innerWidth, innerHeight * 1.8) * [0, .018, .027, .038, .055][z.feldGr] * ($("schirm").classList.contains("nurfeld") ? 1.6 : 1)); e.style.fontSize = g + "px";
  for (let i = 0; i < 30 && g > 14 && e.scrollHeight > e.clientHeight + 1; i++) e.style.fontSize = (g *= .93) + "px";
}
addEventListener("resize", () => { if (ganz && host.isConnected && lid) { feld(); if (z.mat === "gruppen") material(); } });

// ---------- Material auf dem Schirm ----------
const LENKER = `<style>nav{display:none!important}html{scrollbar-width:none}html,body{background:#dfe3e7!important}</style><script>(function(){var s=document.querySelectorAll("section"),folien=FOLIEN;function an(d){if(folien){s.forEach(function(x,k){x.classList.toggle("an",k===d.folie)});return}
var W=document.documentElement.clientWidth||innerWidth;document.body.style.zoom=Math.max(.6,Math.min(3,W/860))*d.zoom;var h=innerHeight*.8,max=Math.max(0,Math.ceil((document.documentElement.scrollHeight-innerHeight)/h));scrollTo(0,d.y*h);if(d.y>max)parent.postMessage({be:"max",y:max},"*")}
addEventListener("message",function(e){if(e.source===parent&&e.data&&e.data.be==="an")an(e.data)});
if(folien)document.addEventListener("keydown",function(e){e.stopImmediatePropagation()},true);
document.addEventListener("keydown",function(e){parent.postMessage({be:"taste",k:e.key},"*")},true);document.addEventListener("change",function(e){e.target.blur()});parent.postMessage({be:"da"},"*")})()</script>`;
const kidJetzt = () => S.lektionen[lid]?.klasseId;
let gezeigt = "", rahmen = null, lauf = 0;
const kreuze = {}; // Kreuze in Tabellen pro Lektion und Material, nur bis das Fenster zugeht
const schieb = () => rahmen?.contentWindow?.postMessage({ be: "an", folie: z.folie, y: z.y, zoom: z.zoom }, "*");
async function material() {
  const m = matVon(), s = sorte(), box = $("mat"), schl = JSON.stringify([lid, z.mat, s === "pdf" ? [z.folie, z.zoom] : 0, m ? m.inhalt || m.datei : 0, z.mat === "auftrag" ? [z.phase, phasen()[z.phase], S.unterricht[lid]?.teile] : z.mat.startsWith("e:") ? S.unterricht[lid]?.teile : 0, z.mat === "text" ? [z.text, !!z.stopp] : 0, z.mat === "gruppen" && G ? [z.grup, G.namen(kidJetzt()), $("mat").clientWidth, $("mat").clientHeight] : 0]);
  if (schl === gezeigt) { nachfuehren(); return; }
  gezeigt = schl; const n = ++lauf; rahmen = null;
  if (s === "folien" || s === "blatt") {
    box.innerHTML = `<div><p>Wird geladen …</p></div>`;
    let html; try { html = await (await K.exporte.html({ id: z.mat.slice(2), ...m })).text(); } catch (e) { if (n === lauf) box.innerHTML = `<div><p>${esc(P.fehlerText(e))}</p></div>`; return; }
    if (n !== lauf) return; const f = document.createElement("iframe"); f.title = m.titel || "Material"; f.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox"); f.srcdoc = html.replace(/<\/body>(?![\s\S]*<\/body>)/, () => LENKER.replace("FOLIEN", s === "folien") + "</body>");
    const d = document.createElement("div"); d.className = "rahmen"; d.append(f); box.replaceChildren(d); rahmen = f; if (s === "folien") zaehler(); return;
  }
  if (s === "pdf" || s === "bild") { const p = m.datei.seiten[klemm(z.folie, 0, m.datei.seiten.length - 1)], breit = z.zoom > 1; box.innerHTML = `<div class="seite${breit ? "" : " ganz"}">${p && M.ID_RE.test(p.id) ? `<img src="${M.url(p.id)}" alt="${esc(m.titel)}" style="${breit ? `width:${Math.min(100, z.zoom * 100 - 50)}%` : ""}">` : ""}</div>`; box.querySelector("img")?.addEventListener("load", nachfuehren); if (s === "pdf") zaehler(); nachfuehren(); return; }
  if (s === "video") { const v = z.mat.startsWith("v:") ? z.mat.slice(2) : m.datei.video; box.innerHTML = `<div class="film">${M.ID_RE.test(v) ? `<video src="${M.url(v)}" controls playsinline preload="auto"></video>` : ""}</div>`; nachfuehren(); return; }
  if (z.mat === "qr") { box.innerHTML = `<div class="qr">${window.__UN.qrSvg(lid)}<p><b>Scanne den Code</b></p></div>`; return; }
  if (z.mat === "gruppen" && G) {
    const a = z.grup && G.aufloesen(kidJetzt(), z.grup); box.innerHTML = a ? `<div><div class="gr-r">${G.karten(a.g)}</div></div>` : `<div><h2>Gruppen</h2><p class="gtext">Noch keine Gruppen eingeteilt.</p></div>`;
    if (a) requestAnimationFrame(() => { const e = box.querySelector(".gr-r"); if (e) G.passe(e, Math.min(box.clientWidth / 14, box.clientHeight / 10)); }); return;
  }
  if (z.mat === "auftrag") {
    const p = phasen()[z.phase], es = window.__UN.eintraege(lid).filter(e => e.eigen && e.phase === z.phase && e.art === "auftrag"), punkte = es.length ? es.flatMap(e => zeilen(e.text || e.titel)) : zeilen(p?.inhalt);
    box.innerHTML = `<div><h2>${esc(p?.phase || "Auftrag")}</h2>${punkte.length > 1 ? `<ol class="auftrag" ${punkte.length > 5 ? 'style="font-size:1em"' : ""}>${punkte.slice(0, 9).map(t => `<li>${esc(t.replace(/^(\d+[.)]|[-•])\s*/, ""))}</li>`).join("")}</ol>` : `<p class="gtext ${(punkte[0] || "").length > 260 ? "lang" : ""}">${esc(punkte[0] || "Für diese Phase ist kein Auftrag erfasst.")}</p>`}</div>`; return;
  }
  const t = z.mat.startsWith("e:") && (S.unterricht[lid]?.teile || []).find(t => t.id === z.mat.slice(2)), tx = t ? t.text || "" : z.mat === "text" ? z.text : "";
  box.innerHTML = z.mat ? `<div>${t ? `<h2>${esc(t.titel || "Auftrag")}</h2>` : ""}<p class="gtext ${tx.length > 260 ? "lang" : z.stopp && z.mat === "text" && tx.length < 130 ? "riesig" : ""}">${esc(tx || (t ? "" : z.mat === "text" ? "Text in der Steuerung eingeben" : "Dieses Material gibt es nicht mehr."))}</p>${t && M.urlOk(t.url) ? `<p class="adr">${esc(t.url)}</p>` : ""}</div>` : "";
}
function zaehler() { let e = $("blaettern"); if (!e) { e = document.createElement("span"); e.id = "blaettern"; $("mat").append(e); } e.textContent = `${z.folie + 1} / ${seitenZahl()}`; }
function nachfuehren() {
  const s = sorte(); if (rahmen) schieb(); if ((s === "folien" || s === "pdf") && $("mat").firstChild) zaehler();
  const p = $("mat").querySelector(".seite"); if (p) { const h = p.clientHeight * .8, max = Math.max(0, Math.ceil((p.scrollHeight - p.clientHeight) / (h || 1))); p.scrollTop = z.y * h; if (ganz && z.y > max && p.querySelector("img")?.complete) { z.y = max; merke(true); } }
  const v = $("mat").querySelector("video"); if (v && z.spielt && v.paused && !v.ended) v.play().catch(() => status("Zum Abspielen zuerst einmal in dieses Fenster klicken.")); if (v && !z.spielt && !v.paused) v.pause();
}
addEventListener("message", (ev) => {
  if (!rahmen || ev.source !== rahmen.contentWindow || !ev.data) return; const d = ev.data;
  if (d.was === "kreuze") { const k = lid + "|" + z.mat; if (d.x) kreuze[k] = d.x; else rahmen.contentWindow.postMessage({ kreuze: kreuze[k] || {} }, "*"); } else if (d.be === "da") schieb(); else if (d.be === "max" && ganz) { const y = klemm(+d.y || 0, 0, 500); if (y < z.y) { z.y = y; schieb(); merke(true); } } else if (d.be === "taste") taste(String(d.k));
});

// ---------- Steuerung ----------
const kn = (d, v, n, an) => `<button data-${d}="${esc(v)}"${an == null ? "" : ` aria-pressed="${!!an}"`}>${esc(n)}</button>`;
const vorlagen = () => Object.entries(S.beamer).filter(([i]) => eigen(i)).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name)));
function mehr() {
  const s = z.wz, r = [], [ref] = mitWert(), mi = window.__UN.mitStand(lid, ref);
  if (mi.da) r.push(["Geräte", kn("tu", "mit", mi.an ? "Mitschauen beenden" : "Mitschauen starten", mi.an) + (!mi.an ? "" : mi.e?.frei ? `<span>Zeigen «${esc(mi.e.titel)}»${mi.e.geaendert ? ", noch die ältere Fassung" : ""}</span>` + (mi.e.geaendert ? kn("tu", "mitfrei", "Änderung freigeben") : "") : `<span>Zeigen «Schau nach vorne»${mi.e ? `, «${esc(mi.e.titel)}» ist gesperrt` : ""}</span>${mi.e && !mi.e.fehlt ? kn("tu", "mitfrei", "Freigeben") : ""}`) + (P.heute() === S.lektionen[lid].datum ? "" : "<span>Die Lektion ist nicht auf heute datiert: Bis die Geräte Start oder Freigaben bemerken, vergeht bis zu 1 Minute.</span>")]);
  if (s.includes("timer") || s.includes("uhr")) r.push(["Timer", kn("tu", "start", z.ende && rest() ? "Pause" : "Start") + kn("tu", "minus", "−1 min") + kn("tu", "plus", "+1 min") + [1, 3, 5, 10, 15, 20].map(m => kn("min", m, m + " min")).join("") + kn("tu", "ton", "Ton am Schluss", z.ton)]);
  if (s.includes("ampel")) r.push(["Ampel", kn("ampel", "rot", "Rot", z.ampel === "rot") + kn("ampel", "gelb", "Gelb", z.ampel === "gelb") + kn("ampel", "gruen", "Grün", z.ampel === "gruen")]);
  if (s.includes("sozial")) r.push(["Sozialform", Object.entries(SOZ).map(([v, n]) => kn("soz", v, n, z.soz === v)).join("")]);
  if (s.includes("laut")) r.push(["Lautstärke", Object.entries(LAUT).map(([v, n]) => kn("laut", v, n[0], z.laut === v)).join("")]);
  if (s.includes("zufall")) r.push(["Zufall", `<label>Klasse <input type="number" id="anz" min="2" max="40" value="${+z.anz}"></label><label>Gruppengrösse <input type="number" id="gr" min="2" max="10" value="${+z.gr}"></label>` + kn("tu", "gruppen", "Gruppen bilden") + kn("tu", "nummer", "Nummer ziehen")]);
  if (s.includes("abgaben")) r.push(["Abgaben", kn("tu", "zaehlen", "Abgaben zählen")]);
  if (s.includes("brauchst")) r.push(["Material", `<textarea id="brauchst" placeholder="Eine Sache pro Zeile" aria-label="Das brauchst du, eine Sache pro Zeile">${esc(z.brauchst)}</textarea>`]);
  if (s.includes("notiz")) r.push(["Notiz", `<textarea id="notiz" aria-label="Notiz">${esc(z.notiz)}</textarea>`]);
  if (z.mat === "gruppen" && G) { const n = G.namen(kidJetzt()).length, a = z.grup?.art, fremd = z.grup?.k && !G.aufloesen(kidJetzt(), z.grup).namen;
    r.push(["Gruppen", G.GR.map(x => kn("grup", "g" + x, x + " Gruppen", a === "g" + x)).join("") + G.TE.map(x => kn("grup", "t" + x, x + "er-Teams", a === "t" + x)).join("") + (a ? kn("grup", a, "Nochmals mischen") : "")]);
    r.push(n ? ["Anwesend", `<span>${G.gefragt(kidJetzt(), lid) ? `${n - G.fehlt(kidJetzt(), lid).size} von ${n} sind da` : "Beim ersten Einteilen fragt die App, wer fehlt."}</span>` + kn("tu", "wer", "Wer fehlt?") + (fremd ? "<span>Die Namensliste wurde geändert. Mische nochmals.</span>" : "")] : ["Klasse", `<label>Anzahl <input type="number" id="anz" min="2" max="40" value="${+z.anz}"></label><span>Ohne Spitznamen (Klasse → Gruppen) stehen hier Nummern.</span>`]); }
  if (z.mat === "text") r.push(["Text", `<textarea id="text" placeholder="Text oder Link (https://…)" aria-label="Eigener Text" style="height:88px">${esc(z.text)}</textarea>`]);
  $("s-mehr").innerHTML = r.map(([n, h]) => `<div class="z ${/^(Ampel|Lautstärke|Sozialform|Geräte|Zufall)$/.test(n) ? "kurz" : ""}" style="flex:1 1 100%"><b>${n}</b><span class="z">${h}</span></div>`).join("");
}
const tippt = () => /^(brauchst|notiz|text|anz|gr)$/.test(wurzel.activeElement?.id || "");
function alles() {
  const l = S.lektionen[lid]; if (!l) return; const d = window.__D.design({ art: "praeparation", lektionId: lid }), st = wurzel.host.style, akt = wurzel.activeElement, spur = akt && akt.closest?.("#steuer") && [...akt.getAttributeNames()].find(n => n.startsWith("data-")), wert = spur && akt.getAttribute(spur);
  for (const [k, v] of [["--a", d.accent], ["--d", d.dark], ["--t", d.tint], ["--l", d.tintLine]]) st.setProperty(k, "#" + v);
  const ph = phasen(), m = auswahl(), s = sorte(); z.folie = klemm(z.folie | 0, 0, seitenZahl() - 1);
  $("titel").textContent = l.titel || themaVon(l)?.titel || "Lektion"; const lg = $("logo"); const lo = window.__SCH.logo(); if (lo && ganz) { const sr = "data:image/png;base64," + lo.grau; if (lg.src !== sr) lg.src = sr; } else lg.hidden = true;
  if (ganz) {
    $("ablauf").innerHTML = ph.map((p, i) => `<li class="${i === z.phase ? "an" : i < z.phase ? "war" : ""}"${i === z.phase ? ' aria-current="step"' : ""}>${esc(p.phase || "Phase")}</li>`).join("");
    feld(); material();
    $("rail").className = "n" + z.wz.length; $("rail").innerHTML = z.wz.map(w => `<article class="wz ${w}" id="w-${w}"><div class="${SPALTE.has(w) ? "spalte" : w === "brauchst" ? "liste" : ""}"></div></article>`).join(""); z.wz.forEach(werkzeug);
  }
  $("z-phase").hidden = !ph.length; $("s-phase").innerHTML = ph.map((p, i) => kn("phase", i, `${p.phase || "Phase"} ${p.minuten || ""}′`, i === z.phase)).join("");
  $("s-mat").innerHTML = m.map(([v, n]) => kn("mat", v, n, z.mat === v)).join("");
  const ls = links(), b = s === "folien" || s === "pdf" ? kn("tu", "zurueck", s === "pdf" ? "← Seite" : "← Folie") + `<span>${z.folie + 1} von ${seitenZahl()}</span>` + kn("tu", "vor", s === "pdf" ? "Seite →" : "Folie →") : "", y = s === "blatt" || (s === "pdf" || s === "bild") && z.zoom > 1 ? kn("tu", "hoch", "↑ Hinauf") + kn("tu", "runter", "↓ Hinunter") : "", g = ["blatt", "pdf", "bild"].includes(s) ? kn("tu", "gross", "Grösser") + kn("tu", "klein", "Kleiner") : "";
  $("z-blatt").hidden = !(b || y || g || s === "video" || ls.length); $("s-blatt").innerHTML = b + y + g + (s === "video" ? kn("tu", "film", z.spielt ? "Pause" : "Abspielen") : "") + ls.map(([u, n]) => `<a class="kn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">↗ ${esc(n)}</a>`).join("");
  $("s-wz").innerHTML = Object.entries(WZ).filter(([v]) => v !== "ziel" || z.wz.includes(v) || P.zusatz("klassenziel")).map(([v, n]) => kn("wz", v, n, z.wz.includes(v))).join("");
  $("s-vor").innerHTML = vorlagen().map(([i, v]) => kn("vor", i, v.name || "Vorlage")).join("") + kn("tu", "vorlage", "Als Vorlage speichern") + (vorlagen().length ? kn("tu", "vorlagen", "Vorlagen löschen") : "");
  const fe = $("feld-ein"); if (wurzel.activeElement !== fe) fe.value = z.feld; $("s-feld").innerHTML = kn("tu", "feldan", z.feldAn ? "Sichtbar" : "Verborgen", z.feldAn) + kn("tu", "feldklein", "Schrift kleiner") + kn("tu", "feldgross", "Schrift grösser") + kn("tu", "feldleer", "Leeren");
  if (!tippt()) mehr();
  if (spur && !tippt()) wurzel.querySelector(`#steuer [${spur}="${CSS_ESC(wert)}"]`)?.focus();
}
const CSS_ESC = (s) => String(s).replace(/["\\]/g, "\\$&");
let ac; function gong() { if (!z.ton || !ac || !ganz) return; for (const [f, t] of [[660, 0], [880, .35], [660, .7]]) { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(.25, s); g.gain.exponentialRampToValueAtTime(.001, s + .6); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + .6); } }
const laeuft = () => !!z.ende && rest() > 0;
const stelle = (s, an = laeuft()) => { s = klemm(s, 0, 5940); z.rest = s; z.ende = an && s ? Date.now() + s * 1000 : 0; warUm = !s; };
const misch = (n) => { const a = [...Array(n).keys()].map(i => i + 1); for (let i = n - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TU = {
  start() { if (laeuft()) stelle(rest(), false); else stelle(rest() || z.dauer, true); }, plus() { const r = rest() + 60; z.dauer = Math.max(z.dauer, r); stelle(r); }, minus() { stelle(rest() - 60); }, ton() { z.ton = !z.ton; },
  feldan() { z.feldAn = !z.feldAn; }, feldklein() { z.feldGr = klemm(z.feldGr - 1, 1, 4); }, feldgross() { z.feldGr = klemm(z.feldGr + 1, 1, 4); }, feldleer() { z.feld = ""; $("feld-ein").value = ""; },
  vor() { z.folie = Math.min(seitenZahl() - 1, z.folie + 1); z.y = 0; }, zurueck() { z.folie = Math.max(0, z.folie - 1); z.y = 0; }, hoch() { z.y = Math.max(0, z.y - 1); }, runter() { z.y = Math.min(500, z.y + 1); },
  gross() { z.zoom = Math.min(sorte() === "blatt" ? 2 : 1.5, +(z.zoom + .25).toFixed(2)); }, klein() { z.zoom = Math.max(sorte() === "blatt" ? .5 : 1, +(z.zoom - .25).toFixed(2)); if (z.zoom <= 1 && sorte() !== "blatt") z.y = 0; },
  film() { z.spielt = !z.spielt; }, nummer() { z.zufall = { nr: 1 + Math.floor(Math.random() * z.anz) }; },
  gruppen() { const a = misch(z.anz), k = klemm(Math.floor(z.anz / z.gr), 1, 20), g = [...Array(k)].map(() => []); a.forEach((x, i) => g[i % k].push(x)); z.zufall = { gr: g.map(x => x.sort((p, q) => p - q).join(" ")) }; } };
let mitBusy = false;
const EXTRA = {
  vorlage() { dialog(`<h2>Als Vorlage speichern</h2><p>Gespeichert werden Werkzeuge, Timer, Notiz, «Das brauchst du» und die Gruppengrösse, nicht das Material der Lektion.</p><div class="feld"><label for="bv-n">Name</label><input id="bv-n" maxlength="60" placeholder="z. B. Werkstatt"></div>`, async (d) => { const n = d.querySelector("#bv-n").value.trim(); if (!n) return false; const alt = vorlagen().find(([, v]) => v.name === n)?.[0]; await speichern("beamer", alt || "vorlage-" + neueId(), { name: n, wz: z.wz, dauer: z.dauer, ton: z.ton, notiz: z.notiz, brauchst: z.brauchst, anz: z.anz, gr: z.gr, zeit: Date.now() }); status(`Vorlage «${n}» gespeichert.`); alles(); }); },
  vorlagen() { dialog(`<h2>Vorlagen löschen</h2>${vorlagen().map(([i, v]) => `<label style="display:flex;gap:8px;align-items:center;font-size:16px;color:inherit;min-height:40px"><input type="checkbox" value="${esc(i)}" style="width:22px;height:22px">${esc(v.name)}</label>`).join("")}`, async (d) => { for (const c of d.querySelectorAll("input:checked")) await P.loeschen("beamer", c.value); alles(); }, "Löschen"); },
  async mit() { if (mitBusy) return; mitBusy = true; status("Wird gesendet …"); const an = window.__UN.mitAn(lid); try { await window.__UN.mitSchalten(lid, ...mitWert()); mitZuletzt = ""; status(an ? "Mitschauen ist beendet." : "Die Geräte der Klasse schauen mit."); } catch (e) { status(e?.message || "Mitschauen hat nicht geklappt."); } finally { mitBusy = false; alles(); } },
  async mitfrei() { const [ref] = mitWert(); if (ref) { await window.__UN.mitFreigeben(lid, ref); alles(); } },
  wer() { G.wer(kidJetzt(), lid, alles, "Speichern"); },
  async zaehlen() { status("Wird gezählt …"); try { z.abg = await window.__UN.abgaben(lid); await merke(); alles(); } catch (e) { status(e?.message || "Zählen hat nicht geklappt."); } } };
$("steuer").addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b) return; try { ac ||= new AudioContext(); } catch { /* ohne Ton */ }
  const d = b.dataset; if (EXTRA[d.tu]) return EXTRA[d.tu]();
  if (d.grup) { const id = lid; return G.los(kidJetzt(), d.grup, id, +z.anz, (g) => { if (id !== lid) return; if (!g) return status("Es braucht mindestens zwei Personen."); z.grup = g; alles(); merke(); }); }
  if (d.tu) TU[d.tu](); else if (d.min) { z.dauer = d.min * 60; stelle(z.dauer); } else if (d.ampel) { z.ampel = d.ampel; z.stopp = null; } else if (d.soz) z.soz = d.soz; else if (d.laut) z.laut = d.laut; else if (d.mat != null) { z.mat = d.mat; z.stopp = null; z.folie = 0; z.y = 0; z.zoom = 1; z.spielt = false; if (d.mat === "gruppen") z.grup = G.letzte(kidJetzt()) || z.grup; }
  else if (d.phase) { Object.assign(z, ausPhase(phasen()[+d.phase], +d.phase)); warUm = false; }
  else if (d.vor) { const v = S.beamer[d.vor]; if (!v) return; for (const k of ["wz", "ton", "notiz", "brauchst", "anz", "gr"]) if (v[k] != null) z[k] = structuredClone(v[k]); z.dauer = +v.dauer || 600; stelle(z.dauer, false); }
  else if (d.wz) { if (z.wz.includes(d.wz)) z.wz = z.wz.filter(x => x !== d.wz); else if (z.wz.length >= 4) return status("Höchstens vier Werkzeuge gleichzeitig, sonst wird es zu klein. Schalte zuerst eines aus."); else z.wz.push(d.wz); }
  else return;
  alles(); merke();
});
$("steuer").addEventListener("input", (ev) => { const i = ev.target.id; if (i === "feld-ein") { z.feld = ev.target.value.slice(0, 2000); feld(); merke(true); } else if (["brauchst", "notiz", "text"].includes(i)) { z[i] = ev.target.value; if (i === "text") { if (ganz) material(); } else werkzeug(i); merke(true); } else if (i === "anz" || i === "gr") { const n = Math.round(+ev.target.value); if (n >= 2 && n <= (i === "anz" ? 40 : 10)) { z[i] = n; merke(true); } } });
const mehrAuf = (an) => { $("steuer").classList.toggle("auf", an); $("mehr-auf").setAttribute("aria-expanded", an); $("mehr-auf").textContent = an ? "Weniger" : "Mehr: Textfeld, Werkzeuge, Vorlagen"; };
$("mehr-auf").onclick = () => mehrAuf(!$("steuer").classList.contains("auf")); if (window.__allesAuf) mehrAuf(true);
const leiste = (an) => { $("steuer").hidden = !an; $("zeigen").hidden = an; };
$("weg").onclick = () => { try { ac ||= new AudioContext(); } catch { /* ohne Ton */ } leiste(false); }; $("zeigen").onclick = () => leiste(true);
$("voll").onclick = async () => { try { ac ||= new AudioContext(); } catch { /* ohne Ton */ } try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch { status("Vollbild ist hier nicht möglich. Nimm das Vollbild des Browsers."); } };
function taste(k) {
  if (k === "h" || k === "H") return leiste($("steuer").hidden); const s = sorte(), b = s === "folien" || s === "pdf";
  const t = b && ["ArrowRight", "PageDown"].includes(k) ? "vor" : b && ["ArrowLeft", "PageUp"].includes(k) ? "zurueck" : k === "ArrowDown" ? "runter" : k === "ArrowUp" ? "hoch" : ""; if (!t || !s) return; TU[t](); alles(); merke(true);
}
addEventListener("keydown", (ev) => { if (!ganz || !host.isConnected || document.getElementById("dlg").open || ev.metaKey || ev.ctrlKey || /^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(ev.composedPath()[0]?.tagName)) return; taste(ev.key); });
let mt; host.addEventListener("mousemove", () => { $("be").classList.add("maus"); clearTimeout(mt); mt = setTimeout(() => $("be").classList.remove("maus"), 2500); });
setInterval(() => { if (!host.isConnected || !lid) return; const r = rest(); if (z.ende && !r && !warUm) { warUm = true; gong(); alles(); return; } if (r) warUm = false; if (ganz) { if (z.ende) werkzeug("timer"); werkzeug("uhr"); if (z.wz.includes("ziel") && window.__KZ) window.__KZ.nachladen(S.lektionen[lid]?.klasseId, () => werkzeug("ziel")); } }, 250);

// ---------- Einhängen ----------
function setze(id, voll) { if (lid !== id) { if (offen && lid) { clearTimeout(warte); merke(); } offen = false; lid = id; z = lese(id); warUm = rest() === 0; gezeigt = ""; status("Wird automatisch gespeichert."); } ganz = voll; $("be").className = voll ? "" : "fern"; $("schirm").hidden = !voll; for (const i of ["voll", "weg", "heim"]) $(i).hidden = !voll; if (!voll) leiste(true); $("heim").href = "#l-" + id; }
let leer;
function vollbild(id) {
  if (!S.lektionen[id]) { host.remove(); leer ||= Object.assign(document.createElement("p"), { id: "be-leer" }); leer.innerHTML = P.bereit ? `Diese Lektion gibt es nicht mehr. <a href="#start">Zur Planung</a>` : "Daten werden geladen …"; document.body.append(leer); return; }
  leer?.remove(); if (host.parentNode !== document.body) { document.body.append(host); gezeigt = ""; }
  if (!S.beamer[id] && !P.bereit) { setze(id, true); lid = ""; return; } setze(id, true); alles();
}
// Nach jedem Neuzeichnen der App: Fernbedienung in den Platzhalter setzen
function nachRender() {
  leer?.remove(); const p = document.getElementById("be-platz"); if (!p) { if (host.isConnected) { host.remove(); if (offen) { clearTimeout(warte); merke(); } } return; }
  setze(p.dataset.lid, false); p.append(host); alles();
}
// Meldung der Datenbank: der andere Bildschirm hat etwas geändert
function neu() {
  if (!host.isConnected || !lid) { const r = P.route(); if (r.r === "beamer") vollbild(r.id); return; }
  if (offen || !S.beamer[lid]) return; if (meine.has(S.beamer[lid].zeit)) { alles(); return; }
  const n = lese(lid), a = JSON.stringify(NUR.map(k => z[k])); if (a === JSON.stringify(NUR.map(k => n[k]))) { alles(); return; }
  z = n; warUm = rest() === 0; alles();
}
const karte = (id) => `<section class="karte" id="un-beamer"><div class="reihe zwischen" style="margin-bottom:8px"><h2>Beamer</h2><div class="reihe"><a class="btn klein pri" href="${ADRESSE}#beamer-${esc(id)}" target="_blank" rel="noopener">Beamer in neuem Fenster öffnen</a><a class="btn klein" href="#beamer-${esc(id)}">In diesem Fenster zeigen</a>${window.__HILFE_LINK ? window.__HILFE_LINK("beamer") : ""}</div></div>
  <div id="be-platz" data-lid="${esc(id)}"></div></section>`;
// Aus der Live-Statistik: alle schauen nach vorne, die Aufgabe steht gross da. Nochmals = zurück zum Stand davor
function stopp(id, text) {
  if (lid !== id) return false;
  if (z.stopp && !text) { const { laeuft: an, ...v } = z.stopp; Object.assign(z, v); if (an) stelle(z.rest, true); z.stopp = null; }
  else {
    const vor = z.stopp || { mat: z.mat, folie: z.folie, y: z.y, zoom: z.zoom, text: z.text, ampel: z.ampel, laut: z.laut, soz: z.soz, wz: [...z.wz], laeuft: laeuft() };
    if (!z.stopp) stelle(rest(), false);
    Object.assign(z, { stopp: vor, mat: "text", text, ampel: "rot", laut: "still", soz: "plenum", folie: 0, y: 0, zoom: 1, spielt: false }); if (!z.wz.includes("ampel")) z.wz = [...z.wz.slice(0, 3), "ampel"];
  }
  alles(); merke(); return true;
}
const gestoppt = (id) => lid === id ? !!z.stopp : !!S.beamer[id]?.stopp;
window.__BE = { stopp, gestoppt, vollbild, nachRender, neu, karte };
}
