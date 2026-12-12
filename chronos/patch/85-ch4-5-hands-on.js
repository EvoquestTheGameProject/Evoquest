/* ======================= CHAPTERS 4 AND 5: HANDS-ON, NOT "WALK THERE, PRESS THE BUTTON" =======================
   The played game (arcade) had trimmed chapters 4 and 5 down to walking about and holding a button while a bar filled.
   Now you find things, build things and work things out:
   * THE PLANK IS IN THE WORLD, NOT A TASK. The pile in the market has three boards lying in it. LOOK at each (a card floats
     over it, the same card format as the material tips), then TAKE one; take the wet or cracked one and it tells you why not.
     On the roofs you slide it across the gap and WALK over it: it bows in the middle under you and creaks.
   * THE WORKBENCH (CRAFT / C) builds more tools, each with its science: GRAPPLING HOOK (the market's trolley is a heap of
     scrap, nothing is handed over), LEVER BAR (the rusted hatch), BOLT CUTTERS (a compound lever) and a GRABBER (reach).
     Cards float over every parts heap so you always know what it is good for.
   * THE SIGNAL LAMP (pier): wire battery, fuse, switch and lamp terminal to terminal. A gap means no current; a loop without
     the lamp is a SHORT CIRCUIT and the fuse blows. Ohm's law says why it holds.
   * THE SPARES TIN (shipyard office): switch the booth's loads on one at a time and watch the ammeter, then fit a fuse and
     TEST it twice: everything on (must hold) and a fault (must blow before the cable cooks).
   * THE HATCH WHEEL (dock rim): rusted solid. Your push on the rim gives too little torque; build the lever bar.
   All panels are drawn at a whole-number pixel scale, so the pixel art stays crisp on any screen.
   Tests without arcade mode keep the old chapter (leanOn() is false there). */
const HO = { lc: null, ft: null, hw: null, plk: null, pl: { i: 0, seen: {} }, card: null, dust: [] };
const hoOn = () => typeof leanOn === "function" && leanOn() && typeof crIs === "function" && crIs();

/* ---------------- pixel drawing helpers (integer coordinates, crisp at any whole scale) ---------------- */
function hoCv(cv, LW, LH) { /* a canvas LWxLH logical px, drawn at the biggest whole-number scale that fits the panel */
  const dpr = window.devicePixelRatio || 1, host = cv.parentElement, avail = Math.max(200, (host && host.clientWidth) || 480);
  const k = Math.max(1, Math.min(6, Math.floor((avail * dpr) / LW)));
  cv.width = LW * k; cv.height = LH * k; cv._k = k; cv._lw = LW; cv._lh = LH;
  cv.style.cssText = "width:" + (LW * k) / dpr + "px;height:" + (LH * k) / dpr + "px;max-height:none;max-width:100%;object-fit:fill;image-rendering:pixelated;display:block;margin:6px auto;touch-action:none";
  const g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; return g;
}
const hoPt = (cv, e) => { const p = cvPt(cv, e), k = cv._k || 1; return [p[0] / k, p[1] / k]; };
const hoPx = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
function hoBox(g, x, y, w, h, c, hi, lo, ol) { x |= 0; y |= 0; w |= 0; h |= 0; if (ol) hoPx(g, x - 1, y - 1, w + 2, h + 2, ol); hoPx(g, x, y, w, h, c); if (hi) { hoPx(g, x, y, w, 1, hi); hoPx(g, x, y, 1, h, hi); } if (lo) { hoPx(g, x, y + h - 1, w, 1, lo); hoPx(g, x + w - 1, y, 1, h, lo); } }
function hoDisc(g, cx, cy, r, c) { cx |= 0; cy |= 0; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r + 0.5 - y * y)); hoPx(g, cx - w, cy + y, 2 * w + 1, 1, c); } }
function hoRing(g, cx, cy, r, th, c) { cx |= 0; cy |= 0; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r + 0.5 - y * y)), wi = r - th >= Math.abs(y) ? Math.round(Math.sqrt(Math.max(0, (r - th) * (r - th) + 0.5 - y * y))) : -1;
  if (wi < 0) hoPx(g, cx - w, cy + y, 2 * w + 1, 1, c); else { hoPx(g, cx - w, cy + y, w - wi, 1, c); hoPx(g, cx + wi + 1, cy + y, w - wi, 1, c); } } }
function hoLine(g, x0, y0, x1, y1, c, th) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); th = th || 1; const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy;
  for (let n = 0; n < 900; n++) { hoPx(g, x0, y0, th, th, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } } }
function hoCurvePt(A, B, sag, u) { return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * sag]; }
function hoCurve(g, A, B, sag, c, th, shade) { const N = 28; let P = A;
  if (shade) { for (let i = 1; i <= N; i++) { const Q = hoCurvePt(A, B, sag, i / N); hoLine(g, P[0] + 1, P[1] + 2, Q[0] + 1, Q[1] + 2, shade, th); P = Q; } P = A; }
  for (let i = 1; i <= N; i++) { const Q = hoCurvePt(A, B, sag, i / N); hoLine(g, P[0], P[1], Q[0], Q[1], c, th); P = Q; } }
function hoTxt(g, s, x, y, c, al, sz) { g.font = (sz || 8) + 'px "Press Start 2P",monospace'; g.textBaseline = "top"; g.textAlign = al || "left"; g.fillStyle = "#000"; g.fillText(s, x + 1, y + 1); g.fillStyle = c || "#e8e0c8"; g.fillText(s, x, y); g.textAlign = "left"; }
function hoDither(g, x, y, w, h, c, a) { g.fillStyle = c; for (let j = 0; j < h; j++) for (let i = (j + a) & 1; i < w; i += 2) g.fillRect(x + i, y + j, 1, 1); }
function hoLoop(key, el, draw) { const L = () => { if (el.hidden || !document.body.contains(el)) { HO[key + "Raf"] = 0; const s = HO[key]; if (s && s.cleanup) try { s.cleanup(); } catch (e) {} return; }
  try { draw(); } catch (e) { console.error("ho " + key, e); } HO[key + "Raf"] = requestAnimationFrame(L); }; cancelAnimationFrame(HO[key + "Raf"] || 0); HO[key + "Raf"] = requestAnimationFrame(L); }

/* ---------------- the floating card (the material-tip format, in the world) ---------------- */
function hoWrap(s, n) { const w = String(s).split(" "), L = []; let c = ""; for (const t of w) { if ((c + " " + t).trim().length > n) { L.push(c); c = t; } else c = (c + " " + t).trim(); } if (c) L.push(c); return L; }
function hoCard(x, y, title, text, ms) { HO.card = { room, x, y, title, text, lines: hoWrap(text, 38), t0: 0, ms: ms || 6500 }; hoCardTick(); }
/* the card is page text (crisp, same yellow-bordered look as the story toast), not tiny letters scaled up inside the world canvas */
function hoCardEl() {
  let el = document.getElementById("hoCard"); if (el) return el;
  const gt = document.getElementById("gt"); if (!gt || !gt.parentElement) return null;
  el = document.createElement("div"); el.id = "hoCard";
  el.style.cssText = "position:absolute;left:57%;top:6%;transform:translateX(-50%);width:min(420px,72vw);box-sizing:border-box;background:#10162cf0;border:2px solid #ffe070;color:#e8eaf4;font:8px/1.8 'Press Start 2P',monospace;padding:8px 10px;border-radius:3px;text-align:left;z-index:4;pointer-events:none;opacity:0;transition:opacity .25s;zoom:var(--hud,1)";
  const t = document.createElement("div"), b = document.createElement("div"); t.style.cssText = "color:#ffe070;margin-bottom:5px"; el.append(t, b); gt.parentElement.appendChild(el); return el;
}
function hoCardTick() {
  const el = hoCardEl(); if (!el) return; const C = HO.card, now = performance.now();
  if (C && C.room === room && !modal) { if (!C.t0) C.t0 = now; if (now - C.t0 > C.ms) HO.card = null; }
  const C2 = HO.card, on = !!(C2 && C2.room === room && !modal && hoOn());
  if (on && el._c !== C2) { el._c = C2; el.children[0].textContent = C2.title; el.children[1].textContent = C2.text; }
  el.style.opacity = on ? "1" : "0";
}
setInterval(() => { try { hoCardTick(); } catch (e) {} }, 50);
function hoCardDraw() { /* kept so the room hooks below still work; the card is drawn by hoCardTick */ }
/* parts heaps: a prop that tops your materials up and floats a card saying what they are good for */
function hoHeap(room0, id, x, label, show, need, title, tip, parts) {
  crAddProp(room0, { id, x, r: 14, label: () => (hoOn() && show() ? label : null), use: () => {
    const S = fkS(); let gave = [];
    for (const q in need) if ((S.m[q] || 0) < need[q]) { gave.push((need[q] - (S.m[q] || 0)) + " " + FK_MAT[q].n.toLowerCase()); S.m[q] = need[q]; }
    $sx(gave.length ? "pickup" : "click"); hoCard(x, C2_FLOOR - 26, title, tip, 7500);
    if (gave.length) toast("<b>" + title + ".</b> You take " + gave.join(", ") + ". " + parts + " Press <b>C</b> (or CRAFT) to build it.", 4200);
    try { c2Save(room); } catch (e) {} try { fkBtns(); } catch (e) {} } });
  const d = CR_R[room0], _bk = d.back;
  d.back = function () { const r = _bk ? _bk.apply(this, arguments) : undefined; if (hoOn() && show()) { try { const g = C2_FLOOR;
    fill("#14181e", x - 9, g - 3, 18, 3); fill("#5a646e", x - 8, g - 5, 9, 1.4); fill("#7a848e", x - 2, g - 6.4, 10, 1.4); fill("#a8521e", x + 3, g - 4, 4, 1); fill("#4a525c", x - 6, g - 2.4, 12, 1); fill("#c8d0d8", x - 6, g - 5.4, 2, 0.5);
    if ((CR.t + x) % 80 < 5) fill("#fff", x + 1 + (CR.t % 5), g - 6, 0.6, 0.6); } catch (e) {} } return r; };
}
for (const rid of ["hbMarket", "hbRoof", "hbUnder", "syWinch", "syRim"]) { const d = CR_R[rid]; if (!d) continue; const _f = d.front; d.front = function () { const r = _f ? _f.apply(this, arguments) : undefined; if (hoOn()) { try { hoCardDraw(); } catch (e) {} } return r; }; }

