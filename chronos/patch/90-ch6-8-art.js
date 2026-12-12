/* ======================= CHAPTERS 6 TO 8 ART: NEW BACKGROUNDS =======================
   The rooms after the shipyard were re-used daytime tiles turned almost black (the observatory road) or plain lab walls
   (the observatory). Now, in the played game:
   * CHAPTER 6 (day): clouds drifting in two layers, gulls, a sail on the horizon, glitter on the sea, and inside the
     lighthouse, sun shafts with dust and the big lens throwing a little rainbow (a lens bends colours by different amounts).
   * CHAPTER 7 (night): a real night sky on every room: stars that twinkle, the Milky Way, the moon with its halo, and on
     the headland the BIG DIPPER, whose two end stars point at the NORTH STAR. Under it: the sea with moonlight on it and
     the island lighthouse still turning; the cliff road's rock face in layers (sedimentary rock: the oldest layer at the
     bottom, read the "rock layers" sign); the gorge with its far walls, a waterfall, mist and the river glinting below;
     the watchers' camp in a pine forest with fireflies and smoke from the fires.
   * CHAPTER 8 (the observatory): tall arched windows full of stars with moonlight falling through them, a moon-phase
     chart you can read, the telescope dome's ribs and red night lamps (red light keeps your eyes used to the dark), the
     slit showing Saturn once it's open, and a window over the astronomer's bunk with the odd shooting star.
   Scenery only (plus three signs to read): nothing here changes what you can walk on, hide behind or touch. */
