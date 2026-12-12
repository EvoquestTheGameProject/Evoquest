/* ======================= ATMOSPHERE, LIGHT AND MOTION: EVERY ROOM OF CHAPTERS 3 TO 8 =======================
   One layer over every room, tuned by what kind of place it is (the chapter art layers for the shipyard, the sea, the
   headland and the observatory stay; this adds what they don't):
   * THE AIR: industrial dusk (ch3) has embers rising and ash drifting down over a warm ground haze, and the sky over the
     plant glows and flickers; daytime harbour and sea (ch4, ch6) has pollen and seed fluff glinting in the sun, soft sun
     shafts from the upper left and cloud shadows sliding over the ground; the shipyard rain (ch5) gets ground mist and
     LIGHTNING (the sky flashes, the rooms light up, and the thunder rolls in a moment later: light is faster than sound);
     night on the headland (ch7) has cold fog banks drifting at knee height; interiors have dust motes turning in the air,
     drips with rings in damp places, sparks from the generator, and the odd tired strip light flicker.
   * LIGHT: a shot lights up the room around the muzzle for a moment, venom in flight glows on the walls, explosions flash.
   * DEPTH: every background gets soft shadow where wall meets floor and a darker ground toward the front, baked into the
     painted tiles once (no cost while playing); each chapter has its own colour grade.
   * YOU: dust (or splashes in the wet) kicks up from your feet as you run, a puff when you jump and a burst when you land;
     your body stretches as you take off and squashes as you land. On your last heart the screen edges pulse red with a
     heartbeat.
   Played game only (tests without __evoArcade keep the old look). Particles are capped per room. */
const ATM = { p: [], fog: [], lit: [], mf: null, flash: 0, thunder: 0, nextBolt: 0, sq: null, prev: null, dist: 0, hb: 0, tiles: new WeakSet(), kind: "" };
const ATM_ROOM = {
  crRoad: "dusk", crAlley: "dusk", crPerim: "dusk", crYard: "dusk", crSec: "in", crGen: "hot",
  hbStreet: "day", hbMarket: "day", hbRoof: "day", hbUnder: "damp", hbFerry: "in", hbMaint: "in", hbPier: "day", hbFence: "day",
  syYard: "rain", syMaze: "rain", syChase: "rain", syRim: "rain", syDock: "rain", syOffice: "in", syWinch: "damp", syMach: "damp",
  hrSlip: "day", hrIsle: "day", hrSea: "day", hrLight: "in",
  obShore: "night", obCliff: "night", obBridge: "night", obCamp: "night",
  osHall: "innight", osDome: "innight", osBed: "innight"
};
/* each kind: colour grade, ground dust colour, and what floats in the air */
const ATM_K = {
  dusk: { grade: "255,140,70", ga: 0.05, dust: "#8a7a6a", fog: "150,110,90", fa: 0.16, air: ["ember", "ash"], n: 46 },
  day: { grade: "255,226,170", ga: 0.035, dust: "#c8b490", fog: "230,240,255", fa: 0.05, air: ["pollen"], n: 30, sun: 1, shade: 1 },
  rain: { grade: "70,130,170", ga: 0.05, dust: "#9ac0e0", wet: 1, fog: "150,170,200", fa: 0.17, air: [], n: 0, bolt: 1 },
  night: { grade: "70,90,170", ga: 0.06, dust: "#7a8090", fog: "150,165,200", fa: 0.15, air: ["mote"], n: 16 },
  in: { grade: "", ga: 0, dust: "#8a8478", fog: "", fa: 0, air: ["mote"], n: 26, flick: 1 },
  innight: { grade: "70,90,170", ga: 0.04, dust: "#7a7a88", fog: "", fa: 0, air: ["mote"], n: 22 },
  hot: { grade: "255,150,90", ga: 0.035, dust: "#8a8478", fog: "", fa: 0, air: ["mote", "spark"], n: 30, flick: 1 },
  damp: { grade: "90,140,150", ga: 0.04, dust: "#9ab8c8", wet: 1, fog: "130,160,170", fa: 0.08, air: ["mote", "drip"], n: 22 }
};
const atmOn = () => !arcOff() && typeof crIs === "function" && crIs() && !!ATM_ROOM[room];
const atmK = () => ATM_K[ATM_ROOM[room]] || null;
const atmR = (a, b) => a + Math.random() * (b - a);