/* ---------------- 1. the searches are back, and the steps that were just buttons are hidden or real ---------------- */
const HO_BACK = ["4.rope", "4.hook", "4.plank", "4.fuse", "4.batt", "5.fuse", "5.remote", "5.cells", "4.intake"];
for (const id of HO_BACK) delete LEAN[id];
for (const ch of [4, 5]) for (const st of (CR_Q[ch] || [])) for (const s of st.subs) {
  if (HO_BACK.includes(s[0])) s[2] = undefined;
  if (s[0] === "4.plank" || s[0] === "4.gap") s[2] = () => !leanOn(); /* in the world, not on the list */
  if (s[0] === "4.hook") { const t0 = s[1]; Object.defineProperty(s, 1, { get: () => (leanOn() ? "Build a grappling hook at the workbench" : t0), configurable: true }); }
  if (s[0] === "4.intake") { const t0 = s[1]; Object.defineProperty(s, 1, { get: () => (leanOn() ? "Build a grabber and clear the pump intake" : t0), configurable: true }); }
}
const hoHint = (ch, i, t) => { const q = CR_Q[ch] && CR_Q[ch][i]; if (!q) return; const d0 = Object.getOwnPropertyDescriptor(q, "hint"), h0 = d0 && d0.get ? d0.get : () => d0.value; Object.defineProperty(q, "hint", { get: () => (leanOn() ? t : h0()), configurable: true }); };
hoHint(4, 2, "The way out is a fire-escape ladder, pulled up on a balcony. You need a rope and a hook to throw. The porter's trolley is a heap of scrap: build the hook at the workbench (CRAFT). Look through the plank pile and take a sound board for the rooftops.");
hoHint(4, 4, "Evolved walk in the rooms under the skylights. Don't stand on a skylight while one is underneath: wait behind a chimney until it moves on. Slide your plank across the gap, then find the radio by the aerial.");
hoHint(4, 6, "The hand pump can empty the underpass, but its intake is choked with rubbish jammed down the pipe. Build a grabber to reach it, then pump steadily. Don't stop on the cracked grates, and jump the drums the current carries.");
hoHint(4, 8, "The signal lamp on the pier is dead. Rewire the maintenance room's fuse cabinet to free the 10 A fuse, test the batteries on the charger and take a full one, then wire the lamp: battery, fuse, switch and lamp in one loop.");
hoHint(5, 3, "Use the map's key to find the crane controls, the chain winch, the flood gate and the coil store. The control booth's fuse blew: work out which spare it needs at the tin in the office. Then open the walkway gate with the card.");
hoHint(5, 10, "The hatch under the platform is rusted shut. A longer handle turns harder: build a LEVER BAR at the workbench (CRAFT) and slide it over a spoke. Then look at the magnetic assembly and read the warning plate.");

/* ---------------- 2. more recipes for the workbench (same blueprint format, own science) ---------------- */
FK_REC.hook = { n: "GRAPPLING HOOK", need: { scrap: 2, wire: 1 }, tool: "crhook", onMake: () => crDo("4.hook"),
  steps: [["scrap", "A stout <b>steel bar</b>. You will bend it into a J: the curve is what makes a hook a hook."],
    ["scrap", "Bend the tip back on itself into a <b>barb</b>. A rung slides in easily and can't slip back out the way it came."],
    ["wire", "Twist an <b>eye</b> in the top with <b>wire</b> and tie the rope through it. Pull on the rope and the load goes straight down the hook's curve, where it is strongest."]],
  done: "<b>CLINK.</b> It hangs well. A hook doesn't grip: it <b>holds by its shape</b>, so as long as the pull stays on the curve, it can't come off.",
  use: "At the market's balcony, walk to the throwing mark and aim the throw." };
FK_ART.hook = ["....aa....", "....ab....", "....ab....", "...abb....", "..abb.....", ".abbbbbba.", "..abbbba..", "....aa...."];
FK_REC.cut = { n: "BOLT CUTTERS", need: { scrap: 3 }, tool: "crcutters",
  steps: [["scrap", "Two <b>hardened jaws</b>: steel that is harder than the bolt, or it just dents."],
    ["scrap", "Two long <b>handles</b>, each one riveted to a jaw and crossing like scissors. The rivet is the pivot."],
    ["scrap", "Put the pivot <b>close to the jaws</b>: the jaws are short, the handles are long. That is a lever twice over."]],
  done: "<b>SNIP-TEST.</b> The jaws move a little while your hands move a lot, so they squeeze <b>many times harder than you can</b>: a long arm trades distance for force.",
  use: "Use them on the bent bracket's bolts at the winch." };
FK_ART.cut = ["..........", ".ab....ba.", "..ab..ba..", "...abba...", "....yy....", "...abba...", "..ab..ba..", ".ab....ba."];
FK_REC.grab = { n: "GRABBER", need: { scrap: 2, wire: 1 }, tool: "crgrab",
  steps: [["scrap", "A long <b>steel rod</b>: you hold one end and the other end reaches a metre down a pipe."],
    ["wire", "Twist <b>wire</b> into three springy fingers. They open when you let go and close when you pull the cord."],
    ["scrap", "Bend the <b>fingertips</b> inward. Closed fingers make a cage the rubbish can't slip out of."]],
  done: "<b>CLACK.</b> Tongs are levers with a long reach: <b>you stay out of the hole while the fingers do the work</b>.",
  use: "Use it on the pump's choked intake in the flooded underpass." };
FK_ART.grab = ["..........", "..aa......", "...bb.....", "....bb....", ".....bb...", "......bba.", ".....y..y.", "....y....y"];
FK_REC.bar = { n: "LEVER BAR", need: { scrap: 2, wire: 1 }, tool: "crbar",
  steps: [["scrap", "A length of <b>steel pipe</b>. Steel is stiff: it won't bend much when you lean on it."],
    ["scrap", "Sleeve a second pipe over the end: now the bar is <b>twice as long</b>, and so is your lever arm."],
    ["wire", "Bind the joint tight with <b>wire</b> so the two pipes can't slip apart under load."]],
  done: "<b>CLANK.</b> A metre of steel. Slide it over a spoke or a stuck handle and your push acts a long way from the centre: <b>the same push, much more turning.</b>",
  use: "It's a tool: use it on the rusted hatch at the dock rim (or anything else that's stuck)." };
FK_ART.bar = ["..........", "........ab", "......abba", "....abba..", "..abbayy..", "abba......", "ba........", ".........."];
{ const ART = { crbar: [FK_ART.bar, "Lever Bar", "YOUR FIELD WORKBENCH", "Two lengths of steel pipe sleeved together and bound with wire.", "Slide it over a spoke or handle for more turning force.", "About a metre of steel pipe, two pieces sleeved together and bound tight with copper wire.", "Turning force is called torque: force times the distance from the centre. A bar four times longer than your hand's grip turns four times as hard for the same push.", "Mechanics call a pipe over a spanner a 'cheater bar'. Door handles sit far from the hinge for the same reason."],
    crgrab: [FK_ART.grab, "Grabber", "YOUR FIELD WORKBENCH", "A long steel rod with three springy wire fingers on a cord.", "Reaches into pipes and holes you can't get your arm into.", "A rod about a metre long, with bent wire fingers that close when you pull the cord.", "A long tool lets you work somewhere your hand can't go. The fingers close because pulling the cord is a force that bends the springy wire inward.", "Litter pickers, surgeons' forceps and kitchen tongs all work this way."] };
  for (const k in ART) { const A = ART[k]; crItem(k, { n: A[1], where: A[2], why: A[3], info: A[4] }, { what: A[5], sci: A[6], real: A[7] }); }
  const _ic = crIcon; crIcon = function (k) { if (!ART[k]) return _ic.apply(this, arguments);
    return p6Sprite("ic_" + k, 24, 24, (t) => { p6Box(t, 1, 1, 22, 22, [[8, 12, 22], [8, 12, 22]], { bev: 0, nz: 0 }); ART[k][0].forEach((row, y) => { for (let x = 0; x < 10; x++) { const ch = row[x]; if (ch !== "." && FK_PAL[ch]) { const c = ewHex(FK_PAL[ch]); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) t.px(2 + x * 2 + dx, 4 + y * 2 + dy, c); } } }); }); }; }

