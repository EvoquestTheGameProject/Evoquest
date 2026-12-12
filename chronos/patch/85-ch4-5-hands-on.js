/* ======================= CHAPTERS 4 AND 5: HANDS-ON, NOT "WALK THERE, PRESS THE BUTTON" =======================
   The played game (arcade) had trimmed chapters 4 and 5 down to walking about and holding a button while a bar filled:
   the rope, the hook, the plank, the fuse, the battery and the crane remote were simply put in your bag. Now:
   * THE SEARCHES ARE BACK: search the fish stall and the porter's trolley, choose a sound plank, rewire the fuse cabinet,
     test the batteries, find the crane remote and fit its cells the right way round. Things you find, you carry.
   * THE PLANK BRIDGE (rooftops): slide the plank across the gap yourself. A plank that bends under you rocks and creeps
     in from its ends, so each end needs a good BITE on the roof (builders call it "bearing"). Step on it and find out.
   * THE SIGNAL LAMP (pier): wire battery, fuse, switch and lamp with real wires, terminal to terminal. A gap means no
     current; a loop without the lamp is a SHORT CIRCUIT and the fuse blows (that is its job). Ohm's law says why it holds.
   * THE SPARES TIN (shipyard office): which fuse does the control booth need? Add up the watts on the booth's load plate,
     work out the current (I = P / V) and pick the right envelope: too small blows, too big lets the cable overheat.
   * THE HATCH WHEEL (dock rim): it's rusted solid. Your hardest push on the wheel's rim can't shift it. TORQUE is force x
     distance from the centre, so build a LEVER BAR at the workbench (scrap pipe + wire) and slide it over a spoke.
   Tests without arcade mode keep the old chapter (leanOn() is false there). */
const HO = { pb: null, lc: null, ft: null, hw: null };
const hoOn = () => typeof leanOn === "function" && leanOn() && typeof crIs === "function" && crIs();
function hoT(g, s, x, y, c, sz) { g.font = (sz || 6) + 'px "Press Start 2P",monospace'; g.textBaseline = "top"; g.fillStyle = "rgba(0,0,0,.6)"; g.fillText(s, x + 1, y + 1); g.fillStyle = c || "#e8e0c8"; g.fillText(s, x, y); }
function hoLoop(key, el, draw) { const L = () => { if (el.hidden || !document.body.contains(el)) { HO[key + "Raf"] = 0; const s = HO[key]; if (s && s.cleanup) try { s.cleanup(); } catch (e) {} return; } try { draw(); } catch (e) { console.error("ho " + key, e); } HO[key + "Raf"] = requestAnimationFrame(L); }; cancelAnimationFrame(HO[key + "Raf"] || 0); HO[key + "Raf"] = requestAnimationFrame(L); }

/* ---------------- 1. the searches are back ---------------- */
const HO_BACK = ["4.rope", "4.hook", "4.plank", "4.fuse", "4.batt", "5.fuse", "5.remote", "5.cells"];
for (const id of HO_BACK) delete LEAN[id];
for (const ch of [4, 5]) for (const st of (CR_Q[ch] || [])) for (const s of st.subs) if (HO_BACK.includes(s[0])) s[2] = undefined;
{ const q = CR_Q[4] && CR_Q[4][8]; if (q) Object.defineProperty(q, "hint", { get: () => leanOn() ? "The signal lamp on the pier is dead. Rewire the maintenance room's fuse cabinet to free the 10 A fuse, test the batteries on the charger and take a full one, then wire the lamp: battery, fuse, switch and lamp in one loop." : "The harbor signal lamp on the pier needs a fuse and a charged battery. Test the batteries before you carry one out.", configurable: true }); }
{ const q = CR_Q[5] && CR_Q[5][3]; if (q) { const h0 = q.hint; Object.defineProperty(q, "hint", { get: () => leanOn() ? "Use the map's key to find the crane controls, the chain winch, the flood gate and the coil store. The control booth's fuse blew: work out which spare it needs from the tin in the office. Then open the walkway gate with the card." : h0, configurable: true }); } }
{ const q = CR_Q[5] && CR_Q[5][10]; if (q) { const h0 = q.hint; Object.defineProperty(q, "hint", { get: () => leanOn() ? "The hatch under the platform is rusted shut. A longer handle turns harder: build a LEVER BAR at the workbench (CRAFT) and slide it over a spoke. Then look at the magnetic assembly and read the warning plate." : h0, configurable: true }); } }