/* ---------------- depth baked into the painted backgrounds (once per tile) ---------------- */
{ const _t = c5Tile;
  c5Tile = function (id) {
    const cv = _t.apply(this, arguments);
    try {
      if (cv && cv.getContext && !ATM.tiles.has(cv) && !arcOff() && ATM_ROOM[id]) {
        ATM.tiles.add(cv); ATM.baked = (ATM.baked || 0) + 1; const g = cv.getContext("2d"), F = C2_FLOOR * 2, H = cv.height, W = cv.width, k = ATM_ROOM[id];
        /* contact shadow where the wall meets the floor */
        let q = g.createLinearGradient(0, F - 34, 0, F); q.addColorStop(0, "rgba(0,0,8,0)"); q.addColorStop(1, "rgba(0,0,8," + (k === "day" ? 0.2 : 0.32) + ")");
        g.fillStyle = q; g.fillRect(0, F - 34, W, 34);
        /* the floor's lip catches the light, then the ground darkens toward the viewer */
        g.fillStyle = k === "day" ? "rgba(255,248,220,.10)" : "rgba(200,215,255,.07)"; g.fillRect(0, F, W, 1);
        q = g.createLinearGradient(0, F + 1, 0, H); q.addColorStop(0, "rgba(0,0,8,0)"); q.addColorStop(1, "rgba(0,0,8," + (k === "day" ? 0.22 : 0.34) + ")");
        g.fillStyle = q; g.fillRect(0, F + 1, W, H - F - 1);
      }
    } catch (e) {}
    return cv;
  };
}