/* ---------------- 3. the market: the plank pile is in the world; the trolley is a heap of scrap ---------------- */
const HK_TR_X = 420, PL_X = 636;
{
  const d = CR_R.hbMarket, pile = d.props.find((q) => q.id === "plank"), tr = d.props.find((q) => q.id === "hook");
  { const _l = tr.label, _u = tr.use;
    tr.label = () => (hoOn() ? (inv.includes("crhook") || crHas("4.hook") ? null : "RUMMAGE IN THE PORTER'S TROLLEY") : typeof _l === "function" ? _l() : _l);
    tr.use = function () { if (!hoOn()) return _u.apply(this, arguments); const S = fkS(), need = FK_REC.hook.need, gave = [];
      for (const q in need) if ((S.m[q] || 0) < need[q]) { gave.push((need[q] - (S.m[q] || 0)) + " " + FK_MAT[q].n.toLowerCase()); S.m[q] = need[q]; }
      $sx(gave.length ? "pickup" : "click"); hoCard(HK_TR_X, C2_FLOOR - 30, "PORTER'S TROLLEY", "Steel bars, a coil of wire and an old chain. Hooks hold by their shape: bend a bar into a J and a rung slides in but can't slip out.", 8000);
      if (gave.length) toast("<b>SCRAP.</b> You take " + gave.join(", ") + ". Enough for a <b>grappling hook</b>: press <b>C</b> (or CRAFT).", 4200);
      try { c2Save(room); } catch (e) {} try { fkBtns(); } catch (e) {} }; }
  /* the plank pile: LOOK at a board (card), then TAKE it */
  const P = HB_PLANKS, cur = () => P[HO.pl.i % P.length];
  { const _l = pile.label, _u = pile.use;
    pile.label = () => (hoOn() ? (crHas("4.plank") ? null : "LOOK AT THE NEXT PLANK") : typeof _l === "function" ? _l() : _l);
    pile.use = function () { if (!hoOn()) return _u.apply(this, arguments); if (HO.pl.seen[HO.pl.i] != null) HO.pl.i = (HO.pl.i + 1) % P.length; const p = cur(); HO.pl.seen[HO.pl.i] = 1; $sx("click"); hoCard(PL_X + 32, C2_FLOOR - 24, p[0], p[1], 9000); }; }
  crAddProp("hbMarket", { id: "pltake", x: PL_X + 60, r: 10, label: () => (hoOn() && !crHas("4.plank") && HO.pl.seen[HO.pl.i] ? "TAKE THIS PLANK" : null), use: () => {
    const p = cur(); if (p[2] !== "ok") { $sx("locked"); shake = Math.max(shake, 1); toast("<b>" + p[0] + ".</b> " + p[3] + " Put it back and look at the others.", 4800); return; }
    crGive("crplank", 0); crDo("4.plank"); $sx("success"); HO.card = null; toast("<b>" + p[0] + ".</b> " + p[3], 4800); } });
  const _bk = d.back;
  d.back = function () { const r = _bk ? _bk.apply(this, arguments) : undefined;
    if (hoOn() && !crHas("4.plank") && PL_X > camX - 70 && PL_X < camX + 200) { try { const g = C2_FLOOR, k = HO.pl.i % 3, T = CR.t;
      fill("#ffe070", PL_X - 1, g - k * 3.2 - 0.4, 66, 0.5); fill("#ffe070", PL_X - 1, g - k * 3.2 + 2.2, 66, 0.5);
      if (k === 1) for (const q of [8, 19, 30]) fill("#1a0e06", PL_X + q + (q & 1), g - k * 3.2 + 0.6, 0.6, 1.6); if (k === 0) for (let q = 0; q < 6; q++) fill("rgba(40,70,90,.5)", PL_X + 4 + q * 10, g - k * 3.2 + 1, 5, 1);
      const bob = Math.sin(T / 12) * 0.8; fill("#ffe070", PL_X + 31, g - 22 + bob, 2, 1); fill("#ffe070", PL_X + 31.5, g - 21 + bob, 1, 1); } catch (e) {} }
    return r; };
}

/* ---------------- 4. the rooftops: slide the plank out and walk on it (it bows under you) ---------------- */
{
  const d = CR_R.hbRoof, p = d.props.find((q) => q.id === "gap"), G0 = HB_RF_GAP[0], G1 = HB_RF_GAP[1];
  const _u = p.use, _l = p.label;
  p.label = () => (hoOn() && !hbN().plank && !HO.plk && inv.includes("crplank") ? "SLIDE THE PLANK ACROSS THE GAP" : hoOn() && HO.plk ? null : typeof _l === "function" ? _l() : _l);
  p.use = function () { if (!hoOn() || hbN().plank || !inv.includes("crplank")) return _u.apply(this, arguments); if (HO.plk) return; HO.plk = { t: 0 }; $sx("step"); };
  const _bk = d.back;
  d.back = function () {
    const g = C2_FLOOR, n = hbN(), K = HO.plk;
    const r = _bk ? _bk.apply(this, arguments) : undefined;
    try {
      if (hoOn() && K && !modal) K.t++;
      if (hoOn() && K) { const u = Math.min(1, K.t / 40), e = 1 - Math.pow(1 - u, 3), x = G0 - 6 - 62 + 62 * e, y = g + 1 - Math.sin(u * Math.PI) * 2.5;
        p6Draw(crK("plankW"), x, y); if (K.t % 7 === 3) { HO.dust.push({ x: x + 4, y: g + 1.5, v: -0.2, t: 0 }); $sx("step"); }
        if (K.t >= 40) { HO.plk = null; n.plank = 1; crTake("crplank"); $sx("clank"); shake = Math.max(shake, 2); crDo("4.gap"); for (let i = 0; i < 10; i++) HO.dust.push({ x: G0 - 4 + i * 5, y: g + 1.5, v: (i - 5) * 0.04, t: 0 });
          toast("<b>THE PLANK HOLDS.</b> A plank across a gap is a <b>beam</b>: your weight bends it, so each end needs a good bite on its roof. 3.6 m of board on a 2.4 m gap leaves 0.6 m at each end. Cross steadily.", 5200); } }
      /* the bow: a plank bends most in the middle, and it creaks as you go over */
      if (hoOn() && n.plank && player.y >= C2_FLOOR - 2 && player.x > G0 - 4 && player.x < G1 + 4) { const u = (player.x - (G0 - 4)) / (G1 - G0 + 8), sag = Math.sin(u * Math.PI) * 2.2;
        for (let x = G0 - 4; x < G1 + 4; x += 1) { const k2 = Math.sin(((x - (G0 - 4)) / (G1 - G0 + 8)) * Math.PI) * sag; fill("#4a2c14", x, g + 2 + k2, 1, 1.4); fill("#9a6a38", x, g + 1.2 + k2, 1, 0.8); }
        if (!HO.creak || CR.t - HO.creak > 55) { HO.creak = CR.t; $sx("creak"); } }
      HO.dust = HO.dust.filter((d2) => { d2.t++; d2.y -= 0.05; d2.x += d2.v; if (d2.t < 40) fill("rgba(200,190,170," + (0.5 * (1 - d2.t / 40)).toFixed(2) + ")", d2.x, d2.y, 1.2, 0.8); return d2.t < 40; });
    } catch (e) { console.error("roof plank", e); }
    return r;
  };
}

/* ---------------- 5. the flooded underpass: a grabber reaches the jammed rubbish ---------------- */
{
  const d = CR_R.hbUnder, p = d.props.find((q) => q.id === "intake"), _u = p.use, _l = p.label;
  p.label = () => (hoOn() && !crHas("4.intake") ? (inv.includes("crgrab") ? "REACH INTO THE PUMP INTAKE" : "THE PUMP INTAKE (JAMMED)") : typeof _l === "function" ? _l() : _l);
  p.use = function () { if (!hoOn() || crHas("4.intake")) return _u.apply(this, arguments);
    if (!inv.includes("crgrab")) { $sx("locked"); hoCard(HB_UP_INTAKE, C2_FLOOR - 24, "THE PUMP INTAKE", "Rubbish is jammed a metre down the pipe: too deep for your arm. You need something long that grips.", 7000); toast("A metre of rubbish is jammed down the pipe. Your arm won't reach: <b>build a grabber</b> at the workbench (CRAFT). The toolbox on the landing has parts.", 4200); return; }
    crAct(50, "REACHING DOWN THE PIPE", () => { hbUpN().intake = 3; $sx("crate"); crDo("4.intake"); toast("<b>INTAKE CLEAR.</b> The grabber's long reach pulled the whole clump out at once. Water swirls into the grate now.", 3200); }, "swing"); };
  hoHeap("hbUnder", "toolbox", HB_UP_LAND + 30, "OPEN THE FLOATING TOOLBOX", () => !inv.includes("crgrab") && !crHas("4.intake"), FK_REC.grab.need, "FLOATING TOOLBOX", "A long rod, twisted wire, a spring. Tongs are levers with a long reach: you stay out of the hole and the fingers do the work.", "Enough for a grabber.");
}

/* ---------------- 6. the winch house: bolt cutters are built, not taken ---------------- */
{
  const d = CR_R.syWinch, p = d.props.find((q) => q.id === "rack"), _u = p.use, _l = p.label;
  p.label = () => (hoOn() ? (inv.includes("crcutters") || syN().cutUsed || crHas("5.free") ? null : "SEARCH THE TOOL RACK (CUTTER PARTS)") : typeof _l === "function" ? _l() : _l);
  p.use = function () { if (!hoOn()) return _u.apply(this, arguments); const S = fkS(), need = FK_REC.cut.need, gave = [];
    for (const q in need) if ((S.m[q] || 0) < need[q]) { gave.push((need[q] - (S.m[q] || 0)) + " " + FK_MAT[q].n.toLowerCase()); S.m[q] = need[q]; }
    $sx(gave.length ? "pickup" : "click"); hoCard(SY_WN_RACK, C2_FLOOR - 32, "THE TOOL RACK", "Hardened jaws and long handles, but the cutters that hung here are gone. Two levers back to back make a cutter.", 8000);
    if (gave.length) toast("<b>THE TOOL RACK.</b> You take " + gave.join(", ") + ". Enough for <b>bolt cutters</b> (optional): press <b>C</b> (or CRAFT).", 4200);
    try { c2Save(room); } catch (e) {} try { fkBtns(); } catch (e) {} };
  /* the rack no longer shows cutters hanging on it until you have built a pair */
  const _bk = d.back; d.back = function () { const hide = hoOn() && !inv.includes("crcutters") && !syN().cutUsed; if (hide) inv.push("__cuthide"); let r; try { r = _bk ? _bk.apply(this, arguments) : undefined; } finally { if (hide) { const i = inv.lastIndexOf("__cuthide"); if (i >= 0) inv.splice(i, 1); } } return r; };
}

