/* Stil-Pool für Unterlagen der Klasse (Retro, Schulheft-Kritzel, Comic, Blaupause), abgenommen von Alex am 22.12.2026.
   Farben, Schriften und Dekor pro Stil; Aufbau und Bausteine stehen in design.js. */
{
"use strict";
const { S, liste } = window.__P;
const A = window.__SCHRIFTEN || {};
// office: Systemschriften, damit Word und PowerPoint ohne Installation stimmen. web/pdf: eingebettete Schriften.
const STILE = {
  retro: { name: "Retro (Riso-Zeitung)", passt: "Technikgeschichte, Gesellschaft, Medien",
    paper: "F2EBDD", ink: "2B3FE0", grau: "2B3FE0", line: "2B3FE0", accent: "2B3FE0", dark: "2B3FE0", tint: "FF5A36", tintLine: "2B3FE0", merkInk: "17206F", thBg: "2B3FE0", thInk: "F2EBDD", titelInk: "2B3FE0", tBg: "2B3FE0", tInk: "F2EBDD", tSub: "F2EBDD", tLogo: "weiss", logo: "grau", gr: 11,
    F: { titel: "Arial Black", text: "Courier New", mono: "Courier New" }, web: { titel: "Bowlby One", text: "Space Mono" }, emb: { titel: ["bowlby", "bowlby"], text: ["space", "spaceB"] } },
  kritzel: { name: "Schulheft-Kritzel", passt: "Alltag, Sport, Sprache, Zusammenfassungen",
    paper: "FFFEF9", ink: "1F2F5C", grau: "1F2F5C", line: "1F2F5C", accent: "B3261E", dark: "B3261E", tint: "E6F6EA", tintLine: "26734D", merkInk: "1D5A3C", thBg: "FFE94D", thInk: "1F2F5C", titelInk: "1F2F5C", titelBg: "FFE94D", tBg: "FFFEF9", tInk: "1F2F5C", tSub: "B3261E", tLogo: "grau", logo: "grau", gr: 13,
    F: { titel: "Comic Sans MS", text: "Comic Sans MS", mono: "Courier New" }, web: { titel: "Caveat Brush", text: "Patrick Hand" }, emb: { titel: ["caveat", "caveat"], text: ["patrick", "patrick"] } },
  comic: { name: "Comic", passt: "Experimente, Sicherheit, 7. Klasse, Einstiege",
    paper: "FFFFFF", ink: "111111", grau: "333333", line: "111111", accent: "0B6DB7", dark: "0B6DB7", tint: "FFD21F", tintLine: "111111", merkInk: "111111", thBg: "111111", thInk: "FFFFFF", titelInk: "111111", titelBg: "FFD21F", tBg: "FFD21F", tInk: "111111", tSub: "111111", tLogo: "grau", logo: "grau", gr: 11.5,
    F: { titel: "Impact", text: "Trebuchet MS", mono: "Courier New" }, web: { titel: "Bangers", text: "Comic Neue" }, emb: { titel: ["bangers", "bangers"], text: ["comic", "comicB"] } },
  // Blatt hell (zum Beschreiben), Folien und Bildschirm dunkelblau
  blaupause: { name: "Blaupause (technisch)", passt: "Technisches Zeichnen, 3D-Druck, Informatik, Physik",
    paper: "FFFFFF", ink: "123F6D", grau: "1D5F9E", line: "123F6D", accent: "1D5F9E", dark: "123F6D", tint: "EAF3FB", tintLine: "123F6D", merkInk: "123F6D", thBg: "123F6D", thInk: "FFFFFF", titelInk: "123F6D", tBg: "123F6D", tInk: "FFFFFF", tSub: "BFE0FF", tLogo: "weiss", logo: "grau", gr: 11,
    F: { titel: "Consolas", text: "Consolas", mono: "Consolas" }, web: { titel: "IBM Plex Mono", text: "IBM Plex Mono" }, emb: { titel: ["plexB", "plexB"], text: ["plex", "plexB"] },
    dunkel: { paper: "123F6D", ink: "FFFFFF", grau: "BFE0FF", line: "BFE0FF", accent: "BFE0FF", dark: "FFFFFF", tint: "0E3357", tintLine: "BFE0FF", titelInk: "FFFFFF", logo: "weiss" } }
};
function kandidaten(fach, titel) {
  const f = String(fach || "").toLowerCase(), t = String(titel || "").toLowerCase();
  if (/geschichte|gesellschaft|früher|erfindung|werbung|social|fake|nachrichten|demokratie/.test(f + " " + t)) return ["retro", "kritzel"];
  if (/sicherheit|experiment|versuch|labor/.test(t)) return ["comic", "kritzel"];
  if (/sport|turnen|volleyball/.test(f)) return ["kritzel", "comic"];
  if (/mui|medien|informatik/.test(f)) return ["blaupause", "retro"];
  const farbe = window.__D.farbeAuto(fach, titel);
  return { technik: ["blaupause", "comic"], physik: ["blaupause", "comic"], chemie: ["comic", "kritzel"], biologie: ["kritzel", "comic"] }[farbe] || ["kritzel", "retro"];
}
// Vorschlag pro Thema: passend zum Fach, aber nicht gleich wie das Thema davor
function auto(tid, fach, titel) {
  const t = S.themen[tid]; if (!t) return kandidaten(fach, titel)[0];
  let davor = "";
  for (const x of liste("themen", y => y.klasseId === t.klasseId).sort((a, b) => (a.reihe || 0) - (b.reihe || 0) || String(a.id).localeCompare(String(b.id)))) {
    const k = kandidaten(fach, x.titel), s = x.stil ? x.stil : k[0] === davor ? k[1] : k[0];
    if (x.id === tid) return x.stil && !STILE[x.stil] ? k[0] : s;
    davor = s;
  }
  return kandidaten(fach, titel)[0];
}

// ---------- Dekor als Hintergrundbild (Word, PowerPoint, PDF, HTML-Folien) ----------
const bilder = {};
function deko(stil, art, bmm, hmm) {
  const key = [stil, art, bmm, hmm].join(); if (bilder[key]) return bilder[key];
  const c = document.createElement("canvas"), px = art === "dok" ? 5 : 4; c.width = Math.round(bmm * px); c.height = Math.round(hmm * px);
  const g = c.getContext("2d"), s = STILE[stil], hell = art === "dok"; g.scale(px, px);
  g.fillStyle = "#" + (art === "titel" ? s.tBg : hell || !s.dunkel ? s.paper : s.dunkel.paper); g.fillRect(0, 0, bmm, hmm);
  const punkte = (x, y, r, col, abst, p) => { g.fillStyle = col; for (let i = -r; i <= r; i += abst) for (let j = -r; j <= r; j += abst) if (i * i + j * j < r * r) { g.beginPath(); g.arc(x + i, y + j, p, 0, 7); g.fill(); } };
  const raster = (a, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = a; x < bmm; x += a) { g.moveTo(x, 0); g.lineTo(x, hmm); } for (let y = a; y < hmm; y += a) { g.moveTo(0, y); g.lineTo(bmm, y); } g.stroke(); };
  if (stil === "retro") {
    if (art === "titel") punkte(bmm * 0.86, hmm * 0.3, hmm * 0.36, "#FF5A36", 5, 1.75);
    else if (hell) punkte(bmm - 5, 39, 11.5, "#FF5A36", 3, 1);
    else punkte(bmm - 6, 4, 32, "#FF5A36", 4.4, 1.5);
  } else if (stil === "kritzel") {
    raster(hell ? 5 : 8, "#c9dcec", hell ? 0.22 : 0.35); g.strokeStyle = "#e58c8c"; g.lineWidth = 0.6; g.beginPath(); g.moveTo(hell ? 14 : 11, 0); g.lineTo(hell ? 14 : 11, hmm); g.stroke();
  } else if (stil === "comic") {
    if (art === "titel") punkte(bmm, 0, hmm * 0.75, "#ffb300", 5.5, 1.7);
    else if (!hell) punkte(bmm, 0, 38, "#FFD21F", 5, 1.7);
  } else if (stil === "blaupause") {
    const k = hell ? "18,63,109" : "255,255,255";
    raster(hell ? 3 : 5, `rgba(${k},.09)`, 0.2); raster(hell ? 15 : 25, `rgba(${k},.16)`, 0.3);
    g.strokeStyle = hell ? "#123F6D" : "#BFE0FF"; g.lineWidth = 0.4; g.strokeRect(5, 5, bmm - 10, hmm - 10);
  }
  return bilder[key] = c.toDataURL("image/png");
}