/* ---------------- 2. the plank bridge (rooftops) ---------------- */
const PB = { S: 40, E0: 140, E1: 236, LEN: 144, MIN: 0.5 };
function pbBite(p) { return { L: (PB.E0 - p) / PB.S, R: (p + PB.LEN - PB.E1) / PB.S }; }
/* what happens when you step on it: "reach" (doesn't reach), "slip" (an end slides off), "ok" */
function pbJudge(p) { const b = pbBite(p); if (b.L <= 0 || b.R <= 0) return { r: "reach", side: b.L <= 0 ? "L" : "R", b }; if (b.L < PB.MIN || b.R < PB.MIN) return { r: "slip", side: b.L < b.R ? "L" : "R", b }; return { r: "ok", b }; }
function pbOpen() {
  const st = HO.pb = { p: 60, drag: null, walk: null, t: 0, fall: 0, tries: 0 };
  crPanel("hoPlank", "BRIDGE THE GAP", '<canvas id="pbCv" class="p6cv" width="384" height="168" style="max-height:34vh;touch-action:none"></canvas><div class="p6msg" id="pbMsg" style="font-size:7px;line-height:1.7;min-height:30px">Drag the plank (or use &#9664; &#9654;) so it rests on <b>both</b> roofs, then step on it.</div>',
    '<button class="gbtn alt" id="pbL">&#9664;</button><button class="gbtn alt" id="pbR">&#9654;</button><button class="gbtn" id="pbGo">STEP ON IT</button><button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#pbCv"), g = cv.getContext("2d"), msg = el.querySelector("#pbMsg"), go = el.querySelector("#pbGo"); g.imageSmoothingEnabled = false;
      const nudge = (d) => { if (st.walk) return; st.p = c3Clamp(st.p + d, 20, 200); $sx("click"); };
      el.querySelector("#pbL").onclick = () => nudge(-2); el.querySelector("#pbR").onclick = () => nudge(2);
      cv.onpointerdown = (e) => { if (st.walk) return; const [x, y] = cvPt(cv, e); if (y > 40 && y < 120) { st.drag = x - st.p; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); } };
      cv.onpointermove = (e) => { if (st.drag == null || st.walk) return; const [x] = cvPt(cv, e); st.p = c3Clamp(Math.round(x - st.drag), 20, 200); };
      cv.onpointerup = cv.onpointercancel = () => { st.drag = null; };
      go.onclick = () => { if (st.walk) return; st.walk = { x: 100, t: 0, j: pbJudge(st.p) }; st.fall = 0; st.tries++; go.disabled = true; $sx("step"); };
      st.done = (ok, j) => {
        go.disabled = false;
        if (ok) { const n = hbN(); n.plank = 1; crTake("crplank"); $sx("clank"); crDo("4.gap");
          msg.innerHTML = '<span class="ok">IT HOLDS.</span> A plank across a gap is a <b>beam</b>. Your weight bends it, and a bending plank rocks and creeps in at its ends, so each end needs a good <b>bite</b> on its support. Builders call it <b>bearing</b>.';
          setTimeout(() => { close(); toast("<b>THE PLANK HOLDS.</b> " + j.b.L.toFixed(2) + " m on this roof, " + j.b.R.toFixed(2) + " m on that one. Steady steps.", 3000); }, 2200); return; }
        $sx("locked");
        if (j.r === "reach") msg.innerHTML = '<span class="no">It doesn\'t reach.</span> One end is hanging in the air over the gap. Slide it so it rests on <b>both</b> roofs.';
        else msg.innerHTML = '<span class="no">IT SLIPPED!</span> Only <b>' + Math.max(0, Math.min(j.b.L, j.b.R)).toFixed(2) + ' m</b> rested on the ' + (j.side === "L" ? "near" : "far") + ' roof. As the plank bent under you, that end crept in and slid off. You jumped back just in time. Give <b>both</b> ends at least <b>' + PB.MIN.toFixed(1) + ' m</b>.';
      };
      hoLoop("pb", el, () => pbDraw(g));
    });
}
function pbDraw(g) {
  const st = HO.pb, T = performance.now() / 16 | 0;
  /* dusk sky, the street far below, the two roofs */
  const sk = g.createLinearGradient(0, 0, 0, 168); sk.addColorStop(0, "#2a2a4a"); sk.addColorStop(0.6, "#a8604a"); sk.addColorStop(1, "#40283a"); g.fillStyle = sk; g.fillRect(0, 0, 384, 168);
  for (let i = 0; i < 9; i++) { g.fillStyle = "#24203a"; const x = i * 46 - 10, h = 40 + (i * 37) % 30; g.fillRect(x, 168 - h - 10, 34, h + 10); g.fillStyle = "rgba(255,210,120,.5)"; for (let k = 0; k < 4; k++) if ((i + k * 3) % 4) g.fillRect(x + 5 + (k % 2) * 14, 168 - h + 4 + (k >> 1) * 10, 4, 4); }
  g.fillStyle = "#1a1626"; g.fillRect(PB.E0, 120, PB.E1 - PB.E0, 48);
  for (const [x0, x1] of [[0, PB.E0], [PB.E1, 384]]) { g.fillStyle = "#4a3a3a"; g.fillRect(x0, 96, x1 - x0, 72); g.fillStyle = "#6a5048"; g.fillRect(x0, 96, x1 - x0, 3); for (let x = x0; x < x1; x += 12) { g.fillStyle = "#3a2c2c"; g.fillRect(x, 100, 1, 68); } }
  g.fillStyle = "#8a6a58"; g.fillRect(PB.E0 - 3, 94, 3, 4); g.fillRect(PB.E1, 94, 3, 4);
  /* metre ticks across the gap */
  for (let m = 0; m <= 2.4 + 1e-6; m += 0.6) { const x = PB.E0 + m * PB.S; g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x, 132, 1, 4); }
  hoT(g, "GAP 2.4 m", PB.E0 + 18, 140, "#cfd8e8", 6); hoT(g, "PLANK 3.6 m", 8, 8, "#ffe8b0", 6);
  /* the plank (and the walker) */
  const j = st.walk ? st.walk.j : pbJudge(st.p); let px = st.p, sag = 0, tilt = 0, drop = 0;
  if (st.walk) { const W = st.walk; W.t++; if (W.j.r === "ok" || W.x < 188) W.x += 0.9; const u = c3Clamp((W.x - PB.E0) / (PB.E1 - PB.E0), 0, 1); sag = Math.sin(u * Math.PI) * 5;
    if (W.j.r !== "ok") { /* creeping in, then off */ const creep = Math.min(1, W.t / 120); px += (W.j.side === "L" ? 1 : -1) * creep * 10 * (W.j.r === "reach" ? 0 : 1);
      if (W.j.r === "reach" || W.x >= 160) { st.fall += 1; tilt = Math.min(0.9, st.fall / 30) * (W.j.side === "L" ? -1 : 1); drop = st.fall * st.fall * 0.04; } }
    if (W.j.r === "ok" && W.x > PB.E1 + 30 && !W.end) { W.end = 1; st.done(true, W.j); }
    if (W.j.r !== "ok" && st.fall > 50 && !W.end) { W.end = 1; st.walk = null; st.done(false, W.j); } }
  g.save(); const cx = px + PB.LEN / 2; g.translate(cx, 93 + drop); g.rotate(tilt);
  g.fillStyle = "#2a1a10"; g.beginPath(); g.moveTo(-PB.LEN / 2, -4); g.quadraticCurveTo(0, sag * 2 - 4, PB.LEN / 2, -4); g.lineTo(PB.LEN / 2, 3); g.quadraticCurveTo(0, 3 + sag * 2, -PB.LEN / 2, 3); g.fill();
  g.fillStyle = "#c8985a"; g.beginPath(); g.moveTo(-PB.LEN / 2 + 1, -3); g.quadraticCurveTo(0, sag * 2 - 3, PB.LEN / 2 - 1, -3); g.lineTo(PB.LEN / 2 - 1, 2); g.quadraticCurveTo(0, 2 + sag * 2, -PB.LEN / 2 + 1, 2); g.fill();
  g.fillStyle = "#e8c088"; g.beginPath(); g.moveTo(-PB.LEN / 2 + 1, -3); g.quadraticCurveTo(0, sag * 2 - 3, PB.LEN / 2 - 1, -3); g.lineTo(PB.LEN / 2 - 1, -2); g.quadraticCurveTo(0, sag * 2 - 2, -PB.LEN / 2 + 1, -2); g.fill();
  g.fillStyle = "rgba(90,60,30,.6)"; for (let k = -60; k < 60; k += 17) g.fillRect(k, -0.5 + sag * 2 * (1 - (k / 72) * (k / 72)), 7, 0.8);
  if (!st.walk) { hoT(g, "< DRAG >", -24, -16, "rgba(255,240,200,.85)", 6); }
  g.restore();
  if (st.walk || (st.fall && st.fall < 50)) { const W = st.walk || { x: 160 }; const back = st.fall > 0, wx = back ? Math.max(100, W.x - st.fall * 2) : W.x, u = c3Clamp((wx - PB.E0) / (PB.E1 - PB.E0), 0, 1), wy = 93 + (wx > PB.E0 && wx < PB.E1 ? Math.sin(u * Math.PI) * 5 * 2 : 0) - 26, bob = Math.abs(Math.sin(T / 4)) * 1.5;
    g.fillStyle = "#1a1a24"; g.fillRect(wx - 3, wy + 4 - bob, 6, 12); g.fillStyle = "#c08a60"; g.fillRect(wx - 2.5, wy - 2 - bob, 5, 6); g.fillStyle = "#3a5a8a"; g.fillRect(wx - 3, wy + 16 - bob, 2, 6 + bob); g.fillRect(wx + 1, wy + 16 - bob, 2, 6 - bob); }
  /* the bites */
  if (!st.walk) { const b = j.b; for (const [k, v, x] of [["NEAR ROOF", b.L, 10], ["FAR ROOF", b.R, 262]]) { const c = v <= 0 ? "#ff6a4a" : v < PB.MIN ? "#ffb04a" : "#7aff8a"; hoT(g, k, x, 104, "#e8e0c8", 6); hoT(g, v <= 0 ? "NOT TOUCHING" : "BITE " + v.toFixed(2) + " m", x, 114, c, 6); }
    if (j.b.L > 0 && j.b.L < 3) { g.fillStyle = "rgba(122,255,138,.35)"; g.fillRect(Math.max(st.p, 0), 99, PB.E0 - Math.max(st.p, 0), 2); }
    if (j.b.R > 0) { g.fillStyle = "rgba(122,255,138,.35)"; g.fillRect(PB.E1, 99, st.p + PB.LEN - PB.E1, 2); } }
}
{
  const p = CR_R.hbRoof && CR_R.hbRoof.props.find((q) => q.id === "gap");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !hbN().plank && inv.includes("crplank") ? "BRIDGE THE GAP WITH THE PLANK" : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || hbN().plank || !inv.includes("crplank")) return _u.apply(this, arguments); pbOpen(); }; }
}

