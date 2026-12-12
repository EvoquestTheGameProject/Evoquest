/* ======================= CHRONOS CH3: THE OFFICE COMPUTER, A REAL (TINY) COMPUTER: EVOWARE =======================
   The last step of chapter 3 used to be one button: "print a harbor route". Now the security office's computer is a
   small working machine you use with the pointer and its keyboard (on screen, or your own):
   * Power it on: the BIOS checks its memory, then EVOWARE boots: a red DNA double helix turning over its name.
   * Log in as NIGHTSHIFT with the password from the desk drawer (30-office-drawers.js).
   * Search the files for the map (open folders, or type in the FILES search box). Only one of the maps is a route to
     the harbor; the others are a site plan and old photos.
   * The printer software can only print PICTURES. So open the map, press PRTSC (the PrtSc key, on screen or on your
     keyboard) to take a screenshot, which lands in Pictures > Screenshots.
   * Open PRINTER 2100, press PRINT, choose your screenshot, and print. The printer beside the desk feeds out exactly
     what was on the screen: if the map wasn't showing when you took the shot, that's what you get on paper.
   Tests without __evoArcade keep the old one-button print. */
const VM = { st: "off", t: 0, pw: "", err: 0, wins: [], shots: [], cur: { x: 160, y: 100 }, notif: null, focus: null, drag: null, press: {}, boots: 0, zid: 0 };
const VM_W = 320, VM_H = 200, VM_OX = 16, VM_OY = 10, VM_TB = 14, VM_CW = 352, VM_CH = 230;
const VM_FONT = (n) => n + 'px "Press Start 2P",monospace';
/* ---------------- the disk ---------------- */
const VM_FS = {
  name: "", kids: [
    { name: "Documents", kids: [
      { name: "shift_rota.txt", txt: ["NIGHT SHIFT ROTA - UNIT 2", "", "MON  B. KOWALSKI", "TUE  B. KOWALSKI", "WED  R. OSEI", "THU  R. OSEI", "FRI  B. KOWALSKI (again!!)"] },
      { name: "memo_fuses.txt", txt: ["FROM: STORES", "", "Spare fuses are in the cabinet.", "If one is blown, DO NOT replace", "it with foil or wire.", "Rebuild it properly or ask us."] },
      { name: "Safety", kids: [{ name: "evacuation.txt", txt: ["IN AN EMERGENCY", "", "1. Leave by the loading bay.", "2. Meet at the river gate.", "3. Do not go back for anything."] }] }] },
    { name: "Pictures", kids: [
      { name: "staff_party.img", img: "party", tags: "photo people" },
      { name: "plant_1998.img", img: "plant", tags: "photo plant" },
      { name: "Screenshots", kids: [] }] },
    { name: "Downloads", kids: [
      { name: "harbor_route.img", img: "route", tags: "map route harbor shipyard river" },
      { name: "printer2100_setup.exe", txt: ["PRINTER 2100 SETUP", "", "Already installed.", "Printer 2100 prints pictures", "from your PICTURES folder."] }] },
    { name: "Plant", kids: [
      { name: "Site plans", kids: [{ name: "unit2_site_plan.img", img: "site", tags: "map plan plant layout" }] },
      { name: "gen2_notes.txt", txt: ["GEN 2: interlocks pulled for", "testing. DO NOT isolate without", "all three refitted. - Eng."] }] }] };
