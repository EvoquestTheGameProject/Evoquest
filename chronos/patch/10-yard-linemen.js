/* ======================= CHRONOS CH3: THE PLANT YARD, REBUILT: THE LINEMEN AND THEIR YARD =======================
   The yard patrols used to be two lone zombies walking back and forth, and the "far yard" was a row of flat black
   blobs. Now:
   * THE LINEMEN: the plant's night crew, Evolved. Torn hi-vis coveralls, hard hats split open by cyan crystal growth,
     ash-grey skin, a coil of cable over one shoulder, static crackling between their fingers. Their hard-hat lamps still
     work, and the lamp beam IS what they see: you can read their view on the ground.
   * THEY MOVE AS ONE (the shift log: "they stop when we stop"): each squad walks in step, halts together to listen,
     sweeps its lamps, and turns at the same moment. See one of them, and the whole squad comes.
   * Squads can be LURED by noise and light (the guard booth's console does this: 20-booth-console.js).
   * The far yard is painted: a transformer bank that arcs and hums, flood masts with flickering sodium lamps, steam
     from the cooling pipes, and distant squads of linemen behind the inner fence, walking in step with their lamps.
   * The near ground gets puddles that catch the lamps, cable drums and hazard boards.
   Tests that don't ask for the new games (window.__evoP6Test without __evoArcade) keep the old yard. */
/* pointer -> canvas pixels for the panel canvases: .p6cv uses object-fit:contain, so the picture can be letterboxed
   inside the element (and the element has a border): map through the drawn area, not the element box */
function cvPt(cv, e) {
  const r = cv.getBoundingClientRect(), cw = cv.clientWidth || r.width, ch = cv.clientHeight || r.height, s = Math.min(cw / cv.width, ch / cv.height);
  const ox = r.left + (cv.clientLeft || 0) + (cw - cv.width * s) / 2, oy = r.top + (cv.clientTop || 0) + (ch - cv.height * s) / 2;
  return [(e.clientX - ox) / s, (e.clientY - oy) / s];
}
window.__evoCvPage = (sel, x, y) => { const cv = document.querySelector(sel); if (!cv) return null; const r = cv.getBoundingClientRect(), cw = cv.clientWidth, ch = cv.clientHeight, s = Math.min(cw / cv.width, ch / cv.height);
  return [r.left + cv.clientLeft + (cw - cv.width * s) / 2 + x * s, r.top + cv.clientTop + (ch - cv.height * s) / 2 + y * s]; };