/* ---------------- 3. the signal lamp: wire it yourself (pier) ---------------- */
const LC_T = { "B+": [104, 70], "B-": [104, 132], F1: [148, 34], F2: [212, 34], S1: [252, 34], S2: [312, 34], L1: [338, 84], L2: [338, 140] };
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
  const st = HO.lc = { W: [], sel: null, on: 0, res: null, blown: 0, spark: 0, glow: 0, fx: [] };
  crPanel("hoLamp", "WIRE THE SIGNAL LAMP", '<canvas id="lcCv" class="p6cv" width="384" height="168" style="max-height:34vh;touch-action:none"></canvas><div class="p6msg" id="lcMsg" style="font-size:7px;line-height:1.7;min-height:30px">Tap a <b>terminal</b>, then another, to run a wire between them. Electricity needs <b>one complete loop</b> from the battery\'s + back to its &minus;.</div>',
    '<button class="gbtn" id="lcOn">SWITCH ON</button><button class="gbtn alt" id="lcClr">PULL ALL WIRES</button><button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#lcCv"), g = cv.getContext("2d"), msg = el.querySelector("#lcMsg"), bOn = el.querySelector("#lcOn"); g.imageSmoothingEnabled = false;
      el.querySelector("#lcClr").onclick = () => { if (st.won) return; st.W = []; st.sel = null; st.on = 0; st.res = null; $sx("click"); };
      cv.onpointerdown = (e) => {
        if (st.won) return; const [x, y] = cvPt(cv, e); const t = Object.keys(LC_T).find((k) => Math.hypot(LC_T[k][0] - x, LC_T[k][1] - y) < 13); if (!t) { st.sel = null; return; }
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
        setTimeout(() => { close(); const n = hbN(); n.lamp = 1; crTake("crfuse10"); crTake("crbatt"); crDo("4.lamp"); crCP(HB_PR_LAMP + 20); toast("<b>THE LAMP SWINGS INTO LIFE.</b> Out along the pier, little markers flash back at it.", 3400); }, 3200);
      };
      hoLoop("lc", el, () => lcDraw(g));
    });
}
function lcDraw(g) {
  const st = HO.lc, T = performance.now() / 16 | 0, lit = st.won || (st.on && st.res && (st.res.r === "nofuse" || st.res.r === "noswitch"));
  g.fillStyle = "#1c2230"; g.fillRect(0, 0, 384, 168); for (let y = 0; y < 168; y += 8) { g.fillStyle = "rgba(255,255,255,.03)"; g.fillRect(0, y, 384, 1); }
  g.fillStyle = "#283044"; g.fillRect(6, 6, 372, 156); g.strokeStyle = "#3c4660"; g.strokeRect(6.5, 6.5, 371, 155);
  /* battery */
  g.fillStyle = "#1a1a1a"; g.fillRect(30, 66, 64, 72); g.fillStyle = "#3a3a3a"; g.fillRect(32, 68, 60, 8); g.fillStyle = "#c83a2a"; g.fillRect(84, 60, 10, 8); g.fillStyle = "#2a3a6a"; g.fillRect(84, 136, 10, 6);
  hoT(g, "12 V", 44, 96, "#ffe070", 7); hoT(g, "+", 98, 56, "#ff8a6a", 7); hoT(g, "-", 98, 140, "#8ab0ff", 7);
  /* fuse */
  g.fillStyle = "#2a2a2a"; g.fillRect(154, 26, 52, 16); g.fillStyle = st.blown ? "#3a2a2a" : "#d8d0b0"; g.fillRect(162, 29, 36, 10); g.fillStyle = st.blown ? "#1a1a1a" : "#b0a070"; g.fillRect(166, 33, 28, 2); if (st.blown) { g.fillStyle = "#ff6a3a"; g.fillRect(178, 31, 4, 5); }
  hoT(g, "FUSE 10 A", 150, 46, "#e8e0c8", 6);
  /* switch */
  g.fillStyle = "#3a3a44"; g.fillRect(258, 28, 48, 12); g.strokeStyle = "#d8d8e0"; g.lineWidth = 2; g.beginPath(); g.moveTo(262, 34); const sw = st.on ? 0 : -0.5; g.lineTo(262 + Math.cos(sw) * 38, 34 + Math.sin(sw) * 38 * 0.4); g.stroke(); g.lineWidth = 1;
  hoT(g, "SWITCH", 258, 46, "#e8e0c8", 6);
  /* lamp */
  g.fillStyle = "#4a4a50"; g.fillRect(330, 96, 16, 30); g.fillStyle = lit ? "#fff6c0" : "#5a5a48"; g.beginPath(); g.arc(338, 104, 13, 0, 7); g.fill();
  if (lit) { const gr = g.createRadialGradient(338, 104, 4, 338, 104, 60); gr.addColorStop(0, "rgba(255,240,170,.55)"); gr.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = gr; g.fillRect(270, 40, 114, 128); }
  hoT(g, "LAMP", 322, 150, "#e8e0c8", 6);
  /* wires */
  const flow = st.won;
  for (const [a, b] of st.W) { const A = LC_T[a], B = LC_T[b], mx = (A[0] + B[0]) / 2, my = Math.max(A[1], B[1]) + 14;
    g.strokeStyle = "#5a2a10"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(mx, my, B[0], B[1]); g.stroke();
    g.strokeStyle = "#e0782a"; g.lineWidth = 1.8; g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(mx, my, B[0], B[1]); g.stroke(); g.lineWidth = 1;
    if (flow) for (let k = 0; k < 4; k++) { const u = ((T / 40 + k / 4) % 1), x = (1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * mx + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * my + u * u * B[1]; g.fillStyle = "#fff6a0"; g.fillRect(x - 1, y - 1, 2, 2); } }
  /* terminals */
  for (const k in LC_T) { const [x, y] = LC_T[k], used = st.W.some((w) => w.includes(k)), sel = st.sel === k;
    g.fillStyle = sel ? "#ffe070" : used ? "#c8a050" : "#9aa4b0"; g.beginPath(); g.arc(x, y, sel ? 6 + Math.sin(T / 4) : 5, 0, 7); g.fill(); g.fillStyle = "#1a1e26"; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  if (st.spark > 0) { st.spark--; for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#fff" : "#ffb03a"; g.fillRect(180 + (Math.random() - 0.5) * 40, 34 + (Math.random() - 0.5) * 24, 2, 2); } g.fillStyle = "rgba(255,240,200," + st.spark / 80 + ")"; g.fillRect(0, 0, 384, 168); }
}
{
  const p = CR_R.hbPier && CR_R.hbPier.props.find((q) => q.id === "lamp");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !hbN().lamp && inv.includes("crfuse10") && inv.includes("crbatt") ? "WIRE UP THE SIGNAL LAMP" : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || hbN().lamp || !(inv.includes("crfuse10") && inv.includes("crbatt"))) return _u.apply(this, arguments); lcOpen(); }; }
}