/* ---------------- motion: what you do kicks things up ---------------- */
function atmPuff(x, y, n, c, sp, up) {
  for (let i = 0; i < n; i++) ATM.p.push({ k: "dust", x: x + atmR(-2, 2), y: y - atmR(0, 1.5), vx: atmR(-sp, sp), vy: -atmR(0.05, up || 0.35), g: -0.004, life: 0, max: atmR(18, 30), s: atmR(1.2, 2.4), c });
}
function atmSplash(x, y, n) {
  for (let i = 0; i < n; i++) ATM.p.push({ k: "drop", x: x + atmR(-1.5, 1.5), y: y - 0.5, vx: atmR(-0.8, 0.8), vy: -atmR(0.6, 1.5), g: 0.09, life: 0, max: atmR(14, 22), s: 0.8, c: "#cfe8ff" });
  ATM.p.push({ k: "ring", x, y: y - 0.3, life: 0, max: 18, s: 1, c: "rgba(200,230,255," });
}
{ const _s = c7Step;
  c7Step = function () {
    const on = atmOn(), was = on ? { on: player.on, vy: player.vy, y: player.y } : null;
    const r = _s.apply(this, arguments);
    if (!on || dead || modal || (C3 && C3.cut)) return r;
    try {
      const K = atmK(), g = player.y;
      /* footsteps */
      if (player.on && Math.abs(player.vx) > 0.4) { ATM.dist += Math.abs(player.vx); if (ATM.dist > 7.5) { ATM.dist = 0; if (K.wet) atmSplash(player.x - player.face * 2, g, 3); else atmPuff(player.x - player.face * 3, g, 2, K.dust, 0.25, 0.25); } }
      /* take-off and landing */
      if (was.on && !player.on && player.vy < -0.8) { ATM.sq = { t: 0, n: 9, sx: 0.88, sy: 1.14 }; if (K.wet) atmSplash(player.x, was.y, 4); else atmPuff(player.x, was.y, 4, K.dust, 0.45, 0.2); }
      if (!was.on && player.on && was.vy > 1.6) {
        const hard = was.vy > 3; ATM.sq = { t: 0, n: hard ? 12 : 9, sx: hard ? 1.22 : 1.14, sy: hard ? 0.8 : 0.87 };
        if (K.wet) atmSplash(player.x, g, hard ? 9 : 6); else { atmPuff(player.x - 3, g, hard ? 6 : 4, K.dust, 0.9, 0.3); atmPuff(player.x + 3, g, hard ? 6 : 4, K.dust, 0.9, 0.3); }
        if (hard) shake = Math.max(shake, 2.5);
      }
      if (ATM.sq && ++ATM.sq.t >= ATM.sq.n) ATM.sq = null;
      /* the heartbeat on your last heart */
      if (hp > 0 && hp <= 1) { if (++ATM.hb >= 62) { ATM.hb = 0; $sx("heart"); } } else ATM.hb = 40;
      /* lightning in the rain */
      if (K.bolt) {
        if (!ATM.nextBolt) ATM.nextBolt = CR.t + atmR(500, 1100);
        if (CR.t >= ATM.nextBolt) { ATM.nextBolt = CR.t + atmR(900, 2000); ATM.flash = 22; ATM.thunder = CR.t + Math.round(atmR(35, 90)); }
        if (ATM.thunder && CR.t >= ATM.thunder) { ATM.thunder = 0; $sx("rumble"); shake = Math.max(shake, 1.5); }
      }
      if (ATM.flash > 0) ATM.flash--;
      if (ATM.mf && --ATM.mf.t <= 0) ATM.mf = null;
      atmAir(K);
    } catch (e) {}
    return r;
  };
}
/* the body stretches on take-off and squashes on landing (the player's sprite only) */
{ const _M = Ma;
  Ma = function (t, a, e) {
    const S = ATM.sq;
    if (S && e === playerLook && player && atmOn()) {
      const k = 1 - S.t / S.n, e2 = k * k, sx = 1 + (S.sx - 1) * e2, sy = 1 + (S.sy - 1) * e2;
      ctx.save(); ctx.translate(t, a); ctx.scale(sx, sy); ctx.translate(-t, -a);
      try { return _M.apply(this, arguments); } finally { ctx.restore(); }
    }
    return _M.apply(this, arguments);
  };
}
/* a shot lights the room */
{ const _f = p6WFire;
  p6WFire = function () {
    const c0 = P6W.cd, r = _f.apply(this, arguments);
    try { if (atmOn() && P6W.cd > c0 && P6W.cd > 0) { const f = player.face, mz = (typeof p6HeldOn === "function" && p6HeldOn()) ? p6HeldMuzzle() : [player.x + 13 * f * Po, player.y - 20.3]; ATM.mf = { x: mz[0] + 2 * f, y: mz[1], t: 7 }; } } catch (e) {}
    return r;
  };
}
{ const _d = crTintDraw;
  crTintDraw = function (lights, dark, col) {
    if (!atmOn()) return _d.apply(this, arguments);
    const L = (lights || []).slice();
    try {
      if (ATM.mf) L.push({ x: ATM.mf.x, y: ATM.mf.y, r: 34, i: 0.9 * ATM.mf.t / 7, c: "255,210,140" });
      for (const s of P6W.shots || []) L.push({ x: s.x, y: s.y, r: 14, i: 0.55, c: s.k === "s" ? "140,255,120" : "255,150,110" });
      for (const b of P6W.beams || []) L.push({ x: (b.x0 + b.x1) / 2, y: b.y0, r: Math.max(20, Math.abs(b.x1 - b.x0) / 2), i: 0.6 * (1 - b.t / 18), c: "190,240,255" });
      for (const c of P6W.clouds || []) L.push({ x: c.x, y: c.y - 4, r: c.r * 1.2, i: 0.35, c: "140,255,120" });
      if (ATM.flash > 0) { const k = ATM.flash > 16 ? 1 : ATM.flash > 12 ? 0.3 : ATM.flash > 8 ? 0.8 : ATM.flash / 16; L.push({ x: camX + 96, y: 30, r: 200, i: 0.85 * k, c: "220,230,255" }); }
    } catch (e) {}
    return _d.call(this, L, dark, col);
  };
}