const LM = { sq: [], far: [], arcs: [], embers: [], lureFx: null, safeTip: 0 };
const LM_ON = () => !arcOff();
const LM_SKIN = "#8a9aa2", LM_SKIN2 = "#6a7a84", LM_SUIT = "#d8661e", LM_SUIT2 = "#a84a14";
/* ---------------- drawing a lineman (same painter as every other Evolved, plus the plant crew's gear) ---------------- */
function lmBeamCol(f) {
  if (f.st === "chase") return "255,70,50";
  if (f.st === "lure" || f.st === "mill") return "255,190,80";
  return "255,240,190";
}
function lmDraw(m) {
  if (m.x < camX - 60 || m.x > camX + 252) return;
  const f = m.f || 1, x = m.x, g = C2_FLOOR, y = g - (m.lane || 0), s = m.s || 0.95, T = tick, foe = P6W.tg.find((q) => q.id === m.id);
  const h = (() => { let q = 7; const t = String(m.id || ""); for (let i = 0; i < t.length; i++) q = (q * 31 + t.charCodeAt(i)) | 0; return Math.abs(q); })();
  const mv = !m.idle && p6Moving(m), ph = m.ph || 0;
  /* a stiff march: the walk frame comes from the distance walked, so a squad with one phase steps together */
  const pose = mv ? c3Pose("walk", (Math.floor(Math.abs(x) / 1.35 + ph) % 8 + 8) % 8) : c3Pose("idle", (((T + ph * 7) / 42) | 0) & 1);
  const listen = foe && foe.sqd && foe.sqd.pause > 0 && foe.st === "sq";
  const tilt = listen ? Math.sin(T / 22 + (h & 7)) * 0.06 : mv ? Math.sin(Math.abs(x) / 3) * 0.025 : 0;
  const bob = mv ? -Math.abs(Math.sin(Math.abs(x) / 2.7)) * 0.5 : 0;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(tilt * f); ctx.translate(-x, -y);
  try {
    /* contact shadow */
    ctx.globalAlpha = 0.35; fill("#000", x - 6, y - 0.6, 12, 1.2); ctx.globalAlpha = 1;
    Ma(x, y, Object.assign({}, m.look, { hs: 0, gl: 0, bs: 0, mo: 0 }), 0, f, { s: Po * s, pose, skin: LM_SKIN, main: LM_SUIT, noshd: 1 });
    const F = (ax, ay, w, hh, c) => fill(c, f > 0 ? x + ax * s : x - (ax + w) * s, y + ay * s, w * s, hh * s);
    /* the coverall: reflective stripes (they catch your light), torn knees, a burned hole, the plant's badge */
    const shine = Math.max(0, 1 - Math.abs(player.x - x) / 70) * 0.6;
    F(-4.4, -18.2, 8.8, 0.9, shine > 0.2 ? "#ffffff" : "#d8dccc"); F(-4.4, -15.2, 8.8, 0.9, shine > 0.2 ? "#ffffff" : "#d8dccc");
    F(-4.4, -18.2, 8.8, 0.3, "#a8ac9c"); F(-4.4, -15.2, 8.8, 0.3, "#a8ac9c");
    F(-3.4, -8.4, 2.4, 1.6, LM_SKIN2); F(1.2, -7.2, 2.2, 1.4, LM_SKIN2); F(-1.6, -13.4, 2.6, 2, "#3a1a0a"); F(-1.2, -13, 1.6, 1.2, "#6a8a94");
    F(2, -20.6, 2, 1.4, "#2a4a8a"); F(2.4, -20.3, 1.2, 0.5, "#e8e8e0");
    /* the cable coil over the shoulder and its frayed end with copper strands */
    F(-6.8, -22.4, 3.4, 1, "#18181c"); F(-7.4, -21.4, 1, 5.6, "#18181c"); F(-4.4, -21.4, 1, 3.6, "#18181c"); F(-7, -16, 3, 1, "#18181c");
    F(-7.8, -15.6, 0.8, 5, "#202024"); F(-8.2, -10.8, 0.6, 1, "#e08a3a"); F(-7.6, -10.6, 0.5, 1.2, "#f0a85a");
    /* ash-grey face: slack jaw, veins, eyes glowing cyan from the same growth that split the helmet */
    F(-3.6, -27.4, 7.2, 0.4, LM_SKIN2); F(-2, -24.6, 4, 1.2, "#1a1216"); F(-1.4, -24.4, 0.6, 0.8, "#c8c4b0"); F(0.8, -24.4, 0.6, 0.6, "#c8c4b0");
    F(-3.8, -26, 0.4, 2.4, "#4a6a8a"); F(3.4, -27, 0.4, 2, "#4a6a8a");
    const blink = ((T + h) % 260) < 6;
    if (!blink) { F(0.6, -29.4, 1.4, 1, "#bafaff"); F(3, -29.4, 1.4, 1, "#bafaff"); F(0.6, -29.4, 1.4, 0.4, "#ffffff"); }
    /* the hard hat, split by crystal shards, its lamp still lit */
    F(-5.2, -35.4, 10.4, 3, "#e8bc20"); F(-4.4, -35.4, 5, 0.7, "#fff0a0"); F(-6.4, -32.6, 12.8, 1, "#b08a14"); F(-6.4, -31.8, 12.8, 0.3, "#5a4408");
    F(-1.2, -35.4, 0.5, 2.6, "#5a4408"); F(-0.8, -34.2, 0.5, 1, "#5a4408"); F(2.6, -35, 0.4, 1.8, "#5a4408");
    const pulse = 0.6 + 0.4 * Math.sin(T / 17 + (h & 15));
    F(-2.4, -38.6, 1.2, 3.6, "#3ab8e0"); F(-1, -40.2, 1.1, 5, "#7ae8ff"); F(-0.6, -39.8, 0.4, 3, "#e8ffff"); F(0.6, -37.6, 1.2, 2.6, "#3ab8e0"); F(-3.6, -36.8, 1, 1.6, "#2a8ab8");
    glow(x - f * 0.4 * s, y - 37.5 * s, 6, "110,230,255", 0.22 * pulse);
    F(4.4, -34.6, 1.8, 1.8, "#3a3a40"); F(4.8, -34.2, 1.2, 1.2, foe && foe.st === "chase" ? "#ffb0a0" : "#fff6c8");
    /* static between the fingers, now and then */
    const arcT = (T + h * 3) % 150;
    if (arcT < 10 || (foe && foe.st === "chase" && arcT % 40 < 6)) {
      const hx = x + f * 6.4 * s, hy = y - 12.5 * s; ctx.strokeStyle = "rgba(170,240,255,.95)"; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(hx, hy);
      for (let k = 1; k <= 4; k++) ctx.lineTo(hx + f * (k * 1.1) + ((k * 7 + T) % 3 - 1) * 0.8, hy + 1.2 * k + ((k * 5 + T) % 3 - 1) * 0.9);
      ctx.stroke(); glow(hx + f * 2, hy + 3, 6, "150,230,255", 0.45);
      if (arcT === 2 && Math.abs(player.x - x) < 90) p6Tone(1800 + (h % 400), 0.04, "square", 0.012, 900);
    }
    if (m.flash) glow(x, y - 14, 10, "255,255,255", 0.4);
  } catch (e) {} finally { ctx.restore(); }
}
/* the lamp beam is drawn before the bodies, on the ground and in the air: it shows exactly what the lineman can see */
function lmBeam(f) {
  if (f.x < camX - 140 || f.x > camX + 330) return;
  const s = 0.95, ex = f.x + f.f * 5.3 * s, ey = f.y - 33.4 * s, col = lmBeamCol(f), d = f.sight;
  let sw = 0; if (f.sqd && f.sqd.pause > 0 && f.st === "sq") sw = Math.sin(tick / 26 + f.ph) * 10; if (f.st === "mill") sw = Math.sin(tick / 18 + f.ph) * 14;
  const a = f.st === "chase" ? 0.3 : 0.2, gr = ctx.createLinearGradient(ex, 0, ex + f.f * d, 0);
  gr.addColorStop(0, "rgba(" + col + "," + a + ")"); gr.addColorStop(1, "rgba(" + col + ",0)");
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(ex, ey - 0.6); ctx.lineTo(ex + f.f * d, ey - 16 + sw); ctx.lineTo(ex + f.f * d, C2_FLOOR + 1); ctx.lineTo(ex + f.f * 10, C2_FLOOR + 1); ctx.lineTo(ex, ey + 0.6); ctx.closePath(); ctx.fill();
  /* the pool of light on the floor */
  const px = ex + f.f * (d * 0.55); ctx.globalAlpha = 0.3; ctx.fillStyle = "rgba(" + col + ",1)"; ctx.beginPath(); ctx.ellipse(px, C2_FLOOR + 0.5, d * 0.34, 1.8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  glow(ex, ey, 4, col, 0.7);
}
{ const _pm = p6Mut; p6Mut = function (m) { if (m && m.style === "lineman") return lmDraw(m); return _pm.apply(this, arguments); }; }
{ const _fd = crFoeDraw; crFoeDraw = function () { try { if (room === "crYard") for (const f of crFoes()) if (f.style === "lineman") lmBeam(f); } catch (e) {} return _fd.apply(this, arguments); }; }
/* ---------------- squads: walk in step, halt together, turn together ---------------- */
function lmSquad(id, x0, x1, n, sx) {
  const S = { id, x0, x1, x: sx, dir: Math.random() < 0.5 ? -1 : 1, t: 0, pause: 0, next: 300 + Math.floor(Math.random() * 200), n, gap: 20 };
  const ph = Math.floor(Math.random() * 8);
  for (let k = 0; k < n; k++) {
    const f = crFoe({ type: "walk", x: sx + k * S.gap, x0, x1: x1 + k * S.gap, f: S.dir, i: (k + id) % 5, tag: "yd", sight: 88 });
    Object.assign(f, { style: "lineman", sqd: S, slot: k * S.gap, st: "sq", sp: 0.3, chs: 0.66, hp: 5, max: 5, ph });
  }
  LM.sq.push(S); return S;
}
function lmSlot(f) { return f.sqd.x + f.slot; }
function lmAlertSquad(f) {
  for (const o of crFoes()) if (o.sqd === f.sqd && o !== f && o.st !== "chase" && Math.abs(o.x - f.x) < 170) { o.st = "chase"; o.lose = -60; }
}
function lmStep() {
  if (room !== "crYard" || !LM_ON()) return;
  const foes = crFoes().filter((f) => f.sqd);
  /* the squad's leader point moves only while every member is in formation */
  for (const S of LM.sq) {
    const mem = foes.filter((f) => f.sqd === S), inForm = mem.filter((f) => f.st === "sq");
    S.t++; if (!mem.length) continue;
    if (inForm.length === mem.length) {
      if (S.pause > 0) { S.pause--; if (S.pause === 0 && Math.random() < 0.55) S.dir = -S.dir; }
      else {
        S.x += 0.3 * S.dir;
        if (S.x < S.x0) { S.x = S.x0; S.dir = 1; S.pause = 50; }
        if (S.x > S.x1) { S.x = S.x1; S.dir = -1; S.pause = 50; }
        if (--S.next <= 0) { S.pause = 130; S.next = 380 + Math.floor(Math.random() * 260); if (Math.abs(player.x - S.x) < 200) $sx("growl"); }
      }
    }
  }
  for (const f of foes) {
    const S = f.sqd;
    if (f.st === "patrol") { f.st = "back"; }
    if (f.st === "sq") { f.x = lmSlot(f); f.f = S.dir; if (crSeen(f)) { f.st = "chase"; f.lose = 0; $sx("growl"); lmAlertSquad(f); p6Tip("lmseen", "<b>A LINEMAN SAW YOU.</b> The whole squad is coming. Fight, or break their line of sight: hide behind a crate until they give up.", 4200); } }
    else if (f.st === "back") { const tx = lmSlot(f), dx = tx - f.x; f.f = dx > 0 ? 1 : -1; if (Math.abs(dx) <= 0.6) { f.x = tx; f.st = "sq"; } else f.x += 0.4 * f.f; if (crSeen(f)) { f.st = "chase"; f.lose = 0; $sx("growl"); lmAlertSquad(f); } }
    else if (f.st === "lure") { const dx = f.lx - f.x; f.f = dx > 0 ? 1 : -1; if (Math.abs(dx) <= 0.6) { f.st = "mill"; f.mt = 0; lmArrived(f); } else f.x += 0.8 * f.f; if (crSeen(f)) { f.st = "chase"; f.lose = 0; $sx("growl"); lmAlertSquad(f); } }
    else if (f.st === "mill") { f.mt++; if (f.mt < 240) f.f = f.src < f.x ? -1 : 1; else if ((f.mt - 240) % 90 === 0) f.f = -f.f; if (f.mt > (f.mdur || 560)) { f.st = "back"; } else if (crSeen(f)) { f.st = "chase"; f.lose = 0; $sx("growl"); lmAlertSquad(f); } }
  }
  /* while a whole squad is away, its leader point waits where they left it */
}
function lmArrived(f) { try { LM.onArrive && LM.onArrive(f); } catch (e) {} }
/* the squads take over from the old patrol code: unknown states are left alone by crFoeStep (only bites run) */
{ const _fs = crFoeStep; crFoeStep = function () { try { lmStep(); } catch (e) { console.error("linemen", e); } return _fs.apply(this, arguments); }; }
/* send every squad (in reach) toward a noise at x */
function lmLure(x, reach) {
  let n = 0;
  for (const f of crFoes()) {
    if (!f.sqd || f.st === "chase") continue;
    if (Math.abs(f.x - x) > (reach || 900)) continue;
    /* they stop short of the noise, on the side they came from, and stare at it */
    const side = f.x > x ? 1 : -1; f.src = x;
    f.st = "lure"; f.lx = c3Clamp(x + side * (10 + f.slot * 0.6 + f.sqd.id * 4) + (Math.random() - 0.5) * 4, 14, CR_YD_W - 14); f.mdur = 520 + Math.floor(Math.random() * 80); n++;
  }
  return n;
}
/* ---------------- the yard: spawn the squads instead of the two lone walkers ---------------- */
{
  const d = CR_R.crYard, _en = d.enter;
  d.enter = function () {
    const first = !crS().n.yseen; if (LM_ON()) crS().n.yseen = 1;
    const r = _en.apply(this, arguments);
    if (first && LM_ON() && !crS().n.dark) toast("<b>THE PLANT YARD.</b> Squads of Evolved linemen walk it, lamps on. The guard booth on the left still has its security console.", 4400);
    LM.sq = [];
    if (LM_ON() && !crS().n.dark && room === "crYard" && !crS().n.outro) {
      crFoeClear("yd");
      lmSquad(0, 430, 690, 3, 520 + Math.random() * 120);
      lmSquad(1, 730, 930, 3, 760 + Math.random() * 120);
    }
    return r;
  };
}
/* ---------------- the far yard and the ground, painted ---------------- */
const LM_XF = [{ x: 540, w: 46 }, { x: 640, w: 52 }, { x: 750, w: 44 }];
const LM_MAST = [300, 560, 840];
const LM_PUD = [[260, 30], [520, 22], [700, 34], [930, 26]];
function lmFarSquadsInit() {
  if (LM.far.length) return;
  for (let k = 0; k < 3; k++) LM.far.push({ x: 260 + k * 300, x0: 180 + k * 260, x1: 420 + k * 280, dir: k % 2 ? -1 : 1, n: 3 + k, pause: 0, next: 200 + k * 90, step: 0 });
}
function lmFarDraw() {
  const g = C2_FLOOR, T = CR.t, yb = g - 9;
  for (const F of LM.far) {
    if (!modal && !C3.cut) {
      if (F.pause > 0) { F.pause--; if (!F.pause && Math.random() < 0.6) F.dir = -F.dir; }
      else { F.x += 0.12 * F.dir; F.step += 0.12; if (F.x < F.x0) { F.x = F.x0; F.dir = 1; } if (F.x > F.x1) { F.x = F.x1; F.dir = -1; } if (--F.next <= 0) { F.pause = 110; F.next = 260 + Math.floor(Math.random() * 200); } }
    }
    for (let q = 0; q < F.n; q++) {
      const x = F.x - q * 9 * F.dir; if (x < camX - 20 || x > camX + 212) continue;
      const fr = F.pause > 0 ? 0 : Math.floor(F.step / 2.2) % 2, sw = F.pause > 0 ? 0 : (fr ? 0.7 : -0.7);
      /* a small figure: legs (in step), the coverall, the stripe, the hat split by crystal, the lamp */
      const S2 = 1.4, Q = (dx, dy, w, h, c) => fill(c, x + dx * S2, yb + dy * S2, w * S2, h * S2);
      Q(-1.6 + sw, -4, 1.2, 4, "#14100e"); Q(0.4 - sw, -4, 1.2, 4, "#14100e");
      Q(-2.2, -10, 4.4, 6.4, "#6a2c10"); Q(-2.2, -10, 4.4, 1, "#8a3c18"); Q(-2.2, -7.6, 4.4, 0.6, "#b8b8a8"); Q(-3, -9.4, 0.9, 4, "#4a2410"); Q(2.1, -9.4, 0.9, 4, "#4a2410");
      Q(-1.4, -12.4, 2.8, 2.6, "#4a5458"); Q(-2, -13.6, 4, 1.3, "#a88a18"); Q(-0.3, -15.2, 0.7, 1.8, "#6ae0ff");
      const lx = x + F.dir * 1.9 * S2, ly = yb - 13 * S2; fill("#fff4c0", lx - 0.5, ly - 0.5, 1.1, 1);
      ctx.globalAlpha = 0.09; ctx.fillStyle = "#fff0c0"; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + F.dir * 30, ly - 6 + (F.pause ? Math.sin(T / 20 + q) * 5 : 0)); ctx.lineTo(lx + F.dir * 30, yb + 1); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      glow(lx, ly, 3, "255,240,190", 0.6);
    }
  }
}
function lmTransformers() {
  const g = C2_FLOOR - 8, T = CR.t;
  for (const X of LM_XF) {
    const x = X.x - X.w / 2; if (x > camX + 200 || x + X.w < camX - 10) continue;
    /* the tank, its cooling fins and the bushings on top */
    fill("#1e2428", x, g - 26, X.w, 26); fill("#2e363c", x, g - 26, X.w, 1.4); fill("#151a1e", x, g - 2, X.w, 2);
    for (let k = 3; k < X.w - 3; k += 3) { fill("#283036", x + k, g - 22, 1.6, 18); fill("#3a444c", x + k, g - 22, 0.5, 18); }
    fill("#c8a020", x + 3, g - 15, 8, 6); fill("#1a1a1a", x + 4.5, g - 13.6, 5, 0.6); fill("#1a1a1a", x + 6.4, g - 12.6, 1.2, 2.4);
    for (let b = 0; b < 3; b++) { const bx = x + 8 + b * (X.w - 16) / 2; for (let r = 0; r < 4; r++) { fill("#a88a6a", bx - 1.6, g - 28 - r * 2.2, 3.2, 1.6); fill("#d8c0a0", bx - 1.6, g - 28 - r * 2.2, 3.2, 0.4); } fill("#8a9098", bx - 0.5, g - 37, 1, 2); }
    fill("#5a6066", x + 6, g - 38, X.w - 12, 0.8);
    /* an arc jumps between two bushings every few seconds */
    const k = Math.floor((T + X.x) / 9) % 37;
    if (k < 2) { const a = x + 8, b = x + X.w - 8; ctx.strokeStyle = "rgba(190,240,255,.95)"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a, g - 37);
      for (let s = 1; s < 8; s++) ctx.lineTo(a + (b - a) * s / 8, g - 38 - 3 * Math.sin(s * 1.7 + T) - ((T * 7 + s * 13) % 5));
      ctx.lineTo(b, g - 37); ctx.stroke(); glow((a + b) / 2, g - 40, 22, "160,230,255", 0.5); if (k === 0 && Math.abs(player.x - X.x) < 160 && !modal) p6Tone(120, 0.18, "sawtooth", 0.02, 80); }
  }
}
function lmMasts() {
  const g = C2_FLOOR - 6;
  for (const mx of LM_MAST) {
    if (mx < camX - 60 || mx > camX + 250) continue;
    fill("#20262a", mx - 0.8, g - 58, 1.6, 58); for (let y = g - 56; y < g; y += 5) fill("#2a3236", mx - 2, y, 4, 0.5);
    fill("#2a3034", mx - 7, g - 60, 14, 3); fill("#3a4246", mx - 7, g - 60, 14, 0.6);
    const fl = ((CR.t + mx) % 173) < 4 ? 0.3 : 1;
    for (const o of [-5, 0, 5]) { fill("#fff0b0", mx + o - 1.4, g - 57, 2.8, 1.2); glow(mx + o, g - 56, 4, "255,200,110", 0.6 * fl); }
    ctx.globalAlpha = 0.06 * fl; ctx.fillStyle = "#ffcf80"; ctx.beginPath(); ctx.moveTo(mx - 7, g - 56); ctx.lineTo(mx + 7, g - 56); ctx.lineTo(mx + 34, g + 6); ctx.lineTo(mx - 34, g + 6); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
}
function lmSteam() {
  const T = CR.t, g = C2_FLOOR - 6;
  for (const sx of [470, 820, 1010]) {
    if (sx < camX - 40 || sx > camX + 230) continue;
    fill("#2a3034", sx - 2, g - 22, 4, 22); fill("#3a4448", sx - 2, g - 22, 1, 22); fill("#1e2226", sx - 3, g - 23, 6, 2);
    for (let k = 0; k < 6; k++) { const p = ((T * 0.5 + k * 23) % 140) / 140, r = 2 + p * 9; ctx.globalAlpha = 0.12 * (1 - p); ctx.fillStyle = "#c8d0d8"; ctx.beginPath(); ctx.arc(sx + Math.sin(p * 4 + k) * 4 + p * 6, g - 24 - p * 46, r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
function lmGround() {
  const g = C2_FLOOR, T = CR.t;
  /* puddles: dark water that catches the flood lamps and ripples now and then */
  for (const [px, w] of LM_PUD) {
    if (px < camX - 40 || px > camX + 232) continue;
    fill("rgba(8,12,18,.75)", px - w / 2, g + 1.2, w, 2.4); fill("rgba(8,12,18,.75)", px - w / 2 + 3, g + 3.4, w - 6, 1.2);
    const near = LM_MAST.find((m) => Math.abs(m - px) < 60);
    if (near != null) { fill("rgba(255,210,130,.35)", near - 1 + (px - near) * 0.2, g + 1.6, 3, 0.8); fill("rgba(255,210,130,.2)", near - 3 + (px - near) * 0.2, g + 2.8, 7, 0.6); }
    const rp = ((T + px) % 160) / 160; if (rp < 0.5) { ctx.strokeStyle = "rgba(180,200,220," + (0.3 * (1 - rp * 2)) + ")"; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.ellipse(px + 4, g + 2.2, 1 + rp * 8, 0.4 + rp * 0.8, 0, 0, 7); ctx.stroke(); }
  }
  /* cable drums and hazard boards along the path (scenery only: the crates are the cover) */
  for (const [x, k] of [[220, "drum"], [600, "sign"], [790, "drum"], [960, "sign"]]) {
    if (x < camX - 30 || x > camX + 222) continue;
    if (k === "drum") { fill("#4a3018", x - 6, g - 11, 12, 11); fill("#6a4424", x - 6, g - 11, 12, 1.2); fill("#2a1a0c", x - 1, g - 7, 2, 2); for (let r = 0; r < 4; r++) fill("#18181c", x - 5, g - 9.6 + r * 2.2, 10, 1.2); fill("#e08a3a", x + 4, g - 5, 0.6, 0.6); }
    else { fill("#2a2a2e", x - 0.5, g - 16, 1, 16); fill("#f0c020", x - 6, g - 22, 12, 8); fill("#1a1a1a", x - 5.4, g - 21.4, 10.8, 6.8); fill("#f0c020", x - 4.8, g - 20.8, 9.6, 5.6);
      fill("#1a1a1a", x - 0.4, g - 20.2, 0.8, 1.8); fill("#1a1a1a", x - 1.6, g - 18.6, 1.6, 0.6); fill("#1a1a1a", x - 0.2, g - 18.6, 0.6, 2.4); text("DANGER", x - 4.8, g - 15.8, "#1a1a1a", '1.4px "Press Start 2P",monospace'); }
  }
}
function lmEmbers() {
  if (LM.embers.length < 24 && Math.random() < 0.2) LM.embers.push({ x: camX + Math.random() * 200, y: 20 + Math.random() * 60, vx: 0.08 + Math.random() * 0.12, vy: -0.02 - Math.random() * 0.05, l: 200 + Math.random() * 200, c: Math.random() < 0.4 ? "255,180,90" : "200,210,220" });
  LM.embers = LM.embers.filter((e) => { if (!modal) { e.x += e.vx + Math.sin((CR.t + e.l) / 30) * 0.05; e.y += e.vy; e.l--; } ctx.globalAlpha = Math.min(0.8, e.l / 80); fill("rgba(" + e.c + ",1)", e.x, e.y, 0.5, 0.5); ctx.globalAlpha = 1; return e.l > 0; });
}
{
  const d = CR_R.crYard, _bk = d.back, _lt = d.lights;
  d.back = function () {
    if (!LM_ON()) return _bk.apply(this, arguments);
    const dark = crS().n.dark;
    try { lmMasts(); lmTransformers(); lmSteam(); if (!dark) { lmFarSquadsInit(); lmFarDraw(); } } catch (e) { console.error("yard far", e); }
    /* the old flat silhouettes are replaced by the painted squads above */
    const _kf = crKFar; crKFar = function () { return C3.cache.lmBlank || (C3.cache.lmBlank = (() => { const c = document.createElement("canvas"); c.width = c.height = 1; return c; })()); };
    let r; try { r = _bk.apply(this, arguments); } finally { crKFar = _kf; }
    try { lmGround(); } catch (e) {}
    return r;
  };
  const _fr = d.front;
  d.front = function () { const r = _fr ? _fr.apply(this, arguments) : undefined; if (LM_ON()) { try { lmEmbers(); } catch (e) {} } return r; };
  d.lights = function () {
    const L = _lt.apply(this, arguments); if (!LM_ON()) return L;
    const T = CR.t, g = C2_FLOOR;
    for (const mx of LM_MAST) L.push({ x: mx, y: g - 58, r: 46, i: ((T + mx) % 173) < 4 ? 0.15 : 0.55, c: "255,196,110" });
    for (const X of LM_XF) if (Math.floor((T + X.x) / 9) % 37 < 2) L.push({ x: X.x, y: g - 46, r: 60, i: 0.9, c: "160,230,255" });
    for (const f of crFoes()) if (f.style === "lineman") L.push({ x: f.x + f.f * 22, y: g - 12, r: 20, i: 0.35, c: lmBeamCol(f) });
    return L;
  };
}
window.__evoLM = { LM, lure: lmLure, squads: () => LM.sq, foes: () => crFoes().filter((f) => f.sqd).map((f) => ({ x: Math.round(f.x), st: f.st, f: f.f, sq: f.sqd.id })) };
/* a shot or a punch wakes the whole squad */
{ const _h = p6TgHit; p6TgHit = function (t) { const r = _h.apply(this, arguments); try { if (t && t.sqd && t.hp > 0 && t.st !== "chase") { t.st = "chase"; t.lose = 0; lmAlertSquad(t); } } catch (e) {} return r; }; }
/* hiding (behind a crate or in the booth) hides the weapon in your hands too */
{ const _hd = p6HeldDraw; p6HeldDraw = function () { if (crIs() && CR.hide) return; return _hd.apply(this, arguments); }; }