/* ---------------- 4. the spares tin: which fuse? (shipyard office) ---------------- */
const FT_LOAD = [["4 MONITORS", 240], ["CRANE COMPUTER", 450], ["HEATER", 2000], ["LIGHTS", 300]];
const FT_V = 230, FT_CABLE = 16, FT_OPTS = [5, 10, 15, 30];
const ftAmps = () => FT_LOAD.reduce((a, q) => a + q[1], 0) / FT_V;
function ftJudge(a) { const I = ftAmps(); if (a < I) return "low"; if (a > FT_CABLE) return "high"; return "ok"; }
function ftOpen() {
  const st = HO.ft = { add: [], calc: 0 };
  const rows = FT_LOAD.map((q, i) => '<button class="gbtn alt" data-ld="' + i + '" style="min-width:0;padding:5px 7px;font-size:6px">' + q[0] + " " + q[1] + " W</button>").join("");
  const envs = FT_OPTS.map((a) => '<button class="gbtn" data-ft="' + a + '" style="min-width:0;padding:6px 9px">' + a + " A</button>").join("");
  crPanel("hoFuse", "THE SPARES TIN", '<div class="p6msg" style="font-size:7px;line-height:1.8;text-align:left">The control booth\'s fuse blew in the surge. The tin has envelopes of <b>5, 10, 15 and 30 A</b> fuses. Screwed beside the tin, the booth\'s <b>LOAD PLATE</b>:<br><span style="color:#ffe070">SUPPLY 230 V &middot; CABLE RATED 16 A MAX</span><br>Tap each load to add it up:</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0">' + rows + '</div><div class="p6msg" id="ftSum" style="font-size:7px;min-height:14px">TOTAL: 0 W</div><div style="display:flex;gap:4px;justify-content:center;margin:4px 0"><button class="gbtn alt" id="ftCalc">WORK OUT THE CURRENT</button></div><div style="display:flex;gap:4px;justify-content:center;margin:4px 0">' + envs + '</div><div class="p6msg" id="ftMsg" style="font-size:7px;line-height:1.7;min-height:30px">A fuse must be <b>bigger</b> than the current the booth draws, or it blows the moment everything is on, but <b>no bigger than the cable</b> can carry.</div>',
    '<button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const sum = el.querySelector("#ftSum"), msg = el.querySelector("#ftMsg");
      const show = () => { const W = st.add.reduce((a, i) => a + FT_LOAD[i][1], 0); sum.innerHTML = "TOTAL: <b>" + W + " W</b>" + (st.calc ? " &nbsp; I = P &divide; V = " + W + " &divide; " + FT_V + " = <b style='color:#7aff8a'>" + (W / FT_V).toFixed(1) + " A</b>" : ""); };
      el.querySelectorAll("[data-ld]").forEach((b) => b.onclick = () => { const i = +b.dataset.ld; if (st.add.includes(i)) return; st.add.push(i); b.disabled = true; $sx("click"); show(); });
      el.querySelector("#ftCalc").onclick = () => { if (st.add.length < FT_LOAD.length) { $sx("locked"); msg.innerHTML = "Add up <b>every</b> load first: they all run at once."; return; } st.calc = 1; $sx("success"); show(); msg.innerHTML = "Power is voltage times current (<b>P = V &times; I</b>), so the current is the power divided by the voltage. Now pick the envelope."; };
      el.querySelectorAll("[data-ft]").forEach((b) => b.onclick = () => {
        if (!st.calc) { $sx("locked"); msg.innerHTML = "Guessing? Work out the current first: add the loads, then divide by the voltage."; return; }
        const a = +b.dataset.ft, j = ftJudge(a), I = ftAmps().toFixed(1);
        if (j === "low") { $sx("locked"); msg.innerHTML = '<span class="no">' + a + " A is too small.</span> The booth draws " + I + " A with everything on: a " + a + " A fuse would melt the moment the heater kicked in."; return; }
        if (j === "high") { $sx("locked"); msg.innerHTML = '<span class="no">30 A would never blow...</span> and that is the problem. The cable is only rated for 16 A. On a fault it would get hot enough to melt its insulation long before a 30 A fuse gave up. <b>The fuse protects the cable.</b>'; return; }
        $sx("success"); msg.innerHTML = '<span class="ok">15 A.</span> Above the ' + I + ' A the booth draws, below the cable\'s 16 A. It will hold for normal use and blow on a fault.';
        setTimeout(() => { close(); crGive("crfuse15", 1); crDo("5.fuse"); }, 2000);
      });
      show();
    });
}
{
  const p = CR_R.syOffice && CR_R.syOffice.props.find((q) => q.id === "fuse");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !crHas("5.fuse") ? "THE SPARES TIN: WHICH FUSE?" : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || crHas("5.fuse")) return _u.apply(this, arguments); ftOpen(); }; }
}