/* ---------------- 7. the signal lamp: wire it yourself (pier), drawn as a pixel bench ---------------- */
const LC_T = { "B+": [50, 42], "B-": [50, 90], F1: [92, 20], F2: [128, 20], S1: [152, 20], S2: [190, 20], L1: [214, 46], L2: [214, 90] };
const LC_C = { B: ["B+", "B-"], F: ["F1", "F2"], S: ["S1", "S2"], L: ["L1", "L2"] };
const LC_N = { B: "battery", F: "fuse", S: "switch", L: "lamp" };
const lcComp = (t) => t[0] === "B" ? "B" : t[0];
const lcOther = (t) => { const c = LC_C[lcComp(t)]; return c[0] === t ? c[1] : c[0]; };
/* walk the circuit from the battery's + terminal: returns { r: "open"|"short"|"nofuse"|"noswitch"|"ok"|"bare", seq, end } */
function lcTrace(W, blown) {
  const wireAt = (t) => { const w = W.find((q) => q[0] === t || q[1] === t); return w ? (w[0] === t ? w[1] : w[0]) : null; };
  const seq = []; let at = "B+", n = 0;
  while (n++ < 12) {
    const nx = wireAt(at); if (!nx) return { r: "open", seq, end: at };
    if (nx === "B-") break; if (nx === "B+") return { r: "open", seq, end: at };
    const c = lcComp(nx); if (seq.includes(c)) return { r: "open", seq, end: nx };
    seq.push(c); if (c === "F" && blown) return { r: "open", seq, end: nx, blown: 1 };
    at = lcOther(nx);
  }
  if (!seq.includes("L")) return { r: seq.includes("F") ? "short" : "bare", seq };
  if (!seq.includes("F")) return { r: "nofuse", seq };
  if (!seq.includes("S")) return { r: "noswitch", seq };
  return { r: "ok", seq, fuseFirst: seq[0] === "F" };
}
function lcOpen() {
  const st = HO.lc = { W: [], sel: null, on: 0, res: null, blown: 0, spark: 0, glow: 0 };
  crPanel("hoLamp", "WIRE THE SIGNAL LAMP", '<canvas id="lcCv" class="p6cv"></canvas><div class="p6msg" id="lcMsg" style="font-size:7px;line-height:1.7;min-height:30px">Tap a <b>terminal</b>, then another, to run a wire between them. Electricity needs <b>one complete loop</b> from the battery\'s + back to its &minus;.</div>',
    '<button class="gbtn" id="lcOn">SWITCH ON</button><button class="gbtn alt" id="lcClr">PULL ALL WIRES</button><button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#lcCv"), g = hoCv(cv, 256, 112), msg = el.querySelector("#lcMsg"), bOn = el.querySelector("#lcOn");
      el.querySelector("#lcClr").onclick = () => { if (st.won) return; st.W = []; st.sel = null; st.on = 0; st.res = null; $sx("click"); };
      cv.onpointerdown = (e) => {
        if (st.won) return; const [x, y] = hoPt(cv, e); const t = Object.keys(LC_T).find((k) => Math.hypot(LC_T[k][0] - x, LC_T[k][1] - y) < 9); if (!t) { st.sel = null; return; }
        st.on = 0; st.res = null;
        const has = st.W.findIndex((w) => w[0] === t || w[1] === t);
        if (st.sel == null) { if (has >= 0) { st.W.splice(has, 1); $sx("click"); msg.innerHTML = "Wire pulled off."; return; } st.sel = t; $sx("click"); return; }
        if (st.sel === t) { st.sel = null; return; }
        if (has >= 0) { $sx("locked"); msg.innerHTML = "That terminal already has a wire. Tap it on its own first to pull the wire off."; st.sel = null; return; }
        if (lcComp(st.sel) === lcComp(t)) { $sx("locked"); msg.innerHTML = "Both ends on the same " + LC_N[lcComp(t)] + "? That just goes round in a tiny circle. Wire it to a <b>different</b> part."; st.sel = null; return; }
        st.W.push([st.sel, t]); st.sel = null; $sx("clank"); p6Tone(600, 0.04, "triangle", 0.03);
      };
      bOn.onclick = () => {
        if (st.won) return; const R = lcTrace(st.W, st.blown); st.res = R; st.on = 1;
        if (R.r === "open") { $sx("locked"); msg.innerHTML = R.blown ? '<span class="no">Nothing.</span> The fuse is blown (the wire inside melted), so the loop has a gap. Pull it out and fit the spare.' : '<span class="no">OPEN CIRCUIT. Nothing happens.</span> The current has to get all the way round, from + through every part and back to &minus;. There is a gap at the <b>' + LC_N[lcComp(R.end)] + '</b>.'; return; }
        if (R.r === "short") { st.blown = 1; st.spark = 40; $sx("snap"); shake = Math.max(shake, 2); msg.innerHTML = '<span class="no">BANG! SHORT CIRCUIT.</span> With no lamp in the loop, almost nothing slows the current down: hundreds of amps for a moment. The thin wire inside the <b>fuse melted</b> and broke the loop before the cables could catch fire. That is exactly what a fuse is for.'; setTimeout(() => { if (st.won) return; st.blown = 0; msg.innerHTML += " <span class='hint'>You find a spare 10 A fuse in the lamp's service box and clip it in.</span>"; }, 2600); return; }
        if (R.r === "bare") { st.spark = 40; $sx("snap"); shake = Math.max(shake, 2); msg.innerHTML = '<span class="no">SHORT CIRCUIT, AND NO FUSE!</span> The wire hisses and smokes, and you rip it off. A short circuit with no fuse in the loop is how wiring fires start.'; st.W = st.W.filter((w) => !(w.includes("B+") || w.includes("B-"))); return; }
        if (R.r === "nofuse") { $sx("locked"); msg.innerHTML = '<span class="no">It lights... but there is no fuse in the loop.</span> If a wire rubbed through and shorted, nothing would stop the current. Put the <b>fuse</b> into the loop.'; return; }
        if (R.r === "noswitch") { $sx("locked"); msg.innerHTML = '<span class="no">It lights, but you can\'t turn it off.</span> The switch isn\'t in the loop. A switch works by <b>opening a gap</b> in the circuit, so it has to be part of it.'; return; }
        st.won = 1; st.glow = 1; $sx("success"); p6Tone(330, 0.4, "square", 0.05, 660);
        msg.innerHTML = '<span class="ok">THE LAMP SHINES.</span> One loop, every part in a row: a <b>series circuit</b>. The bulb\'s filament has a resistance of 2.4 &Omega;, so by <b>Ohm\'s law</b> the current is 12 V &divide; 2.4 &Omega; = <b>5 A</b>: under the fuse\'s 10 A, so it holds.' + (R.fuseFirst ? "" : " <span class='hint'>Tip: electricians put the fuse right after the battery's +, so a short anywhere along the wire still goes through it.</span>");
        setTimeout(() => { close(); const n = hbN(); n.lamp = 1; crTake("crfuse10"); crTake("crbatt"); crDo("4.lamp"); crCP(HB_PR_LAMP + 20); }, 3200);
      };
      hoLoop("lc", el, () => lcDraw(g));
    });
}
function lcDraw(g) {
  const st = HO.lc, T = performance.now() / 16 | 0, lit = st.won || (st.on && st.res && (st.res.r === "nofuse" || st.res.r === "noswitch"));
  hoPx(g, 0, 0, 256, 112, "#12151c"); for (let y = 0; y < 112; y += 4) hoPx(g, 0, y, 256, 1, "#171b24");
  hoBox(g, 4, 4, 248, 104, "#2c3446", "#4a5672", "#1c2230", "#0a0c12");
  for (const [x, y] of [[8, 8], [244, 8], [8, 100], [244, 100]]) { hoDisc(g, x, y, 2, "#8a94a8"); hoPx(g, x - 1, y, 3, 1, "#3a4258"); hoPx(g, x, y - 1, 1, 1, "#d8dce8"); }
  /* battery: label, ridges, red and blue terminals */
  hoBox(g, 20, 36, 48, 58, "#1a1a20", "#3a3a48", "#0a0a0e", "#000"); hoPx(g, 22, 52, 44, 24, "#c8a030"); hoPx(g, 22, 52, 44, 2, "#e8c85a"); hoPx(g, 22, 74, 44, 2, "#8a6a1a"); hoTxt(g, "12V", 44, 60, "#1a1204", "center", 8);
  for (let y = 40; y < 50; y += 3) hoPx(g, 24, y, 40, 1, "#2e2e3a"); hoBox(g, 44, 30, 12, 6, "#d84a3a", "#f08a7a", "#8a2418", "#000"); hoBox(g, 44, 94, 12, 4, "#3a5ad8", "#7a9af0", "#1a2a88", "#000");
  hoTxt(g, "+", 30, 30, "#ff8a6a"); hoTxt(g, "-", 30, 94, "#8ab0ff");
  /* fuse: a glass tube with a filament */
  hoBox(g, 96, 14, 28, 12, st.blown ? "#3a3030" : "#d8e8ec", st.blown ? "#5a4a4a" : "#fff", "#8aa0a8", "#000"); hoPx(g, 99, 19, 22, 2, st.blown ? "#1a1010" : "#e8b84a");
  if (st.blown) { hoPx(g, 107, 16, 6, 8, "#14100c"); hoPx(g, 109, 18, 2, 4, "#ff6a3a"); } hoBox(g, 92, 16, 6, 8, "#b8864a", "#e8b878", "#6a4a22", "#000"); hoBox(g, 122, 16, 6, 8, "#b8864a", "#e8b878", "#6a4a22", "#000"); hoTxt(g, "FUSE 10A", 110, 6, "#e8e0c8", "center", 6);
  /* switch: base, two posts, a blade that closes the gap */
  hoBox(g, 152, 14, 38, 12, "#444a5a", "#6a7490", "#262a36", "#000"); hoBox(g, 148, 16, 8, 8, "#b8864a", "#e8b878", "#6a4a22", "#000"); hoBox(g, 186, 16, 8, 8, "#b8864a", "#e8b878", "#6a4a22", "#000");
  if (st.on) hoLine(g, 153, 20, 189, 20, "#e8eaf0", 2); else hoLine(g, 153, 20, 175, 8, "#e8eaf0", 2); hoDisc(g, 153, 20, 2, "#9aa4b8"); hoTxt(g, "SWITCH", 171, 6, "#e8e0c8", "center", 6);
  /* lamp: base, glass bulb, filament, glow */
  hoBox(g, 206, 58, 16, 26, "#5a606e", "#8a92a6", "#2a2e38", "#000"); for (let y = 62; y < 82; y += 4) hoPx(g, 206, y, 16, 1, "#3a3e4a");
  hoDisc(g, 214, 52, 10, "#0a0a0e"); hoDisc(g, 214, 52, 9, lit ? "#fff6c0" : "#4a4a40"); if (lit) { hoDisc(g, 214, 52, 6, "#fffbe0"); for (const a of [[-3, -2], [3, -2], [-1, 2], [1, 2]]) hoPx(g, 214 + a[0], 52 + a[1], 1, 1, "#ff9a2a"); } else hoLine(g, 211, 54, 217, 54, "#8a8a7a", 1);
  hoPx(g, 209, 46, 3, 3, lit ? "#ffffff" : "#8a8a80");
  if (lit) { const gr = g.createRadialGradient(214, 52, 4, 214, 52, 56); gr.addColorStop(0, "rgba(255,240,170,.5)"); gr.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = gr; g.fillRect(150, 0, 106, 112); hoDither(g, 160, 8, 90, 90, "rgba(255,240,170,.12)", 0); }
  hoTxt(g, "LAMP", 214, 94, "#e8e0c8", "center", 6);
  /* the wires: a dark shadow under a copper core, flowing dots when it works */
  for (const [a, b] of st.W) { const A = LC_T[a], B = LC_T[b]; hoCurve(g, A, B, 10, "#e0782a", 2, "#1a0e06"); hoCurve(g, A, B, 10, "#f8b060", 1, null);
    if (st.won) for (let k = 0; k < 5; k++) { const u = (T / 45 + k / 5) % 1, P = hoCurvePt(A, B, 10, u); hoPx(g, P[0] - 1, P[1] - 1, 3, 3, "#fff6a0"); } }
  for (const k in LC_T) { const [x, y] = LC_T[k], used = st.W.some((w) => w.includes(k)), sel = st.sel === k, r = sel ? 5 + (T >> 3 & 1) : 4;
    hoDisc(g, x, y, r, "#000"); hoDisc(g, x, y, r - 1, sel ? "#ffe070" : used ? "#d8b060" : "#a8b0c0"); hoPx(g, x - 1, y - 1, 2, 2, "#1a1e26"); hoPx(g, x - 2, y - 2, 1, 1, "#fff"); }
  if (st.spark > 0) { st.spark--; for (let i = 0; i < 14; i++) hoPx(g, 110 + ((i * 53 + st.spark * 17) % 24), 12 + ((i * 29 + st.spark * 11) % 18), 2, 2, i % 2 ? "#fff" : "#ffb03a"); if (st.spark > 20) hoPx(g, 0, 0, 256, 112, "rgba(255,240,200,.25)"); }
}
{
  const p = CR_R.hbPier && CR_R.hbPier.props.find((q) => q.id === "lamp");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !hbN().lamp && inv.includes("crfuse10") && inv.includes("crbatt") ? "WIRE UP THE SIGNAL LAMP" : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || hbN().lamp || !(inv.includes("crfuse10") && inv.includes("crbatt"))) return _u.apply(this, arguments); lcOpen(); }; }
}