// ---------- Schriften ----------
const fontCss = (stil) => {
  const s = STILE[stil], aus = [];
  for (const [art, name] of [["titel", s.web.titel], ["text", s.web.text]]) s.emb[art].forEach((k, i) => { if (A[k] && !(i && s.emb[art][0] === k) && !(art === "text" && s.web.titel === name && i)) aus.push(`@font-face{font-family:"${name}";font-weight:${art === "titel" || !i ? (s.web.titel === s.web.text && art === "titel" ? 700 : 400) : 700};src:url(data:font/ttf;base64,${A[k].d})}`); });
  return aus.join("\n");
};
function pdfSchriften(doc, stil) {
  const s = STILE[stil]; if (!s.emb.titel.concat(s.emb.text).every(k => A[k])) return null;
  for (const art of ["titel", "text"]) s.emb[art].forEach((k, i) => { doc.addFileToVFS(k + ".ttf", A[k].d); doc.addFont(k + ".ttf", stil + art, i ? "bold" : "normal"); });
  if (A.plex) { doc.addFileToVFS("plex.ttf", A.plex.d); doc.addFont("plex.ttf", "formel", "normal"); }
  return { formel: A.plex && new Set(A.plex.z), titel: stil + "titel", text: stil + "text", zeichen: new Set([...A[s.emb.titel[0]].z].filter(c => A[s.emb.text[0]].z.includes(c))), textZeichen: new Set(A[s.emb.text[0]].z) };
}