/* ---------------- 5. the hatch wheel: torque, and a lever bar you build (dock rim) ---------------- */
FK_REC.bar = { n: "LEVER BAR", need: { scrap: 2, wire: 1 }, tool: "crbar",
  steps: [["scrap", "A length of <b>steel pipe</b>. Steel is stiff: it won't bend much when you lean on it."],
    ["scrap", "Sleeve a second pipe over the end: now the bar is <b>twice as long</b>, and so is your lever arm."],
    ["wire", "Bind the joint tight with <b>wire</b> so the two pipes can't slip apart under load."]],
  done: "<b>CLANK.</b> A metre of steel. Slide it over a spoke or a stuck handle and your push acts a long way from the centre: <b>the same push, much more turning.</b>",
  use: "It's a tool: use it on the rusted hatch at the dock rim (or anything else that's stuck)." };
FK_ART.bar = ["..........", "........ab", "......abba", "....abba..", "..abbayy..", "abba......", "ba........", ".........."];
crItem("crbar", { n: "Lever Bar", where: "YOUR FIELD WORKBENCH", why: "Two lengths of steel pipe sleeved together and bound with wire.", info: "Slide it over a spoke or handle for more turning force." },
  { what: "About a metre of steel pipe, two pieces sleeved together and bound tight with copper wire.", sci: "Turning force is called torque: force times the distance from the centre. A bar four times longer than your hand's grip turns four times as hard for the same push.", real: "Mechanics call a pipe over a spanner a 'cheater bar'. Door handles sit far from the hinge for the same reason." });
{ const _ic = crIcon; crIcon = function (k) { if (k !== "crbar") return _ic.apply(this, arguments);
  return p6Sprite("ic_crbar", 24, 24, (t) => { p6Box(t, 1, 1, 22, 22, [[8, 12, 22], [8, 12, 22]], { bev: 0, nz: 0 }); const A = FK_ART.bar;
    A.forEach((row, y) => { for (let x = 0; x < 10; x++) { const ch = row[x]; if (ch !== "." && FK_PAL[ch]) { const c = ewHex(FK_PAL[ch]); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) t.px(2 + x * 2 + dx, 4 + y * 2 + dy, c); } } }); }); }; }