/* ---------------- 8. the spares tin: a live ammeter, then TEST the fuse twice ---------------- */
const FT_LOAD = [["MONITORS", 240], ["COMPUTER", 450], ["HEATER", 2000], ["LIGHTS", 300]];
const FT_V = 230, FT_CABLE = 16, FT_OPTS = [5, 10, 15, 30], FT_FAULT = 24;
const ftAmps = (on) => FT_LOAD.reduce((a, q, i) => a + (on == null || on[i] ? q[1] : 0), 0) / FT_V;
/* "low" blows with everything on, "high" would let a fault cook the 16 A cable, "ok" passes both tests */
function ftJudge(a) { const I = ftAmps(); if (a < I) return "low"; if (a > FT_CABLE) return "high"; return "ok"; }
function ftOpen() {
  const st = HO.ft = { on: [0, 0, 0, 0], fuse: 0, blown: 0, heat: 0, test: null, passed: {}, t: 0, spark: 0, I: 0 };
  const rows = FT_LOAD.map((q, i) => '<button class="gbtn alt" data-ld="' + i + '" style="min-width:0;padding:5px 7px;font-size:6px">' + q[0] + " " + q[1] + " W</button>").join("");
  const envs = FT_OPTS.map((a) => '<button class="gbtn" data-ft="' + a + '" style="min-width:0;padding:6px 9px">' + a + " A</button>").join("");
  crPanel("hoFuse", "THE SPARES TIN", '<canvas id="ftCv" class="p6cv"></canvas><div class="p6msg" style="font-size:7px;line-height:1.7;text-align:left">The booth\'s fuse blew. Load plate: <span style="color:#ffe070">230 V &middot; CABLE RATED 16 A MAX</span>. Switch each load on and read the ammeter, then fit a fuse from the tin:</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0">' + rows + '</div><div style="display:flex;gap:4px;justify-content:center;margin:4px 0">' + envs + '</div><div style="display:flex;gap:4px;justify-content:center;margin:4px 0"><button class="gbtn alt" id="ftAll">TEST: EVERYTHING ON</button><button class="gbtn alt" id="ftFlt">TEST: A FAULT</button></div><div class="p6msg" id="ftMsg" style="font-size:7px;line-height:1.7;min-height:30px">A fuse must carry what the booth normally draws, but blow before the cable can overheat.</div>',
    '<button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#ftCv"), g = hoCv(cv, 256, 112), msg = el.querySelector("#ftMsg");
      const say = (h) => { msg.innerHTML = h; };
      el.querySelectorAll("[data-ld]").forEach((b) => b.onclick = () => { if (st.test) return; const i = +b.dataset.ld; st.on[i] = st.on[i] ? 0 : 1; b.classList.toggle("on", !!st.on[i]); $sx("click");
        say("Ammeter: <b>" + ftAmps(st.on).toFixed(1) + " A</b>. Power is voltage times current (<b>P = V &times; I</b>), so <b>I = P &divide; V</b>: " + st.on.reduce((a, o, k) => a + (o ? FT_LOAD[k][1] : 0), 0) + " W &divide; 230 V."); });
      el.querySelectorAll("[data-ft]").forEach((b) => b.onclick = () => { if (st.test) return; st.fuse = +b.dataset.ft; st.blown = 0; st.heat = 0; st.passed = {}; $sx("clank"); say("A <b>" + st.fuse + " A</b> fuse is clipped in. Now test it."); });
      const run = (k) => { if (st.test) return; if (!st.fuse) { $sx("locked"); say("Fit a fuse first: pick an envelope from the tin."); return; } if (st.blown) { st.blown = 0; st.heat = 0; }
        if (k === "all") { st.on = [1, 1, 1, 1]; el.querySelectorAll("[data-ld]").forEach((b) => b.classList.add("on")); }
        st.test = { k, t: 0 }; st.heat = 0; $sx("click"); };
      el.querySelector("#ftAll").onclick = () => run("all"); el.querySelector("#ftFlt").onclick = () => run("fault");
      st.say = say; st.close = close;
      hoLoop("ft", el, () => { ftStep(); ftDraw(g); });
    });
}
function ftOff() { const st = HO.ft; st.on = [0, 0, 0, 0]; document.querySelectorAll("#hoFuse [data-ld]").forEach((b) => b.classList.remove("on")); }
function ftStep() {
  const st = HO.ft; st.t++; const T = st.test;
  let I = st.blown ? 0 : ftAmps(st.on);
  if (T && !st.blown) { T.t++; if (T.k === "fault") I = FT_FAULT; }
  st.I += (I - st.I) * 0.15;
  /* the cable heats when it carries more than it is rated for */
  if (!st.blown && st.I > FT_CABLE) st.heat = Math.min(100, st.heat + (st.I - FT_CABLE) * 0.5); else st.heat = Math.max(0, st.heat - 1.2);
  if (T && st.test && !st.blown && st.fuse && st.I > st.fuse + 0.5 && T.t > 24) { st.blown = 1; st.spark = 30; $sx("snap"); shake = Math.max(shake, 2); ftOff();
    if (T.k === "all") { st.say('<span class="no">POP! A ' + st.fuse + ' A fuse is too small.</span> With everything on the booth draws <b>' + ftAmps().toFixed(1) + ' A</b>, more than the fuse can carry, so its thin wire melted on a perfectly normal day.'); st.test = null; }
    else { st.passed.fault = 1; st.say('<span class="ok">POP! The fuse blew before the cable got hot.</span> A fault pushed ' + FT_FAULT + ' A through the line: more than the fuse\'s ' + st.fuse + ' A, so it melted and cut the power. <b>The fuse protects the cable.</b>'); st.test = null; ftCheck(); } }
  if (T && st.test && !st.blown && T.k === "all" && T.t > 110) { st.passed.all = 1; st.say('<span class="ok">It holds.</span> ' + ftAmps().toFixed(1) + ' A is well inside the ' + st.fuse + ' A fuse. Now see what it does in a <b>fault</b>.'); st.test = null; ftCheck(); }
  if (T && st.test && !st.blown && T.k === "fault" && st.heat >= 100) { st.blown = 1; st.spark = 40; $sx("snap"); shake = Math.max(shake, 3); ftOff(); st.say('<span class="no">THE CABLE MELTED!</span> A ' + st.fuse + ' A fuse let ' + FT_FAULT + ' A run down a cable rated for only ' + FT_CABLE + ' A. The wire got hotter and hotter until its insulation cooked. <b>A fuse bigger than the cable lets the cable burn instead.</b>'); st.test = null; st.heat = 100; }
  if (T && st.test && T.k === "fault" && !st.blown && st.fuse > FT_FAULT && T.t === 60) st.say("<b>" + st.fuse + " A</b> and the fault is only " + FT_FAULT + " A, so it isn't blowing. Watch the cable...");
}
function ftCheck() { const st = HO.ft; if (st.passed.all && st.passed.fault && ftJudge(st.fuse) === "ok") { st.say('<span class="ok">' + st.fuse + ' A: RIGHT.</span> It carries the ' + ftAmps().toFixed(1) + ' A the booth normally draws and still blows before the cable\'s ' + FT_CABLE + ' A limit. You take the spare.'); setTimeout(() => { if (st.close) st.close(); crGive("crfuse15", 1); crDo("5.fuse"); }, 2600); } }
function ftDraw(g) {
  const st = HO.ft, T = performance.now() / 16 | 0, hot = st.heat / 100;
  hoPx(g, 0, 0, 256, 112, "#10141a"); for (let y = 0; y < 112; y += 4) hoPx(g, 0, y, 256, 1, "#151a22");
  const X = [12, 62, 112, 162], names = ["SCREENS", "PC", "HEATER", "LIGHTS"];
  for (let i = 0; i < 4; i++) { const x = X[i], on = st.on[i] && !st.blown;
    hoBox(g, x, 56, 44, 40, "#262c3a", "#3e4860", "#141822", "#000");
    if (i === 0) { for (let k = 0; k < 2; k++) { hoBox(g, x + 4 + k * 20, 62, 16, 12, on ? "#58e0f0" : "#10242a", "#fff", "#0a1418", "#000"); if (on) hoDither(g, x + 5 + k * 20, 63, 14, 10, "#2ab0c8", T >> 3); hoPx(g, x + 11 + k * 20, 74, 2, 3, "#5a6270"); }
      for (let k = 0; k < 2; k++) hoBox(g, x + 4 + k * 20, 80, 16, 10, on ? "#48d0e0" : "#10242a", "#d8ffff", "#0a1418", "#000"); }
    if (i === 1) { hoBox(g, x + 6, 62, 32, 22, on ? "#2a3a50" : "#14181e", "#4a5a78", "#0a0e14", "#000"); if (on) for (let k = 0; k < 5; k++) hoPx(g, x + 9, 65 + k * 4, 6 + ((T + k * 7) % 14), 1, "#7af08a"); hoBox(g, x + 12, 88, 20, 4, "#4a5260", "#7a8498", "#2a303a", "#000"); }
    if (i === 2) { hoBox(g, x + 6, 62, 32, 28, "#3a3036", "#5a4a52", "#1a1418", "#000"); for (let k = 0; k < 4; k++) hoPx(g, x + 10, 66 + k * 6, 24, 2, on ? ((T + k * 5) % 14 < 9 ? "#ff6a2a" : "#ff9a4a") : "#4a3a3a"); if (on) hoDither(g, x + 4, 52, 36, 10, "rgba(255,120,40,.35)", T >> 2); }
    if (i === 3) { for (let k = 0; k < 3; k++) { hoLine(g, x + 10 + k * 12, 60, x + 10 + k * 12, 70, "#5a606e", 1); hoDisc(g, x + 10 + k * 12, 76, 5, on ? "#fff2a0" : "#3a3a30"); if (on) hoDisc(g, x + 10 + k * 12, 76, 2, "#fff"); } if (on) hoDither(g, x + 2, 68, 40, 26, "rgba(255,240,160,.22)", T >> 3); }
    hoTxt(g, names[i], x + 22, 100, on ? "#e8e0c8" : "#7a8090", "center", 6); }
  /* the ammeter dial */
  const cx = 224, cy = 40; hoDisc(g, cx, cy, 24, "#000"); hoDisc(g, cx, cy, 23, "#d8d4c0"); hoPx(g, cx - 23, cy + 1, 47, 24, "#10141a");
  for (let a = 0; a <= 10; a++) { const ang = Math.PI * (1 - a / 10); hoLine(g, cx + Math.cos(ang) * 19, cy - Math.sin(ang) * 19, cx + Math.cos(ang) * 22, cy - Math.sin(ang) * 22, a >= 6 ? "#c83a2a" : "#1a1a1a", 1); }
  const val = Math.min(30, st.I), ang = Math.PI * (1 - val / 30); hoLine(g, cx, cy, cx + Math.cos(ang) * 17, cy - Math.sin(ang) * 17, "#e83a2a", 1); hoDisc(g, cx, cy, 2, "#222");
  hoTxt(g, st.I.toFixed(1) + " A", cx, cy + 13, "#ffe070", "center", 6);
  /* the fuse holder and the cable run (it glows as it overheats) */
  hoBox(g, 168, 8, 44, 14, "#2a2e3a", "#464e62", "#141822", "#000");
  hoBox(g, 174, 11, 32, 8, st.blown ? "#3a3030" : "#d8e8ec", st.blown ? "#5a4a4a" : "#fff", "#8aa0a8", "#000"); hoPx(g, 177, 14, 26, 2, st.blown ? "#14100c" : "#e8b84a");
  if (st.blown) hoPx(g, 188, 12, 5, 6, "#14100c"); hoTxt(g, st.fuse ? st.fuse + " A" : "NO FUSE", 190, 24, st.fuse ? "#e8e0c8" : "#ff8a6a", "center", 6);
  const cable = hot < 0.3 ? "#5a6270" : hot < 0.6 ? "#c89040" : hot < 0.9 ? "#e85a2a" : "#ff2a2a";
  hoLine(g, 34, 56, 34, 48, cable, 2); hoLine(g, 34, 48, 214, 48, cable, 2); hoLine(g, 214, 48, 214, 22, cable, 2); for (const x of X) hoLine(g, x + 22, 56, x + 22, 48, cable, 2);
  hoLine(g, 168, 15, 120, 15, cable, 2); hoLine(g, 120, 15, 120, 48, cable, 2);
  hoTxt(g, "CABLE 16 A", 40, 36, hot > 0.3 ? "#ffb04a" : "#9aa4b8", "left", 6);
  if (hot > 0.4) for (let i = 0; i < 6; i++) { const u = ((T * 0.7 + i * 17) % 60) / 60; hoPx(g, 60 + i * 26, 46 - u * 24, 2, 2, "rgba(190,190,200," + (0.5 * (1 - u)).toFixed(2) + ")"); }
  if (st.spark > 0) { st.spark--; for (let i = 0; i < 12; i++) hoPx(g, 176 + ((i * 53 + st.spark * 13) % 30), 8 + ((i * 29 + st.spark * 7) % 16), 2, 2, i % 2 ? "#fff" : "#ffb03a"); if (st.spark > 20) hoPx(g, 0, 0, 256, 112, "rgba(255,240,200,.2)"); }
  if (st.test) { hoPx(g, 8, 6, 100, 8, "#000"); hoPx(g, 9, 7, Math.min(98, st.test.k === "all" ? st.test.t * 98 / 110 : st.heat * 0.98), 6, st.test.k === "all" ? "#7aff8a" : "#ff8a3a"); hoTxt(g, st.test.k === "all" ? "TEST: ALL ON" : "TEST: FAULT", 8, 16, "#e8e0c8", "left", 6); }
}
{
  const p = CR_R.syOffice && CR_R.syOffice.props.find((q) => q.id === "fuse");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !crHas("5.fuse") ? "THE SPARES TIN: WHICH FUSE?" : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || crHas("5.fuse")) return _u.apply(this, arguments); ftOpen(); }; }
}

