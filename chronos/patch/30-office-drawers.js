/* ======================= CHRONOS CH3: THE DESK DRAWERS AND THE TAPED PASSWORD =======================
   The office computer is locked. The night shift kept the password where everyone does: in the desk.
   * SEARCH THE DESK DRAWERS: first person, like the car trunk in chapter 2. Three drawers stuffed with clutter; drag it
     out of the way (heavy things lag behind your finger), toss it out of the drawer, and dig. Things that turn up when
     enough of them is uncovered can be tapped to take.
   * The bottom drawer hides a sheet headed COMPUTER PASSWORD. The password itself is under a strip of tape. Peel it and
     the tape takes the paper's surface with it, ink and all: the paper rips.
   * The safe way: HOLD IT UP TO THE DESK LAMP. Paper and tape are translucent; ink is not, so the letters show through.
   * If you ripped it anyway: the notepad in the middle drawer is the pad it was written on. The pen pressed through, so
     a pencil rubbed over the next sheet shows the letters as white grooves. Nothing can be lost for good. */
/* The password is different every playthrough: a 5-letter word and two digits, rolled once and kept in the save
   (crS().n.pw). Old saves with no password roll one the first time it is needed. Always 7 characters, so the
   letters fit the tape strip. */
const DW_WORDS = ["HELIX", "ORBIT", "EMBER", "DELTA", "CEDAR", "RADON", "ARGON", "TIGER", "NOVAE", "OXIDE", "QUARK", "PRISM", "LASER", "COBRA", "SOLAR", "ZEBRA", "VIPER", "AMBER", "BISON", "CRANE", "GECKO", "LEMUR", "MAPLE", "RAVEN", "YETIS"];
function dwPw() { const n = crS().n; if (typeof n.pw !== "string" || !/^[A-Z]{5}\d\d$/.test(n.pw)) n.pw = DW_WORDS[Math.floor(Math.random() * DW_WORDS.length)] + (10 + Math.floor(Math.random() * 90)); return n.pw; }
const DW = { raf: 0, cur: 0, junk: [], finds: [], spr: {}, drag: null, fall: [], fx: [], lx: 192, ly: 120 };
const DW_IN = { x0: 44, x1: 340, y0: 46, y1: 194 };
crItem("crpw", { n: "Password Sheet", where: "THE SECURITY OFFICE (bottom desk drawer)", why: "A folded sheet headed COMPUTER PASSWORD. The password is under a strip of tape.", info: "Peeling the tape would rip the paper." },
  { what: "A sheet of printer paper, folded twice. Under the heading, a strip of yellowed masking tape covers a handwritten word.", sci: "Paper and masking tape are translucent: they let some light through and scatter it. Ink absorbs light. With a bright light behind the sheet, the inked letters show up as dark shapes even through the tape.", real: "Forgers and detectives hold documents up to the light to see watermarks, erased writing and what's under a label.", how: "Hold it up to the desk lamp.", safe: "", fact: "Watermarks in banknotes are seen exactly this way: hold the note up to the light." });
crItem("crpad", { n: "Notepad and Pencil", where: "THE SECURITY OFFICE (middle desk drawer)", why: "A yellow notepad with a pencil clipped to it. The top sheet has been torn off.", info: "Whatever was written on the missing sheet pressed grooves into this one." },
  { what: "A pad of lined yellow paper. Tilt it and you can just make out shallow grooves.", sci: "A ballpoint pen presses the paper fibres down. A pencil rubbed lightly across the sheet leaves graphite on the raised paper but not in the grooves, so the writing appears white.", real: "Police labs use the same idea (with an electrostatic machine) to read indented writing.", how: "Rub the pencil gently over the pad.", safe: "", fact: "" });
{ const _ic = crIcon; crIcon = function (k) {
  if (k === "crpw") return p6Sprite("ic_crpw", 24, 24, (t) => { p6Box(t, 1, 1, 22, 22, [[8, 12, 22], [8, 12, 22]], { bev: 0, nz: 0 }); p6Box(t, 4, 3, 16, 18, P6C.white, { seed: 31, bev: 0, nz: 0.03 }); for (let x = 6; x < 18; x++) t.px(x, 6, [40, 40, 50]); for (let x = 7; x < 17; x++) { t.px(x, 12, [214, 196, 140]); t.px(x, 13, [200, 182, 126]); t.px(x, 14, [214, 196, 140]); } });
  if (k === "crpad") return p6Sprite("ic_crpad", 24, 24, (t) => { p6Box(t, 1, 1, 22, 22, [[8, 12, 22], [8, 12, 22]], { bev: 0, nz: 0 }); p6Box(t, 5, 4, 14, 17, [[200, 170, 60], [236, 210, 100], [250, 232, 140]], { seed: 32, bev: 0, nz: 0.04 }); for (let y = 8; y < 20; y += 3) for (let x = 6; x < 18; x++) t.px(x, y, [170, 190, 210], 0.6); for (let q = 0; q < 12; q++) t.px(17 + (q > 9 ? 1 : 0), 3 + q, [230, 180, 40]); t.px(17, 15, [60, 60, 60]); });
  return _ic.apply(this, arguments); }; }
/* ---------------- the clutter ---------------- */
const DW_SET = [
  { n: "TOP DRAWER", junk: [
    ["pens", 70, 64, 56, 10, 0.85, 1, "A handful of pens. Half of them are dry."], ["stapler", 210, 70, 46, 16, 0.5, 2, "A heavy stapler, jammed."],
    ["sticky", 150, 96, 28, 28, 0.8, 3, "A sticky note: <i>'Password's on the SHEET now, not on a sticky note!! - B.'</i>"], ["rubber", 260, 130, 24, 16, 0.9, 2, "Rubber bands, gone brittle."],
    ["clips", 96, 140, 22, 12, 0.9, 1, "Paper clips, in a little magnetic pot."], ["scissors", 170, 140, 42, 18, 0.7, 4, "Scissors. Blunt."],
    ["tapedisp", 236, 100, 36, 20, 0.45, 5, "A tape dispenser, heavy as a brick."], ["calc", 60, 96, 32, 42, 0.6, 4, "A calculator. 0.7734 upside down says hELLO."],
    ["keys", 290, 64, 26, 14, 0.85, 3, "Keys on a ring: LOCKER 4, VAN, and one with no label."], ["candy", 300, 160, 20, 10, 0.95, 1, "Sweet wrappers. Someone had a long night."]], finds: [] },
  { n: "MIDDLE DRAWER", junk: [
    ["env", 60, 60, 62, 34, 0.7, 3, "Envelopes. Pay slips, mostly."], ["folder", 150, 54, 84, 52, 0.55, 4, "A manila folder: ROTAS, MARCH. Useless now."],
    ["manual", 240, 80, 74, 48, 0.3, 6, "A thick binder: <b>EVOWARE 3: USER GUIDE</b>. A page is folded at 'Printing: the Printer 2100 prints from your PICTURES folder.'"],
    ["floppy", 70, 120, 30, 30, 0.85, 2, "A floppy disk labelled BACKUP?? in marker."], ["mug", 120, 150, 32, 30, 0.45, 5, "A mug with a dried brown ring inside. WORLD'S OKAYEST GUARD."],
    ["badge", 280, 150, 26, 34, 0.85, 2, "An ID badge on a lanyard: B. KOWALSKI, NIGHT SECURITY."], ["receipts", 190, 150, 42, 24, 0.9, 3, "Receipts from the canteen."]],
    finds: [["crpad", 160, 104, 44, 52]] },
  { n: "BOTTOM DRAWER", junk: [
    ["cables", 56, 56, 74, 34, 0.55, 3, "A tangle of cables. Every charger the shift ever lost."], ["phone", 230, 54, 58, 34, 0.4, 4, "An old desk phone. The cord is cut."],
    ["lunch", 120, 96, 66, 40, 0.35, 6, "A lunch box. You decide not to open it."], ["batt", 270, 110, 28, 18, 0.8, 2, "Batteries: probably flat."],
    ["radio", 300, 70, 22, 48, 0.6, 5, "A walkie-talkie. Static, then nothing."], ["torch", 160, 150, 62, 16, 0.6, 5, "A torch with no batteries in it."],
    ["gloves", 70, 140, 42, 24, 0.85, 4, "Work gloves, stiff with oil."], ["magazine", 190, 120, 68, 44, 0.6, 7, "A magazine: <i>POWER STATION MONTHLY</i>. Gripping."]],
    finds: [["crpw", 210, 128, 54, 40]] }];