/* ---------------- the air ---------------- */
function atmAir(K) {
  const P = ATM.p, have = P.filter((q) => q.air).length, x0 = camX - 20, x1 = camX + 212;
  if (ATM.kind !== room) { ATM.kind = room; ATM.p = []; ATM.fog = []; ATM.nextBolt = 0; ATM.flash = 0;
    if (K.fa) for (let i = 0; i < 7; i++) ATM.fog.push({ x: atmR(-40, 232), y: C2_FLOOR - atmR(2, 16), w: atmR(50, 110), h: atmR(8, 16), v: atmR(0.04, 0.16) * (Math.random() < 0.5 ? -1 : 1), a: atmR(0.5, 1) }); return; }
  if (have < K.n && K.air.length && Math.random() < 0.5) {
    const k = K.air[(Math.random() * K.air.length) | 0];
    if (k === "ember") P.push({ air: 1, k, x: atmR(x0, x1), y: C2_FLOOR + 2, vx: atmR(-0.1, 0.25), vy: -atmR(0.15, 0.45), life: 0, max: atmR(140, 260), s: atmR(0.6, 1.1), ph: atmR(0, 6) });
    else if (k === "ash") P.push({ air: 1, k, x: atmR(x0, x1), y: -4, vx: atmR(0.05, 0.3), vy: atmR(0.12, 0.3), life: 0, max: 520, s: atmR(0.6, 1.2), ph: atmR(0, 6) });
    else if (k === "pollen") P.push({ air: 1, k, x: atmR(x0, x1), y: atmR(10, C2_FLOOR - 4), vx: atmR(0.08, 0.3), vy: atmR(-0.06, 0.04), life: 0, max: atmR(260, 420), s: atmR(0.6, 1), ph: atmR(0, 6) });
    else if (k === "mote") P.push({ air: 1, k, x: atmR(x0, x1), y: atmR(8, C2_FLOOR - 6), vx: atmR(-0.06, 0.06), vy: atmR(-0.04, 0.03), life: 0, max: atmR(300, 520), s: atmR(0.5, 0.9), ph: atmR(0, 6) });
    else if (k === "spark") { if (Math.random() < 0.12) { const sx = atmR(x0 + 20, x1 - 20); for (let i = 0; i < 6; i++) P.push({ air: 1, k, x: sx, y: atmR(30, 70), vx: atmR(-0.9, 0.9), vy: -atmR(0, 1.2), g: 0.08, life: 0, max: atmR(18, 34), s: 0.7 }); } }
    else if (k === "drip") { if (Math.random() < 0.18) P.push({ air: 1, k, x: atmR(x0 + 10, x1 - 10), y: 2, vx: 0, vy: 0.2, g: 0.07, life: 0, max: 200, s: 0.7 }); }
  }
  for (const q of P) {
    q.life++;
    if (q.k === "ember") { q.vx += Math.sin((q.life + q.ph * 40) / 30) * 0.004; }
    else if (q.k === "ash" || q.k === "pollen") { q.vx += Math.sin((q.life + q.ph * 50) / 40) * 0.003; q.vy += Math.cos((q.life + q.ph * 30) / 50) * 0.002; }
    else if (q.k === "mote") { q.vx += Math.sin((q.life + q.ph * 60) / 70) * 0.0015; q.vy += Math.cos((q.life + q.ph * 60) / 90) * 0.0012; }
    if (q.g) q.vy += q.g;
    q.x += q.vx || 0; q.y += q.vy || 0;
    if (q.k === "drip" && q.y >= C2_FLOOR - 0.5) { q.life = q.max; atmSplash(q.x, C2_FLOOR, 2); }
    if ((q.k === "ash") && q.y > C2_FLOOR) q.life = q.max;
    if (q.k === "dust" || q.k === "drop") { q.vx *= 0.94; if (q.k === "drop" && q.y > C2_FLOOR) q.life = q.max; }
  }
  ATM.p = P.filter((q) => q.life < q.max && q.x > camX - 60 && q.x < camX + 252);
  if (ATM.p.length > 220) ATM.p.splice(0, ATM.p.length - 220);
  for (const f of ATM.fog) { f.x += f.v; if (f.x - f.w > camX + 232) f.x = camX - 40; if (f.x + f.w < camX - 40) f.x = camX + 232; }
}
function atmDraw() {
  const K = atmK(); if (!K) return;
  /* fog banks at knee height */
  if (K.fa) for (const f of ATM.fog) {
    const a = K.fa * f.a, q = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.w / 2);
    q.addColorStop(0, "rgba(" + K.fog + "," + a + ")"); q.addColorStop(1, "rgba(" + K.fog + ",0)");
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, f.h / f.w); ctx.translate(-f.x, -f.y); ctx.fillStyle = q; ctx.fillRect(f.x - f.w / 2, f.y - f.w / 2, f.w, f.w); ctx.restore();
  }
  for (const q of ATM.p) {
    const k = q.life / q.max, a = Math.min(1, q.life / 12, (1 - k) * 3);
    if (q.k === "dust") { ctx.globalAlpha = 0.5 * (1 - k); fill(q.c, q.x - q.s / 2 * (1 + k), q.y - q.s / 2 * (1 + k), q.s * (1 + k), q.s * (1 + k)); }
    else if (q.k === "drop") { ctx.globalAlpha = 0.8 * (1 - k); fill(q.c, q.x, q.y, 0.6, 0.9); }
    else if (q.k === "ring") { ctx.globalAlpha = 1; ctx.strokeStyle = q.c + (0.5 * (1 - k)) + ")"; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.ellipse(q.x, q.y, 1 + k * 5, 0.4 + k * 1.2, 0, 0, 7); ctx.stroke(); }
    else if (q.k === "ember") { const fl = 0.6 + 0.4 * Math.sin(q.life / 4 + q.ph); ctx.globalAlpha = a * fl; fill("#ffb050", q.x, q.y, q.s, q.s); ctx.globalAlpha = a * fl * 0.6; glow(q.x + 0.4, q.y + 0.4, 2.2, "255,140,60", 0.5); }
    else if (q.k === "ash") { ctx.globalAlpha = a * 0.55; fill("#b8b0a8", q.x, q.y, q.s, q.s * 0.7); }
    else if (q.k === "pollen") { const tw = 0.5 + 0.5 * Math.sin(q.life / 9 + q.ph); ctx.globalAlpha = a * (0.35 + 0.5 * tw); fill("#fff4d0", q.x, q.y, q.s, q.s); }
    else if (q.k === "mote") { const tw = 0.5 + 0.5 * Math.sin(q.life / 14 + q.ph); ctx.globalAlpha = a * (0.18 + 0.32 * tw); fill("#f0e8d8", q.x, q.y, q.s, q.s); }
    else if (q.k === "spark") { ctx.globalAlpha = 1 - k; fill(k < 0.4 ? "#fff6c0" : "#ffb040", q.x, q.y, q.s, q.s); }
    else if (q.k === "drip") { ctx.globalAlpha = 0.7; fill("#bfe0f0", q.x, q.y, 0.5, 1.4); }
  }
  ctx.globalAlpha = 1;
  /* the muzzle flash itself */
  if (ATM.mf) glow(ATM.mf.x, ATM.mf.y, 10 * ATM.mf.t / 7, "255,220,150", 0.5 * ATM.mf.t / 7);
}
{ const _f = c7Front; c7Front = function () { const r = _f.apply(this, arguments); if (atmOn()) { try { atmDraw(); } catch (e) {} } return r; }; }