/* ---------------- 9. the hatch wheel: torque, and the lever bar you build (dock rim) ---------------- */
const HW = { NEED: 160, F: 250, R0: 0.25, R1: 1.0, TURNS: 3 };
function hwOpen() {
  const st = HO.hw = { bar: 0, push: 0, f: 0, ang: 0, free: 0, turned: 0, best: 0, crack: 0, won: 0, rust: [] };
  crPanel("hoHatch", "THE HATCH WHEEL", '<canvas id="hwCv" class="p6cv"></canvas><div class="p6msg" id="hwMsg" style="font-size:7px;line-height:1.7;min-height:30px">Rust has glued the hatch\'s seal. <b>Hold PUSH</b> to heave on the wheel\'s rim with everything you\'ve got.</div>',
    '<button class="gbtn" id="hwPush" style="touch-action:none">PUSH (HOLD)</button><button class="gbtn alt" id="hwBar">SLIDE THE BAR ON</button><button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#hwCv"), g = hoCv(cv, 256, 112), msg = el.querySelector("#hwMsg"), bP = el.querySelector("#hwPush"), bB = el.querySelector("#hwBar");
      const sync = () => { bB.hidden = !inv.includes("crbar") || st.bar; };
      bB.onclick = () => { if (!inv.includes("crbar")) return; st.bar = 1; $sx("clank"); sync(); msg.innerHTML = "The bar slides over a spoke. Your hands are now <b>" + HW.R1.toFixed(1) + " m</b> from the centre instead of " + HW.R0.toFixed(2) + " m. <b>Hold PUSH.</b>"; };
      const down = (e) => { e && e.preventDefault(); if (st.won) return; st.push = 1; }, up = () => { if (!st.push) return; st.push = 0; st.release && st.release(); };
      bP.addEventListener("pointerdown", down); bP.addEventListener("pointerup", up); bP.addEventListener("pointerleave", up); bP.addEventListener("pointercancel", up);
      const kd = (e) => { if ((e.key === " " || e.key === "e" || e.key === "E") && !e.repeat) { down(e); } }, ku = (e) => { if (e.key === " " || e.key === "e" || e.key === "E") up(); };
      document.addEventListener("keydown", kd); document.addEventListener("keyup", ku);
      st.cleanup = () => { document.removeEventListener("keydown", kd); document.removeEventListener("keyup", ku); };
      st.release = () => { if (st.free || st.won) return; const tq = Math.round(st.best);
        if (!st.bar) msg.innerHTML = '<span class="no">It won\'t budge.</span> Your hardest push is about <b>' + HW.F + ' N</b>, on a rim <b>' + HW.R0.toFixed(2) + ' m</b> from the centre: <b>torque = force &times; distance = ' + tq + ' N&middot;m</b>. The rust needs about ' + HW.NEED + '. You can\'t push harder, but you could push <b>further from the centre</b>.' + (inv.includes("crbar") ? " <b>Slide the lever bar on.</b>" : " <span class='hint'>Build a LEVER BAR at the workbench (CRAFT): 2 scrap steel and a wire. There's a heap of offcuts by the dock rim's entrance.</span>");
        st.best = 0; st.f = 0; };
      st.msg = (h) => msg.innerHTML = h;
      st.finish = () => { st.cleanup(); close(); crDo("5.hatch"); crEv("5lever", "Torque: why the bar worked", "The hatch needed about " + HW.NEED + " N·m to break the rust. Pushing on the rim (" + HW.R0 + " m) gave " + Math.round(HW.F * HW.R0) + " N·m; the same push on the lever bar (" + HW.R1 + " m) gave " + Math.round(HW.F * HW.R1) + " N·m. Torque = force × distance from the pivot."); crGo("syDock", 44, 1, "clank"); };
      const _cl = el.querySelector("[data-cr=close]"); if (_cl) _cl.addEventListener("click", () => st.cleanup && st.cleanup());
      sync(); hoLoop("hw", el, () => { hwStep(); hwDraw(g); });
    });
}
function hwStep() {
  const st = HO.hw; if (!st || st.won) return; const r = st.bar ? HW.R1 : HW.R0;
  if (st.push) { st.f = Math.min(HW.F, st.f + HW.F / 70); } else st.f = Math.max(0, st.f - HW.F / 20);
  const tq = st.f * r; st.best = Math.max(st.best, tq);
  if (!st.free && tq >= HW.NEED) { st.free = 1; st.crack = 30; $sx("snap"); shake = Math.max(shake, 2); for (let i = 0; i < 18; i++) st.rust.push({ x: 84 + (Math.random() - 0.5) * 70, y: 58 + (Math.random() - 0.5) * 56, vx: (Math.random() - 0.5) * 1.4, vy: Math.random() * 0.4, t: 0 }); st.msg('<span class="ok">CRACK!</span> The rust seal breaks: ' + HW.F + ' N &times; ' + r.toFixed(1) + ' m = <b>' + Math.round(HW.F * r) + ' N&middot;m</b>, well over the ' + HW.NEED + ' it needed. <b>Keep pushing</b> to wind it open.'); }
  if (st.free && st.push) { st.ang += 0.07; st.turned += 0.07; if (((st.turned / (Math.PI * 2)) | 0) !== (((st.turned - 0.07) / (Math.PI * 2)) | 0)) $sx("clank"); }
  else if (!st.free && st.push) st.ang = Math.sin(performance.now() / 30) * 0.02 * (tq / HW.NEED);
  if (st.free && st.turned >= HW.TURNS * Math.PI * 2) { st.won = 1; $sx("door"); st.msg('<span class="ok">THE HATCH SWINGS UP.</span> A long lever doesn\'t make you stronger: it lets the <b>same push turn harder</b>, because it acts further from the pivot. Spanners, door handles and bottle openers all use it.'); setTimeout(() => st.finish(), 2200); }
}
function hwDraw(g) {
  const st = HO.hw, cx = 84, cy = 58, tq = st.f * (st.bar ? HW.R1 : HW.R0);
  hoPx(g, 0, 0, 256, 112, "#12171c"); for (let y = 0; y < 112; y += 4) hoPx(g, 0, y, 256, 1, "#161c22");
  for (let i = 0; i < 30; i++) hoPx(g, (i * 71) % 256, (i * 43) % 112, 12, 1, "rgba(120,140,150,.07)");
  /* the hatch: a steel ring with bolts, rust streaks while it's stuck, the wheel with four spokes that turns */
  hoDisc(g, cx, cy, 46, "#0a0e12"); hoDisc(g, cx, cy, 44, "#3a444c"); hoDisc(g, cx, cy, 40, "#2c353c"); hoRing(g, cx, cy, 44, 2, "#56626c");
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, bx = cx + Math.round(Math.cos(a) * 42), by = cy + Math.round(Math.sin(a) * 42); hoDisc(g, bx, by, 2, "#7a5a32"); hoPx(g, bx - 1, by - 1, 1, 1, "#c8a060"); }
  if (!st.free) for (let i = 0; i < 28; i++) { const a = i * 0.9, rr = 22 + (i * 7 % 17); hoPx(g, cx + Math.round(Math.cos(a) * rr), cy + Math.round(Math.sin(a) * rr), 3, 2, i % 3 ? "rgba(168,84,30,.7)" : "rgba(120,56,20,.7)"); }
  const sp = (a, r0, r1, c, th) => hoLine(g, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, c, th);
  for (let k = 0; k < 4; k++) { const a = st.ang + k * Math.PI / 2; sp(a, 4, 28, "#1a1812", 4); sp(a, 4, 28, "#8a8272", 2); sp(a - 0.05, 4, 28, "#c8c0b0", 1); }
  for (let q = 0; q < 28; q++) { const a = st.ang + q / 28 * Math.PI * 2, x = cx + Math.round(Math.cos(a) * 28), y = cy + Math.round(Math.sin(a) * 28); hoPx(g, x - 1, y - 1, 3, 3, "#1a1812"); hoPx(g, x, y, 1, 1, q < 14 ? "#b8b0a0" : "#8a8272"); }
  hoDisc(g, cx, cy, 6, "#1a1812"); hoDisc(g, cx, cy, 5, "#6a6458"); hoPx(g, cx - 2, cy - 2, 2, 2, "#c8c0b0");
  if (st.bar) { const a = st.ang; sp(a, 22, 92, "#262c34", 5); sp(a, 22, 92, "#9aa4b0", 2); sp(a, 60, 62, "#c86a2a", 5); sp(a, 34, 36, "#c86a2a", 5); }
  /* the push arrow at your hands */
  const hr = st.bar ? 88 : 28, hx = Math.round(cx + Math.cos(st.ang) * hr), hy = Math.round(cy + Math.sin(st.ang) * hr);
  if (st.f > 1) { const L = 6 + Math.round(st.f / HW.F * 18); hoPx(g, hx - 1, hy - L - 4, 3, L, "#ffd23a"); for (let i = 0; i < 4; i++) hoPx(g, hx - 3 + i, hy - 4 + i, 7 - i * 2, 1, "#ffd23a"); }
  /* the torque meter with the RUST line */
  const mx = 200, my = 8, mh = 66, sc = mh / 280; hoBox(g, mx, my, 16, mh, "#0a0e12", "#2a323c", "#000", "#000");
  const bh = Math.round(tq * sc); hoPx(g, mx + 2, my + mh - bh - 1, 12, bh, tq >= HW.NEED ? "#7aff8a" : "#ffb04a"); if (bh > 1) hoPx(g, mx + 2, my + mh - bh - 1, 12, 1, "#fff");
  hoPx(g, mx - 3, my + mh - Math.round(HW.NEED * sc) - 1, 22, 2, "#ff6a4a"); hoTxt(g, "RUST", mx - 5, my + mh - Math.round(HW.NEED * sc) - 9, "#ff8a6a", "right", 6);
  hoTxt(g, "TORQUE", mx + 8, my + mh + 5, "#e8e0c8", "center", 6); hoTxt(g, Math.round(tq) + " N.m", mx + 8, my + mh + 15, "#ffe070", "center", 6);
  hoTxt(g, "PUSH " + Math.round(st.f) + " N", 6, 5, "#e8e0c8", "left", 6); hoTxt(g, "ARM " + (st.bar ? HW.R1 : HW.R0).toFixed(2) + " m", 6, 14, st.bar ? "#7aff8a" : "#e8e0c8", "left", 6);
  if (st.free) hoTxt(g, "TURNS " + Math.min(HW.TURNS, st.turned / 6.283).toFixed(1) + " / " + HW.TURNS, 6, 102, "#7aff8a", "left", 6);
  st.rust = st.rust.filter((r) => { r.t++; r.x += r.vx; r.y += r.vy; r.vy += 0.08; hoPx(g, r.x, r.y, 2, 2, r.t & 2 ? "#a8541e" : "#7a3a14"); return r.t < 40; });
}
{
  const p = CR_R.syRim && CR_R.syRim.props.find((q) => q.id === "hatch");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !crHas("5.hatch") ? (inv.includes("crbar") ? "LEVER THE RUSTED HATCH OPEN" : "THE HATCH (RUSTED SHUT)") : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || crHas("5.hatch")) return _u.apply(this, arguments); hwOpen(); }; }
  hoHeap("syRim", "offcut", 70, "SEARCH THE HEAP OF OFFCUTS", () => !crHas("5.hatch") && !inv.includes("crbar"), FK_REC.bar.need, "HEAP OF OFFCUTS", "Pipe ends and wire. A longer handle gives more turning force for the same push: try a lever bar.", "Enough for a lever bar.");
  const d = CR_R.syRim, _bk = d.back;
  d.back = function () { const r = _bk ? _bk.apply(this, arguments) : undefined; if (hoOn() && !crHas("5.hatch") && syN().plat) { try { const g = C2_FLOOR, hx = SY_RM_HATCH; fill("rgba(150,70,25,.75)", hx - 6, g + 4.4, 3, 1); fill("rgba(150,70,25,.75)", hx + 2, g + 5, 4, 1); } catch (e) {} } return r; };
}