// ---------- CSS-Zusätze ----------
const CSS_DOK = {
  retro: `header{border-bottom:5px solid #2B3FE0;position:relative}header::after{content:"";position:absolute;left:7px;right:-7px;bottom:-10px;height:5px;background:#FF5A36;mix-blend-mode:multiply}
main{background-image:radial-gradient(circle 60px at calc(100% - 22px) 158px,transparent 99%,#F2EBDD),radial-gradient(#FF5A36 32%,transparent 35%);background-size:auto,11px 11px}
h1{font-size:2.5em;font-weight:400;line-height:1.04;text-shadow:4px 3px 0 #FF5A36aa;margin-top:.7em;max-width:82%}h2,h3{font-weight:400}.merke{border:0;border-radius:0;transform:rotate(-.6deg);box-shadow:7px 6px 0 #2B3FE0;margin-right:8px}.merke strong{font-weight:400}.formel{background:none;border:3px solid #2B3FE0;border-radius:0}td,th{border-width:2px}`,
  kritzel: `main{background-image:linear-gradient(90deg,transparent 34px,#e58c8c 34px,#e58c8c 36px,transparent 36px),linear-gradient(#c9dcec 1px,transparent 1px),linear-gradient(90deg,#c9dcec 1px,transparent 1px);background-size:auto,19px 19px,19px 19px;padding-left:60px}
header{border-bottom:3px solid #1F2F5C;border-radius:0 0 60% 4px/0 0 6px 3px}h1{font-size:2.6em;font-weight:400;line-height:1.05;transform:rotate(-1deg);transform-origin:left}h1 span{background:linear-gradient(100deg,transparent 1%,#ffe94d 3%,#ffef7a 96%,transparent 99%);padding:0 8px;border-radius:9px 4px 12px 3px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
h2,h3{font-weight:400;font-size:1.35em}h3 span{font-size:.78em;color:#1F2F5C}.merke{border:3px solid #26734D;border-radius:18px 6px 24px 9px/8px 22px 7px 20px;transform:rotate(.5deg)}.merke strong{font-weight:400;font-size:1.25em}td,th{border-width:2px;font-weight:400}.wahl li::before{border-radius:4px 2px 5px 3px;transform:rotate(-4deg)}.formel{background:#fffbd1}
@media(max-width:600px){main{background-image:linear-gradient(90deg,transparent 14px,#e58c8c 14px,#e58c8c 16px,transparent 16px),linear-gradient(#c9dcec 1px,transparent 1px),linear-gradient(90deg,#c9dcec 1px,transparent 1px);padding-left:26px}h1{font-size:2.1em}}`,
  comic: `header{border-bottom:5px solid #111}h1{font-size:3em;font-weight:400;line-height:1.02;letter-spacing:.02em;color:#FFD21F;-webkit-text-stroke:4px #111;paint-order:stroke fill;text-shadow:4px 4px 0 #111;transform:rotate(-1.2deg);transform-origin:left;margin:.35em 0 .25em}h2{font-weight:400;font-size:1.5em;letter-spacing:.03em}
h3{font-weight:400;font-size:1.35em;letter-spacing:.03em;color:#fff}h3 b{font-weight:400;display:inline-block;background:#0B6DB7;border:3px solid #111;padding:0 10px;transform:rotate(-1.5deg)}h3 span{font:700 17px "Comic Neue",sans-serif;letter-spacing:0;color:#111}.merke{border:4px solid #111;border-radius:0;box-shadow:7px 7px 0 #111;transform:rotate(-.5deg);margin-right:8px}.merke strong{font-weight:400;font-size:1.35em}td,th{border-width:3px}.wahl li::before{border-width:3px;border-color:#111}.linie{border-bottom-width:2px}.formel{border:3px solid #111;background:#fff;border-radius:18px}
@media(max-width:600px){h1{font-size:2.3em}}`,
  blaupause: `main{position:relative;background-image:linear-gradient(#123f6d14 1px,transparent 1px),linear-gradient(90deg,#123f6d14 1px,transparent 1px),linear-gradient(#123f6d24 1px,transparent 1px),linear-gradient(90deg,#123f6d24 1px,transparent 1px);background-size:12px 12px,12px 12px,60px 60px,60px 60px}main::after{content:"";position:absolute;inset:14px;border:1.5px solid #123F6D;pointer-events:none}.merke{border:1.5px dashed #123F6D;border-radius:0}.formel{background:#eaf3fb;border-radius:0}
@media screen{body{background:#0a2744}main{background-color:#123F6D;color:#fff;background-image:linear-gradient(#ffffff14 1px,transparent 1px),linear-gradient(90deg,#ffffff14 1px,transparent 1px),linear-gradient(#ffffff1f 1px,transparent 1px),linear-gradient(90deg,#ffffff1f 1px,transparent 1px)}main::after,header,.linie,td,th{border-color:#BFE0FF}h1,h2,h3{color:#fff}header,.unter,.felder,h3 span,footer,li::marker,.loesung{color:#BFE0FF}.felder span::after,.wahl li::before{border-color:#BFE0FF}.merke,.formel{background:#0E3357;border-color:#FFD166}.merke,.merke p{color:#fff}.merke strong{color:#FFD166}th{background:#0E3357}header img{filter:brightness(0) invert(1)}}`
};
const CSS_FOLIE = {
  retro: `h1,h2{font-weight:400;text-shadow:.08em .06em 0 #FF5A36aa}.titel h1{max-width:72%;text-shadow:.07em .05em 0 #FF5A36}.ablauf li{border:3px solid #2B3FE0;border-radius:0;color:#17206F}.ablauf li:nth-child(odd){transform:rotate(-1deg)}.zahl strong{font-weight:400;text-shadow:.06em .05em 0 #FF5A36}`,
  kritzel: `h1,h2{font-weight:400;transform:rotate(-.8deg);transform-origin:left}h1{font-size:3.2em}h2{font-size:2em}h1 span,h2 span{background:linear-gradient(100deg,transparent 1%,#ffe94d 3%,#ffef7a 96%,transparent 99%);padding:0 .15em;border-radius:9px 4px 12px 3px}section{font-size:min(3vw,5.3vh)}.ablauf li{border:3px solid #26734D;border-radius:18px 6px 24px 9px/8px 22px 7px 20px}`,
  comic: `h1,h2{font-weight:400;letter-spacing:.02em;transform:rotate(-1deg);transform-origin:left}h1{font-size:4em;color:#fff;-webkit-text-stroke:.09em #111;paint-order:stroke fill;text-shadow:.06em .06em 0 #111}h2{font-size:2.1em}.ablauf li{border:4px solid #111;border-radius:0;box-shadow:6px 6px 0 #111;font-weight:700}.ablauf li:nth-child(even){transform:rotate(1deg)}.zahl strong{font-weight:400;font-size:5em;color:#FFD21F;-webkit-text-stroke:.07em #111;paint-order:stroke fill}`,
  blaupause: `.ablauf li{border-radius:0;border-style:dashed}.zahl strong{color:#FFD166}`
};
window.__ST = { STILE, auto, deko, fontCss, pdfSchriften, CSS_DOK, CSS_FOLIE };
}