/* ---------------- screen-space: sun, cloud shadow, grade, lightning, the last heart ---------------- */
function atmScreen() {
  const K = atmK(); if (!K) return;
  const T = CR.t;
  ctx.save(); ctx.setTransform(ctx.canvas.width / 192, 0, 0, ctx.canvas.height / 108, 0, 0);
  if (K.sun) { /* shafts from the upper left (the light in every painted room comes from there) */
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const x = ((i * 61 - camX * 0.15) % 260 + 260) % 260 - 40, w = 10 + (i % 2) * 8, a = 0.035 + 0.025 * Math.sin(T / 140 + i * 1.7);
      const q = ctx.createLinearGradient(0, 0, 0, 108); q.addColorStop(0, "rgba(255,240,200," + a + ")"); q.addColorStop(1, "rgba(255,240,200,0)");
      ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w + 46, 108); ctx.lineTo(x + 46, 108); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  if (K.shade) { /* cloud shadows crossing the ground */
    for (let i = 0; i < 3; i++) {
      const x = ((T * 0.12 + i * 97 - camX * 0.9) % 300 + 300) % 300 - 60, q = ctx.createRadialGradient(x, C2_FLOOR + 6, 0, x, C2_FLOOR + 6, 44);
      q.addColorStop(0, "rgba(20,30,60,.13)"); q.addColorStop(1, "rgba(20,30,60,0)"); ctx.fillStyle = q; ctx.fillRect(x - 44, C2_FLOOR - 20, 88, 40);
    }
  }
  if (ATM_ROOM[room] === "dusk") { /* the sky over the plant: a fire somewhere, breathing */
    const a = 0.08 + 0.05 * Math.sin(T / 37) + 0.03 * Math.sin(T / 11);
    const q = ctx.createLinearGradient(0, 0, 0, 50); q.addColorStop(0, "rgba(255,110,40," + a + ")"); q.addColorStop(1, "rgba(255,110,40,0)"); ctx.fillStyle = q; ctx.fillRect(0, 0, 192, 50);
  }
  if (K.flick && (T % 900) > 880 && ((T >> 1) & 1)) { ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(0, 0, 192, 108); }
  if (K.grade && K.ga) { ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(" + K.grade + "," + K.ga * 2.2 + ")"; ctx.fillRect(0, 0, 192, 108); ctx.globalCompositeOperation = "source-over"; }
  if (ATM.flash > 0) { const k = ATM.flash > 16 ? 1 : ATM.flash > 12 ? 0.25 : ATM.flash > 8 ? 0.7 : ATM.flash / 18; ctx.fillStyle = "rgba(225,235,255," + 0.32 * k + ")"; ctx.fillRect(0, 0, 192, 108); }
  if (hp > 0 && hp <= 1 && !dead) { /* the last heart */
    const b = ATM.hb, p = b < 8 ? b / 8 : b < 16 ? 1 - (b - 8) / 8 : b < 22 ? (b - 16) / 6 * 0.6 : b < 30 ? 0.6 - (b - 22) / 8 * 0.6 : 0;
    const q = ctx.createRadialGradient(96, 54, 40, 96, 54, 112); q.addColorStop(0, "rgba(200,0,20,0)"); q.addColorStop(1, "rgba(200,0,20," + (0.22 + 0.3 * p) + ")"); ctx.fillStyle = q; ctx.fillRect(0, 0, 192, 108);
  }
  ctx.restore();
}
{ const _t = c7Tint; c7Tint = function () { const r = _t.apply(this, arguments); if (atmOn()) { try { atmScreen(); } catch (e) {} } return r; }; }
window.__evoATM = { ATM, ATM_ROOM, ATM_K };