const HW = { NEED: 160, F: 250, R0: 0.25, R1: 1.0, TURNS: 3 };
function hwOpen() {
  const st = HO.hw = { bar: 0, push: 0, f: 0, ang: 0, free: 0, turned: 0, best: 0, crack: 0, won: 0 };
  crPanel("hoHatch", "THE HATCH WHEEL", '<canvas id="hwCv" class="p6cv" width="384" height="168" style="max-height:34vh;touch-action:none"></canvas><div class="p6msg" id="hwMsg" style="font-size:7px;line-height:1.7;min-height:30px">Rust has glued the hatch\'s seal. <b>Hold PUSH</b> to heave on the wheel\'s rim with everything you\'ve got.</div>',
    '<button class="gbtn" id="hwPush" style="touch-action:none">PUSH (HOLD)</button><button class="gbtn alt" id="hwBar">SLIDE THE BAR ON</button><button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#hwCv"), g = cv.getContext("2d"), msg = el.querySelector("#hwMsg"), bP = el.querySelector("#hwPush"), bB = el.querySelector("#hwBar"); g.imageSmoothingEnabled = false;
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
  if (!st.free && tq >= HW.NEED) { st.free = 1; st.crack = 30; $sx("snap"); shake = Math.max(shake, 2); st.msg('<span class="ok">CRACK!</span> The rust seal breaks: ' + HW.F + ' N &times; ' + r.toFixed(1) + ' m = <b>' + Math.round(HW.F * r) + ' N&middot;m</b>, well over the ' + HW.NEED + ' it needed. <b>Keep pushing</b> to wind it open.'); }
  if (st.free && st.push) { st.ang += 0.07; st.turned += 0.07; if (((st.turned / (Math.PI * 2)) | 0) !== (((st.turned - 0.07) / (Math.PI * 2)) | 0)) $sx("clank"); }
  else if (!st.free && st.push) st.ang = Math.sin(performance.now() / 30) * 0.02 * (tq / HW.NEED);
  if (st.free && st.turned >= HW.TURNS * Math.PI * 2) { st.won = 1; $sx("door"); st.msg('<span class="ok">THE HATCH SWINGS UP.</span> A long lever doesn\'t make you stronger: it lets the <b>same push turn harder</b>, because it acts further from the pivot. Spanners, door handles and bottle openers all use it.'); setTimeout(() => st.finish(), 2200); }
}
function hwDraw(g) {
  const st = HO.hw, cx = 150, cy = 92, R = 34, T = performance.now() / 16 | 0;
  g.fillStyle = "#1a2026"; g.fillRect(0, 0, 384, 168); for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(120,140,150,.06)"; g.fillRect((i * 71) % 384, (i * 43) % 168, 18, 2); }
  g.fillStyle = "#2c343a"; g.beginPath(); g.ellipse(cx, cy + 6, 66, 58, 0, 0, 7); g.fill(); g.fillStyle = "#3a444a"; g.beginPath(); g.ellipse(cx, cy, 62, 54, 0, 0, 7); g.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.fillStyle = "#6a4a2a"; g.fillRect(cx + Math.cos(a) * 56 - 1, cy + Math.sin(a) * 48 - 1, 3, 3); }
  /* rust streaks while it's stuck */
  if (!st.free) for (let i = 0; i < 18; i++) { const a = i * 0.9; g.fillStyle = "rgba(160,80,30,.45)"; g.fillRect(cx + Math.cos(a) * (40 + i % 5) - 1, cy + Math.sin(a) * (36 + i % 4), 4, 2); }
  g.save(); g.translate(cx, cy); g.rotate(st.ang);
  g.strokeStyle = "#8a8070"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.strokeStyle = "#b8b0a0"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, 3.6, 5.2); g.stroke();
  for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = "#8a8070"; g.fillRect(0, -2, R, 4); }
  g.fillStyle = "#5a5448"; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
  if (st.bar) { g.fillStyle = "#3a4048"; g.fillRect(R - 6, -4, 108, 8); g.fillStyle = "#9aa4b0"; g.fillRect(R - 6, -3, 108, 3); g.fillStyle = "#c86a2a"; g.fillRect(R + 46, -4, 4, 8); }
  g.restore();
  /* the push arrow, at your hands */
  const r = st.bar ? HW.R1 : HW.R0, hx = cx + Math.cos(st.ang) * (st.bar ? R + 96 : R), hy = cy + Math.sin(st.ang) * (st.bar ? R + 96 : R);
  if (st.f > 1) { const L = 6 + st.f / HW.F * 20; g.fillStyle = "#ffd23a"; g.fillRect(hx - 1.5, hy - L - 4, 3, L); g.beginPath(); g.moveTo(hx - 5, hy - 5); g.lineTo(hx + 5, hy - 5); g.lineTo(hx, hy + 1); g.fill(); }
  /* the meter */
  const tq = st.f * r, mx = 300, my = 20, mh = 120, sc = mh / 280;
  g.fillStyle = "#101418"; g.fillRect(mx, my, 22, mh); g.fillStyle = tq >= HW.NEED ? "#7aff8a" : "#ffb04a"; g.fillRect(mx + 2, my + mh - tq * sc, 18, tq * sc);
  g.fillStyle = "#ff6a4a"; g.fillRect(mx - 4, my + mh - HW.NEED * sc, 30, 2); hoT(g, "RUST", mx - 28, my + mh - HW.NEED * sc - 4, "#ff8a6a", 6);
  hoT(g, "TORQUE", mx - 10, my + mh + 6, "#e8e0c8", 6); hoT(g, Math.round(tq) + " N.m", mx - 10, my + mh + 16, "#ffe070", 6);
  hoT(g, "PUSH " + Math.round(st.f) + " N", 12, 10, "#e8e0c8", 6); hoT(g, "ARM " + r.toFixed(2) + " m", 12, 22, st.bar ? "#7aff8a" : "#e8e0c8", 6);
  if (st.free) hoT(g, "TURNS " + Math.min(HW.TURNS, st.turned / 6.283).toFixed(1) + " / " + HW.TURNS, 12, 150, "#7aff8a", 6);
  if (st.crack > 0) { st.crack--; for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(200,110,50,.8)"; g.fillRect(cx + (Math.random() - 0.5) * 120, cy + (Math.random() - 0.5) * 100, 2, 2); } }
}
{
  const p = CR_R.syRim && CR_R.syRim.props.find((q) => q.id === "hatch");
  if (p) { const _u = p.use, _l = p.label;
    p.label = () => (hoOn() && !crHas("5.hatch") ? (inv.includes("crbar") ? "LEVER THE RUSTED HATCH OPEN" : "THE HATCH (RUSTED SHUT)") : typeof _l === "function" ? _l() : _l);
    p.use = function () { if (!hoOn() || crHas("5.hatch")) return _u.apply(this, arguments); hwOpen(); }; }
  /* a heap of offcuts near the entrance tops up what a lever bar needs, so nobody is ever stuck */
  crAddProp("syRim", { id: "offcut", x: 70, r: 12, label: () => (hoOn() && !crHas("5.hatch") && !inv.includes("crbar") ? "SEARCH THE HEAP OF OFFCUTS" : null), use: () => {
    const S = fkS(), need = FK_REC.bar.need; let gave = [];
    for (const q in need) if ((S.m[q] || 0) < need[q]) { gave.push((need[q] - (S.m[q] || 0)) + " " + FK_MAT[q].n.toLowerCase()); S.m[q] = need[q]; }
    $sx(gave.length ? "pickup" : "click");
    toast(gave.length ? "<b>OFFCUTS.</b> You pull out " + gave.join(", ") + ". Enough for a <b>lever bar</b>: press C (or CRAFT)." : "<b>OFFCUTS.</b> Pipe ends and wire. You already have what a lever bar needs.", 3400);
    try { c2Save(room); } catch (e) {} try { fkBtns(); } catch (e) {} } });
  const d = CR_R.syRim, _bk = d.back;
  d.back = function () { const r = _bk ? _bk.apply(this, arguments) : undefined;
    if (hoOn() && !crHas("5.hatch")) { try { const g = C2_FLOOR, x = 70; fill("#2a2e34", x - 9, g - 4, 18, 4); fill("#5a646e", x - 8, g - 6, 9, 1.4); fill("#7a848e", x - 2, g - 7.4, 10, 1.4); fill("#a8521e", x + 3, g - 5, 4, 1); fill("#4a525c", x - 6, g - 3.4, 12, 1);
      if (syN().plat) { const hx = SY_RM_HATCH; fill("rgba(150,70,25,.75)", hx - 6, g + 4.4, 3, 1); fill("rgba(150,70,25,.75)", hx + 2, g + 5, 4, 1); } } catch (e) {} }
    return r; };
}

