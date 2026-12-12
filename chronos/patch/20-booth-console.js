/* ======================= CHRONOS CH3: THE GUARD BOOTH, A REAL MECHANIC: CCTV AND THE YARD NOISEMAKERS =======================
   Resting in the booth was a free heal and a tick in the quest list. Now the booth is where you plan the crossing:
   * Slip into the booth: it's a hiding place (and a checkpoint the first time). Nothing in the yard can see you inside.
   * Inside, the night shift's SECURITY CONSOLE still has battery power: three CCTV cameras, a live map of the yard, and
     three noisemakers wired to the yard: the GATE HORN (west, behind the booth), the TRANSFORMER FLOODS (the middle of
     the yard) and the LOADING BAY SIREN (east, right by the office door).
   * The linemen go to noise and light. Pick the right noisemaker and the squads walk away from your route; pick the
     wrong one and they gather exactly where you need to go. The battery holds three charges and recharges slowly.
   * The world keeps moving while you watch the cameras, so you can see the squads come past the booth, then slip out
     behind them and make for the office before they finish searching and walk back.
   The quest step "3.safe" (it used to be "rest in the booth") is now "get past the patrols"; it is done when a lure
   works, or when you reach the office any other way (sneaking crate to crate is still allowed). */
const BC = { charge: 3, rech: 0, cam: 0, raf: 0, live: 0 };
const BC_X = 90, BC_MAX = 3, BC_RECH = 1500;
const BC_LP = [
  { id: "gate", x: 28, n: "GATE HORN", s: "WEST, BEHIND THE BOOTH", k: "horn" },
  { id: "xf", x: 640, n: "TRANSFORMER FLOODS", s: "THE MIDDLE OF THE YARD", k: "flood" },
  { id: "bay", x: 1000, n: "LOADING BAY SIREN", s: "EAST, BY THE OFFICE DOOR", k: "siren" }];
