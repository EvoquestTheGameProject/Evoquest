/* ======================= CHAPTER 5 ART: THE SHIPYARD, ALIVE =======================
   The shipyard rooms were dim and still. Now, in the played game:
   * OUTSIDE (service yard, container maze, dock rim, dry dock): a fine sea drizzle with splashes and rippling puddles
     that catch the lamps; two searchlights sweeping the low cloud; the tops of the giant gantry cranes far off over the
     skyline with blinking red aviation lights; gulls; flood masts that throw real cones of light; amber beacons turning
     on the gates; distant container stacks with stencils; a crane hook swinging on its chain over the dock rim.
   * THE DRY DOCK: the magnet house is still switched on, and you can SEE it: faint field lines loop out of it, and loose
     bolts on the floor twitch and creep toward it. As the stabilizers go off, the field fades (a lesson in itself: a
     magnetic field is strongest close to the magnet and spreads out in loops from pole to pole).
   * INSIDE (winch house, machine room): flickering strip lights with pools of light, dust drifting through them,
     dripping water with rings, and steam from the pipes.
   Scenery only: nothing here changes what you can walk on, hide behind or touch. */
const SYA = { drops: [], rings: [], gull: null, dust: [] };
const SYA_ON = () => !arcOff() && typeof crIs === "function" && crIs() && !!SYA_CFG[room];
const SYA_CFG = {
  syYard: { out: 1, masts: [250, 590], beacons: [SY_YD_GATE - 18], stacks: [[110, 0], [470, 2], [705, 1]], far: [80, 420, 760] },
  syMaze: { out: 1, masts: [640, 830], beacons: [], stacks: [], far: [150, 520, 860] },
  syRim: { out: 1, masts: [150], beacons: [SY_RM_BOOTH - 26], stacks: [[470, 3]], far: [60, 360], hook: SY_RM_P0 - 70 },
  syDock: { out: 1, masts: [], beacons: [SY_DK_DOOR + 24], stacks: [], far: [120, 600], field: SY_DK_ASM },
  syWinch: { in: 1, tubes: [110, 250, 410, 560], drips: [205, 470], steam: [355] },
  syMach: { in: 1, tubes: [80, 210, 330], drips: [140, 270], steam: [] }
};
function syaRnd(i, s) { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
/* ---------------- outside ---------------- */
function syaSky(C) {
  const T = CR.t;
  /* searchlights sweeping the low cloud */
  for (let k = 0; k < 2; k++) {
    const bx = camX + (k ? 150 : 40) - camX * 0.1, a = -Math.PI / 2 + Math.sin(T / (260 + k * 90) + k * 2) * 0.55;
    const len = 90, ex = bx + Math.cos(a) * len, ey = 52 + Math.sin(a) * len, px = -Math.sin(a) * 9, py = Math.cos(a) * 9;
    const gr = ctx.createLinearGradient(bx, 52, ex, ey); gr.addColorStop(0, "rgba(200,220,255,.10)"); gr.addColorStop(1, "rgba(200,220,255,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx - 0.6, 52); ctx.lineTo(ex - px, ey - py); ctx.lineTo(ex + px, ey + py); ctx.lineTo(bx + 0.6, 52); ctx.fill();
  }
  /* the tops of the giant gantry cranes, far away (only above the skyline, fading into the haze) */
  for (const fx of C.far || []) {
    const x = fx + camX * 0.55, sx = x - camX; if (sx < -60 || sx > 250) continue;
    ctx.globalAlpha = 0.55;
    fill("#10162a", x - 1, 4, 2, 34); fill("#10162a", x + 26, 4, 2, 34); fill("#10162a", x - 4, 4, 58, 3); fill("#10162a", x + 46, 2, 10, 6);
    for (let i = 0; i < 9; i++) { ctx.strokeStyle = "rgba(16,22,42,.9)"; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(x - 4 + i * 6, 4); ctx.lineTo(x - 1 + i * 6, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const hz = ctx.createLinearGradient(0, 22, 0, 40); hz.addColorStop(0, "rgba(40,50,80,0)"); hz.addColorStop(1, "rgba(40,50,80,.5)"); ctx.fillStyle = hz; ctx.fillRect(x - 6, 22, 64, 18);
    if ((T + fx) % 90 < 45) { fill("#ff3a2a", x - 0.6, 2.4, 1.2, 1.2); glow(x, 3, 4, "255,60,40", 0.5); fill("#ff3a2a", x + 54.4, 0.6, 1.2, 1.2); glow(x + 55, 1.2, 4, "255,60,40", 0.4); }
  }
  /* gulls, now and then */
  if (!SYA.gull && Math.random() < 0.004) SYA.gull = { x: camX - 10, y: 10 + Math.random() * 18, n: 2 + (Math.random() * 3 | 0), t: 0 };
  if (SYA.gull) { const G = SYA.gull; if (!modal) { G.x += 0.35; G.t++; }
    for (let i = 0; i < G.n; i++) { const gx = G.x - i * 7, gy = G.y + (i % 2) * 3 + Math.sin((G.t + i * 9) / 7) * 0.6, up = ((G.t + i * 5) >> 3) % 2;
      fill("#c8d0e0", gx - 0.5, gy, 1, 0.6); fill("#c8d0e0", gx - 2.4, gy - (up ? 0.9 : 0), 1.9, 0.5); fill("#c8d0e0", gx + 0.5, gy - (up ? 0.9 : 0), 1.9, 0.5); }
    if (G.x - camX > 220) SYA.gull = null; }
}
function syaStack(x, k) {
  const g = C2_FLOOR - 5, cols = [["#5a2a24", "#7a3a30"], ["#24405a", "#30587a"], ["#2a4a2a", "#3a663a"], ["#6a5a24", "#8a7a30"]], st = ["MSK", "EVG", "HBR", "CSX"];
  ctx.globalAlpha = 0.82;
  for (let r = 0; r < 2; r++) { const [c0, c1] = cols[(k + r) % 4], y = g - (r + 1) * 11;
    fill("#0c0e14", x - 15, y - 0.4, 30, 11.4); fill(c0, x - 14.6, y, 29.2, 10.6); for (let i = 0; i < 14; i++) fill(c1, x - 14 + i * 2.1, y + 0.6, 0.8, 9.4);
    fill("#0c0e14", x - 14.6, y, 29.2, 0.5); text(st[(k + r) % 4], x - 5, y + 3.2, "rgba(230,230,230,.55)", '2.2px "Press Start 2P",monospace'); }
  ctx.globalAlpha = 1;
}
function syaMast(x) {
  const g = C2_FLOOR, T = CR.t, fl = (T + x) % 211 < 3 ? 0.3 : 1;
  fill("#1a1e26", x - 0.8, g - 62, 1.6, 62); fill("#2a303a", x - 0.3, g - 62, 0.4, 62);
  for (let i = 0; i < 6; i++) fill("#1a1e26", x - 1.6, g - 10 - i * 9, 3.2, 0.5);
  fill("#1a1e26", x - 7, g - 64, 14, 2.4); for (let i = 0; i < 3; i++) { fill("#3a3a40", x - 6 + i * 4.4, g - 63, 3.4, 1.6); fill("rgba(255,236,190," + fl + ")", x - 5.6 + i * 4.4, g - 62, 2.6, 0.8); }
  /* the cone of light down to the ground, and the drizzle caught in it */
  const gr = ctx.createLinearGradient(0, g - 61, 0, g); gr.addColorStop(0, "rgba(255,236,190," + 0.16 * fl + ")"); gr.addColorStop(1, "rgba(255,236,190," + 0.02 * fl + ")");
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 6, g - 61); ctx.lineTo(x + 6, g - 61); ctx.lineTo(x + 26, g); ctx.lineTo(x - 26, g); ctx.fill();
  ctx.fillStyle = "rgba(255,240,210,.35)"; for (let i = 0; i < 10; i++) { const yy = ((T * 1.6 + i * 23 + x) % 60), xx = x - 3 + syaRnd(i, x) * 6 + yy * (syaRnd(i, x + 1) - 0.5) * 0.6; ctx.fillRect(xx, g - 60 + yy, 0.3, 1.6); }
  fill("rgba(255,236,190," + 0.18 * fl + ")", x - 24, g + 0.4, 48, 1.2);
}
function syaBeacon(x) {
  const g = C2_FLOOR, T = CR.t, a = T / 12;
  fill("#1a1e26", x - 0.5, g - 30, 1, 30); fill("#2a2a2a", x - 1.6, g - 33, 3.2, 3); fill("#ffb030", x - 1.2, g - 32.6, 2.4, 2);
  const s = Math.cos(a); if (s > 0) { ctx.globalAlpha = s * 0.5; const gr = ctx.createLinearGradient(x, 0, x + Math.sin(a) * 40, 0); gr.addColorStop(0, "rgba(255,180,60,.6)"); gr.addColorStop(1, "rgba(255,180,60,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, g - 31.6); ctx.lineTo(x + Math.sin(a) * 40, g - 36); ctx.lineTo(x + Math.sin(a) * 40, g - 27); ctx.fill(); ctx.globalAlpha = 1; }
  glow(x, g - 31.6, 6, "255,180,60", 0.25 + 0.25 * Math.max(0, s));
}
function syaHook(x) {
  const T = CR.t, sw = Math.sin(T / 70) * 6, top = -2, ly = 46, hx = x + sw;
  ctx.strokeStyle = "#141820"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(hx, ly); ctx.stroke();
  for (let i = 0; i < 16; i++) { const u = i / 16; fill("#3a3a42", x + sw * u - 0.5, top + (ly - top) * u, 1, 1.4); }
  fill("#141820", hx - 3, ly, 6, 4); fill("#c8a020", hx - 2.6, ly + 0.4, 5.2, 3.2); fill("#141820", hx - 0.6, ly + 4, 1.2, 3);
  ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hx, ly + 9, 2.6, -Math.PI * 0.1, Math.PI * 1.15); ctx.stroke();
}
function syaField(x) {
  /* the magnet house's field: loops from pole to pole, fading as the stabilizers go off */
  const off = ["5.stA", "5.stC", "5.stB"].filter((q) => crHas(q)).length, str = crHas("5.coils") ? 0 : 1 - off / 3;
  if (str <= 0.02) return;
  const g = C2_FLOOR, T = CR.t, cy = g - 18;
  ctx.lineWidth = 0.35;
  for (let k = 1; k <= 5; k++) {
    const rx = 8 + k * 9, ry = 5 + k * 5.4, ph = ((T / 2 + k * 17) % 40) / 40;
    ctx.strokeStyle = "rgba(140,200,255," + (0.22 * str * (1 - k / 7)) + ")";
    ctx.setLineDash([2, 3]); ctx.lineDashOffset = -ph * 5;
    ctx.beginPath(); ctx.ellipse(x - rx * 0.45, cy, rx * 0.55, ry, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + rx * 0.45, cy, rx * 0.55, ry, 0, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  }
  ctx.setLineDash([]);
  /* loose bolts on the floor twitch toward it */
  for (let i = 0; i < 7; i++) { const side = i % 2 ? 1 : -1, d0 = 18 + i * 9, creep = (Math.sin(T / (40 + i * 7) + i) * 0.5 + 0.5) * 3 * str, bx = x + side * (d0 - creep);
    fill("#5a5048", bx - 0.8, g - 0.9, 1.6, 0.9); fill("#8a7a6a", bx - 0.8, g - 0.9, 1.6, 0.3); }
  if ((T % 120) < 4) { const a = Math.random() * 6.28; fill("rgba(180,220,255,.8)", x + Math.cos(a) * 10, cy + Math.sin(a) * 8, 0.6, 0.6); }
}
function syaPuddles() {
  const g = C2_FLOOR, T = CR.t;
  for (let i = 0; i < 9; i++) { const px = Math.floor(camX / 60) * 60 + i * 60 + syaRnd(i + Math.floor(camX / 60), 3) * 30; const w = 10 + syaRnd(px, 5) * 12;
    fill("rgba(20,28,44,.55)", px - w / 2, g + 1.4, w, 1.6); fill("rgba(150,180,230,.12)", px - w / 2 + 1, g + 1.5, w - 2, 0.4);
    const rp = ((T + px * 7) % 70) / 70; ctx.strokeStyle = "rgba(190,210,240," + (0.35 * (1 - rp)) + ")"; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.ellipse(px + (syaRnd(px, 9) - 0.5) * w * 0.6, g + 2.2, 0.6 + rp * 3, 0.25 + rp * 0.5, 0, 0, 7); ctx.stroke(); }
}
function syaRain() {
  const T = CR.t;
  ctx.fillStyle = "rgba(170,190,230,.28)";
  for (let i = 0; i < 70; i++) { const x = camX + ((syaRnd(i, 1) * 230 + T * 0.55 + i * 3) % 230) - 20, y = (syaRnd(i, 2) * 120 + T * (2.4 + syaRnd(i, 4))) % 120 - 10; ctx.fillRect(x, y, 0.25, 2.2); }
  if (!modal && Math.random() < 0.5) SYA.drops.push({ x: camX + Math.random() * 192, t: 0 });
  SYA.drops = SYA.drops.filter((d) => { d.t++; const a = 1 - d.t / 10; ctx.fillStyle = "rgba(200,215,240," + 0.5 * a + ")"; ctx.fillRect(d.x - d.t * 0.2, C2_FLOOR - d.t * 0.12, 0.3, 0.3); ctx.fillRect(d.x + d.t * 0.2, C2_FLOOR - d.t * 0.12, 0.3, 0.3); return d.t < 10; });
  const hz = ctx.createLinearGradient(0, 60, 0, 108); hz.addColorStop(0, "rgba(60,70,100,0)"); hz.addColorStop(1, "rgba(60,70,100,.10)"); ctx.fillStyle = hz; ctx.fillRect(camX, 60, 192, 48);
}
/* ---------------- inside ---------------- */
function syaTube(x) {
  const T = CR.t, f = (T + x * 3) % 307 < 6 ? ((T >> 1) % 2 ? 0.2 : 0.8) : 1, y = 8;
  fill("#14161c", x - 9, y - 1, 18, 2.6); fill("rgba(230,245,255," + (0.9 * f) + ")", x - 8, y, 16, 1);
  const gr = ctx.createLinearGradient(0, y, 0, C2_FLOOR); gr.addColorStop(0, "rgba(210,235,255," + 0.13 * f + ")"); gr.addColorStop(1, "rgba(210,235,255,0)");
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 8, y + 1); ctx.lineTo(x + 8, y + 1); ctx.lineTo(x + 30, C2_FLOOR); ctx.lineTo(x - 30, C2_FLOOR); ctx.fill();
  for (let i = 0; i < 6; i++) { const k = syaRnd(i, x), yy = 14 + ((T * 0.1 * (0.5 + k) + i * 13) % 70), xx = x - 10 + k * 20 + Math.sin((T + i * 40) / 60) * 3; ctx.fillStyle = "rgba(240,248,255," + (0.35 * f) + ")"; ctx.fillRect(xx, yy, 0.4, 0.4); }
}
function syaDrip(x) {
  const T = CR.t, per = 110, t = (T + x) % per, g = C2_FLOOR, top = 12;
  fill("#2a3440", x - 0.6, top - 1, 1.2, 1.2);
  if (t < 70) { const y = top + Math.pow(t / 70, 2) * (g - top); fill("rgba(170,200,230,.8)", x - 0.25, y, 0.5, 1); }
  else { const r = (t - 70) / 40; ctx.strokeStyle = "rgba(170,200,230," + (0.6 * (1 - r)) + ")"; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.ellipse(x, g + 1.6, 0.5 + r * 4, 0.3 + r * 0.7, 0, 0, 7); ctx.stroke(); }
  fill("rgba(30,44,60,.45)", x - 5, g + 1, 10, 1.4);
}
function syaSteam(x) {
  const T = CR.t;
  for (let i = 0; i < 8; i++) { const u = ((T * 0.6 + i * 20) % 160) / 160, y = 40 - u * 34, sx = x + Math.sin(u * 6 + i) * 2 + u * 6, r = 2 + u * 7;
    ctx.fillStyle = "rgba(220,230,240," + (0.12 * (1 - u)) + ")"; ctx.beginPath(); ctx.arc(sx, y, r, 0, 7); ctx.fill(); }
}
/* ---------------- hook it into every shipyard room ---------------- */
for (const id in SYA_CFG) {
  const d = CR_R[id]; if (!d) continue; const C = SYA_CFG[id];
  const _bk = d.back, _fr = d.front, _lt = d.lights;
  d.back = function () {
    if (SYA_ON()) { try {
      if (C.out) { syaSky(C); for (const [x, k] of C.stacks) if (x > camX - 30 && x < camX + 222) syaStack(x, k); }
    } catch (e) { console.error("sya back", e); } }
    const r = _bk ? _bk.apply(this, arguments) : undefined;
    if (SYA_ON()) { try {
      if (C.out) { syaPuddles(); for (const x of C.masts) if (x > camX - 40 && x < camX + 232) syaMast(x); for (const x of C.beacons) if (x > camX - 50 && x < camX + 242) syaBeacon(x); if (C.hook != null && C.hook > camX - 30 && C.hook < camX + 222) syaHook(C.hook); if (C.field != null && C.field > camX - 70 && C.field < camX + 262) syaField(C.field); }
      if (C.in) { for (const x of C.tubes) if (x > camX - 40 && x < camX + 232) syaTube(x); for (const x of C.drips) if (x > camX - 10 && x < camX + 202) syaDrip(x); for (const x of C.steam) if (x > camX - 30 && x < camX + 222) syaSteam(x); }
    } catch (e) { console.error("sya", e); } }
    return r;
  };
  d.front = function () { const r = _fr ? _fr.apply(this, arguments) : undefined; if (SYA_ON() && C.out) { try { syaRain(); } catch (e) {} } return r; };
  d.lights = function () {
    const L = _lt ? _lt.apply(this, arguments) || [] : []; if (!SYA_ON()) return L;
    const g = C2_FLOOR, T = CR.t;
    for (const x of C.masts || []) L.push({ x, y: g - 40, r: 44, i: (T + x) % 211 < 3 ? 0.2 : 0.6, c: "255,232,180" });
    for (const x of C.beacons || []) L.push({ x, y: g - 31, r: 22, i: 0.3 + 0.3 * Math.max(0, Math.cos(T / 12)), c: "255,180,60" });
    for (const x of C.tubes || []) L.push({ x, y: 30, r: 40, i: (T + x * 3) % 307 < 6 ? 0.15 : 0.5, c: "210,235,255" });
    if (C.field != null && !crHas("5.coils")) L.push({ x: C.field, y: g - 18, r: 36, i: 0.25 * (1 - ["5.stA", "5.stC", "5.stB"].filter((q) => crHas(q)).length / 3), c: "140,200,255" });
    return L;
  };
}
window.__evoSYA = { SYA, cfg: SYA_CFG };
