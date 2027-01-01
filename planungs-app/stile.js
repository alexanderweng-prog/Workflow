/* Stil-Pool für Unterlagen der Klasse (Probe-Blätter von Alex abgenommen) und «Halingen Grün» nach der ursprünglichen Vorlage im Skill halingen-unterricht-design.
   Farben, Schriften und Dekor pro Stil; Aufbau und Bausteine stehen in design.js. */
{
"use strict";
const { S, liste } = window.__P;
const A = window.__SCHRIFTEN || {};
// office: Systemschriften, damit Word und PowerPoint ohne Installation stimmen. web/pdf: eingebettete Schriften.
// duenn: Titelschrift ohne Fett. tf/wf: Grösse der Titel in PDF bzw. Word und PowerPoint im Verhältnis zum Standard.
// klar: Textschrift ist gut lesbar und bleibt auch in Prüfungen. boxInk: Text in den Kästchen des Ablaufs. folInk: Titel auf Inhaltsfolien.
const STILE = {
  retro: { name: "Retro (Riso-Zeitung)", passt: "Technikgeschichte, Gesellschaft, Medien", duenn: true, boxInk: "17206F",
    paper: "F2EBDD", ink: "2B3FE0", grau: "2B3FE0", line: "2B3FE0", accent: "2B3FE0", dark: "2B3FE0", tint: "FF5A36", tintLine: "2B3FE0", merkInk: "17206F", thBg: "2B3FE0", thInk: "F2EBDD", titelInk: "2B3FE0", tBg: "2B3FE0", tInk: "F2EBDD", tSub: "F2EBDD", tLogo: "weiss", logo: "grau", gr: 11,
    F: { titel: "Arial Black", text: "Courier New", mono: "Courier New" }, web: { titel: "Bowlby One", text: "Space Mono" }, emb: { titel: ["bowlby", "bowlby"], text: ["space", "spaceB"] } },
  kritzel: { name: "Schulheft-Kritzel", passt: "Alltag, Sport, Sprache, Zusammenfassungen",
    paper: "FFFEF9", ink: "1F2F5C", grau: "1F2F5C", line: "1F2F5C", accent: "B3261E", dark: "B3261E", tint: "E6F6EA", tintLine: "26734D", merkInk: "1D5A3C", thBg: "FFE94D", thInk: "1F2F5C", titelInk: "1F2F5C", titelBg: "FFE94D", tBg: "FFFEF9", tInk: "1F2F5C", tSub: "B3261E", tLogo: "grau", logo: "grau", gr: 13,
    F: { titel: "Comic Sans MS", text: "Comic Sans MS", mono: "Courier New" }, web: { titel: "Caveat Brush", text: "Patrick Hand" }, emb: { titel: ["caveat", "caveat"], text: ["patrick", "patrick"] } },
  comic: { name: "Comic", passt: "Experimente, Sicherheit, 7. Klasse, Einstiege", duenn: true,
    paper: "FFFFFF", ink: "111111", grau: "333333", line: "111111", accent: "0B6DB7", dark: "0B6DB7", tint: "FFD21F", tintLine: "111111", merkInk: "111111", thBg: "111111", thInk: "FFFFFF", titelInk: "111111", titelBg: "FFD21F", tBg: "FFD21F", tInk: "111111", tSub: "111111", tLogo: "grau", logo: "grau", gr: 11.5,
    F: { titel: "Impact", text: "Trebuchet MS", mono: "Courier New" }, web: { titel: "Bangers", text: "Comic Neue" }, emb: { titel: ["bangers", "bangers"], text: ["comic", "comicB"] } },
  // Blatt hell (zum Beschreiben), Folien und Bildschirm dunkelblau
  blaupause: { name: "Blaupause (technisch)", passt: "Technisches Zeichnen, 3D-Druck, Informatik, Physik",
    paper: "FFFFFF", ink: "123F6D", grau: "1D5F9E", line: "123F6D", accent: "1D5F9E", dark: "123F6D", tint: "EAF3FB", tintLine: "123F6D", merkInk: "123F6D", thBg: "123F6D", thInk: "FFFFFF", titelInk: "123F6D", tBg: "123F6D", tInk: "FFFFFF", tSub: "BFE0FF", tLogo: "weiss", logo: "grau", gr: 11,
    F: { titel: "Consolas", text: "Consolas", mono: "Consolas" }, web: { titel: "IBM Plex Mono", text: "IBM Plex Mono" }, emb: { titel: ["plexB", "plexB"], text: ["plex", "plexB"] },
    dunkel: { paper: "123F6D", ink: "FFFFFF", grau: "BFE0FF", line: "BFE0FF", accent: "BFE0FF", dark: "FFFFFF", tint: "0E3357", tintLine: "BFE0FF", titelInk: "FFFFFF", logo: "weiss" } },
  // Ziffern der Titelschrift stammen aus Lora (siehe schriften.js)
  feldbuch: { name: "Feldbuch", passt: "Biologie, Ökologie, Beobachten draussen", duenn: true, klar: true, tf: 1.12, wf: 1.1, boxInk: "FFFFFF",
    paper: "EDF1DF", ink: "24382A", grau: "3D5443", line: "24382A", accent: "2F5A39", dark: "8A3B1C", tint: "3D6B46", tintLine: "3D6B46", merkInk: "FFFFFF", thBg: "2F5A39", thInk: "FFFFFF", titelInk: "24382A", tBg: "2F5A39", tInk: "FFFFFF", tSub: "D5E2C2", tLogo: "weiss", logo: "grau", gr: 11,
    F: { titel: "Palatino Linotype", text: "Cambria", mono: "Consolas" }, web: { titel: "Feldbuch Titel", text: "Lora" }, emb: { titel: ["fell", "fell"], text: ["lora", "loraB"] } },
  pixel: { name: "Pixel", passt: "Medien und Informatik, Programmieren, Games", duenn: true, klar: true, tf: 0.6, wf: 0.8,
    paper: "FFFFFF", ink: "1B1B3A", grau: "4A4A6E", line: "1B1B3A", accent: "6A3FC4", dark: "1B1B3A", tint: "BDF2D5", tintLine: "1B1B3A", merkInk: "1B1B3A", thBg: "6A3FC4", thInk: "FFFFFF", titelInk: "6A3FC4", tBg: "1B1B3A", tInk: "7DF0B0", tSub: "D6CDF5", tLogo: "weiss", logo: "grau", gr: 11.5,
    F: { titel: "Lucida Console", text: "Calibri", mono: "Consolas" }, web: { titel: "Press Start 2P", text: "Atkinson Hyperlegible" }, emb: { titel: ["pixel", "pixel"], text: ["atkin", "atkinB"] } },
  akte: { name: "Akte", passt: "Chemie, Stoffe untersuchen, Forschungsaufträge", tf: 0.92, wf: 0.9,
    paper: "FDFCF7", ink: "1C1A17", grau: "4A443A", line: "1C1A17", accent: "9E1C18", dark: "1C1A17", tint: "F7E3DF", tintLine: "B3201C", merkInk: "5E1512", thBg: "E9DDC0", thInk: "1C1A17", titelInk: "1C1A17", tBg: "E3C78F", tInk: "1C1A17", tSub: "4A3A1C", tLogo: "grau", logo: "grau", gr: 11,
    F: { titel: "Courier New", text: "Courier New", mono: "Courier New" }, web: { titel: "Special Elite", text: "Courier Prime" }, emb: { titel: ["elite", "elite"], text: ["prime", "primeB"] } },
  halle: { name: "Hallenboden", passt: "Sport, Bewegung, Spielregeln", duenn: true, klar: true, tf: 1.1, wf: 1.1, boxInk: "FFFFFF", folInk: "0A57A8",
    paper: "FBEFD9", ink: "1A2238", grau: "3C4560", line: "1A2238", accent: "0A57A8", dark: "0A57A8", tint: "0A57A8", tintLine: "D6272E", merkInk: "FFFFFF", thBg: "1A2238", thInk: "FFFFFF", titelInk: "FFFFFF", titelBg: "D6272E", tBg: "0A57A8", tInk: "FFFFFF", tSub: "DCE9F7", tLogo: "weiss", logo: "grau", gr: 11.5,
    F: { titel: "Impact", text: "Calibri", mono: "Consolas" }, web: { titel: "Anton", text: "Barlow" }, emb: { titel: ["anton", "anton"], text: ["barlow", "barlowB"] } },
  // Farben, Schriften und Aufbau der ersten Vorlage: Fach, Titel, dunkle Linie, Logo oben rechts (Folien ebenfalls oben)
  gruen: { name: window.__SCH.gruen + " (erste Vorlage)", passt: "alle Fächer, ruhig und schlicht", klar: true, oben: true,
    paper: "FFFFFF", ink: "1D2022", grau: "4A4E50", line: "BBBEC1", accent: "1A4E30", dark: "1D2022", tint: "E5F3E9", tintLine: "CDE5D4", merkInk: "09311B", thBg: "1A4E30", thInk: "FFFFFF", titelInk: "1D2022", tBg: "0F1214", tInk: "FFFFFF", tSub: "BBBEC1", tLogo: "weiss", logo: "grau", gr: 11,
    F: { titel: "Georgia", text: "Calibri", mono: "Consolas" }, web: { titel: "Fraunces", text: "Source Sans 3" }, emb: { titel: ["fraunces", "fraunces"], text: ["source", "sourceB"] } }
};
// wahl: von Hand gewähltes Fach-Design (sonst nach dem Fach der Klasse)
function kandidaten(fach, titel, wahl) {
  const D = window.__D, d = wahl || D.farbeAuto(fach), f = String(fach || "").toLowerCase(), t = String(titel || "").toLowerCase();
  if (/geschichte|gesellschaft|früher|erfindung|werbung|social|fake|nachrichten|demokratie/.test(f + " " + t)) return ["retro", "kritzel", "akte"];
  if (/sicherheit|experiment|versuch|labor/.test(t)) return ["comic", "akte", "kritzel"];
  if (d !== "nut") return { sport: ["halle", "kritzel", "comic"], mui: ["pixel", "blaupause", "retro"], informatik: ["pixel", "blaupause", "retro"], tz: ["blaupause", "comic", "gruen"] }[d] || ["kritzel", "retro", "gruen"];
  return { technik: ["blaupause", "comic", "gruen"], physik: ["blaupause", "comic", "gruen"], chemie: ["akte", "comic", "gruen"], biologie: ["feldbuch", "kritzel", "gruen"] }[D.bereich(fach, titel)];
}
// Vorschlag pro Thema: passend zum Fach und möglichst lange nicht gebraucht, nie gleich wie das Thema davor
function auto(tid, fach, titel, wahl) {
  const t = S.themen[tid]; if (!t) return kandidaten(fach, titel, wahl)[0];
  const zuletzt = {}; let n = 0;
  for (const x of liste("themen", y => y.klasseId === t.klasseId).sort((a, b) => (a.reihe || 0) - (b.reihe || 0) || String(a.id).localeCompare(String(b.id)))) {
    const s = x.id !== tid && x.stil ? x.stil : kandidaten(fach, x.titel, window.__D.gewaehlt(x)).reduce((a, b) => (zuletzt[b] || 0) < (zuletzt[a] || 0) ? b : a);
    if (x.id === tid) return s;
    zuletzt[s] = ++n;
  }
  return kandidaten(fach, titel, wahl)[0];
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
  } else if (stil === "feldbuch") {
    // Zweig mit Blättern unten rechts, blass
    const zweig = (x, y, m, col) => { g.save(); g.translate(x, y); g.rotate(-0.5); g.scale(m, m); g.strokeStyle = g.fillStyle = col; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-3, -40, 6, -78); g.stroke();
      for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { g.save(); g.translate(-1 + i * 0.7, -10 - i * 11.5 - (d > 0 ? 5 : 0)); g.rotate(d * (1.05 - i * 0.06)); const l = 27 - i * 2.6; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-l * 0.36, -l * 0.35, -l * 0.26, -l * 0.8, 0, -l); g.bezierCurveTo(l * 0.26, -l * 0.8, l * 0.36, -l * 0.35, 0, 0); g.fill(); g.restore(); } g.restore(); };
    if (art === "titel") zweig(bmm * 0.86, hmm * 1.02, 2.1, "#3D6B46"); else { zweig(bmm - 12, hmm + 6, hell ? 0.8 : 1, "#DDE6C8"); g.fillStyle = "#3D6B46"; g.fillRect(0, 0, bmm, hell ? 2.6 : 3.4); }
  } else if (stil === "pixel") {
    const k = 3; for (let r = 0; r < 2; r++) for (let x = 0; x * k < bmm; x++) { g.fillStyle = (x + r) % 2 ? "#6A3FC4" : art === "titel" ? "#2C2C5C" : "#1B1B3A"; g.fillRect(x * k, hmm - (r + 1) * k, k + 0.05, k + 0.05); }
    if (art === "titel") {
      const bild = ["..a......a..", "...a....a...", "..bbbbbbbb..", ".bbbbbbbbbb.", ".bcccccccbb.", ".bcdcccdcbb.", ".bcccccccbb.", ".bbbbbbbbbb.", "..bbbbbbbb..", ".a.bb..bb.a.", ".aa......aa."], f = { a: "#7DF0B0", b: "#8B62E0", c: "#D9F7E6", d: "#1B1B3A" };
      bild.forEach((z, y) => [...z].forEach((c, x) => { if (f[c]) { g.fillStyle = f[c]; g.fillRect(bmm - 57 + x * 3, 8 + y * 3, 3.05, 3.05); } }));
      for (let i = 0; i < 40; i++) { g.fillStyle = i % 3 ? "#4A4A86" : "#6A3FC4"; g.fillRect(Math.round((i * 97) % (bmm / 3)) * 3, Math.round((i * 41) % (hmm / 3 - 4)) * 3, 1.5, 1.5); }
    }
  } else if (stil === "akte") {
    const reiter = (x, y, b, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 4, y); g.lineTo(x + b - 4, y); g.lineTo(x + b, y + h); g.fill(); };
    if (art === "titel") { g.fillStyle = "#CFAE6C"; g.fillRect(0, 0, bmm, 16); reiter(18, 5, 78, 11.1, "#E3C78F"); g.strokeStyle = "#B79A5F"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, hmm - 22); g.lineTo(bmm, hmm - 22); g.stroke(); }
    else { g.fillStyle = "#E3C78F"; g.fillRect(0, 0, bmm, hmm); reiter(14, 1.6, 46, 6.5, "#CFAE6C"); g.fillStyle = "#" + s.paper; g.strokeStyle = "#B79A5F"; g.lineWidth = 0.3; g.fillRect(6, 8, bmm - 12, hmm - 14); g.strokeRect(6, 8, bmm - 12, hmm - 14); }
  } else if (stil === "halle") {
    const w = art === "dok" ? 2.2 : 3, linie = (col, f) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); f(); g.stroke(); };
    if (art === "titel") { g.globalAlpha = 0.3; linie("#FFFFFF", () => { g.arc(bmm * 0.8, hmm * 0.45, hmm * 0.32, 0, 7); g.moveTo(bmm * 0.8, 0); g.lineTo(bmm * 0.8, hmm); }); g.globalAlpha = 1; linie("#F2A93B", () => { g.moveTo(0, hmm - 7); g.lineTo(bmm, hmm - 7); }); linie("#D6272E", () => { g.moveTo(8, 0); g.lineTo(8, hmm); }); }
    else {
      g.strokeStyle = "#F3E2C2"; g.lineWidth = 0.3; g.beginPath(); for (let x = 17; x < bmm; x += 17) { g.moveTo(x, 0); g.lineTo(x, hmm); } g.stroke();
      linie("#0A57A8", () => { g.moveTo(0, hmm - 3.6); g.lineTo(bmm, hmm - 3.6); }); linie("#D6272E", () => { g.moveTo(6, 0); g.lineTo(6, hmm); }); linie("#1F8A4C", () => { g.moveTo(0, 5); g.lineTo(bmm - 18, 5); g.arcTo(bmm - 5, 5, bmm - 5, 18, 13); g.lineTo(bmm - 5, hmm); });
    }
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
@media screen{body{background:#0a2744}main{background-color:#123F6D;color:#fff;background-image:linear-gradient(#ffffff14 1px,transparent 1px),linear-gradient(90deg,#ffffff14 1px,transparent 1px),linear-gradient(#ffffff1f 1px,transparent 1px),linear-gradient(90deg,#ffffff1f 1px,transparent 1px)}main::after,header,.linie,td,th{border-color:#BFE0FF}h1,h2,h3{color:#fff}header,.unter,.felder,h3 span,footer,li::marker,.loesung{color:#BFE0FF}.felder span::after,.wahl li::before{border-color:#BFE0FF}.merke,.formel{background:#0E3357;border-color:#FFD166}.merke,.merke p{color:#fff}.merke strong{color:#FFD166}th{background:#0E3357}header img{filter:brightness(0) invert(1)}}`,
  feldbuch: `main{border-top:10px solid #3D6B46}header{border-bottom:4px double #24382A}h1{font-size:2.7em;font-weight:400;line-height:1.08}h2,h3{font-weight:400;font-size:1.4em}h3 span{font:17px Lora,serif}.merke{border:0;border-radius:2px 34px 2px 34px;padding:14px 28px}.merke strong{font-weight:400;font-size:1.3em}.wahl li::before{border-radius:50%}`,
  pixel: `main{position:relative;padding-bottom:60px}main::after{content:"";position:absolute;left:0;right:0;bottom:0;height:24px;background:conic-gradient(#6A3FC4 25%,#1B1B3A 0 50%,#6A3FC4 0 75%,#1B1B3A 0) 0 0/24px 24px}
header{border-bottom:6px solid #1B1B3A}h1{font-size:1.65em;font-weight:400;line-height:1.45;color:#6A3FC4;text-shadow:3px 3px 0 #BDF2D5}h2,h3{font-weight:400;font-size:.95em;line-height:1.6}h3 span{font:17px "Atkinson Hyperlegible",sans-serif}h3 b::before{content:"";display:inline-block;width:11px;height:11px;background:#6A3FC4;box-shadow:4px 4px 0 #1DB872;margin-right:11px}
.merke{border:0;border-radius:0;margin:24px 6px;box-shadow:0 -6px 0 #1B1B3A,0 6px 0 #1B1B3A,-6px 0 0 #1B1B3A,6px 0 0 #1B1B3A}.merke strong{font-weight:400;font-size:.9em}td,th{border-width:3px}.wahl li::before{border-width:3px;border-radius:0}.linie{border-bottom-width:2px}@media(max-width:600px){h1{font-size:1.25em}}`,
  akte: `main{position:relative;border:14px solid #E3C78F;border-top-width:38px}main::before{content:"";position:absolute;left:26px;top:-31px;width:170px;height:31px;background:#CFAE6C;clip-path:polygon(9% 0,91% 0,100% 100%,0 100%)}
header{border-bottom:2px dashed #1C1A17}h1{font-size:2.15em;font-weight:400;line-height:1.12}h2,h3{font-weight:400;font-size:1.2em}h3 b{background:#1C1A17;color:#FDFCF7;padding:4px 9px 0}h3 span{font:17px "Courier Prime",monospace}.merke{border:0;border-left:9px solid #B3201C;border-radius:0}.merke strong{font-weight:400;font-size:1.15em;color:#8F1713}.wahl li::before{border-radius:0}`,
  halle: `main{position:relative;padding-left:clamp(28px,6vw,64px);background-image:linear-gradient(#0A57A8,#0A57A8),linear-gradient(#D6272E,#D6272E),repeating-linear-gradient(90deg,transparent 0 65px,#F3E2C2 65px 66px);background-size:100% 9px,9px 100%,auto;background-position:0 calc(100% - 9px),9px 0,0 0;background-repeat:no-repeat,no-repeat,repeat}main::after{content:"";position:absolute;pointer-events:none;left:0;right:9px;top:9px;bottom:0;border:solid #1F8A4C;border-width:9px 9px 0 0;border-top-right-radius:50px}
header{border-bottom:0;margin-top:12px;margin-bottom:8px}h1{font-size:2.7em;font-weight:400;line-height:1.3}h1 span{background:#D6272E;color:#fff;padding:0 .25em .06em;-webkit-box-decoration-break:clone;box-decoration-break:clone}h2,h3{font-weight:400;font-size:1.3em;letter-spacing:.02em}h3 span{font:17px Barlow,sans-serif;letter-spacing:0}
.merke{border:0;border-left:16px solid #D6272E;border-radius:0}.merke strong{font-weight:400;font-size:1.25em;letter-spacing:.02em}.wahl li::before{border-width:2.5px;border-radius:50%}@media(max-width:600px){h1{font-size:1.9em}}`,
  gruen: `header{align-items:flex-start;border-bottom:2px solid #0F1214;padding-bottom:16px;font-weight:400}header img{width:150px;margin-top:4px}header .fach{font-weight:700;font-size:.9em}header h1{font-size:1.8em;font-weight:400;color:#1D2022;margin:.1em 0 0}h2{font-weight:400}h3,.merke strong{font-family:"Source Sans 3",Carlito,sans-serif;font-weight:700}
.merke{border-radius:8px;position:relative;padding:18px 20px 18px 66px}.merke::before{content:"★";position:absolute;left:20px;top:20px;width:30px;height:30px;border-radius:50%;background:#1A4E30;color:#fff;text-align:center;font-size:16px;line-height:29px}.stern{display:none}.linie{border-bottom-color:#BBBEC1}@media(max-width:600px){header img{width:96px}header h1{font-size:1.45em}}`
};
const CSS_FOLIE = {
  retro: `h1,h2{font-weight:400;text-shadow:.08em .06em 0 #FF5A36aa}.titel h1{max-width:72%;text-shadow:.07em .05em 0 #FF5A36}.ablauf li{border:3px solid #2B3FE0;border-radius:0;color:#17206F}.ablauf li:nth-child(odd){transform:rotate(-1deg)}.zahl strong{font-weight:400;text-shadow:.06em .05em 0 #FF5A36}`,
  kritzel: `h1,h2{font-weight:400;transform:rotate(-.8deg);transform-origin:left}h1{font-size:3.2em}h2{font-size:2em}h1 span,h2 span{background:linear-gradient(100deg,transparent 1%,#ffe94d 3%,#ffef7a 96%,transparent 99%);padding:0 .15em;border-radius:9px 4px 12px 3px}section{font-size:min(3vw,5.3vh)}.ablauf li{border:3px solid #26734D;border-radius:18px 6px 24px 9px/8px 22px 7px 20px}`,
  comic: `h1,h2{font-weight:400;letter-spacing:.02em;transform:rotate(-1deg);transform-origin:left}h1{font-size:4em;color:#fff;-webkit-text-stroke:.09em #111;paint-order:stroke fill;text-shadow:.06em .06em 0 #111}h2{font-size:2.1em}.ablauf li{border:4px solid #111;border-radius:0;box-shadow:6px 6px 0 #111;font-weight:700}.ablauf li:nth-child(even){transform:rotate(1deg)}.zahl strong{font-weight:400;font-size:5em;color:#FFD21F;-webkit-text-stroke:.07em #111;paint-order:stroke fill}`,
  blaupause: `.ablauf li{border-radius:0;border-style:dashed}.zahl strong{color:#FFD166}`,
  feldbuch: `h1,h2{font-weight:400}h1{font-size:3em}h2{font-size:1.9em}.ablauf li{border:0;border-radius:2px 24px 2px 24px}.zahl strong{font-weight:400;font-size:4.4em}`,
  pixel: `h1,h2{font-weight:400;line-height:1.4}h1{font-size:1.65em;max-width:76%}h2{font-size:1.05em;text-shadow:.1em .1em 0 #BDF2D5}.ablauf li{border:4px solid #1B1B3A;border-radius:0}.zahl strong{font-weight:400;font-size:2.1em;text-shadow:.07em .07em 0 #BDF2D5}.logo{bottom:6%}.titel .logo{bottom:7%}.kopf{bottom:7%}`,
  akte: `h1,h2{font-weight:400}.ablauf li{border:2px solid #1C1A17;border-radius:0;background:#F3ECD9}.ablauf li:nth-child(even){transform:rotate(1.2deg)}.zahl strong{font-weight:400}.logo{bottom:6%}`,
  halle: `h1,h2{font-weight:400}h1{font-size:2.8em;line-height:1.3}h1 span{background:#D6272E;padding:0 .25em .06em;-webkit-box-decoration-break:clone;box-decoration-break:clone}h2{font-size:1.8em;color:#0A57A8}section{padding-top:5.5%}.ablauf li{border:0;border-radius:0;border-bottom:8px solid #D6272E}.zahl strong{font-weight:400;font-size:4.4em}.logo{bottom:6%}`,
  gruen: `h1,h2{font-weight:400}h1{font-size:2.7em}.logo{top:6%;bottom:auto;right:5.5%;width:10%}.titel .logo{left:5.5%;right:auto;top:8%;width:15%}.tag{max-width:80%}.ablauf li{border-radius:8px}`
};
window.__ST = { STILE, auto, deko, fontCss, pdfSchriften, CSS_DOK, CSS_FOLIE };
}