const BC_CAMS = [{ n: "CAM 1  WEST YARD", x0: 0, x1: 380 }, { n: "CAM 2  TRANSFORMERS", x0: 360, x1: 740 }, { n: "CAM 3  LOADING BAY", x0: 720, x1: 1100 }];
const bcIn = () => room === "crYard" && CR.hide && CR.hidX === BC_X;
/* ---------------- the quest line ---------------- */
{
  const q = CR_Q[3][2], s = q.subs.find((x) => x[0] === "3.safe");
  if (s) { const old = s[1]; Object.defineProperty(s, 1, { get: () => (LM_ON() ? "Get past the patrols (the guard booth's console can lure them)" : old), configurable: true }); s[2] = undefined; }
  const oh = Object.getOwnPropertyDescriptor(q, "hint"), get0 = oh && oh.get, val0 = oh && oh.value;
  Object.defineProperty(q, "hint", { get: () => (LM_ON() ? "Squads of Evolved linemen patrol the yard, and they see along their lamp beams. Slip into the guard booth: its security console has cameras and noisemakers. Lure the squads away from your route, then make for the security office." : get0 ? get0() : val0), configurable: true });
  delete LEAN["3.safe"];
}
/* ---------------- the booth prop: a hiding place with a console ---------------- */
{
  const d = CR_R.crYard, p = d.props.find((q) => q.id === "booth"), _use = p.use, _lab = p.label;
  Object.defineProperty(p, "hide", { get: () => LM_ON(), configurable: true });
  p.label = () => (LM_ON() ? "SLIP INTO THE GUARD BOOTH" : typeof _lab === "function" ? _lab() : _lab);
  p.use = function () { return _use.apply(this, arguments); };
  /* inside: the prompt over the booth offers the console; walking left or right still leaves */
  const _cs = c7Step;
  c7Step = function () {
    const r = _cs.apply(this, arguments);
    try {
      if (room === "crYard" && LM_ON()) {
        if (BC.charge < BC_MAX && !C3.cut) { if (++BC.rech >= BC_RECH) { BC.rech = 0; BC.charge++; } }
        if (bcIn()) { const it = rooms.crYard.ints.find((q) => q.id === "c5_rbooth"); if (it) it.label = "USE THE CONSOLE (WALK TO LEAVE)"; }
        if (BC.lureT > 0) BC.lureT--;
      }
    } catch (e) {}
    return r;
  };
  const _cu = c7Use;
  c7Use = function (e) {
    if (e && e.id === "c5_rbooth" && room === "crYard" && LM_ON() && !C3.cut && !modal) {
      if (bcIn()) { bcConsole(); return !0; }
      const r = _cu.apply(this, arguments);
      if (bcIn()) {
        const n = crS().n; if (!n.boothCP) { n.boothCP = 1; hp = Math.max(hp, 5); updateHud(); crCP(BC_X); }
        p6Tip("bcin", "<b>INSIDE THE GUARD BOOTH.</b> Nothing in the yard can see you here. The security console still has power: press USE to work it.", 4200);
      }
      return r;
    }
    return _cu.apply(this, arguments);
  };
}
/* ---------------- a lure: the noise, the light, and the squads turning toward it ---------------- */
function bcLure(i) {
  const L = BC_LP[i]; if (!L || BC.charge <= 0) return 0;
  BC.charge--; BC.rech = 0; BC.lure = { i, x: L.x, t: 0 }; BC.lureT = 300;
  const n = lmLure(L.x, 2000);
  if (L.k === "horn") { p6Tone(196, 1.6, "sawtooth", 0.06, 190); p6Tone(147, 1.6, "sawtooth", 0.05, 145, 0.05); }
  else if (L.k === "flood") { $sx("clank"); p6Tone(60, 1.8, "square", 0.035, 62); p6Tone(120, 1.8, "sine", 0.03, 121); }
  else { for (let k = 0; k < 3; k++) { p6Tone(520, 0.45, "sawtooth", 0.045, 880, k * 0.9); p6Tone(880, 0.45, "sawtooth", 0.045, 520, k * 0.9 + 0.45); } }
  return n;
}
LM.onArrive = function (f) {
  const L = BC.lure && BC_LP[BC.lure.i]; if (!L) return;
  /* wait for every lured lineman: one squad at the gate and the other still crossing the yard is no gap at all */
  const all = crFoes().filter((q) => q.sqd), away = all.filter((q) => q.st === "lure");
  if (away.length) return;
  /* the squad that got there first waits for the others; then they all stare at the noise together */
  for (const q of all) if (q.st === "mill") { q.mt = 0; q.f = q.src < q.x ? -1 : 1; }
  if (L.id === "gate") { if (!crHas("3.safe")) crDo("3.safe", 1); $sx("success"); toast("<b>THEY'RE ALL AT THE GATE,</b> staring at the horn. <b>GO NOW:</b> slip out and run east to the office before they turn round.", 5200); }
  else if (L.id === "bay") toast("<b>THEY'RE BUNCHED AT THE OFFICE DOOR.</b> That's exactly where you need to go. Try another noisemaker once the battery charges.", 4200);
  else toast("<b>THEY'RE IN THE MIDDLE OF THE YARD.</b> They're searching right across your route.", 3400);
};
/* reaching the office counts too (sneaking from crate to crate is allowed) */
{ const d = CR_R.crSec, _en = d.enter; d.enter = function () { if (LM_ON() && !crHas("3.safe")) crS().done["3.safe"] = 1; return _en.apply(this, arguments); }; }
/* ---------------- the noisemakers and the booth, drawn in the yard ---------------- */
{
  const d = CR_R.crYard, _bk = d.back;
  d.back = function () {
    const r = _bk.apply(this, arguments);
    if (!LM_ON()) return r;
    try {
      const g = C2_FLOOR, T = CR.t, lu = BC.lureT > 0 && BC.lure;
      for (let i = 0; i < BC_LP.length; i++) {
        const L = BC_LP[i], x = L.x; if (x < camX - 40 || x > camX + 232) continue; const on = lu && lu.i === i;
        if (L.k === "horn") { fill("#2a2e32", x - 0.6, g - 30, 1.2, 30); fill("#3a3e42", x - 3, g - 33, 6, 3); fill("#5a5e62", x - 4, g - 32, 2, 1); fill("#c8b040", x + 1, g - 34, 5, 5); fill("#1a1a1a", x + 3.6, g - 33, 2, 3);
          if (on) for (let k = 0; k < 3; k++) { const p = ((T + k * 14) % 42) / 42; ctx.strokeStyle = "rgba(255,220,120," + (0.6 * (1 - p)) + ")"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(x + 6, g - 31.5, 2 + p * 30, -0.9, 0.9); ctx.stroke(); } }
        else if (L.k === "flood") { fill("#2a2e32", x - 12, g - 52, 24, 2); fill("#2a2e32", x - 0.6, g - 52, 1.2, 14); for (const o of [-9, -3, 3, 9]) { fill("#4a4e52", o + x - 2, g - 50, 4, 3); fill(on ? "#ffffff" : "#6a6e5a", o + x - 1.4, g - 48, 2.8, 1); }
          if (on) { ctx.globalAlpha = 0.16 + 0.06 * Math.sin(T / 3); ctx.fillStyle = "#fffbe8"; ctx.beginPath(); ctx.moveTo(x - 12, g - 48); ctx.lineTo(x + 12, g - 48); ctx.lineTo(x + 46, g + 2); ctx.lineTo(x - 46, g + 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; } }
        else { fill("#2a2e32", x - 0.6, g - 40, 1.2, 12); fill("#3a1010", x - 3, g - 44, 6, 4); fill(on && (T >> 3) % 2 ? "#ff3a2a" : "#7a1a14", x - 2.4, g - 43.6, 4.8, 3); if (on) { glow(x, g - 42, 16, "255,60,40", 0.7); const a = T / 6; ctx.globalAlpha = 0.12; ctx.fillStyle = "#ff3a2a"; ctx.beginPath(); ctx.moveTo(x, g - 42); ctx.lineTo(x + Math.cos(a) * 60, g - 42 + Math.sin(a) * 20 - 10); ctx.lineTo(x + Math.cos(a + 0.4) * 60, g - 42 + Math.sin(a + 0.4) * 20 - 10); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; } }
      }
      /* inside the booth: the console's blue glow in the window, and you behind it */
      if (bcIn()) { fill("rgba(120,200,255,.25)", 66, g - 36, 18, 12); fill("#0a1018", 72, g - 33, 5, 6); fill("#0a1018", 71, g - 34.5, 7, 2); glow(74, g - 30, 12, "120,200,255", 0.3 + 0.08 * Math.sin(T / 5)); }
      else glow(73, g - 30, 10, "120,200,255", 0.12 + 0.05 * Math.sin(T / 9));
    } catch (e) {}
    return r;
  };
  const _lt = d.lights;
  d.lights = function () { const L = _lt.apply(this, arguments); try { const lu = BC.lureT > 0 && BC.lure; if (lu && LM_ON()) { const P = BC_LP[lu.i]; L.push({ x: P.x, y: C2_FLOOR - 30, r: P.k === "flood" ? 80 : 40, i: P.k === "flood" ? 1 : 0.8, c: P.k === "siren" ? "255,60,40" : P.k === "flood" ? "255,250,230" : "255,220,120" }); } } catch (e) {} return L; };
}
/* ---------------- the console: three cameras, a live yard map, three noisemakers ---------------- */
function bcConsole() {
  p6Css(); $sx("click"); p6Tone(880, 0.06, "square", 0.03, 880); p6Tone(1320, 0.06, "square", 0.03, 1320, 0.07);
  const btn = (a, t, x) => '<button class="gbtn" ' + a + ' style="font-size:6px;padding:5px 6px' + (x || "") + '">' + t + "</button>";
  const body = '<canvas id="bcCv" class="p6cv" width="384" height="216" style="max-height:46vh;image-rendering:pixelated"></canvas>' +
    '<div class="p6msg" id="bcMsg" style="font-size:7px;line-height:1.7">Three cameras, three noisemakers. The linemen go to noise and light. Send the squads somewhere <b>off your route</b> to the office, then slip out behind them.</div>' +
    '<div class="p6row" style="gap:4px;flex-wrap:wrap;justify-content:center">' + BC_CAMS.map((c, i) => btn('data-cam="' + i + '"', "CAM " + (i + 1))).join("") + "</div>" +
    '<div class="p6row" style="gap:4px;flex-wrap:wrap;justify-content:center;margin-top:4px">' + BC_LP.map((L, i) => btn('data-lure="' + i + '"', String.fromCharCode(65 + i) + ": " + L.n, ";border-color:#a8882a")).join("") + "</div>";
  crPanel("bcCon", "GUARD BOOTH: SECURITY CONSOLE", body, '<button class="gbtn" data-cr="close">STEP AWAY FROM THE CONSOLE</button>', (el, close) => {
    const cv = el.querySelector("#bcCv"), g = cv.getContext("2d"), msg = el.querySelector("#bcMsg"); g.imageSmoothingEnabled = !1; BC.live = 1;
    const sync = () => { el.querySelectorAll("[data-cam]").forEach((b) => b.style.background = +b.dataset.cam === BC.cam ? "#2a4a7a" : ""); el.querySelectorAll("[data-lure]").forEach((b) => { b.disabled = BC.charge <= 0; }); };
    el.querySelectorAll("[data-cam]").forEach((b) => b.onclick = () => { BC.cam = +b.dataset.cam; $sx("click"); sync(); });
    el.querySelectorAll("[data-lure]").forEach((b) => b.onclick = () => {
      const i = +b.dataset.lure, L = BC_LP[i]; if (BC.charge <= 0) { $sx("locked"); msg.innerHTML = '<span class="no">NO CHARGE.</span> The backup battery needs a moment.'; return; }
      const n = bcLure(i); BC.cam = i === 0 ? 0 : i === 1 ? 1 : 2; sync();
      msg.innerHTML = "<b>" + L.n + "</b> (" + L.s + "). " + (n ? n + " linemen turn toward it. Watch where they go." : "Nothing's out there to hear it.");
    });
    sync();
    const loop = () => {
      if (el.hidden) { BC.live = 0; cancelAnimationFrame(BC.raf); return; }
      /* the yard keeps moving while you watch */
      try { CR.t++; tick++; crFoeStep(); if (BC.charge < BC_MAX && ++BC.rech >= BC_RECH) { BC.rech = 0; BC.charge++; sync(); } if (BC.lureT > 0) BC.lureT--; } catch (e) {}
      try { bcDraw(g); } catch (e) { console.error("console", e); }
      BC.raf = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(BC.raf); BC.raf = requestAnimationFrame(loop);
  });
}
function bcDraw(g) {
  const W = 384, FH = 150, C = BC_CAMS[BC.cam], sc = W / (C.x1 - C.x0), T = CR.t, gy = 136, X = (wx) => (wx - C.x0) * sc;
  const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  /* the feed: a night camera, green-grey */
  const gr = g.createLinearGradient(0, 0, 0, FH); gr.addColorStop(0, "#0c1812"); gr.addColorStop(0.7, "#182a20"); gr.addColorStop(1, "#22382a"); g.fillStyle = gr; g.fillRect(0, 0, W, FH);
  P(0, gy, W, FH - gy, "#2a4232"); P(0, gy, W, 1, "#4a6a52");
  /* far fence and masts */
  for (let wx = C.x0 - (C.x0 % 24); wx < C.x1; wx += 24) P(X(wx), gy - 30, 1, 24, "#2a4434");
  P(0, gy - 30, W, 1, "#36563e"); P(0, gy - 18, W, 1, "#2a4434");
  for (const mx of LM_MAST) if (mx > C.x0 - 20 && mx < C.x1 + 20) { P(X(mx), gy - 70, 2, 64, "#36563e"); P(X(mx) - 8, gy - 72, 18, 3, "#4a7256"); P(X(mx) - 6, gy - 69, 14, 1, "#bfe8c8"); }
  for (const T2 of LM_XF) if (T2.x > C.x0 - 60 && T2.x < C.x1 + 60) { P(X(T2.x - T2.w / 2), gy - 38, T2.w * sc, 30, "#1c3024"); for (let k = 0; k < T2.w; k += 4) P(X(T2.x - T2.w / 2 + k), gy - 34, 1, 24, "#2a4434"); }
  /* the booth, the crates, the office */
  if (BC_X > C.x0 - 80 && BC_X < C.x1 + 80) { P(X(BC_X - 35), gy - 48, 70 * sc, 48, "#2e4a38"); P(X(BC_X - 28), gy - 40, 22 * sc, 12, "#5a8a6a"); P(X(BC_X + 8), gy - 40, 12 * sc, 40, "#1c3024"); }
  for (const c of CR_YD_COV) if (c.x > C.x0 - 20 && c.x < C.x1 + 20) { P(X(c.x - 13), gy - 18, 26 * sc, 18, "#3a5a44"); P(X(c.x - 13), gy - 18, 26 * sc, 2, "#5a8264"); }
  if (1065 > C.x0 - 60 && 1065 < C.x1 + 60) { P(X(1040), gy - 54, 60 * sc, 54, "#2a4434"); P(X(1050), gy - 40, 14 * sc, 10, "#9ad8a8"); }
  if (990 > C.x0 - 40 && 990 < C.x1 + 40) { P(X(970), gy - 40, 40 * sc, 40, "#22382a"); for (let y = 0; y < 40; y += 3) P(X(970), gy - 40 + y, 40 * sc, 1, "#2e4a38"); }
  /* the noisemakers */
  BC_LP.forEach((L, i) => { if (L.x < C.x0 - 10 || L.x > C.x1 + 10) return; const on = BC.lureT > 0 && BC.lure && BC.lure.i === i; P(X(L.x), gy - 44, 2, 44, "#4a7256"); P(X(L.x) - 4, gy - 48, 10, 5, on && (T >> 3) % 2 ? "#ffffff" : "#6a9a76");
    g.fillStyle = "#bfe8c8"; g.font = '6px "Press Start 2P",monospace'; g.fillText(String.fromCharCode(65 + i), X(L.x) - 2, gy - 52);
    if (on) { g.strokeStyle = "rgba(220,255,230,.6)"; for (let k = 0; k < 3; k++) { const p = ((T + k * 14) % 42) / 42; g.beginPath(); g.arc(X(L.x) + 1, gy - 46, 4 + p * 40, 0, 7); g.globalAlpha = 1 - p; g.stroke(); } g.globalAlpha = 1; } });
  /* the linemen: bright on the night camera, lamp beams and all */
  for (const f of crFoes()) {
    if (f.x < C.x0 - 30 || f.x > C.x1 + 30) continue; const x = X(f.x), h = 30, ch = f.st === "chase";
    g.globalAlpha = 0.18; g.fillStyle = ch ? "#ffb0a0" : "#e8ffe8"; g.beginPath(); g.moveTo(x + f.f * 4, gy - h + 3); g.lineTo(x + f.f * f.sight * sc, gy - h - 10); g.lineTo(x + f.f * f.sight * sc, gy); g.closePath(); g.fill(); g.globalAlpha = 1;
    const st = f.st === "sq" || f.st === "back" || f.st === "lure" ? ((Math.floor(Math.abs(f.x) / 3)) % 2) : 0;
    P(x - 4 + st, gy - 10, 3, 10, "#a8d8b0"); P(x + 1 - st, gy - 10, 3, 10, "#a8d8b0"); P(x - 5, gy - 22, 10, 13, ch ? "#ffd0c0" : "#c8f0d0"); P(x - 5, gy - 17, 10, 1, "#ffffff");
    P(x - 3, gy - 28, 7, 6, "#a8d8b0"); P(x - 5, gy - 30, 10, 3, "#e8ffe8"); P(x - 1, gy - 34, 2, 4, "#ffffff"); P(x + (f.f > 0 ? 4 : -6), gy - 29, 2, 2, "#ffffff");
  }
  if (bcIn() && BC_X > C.x0 && BC_X < C.x1) { P(X(BC_X - 22), gy - 36, 6, 8, "#0a140e"); }
  /* camera noise, scanlines, a vignette, the overlay text */
  for (let k = 0; k < 90; k++) { const x = (k * 97 + T * 31) % W, y = (k * 53 + T * 17) % FH; P(x, y, 1, 1, k % 3 ? "rgba(200,255,210,.12)" : "rgba(0,0,0,.3)"); }
  g.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < FH; y += 2) g.fillRect(0, y, W, 1);
  const roll = (T * 1.3) % (FH + 30) - 30; g.fillStyle = "rgba(200,255,210,.05)"; g.fillRect(0, roll, W, 14);
  const vg = g.createRadialGradient(W / 2, FH / 2, 40, W / 2, FH / 2, 230); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.55)"); g.fillStyle = vg; g.fillRect(0, 0, W, FH);
  g.font = '7px "Press Start 2P",monospace'; g.fillStyle = "#dfffe4"; g.fillText(C.n, 8, 14); if ((T >> 5) % 2) { g.fillStyle = "#ff4a3a"; g.beginPath(); g.arc(352, 10, 3, 0, 7); g.fill(); g.fillStyle = "#dfffe4"; g.fillText("REC", 358, 13); }
  const sec = 2400 + Math.floor(T / 60); g.fillText("23:" + String(40 + ((sec / 60) | 0) % 20).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0"), 8, FH - 8);
  /* the yard map */
  P(0, FH, W, 216 - FH, "#060a10"); P(0, FH, W, 1, "#2a3a5a");
  const MX = (wx) => 12 + wx / CR_YD_W * (W - 24), my = 196;
  P(12, my, W - 24, 1, "#3a4a6a");
  P(MX(C.x0), my - 22, (C.x1 - C.x0) / CR_YD_W * (W - 24), 30, "rgba(90,140,220,.12)"); P(MX(C.x0), my - 22, 1, 30, "#4a6aa8"); P(MX(C.x1), my - 22, 1, 30, "#4a6aa8");
  for (const c of CR_YD_COV) P(MX(c.x) - 3, my - 4, 6, 4, "#5a6478");
  P(MX(BC_X) - 4, my - 8, 8, 8, "#3a7ae8"); P(MX(1065) - 4, my - 8, 8, 8, "#3ac86a");
  g.font = '5px "Press Start 2P",monospace'; g.fillStyle = "#8ab0ff"; g.fillText("YOU", MX(BC_X) - 7, my + 10); g.fillStyle = "#8affa8"; g.fillText("OFFICE", MX(1065) - 22, my + 10);
  BC_LP.forEach((L, i) => { const x = MX(L.x); g.fillStyle = "#e8c040"; g.beginPath(); g.moveTo(x, my - 14); g.lineTo(x - 4, my - 8); g.lineTo(x + 4, my - 8); g.closePath(); g.fill(); g.fillText(String.fromCharCode(65 + i), x - 2, my - 16); });
  for (const f of crFoes()) { const c = f.st === "chase" ? "#ff4a3a" : f.st === "lure" || f.st === "mill" ? "#ffb040" : "#e8f0ff"; P(MX(f.x) - 1.5, my - 5 - (f.slot || 0) / 6, 3, 3, c); }
  g.fillStyle = "#9ab0d0"; g.fillText("BATTERY", W - 112, FH + 12); for (let k = 0; k < BC_MAX; k++) P(W - 64 + k * 14, FH + 6, 11, 7, k < BC.charge ? "#6aff8a" : "#1a2a1e");
  if (BC.charge < BC_MAX) P(W - 64, FH + 15, 39 * BC.rech / BC_RECH, 1, "#3a8a4a");
  g.fillStyle = "#9ab0d0"; g.fillText("WHITE: PATROL  AMBER: LURED  RED: HUNTING", 12, FH + 12);
}
/* tests and the dev menu */
window.__evoBC = { BC, lure: bcLure, open: () => bcConsole(), inBooth: bcIn, LP: BC_LP };