function vmPath(node) { const out = []; const walk = (n, p) => { if (n === node) { out.push(...p); return true; } for (const k of n.kids || []) if (walk(k, p.concat([k.name]))) return true; return false; }; walk(VM_FS, []); return out; }
function vmAll() { const L = []; const walk = (n, p) => { for (const k of n.kids || []) { L.push({ n: k, p: p.concat([k.name]) }); if (k.kids) walk(k, p.concat([k.name])); } }; walk(VM_FS, []); return L; }
function vmFolder(names) { let n = VM_FS; for (const s of names) { n = (n.kids || []).find((k) => k.name === s); if (!n) return null; } return n; }
/* ---------------- pictures (painted once) ---------------- */
function vmImg(k) {
  return C3.cache["vmimg" + k] || (C3.cache["vmimg" + k] = (() => {
    const c = document.createElement("canvas"); c.width = 384; c.height = 216; const g = c.getContext("2d"); g.imageSmoothingEnabled = !1;
    const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    if (k === "route") { try { mpPrint(g); } catch (e) { P(0, 0, 384, 216, "#e8dcc0"); } }
    else if (k === "site") { P(0, 0, 384, 216, "#1a3a7a"); g.strokeStyle = "rgba(200,220,255,.25)"; for (let x = 0; x < 384; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 216); g.stroke(); } for (let y = 0; y < 216; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(384, y); g.stroke(); }
      g.strokeStyle = "#dfe8ff"; g.lineWidth = 2; for (const [x, y, w, h] of [[30, 30, 120, 70], [170, 30, 80, 110], [270, 40, 90, 60], [40, 120, 110, 70], [270, 120, 90, 70]]) g.strokeRect(x, y, w, h);
      g.fillStyle = "#dfe8ff"; g.font = VM_FONT(7); for (const [t, x, y] of [["GEN HALL", 40, 50], ["TURBINE", 176, 50], ["OFFICE", 280, 60], ["COOLANT", 50, 140], ["YARD", 290, 140]]) g.fillText(t, x, y); g.font = VM_FONT(9); g.fillText("UNIT 2 SITE PLAN", 92, 210); }
    else if (k === "party") { P(0, 0, 384, 216, "#3a2a4a"); for (let i = 0; i < 9; i++) { const x = 20 + i * 40, y = 120 + (i % 2) * 8, sk = ["#f2c9a4", "#8f5a35", "#d29a68", "#46281a"][i % 4]; P(x, y, 26, 70, ["#2a6ad8", "#c8442a", "#3aa655", "#8a4ae0", "#f08a2a"][i % 5]); P(x + 5, y - 26, 16, 24, sk); P(x + 3, y - 30, 20, 8, ["#1a1620", "#6b3f1e", "#e8c35a"][i % 3]); P(x + 8, y - 16, 3, 2, "#111"); P(x + 15, y - 16, 3, 2, "#111"); P(x + 9, y - 9, 8, 2, "#8a2a2a"); }
      for (let i = 0; i < 30; i++) P((i * 53) % 384, (i * 29) % 90, 6, 3, ["#ff6a6a", "#ffe070", "#6ac8ff", "#8aff8a"][i % 4]); g.fillStyle = "#ffe070"; g.font = VM_FONT(12); g.fillText("HAPPY RETIREMENT, DEREK!", 40, 34); }
    else if (k === "plant") { const sk = g.createLinearGradient(0, 0, 0, 216); sk.addColorStop(0, "#6aa0d8"); sk.addColorStop(1, "#d8e8f0"); g.fillStyle = sk; g.fillRect(0, 0, 384, 216); P(0, 170, 384, 46, "#5a7a4a");
      for (const [x, w] of [[60, 80], [180, 90]]) { g.fillStyle = "#b8b8b0"; g.beginPath(); g.moveTo(x, 170); g.lineTo(x + 10, 60); g.lineTo(x + w - 10, 60); g.lineTo(x + w, 170); g.fill(); P(x + 10, 60, w - 20, 6, "#d8d8d0"); g.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + w / 2 + i * 6, 50 - i * 9, 14 + i * 3, 0, 7); g.fill(); } }
      P(300, 100, 50, 70, "#8a5a3a"); P(310, 20, 12, 80, "#7a3a2a"); g.fillStyle = "#1a1a1a"; g.font = VM_FONT(8); g.fillText("UNIT 2, 1998", 260, 200); }
    return c;
  })());
}
/* ---------------- windows ---------------- */
function vmWin(kind, o) {
  const prev = VM.wins.find((w) => w.kind === kind && (kind !== "viewer" || w.file === o.file));
  if (prev) { VM.wins = VM.wins.filter((w) => w !== prev); VM.wins.push(prev); return prev; }
  const n = VM.wins.length, w = Object.assign({ kind, x: 20 + n * 12, y: 14 + n * 10, w: 200, h: 120, id: ++VM.zid }, o);
  w.x = Math.min(w.x, VM_W - w.w - 2); w.y = Math.min(w.y, VM_H - VM_TB - w.h - 2); VM.wins.push(w); return w;
}
function vmTop() { return VM.wins[VM.wins.length - 1]; }
function vmClose(w) { VM.wins = VM.wins.filter((q) => q !== w); if (VM.focus === w) VM.focus = null; $sx("click"); }
function vmFiles(path) { const w = vmWin("files", { x: 24, y: 16, w: 232, h: 150, title: "FILES", path: path || [], q: "", sel: -1 }); if (path) { w.path = path; w.q = ""; } VM.focus = w; return w; }
function vmOpenFile(n, p) {
  if (n.kids) return vmFiles(p);
  if (n.img) { const w = vmWin("viewer", { x: 40, y: 10, w: 240, h: 158, title: n.name.toUpperCase(), file: n.name, img: n.img, max: 0 }); $sx("click"); return w; }
  if (n.txt) return vmWin("text", { x: 60, y: 30, w: 200, h: 110, title: n.name.toUpperCase(), lines: n.txt });
}
/* ---------------- the screenshot ---------------- */
function vmMapShowing() {
  const v = VM.wins.find((w) => w.kind === "viewer" && w.img === "route"); if (!v) return false;
  const r = vmViewRect(v), above = VM.wins.slice(VM.wins.indexOf(v) + 1);
  const hit = above.some((w) => !(w.x + w.w < r.x || w.x > r.x + r.w || w.y + w.h < r.y || w.y > r.y + r.h));
  return !hit && r.w >= 150;
}
function vmViewRect(v) { const bw = v.w - 8, bh = v.h - 22, s = Math.min(bw / 384, bh / 216), w = 384 * s, h = 216 * s; return { x: v.x + 4 + (bw - w) / 2, y: v.y + 16 + (bh - h) / 2, w, h, s }; }
function vmPrtSc(scr) {
  if (VM.st !== "desk") { $sx("click"); return; }
  const c = document.createElement("canvas"); c.width = VM_W; c.height = VM_H; c.getContext("2d").drawImage(scr, 0, 0);
  const n = VM.shots.length + 1, name = "Screenshot_" + String(n).padStart(3, "0") + ".img", map = vmMapShowing();
  VM.shots.push({ name, c, map }); vmFolder(["Pictures", "Screenshots"]).kids.push({ name, shot: VM.shots.length - 1, tags: "screenshot" });
  VM.flash = 10; VM.notif = { t: 220, s: "SCREENSHOT SAVED", s2: "PICTURES > SCREENSHOTS > " + name }; $sx("click"); p6Tone(2200, 0.05, "square", 0.03, 1800); p6Tone(1200, 0.08, "triangle", 0.03, 900, 0.05);
  if (map) crS().n.vmShot = 1;
}
/* ---------------- the keyboard (on screen) ---------------- */
const VM_KB = (() => {
  const rows = [[["ESC", 26], ["F1", 18], ["F2", 18], ["F3", 18], ["F4", 18], ["F5", 18], ["F6", 18], ["F7", 18], ["F8", 18], ["PRTSC", 40], ["DEL", 22]],
    "1234567890-".split("").map((c) => [c, 22]).concat([["BKSP", 40]]), "QWERTYUIOP".split("").map((c) => [c, 22]), "ASDFGHJKL".split("").map((c) => [c, 22]).concat([["ENTER", 46]]), "ZXCVBNM.".split("").map((c) => [c, 22]).concat([["SPACE", 80]])];
  const K = []; rows.forEach((r, ri) => { const tot = r.reduce((a, q) => a + q[1] + 3, -3); let x = (384 - tot) / 2 + [0, 0, 6, 10, 14][ri]; r.forEach(([k, w]) => { K.push({ k, x, y: 6 + ri * 21, w, h: 18 }); x += w + 3; }); }); return K;
})();
function vmKbDraw(g) {
  g.fillStyle = "#b8b0a0"; g.fillRect(0, 0, 384, 112); g.fillStyle = "#cfc8b8"; g.fillRect(0, 0, 384, 2); g.fillStyle = "#8a8476"; g.fillRect(0, 110, 384, 2);
  for (const K of VM_KB) {
    const dn = VM.press[K.k] > 0, ps = K.k === "PRTSC";
    g.fillStyle = "#5a5446"; g.fillRect(K.x, K.y + 2, K.w, K.h); g.fillStyle = dn ? "#a8a090" : ps ? "#e8d48a" : "#ece6d8"; g.fillRect(K.x, K.y + (dn ? 2 : 0), K.w, K.h - 1);
    g.fillStyle = dn ? "#8a8476" : "#fffbf0"; g.fillRect(K.x + 1, K.y + (dn ? 2 : 0), K.w - 2, 1);
    g.fillStyle = "#2a2620"; g.font = VM_FONT(K.k.length > 1 ? 5 : 7); const tw = g.measureText(K.k === "PRTSC" ? "PrtSc" : K.k).width; g.fillText(K.k === "PRTSC" ? "PrtSc" : K.k, K.x + (K.w - tw) / 2, K.y + (dn ? 2 : 0) + (K.k.length > 1 ? 11 : 12));
  }
  for (const k in VM.press) if (VM.press[k] > 0) VM.press[k]--;
}
function vmKey(k, scr) {
  VM.press[k] = 6; $sx("click");
  if (k === "PRTSC") return vmPrtSc(scr);
  if (k === "ESC") { const w = vmTop(); if (w && VM.st === "desk") vmClose(w); return; }
  if (VM.st === "login") {
    if (k === "BKSP") VM.pw = VM.pw.slice(0, -1);
    else if (k === "ENTER") vmLogin();
    else if (k.length === 1 && VM.pw.length < 14) VM.pw += k; VM.err = 0; return;
  }
  if (VM.st === "desk" && VM.focus && VM.focus.kind === "files" && VM.wins.includes(VM.focus)) {
    const w = VM.focus; if (k === "BKSP") w.q = w.q.slice(0, -1); else if (k === "SPACE") w.q += " "; else if (k === "ENTER") {} else if (k.length === 1 && w.q.length < 16) w.q += k; w.sel = -1;
  }
}
function vmLogin() {
  if (VM.pw === dwPw()) { VM.st = "desk"; VM.t = 0; VM.pw = ""; $sx("success"); p6Tone(523, 0.12, "triangle", 0.04, 523); p6Tone(659, 0.12, "triangle", 0.04, 659, 0.12); p6Tone(784, 0.2, "triangle", 0.04, 784, 0.24); crS().n.vmIn = 1; if (!crS().n.pwKnown) { crS().n.pwKnown = 1; crDo("3.pw", 1); } c2Save(room); }
  else { VM.err = 40; VM.pw = ""; $sx("locked"); p6Tone(160, 0.25, "square", 0.04, 120); }
}
/* ---------------- drawing the screen ---------------- */
function vmHelix(g, cx, cy, h, amp, t, sc) {
  const turns = 2.2, n = 44;
  const pts = []; for (let i = 0; i <= n; i++) { const k = i / n, y = cy - h / 2 + k * h, a = k * turns * 6.283 + t; pts.push({ y, ax: cx + Math.sin(a) * amp, az: Math.cos(a), bx: cx + Math.sin(a + Math.PI) * amp, bz: Math.cos(a + Math.PI), k }); }
  const dot = (x, y, z, r) => { const l = 0.45 + 0.55 * (z + 1) / 2; g.fillStyle = "rgb(" + Math.round(120 + 135 * l) + "," + Math.round(20 + 40 * l * l) + "," + Math.round(30 + 40 * l * l) + ")"; g.fillRect(Math.round(x - r), Math.round(y - r), Math.ceil(r * 2), Math.ceil(r * 2)); };
  /* back strand, rungs, front strand */
  for (const p of pts) { if (p.az < 0) dot(p.ax, p.y, p.az, 2 * sc); if (p.bz < 0) dot(p.bx, p.y, p.bz, 2 * sc); }
  for (let i = 0; i < pts.length; i += 3) { const p = pts[i], z = (p.az + p.bz) / 2; g.fillStyle = "rgba(255," + (90 + i * 2) + ",110," + (0.35 + 0.25 * Math.abs(p.az)) + ")"; const x0 = Math.min(p.ax, p.bx), x1 = Math.max(p.ax, p.bx); g.fillRect(Math.round(x0), Math.round(p.y), Math.max(1, Math.round(x1 - x0)), Math.max(1, Math.round(sc))); }
  for (const p of pts) { if (p.az >= 0) dot(p.ax, p.y, p.az, 2.2 * sc); if (p.bz >= 0) dot(p.bx, p.y, p.bz, 2.2 * sc); }
}
function vmBtn(g, x, y, w, h, t, hot, col) { g.fillStyle = "#3a3a42"; g.fillRect(x, y, w, h); g.fillStyle = hot ? "#ffffff" : col || "#e0dcd8"; g.fillRect(x, y, w - 1, h - 1); g.fillStyle = hot ? "#e0dcd8" : "#ffffff"; g.fillRect(x, y, w - 1, 1); g.fillStyle = "#1a1a22"; g.font = VM_FONT(5); const tw = g.measureText(t).width; g.fillText(t, x + (w - tw) / 2, y + h / 2 + 2.5); }
function vmIcon(g, k, x, y) {
  const P = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
  if (k === "folder") { P(0, 3, 16, 11, "#c8a030"); P(0, 1, 7, 3, "#c8a030"); P(0, 5, 16, 9, "#f0c84a"); P(0, 5, 16, 1, "#ffe08a"); }
  else if (k === "img") { P(1, 0, 14, 15, "#ffffff"); P(1, 0, 14, 1, "#c8c8d0"); P(3, 3, 10, 8, "#5ab0f0"); P(3, 8, 10, 3, "#3a9a3a"); P(9, 4, 2, 2, "#ffe070"); P(1, 14, 14, 1, "#8a8a92"); }
  else if (k === "txt") { P(2, 0, 12, 15, "#ffffff"); for (let i = 0; i < 4; i++) P(4, 3 + i * 3, 8 - (i % 2) * 2, 1, "#5a5a66"); P(2, 14, 12, 1, "#8a8a92"); }
  else if (k === "exe") { P(1, 2, 14, 12, "#3a3a4a"); P(2, 3, 12, 3, "#c8283a"); P(4, 8, 8, 4, "#e8e8f0"); }
  else if (k === "printer") { P(2, 0, 12, 5, "#ffffff"); P(0, 5, 16, 7, "#5a5a66"); P(0, 5, 16, 1, "#8a8a96"); P(3, 10, 10, 5, "#ffffff"); P(12, 7, 2, 1, "#6aff8a"); }
  else if (k === "bin") { P(3, 2, 10, 13, "#9aa4b0"); P(2, 1, 12, 2, "#c8d0d8"); for (let i = 0; i < 3; i++) P(5 + i * 3, 4, 1, 10, "#6a7480"); }
  else if (k === "cam") { P(1, 4, 11, 7, "#3a3a46"); P(12, 5, 3, 5, "#3a3a46"); P(3, 6, 4, 3, "#8ad0ff"); P(9, 5, 2, 1, "#ff3a2a"); }
}
function vmIconOf(n) { return n.kids ? "folder" : n.img || n.shot != null ? "img" : /\.exe$/.test(n.name) ? "exe" : "txt"; }
const VM_DESK = [{ k: "folder", n: "FILES", x: 10, y: 10, a: "files" }, { k: "printer", n: "PRINTER 2100", x: 10, y: 44, a: "printer" }, { k: "cam", n: "CCTV", x: 10, y: 78, a: "cctv" }, { k: "bin", n: "RECYCLE", x: 10, y: 112, a: "bin" }];
function vmFileRows(w) {
  if (w.q) { const q = w.q.toLowerCase(); return vmAll().filter((e) => (e.n.name + " " + (e.n.tags || "")).toLowerCase().indexOf(q) >= 0).map((e) => ({ n: e.n, p: e.p, sub: e.p.slice(0, -1).join(" > ") || "/" })); }
  const f = vmFolder(w.path) || VM_FS; return (f.kids || []).map((n) => ({ n, p: w.path.concat([n.name]) }));
}
function vmDrawWin(g, w, top) {
  const P = (x, y, ww, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(h)); };
  P(w.x + 2, w.y + 2, w.w, w.h, "rgba(0,0,0,.35)"); P(w.x, w.y, w.w, w.h, "#1a1a22"); P(w.x + 1, w.y + 1, w.w - 2, w.h - 2, "#dcd8d4");
  const tg = g.createLinearGradient(w.x, 0, w.x + w.w, 0); tg.addColorStop(0, top ? "#7a1020" : "#5a5a62"); tg.addColorStop(1, top ? "#d8303a" : "#8a8a92"); g.fillStyle = tg; g.fillRect(w.x + 1, w.y + 1, w.w - 2, 11);
  g.fillStyle = "#ffffff"; g.font = VM_FONT(5); g.fillText(w.title, w.x + 4, w.y + 8.5);
  P(w.x + w.w - 11, w.y + 2, 9, 9, "#e0dcd8"); g.fillStyle = "#1a1a22"; g.fillText("x", w.x + w.w - 9, w.y + 9);
  const bx = w.x + 3, by = w.y + 14, bw = w.w - 6, bh = w.h - 17;
  if (w.kind === "files") {
    P(bx, by, 56, bh, "#c8c4c0");
    ["Documents", "Pictures", "Downloads", "Plant"].forEach((s, i) => { const on = !w.q && w.path[0] === s; P(bx + 1, by + 16 + i * 13, 54, 12, on ? "#7a1020" : "#c8c4c0"); vmIcon(g, "folder", bx + 3, by + 15 + i * 13); g.fillStyle = on ? "#fff" : "#1a1a22"; g.font = VM_FONT(4); g.fillText(s.toUpperCase().slice(0, 9), bx + 21, by + 24 + i * 13); });
    /* the search box */
    P(bx + 1, by + 1, 54, 11, "#ffffff"); P(bx + 1, by + 11, 54, 1, VM.focus === w ? "#c8283a" : "#8a8a92"); g.fillStyle = w.q ? "#1a1a22" : "#8a8a92"; g.font = VM_FONT(4); g.fillText(w.q ? w.q.slice(-10) + ((VM.t >> 4) % 2 && VM.focus === w ? "_" : "") : "SEARCH...", bx + 3, by + 8);
    const mx = bx + 59, mw = bw - 59; P(mx, by, mw, 11, "#eeeae6"); g.fillStyle = "#1a1a22"; g.font = VM_FONT(4);
    vmBtn(g, mx + 1, by + 1, 10, 9, "<", 0); g.fillText(w.q ? "SEARCH: \"" + w.q + "\"" : "/" + w.path.join(" > "), mx + 14, by + 7.5);
    const rows = vmFileRows(w); P(mx, by + 12, mw, bh - 12, "#ffffff");
    rows.slice(0, 9).forEach((r, i) => { const y = by + 13 + i * 13; if (w.sel === i) P(mx + 1, y, mw - 2, 12, "#f8d8dc"); vmIcon(g, vmIconOf(r.n), mx + 3, y - 1); g.fillStyle = "#1a1a22"; g.font = VM_FONT(4); g.fillText(r.n.name.slice(0, 22), mx + 22, y + 5); if (r.sub) { g.fillStyle = "#8a8a92"; g.fillText(r.sub.slice(0, 24), mx + 22, y + 10.5); } });
    if (!rows.length) { g.fillStyle = "#8a8a92"; g.font = VM_FONT(4); g.fillText(w.q ? "NOTHING MATCHES." : "(EMPTY)", mx + 8, by + 24); }
  } else if (w.kind === "viewer") {
    P(bx, by, bw, bh, "#2a2a30"); const r = vmViewRect(w); g.imageSmoothingEnabled = !1; g.drawImage(vmImg(w.img), r.x, r.y, r.w, r.h);
    vmBtn(g, w.x + w.w - 22, w.y + 2, 10, 9, w.max ? "-" : "+", 0);
  } else if (w.kind === "text") {
    P(bx, by, bw, bh, "#ffffff"); g.fillStyle = "#1a1a22"; g.font = VM_FONT(4); w.lines.forEach((l, i) => g.fillText(l, bx + 4, by + 8 + i * 8));
  } else if (w.kind === "printer") {
    P(bx, by, bw, bh, "#eeeae6"); g.save(); g.translate(bx + 8, by + 8); g.scale(2.5, 2.5); vmIcon(g, "printer", 0, 0); g.restore();
    g.fillStyle = "#1a1a22"; g.font = VM_FONT(6); g.fillText("PRINTER 2100", bx + 56, by + 12); g.font = VM_FONT(4); g.fillStyle = "#3a8a4a"; g.fillText("STATUS: " + (VM.job ? "PRINTING..." : "READY"), bx + 56, by + 22); g.fillStyle = "#5a5a66"; g.fillText("PAPER: A4   INK: OK", bx + 56, by + 30);
    g.fillText("PRINTS PICTURES FROM YOUR", bx + 56, by + 42); g.fillText("PICTURES FOLDER.", bx + 56, by + 49);
    vmBtn(g, bx + bw / 2 - 30, by + bh - 24, 60, 18, "PRINT", 0, "#f8d8dc");
  } else if (w.kind === "picker") {
    P(bx, by, bw, bh, "#ffffff"); g.fillStyle = "#1a1a22"; g.font = VM_FONT(4); g.fillText("CHOOSE A PICTURE (PICTURES" + (w.path.length > 1 ? " > " + w.path.slice(1).join(" > ") : "") + ")", bx + 3, by + 7);
    if (w.path.length > 1) vmBtn(g, bx + bw - 16, by + 1, 14, 8, "<", 0);
    const items = (vmFolder(w.path) || { kids: [] }).kids.filter((n) => n.kids || n.img || n.shot != null);
    items.slice(0, 8).forEach((n, i) => { const x = bx + 4 + (i % 4) * ((bw - 8) / 4), y = by + 12 + Math.floor(i / 4) * 40, cw = (bw - 8) / 4 - 4; P(x, y, cw, 36, w.sel === n.name ? "#f8d8dc" : "#f2f0ee");
      if (n.kids) vmIcon(g, "folder", x + cw / 2 - 8, y + 6); else { const src = n.shot != null ? VM.shots[n.shot].c : vmImg(n.img); g.drawImage(src, x + 2, y + 2, cw - 4, (cw - 4) * 0.6); }
      g.fillStyle = "#1a1a22"; g.font = VM_FONT(3); g.fillText(n.name.replace(".img", "").slice(0, 13), x + 2, y + 33); });
    vmBtn(g, bx + bw - 44, by + bh - 14, 42, 12, "PRINT", 0, w.sel ? "#f8d8dc" : "#c8c4c0"); vmBtn(g, bx + bw - 90, by + bh - 14, 42, 12, "CANCEL", 0);
  } else if (w.kind === "msg") {
    P(bx, by, bw, bh, "#eeeae6"); g.fillStyle = "#1a1a22"; g.font = VM_FONT(4); w.lines.forEach((l, i) => g.fillText(l, bx + 6, by + 10 + i * 8)); vmBtn(g, bx + bw / 2 - 16, by + bh - 13, 32, 11, "OK", 0);
  }
}
function vmDraw(g) {
  const T = VM.t, P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  g.imageSmoothingEnabled = !1;
  if (VM.st === "off") { P(0, 0, VM_W, VM_H, "#060808"); g.fillStyle = "#2a3a34"; g.font = VM_FONT(6); g.fillText("PRESS THE POWER BUTTON", 92, 104); return; }
  if (VM.st === "bios") {
    P(0, 0, VM_W, VM_H, "#000"); g.font = VM_FONT(5); g.fillStyle = "#c8c8c8";
    const L = ["EVOTEK BIOS v2.10   (C) EVOTEK SYSTEMS", "", "CPU: EVOCORE 486DX @ 66 MHZ", "MEMORY TEST: " + Math.min(640, T * 9) + "K" + (T * 9 >= 640 ? " OK" : ""), "", "DETECTING DRIVES... " + (T > 80 ? "HDD0: 540 MB OK" : ""), T > 100 ? "KEYBOARD... OK    MOUSE... OK" : "", T > 120 ? "PRINTER 2100 ON LPT1... READY" : "", "", T > 140 ? "BOOTING EVOWARE..." : ""];
    L.forEach((l, i) => g.fillText(l, 10, 16 + i * 10)); if ((T >> 4) % 2) P(10, 16 + L.length * 10 - 6, 5, 6, "#c8c8c8");
    if (T >= 160) { VM.st = "logo"; VM.t = 0; } return;
  }
  if (VM.st === "logo") {
    const bg = g.createRadialGradient(160, 90, 10, 160, 90, 220); bg.addColorStop(0, "#2a0408"); bg.addColorStop(1, "#050102"); g.fillStyle = bg; g.fillRect(0, 0, VM_W, VM_H);
    const a = Math.min(1, T / 40); g.globalAlpha = a;
    /* the glow behind the helix */
    const gl = g.createRadialGradient(160, 74, 4, 160, 74, 70); gl.addColorStop(0, "rgba(255,40,60," + (0.35 + 0.1 * Math.sin(T / 9)) + ")"); gl.addColorStop(1, "rgba(255,40,60,0)"); g.fillStyle = gl; g.fillRect(80, 4, 160, 140);
    vmHelix(g, 160, 74, 110, 20, T / 14, 1);
    /* sparks rising off the helix */
    for (let i = 0; i < 14; i++) { const p = ((T * 0.8 + i * 23) % 120) / 120; g.fillStyle = "rgba(255,120,130," + (1 - p) + ")"; g.fillRect(140 + ((i * 37) % 40), 130 - p * 120, 1, 1); }
    /* the name, with a shine that sweeps across */
    g.font = VM_FONT(16); const tw = g.measureText("EvoWare").width, tx = 160 - tw / 2; g.fillStyle = "#3a0006"; g.fillText("EvoWare", tx + 1, 157); g.fillStyle = "#ff2a3a"; g.fillText("EvoWare", tx, 156);
    g.save(); g.beginPath(); g.rect(tx, 138, tw, 20); g.clip(); const sx = tx - 40 + ((T * 3) % (tw + 120)); const sh = g.createLinearGradient(sx, 0, sx + 30, 0); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,230,230,.85)"); sh.addColorStop(1, "rgba(255,255,255,0)");
    g.globalCompositeOperation = "source-atop"; g.fillStyle = sh; g.fillRect(sx, 138, 30, 22); g.restore();
    g.font = VM_FONT(5); g.fillStyle = "#c86a72"; const s2 = "VERSION 3.1  -  EVOLVE YOUR WORKFLOW"; g.fillText(s2, 160 - g.measureText(s2).width / 2, 170);
    const prog = Math.min(1, T / 200); P(110, 180, 100, 5, "#2a0a0e"); P(111, 181, 98 * prog, 3, "#ff2a3a"); for (let i = 0; i < 4; i++) if (((T >> 3) + i) % 4 === 0) P(150 + i * 6, 190, 3, 3, "#ff6a74");
    g.globalAlpha = 1;
    if (T === 30) { p6Tone(392, 0.5, "sine", 0.05, 392); p6Tone(523, 0.6, "sine", 0.05, 523, 0.3); p6Tone(784, 0.9, "triangle", 0.04, 784, 0.6); p6Tone(1046, 1.2, "sine", 0.03, 1046, 0.9); }
    if (T >= 230) { VM.st = "login"; VM.t = 0; } return;
  }
  /* the desktop wallpaper (also behind the login) */
  const bg = g.createLinearGradient(0, 0, VM_W, VM_H); bg.addColorStop(0, "#3a0610"); bg.addColorStop(0.6, "#1a0a20"); bg.addColorStop(1, "#0a0a18"); g.fillStyle = bg; g.fillRect(0, 0, VM_W, VM_H);
  g.globalAlpha = 0.25; vmHelix(g, 250, 90, 170, 26, T / 60, 1.2); g.globalAlpha = 1;
  if (VM.st === "login") {
    const sh = VM.err > 0 ? Math.sin(VM.err) * 3 : 0; if (VM.err > 0) VM.err--;
    const x = 80 + sh, y = 46; P(x + 3, y + 3, 160, 104, "rgba(0,0,0,.4)"); P(x, y, 160, 104, "#dcd8d4"); P(x, y, 160, 14, "#7a1020"); g.fillStyle = "#fff"; g.font = VM_FONT(5); g.fillText("LOG IN TO EVOWARE", x + 6, y + 9.5);
    g.save(); g.translate(x + 22, y + 40); vmHelix(g, 0, 0, 34, 7, T / 14, 0.5); g.restore();
    g.fillStyle = "#1a1a22"; g.font = VM_FONT(4); g.fillText("USER", x + 44, y + 28); P(x + 44, y + 31, 106, 11, "#ffffff"); g.fillStyle = "#1a1a22"; g.font = VM_FONT(5); g.fillText("NIGHTSHIFT", x + 47, y + 39);
    g.font = VM_FONT(4); g.fillText("PASSWORD", x + 44, y + 52); P(x + 44, y + 55, 106, 11, "#ffffff"); P(x + 44, y + 65, 106, 1, "#c8283a"); g.fillStyle = "#1a1a22"; g.font = VM_FONT(6); g.fillText("*".repeat(VM.pw.length) + ((T >> 4) % 2 ? "_" : ""), x + 47, y + 63.5);
    vmBtn(g, x + 104, y + 72, 46, 13, "LOG IN", 0, "#f8d8dc");
    g.font = VM_FONT(4); if (VM.err > 0) { g.fillStyle = "#c8181a"; g.fillText("INCORRECT PASSWORD", x + 44, y + 96); } else { g.fillStyle = "#6a6a72"; g.fillText("FORGOT IT? ASK B. (DESK)", x + 44, y + 96); }
    g.fillStyle = "#8a8a92"; g.fillText("TYPE ON THE KEYBOARD BELOW", 96, 188); return;
  }
  /* the desktop */
  for (const ic of VM_DESK) { vmIcon(g, ic.k, ic.x + 6, ic.y); g.fillStyle = "#ffffff"; g.font = VM_FONT(4); const tw = g.measureText(ic.n).width; g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(ic.x + 14 - tw / 2 - 1, ic.y + 18, tw + 2, 7); g.fillStyle = "#fff"; g.fillText(ic.n, ic.x + 14 - tw / 2, ic.y + 24); }
  VM.wins.forEach((w, i) => vmDrawWin(g, w, i === VM.wins.length - 1));
  /* the taskbar */
  P(0, VM_H - VM_TB, VM_W, VM_TB, "#1a1218"); P(0, VM_H - VM_TB, VM_W, 1, "#5a2a34"); P(2, VM_H - VM_TB + 2, 44, VM_TB - 4, "#7a1020");
  g.save(); g.translate(9, VM_H - 7); vmHelix(g, 0, 0, 9, 2.4, T / 20, 0.35); g.restore(); g.fillStyle = "#fff"; g.font = VM_FONT(4); g.fillText("EVOWARE", 15, VM_H - 5);
  VM.wins.forEach((w, i) => { P(52 + i * 46, VM_H - VM_TB + 2, 44, VM_TB - 4, i === VM.wins.length - 1 ? "#5a3a44" : "#2a2230"); g.fillStyle = "#e8e0e4"; g.fillText(w.title.slice(0, 9), 55 + i * 46, VM_H - 5); });
  g.fillStyle = "#e8e0e4"; g.fillText("23:5" + (8 + ((T / 3600) | 0) % 2), VM_W - 26, VM_H - 5);
  if (VM.notif) { const n = VM.notif; n.t--; const x = VM_W - 128, y = VM_H - VM_TB - 26 + Math.max(0, 10 - (220 - n.t)) * 2; P(x, y, 124, 22, "#1a1218"); P(x, y, 2, 22, "#ff2a3a"); g.fillStyle = "#fff"; g.font = VM_FONT(4); g.fillText(n.s, x + 6, y + 8); g.fillStyle = "#c8b0b8"; g.font = VM_FONT(3); g.fillText(n.s2.slice(0, 36), x + 6, y + 16); if (n.t <= 0) VM.notif = null; }
}
/* ---------------- clicks on the screen ---------------- */
const vmIn = (x, y, r) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];
function vmClick(x, y, scr, ui) {
  if (VM.st === "login") { const bx = 80, by = 46; if (vmIn(x, y, [bx + 104, by + 72, 46, 13])) vmLogin(); return; }
  if (VM.st !== "desk") { if (VM.st === "logo" && VM.boots > 1) { VM.st = "login"; VM.t = 0; } return; }
  for (let i = VM.wins.length - 1; i >= 0; i--) {
    const w = VM.wins[i]; if (!vmIn(x, y, [w.x, w.y, w.w, w.h])) continue;
    VM.wins.splice(i, 1); VM.wins.push(w);
    if (vmIn(x, y, [w.x + w.w - 11, w.y + 2, 9, 9])) { vmClose(w); return; }
    if (y < w.y + 12) { if (w.kind === "viewer" && vmIn(x, y, [w.x + w.w - 22, w.y + 2, 10, 9])) { vmMax(w); return; } VM.drag = { w, dx: x - w.x, dy: y - w.y }; return; }
    vmWinClick(w, x, y, ui); return;
  }
  for (const ic of VM_DESK) if (vmIn(x, y, [ic.x, ic.y - 2, 30, 30])) {
    $sx("click");
    if (ic.a === "files") vmFiles([]);
    else if (ic.a === "printer") vmWin("printer", { x: 70, y: 30, w: 190, h: 110, title: "PRINTER 2100" });
    else if (ic.a === "cctv") vmWin("msg", { x: 90, y: 60, w: 150, h: 54, title: "CCTV", lines: ["CAMERA SERVER OFFLINE.", "(THE BOOTH HAS ITS OWN", "CONSOLE.)"] });
    else vmWin("msg", { x: 90, y: 60, w: 150, h: 46, title: "RECYCLE BIN", lines: ["THE RECYCLE BIN IS EMPTY."] });
    return;
  }
  VM.focus = null;
}
function vmMax(w) { if (!w.max) { w.o = [w.x, w.y, w.w, w.h]; Object.assign(w, { x: 0, y: 0, w: VM_W, h: VM_H - VM_TB, max: 1 }); } else { [w.x, w.y, w.w, w.h] = w.o; w.max = 0; } $sx("click"); }
function vmWinClick(w, x, y, ui) {
  const bx = w.x + 3, by = w.y + 14, bw = w.w - 6, bh = w.h - 17;
  if (w.kind === "files") {
    VM.focus = w;
    if (vmIn(x, y, [bx, by, 56, 12])) { $sx("click"); return; }
    for (let i = 0; i < 4; i++) if (vmIn(x, y, [bx, by + 16 + i * 13, 56, 12])) { w.path = [["Documents", "Pictures", "Downloads", "Plant"][i]]; w.q = ""; w.sel = -1; $sx("click"); return; }
    const mx = bx + 59, mw = bw - 59;
    if (vmIn(x, y, [mx + 1, by + 1, 10, 9])) { if (w.q) w.q = ""; else w.path = w.path.slice(0, -1); w.sel = -1; $sx("click"); return; }
    const rows = vmFileRows(w), i = Math.floor((y - by - 13) / 13);
    if (x >= mx && i >= 0 && i < Math.min(9, rows.length)) { const r = rows[i]; if (w.sel === i || ui.touch) { w.sel = -1; vmOpenFile(r.n, r.p); if (r.n.kids) { w.q = ""; } } else { w.sel = i; $sx("click"); } }
  } else if (w.kind === "printer") {
    if (vmIn(x, y, [bx + bw / 2 - 30, by + bh - 24, 60, 18])) { if (VM.job) return; $sx("click"); vmWin("picker", { x: 30, y: 20, w: 260, h: 140, title: "PRINTER 2100: PRINT A PICTURE", path: ["Pictures"], sel: null }); }
  } else if (w.kind === "picker") {
    if (w.path.length > 1 && vmIn(x, y, [bx + bw - 16, by + 1, 14, 8])) { w.path = w.path.slice(0, -1); w.sel = null; $sx("click"); return; }
    if (vmIn(x, y, [bx + bw - 90, by + bh - 14, 42, 12])) { vmClose(w); return; }
    if (vmIn(x, y, [bx + bw - 44, by + bh - 14, 42, 12])) { if (!w.sel) { $sx("locked"); return; } const n = (vmFolder(w.path) || { kids: [] }).kids.find((q) => q.name === w.sel); if (n) { vmClose(w); ui.print(n); } return; }
    const items = (vmFolder(w.path) || { kids: [] }).kids.filter((n) => n.kids || n.img || n.shot != null), cw = (bw - 8) / 4;
    items.slice(0, 8).forEach((n, i) => { const ix = bx + 4 + (i % 4) * cw, iy = by + 12 + Math.floor(i / 4) * 40; if (vmIn(x, y, [ix, iy, cw - 4, 36])) { if (n.kids) { w.path = w.path.concat([n.name]); w.sel = null; } else w.sel = n.name; $sx("click"); } });
  } else if (w.kind === "msg") { if (vmIn(x, y, [bx + bw / 2 - 16, by + bh - 13, 32, 11])) vmClose(w); }
}
/* ---------------- the monitor, the desk and the printer around the screen ---------------- */
function vmFrame(g, scr) {
  const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, W = VM_CW, H = VM_CH;
  /* the monitor: beige plastic, a deep bezel, the brand, the power button and its light */
  P(0, 0, W, H, "#b8b098"); P(0, 0, W, 2, "#ddd6c0"); P(0, H - 2, W, 2, "#8a846e"); P(4, 4, W - 8, H - 8, "#a8a088"); P(VM_OX - 4, VM_OY - 4, VM_W + 8, VM_H + 8, "#16141a");
  g.drawImage(scr, VM_OX, VM_OY);
  /* curved glass: a soft highlight, scanlines and a vignette */
  g.fillStyle = "rgba(255,255,255,.035)"; g.fillRect(VM_OX, VM_OY, VM_W, 40); g.fillStyle = "rgba(0,0,0,.12)"; for (let y = VM_OY; y < VM_OY + VM_H; y += 2) g.fillRect(VM_OX, y, VM_W, 1);
  const vg = g.createRadialGradient(VM_OX + 160, VM_OY + 100, 90, VM_OX + 160, VM_OY + 100, 210); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.45)"); g.fillStyle = vg; g.fillRect(VM_OX, VM_OY, VM_W, VM_H);
  if (VM.flash > 0) { g.fillStyle = "rgba(255,255,255," + VM.flash / 12 + ")"; g.fillRect(VM_OX, VM_OY, VM_W, VM_H); VM.flash--; }
  g.fillStyle = "#4a4436"; g.font = VM_FONT(5); g.fillText("EVOTEK 2100", 16, H - 6);
  P(W - 34, H - 15, 22, 9, "#5a5444"); P(W - 33, H - 14, 20, 7, VM.st === "off" ? "#8a8470" : "#cfc8b0"); g.fillStyle = "#2a2620"; g.font = VM_FONT(4); g.fillText("PWR", W - 29, H - 8.5); P(W - 42, H - 12, 3, 3, VM.st === "off" ? "#3a1a14" : "#6aff8a");
  /* the pointer */
  if (VM.st !== "off" && VM.ptr) { const cx = VM_OX + VM.cur.x, cy = VM_OY + VM.cur.y; g.fillStyle = "#000"; for (let i = 0; i < 9; i++) g.fillRect(cx, cy + i, Math.min(i, 6) + 1, 1); g.fillStyle = "#fff"; for (let i = 1; i < 8; i++) g.fillRect(cx + 1, cy + i, Math.min(i - 1, 5), 1); }
}
/* ---------------- the panel ---------------- */
function vmOpen() {
  p6Css(); $sx("click");
  crPanel("vmPanel", "THE SECURITY OFFICE COMPUTER", '<div style="position:relative"><canvas id="vmCv" class="p6cv" width="352" height="230" style="max-height:calc(58vh - 50px);margin:2px auto;touch-action:none;cursor:none;image-rendering:pixelated"></canvas>' +
    '<canvas id="vmKb" class="p6cv" width="384" height="112" style="max-height:18vh;touch-action:none;margin:2px auto"></canvas>' +
    '<div id="vmPrn" style="display:none;position:absolute;inset:0;z-index:30;background:rgba(4,6,12,.92);flex-direction:column;align-items:center;justify-content:center;gap:6px"><canvas id="vmPrCv" width="384" height="240" style="max-height:44vh;max-width:100%;image-rendering:pixelated"></canvas><div class="p6msg" id="vmPrMsg" style="font-size:7px;line-height:1.7;max-width:520px"></div><div class="btns"><button class="gbtn" id="vmPrOk" hidden>TAKE THE PRINTOUT</button><button class="gbtn" id="vmPrNote" hidden>READ THE RED PEN</button></div></div></div>' +
    '<div class="p6msg" id="vmMsg" style="font-size:6px;line-height:1.6"></div>',
    '<button class="gbtn" id="vmPow">POWER</button><button class="gbtn" data-cr="close">STEP AWAY</button>', (el, close) => {
      const cv = el.querySelector("#vmCv"), g = cv.getContext("2d"), kb = el.querySelector("#vmKb"), kg = kb.getContext("2d"), msg = (h) => el.querySelector("#vmMsg").innerHTML = h;
      const scr = document.createElement("canvas"); scr.width = VM_W; scr.height = VM_H; const sg = scr.getContext("2d"); VM.scr = scr;
      const prn = el.querySelector("#vmPrn"), pcv = el.querySelector("#vmPrCv"), pg = pcv.getContext("2d"), pmsg = (h) => el.querySelector("#vmPrMsg").innerHTML = h, pok = el.querySelector("#vmPrOk"), pnote = el.querySelector("#vmPrNote");
      g.imageSmoothingEnabled = !1; kg.imageSmoothingEnabled = !1; pg.imageSmoothingEnabled = !1;
      const hint = () => msg(VM.st === "off" ? "Press <b>POWER</b> (or the button on the monitor)." : VM.st === "login" ? "Log in as <b>NIGHTSHIFT</b>. Type the password on the keyboard and press ENTER." + (crS().n.pwKnown ? "" : " <span class='hint'>You don't know it yet: the desk drawers.</span>") :
        VM.st === "desk" ? (crHas("3.print") ? "The route is printed." : VM.shots.some((s) => s.map) ? "You have a screenshot of the map. Open <b>PRINTER 2100</b>, press PRINT and choose it." : "Find the harbor map in <b>FILES</b> (folders, or type in the search box). Show it on screen, then press <b>PrtSc</b>.") : "");
      const ui = { touch: 0, print: (n) => vmPrint(n) };
      const power = () => { if (VM.st === "off") { VM.st = "bios"; VM.t = 0; VM.boots++; VM.wins = []; $sx("click"); p6Tone(70, 0.6, "sine", 0.05, 60); } else { VM.st = "off"; VM.t = 0; VM.wins = []; $sx("click"); } hint(); };
      el.querySelector("#vmPow").onclick = power;
      const sp = (e) => { const [px, py] = cvPt(cv, e); return [px - VM_OX, py - VM_OY]; };
      cv.onpointerdown = (e) => { e.preventDefault(); ui.touch = e.pointerType === "touch" ? 1 : 0; const [x, y] = sp(e); VM.cur = { x: c3Clamp(x, 0, VM_W - 1), y: c3Clamp(y, 0, VM_H - 1) }; VM.ptr = 1;
        const [px, py] = cvPt(cv, e); if (px > VM_CW - 40 && py > VM_CH - 22) { power(); return; }
        if (x >= 0 && y >= 0 && x < VM_W && y < VM_H) { try { cv.setPointerCapture(e.pointerId); } catch (q) {} vmClick(x, y, scr, ui); hint(); } };
      cv.onpointermove = (e) => { const [x, y] = sp(e); VM.cur = { x: c3Clamp(x, 0, VM_W - 1), y: c3Clamp(y, 0, VM_H - 1) }; VM.ptr = 1; if (VM.drag) { const w = VM.drag.w; w.x = c3Clamp(x - VM.drag.dx, -w.w + 20, VM_W - 20); w.y = c3Clamp(y - VM.drag.dy, 0, VM_H - VM_TB - 12); } };
      cv.onpointerup = cv.onpointercancel = () => { VM.drag = null; };
      kb.onpointerdown = (e) => { e.preventDefault(); const [x, y] = cvPt(kb, e); const K = VM_KB.find((q) => vmIn(x, y, [q.x, q.y, q.w, q.h + 2])); if (K) { vmKey(K.k, scr); hint(); } };
      /* your own keyboard works too (PrtSc often only reports when it's released) */
      const map = (e) => { const k = e.key; if (k === "PrintScreen") return "PRTSC"; if (k === "Escape") return "ESC"; if (k === "Backspace") return "BKSP"; if (k === "Enter") return "ENTER"; if (k === " ") return "SPACE"; if (k && k.length === 1 && /[a-z0-9.\-]/i.test(k)) return k.toUpperCase(); return null; };
      const kd = (e) => { if (el.hidden) return; const k = map(e); if (!k) return; e.preventDefault(); e.stopPropagation(); if (k === "PRTSC") { ui.pdn = 1; } vmKey(k, scr); hint(); };
      const ku = (e) => { if (el.hidden) return; if (e.key === "PrintScreen") { e.preventDefault(); e.stopPropagation(); if (!ui.pdn) { vmKey("PRTSC", scr); hint(); } ui.pdn = 0; } };
      window.addEventListener("keydown", kd, true); window.addEventListener("keyup", ku, true);
      /* the print job: the printer beside the desk feeds out what the picture shows */
      const vmPrint = (n) => {
        const src = n.shot != null ? VM.shots[n.shot].c : vmImg(n.img), isMap = n.shot != null ? VM.shots[n.shot].map : false;
        VM.job = { t: 0, src, isMap, n }; prn.style.display = "flex"; pok.hidden = true; pnote.hidden = true; pmsg("<b>PRINTER 2100:</b> printing " + n.name + "…");
        p6Tone(90, 3.2, "sawtooth", 0.025, 110); for (let k = 0; k < 7; k++) p6Tone(600 + (k % 2) * 200, 0.08, "square", 0.015, 400, 0.3 + k * 0.42);
      };
      VM.printUI = vmPrint;
      pok.onclick = () => { const j = VM.job; VM.job = null; prn.style.display = "none"; if (j && j.isMap && !crHas("3.print")) { crGive("crroute", 1); crDo("3.print"); crS().n.vmShot = 1; c2Save(room); } hint(); };
      pnote.onclick = () => { pmsg("Printed with the map: Dr. Morrow's red pen, round the shipyard's dry dock: <b>'2nd site? Coils?'</b> He suspected the shipyard too, and never got to test it.");
        crEv("3route", "A route to the shipyard", "Printed from the security office computer: the harbor route from Downloads, screenshotted and sent to the Printer 2100. On it, in Dr. Morrow's handwriting, the shipyard's dry dock is circled: '2nd site? Coils?'"); };
      const drawPrinter = () => {
        const j = VM.job; if (!j) return; j.t++; const P = (x, y, w, h, c) => { pg.fillStyle = c; pg.fillRect(x, y, w, h); };
        P(0, 0, 384, 240, "#2a1e16"); P(0, 200, 384, 40, "#4a3424");
        /* the paper feeding out, revealing the picture line by line */
        const k = Math.min(1, j.t / 200), ph = 150 * k, px = 112, py = 92;
        P(px - 4, py - 4, 168, 8, "#1a1a22");
        if (ph > 0) { P(px, py, 160, ph, "#f4f2ec"); pg.drawImage(j.src, 0, 0, j.src.width, j.src.height * k, px + 6, py + 6, 148, Math.max(1, (ph - 12))); P(px, py + ph - 2, 160, 2, "rgba(0,0,0,.1)"); }
        /* the printer body over the top of the sheet */
        P(84, 40, 216, 56, "#3a3a46"); P(84, 40, 216, 3, "#5a5a68"); P(96, 30, 192, 12, "#e8e8ee"); P(92, 86, 200, 10, "#26262e"); P(270, 52, 18, 6, "#1a1a22"); P(274, 54, 4, 2, j.t % 20 < 10 && k < 1 ? "#ffb030" : "#6aff8a"); pg.fillStyle = "#c8c8d0"; pg.font = VM_FONT(6); pg.fillText("PRINTER 2100", 104, 70);
        if (k < 1) { const hy = 86 + Math.sin(j.t / 2) * 1; P(96 + ((j.t * 9) % 180), hy, 10, 4, "#8a8a96"); }
        if (j.t === 205) {
          pok.hidden = false;
          if (j.isMap) { pnote.hidden = false; $sx("success"); pmsg("<b>THE ROUTE, ON PAPER.</b> The plant, the river, the main bridge, the harbor and the shipyard, with a dotted route between them. Someone has drawn on the master copy in red pen."); }
          else { $sx("locked"); pmsg(j.n.shot != null ? "<b>That's a picture of the screen, but not of the map.</b> The map has to be <b>open and showing</b> (not hidden under another window) when you press PrtSc." : "<b>That's not the route.</b> It's " + j.n.name + ". The map you need is somewhere else: screenshot it first, then print the screenshot."); }
        }
      };
      hint();
      const loop = () => {
        if (el.hidden) { cancelAnimationFrame(VM.raf); window.removeEventListener("keydown", kd, true); window.removeEventListener("keyup", ku, true); VM.drag = null; return; }
        VM.t++;
        try { sg.clearRect(0, 0, VM_W, VM_H); vmDraw(sg); vmFrame(g, scr); vmKbDraw(kg); if (VM.job) drawPrinter(); } catch (e) { console.error("evoware", e); }
        VM.raf = requestAnimationFrame(loop);
      };
      cancelAnimationFrame(VM.raf); VM.raf = requestAnimationFrame(loop);
    });
}
/* ---------------- the quest, the terminal prop, the old shortcut ---------------- */
{
  const q = CR_Q[3][8];
  const subs = q.subs, pr = subs.findIndex((s) => s[0] === "3.print");
  subs.splice(pr, 0, ["3.pw", "Find the computer password (the desk drawers)", () => LM_ON()]);
  subs[pr + 1] = ["3.print", "Print the harbor map from the office computer"];
  delete LEAN["3.print"];
  const oh = Object.getOwnPropertyDescriptor(q, "hint"), v0 = oh && oh.value;
  Object.defineProperty(q, "hint", { get: () => (LM_ON() ? "The office computer can print a route to the harbor, but it's locked: the password is somewhere in the desk. Log in, find the map in the files, press PrtSc to screenshot it, then print the screenshot with PRINTER 2100." : v0), configurable: true });
  /* saves from before this update: a printed route means the password step is done too */
  const _st = c7Step; c7Step = function () { const r = _st.apply(this, arguments); try { if (crIs()) { const C = crS(); if (C.done["3.print"] && !C.done["3.pw"]) C.done["3.pw"] = 1; } } catch (e) {} return r; };
  const _cd = crDo; crDo = function (id) { const r = _cd.apply(this, arguments); try { if (id === "3.print" && !crS().done["3.pw"]) crS().done["3.pw"] = 1; } catch (e) {} return r; };
}
{
  const d = CR_R.crSec, t = d.props.find((p) => p.id === "term"), _u = t.use, _l = t.label;
  t.use = function () { if (!LM_ON() || !crHas("3.core")) return _u.apply(this, arguments); vmOpen(); };
  t.label = () => (LM_ON() && crHas("3.core") ? (crHas("3.print") ? "USE THE COMPUTER" : "THE COMPUTER: PRINT THE HARBOR MAP") : typeof _l === "function" ? _l() : _l);
  /* the old route-only test path (no __evoArcade) still prints in one step, and still counts the password step */
}
/* ---------------- dev entries and test hooks ---------------- */
const crDevCore = (C) => { C.ch = 3; ["3.leave", "3.sign", "3.route", "3.perim", "3.fence", "3.lights", "3.psign", "3.enter", "3.safe", "3.count", "3.office", "3.log", "3.fuse", "3.lift", "3.glass", "3.plate", "3.panel", "3.il1", "3.il2", "3.il3", "3.inst", "3.shut", "3.housing", "3.crank", "3.defend", "3.core", "3.shutters"].forEach((k) => C.done[k] = 1);
  delete C.done["3.pw"]; delete C.done["3.print"]; delete C.done["3.bay"]; Object.assign(C.n, { dopen: 1, fuse: 1, secCP: 1, gcp: 1, il: 3, il1: 1, il2: 1, il3: 1, drained: 1, wl: 0, code: 1, iso: 1, housing: 1, shutOpen: 1, pwKnown: 0, pw: 0, dw: null, sheet: null, vmShot: 0 });
  inv = inv.filter((k) => k !== "crpw" && k !== "crpad" && k !== "crroute"); inv.includes("crcore") || inv.push("crcore"); got.add("crcore"); VM.st = "off"; VM.wins = []; VM.shots = []; vmFolder(["Pictures", "Screenshots"]).kids = []; };