/* ---------------- dev jumps ---------------- */
CR_DEV.push(["c3_rhgap", "CH4: THE PLANK BRIDGE (HANDS-ON)", () => crDevGo("hbRoof", HB_RF_GAP[0] - 24, (C) => { hbDevDone(C, "4.gap"); hbN().ladder = 1; inv.includes("crplank") || inv.push("crplank"); })]);
CR_DEV.push(["c3_rhlamp", "CH4: WIRE THE SIGNAL LAMP", () => crDevGo("hbPier", HB_PR_LAMP - 6, (C) => { hbDevDone(C, "4.lamp"); Object.assign(hbN(), { ladder: 1, plank: 1, wl: 0, intake: 3, kbOpen: 1, mopen: 1 }); for (const k of ["crekey", "crfuse10", "crbatt"]) inv.includes(k) || inv.push(k); })]);
CR_DEV.push(["c3_rsfuse", "CH5: THE SPARES TIN (WHICH FUSE?)", () => crDevGo("syOffice", SY_OF_FUSE - 14, (C) => { syDevDone(C, "5.fuse"); })]);
CR_DEV.push(["c3_rshatch", "CH5: THE RUSTED HATCH (LEVER BAR)", () => crDevGo("syRim", SY_RM_HATCH - 20, (C) => { syDevDone(C, "5.hatch"); C.n.fk = { m: { scrap: 2, wire: 1 }, g: {}, got: {}, tip: {}, made: {}, sel: "" }; })]);
window.__evoHO = { HO, pbBite, pbJudge, pbOpen, lcTrace, lcOpen, ftAmps, ftJudge, ftOpen, hwOpen, HW, PB, back: HO_BACK };