const BG = { fx: [], shoot: null, gull: null, fly: [] };
const BG_ON = () => !arcOff() && typeof crIs === "function" && crIs() && !!BG_CFG[room];
function bgH(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function bgN(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return bgH(i) * (1 - u) + bgH(i + 1) * u; }
function bgF(x) { return bgN(x) * 0.6 + bgN(x * 2.3 + 7) * 0.28 + bgN(x * 5.1 + 3) * 0.12; }
/* a full-width band in screen space (the back hook draws in world space) */
function bgGrad(y0, y1, stops) { const gr = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach((c, k) => gr.addColorStop(k / (stops.length - 1), c)); ctx.fillStyle = gr; ctx.fillRect(camX - 1, y0, 194, y1 - y0); }
/* a silhouette ridge: p = how much it scrolls with the camera (0 = fixed, 1 = with the ground) */
function bgRidge(p, y0, amp, sc, col, seed, yb, step) { step = step || 2; ctx.fillStyle = col;
  for (let sx = 0; sx < 194; sx += step) { const wx = sx + camX * p, h = y0 - amp * bgF(wx / sc + seed); ctx.fillRect(camX + sx - 1, h, step + 0.5, yb - h); } }
function bgPines(p, yb, hgt, gapW, col, seed) { ctx.fillStyle = col;
  const off = camX * p, k0 = Math.floor((off - 20) / gapW), k1 = Math.ceil((off + 214) / gapW);
  for (let k = k0; k <= k1; k++) { const r = bgH(k * 3.1 + seed), x = camX + k * gapW - off + r * gapW * 0.6, h = hgt * (0.7 + r * 0.5), w = h * 0.34;
    ctx.beginPath(); ctx.moveTo(x, yb - h); for (let t = 1; t <= 4; t++) { const yy = yb - h + (h * t) / 4.3, ww = (w * t) / 4; ctx.lineTo(x + ww, yy); ctx.lineTo(x + ww * 0.45, yy); } ctx.lineTo(x + 1, yb); ctx.lineTo(x - 1, yb);
    for (let t = 4; t >= 1; t--) { const yy = yb - h + (h * t) / 4.3, ww = (w * t) / 4; ctx.lineTo(x - ww * 0.45, yy); ctx.lineTo(x - ww, yy); } ctx.closePath(); ctx.fill(); } }
function bgStars(n, seed, yMax, p, bright) { const T = CR.t;
  for (let q = 0; q < n; q++) { const sx = ((bgH(q + seed) * 260 - camX * p) % 260 + 260) % 260 - 34, y = 1 + bgH(q * 7.7 + seed) * yMax; if (sx < -2 || sx > 194) continue;
    const big = bgH(q * 3.3 + seed) > 0.9, tw = 0.45 + 0.4 * Math.sin((T + q * 37) / (18 + (q % 7) * 4));
    ctx.fillStyle = "rgba(" + (big && q % 3 === 0 ? "255,220,190" : "225,235,255") + "," + (tw * (bright || 1)).toFixed(2) + ")"; ctx.fillRect(camX + sx, y, big ? 1 : 0.6, big ? 1 : 0.6); } }
function bgMilky(seed, p) { for (let q = 0; q < 140; q++) { const u = bgH(q * 1.7 + seed), sx = ((u * 300 - camX * p) % 300 + 300) % 300 - 60, y = 6 + u * 34 + (bgH(q * 5.3) - 0.5) * 12; if (sx < -2 || sx > 194) continue;
    ctx.fillStyle = "rgba(200,210,255," + (0.1 + bgH(q * 2.9) * 0.22).toFixed(2) + ")"; ctx.fillRect(camX + sx, y, bgH(q) > 0.7 ? 1.4 : 0.7, 0.7); }
  const gr = ctx.createLinearGradient(camX, 40, camX + 192, 4); gr.addColorStop(0, "rgba(150,160,220,0)"); gr.addColorStop(0.5, "rgba(150,160,220,.07)"); gr.addColorStop(1, "rgba(150,160,220,0)"); ctx.fillStyle = gr; ctx.fillRect(camX, 0, 192, 50); }
function bgMoon(sx, sy, r, phase) { const x = camX + sx;
  const gl = ctx.createRadialGradient(x, sy, r, x, sy, r * 5); gl.addColorStop(0, "rgba(220,230,255,.22)"); gl.addColorStop(1, "rgba(220,230,255,0)"); ctx.fillStyle = gl; ctx.fillRect(x - r * 5, sy - r * 5, r * 10, r * 10);
  ctx.fillStyle = "#e8ecf4"; ctx.beginPath(); ctx.arc(x, sy, r, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(150,160,180,.5)"; for (const [a, b, c] of [[-0.3, -0.2, 0.28], [0.25, 0.3, 0.2], [0.1, -0.45, 0.14], [-0.4, 0.35, 0.12]]) { ctx.beginPath(); ctx.arc(x + a * r, sy + b * r, c * r, 0, 7); ctx.fill(); }
  if (phase) { ctx.fillStyle = "rgba(10,14,34,.92)"; ctx.beginPath(); ctx.arc(x + r * phase, sy - r * 0.1, r * 0.98, 0, 7); ctx.fill(); } }
function bgClouds(p, y0, n, col, seed, sp) { const T = CR.t;
  for (let k = 0; k < n; k++) { const w = 26 + bgH(k + seed) * 30, sx = ((bgH(k * 9.1 + seed) * 320 + T * sp - camX * p) % 320 + 320) % 320 - 64, y = y0 + bgH(k * 4.4 + seed) * 16;
    ctx.fillStyle = col; for (let b = 0; b < 5; b++) { const bx = camX + sx + (b / 4) * w, r = 3 + Math.sin(b / 4 * Math.PI) * 5 + bgH(k * 7 + b) * 2; ctx.beginPath(); ctx.arc(bx, y + 6 - r * 0.5, r, 0, 7); ctx.fill(); }
    ctx.fillRect(camX + sx - 2, y + 5, w + 4, 3); } }
function bgGulls(yTop) { if (!BG.gull && Math.random() < 0.005) BG.gull = { x: camX - 10, y: yTop + Math.random() * 14, n: 2 + (Math.random() * 3 | 0), t: 0 };
  const G = BG.gull; if (!G) return; if (!modal) { G.x += 0.4; G.t++; }
  for (let i = 0; i < G.n; i++) { const gx = G.x - i * 7, gy = G.y + (i % 2) * 3 + Math.sin((G.t + i * 9) / 7) * 0.6, up = ((G.t + i * 5) >> 3) % 2; ctx.fillStyle = "#f4f6fa"; ctx.fillRect(gx - 0.5, gy, 1, 0.7); ctx.fillRect(gx - 2.4, gy - (up ? 0.9 : 0), 1.9, 0.5); ctx.fillRect(gx + 0.5, gy - (up ? 0.9 : 0), 1.9, 0.5); }
  if (G.x - camX > 220) BG.gull = null; }
/* the Big Dipper: two end stars of the bowl point at the North Star, about five times their gap away */
const BG_DIP = [[0, 10], [8, 6], [15, 6], [22, 8], [23, 15], [32, 16], [32, 8]];
function bgDipper(tx, ty, show) {
  const a = 0.9, cs = Math.cos(a), sn = Math.sin(a), R = BG_DIP.map(([x, y]) => [x * cs - y * sn, x * sn + y * cs]);
  const mer = R[5], dub = R[6], pol = [dub[0] + (dub[0] - mer[0]) * 4.2, dub[1] + (dub[1] - mer[1]) * 4.2], ox = tx - pol[0], oy = ty - pol[1], T = CR.t;
  const P = R.map(([x, y]) => [camX + x + ox, y + oy]), PL = [camX + tx, ty];
  if (show) { ctx.strokeStyle = "rgba(160,190,255,.28)"; ctx.lineWidth = 0.4; ctx.beginPath(); P.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(P[3][0], P[3][1]); ctx.stroke();
    ctx.setLineDash([1.2, 1.4]); ctx.strokeStyle = "rgba(255,230,140,.35)"; ctx.beginPath(); ctx.moveTo(P[5][0], P[5][1]); ctx.lineTo(PL[0], PL[1]); ctx.stroke(); ctx.setLineDash([]); }
  for (const [x, y] of P) { ctx.fillStyle = "rgba(235,240,255,.9)"; ctx.fillRect(x - 0.5, y - 0.5, 1, 1); }
  const tw = 0.7 + 0.3 * Math.sin(T / 20); ctx.fillStyle = "rgba(255,250,220," + tw.toFixed(2) + ")"; ctx.fillRect(PL[0] - 0.7, PL[1] - 0.7, 1.4, 1.4); ctx.fillRect(PL[0] - 2, PL[1] - 0.15, 4, 0.3); ctx.fillRect(PL[0] - 0.15, PL[1] - 2, 0.3, 4);
  if (show) text("NORTH STAR", PL[0] - 10, PL[1] + 3, "rgba(255,230,140,.75)", '2.2px "Press Start 2P",monospace'); }
function bgStrata(p, yTop, yb, seed, cols) { /* layered rock: bands of different sediment, laid down one on top of the other */
  for (let sx = 0; sx < 194; sx += 2) { const wx = sx + camX * p, top = yTop + 14 * bgF(wx / 40 + seed); let y = top, k = 0;
    while (y < yb) { const th = 4 + 5 * bgN(k * 3.7 + seed + wx / 160); ctx.fillStyle = cols[k % cols.length]; ctx.fillRect(camX + sx - 1, y, 2.6, Math.min(th, yb - y)); y += th; k++; }
    if (bgH(Math.floor(wx / 2) + seed) > 0.93) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(camX + sx, top + 6, 0.8, (yb - top) * 0.6); } } }
function bgMotes(x0, x1, y0, y1, n, col) { const T = CR.t; for (let q = 0; q < n; q++) { const u = bgH(q * 3.1), x = x0 + u * (x1 - x0) + Math.sin((T + q * 50) / 70) * 4, y = y0 + ((bgH(q * 7.3) * (y1 - y0) + T * 0.05 * (0.5 + u)) % (y1 - y0)); ctx.fillStyle = col.replace("A", (0.25 + 0.35 * Math.abs(Math.sin((T + q * 20) / 40))).toFixed(2)); ctx.fillRect(x, y, 0.6, 0.6); } }
function bgShaft(x, y, w, len, dx, rgb, a) { const gr = ctx.createLinearGradient(x, y, x + dx, y + len); gr.addColorStop(0, "rgba(" + rgb + "," + a + ")"); gr.addColorStop(1, "rgba(" + rgb + ",0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w + dx, y + len); ctx.lineTo(x + dx, y + len); ctx.closePath(); ctx.fill(); }
function bgArchWin(x, y, w, h, op) { /* a tall arched window with the night outside */
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#0a0e2a"); gr.addColorStop(1, "#22305a"); ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
  for (let q = 0; q < 14; q++) { const tw = 0.4 + 0.5 * Math.abs(Math.sin((CR.t + q * 31) / 25)); ctx.fillStyle = "rgba(230,240,255," + tw.toFixed(2) + ")"; ctx.fillRect(x + bgH(q + x) * w, y + bgH(q * 5 + x) * h * 0.8, 0.7, 0.7); }
  if (op) op(); ctx.restore();
  ctx.strokeStyle = "#5a5446"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 0.6; ctx.strokeStyle = "#3a362c"; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); for (let k = 1; k < 4; k++) { ctx.moveTo(x, y + w / 2 + ((h - w / 2) * k) / 4); ctx.lineTo(x + w, y + w / 2 + ((h - w / 2) * k) / 4); } ctx.stroke();
  fill("#4a4438", x - 2, y + h, w + 4, 2); }

/* ---------------- per-room scenery ---------------- */
const BG_CFG = {
  hrSlip: { pre: () => { bgClouds(0.92, 4, 5, "rgba(255,255,255,.55)", 3, 0.02); bgClouds(0.8, 14, 4, "rgba(255,255,255,.35)", 9, 0.035); bgGulls(8);
      const T = CR.t, sx = ((T * 0.03 - camX * 0.9) % 260 + 260) % 260 - 30; fill("#f4f0e4", camX + sx, 52, 0.6, 7); ctx.fillStyle = "#fffaf0"; ctx.beginPath(); ctx.moveTo(camX + sx + 0.6, 52); ctx.lineTo(camX + sx + 5, 58); ctx.lineTo(camX + sx + 0.6, 58); ctx.fill(); fill("#3a3028", camX + sx - 2, 59, 8, 1); } },
  hrIsle: { pre: () => { bgClouds(0.92, 3, 5, "rgba(255,255,255,.6)", 5, 0.02); bgClouds(0.8, 12, 4, "rgba(255,250,240,.35)", 11, 0.03); bgGulls(6);
      const T = CR.t; for (let q = 0; q < 26; q++) { const sx = ((bgH(q) * 220 - camX * 0.7) % 220 + 220) % 220 - 14; if ((T + q * 17) % 60 < 20) fill("rgba(255,255,255,.7)", camX + sx, 62 + bgH(q * 3) * 6, 1.2, 0.4); } } },
  hrLight: { pre: () => { const T = CR.t; for (const x of [70, 180]) bgShaft(x, 0, 14, 92, 46, "255,236,190", 0.13); bgMotes(60, 260, 4, 90, 40, "rgba(255,240,200,A)");
      const lx = HR_LT_LENS, cols = ["255,60,60", "255,160,40", "255,240,60", "80,220,80", "60,140,255", "150,80,255"]; for (let k = 0; k < 6; k++) { ctx.fillStyle = "rgba(" + cols[k] + "," + (0.16 + 0.06 * Math.sin(T / 30 + k)) + ")"; ctx.fillRect(lx + 22 + k * 2.2, C2_FLOOR - 1, 2.2, 1.2); } } },
  obShore: { sky: 1, pre: () => {
      bgGrad(0, 70, ["#0e1636", "#1e2c5e", "#3c4c84"]); bgMilky(4, 0.04); bgStars(90, 2, 58, 0.04); bgMoon(34 - camX * 0.03, 16, 5.5, 0);
      bgDipper(130 - camX * 0.04, 7, crHas("7.stars"));
      /* the sea, the moon's path on it, and the island lighthouse still turning */
      bgGrad(60, 82, ["#24325e", "#121c3c"]); const T = CR.t, mx = camX + 34 - camX * 0.03;
      for (let q = 0; q < 30; q++) { const y = 61 + q * 0.7, w = 2 + q * 0.35 + Math.sin((T + q * 23) / 14) * 1.5; ctx.fillStyle = "rgba(220,230,255," + (0.35 - q * 0.01).toFixed(2) + ")"; ctx.fillRect(mx - w / 2 + Math.sin((T + q * 11) / 9) * 2, y, w, 0.4); }
      for (let q = 0; q < 20; q++) { const sx = ((bgH(q * 1.3) * 220 - camX * 0.6) % 220 + 220) % 220 - 14; if ((T + q * 13) % 80 < 30) fill("rgba(180,200,255,.25)", camX + sx, 63 + bgH(q * 9) * 16, 3, 0.4); }
      const lx = 150 + camX * 0.85; ctx.fillStyle = "#0e1222"; ctx.beginPath(); ctx.ellipse(lx, 61, 18, 4.5, 0, Math.PI, 0); ctx.fill(); fill("rgba(200,215,255,.18)", lx - 16, 60.6, 32, 0.4); fill("#0e1222", lx - 2, 46, 4, 12); fill("#0e1222", lx - 3, 44, 6, 2); const a = T / 40, ex = lx + Math.cos(a) * 60;
      if (Math.sin(a) < 0.2) { ctx.fillStyle = "rgba(255,240,180,.16)"; ctx.beginPath(); ctx.moveTo(lx, 45); ctx.lineTo(ex, 41); ctx.lineTo(ex, 49); ctx.closePath(); ctx.fill(); }
      fill("rgba(255,240,180," + (0.6 + 0.4 * Math.max(0, Math.cos(a))).toFixed(2) + ")", lx - 1, 44.5, 2, 1.5);
      bgRidge(0.5, 80, 10, 50, "#0c1020", 21, 96); },
    lights: (L) => { L.push({ x: camX + 34 - camX * 0.03, y: 16, r: 50, i: 0.35, c: "220,230,255" }, { x: camX + 96, y: 30, r: 110, i: 0.16, c: "190,205,255" }); } },
  obCliff: { sky: 1, pre: () => {
      bgGrad(0, 70, ["#101634", "#22285a", "#403e6c"]); bgMilky(8, 0.05); bgStars(70, 6, 44, 0.05); bgMoon(150 - camX * 0.02, 12, 4.5, 0.55);
      bgClouds(0.9, 10, 4, "rgba(60,64,96,.55)", 13, 0.04);
      bgRidge(0.85, 56, 18, 70, "#222848", 31, 96); bgRidge(0.65, 64, 16, 46, "#181c38", 41, 96);
      bgStrata(0.3, 26, 92, 51, ["#3e3a4c", "#4c4658", "#423c4a", "#564c5e", "#383442"]);
      const T = CR.t; for (const f of BG.fx) { if (!modal) { f.y += f.v; f.v += 0.02; } fill("#4a4650", f.x, f.y, 1, 1); } BG.fx = BG.fx.filter((f) => f.y < C2_FLOOR);
      if (!modal && Math.random() < 0.03) BG.fx.push({ x: camX + Math.random() * 192, y: 30 + Math.random() * 10, v: 0 }); },
    lights: (L) => { L.push({ x: camX + 150 - camX * 0.02, y: 12, r: 46, i: 0.3, c: "220,230,255" }, { x: camX + 96, y: 30, r: 110, i: 0.14, c: "190,205,255" }); } },
  obBridge: { sky: 1, pre: () => {
      bgGrad(0, 80, ["#0e1432", "#202a56", "#3c4472"]); bgMilky(12, 0.05); bgStars(80, 10, 50, 0.05); bgMoon(60 - camX * 0.03, 14, 5, 0.3);
      bgRidge(0.9, 54, 10, 60, "#1e2446", 61, 96);
      /* the far walls of the gorge, with the gap between them, and a waterfall pouring into it */
      const T = CR.t, gx0 = OB_BR_X0, gx1 = OB_BR_X1;
      for (let sx = 0; sx < 194; sx += 2) { const wx = camX + sx, inGap = wx > gx0 + 30 && wx < gx1 - 30, top = inGap ? 76 + 6 * bgF(wx / 30) : 34 + 16 * bgF(wx / 50 + 3);
        ctx.fillStyle = inGap ? "#141830" : "#34303e"; ctx.fillRect(wx - 1, top, 2.6, 96 - top); if (!inGap) for (let y = top + 4; y < 92; y += 6) { ctx.fillStyle = (y / 6 | 0) % 2 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.12)"; ctx.fillRect(wx - 1, y, 2.6, 2); } }
      const wf = 470; for (let q = 0; q < 14; q++) { const y = 46 + ((T * 1.4 + q * 7) % 44); fill("rgba(200,215,255,.35)", wf - 3 + (q % 4) * 2, y, 0.8, 4); } fill("rgba(180,200,240,.15)", wf - 4, 44, 9, 48);
      for (let k = 0; k < 4; k++) { const mx = ((T * 0.2 + k * 90) % 520) + gx0 - 40; ctx.fillStyle = "rgba(180,190,230,.06)"; ctx.beginPath(); ctx.ellipse(mx, 86 + k * 2, 50, 4, 0, 0, 7); ctx.fill(); } },
    post: () => { const T = CR.t, g = C2_FLOOR, x0 = OB_BR_X0, x1 = OB_BR_X1; if (x1 < camX - 10 || x0 > camX + 202) return;
      for (let q = 0; q < 26; q++) { const x = x0 + bgH(q * 2.1) * (x1 - x0), y = g + 20 + bgH(q * 4.7) * 8; if ((T + q * 9) % 50 < 25) fill("rgba(170,200,255,.4)", x + ((T * 0.6 + q * 13) % 12), y, 3, 0.5); }
      ctx.fillStyle = "rgba(150,170,220,.07)"; ctx.fillRect(x0, g + 12, x1 - x0, 6); },
    lights: (L) => { L.push({ x: camX + 60 - camX * 0.03, y: 14, r: 46, i: 0.3, c: "220,230,255" }, { x: camX + 96, y: 30, r: 110, i: 0.14, c: "190,205,255" }, { x: 470, y: 70, r: 26, i: 0.2, c: "190,210,255" }); } },
  obCamp: { sky: 1, pre: () => {
      bgGrad(0, 80, ["#0c1430", "#1e2a4c", "#5c3c44"]); bgStars(70, 14, 40, 0.05); bgMoon(120 - camX * 0.03, 12, 5, 0);
      bgRidge(0.8, 66, 16, 80, "#161c2e", 71, 96);
      bgPines(0.62, 84, 22, 9, "#101a28", 3); bgPines(0.42, 92, 30, 13, "#0a0e18", 9);
      const T = CR.t; for (const fx of [300, 600]) if (fx > camX - 30 && fx < camX + 222) for (let q = 0; q < 8; q++) { const u = ((T * 0.5 + q * 22) % 170) / 170; ctx.fillStyle = "rgba(120,110,120," + (0.14 * (1 - u)).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(fx + Math.sin(u * 5 + q) * 3 + u * 8, C2_FLOOR - 10 - u * 70, 2 + u * 6, 0, 7); ctx.fill(); } },
    front: () => { const T = CR.t; for (let q = 0; q < 16; q++) { const u = bgH(q * 1.9), x = camX + ((u * 230 + Math.sin((T + q * 40) / 90) * 20) % 210) - 8, y = 58 + bgH(q * 3.7) * 30 + Math.sin((T + q * 30) / 50) * 4, on = (T + q * 47) % 140;
        if (on < 50) { const a = Math.sin(on / 50 * Math.PI); ctx.fillStyle = "rgba(210,255,120," + (0.9 * a).toFixed(2) + ")"; ctx.fillRect(x, y, 0.8, 0.8); glow(x, y, 3, "200,255,110", 0.25 * a); } }
      if (BG_ON() && !crS().opt.bgfly && player.x > 140) { crS().opt.bgfly = 1; p6Tip("bgfly", "<b>FIREFLIES.</b> They make light by chemistry inside their bodies (<b>bioluminescence</b>), and almost none of it is wasted as heat: <b>cold light</b>. Each kind flashes its own pattern to find a mate.", 5200); } },
    lights: (L) => { L.push({ x: camX + 120 - camX * 0.03, y: 12, r: 46, i: 0.28, c: "220,230,255" }, { x: camX + 96, y: 30, r: 110, i: 0.12, c: "190,205,255" }); } },
  osHall: { pre: () => { const T = CR.t, g = C2_FLOOR;
      for (const x of [118, 298, 392]) { bgArchWin(x - 11, 8, 22, 40, x === 298 ? () => bgMoon(294 - camX, 18, 3.5, 0.4) : null); bgShaft(x - 10, 46, 20, g - 46, 26, "200,215,255", 0.09); ctx.fillStyle = "rgba(200,215,255,.06)"; ctx.fillRect(x + 14, g - 3, 24, 3); }
      bgMotes(100, 440, 40, 90, 40, "rgba(210,220,255,A)");
      /* the moon-phase chart on the wall */
      const cx = 250; fill("#3a3226", cx - 17, 16, 34, 22); fill("#e8dcc0", cx - 15.5, 17.5, 31, 19); text("MOON PHASES", cx - 13, 19, "#5a4a32", '2.4px "Press Start 2P",monospace');
      for (let k = 0; k < 8; k++) { const px = cx - 12.5 + k * 3.6, py = 29, r = 1.4; ctx.fillStyle = "#1a1a24"; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); if (k === 0) continue;
        ctx.fillStyle = "#f4ecd0"; if (k === 4) { ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); continue; }
        ctx.save(); ctx.beginPath(); ctx.rect(k < 4 ? px : px - r, py - r, r, 2 * r); ctx.clip(); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.restore();
        const w = Math.abs(Math.cos(k / 8 * Math.PI * 2)) * r; if (w > 0.05) { ctx.fillStyle = k === 1 || k === 7 ? "#1a1a24" : "#f4ecd0"; ctx.beginPath(); ctx.ellipse(px, py, w, r, 0, 0, 7); ctx.fill(); } } },
    lights: (L) => { for (const x of [118, 298, 392]) L.push({ x: x + 24, y: C2_FLOOR - 6, r: 22, i: 0.22, c: "200,215,255" }); } },
  osDome: { post: () => { const g = C2_FLOOR, T = CR.t, W = OS_DM_W, op = crHas("8.dome") ? 1 : RW8.def ? RW8.def.open : 0, sw = 6 + op * 40;
      ctx.save(); ctx.beginPath(); const sR = W / 2 + sw / 2, tx0 = Math.max(OS_DM_TEL - 16, sR); ctx.rect(camX - 2, -4, 196, 120); ctx.rect(W / 2 - sw / 2, -10, sw, 64); ctx.rect(OS_DM_TEL - 16, 54, 58, 44); if (tx0 < OS_DM_TEL + 42) ctx.rect(tx0, 24, OS_DM_TEL + 42 - tx0, 30); ctx.rect(OS_DM_COMP - 18, g - 34, 36, 36); ctx.rect(OS_DM_LEV - 8, g - 30, 16, 32); ctx.clip("evenodd");
      ctx.strokeStyle = "rgba(90,96,130,.55)"; ctx.lineWidth = 0.8; for (let k = 1; k < 9; k++) { const a = Math.PI + (k / 9) * Math.PI; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 40, g + 40 + Math.sin(a) * 40); ctx.lineTo(W / 2 + Math.cos(a) * 200, g + 40 + Math.sin(a) * 200); ctx.stroke(); }
      ctx.strokeStyle = "rgba(70,74,104,.5)"; for (const r of [80, 120, 160]) { ctx.beginPath(); ctx.arc(W / 2, g + 40, r, Math.PI, 0); ctx.stroke(); }
      ctx.strokeStyle = "#4a4a5a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, g - 44); ctx.lineTo(W, g - 44); ctx.stroke(); for (let x = 8; x < W; x += 12) fill("#4a4a5a", x, g - 44, 0.8, 8);
      ctx.restore();
      for (const x of [56, OS_DM_W - 56]) { fill("#2a2a34", x - 2, g - 38, 4, 3); const f = 0.75 + 0.25 * Math.sin(T / 40 + x); fill("rgba(255,60,40," + f.toFixed(2) + ")", x - 1.2, g - 36, 2.4, 1.6); glow(x, g - 35, 6, "255,50,30", 0.35 * f); }
      if (op > 0.5) { const x = W / 2 + 3, y = 14; ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - sw / 2, -10, sw, 64); ctx.clip(); bgStars(20, 33, 40, 0); fill("#e8d8a8", x - 1, y - 1, 2, 2); ctx.strokeStyle = "rgba(232,216,168,.9)"; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.ellipse(x, y, 2.6, 0.7, -0.3, 0, 7); ctx.stroke(); ctx.restore(); } },
    lights: (L) => { for (const x of [56, OS_DM_W - 56]) L.push({ x, y: C2_FLOOR - 35, r: 24, i: 0.4, c: "255,70,50" }); } },
  osBed: { pre: () => { const T = CR.t;
      bgArchWin(238, 12, 30, 30, () => { bgMoon(260 - camX, 20, 3, 0.5); if (!BG.shoot && Math.random() < 0.004) BG.shoot = { x: 242, y: 14, t: 0 }; const S = BG.shoot; if (S) { S.t++; const x = S.x + S.t * 1.2, y = S.y + S.t * 0.5; ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 2); ctx.stroke(); if (S.t > 24) BG.shoot = null; } });
      bgShaft(238, 42, 30, 50, -22, "200,215,255", 0.07);
      fill("#2a2620", 46, 16, 26, 28); fill("#14182a", 47.5, 17.5, 23, 25); text("1 LIGHT-YEAR", 48.5, 19.5, "#ffe08a", '2.2px "Press Start 2P",monospace'); ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(53, 32, 2, 0, 7); ctx.fill(); for (let k = 0; k < 6; k++) fill("rgba(255,224,138,.6)", 57 + k * 2, 32, 1, 0.5); fill("#8ab0ff", 70, 31.4, 1.4, 1.4); } }
};
/* the signs to read */
crAddProp("osHall", { id: "phases", x: 250, r: 14, label: () => (BG_ON() ? "READ THE MOON-PHASE CHART" : null), use: () => crRead("THE MOON-PHASE CHART", "Eight little moons in a row, from dark to full and back.<br><br>The Moon makes no light of its own: <b>the Sun always lights half of it</b>. As the Moon goes round the Earth (about once every <b>29.5 days</b>), we see different amounts of that sunlit half: <b>new moon, crescent, first quarter, gibbous, full</b>, then back again.<br><br>It isn't the Earth's shadow that makes the phases. That only happens in a <b>lunar eclipse</b>.") });
crAddProp("osDome", { id: "redlamp", x: 64, r: 12, label: () => (BG_ON() ? "WHY ARE THE LAMPS RED?" : null), use: () => crRead("THE RED NIGHT LAMPS", "Every lamp in the dome is a dim red.<br><br>In the dark, your eyes slowly switch to their <b>rod cells</b>, which are great in dim light but take <b>20 to 30 minutes</b> to adjust fully. A flash of white light resets them. Rods hardly notice <b>deep red</b> light, so astronomers can read their notes by red light and still see faint stars.") });
crAddProp("osBed", { id: "lyposter", x: 60, r: 12, label: () => (BG_ON() ? "READ THE POSTER" : null), use: () => crRead("1 LIGHT-YEAR", "A poster: the Sun, a long dotted line, a tiny blue star.<br><br>A <b>light-year</b> is a distance, not a time: how far light travels in one year, about <b>9.5 million million km</b>. Light from the Sun takes about <b>8 minutes</b> to reach us. Light from the nearest other star takes over <b>4 years</b>.<br><br>So when you look at a star, you see it as it was when that light set off.") });
crAddProp("obCliff", { id: "strata", x: 120, r: 14, label: () => (BG_ON() ? "READ THE ROCK LAYERS SIGN" : null), use: () => crRead("ROCK LAYERS", "A weathered trail sign beside the cut in the cliff:<br><br>These stripes are <b>sedimentary rock</b>. Sand and mud settled at the bottom of an ancient sea, layer on layer, and over millions of years were pressed into stone.<br><br>Each layer was laid down on top of the one before, so <b>the lowest layers are the oldest</b>. Geologists call it the <b>law of superposition</b>.") });
{
  const _t = (d, k) => typeof d[k] === "function" ? d[k] : null;
  for (const id in BG_CFG) {
    const d = CR_R[id]; if (!d) continue; const C = BG_CFG[id], _bk = _t(d, "back"), _fr = _t(d, "front"), _lt = _t(d, "lights");
    d.back = function () { if (BG_ON() && C.pre) { try { C.pre(); } catch (e) { console.error("bg pre " + id, e); } }
      const r = _bk ? _bk.apply(this, arguments) : undefined;
      if (BG_ON() && C.post) { try { C.post(); } catch (e) { console.error("bg post " + id, e); } }
      return r; };
    if (C.front) d.front = function () { const r = _fr ? _fr.apply(this, arguments) : undefined; if (BG_ON()) { try { C.front(); } catch (e) {} } return r; };
    if (C.lights) d.lights = function () { const L = _lt ? _lt.apply(this, arguments) || [] : []; if (BG_ON()) { try { C.lights(L); } catch (e) {} } return L; };
  }
}
window.__evoBG = { BG, cfg: BG_CFG, dipper: BG_DIP };