/* ---------------- 10. the materials are real bag items, with the full item card ----------------
   Scrap, wire, cloth, cells and antiseptic used to live only in the workbench's count. Now each one sits in the BAG with its
   quantity ("SCRAP STEEL x3") and opens the same card as every other item: what it is, the science, real-world use, how to
   use it, safety and a fact. The first time you pick a kind up, the GOT card pops, like a new tool. The bag follows the
   workbench count by itself (a 4 per second check), so every way of gaining or spending materials is covered. */
const BM = {
  scrap: { w: "HEAPS, CRATES AND RUBBLE", why: "Bent steel from railings, shelves and machinery. A magnet picks it up.",
    what: "Bent and broken pieces of steel from old railings, shelving and machinery.",
    sci: "Steel is iron with a little carbon in it. Its atoms sit in rows that can slide a tiny bit, so steel springs back when bent gently and carries a heavy load. A magnet pulls it because iron is magnetic.",
    real: "Old cars, cans and girders are melted down and rolled into new beams. Recycling steel uses far less energy than making it from ore.",
    how: "Search heaps and crates to find it. Spend it at the workbench (CRAFT, or press C) to build a hook, grabber, lever bar, bolt cutters or a lure.",
    safe: "Scrap edges are sharp and rusty. Wear gloves, and clean any cut well.",
    fact: "Steel is one of the most recycled materials on Earth." },
  wire: { w: "TROLLEYS, TOOLBOXES AND BROKEN MACHINES", why: "Copper wire with a plastic skin. Carries current and bends without snapping.",
    what: "A coil of copper wire with a plastic skin.",
    sci: "In copper, some electrons are free to wander, so a push (voltage) sets them flowing as a current. Copper is soft enough to bend into loops without snapping. The plastic sleeve stops the current taking shortcuts.",
    real: "Almost every cable in a house, car and phone is copper. Power lines use aluminium because it is lighter.",
    how: "Spend it at the workbench: wire makes eyes, loops and coils. In a circuit it carries current between the parts.",
    safe: "Never touch bare wire that might be connected to mains power. A shorted wire gets hot fast.",
    fact: "The finest copper wire in coils can be thinner than a human hair." },
  cloth: { w: "CLINIC SHELVES AND LOCKERS", why: "Clean cotton cloth. Soaks up liquid and helps blood clot.",
    what: "Clean cotton cloth, folded flat.",
    sci: "Cotton fibres are tiny hollow tubes. They soak up liquid by capillary action, the same pull that lifts water up a thin straw. Pressed on a wound, the fibres give the blood something to clot against.",
    real: "Bandages, dressings and towels in clinics and first-aid kits are made of cotton.",
    how: "Spend two at the workbench with antiseptic to make a field dressing.",
    safe: "Only a clean cloth goes on a wound. A dirty one can carry germs in.",
    fact: "Capillary action is also how trees lift water from roots to leaves." },
  cell: { w: "TORCHES, REMOTES AND BATTERY BOXES", why: "A sealed battery cell. Pushes a current when a circuit is closed.",
    what: "A battery cell: a sealed can with two metal ends.",
    sci: "Two different metals in a chemical paste want to swap electrons. The cell makes them go round an outside circuit instead, and that flow is a current. When the chemicals are used up the cell goes flat.",
    real: "Phones, torches, remote controls and electric cars all run on cells.",
    how: "Spend it at the workbench in gadgets that need a current, like the buzzer lure and the flash pop.",
    safe: "Never join a cell's two ends with a wire: it heats up fast. Don't puncture or burn cells.",
    fact: "The first battery, in 1800, was a stack of metal discs separated by wet cloth." },
  chem: { w: "MED BAY CABINETS", why: "Alcohol-based antiseptic. Kills germs on contact.",
    what: "A small bottle of alcohol-based antiseptic.",
    sci: "Alcohol breaks the oily outer layer of many germs and strips the proteins inside them, so they die before they can multiply. It dries fast, which is why it feels cold.",
    real: "Used to clean skin before injections, and in hand gels.",
    how: "Spend one at the workbench with two cloths to make a field dressing.",
    safe: "Flammable: keep it away from flames. Don't swallow it.",
    fact: "Evaporating alcohol takes heat from your skin, which is why it feels cold." }
};
const BM_ID = (k) => "crm_" + k;
for (const k of FK_KINDS) { const B = BM[k], nm = FK_MAT[k].n[0] + FK_MAT[k].n.slice(1).toLowerCase();
  crItem(BM_ID(k), { n: nm, where: B.w, why: B.why, info: FK_MAT[k].tip }, { what: B.what, sci: B.sci, real: B.real, how: B.how, safe: B.safe, fact: B.fact });
  Object.defineProperty(items[BM_ID(k)], "n", { get: () => nm + " x" + (hoMat(k) || 0), configurable: true, enumerable: true }); }