/* a lot more clutter: layers of loose paperwork and crumpled printouts over everything (light, quick to toss) */
DW_SET.forEach((set, k) => {
  const msgs = ["Old paperwork. Nothing useful.", "A crumpled printout: a cafeteria menu.", "A shift report, coffee-stained.", "A crumpled page: GEN 2 LOAD LOG.", "Carbon copies of carbon copies.", "A memo about parking. Of course."];
  for (let i = 0; i < 9; i++) {
    const r = (q) => { const v = Math.sin((k * 31 + i * 17 + q * 7) * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const big = i % 3 !== 2, w = big ? 54 + Math.floor(r(1) * 20) : 22 + Math.floor(r(1) * 8), h = big ? 38 + Math.floor(r(2) * 14) : 18 + Math.floor(r(2) * 6);
    set.junk.push([big ? "loose" + ((i + k) % 3) : "crumple" + (i % 2), 60 + Math.floor(r(3) * 220), 54 + Math.floor(r(4) * 110), w, h, 0.85, 2 + Math.floor(r(5) * 8), msgs[(i + k) % msgs.length]]);
  }
});
function dwPaint(kind, w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), mix = Ct, N = (x, y, s) => It(x / 4, y / 4, s);
  const R = (x, y, ww, hh, col, a) => { g.globalAlpha = a == null ? 1 : a; g.fillStyle = Array.isArray(col) ? "rgb(" + col.map(Math.round).join(",") + ")" : col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(ww)), Math.max(1, Math.round(hh))); g.globalAlpha = 1; };
  const box = (x, y, ww, hh, a, b, s, edge) => { for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) { let col = mix(a, b, N(x + xx, y + yy, s)); if (yy < 1) col = mix(col, [255, 255, 255], 0.35); if (yy > hh - 2 || xx > ww - 2) col = mix(col, [0, 0, 0], 0.4); if (edge && (xx < 1 || yy < 1 || xx > ww - 2 || yy > hh - 2)) col = mix(col, [0, 0, 0], 0.55); R(x + xx, y + yy, 1, 1, col); } };
  const ell = (cx, cy, rx, ry, a, b, s) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy; if (d > 1) continue; let col = mix(a, b, N(x, y, s)); col = mix(col, [255, 255, 255], Math.max(0, -dx - dy) * 0.25); if (d > 0.8) col = mix(col, [0, 0, 0], 0.45); R(x, y, 1, 1, col); } };
  const lines = (x, y, ww, n, col, dy) => { for (let k = 0; k < n; k++) R(x, y + k * (dy || 3), ww * (0.6 + 0.4 * ((k * 7) % 5) / 5), 1, col, 0.8); };
  switch (kind) {
    case "pens": for (let k = 0; k < 4; k++) { const y = 1 + k * 2.2, col = [[30, 60, 180], [190, 30, 30], [20, 20, 24], [30, 140, 60]][k]; R(2 + k * 2, y, w - 10 - k * 3, 2, col); R(2 + k * 2, y, w - 10 - k * 3, 0.6, mix(col, [255, 255, 255], 0.5)); R(w - 8 - k * 3, y, 4, 2, [200, 200, 200]); R(w - 4 - k * 3, y + 0.5, 2, 1, [60, 60, 60]); } break;
    case "stapler": box(0, 6, w, 10, [30, 30, 34], [56, 56, 62], 1); box(2, 1, w - 6, 7, [150, 30, 30], [196, 56, 50], 2); R(w - 6, 3, 4, 3, [180, 180, 190]); break;
    case "sticky": box(0, 0, w, h, [236, 210, 70], [252, 232, 110], 3); R(0, 0, w, 3, [222, 190, 50]); lines(3, 7, w - 6, 5, [40, 40, 120], 4); R(w - 7, h - 7, 7, 7, [200, 170, 40]); break;
    case "rubber": for (let k = 0; k < 5; k++) { g.strokeStyle = ["#c8682a", "#a84a2a", "#d8a040", "#8a3a2a", "#c87a3a"][k]; g.lineWidth = 1.4; g.beginPath(); g.ellipse(w / 2 + (k - 2) * 1.6, h / 2 + ((k * 3) % 4) - 1.5, w / 2 - 3, h / 2 - 3, k * 0.3, 0, 7); g.stroke(); } break;
    case "clips": box(0, 2, 10, 10, [60, 60, 70], [90, 90, 100], 4); for (let k = 0; k < 5; k++) { g.strokeStyle = "#c8ccd4"; g.lineWidth = 0.8; g.strokeRect(10 + (k % 3) * 3.5, 1 + k * 2, 7, 3); } break;
    case "scissors": g.strokeStyle = "#1a1a1a"; g.lineWidth = 3; g.beginPath(); g.ellipse(7, 5, 5, 4, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(7, 13, 5, 4, 0, 0, 7); g.stroke(); g.strokeStyle = "#e04040"; g.lineWidth = 2; g.beginPath(); g.ellipse(7, 5, 5, 4, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(7, 13, 5, 4, 0, 0, 7); g.stroke();
      R(12, 7, w - 13, 2, [190, 196, 206]); R(12, 9, w - 15, 2, [150, 156, 166]); R(12, 7, w - 13, 0.6, [240, 244, 250]); break;
    case "tapedisp": box(0, 6, w, h - 6, [20, 20, 24], [44, 44, 50], 5); ell(w / 2 - 2, 8, 9, 7, [200, 180, 120], [230, 214, 160], 6); R(w / 2 - 4, 6, 4, 4, [60, 60, 64]); R(w - 6, 4, 5, 3, [170, 170, 176]); break;
    case "calc": box(0, 0, w, h, [40, 40, 46], [60, 60, 68], 7, 1); R(3, 3, w - 6, 9, [140, 160, 120]); R(4, 4, w - 8, 7, [170, 190, 150]); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { R(4 + x * 6.4, 16 + y * 6, 5, 4, x === 3 ? [200, 110, 40] : [180, 180, 186]); R(4 + x * 6.4, 16 + y * 6, 5, 1, [230, 230, 236]); } break;
    case "keys": g.strokeStyle = "#a8a8b0"; g.lineWidth = 1.2; g.beginPath(); g.arc(6, 7, 5, 0, 7); g.stroke(); for (let k = 0; k < 3; k++) { R(8 + k * 4, 2 + k * 3, 10, 2.4, [[200, 170, 60], [180, 180, 190], [200, 170, 60]][k]); R(16 + k * 4, 2 + k * 3, 2, 3, [150, 150, 160]); } break;
    case "candy": for (let k = 0; k < 3; k++) { R(1 + k * 6, 2 + (k % 2) * 3, 6, 4, [[230, 60, 80], [60, 160, 230], [240, 200, 40]][k]); R(1 + k * 6, 2 + (k % 2) * 3, 6, 1, [255, 255, 255], 0.5); } break;
    case "env": for (let k = 0; k < 3; k++) { box(k * 2, k * 3, w - 6, h - 9, [222, 214, 190], [240, 234, 214], 8 + k); } g.strokeStyle = "rgba(120,110,90,.6)"; g.beginPath(); g.moveTo(4, 6); g.lineTo(w / 2, h / 2); g.lineTo(w - 10, 6); g.stroke(); R(w - 18, 9, 8, 9, [200, 60, 50]); break;
    case "folder": box(0, 4, w, h - 4, [200, 166, 100], [222, 190, 126], 11); R(4, 0, 26, 6, [200, 166, 100]); R(8, 14, 40, 8, [250, 250, 246]); R(10, 16, 30, 1, [40, 40, 40]); R(10, 19, 22, 1, [40, 40, 40]); break;
    case "manual": box(0, 0, w, h, [30, 60, 130], [44, 84, 170], 12, 1); R(4, 0, 6, h, [20, 40, 90]); for (const y of [8, h / 2, h - 10]) R(5, y, 4, 3, [190, 190, 200]); R(16, 10, w - 22, 12, [200, 30, 30]); R(18, 12, w - 26, 1, [255, 220, 220]); R(18, 15, w - 34, 1, [255, 220, 220]); R(18, 18, w - 30, 1, [255, 220, 220]);
      for (let k = 0; k < 6; k++) { R(26 + k * 6, 28 + Math.sin(k) * 2, 2, 2, [255, 90, 80]); R(28 + k * 6, 32 - Math.sin(k) * 2, 2, 2, [255, 90, 80]); } R(w - 3, 6, 3, h - 12, [240, 238, 226]); break;
    case "floppy": box(0, 0, w, h, [30, 30, 36], [50, 50, 58], 13, 1); R(6, 0, w - 12, 10, [170, 176, 186]); R(w - 12, 2, 4, 6, [40, 40, 46]); R(4, 14, w - 8, h - 17, [236, 232, 220]); R(6, 17, w - 14, 1, [30, 30, 200]); R(6, 21, w - 18, 1, [30, 30, 200]); break;
    case "mug": ell(w / 2 - 2, h / 2, w / 2 - 4, h / 2 - 1, [220, 220, 226], [244, 244, 248], 14); ell(w / 2 - 2, h / 2, w / 2 - 8, h / 2 - 5, [70, 40, 20], [100, 60, 30], 15); g.strokeStyle = "#d8d8de"; g.lineWidth = 3; g.beginPath(); g.arc(w - 4, h / 2, 4, -1.2, 1.2); g.stroke(); break;
    case "badge": R(w / 2 - 1, 0, 2, 10, [30, 90, 200]); box(1, 8, w - 2, h - 8, [236, 236, 240], [250, 250, 252], 16, 1); R(3, 10, w - 6, 5, [30, 70, 160]); R(5, 17, 9, 11, [160, 120, 90]); R(6, 18, 7, 4, [90, 60, 40]); R(16, 19, 7, 1, [40, 40, 40]); R(16, 22, 6, 1, [40, 40, 40]); break;
    case "receipts": for (let k = 0; k < 3; k++) { g.save(); g.translate(w / 2, h / 2); g.rotate((k - 1) * 0.25); box(-14, -9, 28, 18, [236, 234, 226], [250, 248, 240], 17 + k); for (let y = 0; y < 4; y++) R(-11, -6 + y * 3.5, 18 + ((y * 5) % 6), 1, [90, 90, 90], 0.7); g.restore(); } break;
    case "cables": for (let k = 0; k < 6; k++) { g.strokeStyle = ["#1a1a1e", "#e8e8e8", "#1a1a1e", "#2a2a30", "#c83a2a", "#1a1a1e"][k]; g.lineWidth = 2; g.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const x = 4 + t * (w - 8), y = h / 2 + Math.sin(t * 9 + k * 1.7) * (h / 2 - 4) * (0.4 + 0.6 * ((k * 3) % 4) / 4); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } R(2, 4, 8, 6, [220, 220, 220]); R(w - 10, h - 12, 9, 7, [30, 30, 30]); break;
    case "phone": box(0, 10, w, h - 10, [190, 180, 160], [214, 204, 184], 19, 1); box(6, 0, w - 12, 12, [170, 160, 140], [196, 186, 166], 20, 1); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) R(w / 2 - 9 + x * 6.4, 15 + y * 5, 4.4, 3.4, [244, 240, 230]); break;
    case "lunch": box(0, 6, w, h - 6, [40, 110, 170], [60, 140, 200], 21, 1); R(w / 2 - 12, 0, 24, 3, [30, 30, 34]); R(w / 2 - 12, 0, 3, 8, [30, 30, 34]); R(w / 2 + 9, 0, 3, 8, [30, 30, 34]); R(6, 16, w - 12, 10, [240, 200, 60]); R(8, 19, w - 30, 2, [180, 60, 40]); break;
    case "batt": for (let k = 0; k < 3; k++) { R(1 + k * 9, 2, 7, h - 4, [30, 30, 34]); R(1 + k * 9, 2, 7, (h - 4) * 0.45, [200, 120, 30]); R(3 + k * 9, 0, 3, 2, [180, 180, 186]); } break;
    case "radio": box(0, 8, w, h - 8, [26, 26, 30], [46, 46, 52], 22, 1); R(4, 0, 3, 10, [20, 20, 22]); R(3, 12, w - 6, 9, [120, 140, 110]); for (let y = 0; y < 6; y++) R(4, 25 + y * 3, w - 8, 1, [70, 70, 76]); R(w - 7, 10, 4, 3, [200, 40, 40]); break;
    case "torch": box(0, 3, w - 14, h - 6, [180, 30, 30], [210, 50, 46], 23); box(w - 16, 0, 16, h, [170, 170, 176], [210, 210, 216], 24, 1); R(w - 3, 3, 2, h - 6, [240, 240, 200]); R(10, 5, 6, 3, [30, 30, 30]); break;
    case "gloves": for (const o of [0, 16]) { box(o, 4, 18, h - 4, [150, 110, 50], [180, 140, 70], 25 + o); for (let k = 0; k < 4; k++) R(o + 1 + k * 4, 0, 3, 7, [160, 120, 60]); R(o + 2, 12, 14, 6, [60, 50, 40], 0.5); } break;
    case "magazine": box(0, 0, w, h, [220, 60, 40], [240, 90, 60], 26, 1); R(4, 4, w - 8, 9, [255, 255, 255]); R(6, 6, w - 24, 5, [30, 30, 30]); box(8, 16, w - 16, h - 22, [60, 70, 80], [90, 100, 110], 27); for (let k = 0; k < 4; k++) R(10 + k * 12, h - 22 - k * 4, 8, 4 + k * 4, [200, 200, 180]); break;
    case "crpad": box(0, 4, w, h - 4, [230, 200, 80], [248, 224, 120], 28); R(0, 0, w, 6, [150, 40, 40]); for (let y = 12; y < h; y += 5) R(2, y, w - 4, 1, [150, 180, 210], 0.7); R(w - 6, 0, 2, h - 6, [240, 190, 40]); R(w - 6, h - 9, 2, 3, [240, 200, 160]); R(w - 6, h - 6, 2, 2, [60, 60, 60]); break;
    case "crpw": box(0, 0, w, h, [236, 236, 232], [250, 250, 246], 29); R(w / 2, 0, 1, h, [200, 200, 196]); R(0, h / 2, w, 1, [210, 210, 206]); R(4, 4, 26, 2, [30, 30, 40]); R(4, 8, 18, 1, [80, 80, 90]);
      for (let x = 10; x < 44; x++) for (let y = 17; y < 24; y++) R(x, y, 1, 1, mix([206, 186, 128], [224, 206, 150], N(x, y, 30))); R(4, 30, 30, 1, [120, 120, 130]); break;
    default:
      if (/^loose/.test(kind)) { const tint = [[238, 236, 228], [232, 226, 200], [226, 234, 240]][+kind.slice(5) || 0]; box(0, 0, w, h, tint, Ct(tint, [255, 255, 255], 0.5), 33 + w); R(4, 4, w * 0.5, 2, [60, 60, 70]); lines(4, 10, w - 8, Math.floor((h - 14) / 4), [110, 110, 120], 4); R(w - 9, 0, 9, 9, Ct(tint, [0, 0, 0], 0.15)); if (w % 2) R(w * 0.6, h * 0.5, 10, 8, [150, 110, 70], 0.35); }
      else if (/^crumple/.test(kind)) ell(w / 2, h / 2, w / 2 - 1, h / 2 - 1, kind === "crumple1" ? [210, 200, 160] : [220, 220, 214], [248, 248, 242], 34 + w);
      else box(0, 0, w, h, [120, 120, 120], [160, 160, 160], 31);
      if (/^crumple/.test(kind)) for (let q = 0; q < 10; q++) R(3 + ((q * 7) % (w - 6)), 2 + ((q * 5) % (h - 4)), 3, 1, [150, 146, 130], 0.7);
  }
  const d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) m[i] = d[4 * i + 3] > 40 ? 1 : 0; return { c, m, w, h };
}
function dwBG(k) {
  return C3.cache["dwbg" + k] || (C3.cache["dwbg" + k] = Ae((t) => {
    for (let y = 0; y < 216; y++) for (let x = 0; x < 384; x++) {
      let c;
      if (y < 34) { c = tnC([58, 36, 22], [86, 56, 34], It(x / 30, y / 3, 41)); if ((x + y * 3) % 47 < 2) c = tnC(c, [40, 24, 14], 0.5); if (y > 30) c = tnC(c, [20, 12, 6], (y - 30) / 4); }
      else if (y > 198) { c = tnC([96, 62, 36], [120, 80, 48], It(x / 24, y / 4, 42)); if (y < 201) c = [150, 106, 66]; if (x > 168 && x < 216 && y > 204 && y < 211) c = y < 206 ? [210, 200, 170] : [150, 140, 120]; }
      else {
        const side = Math.min(x - 24, 360 - x), inset = (y - 34) * 0.12;
        if (side < 20 - inset) { c = tnC([70, 46, 28], [100, 68, 42], It(x / 8, y / 6, 43)); c = tnC(c, [0, 0, 0], 0.2 + (20 - side) / 60); }
        else { c = tnC([196, 168, 120], [214, 190, 144], It(x / 16, y / 10, 44 + k)); if ((Math.floor(y / 26) + k) % 2 && It(x / 40, y / 30, 45) > 0.4) c = tnC(c, [228, 218, 196], 0.4); c = tnC(c, [0, 0, 0], Math.max(0, 0.3 - (y - 34) / 300)); if (It(x / 3, y / 3, 46) > 0.82) c = tnC(c, [120, 96, 60], 0.4); }
      }
      t.px(x, y, c);
    }
    t.light(60, 0, 160, [255, 236, 190], 0.35, 0.6);
  }));
}
function dwState() { const n = crS().n; if (!n.dw) n.dw = { out: {}, pos: {}, f: {} }; return n.dw; }
function dwLoad(k) {
  const S = dwState(), set = DW_SET[k];
  DW.cur = k; DW.drag = null; DW.fall = []; DW.fx = [];
  DW.junk = set.junk.filter((j) => !S.out[k + j[0]]).map((j) => { const p = S.pos[k + j[0]]; const sp = DW.spr[j[0]] || (DW.spr[j[0]] = dwPaint(j[0], j[3], j[4]));
    return { id: k + j[0], k: j[0], w: j[3], h: j[4], wt: j[5], z: p ? p[2] : j[6], m: j[7], x: p ? p[0] : j[1], y: p ? p[1] : j[2], tx: p ? p[0] : j[1], ty: p ? p[1] : j[2], sp }; });
  DW.finds = set.finds.filter((f) => !S.f[f[0]] && !inv.includes(f[0])).map((f) => ({ id: f[0], x: f[1], y: f[2], w: f[3], h: f[4], sp: DW.spr[f[0]] || (DW.spr[f[0]] = dwPaint(f[0], f[3], f[4])), cov: 0, seen: 0 }));
  DW.zmax = Math.max(10, ...DW.junk.map((j) => j.z));
}
function dwCover(f) { let tot = 0, vis = 0; for (let y = 0; y < f.h; y += 2) for (let x = 0; x < f.w; x += 2) { if (!f.sp.m[y * f.w + x]) continue; tot++; if (!DW.junk.some((j) => { const sx = Math.floor(f.x + x - j.x), sy = Math.floor(f.y + y - j.y); return sx >= 0 && sy >= 0 && sx < j.w && sy < j.h && j.sp.m[sy * j.w + sx]; })) vis++; } return tot ? vis / tot : 0; }
function dwHit(x, y) { const L = DW.junk.slice().sort((a, b) => b.z - a.z); for (const j of L) { const sx = Math.floor(x - j.x), sy = Math.floor(y - j.y); if (sx >= 0 && sy >= 0 && sx < j.w && sy < j.h && j.sp.m[sy * j.w + sx]) return j; } return null; }
function dwOpen(startAt) {
  p6Css(); $sx("creak");
  const tabs = DW_SET.map((s, i) => '<button class="gbtn" data-dw="' + i + '" style="font-size:6px">' + s.n + "</button>").join("");
  crPanel("dwPanel", "THE SECURITY DESK: SEARCH THE DRAWERS", '<canvas id="dwCv" class="p6cv" width="384" height="216" style="max-height:48vh;touch-action:none;cursor:grab"></canvas><div class="p6row" style="gap:4px;justify-content:center">' + tabs + '</div><div class="p6msg" id="dwMsg" style="font-size:7px;line-height:1.7"></div><div id="dwSt" style="font-size:6px;text-align:center;color:#9ab0d0"></div>',
    '<button class="gbtn" id="dwSheet" hidden>LOOK AT THE PASSWORD SHEET</button><button class="gbtn" data-cr="close">CLOSE THE DRAWERS</button>', (el, close) => {
      const cv = el.querySelector("#dwCv"), g = cv.getContext("2d"), msg = (h) => { el.querySelector("#dwMsg").innerHTML = h; }; g.imageSmoothingEnabled = !1;
      const sheetB = el.querySelector("#dwSheet"); const upd = () => {
        const S = dwState(), tot = DW_SET[DW.cur].junk.length, out = DW_SET[DW.cur].junk.filter((j) => S.out[DW.cur + j[0]]).length;
        el.querySelector("#dwSt").textContent = DW_SET[DW.cur].n + ": CLUTTER CLEARED " + out + "/" + tot + "   FOUND: " + ["crpad", "crpw"].filter((q) => inv.includes(q)).length + "/2";
        el.querySelectorAll("[data-dw]").forEach((b) => b.style.background = +b.dataset.dw === DW.cur ? "#2a4a7a" : ""); sheetB.hidden = !inv.includes("crpw"); };
      const go = (k) => { dwLoad(k); $sx("crate"); msg(k === 0 ? "<b>The top drawer.</b> Pens, clips, the usual. Drag things aside, or toss them out of the drawer." : k === 1 ? "<b>The middle drawer.</b> Paperwork, and a mug nobody washed." : "<b>The bottom drawer.</b> Deep, and stuffed to the top. Dig."); upd(); };
      el.querySelectorAll("[data-dw]").forEach((b) => b.onclick = () => go(+b.dataset.dw));
      sheetB.onclick = () => { close(); setTimeout(() => dwSheetOpen(), 60); };
      const pos = (e) => cvPt(cv, e);
      cv.onpointerdown = (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = pos(e); DW.lx = x; DW.ly = y;
        const j = dwHit(x, y); if (j) { j.z = ++DW.zmax; DW.drag = { j, ox: x - j.x, oy: y - j.y }; $sx(j.wt < 0.45 ? "clank" : "crate"); msg(j.m); return; }
        for (const f of DW.finds) { const sx = Math.floor(x - f.x), sy = Math.floor(y - f.y); if (sx >= 0 && sy >= 0 && sx < f.w && sy < f.h && f.sp.m[sy * f.w + sx]) { if (dwCover(f) >= 0.6) { dwCollect(f, msg); upd(); } else { $sx("locked"); msg("It's wedged under the clutter. Clear more of it first."); } return; } } };
      cv.onpointermove = (e) => { const [x, y] = pos(e); DW.lx = x; DW.ly = y; const d = DW.drag; if (d) { d.j.tx = Math.max(-d.j.w * 0.5, Math.min(384 - d.j.w * 0.5, x - d.ox)); d.j.ty = Math.max(-d.j.h * 0.5, Math.min(216 - d.j.h * 0.4, y - d.oy)); } };
      const up = () => { const d = DW.drag; if (!d) return; DW.drag = null; const j = d.j, cx = j.x + j.w / 2, cy = j.y + j.h / 2, S = dwState();
        if (cx > DW_IN.x0 && cx < DW_IN.x1 && cy > DW_IN.y0 && cy < DW_IN.y1) { S.pos[j.id] = [Math.round(j.x), Math.round(j.y), j.z]; }
        else { S.out[j.id] = 1; delete S.pos[j.id]; DW.junk = DW.junk.filter((q) => q !== j); DW.fall.push({ j, vy: cy < 40 ? -1.5 : 0.4, vx: cx < 192 ? -0.6 : 0.6 }); $sx("slam"); msg("<b>Out it goes.</b> " + (DW.finds.some((f) => f.cov >= 0.6) ? "Something's showing under there!" : DW.junk.length ? "Keep digging." : "That drawer's empty of clutter.")); upd(); }
        c2Save(room); };
      cv.onpointerup = up; cv.onpointercancel = up; cv.onlostpointercapture = up;
      go(startAt == null ? (inv.includes("crpad") ? 2 : 0) : startAt);
      const loop = () => { if (el.hidden) { cancelAnimationFrame(DW.raf); DW.drag = null; return; } try { dwDraw(g, msg); } catch (e) { console.error("drawers", e); } DW.raf = requestAnimationFrame(loop); };
      cancelAnimationFrame(DW.raf); DW.raf = requestAnimationFrame(loop);
    });
}
function dwDraw(g, msg) {
  g.drawImage(dwBG(DW.cur), 0, 0);
  for (const f of DW.finds) { f.cov = dwCover(f); if (f.cov >= 0.6 && !f.seen) { f.seen = 1; $sx("blip"); msg(f.id === "crpw" ? "<b>Wait: a folded sheet of paper.</b> Tap it to take it." : "<b>A notepad, with a pencil clipped to it.</b> Tap it to take it."); } g.drawImage(f.sp.c, Math.round(f.x), Math.round(f.y)); }
  for (const j of DW.junk) if (DW.drag && DW.drag.j === j) { const k = 0.12 + 0.6 * j.wt; j.x += (j.tx - j.x) * k; j.y += (j.ty - j.y) * k; if (Math.random() < 0.3 && Math.hypot(j.tx - j.x, j.ty - j.y) > 2) DW.fx.push({ x: j.x + j.w * Math.random(), y: j.y + j.h, vx: (Math.random() - 0.5) * 0.6, vy: -0.2 - Math.random() * 0.4, l: 22, c: Math.random() < 0.5 ? "#c8b894" : "#8a7a60" }); }
  for (const j of DW.junk.slice().sort((a, b) => a.z - b.z)) { const lift = DW.drag && DW.drag.j === j ? -2 : 0; g.globalAlpha = lift ? 0.35 : 0.22; g.fillStyle = "#000"; g.fillRect(Math.round(j.x) + 2, Math.round(j.y) + 2, j.w - 2, j.h - 1); g.globalAlpha = 1; g.drawImage(j.sp.c, Math.round(j.x), Math.round(j.y) + lift); }
  for (const f of DW.finds) if (f.cov >= 0.6) { const a = 0.5 + 0.5 * Math.sin(performance.now() / 160); g.globalAlpha = a; g.fillStyle = "#fffbe0"; for (const [sx, sy] of [[f.x - 2, f.y - 2], [f.x + f.w + 1, f.y + 1], [f.x + f.w / 2, f.y - 3]]) { g.fillRect(sx, sy - 2, 1, 5); g.fillRect(sx - 2, sy, 5, 1); } g.globalAlpha = 1; }
  DW.fall = DW.fall.filter((q) => { q.vy += 0.45; q.j.y += q.vy; q.j.x += q.vx; g.drawImage(q.j.sp.c, Math.round(q.j.x), Math.round(q.j.y)); return q.j.y < 240 && q.j.y > -120; });
  DW.fx = DW.fx.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.l--; g.globalAlpha = Math.min(1, p.l / 10); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); g.globalAlpha = 1; return p.l > 0; });
  /* the desk lamp's pool of light follows your hand a little */
  const lg = g.createRadialGradient(DW.lx, DW.ly, 10, DW.lx, DW.ly, 170); lg.addColorStop(0, "rgba(255,240,200,.10)"); lg.addColorStop(1, "rgba(0,0,10,.28)"); g.fillStyle = lg; g.fillRect(0, 34, 384, 165);
}
function dwCollect(f, msg) {
  const S = dwState(); S.f[f.id] = 1; DW.finds = DW.finds.filter((q) => q !== f);
  for (let k = 0; k < 16; k++) DW.fx.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 2, l: 30, c: k % 2 ? "#ffe070" : "#ffffff" });
  crGive(f.id, 0); $sx("card"); c2Save(room); updateGuide();
  if (f.id === "crpw") { msg("<b>COMPUTER PASSWORD.</b> A folded sheet, and the password on it is under a strip of tape. Look at it closely: <b>LOOK AT THE PASSWORD SHEET</b>."); crEv("3sheet", "The password sheet", "In the bottom desk drawer: a sheet headed COMPUTER PASSWORD, user NIGHTSHIFT. The password is under a strip of masking tape."); }
  else msg("<b>A NOTEPAD AND A PENCIL.</b> The top sheet's been torn off. Tilt the pad: there are grooves in it, from a pen pressing hard.");
}
/* ---------------- the sheet: the tape, the lamp, and what happens if you peel ---------------- */
const DW_TAPE = { x: 146, y: 112, w: 160, h: 26 };
function dwLetterX(i) { return DW_TAPE.x + 18 + i * 19.5; }
function dwSheetState() { const n = crS().n; if (!n.sheet) n.sheet = { dmg: 0, rip: 0 }; return n.sheet; }
function dwLettersLost() { const S = dwSheetState(), cut = DW_TAPE.x + DW_TAPE.w - S.dmg * DW_TAPE.w; return dwPw().split("").map((_, i) => S.rip || dwLetterX(i) + 4 > cut); }
function dwSheetDraw(g, st) {
  const S = dwSheetState(), T = performance.now() / 1000, lit = st.lamp, tp = DW_TAPE, peel = st.peel || 0, cut = tp.x + tp.w - Math.max(S.dmg, peel) * tp.w;
  /* the desk, or (held up) the lamp's glare behind the sheet */
  if (lit) { const r = g.createRadialGradient(200, 100, 10, 200, 100, 260); r.addColorStop(0, "#fff4d0"); r.addColorStop(0.35, "#c8a060"); r.addColorStop(1, "#1a0e06"); g.fillStyle = r; g.fillRect(0, 0, 384, 216); }
  else { g.drawImage(dwBG(0), 0, 0, 384, 40, 0, 0, 384, 216); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 0, 384, 216); }
  /* the sheet */
  const px = 64, py = 30, pw = 256, ph = 160;
  g.fillStyle = "rgba(0,0,0,.35)"; if (!lit) g.fillRect(px + 4, py + 5, pw, ph);
  const paper = lit ? g.createRadialGradient(200, 100, 20, 200, 100, 220) : null; if (paper) { paper.addColorStop(0, "#fffbe8"); paper.addColorStop(1, "#e8d4a0"); }
  g.fillStyle = paper || "#f2f0ea"; g.fillRect(px, py, pw, ph);
  g.fillStyle = lit ? "rgba(160,120,60,.15)" : "rgba(0,0,0,.06)"; g.fillRect(px + pw / 2, py, 1, ph); g.fillRect(px, py + ph / 2, pw, 1);
  if (lit) { g.fillStyle = "rgba(170,130,70,.10)"; for (let k = 0; k < 140; k++) g.fillRect(px + ((k * 73) % pw), py + ((k * 37) % ph), 2, 1); }
  g.fillStyle = "#1a1a24"; g.font = '11px "Press Start 2P",monospace'; g.fillText("COMPUTER PASSWORD", px + 16, py + 26);
  g.font = '6px "Press Start 2P",monospace'; g.fillStyle = "#3a3a48"; g.fillText("SECURITY OFFICE TERMINAL  SEC-01", px + 16, py + 42);
  g.font = '8px "Press Start 2P",monospace'; g.fillStyle = "#1a1a24"; g.fillText("USER:", px + 16, py + 66); g.fillText("NIGHTSHIFT", px + 70, py + 66); g.fillText("PASSWORD:", px + 16, py + 98);
  g.font = '6px "Press Start 2P",monospace'; g.fillStyle = "#5a5a68"; g.fillText("DO NOT LEAVE THIS ON THE DESK!   - B.", px + 16, py + 146);
  /* the handwriting under the tape: seen only through the light, or where the tape has torn it away */
  const lost = dwLettersLost();
  g.font = 'bold 20px "Segoe Print","Bradley Hand","Comic Sans MS",cursive';
  dwPw().split("").forEach((ch, i) => {
    const x = dwLetterX(i), y = tp.y + 21;
    if (lost[i] || x + 4 > cut) return;
    if (lit) { g.fillStyle = "rgba(20,24,60,.82)"; g.fillText(ch, x, y); g.fillStyle = "rgba(20,24,60,.25)"; g.fillText(ch, x + 1, y + 1); }
  });
  /* the tape, flat on the paper up to where it has been lifted */
  const flatW = Math.max(0, cut - tp.x);
  if (!S.rip) {
    for (let x = 0; x < flatW; x++) for (let y = 0; y < tp.h; y += 2) { const n = It((tp.x + x) / 6, y / 4, 77); g.fillStyle = lit ? "rgba(214,176,96," + (0.55 + n * 0.15) + ")" : "rgb(" + (204 + n * 20 | 0) + "," + (186 + n * 18 | 0) + "," + (128 + n * 14 | 0) + ")"; g.fillRect(tp.x + x, tp.y + y, 1, 2); }
    g.fillStyle = lit ? "rgba(120,90,40,.4)" : "#b89c5c"; for (let y = 0; y < tp.h; y += 3) g.fillRect(tp.x - 1 - (y % 2), tp.y + y, 2, 3);
    if (!S.dmg && !peel) { g.fillStyle = "#e8d49a"; g.beginPath(); g.moveTo(tp.x + tp.w, tp.y); g.lineTo(tp.x + tp.w - 9, tp.y); g.lineTo(tp.x + tp.w, tp.y + 9); g.fill(); if (!lit && (T * 2 | 0) % 2) { g.fillStyle = "#ffe070"; g.fillRect(tp.x + tp.w + 3, tp.y - 2, 2, 2); } }
  }
  /* where the tape came up, it took the paper's surface: torn, furry fibres, the ink gone */
  const tornX = S.rip ? tp.x : cut;
  if (tornX < tp.x + tp.w) { for (let x = tornX; x < tp.x + tp.w; x++) for (let y = -2; y < tp.h + 2; y++) { const n = It(x / 3, y / 3, 81); if (y < 0 || y >= tp.h) { if (n > 0.55) continue; } g.fillStyle = lit ? "rgba(255,250,230," + (0.7 + n * 0.3) + ")" : "rgb(" + (214 + n * 30 | 0) + "," + (210 + n * 28 | 0) + "," + (200 + n * 24 | 0) + ")"; g.fillRect(x, tp.y + y, 1, 1); }
    g.fillStyle = lit ? "rgba(120,90,40,.5)" : "#9a9688"; for (let x = tornX; x < tp.x + tp.w; x += 2) { g.fillRect(x, tp.y - 2 - ((x * 7) % 3), 1, 1); g.fillRect(x, tp.y + tp.h + 1 + ((x * 5) % 3), 1, 1); } }
  /* the lifted end of the tape while you pull it, with ink and paper stuck to its underside */
  if (peel > 0 && !S.rip) {
    const lx = cut, len = peel * tp.w, ang = -0.5 - peel * 0.6;
    g.save(); g.translate(lx, tp.y + tp.h / 2); g.rotate(ang); g.fillStyle = "#c8ac6a"; g.fillRect(0, -tp.h / 2, len, tp.h); g.fillStyle = "#e8e2d4"; for (let x = 0; x < len; x += 2) for (let y = -tp.h / 2; y < tp.h / 2; y += 2) if (It((x + 3) / 4, y / 4, 90) > 0.35) g.fillRect(x, y, 2, 2);
    g.fillStyle = "rgba(20,24,60,.35)"; for (let x = 6; x < len; x += 19) g.fillRect(x, -4, 8, 8); g.restore();
  }
  /* the tear meter while pulling */
  if (peel > 0) { const k = Math.min(1, peel / 0.55); g.fillStyle = "rgba(0,0,0,.7)"; g.fillRect(104, 196, 176, 14); g.fillStyle = k > 0.7 ? "#ff3a2a" : k > 0.35 ? "#ffb030" : "#ffe070"; g.fillRect(106, 198, 172 * k, 10); g.fillStyle = "#fff"; g.font = '6px "Press Start 2P",monospace'; g.fillText("THE PAPER IS TEARING", 128, 206); }
  if (lit) { const vg = g.createRadialGradient(200, 100, 120, 200, 100, 260); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.5)"); g.fillStyle = vg; g.fillRect(0, 0, 384, 216); }
}
function dwLearn(how) {
  const n = crS().n; if (n.pwKnown) return; n.pwKnown = 1; crDo("3.pw");
  crEv("3pw", "The computer password", "User NIGHTSHIFT, password " + dwPw() + ". " + (how === "rub" ? "Read from the grooves the pen left in the notepad underneath, by rubbing a pencil over them." : "Read through the tape by holding the sheet up to the desk lamp: paper and tape let light through, ink doesn't.")); c2Save(room);
}
function dwSheetOpen() {
  if (!inv.includes("crpw")) return;
  p6Css(); $sx("card"); const st = { lamp: 0, peel: 0, pull: 0, raf: 0 }, S = dwSheetState();
  crPanel("dwSheetP", "THE PASSWORD SHEET", '<canvas id="dwShCv" class="p6cv" width="384" height="216" style="max-height:48vh;touch-action:none"></canvas><div class="p6msg" id="dwShMsg" style="font-size:7px;line-height:1.7"></div>',
    '<button class="gbtn" id="dwLamp">HOLD IT UP TO THE DESK LAMP</button><button class="gbtn" id="dwRub" hidden>RUB THE PENCIL OVER THE NOTEPAD</button><button class="gbtn" data-cr="close">PUT IT DOWN</button>', (el, close) => {
      const cv = el.querySelector("#dwShCv"), g = cv.getContext("2d"), m = (h) => el.querySelector("#dwShMsg").innerHTML = h, lampB = el.querySelector("#dwLamp"), rubB = el.querySelector("#dwRub");
      const refresh = () => { const lostAny = dwLettersLost().some((q) => q); rubB.hidden = !(lostAny || S.rip) || crS().n.pwKnown; lampB.textContent = st.lamp ? "PUT IT BACK ON THE DESK" : "HOLD IT UP TO THE DESK LAMP"; };
      m(crS().n.pwKnown ? "User <b>NIGHTSHIFT</b>, password <b>" + dwPw() + "</b>." : S.rip ? "<b>The strip is torn out.</b> The letters went with the tape. Is there anything else they wrote on?" : "The password is under a strip of masking tape, stuck down hard. The tape's corner is lifting.");
      lampB.onclick = () => {
        st.lamp ^= 1; $sx("click"); refresh(); if (!st.lamp) return;
        const lost = dwLettersLost(), ok = !lost.some((q) => q);
        if (ok) { dwLearn("lamp"); m("<b>THE LIGHT SHINES THROUGH.</b> Paper and tape are <b>translucent</b>: they let light through and scatter it. Ink <b>absorbs</b> light, so the letters show up dark: <b>" + dwPw() + "</b>."); $sx("success"); }
        else m("<b>The light shines through…</b> but some of the letters are gone: they came away with the tape. You can read <b>" + dwPw().split("").map((c, i) => (lost[i] ? "_" : c)).join(" ") + "</b>. " + (inv.includes("crpad") ? "The notepad from the middle drawer: the pen pressed through onto it." : "Did they write it on anything else? Search the drawers again."));
      };
      rubB.onclick = () => { if (!inv.includes("crpad")) { $sx("locked"); m("You need something the password was written on. Search the desk drawers again: the <b>middle drawer</b>."); return; } close(); setTimeout(() => dwRubOpen(), 60); };
      const pos = (e) => cvPt(cv, e);
      cv.onpointerdown = (e) => { if (st.lamp || S.rip || crS().n.pwKnown) return; const [x, y] = pos(e); const tp = DW_TAPE, cut = tp.x + tp.w - S.dmg * tp.w;
        if (x > cut - 18 && x < tp.x + tp.w + 14 && y > tp.y - 12 && y < tp.y + tp.h + 12) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (q) {} st.pull = 1; st.x0 = x; st.base = S.dmg; $sx("creak"); m("You pick at the corner and pull…"); } };
      cv.onpointermove = (e) => { if (!st.pull) return; const [x] = pos(e); const p = Math.max(st.base, Math.min(1, st.base + (st.x0 - x) / DW_TAPE.w)); if (p > st.peel + 0.04) $sx("creak"); st.peel = p;
        if (p > 0.08) m(p < 0.3 ? "<b>It isn't coming off cleanly.</b> The tape is lifting the paper's surface with it, ink and all." : p < 0.55 ? "<b class='no'>STOP?</b> The paper is ripping. The letters under the tape are tearing away with it." : "<b class='no'>RRRIP.</b>");
        if (p >= 0.55) { st.pull = 0; S.rip = 1; S.dmg = 1; st.peel = 0; $sx("slam"); p6Tone(300, 0.25, "sawtooth", 0.04, 90); c2Save(room); refresh(); m("<b class='no'>THE PAPER RIPPED.</b> The strip tore out with the tape, and the letters with it: on the back of the tape they're shreds of fibre and smeared ink. " + (inv.includes("crpad") ? "The notepad from the middle drawer: the pen pressed through onto it." : "Was it written on anything else? The middle drawer had a notepad…")); } };
      const up = () => { if (!st.pull) return; st.pull = 0; if (st.peel > S.dmg) { S.dmg = st.peel; c2Save(room); } st.peel = 0; $sx("crate"); refresh(); if (!S.rip && S.dmg > 0.05) m("You press the tape back down. Where it came up, the paper is torn and the ink went with it. <b>Peeling won't work.</b> There must be a way to read it without taking the tape off."); };
      cv.onpointerup = up; cv.onpointercancel = up; cv.onlostpointercapture = up;
      refresh();
      const loop = () => { if (el.hidden) { cancelAnimationFrame(st.raf); return; } try { dwSheetDraw(g, st); } catch (e) { console.error("sheet", e); } st.raf = requestAnimationFrame(loop); };
      st.raf = requestAnimationFrame(loop);
    });
}
/* ---------------- the notepad: a pencil rubbing ---------------- */
function dwRubOpen() {
  p6Css(); const st = { raf: 0, down: 0, gr: null, mask: null, done: 0, x: 192, y: 108 };
  crPanel("dwRubP", "THE NOTEPAD: A PENCIL RUBBING", '<canvas id="dwRbCv" class="p6cv" width="384" height="216" style="max-height:48vh;touch-action:none;cursor:crosshair"></canvas><div class="p6msg" id="dwRbMsg" style="font-size:7px;line-height:1.7">Hold the pencil flat and rub it gently over the pad. Drag across the middle of the sheet.</div>', null, (el) => {
    const cv = el.querySelector("#dwRbCv"), g = cv.getContext("2d"), m = (h) => el.querySelector("#dwRbMsg").innerHTML = h;
    const mk = () => { const c = document.createElement("canvas"); c.width = 384; c.height = 216; return c; };
    st.gr = mk(); st.mask = mk(); const mg = st.mask.getContext("2d"); mg.font = 'bold 40px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; mg.fillStyle = "#000"; mg.lineWidth = 2; mg.strokeStyle = "#000";
    mg.fillText("NIGHTSHIFT", 70, 78); mg.font = 'bold 46px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; mg.fillText(dwPw(), 96, 146); mg.strokeText(dwPw(), 96, 146);
    const md = mg.getImageData(0, 0, 384, 216).data, region = []; for (let y = 104; y < 156; y += 3) for (let x = 90; x < 300; x += 3) region.push([x, y]);
    const pos = (e) => cvPt(cv, e);
    const rub = (x, y) => { const gg = st.gr.getContext("2d"); for (let k = 0; k < 16; k++) { gg.globalAlpha = 0.14; gg.fillStyle = "#3a3a44"; gg.fillRect(x - 10 + Math.random() * 20, y - 9 + Math.random() * 18, 6 + Math.random() * 8, 1 + Math.random() * 2); } gg.globalAlpha = 1; };
    cv.onpointerdown = (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (q) {} st.down = 1; [st.x, st.y] = pos(e); };
    cv.onpointermove = (e) => { [st.x, st.y] = pos(e); if (st.down) { rub(st.x, st.y); if (Math.random() < 0.15) $sx("step"); } };
    cv.onpointerup = cv.onpointercancel = () => { st.down = 0;
      if (st.done) return; const gd = st.gr.getContext("2d").getImageData(0, 0, 384, 216).data; let cov = 0; for (const [x, y] of region) if (gd[(y * 384 + x) * 4 + 3] > 40) cov++;
      if (cov / region.length > 0.5) { st.done = 1; dwLearn("rub"); $sx("success"); m("<b>THERE IT IS.</b> The graphite catches on the raised paper but not in the grooves the pen pressed in, so the writing shows up white: <b>" + dwPw() + "</b>."); }
      else if (cov / region.length > 0.2) m("Something is coming up… keep rubbing, gently."); };
    const loop = () => {
      if (el.hidden) { cancelAnimationFrame(st.raf); return; }
      g.fillStyle = "#3a2616"; g.fillRect(0, 0, 384, 216);
      g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(52, 18, 290, 196); g.fillStyle = "#f2d878"; g.fillRect(46, 12, 290, 196); g.fillStyle = "#9a2a2a"; g.fillRect(46, 12, 290, 12);
      g.fillStyle = "rgba(120,150,190,.55)"; for (let y = 40; y < 208; y += 14) g.fillRect(50, y, 282, 1); g.fillStyle = "rgba(200,60,60,.5)"; g.fillRect(80, 24, 1, 184);
      /* the grooves are barely visible until rubbed: graphite everywhere except in them */
      const t2 = mk(), tg = t2.getContext("2d"); tg.drawImage(st.gr, 0, 0); tg.globalCompositeOperation = "destination-out"; tg.drawImage(st.mask, 0, 0); g.drawImage(t2, 0, 0);
      g.globalAlpha = 0.05; g.drawImage(st.mask, 1, 1); g.globalAlpha = 1;
      /* the pencil */
      g.save(); g.translate(st.x, st.y); g.rotate(-0.6); g.fillStyle = "#e8b030"; g.fillRect(0, -3, 46, 6); g.fillStyle = "#f8d070"; g.fillRect(0, -3, 46, 1.5); g.fillStyle = "#e8c8a0"; g.beginPath(); g.moveTo(0, -3); g.lineTo(-9, 0); g.lineTo(0, 3); g.fill(); g.fillStyle = "#2a2a30"; g.beginPath(); g.moveTo(-6, -1); g.lineTo(-9, 0); g.lineTo(-6, 1); g.fill(); g.fillStyle = "#c8c8d0"; g.fillRect(46, -3, 4, 6); g.fillStyle = "#e88a9a"; g.fillRect(50, -3, 5, 6); g.restore();
      st.raf = requestAnimationFrame(loop);
    };
    st.raf = requestAnimationFrame(loop);
  });
}
/* ---------------- the desk in the office ---------------- */
{
  const d = CR_R.crSec;
  d.props.push({ id: "drawers", x: 84, r: 11, label: () => (!LM_ON() || !crHas("3.core") ? null : inv.includes("crpw") && !crS().n.pwKnown ? "THE PASSWORD SHEET (DRAWERS)" : "SEARCH THE DESK DRAWERS"),
    use: () => { if (inv.includes("crpw") && !crS().n.pwKnown) dwSheetOpen(); else dwOpen(); } });
  rooms.crSec.ints.push({ id: "c5_rdrawers", x: 84, r: 0, label: "" });
  const _bk = d.back; d.back = function () { const r = _bk.apply(this, arguments); try { if (LM_ON() && crHas("3.core") && !inv.includes("crpw")) crMark(84, C2_FLOOR - 30, 1); } catch (e) {} return r; };
}
window.__evoDW = { DW, open: dwOpen, sheet: dwSheetOpen, rub: dwRubOpen, get pw() { return dwPw(); }, collect: (id) => { const f = DW.finds.find((q) => q.id === id); if (f) dwCollect(f, () => {}); }, clear: () => { const S = dwState(); for (const j of DW.junk) S.out[j.id] = 1; DW.junk = []; }, lost: dwLettersLost, learn: dwLearn };