CR_DEV.push(["c3_rbooth", "CH3: THE YARD: THE GUARD BOOTH AND THE LINEMEN", () => crDevGo("crYard", BC_X + 20, (C) => { C.ch = 3; Object.assign(C.done, { "3.leave": 1, "3.sign": 1, "3.route": 1, "3.perim": 1, "3.fence": 1, "3.lights": 1, "3.psign": 1, "3.enter": 1 }); delete C.done["3.safe"]; delete C.done["3.office"]; C.n.dopen = 1; C.n.dark = 0; C.n.outro = 0; C.n.boothCP = 0; BC.charge = BC_MAX; })]);
CR_DEV.push(["c3_rdesk", "CH3: THE OFFICE DESK DRAWERS (AFTER THE CORE)", () => crDevGo("crSec", 96, crDevCore)]);
CR_DEV.push(["c3_rvm", "CH3: THE OFFICE COMPUTER (PASSWORD KNOWN)", () => crDevGo("crSec", 262, (C) => { crDevCore(C); C.n.pwKnown = 1; C.done["3.pw"] = 1; inv.push("crpw"); got.add("crpw"); })]);
try { C3_DEVBTN.push(["CHAPTER 3: THE PLANT YARD AND THE OFFICE COMPUTER", [["c3_rbooth", "YARD: GUARD BOOTH + LINEMEN"], ["c3_rdesk", "OFFICE: DESK DRAWERS"], ["c3_rvm", "OFFICE: EVOWARE COMPUTER"]]]); Jo.push(["c3_rbooth", "CH3: THE GUARD BOOTH + LINEMEN"], ["c3_rdesk", "CH3: OFFICE DESK DRAWERS"], ["c3_rvm", "CH3: EVOWARE COMPUTER"]); } catch (e) {}
window.__evoVM = { VM, open: vmOpen, key: (k) => vmKey(k, VM.scr || document.createElement("canvas")), click: (x, y) => vmClick(x, y, null, { touch: 1, print: (n) => VM.printUI && VM.printUI(n) }), mapShowing: vmMapShowing, fs: VM_FS, folder: vmFolder };