function hoMat(k) { try { return (fkS().m[k] || 0); } catch (e) { return 0; } }
{ const _ic = crIcon; crIcon = function (k) { const q = /^crm_(\w+)$/.exec(k); if (!q || !FK_ART[q[1]]) return _ic.apply(this, arguments);
  return p6Sprite("ic_" + k, 24, 24, (t) => { p6Box(t, 1, 1, 22, 22, [[8, 12, 22], [8, 12, 22]], { bev: 0, nz: 0 });
    FK_ART[q[1]].forEach((row, y) => { for (let x = 0; x < 10; x++) { const ch = row[x]; if (ch !== "." && FK_PAL[ch]) { const c = ewHex(FK_PAL[ch]); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) t.px(2 + x * 2 + dx, 4 + y * 2 + dy, c); } } }); }); }; }
function hoBagSync() {
  if (!hoOn()) return; let S; try { S = fkS(); } catch (e) { return; } S.cd = S.cd || {}; let ch = 0;
  for (const k of FK_KINDS) { const id = BM_ID(k), have = (S.m[k] || 0) > 0, inBag = inv.includes(id);
    if (have && !inBag) { inv.push(id); got.add(id); ch = 1;
      if (!S.cd[k] && !(window.__evoP6Test && !window.__evoCards)) { if (modal) { inv.pop(); ch = ch; continue; } S.cd[k] = 1; $sx("pickup"); setTimeout(() => { if (!modal) ia(id); }, 250); }
      else S.cd[k] = 1; }
    else if (!have && inBag) { inv.splice(inv.indexOf(id), 1); ch = 1; } }
  if (ch) updateBag(); else { const b = document.querySelector("#bagB"); if (b && !modal) { const n = "BAG " + inv.length; if (b.lastChild && b.lastChild.nodeType === 3 && b.lastChild.nodeValue !== n) b.lastChild.nodeValue = n; } }
}
setInterval(() => { try { hoBagSync(); } catch (e) {} }, 250);
window.__evoBM = { BM, sync: hoBagSync, id: BM_ID };

/* ---------------- 11. the press-E prompt as crisp page text ----------------
   The base game draws the prompt ("E  LOOK AT THE NEXT PLANK") with a 2 px font inside the small world canvas, which is why
   it looked blurry and uneven once scaled up. In the played game the prompt is now a page element placed over the same
   spot: a yellow E key cap and the label in the game font, sharp at any screen size. */
const HOL = { t: 0, x: 0, y: 0, text: "" };
{ const _lb = crLblDraw; crLblDraw = function (t) { if (arcOff()) return _lb.apply(this, arguments); HOL.t = performance.now(); HOL.x = t[0]; HOL.y = t[1]; HOL.text = String(t[2] || ""); }; }
function hoLblEl() {
  let el = document.getElementById("hoLbl"); if (el) return el;
  el = document.createElement("div"); el.id = "hoLbl";
  el.style.cssText = "position:fixed;left:0;top:0;display:none;align-items:center;gap:6px;max-width:" + "26ch" + ";box-sizing:content-box;background:rgba(4,8,16,.86);border:1px solid rgba(255,224,112,.6);border-radius:2px;color:#f4ecd0;font-family:'Press Start 2P',monospace;line-height:1.5;padding:3px 6px 3px 3px;z-index:31;pointer-events:none;white-space:normal";
  const k = document.createElement("span"), l = document.createElement("span");
  k.textContent = "E"; k.style.cssText = "flex:none;background:#ffe070;color:#1a1408;box-shadow:inset 0 -2px 0 #a88a30;padding:3px 5px 4px;text-align:center";
  el.append(k, l); document.body.appendChild(el); return el;
}
function hoLblTick() {
  const el = hoLblEl(), now = performance.now(), cv = document.getElementById("gc");
  if (!cv || modal || dead || (C3 && C3.cut) || now - HOL.t > 90 || !HOL.text) { el.style.display = "none"; return; }
  const r = cv.getBoundingClientRect(), sx = r.width / 192, sy = r.height / 108, fs = Math.max(8, Math.round(r.height / 54));
  if (el._txt !== HOL.text) { el._txt = HOL.text; el.children[1].textContent = HOL.text; }
  el.style.fontSize = fs + "px"; el.style.display = "flex";
  const w = el.offsetWidth, h = el.offsetHeight, bob = Math.sin(tick / 14) * 0.4 * sy;
  let x = r.left + (HOL.x - camX) * sx - w / 2; x = Math.max(r.left + 2, Math.min(r.right - w - 2, x));
  const y = r.top + (HOL.y + 8.4) * sy - h + bob;
  el.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
}
(function lblLoop() { try { hoLblTick(); } catch (e) {} requestAnimationFrame(lblLoop); })();
window.__evoHOL = HOL;

/* ---------------- dev jumps ---------------- */
CR_DEV.push(["c3_rhgap", "CH4: THE ROOFTOP GAP (PLANK IN BAG)", () => crDevGo("hbRoof", HB_RF_GAP[0] - 24, (C) => { hbDevDone(C, "4.gap"); delete C.done["4.gap"]; hbN().ladder = 1; hbN().plank = 0; inv.includes("crplank") || inv.push("crplank"); })]);
CR_DEV.push(["c3_rhlamp", "CH4: WIRE THE SIGNAL LAMP", () => crDevGo("hbPier", HB_PR_LAMP - 6, (C) => { hbDevDone(C, "4.lamp"); Object.assign(hbN(), { ladder: 1, plank: 1, wl: 0, intake: 3, kbOpen: 1, mopen: 1 }); for (const k of ["crekey", "crfuse10", "crbatt"]) inv.includes(k) || inv.push(k); })]);
CR_DEV.push(["c3_rsfuse", "CH5: THE SPARES TIN (WHICH FUSE?)", () => crDevGo("syOffice", SY_OF_FUSE - 14, (C) => { syDevDone(C, "5.fuse"); })]);
CR_DEV.push(["c3_rshatch", "CH5: THE RUSTED HATCH (LEVER BAR)", () => crDevGo("syRim", SY_RM_HATCH - 20, (C) => { syDevDone(C, "5.hatch"); C.n.fk = { m: { scrap: 2, wire: 1 }, g: {}, got: {}, tip: {}, made: {}, sel: "" }; })]);
CR_DEV.push(["c3_rhpile", "CH4: THE PLANK PILE (IN THE WORLD)", () => crDevGo("hbMarket", PL_X + 20, (C) => { hbDevDone(C, "4.rope"); })]);
window.__evoHO = { HO, lcTrace, lcOpen, ftAmps, ftJudge, ftOpen, hwOpen, HW, planks: HB_PLANKS, PL_X, HK_TR_X };
