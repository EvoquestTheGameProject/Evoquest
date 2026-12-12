/* ======================= THE EVOLVED, MOVING LIKE THEY MEAN IT; AND THE DREAMS, REPAINTED =======================
   EVOLVED (all chapters after the boss, over the gait layer already there):
   * They breathe when they stand: shoulders rise and fall, and the head twitches now and then.
   * SPOTTING YOU: a jolt (they flinch up, swell for a moment) with a red "!" before they run at you.
   * CHASING: they pitch forward and pump faster, eyes leaving a red smear.
   * A Watcher that is calling the others trembles and rears up; while it screams the whole body pulses.
   * DAZZLED by a flash: they reel and wobble. LURED by a buzzer (or a noisemaker): head down, sniffing as they go.
   * HIT: they recoil from the shot and squash on the impact.
   * Feet kick up puffs of dust or spray, and everyone has a soft contact shadow.
   DREAMS (the chapter 4, 6 and 8 dreams):
   * Waking up used to be six flat rectangles. Now it is the actual room you fell asleep in, painted: the shipyard
     shelter (corrugated walls, a cot, a lantern, rain on the window), the lighthouse keeper's room (stone walls, a round
     window on the moonlit sea), and the observatory bunk (a slanted dome ceiling, star charts, a telescope outside).
     Moonlight falls across the floor with dust in it.
   * The Seekers in the fair dream crept with the player's walk. Now they creep like Seekers: crouched, head pushed
     forward, long arms feeling ahead, slow high steps on their toes.
   * Every dream gets soft light shafts and drifting motes while you are in it, and the fair gets strings of lamps. */
const EVX = { last: new Map(), jolt: new Map(), puff: [], dist: new Map() };
function evxFoe(m) { return P6W.tg.find((t) => t.id === m.id); }
{
  const _pm = p6Mut;
  p6Mut = function (m) {
    if (!m || !m.style || window.__evoOldBodies || arcOff() || !(typeof crIs === "function" && crIs())) return _pm.apply(this, arguments);
    if (m.x < camX - 40 || m.x > camX + 232) return;
    const f = evxFoe(m), T = tick, fc = m.f || 1, x = m.x, y = C2_FLOOR - (m.lane || 0);
    let st = f ? f.st : "patrol"; if (f && f.fk) st = f.fk.k === "stun" ? "stun" : "sniff"; if (st === "lure" || st === "mill") st = "sniff";
    /* state changes: the jolt when they spot you */
    const prev = EVX.last.get(m.id); EVX.last.set(m.id, st); if (EVX.last.size > 300) EVX.last.clear();
    if (st === "chase" && prev && prev !== "chase") EVX.jolt.set(m.id, 22);
    let jt = EVX.jolt.get(m.id) || 0; if (jt > 0 && !modal) EVX.jolt.set(m.id, jt - 1);
    let dy = 0, rot = 0, sx = 1, sy = 1, dx = 0;
    const h = (String(m.id).length * 7 + (m.ph || 0) * 13) | 0;
    if (jt > 0) { const u = 1 - jt / 22; dy -= Math.sin(u * Math.PI) * 2.6; sx *= 1 + Math.sin(u * Math.PI) * 0.06; sy *= 1 + Math.sin(u * Math.PI) * 0.08; }
    else if (st === "chase") { rot += 0.07; dy -= Math.abs(Math.sin(x / 2.2)) * 0.5; }
    else if (st === "alert") { dx += ((T >> 1) % 2 ? 0.25 : -0.25); dy -= 1; sy *= 1.03; }
    else if (st === "signal") { const p = Math.abs(Math.sin(T / 4)); sx *= 1 + p * 0.05; sy *= 1 + p * 0.07; dx += ((T >> 1) % 2 ? 0.4 : -0.4); }
    else if (st === "stun") { rot += Math.sin(T / 6 + h) * 0.14; dx += Math.sin(T / 9 + h) * 0.8; sy *= 0.97; }
    else if (st === "sniff") { rot += 0.09 + Math.sin(T / 7 + h) * 0.05; dy += Math.abs(Math.sin(T / 7 + h)) * 0.6; }
    else { const br = Math.sin((T + h * 11) / 38); sy *= 1 + br * 0.018; sx *= 1 - br * 0.01; if (((T + h * 31) % 400) < 8) rot += (((T + h) >> 2) % 2 ? 0.05 : -0.05); }
    if (f && f.flash > 0) { dx -= fc * Math.min(1.2, f.flash * 0.3); sx *= 1.07; sy *= 0.93; }
    /* the contact shadow (on the ground, not moved with the body) */
    ctx.globalAlpha = 0.32; ctx.fillStyle = "#04060a"; ctx.beginPath(); ctx.ellipse(x, y + 0.4, 6.5 * sx, 1.2, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    /* dust puffs from the feet: one per stride, more when running */
    if (!modal) { const d0 = EVX.dist.get(m.id); const mvd = d0 == null ? 0 : Math.abs(x - d0); EVX.dist.set(m.id, x); if (EVX.dist.size > 300) EVX.dist.clear();
      const acc = (EVX.dist.get(m.id + "#") || 0) + mvd; const step = st === "chase" ? 7 : 10;
      if (acc > step && mvd < 4) { EVX.dist.set(m.id + "#", 0); if (EVX.puff.length < 60) EVX.puff.push({ x: x - fc * 2, y, t: 0, c: /^sy|^hb|^hr/.test(room) ? "180,200,230" : "170,150,120", big: st === "chase" }); } else EVX.dist.set(m.id + "#", acc); }
    ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(rot * fc); ctx.scale(sx, sy); ctx.translate(-x, -y);
    try { _pm.apply(this, arguments); } finally { ctx.restore(); }
    /* marks over the head */
    const hy = y - 33 + dy;
    if (jt > 0) { const a = Math.min(1, jt / 8); ctx.globalAlpha = a; fill("#1a0a0a", x - 1.3, hy - 6.4, 2.6, 6.2); fill("#ff3a2a", x - 0.8, hy - 6, 1.6, 3.8); fill("#ff3a2a", x - 0.8, hy - 1.4, 1.6, 1.2); ctx.globalAlpha = 1; }
    if (st === "chase" && !jt) { const ex = x + fc * 2.4, ey = y - 25 + dy; ctx.globalAlpha = 0.5; fill("#ff4030", ex - fc * 2.5, ey, 2.5, 0.5); ctx.globalAlpha = 0.25; fill("#ff4030", ex - fc * 5, ey, 2.5, 0.5); ctx.globalAlpha = 1; }
  };
}
function evxPuffs() {
  EVX.puff = EVX.puff.filter((p) => { if (!modal) p.t++; const u = p.t / 24, r = (p.big ? 1.6 : 1) * (0.6 + u * 2.2); ctx.fillStyle = "rgba(" + p.c + "," + (0.22 * (1 - u)) + ")"; ctx.beginPath(); ctx.arc(p.x - u * 1.5, p.y - 0.6 - u * 1.4, r, 0, 7); ctx.fill(); return p.t < 24; });
}
{ const _fd = crFoeDraw; crFoeDraw = function () { const r = _fd.apply(this, arguments); if (!arcOff() && crIs()) { try { evxPuffs(); } catch (e) {} } return r; }; }
{ const _e = c7Enter; c7Enter = function () { EVX.puff = []; EVX.jolt.clear(); EVX.last.clear(); return _e.apply(this, arguments); }; }

/* ---------------- DREAMS: the rooms you wake up in ---------------- */
function ndxMotes(g, f, x0, y0, w, h, col, n) { for (let i = 0; i < n; i++) { const k = ndR(i, 61), u = ((f * (0.08 + k * 0.1) + i * 37) % h), xx = x0 + ndR(i, 62) * w + Math.sin((f + i * 50) / 70) * 6; g.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(f / 40 + i)); ndF(g, col, xx, y0 + u, 1, 1); } g.globalAlpha = 1; }
function ndxBeam(g, wx, wy, ww, wh, fx0, fx1, fy, col, a) {
  const gr = g.createLinearGradient(wx, wy, (fx0 + fx1) / 2, fy); gr.addColorStop(0, "rgba(" + col + "," + a + ")"); gr.addColorStop(1, "rgba(" + col + "," + a * 0.35 + ")");
  g.fillStyle = gr; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + ww, wy); g.lineTo(fx1, fy); g.lineTo(fx0, fy); g.fill();
  g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx + ww, wy + wh); g.lineTo(fx1 + 20, fy + 30); g.lineTo(fx0 + 20, fy + 30); g.fill();
}
function ndxCot(g, x, y, blanket, f) {
  ndF(g, "#1a1610", x + 4, y + 18, 4, 14); ndF(g, "#1a1610", x + 132, y + 18, 4, 14);
  ndF(g, "#3a2e22", x, y + 12, 140, 8); ndF(g, "#4a3c2c", x, y + 12, 140, 2);
  ndF(g, "#d8d0c0", x + 4, y + 2, 34, 11); ndF(g, "#f0e8d8", x + 6, y + 3, 28, 3); ndF(g, "#b8b0a0", x + 4, y + 11, 34, 2);
  const br = Math.sin(f / 50) * 0.6;
  ndF(g, blanket[0], x + 30, y + 3 - br, 108, 11 + br); ndF(g, blanket[1], x + 30, y + 3 - br, 108, 2);
  for (let i = 0; i < 5; i++) ndF(g, blanket[2], x + 44 + i * 18 + (i % 2) * 4, y + 6 - br, 10, 1);
  ndF(g, blanket[2], x + 30, y + 13, 108, 1); ndF(g, "rgba(0,0,0,.35)", x, y + 32, 140, 3);
}
function ndxLamp(g, x, y, f, kind) {
  const fl = 0.85 + 0.15 * Math.sin(f / 3) * Math.sin(f / 7.3);
  ndGlow(g, x, y - 4, 70 * fl, "255,170,80", 0.32 * fl);
  if (kind === "candle") { ndF(g, "#e8e0c8", x - 2, y - 6, 4, 8); ndF(g, "#ffb030", x - 1, y - 11 - fl, 2, 4); ndF(g, "#fff0a0", x - 0.5, y - 9.5 - fl, 1, 2); return; }
  ndF(g, "#2a2018", x - 6, y + 2, 12, 2); ndF(g, "#3a3020", x - 5, y - 12, 10, 2); ndF(g, "#2a2018", x - 5, y - 10, 1, 12); ndF(g, "#2a2018", x + 4, y - 10, 1, 12);
  ndF(g, "rgba(255,210,140,.55)", x - 4, y - 10, 8, 12); ndF(g, "#ffc040", x - 1, y - 6 - fl * 2, 2, 4 + fl); ndF(g, "#fff4c0", x - 0.5, y - 5 - fl, 1, 2);
  ndF(g, "#2a2018", x - 1, y - 16, 2, 4); g.strokeStyle = "#2a2018"; g.beginPath(); g.arc(x, y - 16, 3, Math.PI, 0); g.stroke();
}
function ndxWakeShelter(g, f, S) {
  /* corrugated steel walls, lit blue by the night */
  const wl = g.createLinearGradient(0, 0, 0, 150); wl.addColorStop(0, "#141c2a"); wl.addColorStop(1, "#1c2230"); g.fillStyle = wl; g.fillRect(0, 0, 384, 150);
  for (let x = 0; x < 384; x += 6) { ndF(g, "rgba(255,255,255,.035)", x, 0, 2, 150); ndF(g, "rgba(0,0,0,.18)", x + 4, 0, 1, 150); }
  for (const yy of [30, 96]) { ndF(g, "#0e121a", 0, yy, 384, 3); for (let x = 8; x < 384; x += 24) ndF(g, "#3a4250", x, yy + 1, 1, 1); }
  for (let i = 0; i < 6; i++) ndF(g, "rgba(120,60,30,.25)", 20 + i * 64, 98 + (i % 3) * 8, 3, 30 + (i % 2) * 12);
  /* the window: rain running down the glass, the yard lamps beyond */
  const wx = 248, wy = 36, ww = 72, wh = 52;
  ndF(g, "#0a0e16", wx - 4, wy - 4, ww + 8, wh + 8);
  const sky = g.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, "#1a2a4a"); sky.addColorStop(1, S.wakeWin || "#4a6a98"); g.fillStyle = sky; g.fillRect(wx, wy, ww, wh);
  ndF(g, "#0c121c", wx, wy + 30, ww, 22); for (let i = 0; i < 5; i++) { ndF(g, "#141c2a", wx + i * 15, wy + 22 - (i % 3) * 5, 10, 30); if ((f >> 5) % 5 !== i) ndF(g, "#ffd890", wx + 3 + i * 15, wy + 26 - (i % 3) * 5, 2, 2); }
  ndF(g, "#c8a020", wx + 50, wy + 8, 2, 30); ndF(g, "#c8a020", wx + 34, wy + 8, 22, 2);
  for (let i = 0; i < 14; i++) { const k = ndR(i, 71), t = (f * (0.4 + k * 0.6) + i * 30) % (wh + 20); ndF(g, "rgba(200,220,255,.45)", wx + k * ww, wy + t - 10, 1, 4); }
  ndF(g, "#2a3242", wx + ww / 2 - 1, wy, 2, wh); ndF(g, "#2a3242", wx, wy + wh / 2 - 1, ww, 2);
  ndGlow(g, wx + ww / 2, wy + wh / 2, 80, "150,180,230", 0.18);
  /* floor */
  const fl = g.createLinearGradient(0, 150, 0, 216); fl.addColorStop(0, "#22262e"); fl.addColorStop(1, "#14161c"); g.fillStyle = fl; g.fillRect(0, 150, 384, 66);
  for (let x = 0; x < 384; x += 40) ndF(g, "rgba(0,0,0,.25)", x, 150, 1, 66);
  ndxBeam(g, wx, wy, ww, wh, 150, 250, 200, "150,180,230", 0.08);
  /* crates, a radio with a red light, the backpack */
  ndF(g, "#4a3820", 196, 122, 40, 30); ndF(g, "#5a4628", 196, 122, 40, 3); ndF(g, "#3a2a18", 196, 136, 40, 1); g.font = '4px "Press Start 2P",monospace'; g.textBaseline = "top"; g.fillStyle = "rgba(20,14,8,.6)"; g.fillText("SUPPLY", 200, 140);
  ndF(g, "#4a3820", 340, 112, 36, 40); ndF(g, "#5a4628", 340, 112, 36, 3); ndF(g, "#4a3820", 330, 92, 30, 20); ndF(g, "#5a4628", 330, 92, 30, 2);
  ndF(g, "#2a2e36", 206, 110, 22, 12); ndF(g, "#1a1e24", 208, 112, 12, 8); ndF(g, f % 60 < 30 ? "#ff3a2a" : "#5a1a14", 223, 113, 2, 2); ndF(g, "#3a3e46", 226, 102, 1, 8);
  ndF(g, "#3a4a2a", 262, 132, 22, 20); ndF(g, "#4a5a34", 264, 130, 18, 6); ndF(g, "#2a2018", 266, 138, 2, 12); ndF(g, "#2a2018", 278, 138, 2, 12);
  ndxLamp(g, 214, 108, f, "lantern");
  ndxCot(g, 26, 136, ["#3a4a2a", "#4a5e36", "#2a3820"], f);
  ndxMotes(g, f, 150, 60, 140, 140, "#cfe0ff", 22);
}
function ndxWakeIsland(g, f, S) {
  /* curved stone walls of the keeper's room */
  g.fillStyle = "#1a1c24"; g.fillRect(0, 0, 384, 150);
  for (let r = 0; r < 10; r++) for (let c = 0; c < 13; c++) { const x = c * 32 + (r % 2 ? 16 : 0) - 8, y = r * 15; const k = ndR(r * 13 + c, 81); ndF(g, k > 0.6 ? "#262a34" : k > 0.3 ? "#22252e" : "#1e2028", x + 1, y + 1, 30, 13); ndF(g, "rgba(255,255,255,.04)", x + 1, y + 1, 30, 1); }
  const sh = g.createLinearGradient(0, 0, 384, 0); sh.addColorStop(0, "rgba(0,0,0,.45)"); sh.addColorStop(0.5, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.45)"); g.fillStyle = sh; g.fillRect(0, 0, 384, 150);
  /* the round window on the sea */
  const cx = 286, cy = 66, R = 30;
  g.fillStyle = "#3a3a44"; g.beginPath(); g.arc(cx, cy, R + 6, 0, 7); g.fill(); g.fillStyle = "#5a5a66"; g.beginPath(); g.arc(cx, cy, R + 3, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  const sk = g.createLinearGradient(0, cy - R, 0, cy + R); sk.addColorStop(0, "#0e1838"); sk.addColorStop(0.55, S.wakeWin || "#2a3a6a"); sk.addColorStop(0.56, "#142040"); sk.addColorStop(1, "#0a1428"); g.fillStyle = sk; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  for (let i = 0; i < 18; i++) ndF(g, "#ffffff", cx - R + ndR(i, 82) * R * 2, cy - R + ndR(i, 83) * R, 1, 1);
  g.fillStyle = "#e8eef8"; g.beginPath(); g.arc(cx + 12, cy - 14, 6, 0, 7); g.fill(); g.fillStyle = "#0e1838"; g.beginPath(); g.arc(cx + 15, cy - 16, 5, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const y = cy + 4 + i * 2.4, w = 6 + i * 2; ndF(g, "rgba(230,240,255," + (0.5 - i * 0.035) + ")", cx + 12 - w / 2 + Math.sin(f / 20 + i) * 2, y, w, 1); }
  for (let i = 0; i < 8; i++) ndF(g, "rgba(120,150,210,.35)", cx - R + ((i * 13 + f * 0.2) % (R * 2)), cy + 6 + (i % 4) * 5, 6, 1);
  g.restore();
  g.strokeStyle = "#7a7a86"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
  ndGlow(g, cx, cy, 90, "160,190,240", 0.16);
  /* floor boards */
  const fl = g.createLinearGradient(0, 150, 0, 216); fl.addColorStop(0, "#3a2a1c"); fl.addColorStop(1, "#22180e"); g.fillStyle = fl; g.fillRect(0, 150, 384, 66);
  for (let y = 156; y < 216; y += 9) ndF(g, "rgba(0,0,0,.28)", 0, y, 384, 1);
  g.fillStyle = "rgba(160,190,240,.10)"; g.beginPath(); g.ellipse(250, 192, 48, 12, 0, 0, 7); g.fill();
  /* the bunk, a rope coil, a chart, the oil lamp */
  ndxCot(g, 24, 136, ["#6a2a2a", "#8a3a34", "#4a1a1a"], f);
  g.strokeStyle = "#a88a5a"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(212, 196 - k * 2.2, 14 - k, 4, 0, 0, 7); g.stroke(); }
  ndF(g, "#d8c8a0", 180, 40, 40, 30); ndF(g, "#b8a880", 180, 40, 40, 2); g.strokeStyle = "#5a4a3a"; g.lineWidth = 1; g.beginPath(); g.moveTo(186, 60); g.quadraticCurveTo(200, 46, 214, 58); g.stroke(); ndF(g, "#c83a2a", 206, 52, 3, 3);
  ndF(g, "#3a2a1a", 164, 126, 30, 4); ndF(g, "#2a1e12", 168, 130, 3, 22); ndF(g, "#2a1e12", 186, 130, 3, 22);
  ndxLamp(g, 178, 124, f, "lantern");
  ndxMotes(g, f, 200, 50, 140, 150, "#d8e4ff", 18);
}
function ndxWakeDome(g, f, S) {
  /* wood-panelled quarters under the dome's slope */
  const wl = g.createLinearGradient(0, 0, 0, 150); wl.addColorStop(0, "#1a1410"); wl.addColorStop(1, "#2a2016"); g.fillStyle = wl; g.fillRect(0, 0, 384, 150);
  for (let x = 0; x < 384; x += 18) { ndF(g, "rgba(255,220,170,.04)", x, 0, 1, 150); ndF(g, "rgba(0,0,0,.2)", x + 17, 0, 1, 150); }
  g.fillStyle = "#0e0a08"; g.beginPath(); g.moveTo(0, 0); g.lineTo(384, 0); g.lineTo(384, 18); g.quadraticCurveTo(192, -10, 0, 30); g.fill();
  for (let i = 0; i < 8; i++) { const x = 20 + i * 48; ndF(g, "#3a2a1a", x, 4 + Math.abs(i - 3.5) * 2.4, 3, 10); }
  /* the big window: stars, a slice of the Milky Way, the telescope dome's slit */
  const wx = 214, wy = 26, ww = 128, wh = 74;
  ndF(g, "#3a2a1a", wx - 5, wy - 5, ww + 10, wh + 10); const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, "#060a1c"); sk.addColorStop(1, S.wakeWin || "#1a2448"); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  for (let i = 0; i < 26; i++) { const k = ndR(i, 91); ndF(g, "rgba(200,190,255,.08)", wx + ww * 0.1 + i * 4.4, wy + 10 + Math.sin(i / 3) * 6 + k * 14, 6, 6); }
  for (let i = 0; i < 60; i++) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(f / 30 + i)); ndF(g, i % 9 ? "#ffffff" : "#ffe8a0", wx + ndR(i, 92) * ww, wy + ndR(i, 93) * wh * 0.8, 1, 1); } g.globalAlpha = 1;
  g.fillStyle = "#0c0e18"; g.beginPath(); g.arc(wx + 92, wy + wh + 6, 34, Math.PI, 0); g.fill(); ndF(g, "#1a1e2c", wx + 88, wy + wh - 28, 8, 34);
  ndF(g, "#3a2a1a", wx + ww / 2 - 1, wy, 2, wh); ndF(g, "#3a2a1a", wx, wy + wh / 2 - 1, ww, 2);
  ndGlow(g, wx + ww / 2, wy + wh / 2, 100, "150,160,240", 0.12);
  /* floor, rug */
  const fl = g.createLinearGradient(0, 150, 0, 216); fl.addColorStop(0, "#4a3220"); fl.addColorStop(1, "#2a1c10"); g.fillStyle = fl; g.fillRect(0, 150, 384, 66);
  for (let y = 156; y < 216; y += 8) ndF(g, "rgba(0,0,0,.25)", 0, y, 384, 1);
  ndF(g, "#5a2a3a", 150, 184, 120, 18); ndF(g, "#7a3a4a", 152, 186, 116, 2); for (let i = 0; i < 6; i++) ndF(g, "#c8a050", 160 + i * 18, 192, 8, 2);
  ndxBeam(g, wx, wy, ww, wh, 170, 330, 200, "160,170,240", 0.06);
  /* desk with a star chart and a lamp, books */
  ndF(g, "#3a2414", 160, 128, 52, 4); ndF(g, "#2a1a0c", 164, 132, 3, 20); ndF(g, "#2a1a0c", 204, 132, 3, 20);
  ndF(g, "#1a2448", 166, 120, 30, 8); for (let i = 0; i < 9; i++) ndF(g, "#e8e8ff", 168 + ndR(i, 95) * 26, 121 + ndR(i, 96) * 6, 1, 1); g.strokeStyle = "rgba(200,210,255,.6)"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(170, 126); g.lineTo(178, 122); g.lineTo(186, 125); g.lineTo(192, 121); g.stroke();
  for (let i = 0; i < 5; i++) ndF(g, ["#8a2a2a", "#2a5a8a", "#3a6a2a", "#8a6a2a", "#5a3a6a"][i], 30 + i * 6, 40 + (i % 2) * 2, 5, 18 - (i % 2) * 2); ndF(g, "#3a2414", 26, 58, 40, 3);
  ndxLamp(g, 204, 126, f, "candle");
  ndxCot(g, 18, 136, ["#2a3a6a", "#3a4c88", "#1a2448"], f);
  ndxMotes(g, f, 180, 40, 170, 160, "#d8dcff", 20);
}
ndWake = function (g, f, S) {
  try {
    if (S === ND_CAMP) return ndxWakeIsland(g, f, S);
    if (S === ND_FAIR8) return ndxWakeDome(g, f, S);
    return ndxWakeShelter(g, f, S);
  } catch (e) { console.error("wake", e); }
};
/* ---------------- DREAMS: Seekers that creep like Seekers ---------------- */
ndSeeker = function (g, x, y, face, f, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  const p = (f / 46) % 1, TAU = Math.PI * 2, D = "#140f1a", L = "#3a2e48", sk = (u) => Math.sin(u * TAU);
  /* hips low, the body pitched forward, head thrust out */
  const hipX = x - face * 3, hipY = y - 25 + Math.abs(sk(p * 2)) * 0.8, shX = hipX + face * 14, shY = hipY - 15, hx = shX + face * 9, hy = shY - 6;
  g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(x, y + 1, 16, 2.4, 0, 0, 7); g.fill();
  const limb = (ax, ay, bx, by, cx, cy, w) => { g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = D; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.stroke(); g.strokeStyle = L; g.lineWidth = 1; g.beginPath(); g.moveTo(ax - 0.8, ay - 0.8); g.lineTo(bx - 0.8, by - 0.8); g.lineTo(cx - 0.8, cy - 0.8); g.stroke(); };
  /* legs: slow, high steps on the toes */
  for (let L2 = 1; L2 >= 0; L2--) { const u = (p + L2 * 0.5) % 1, lift = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) * 9 : 0, fx = x + face * (u < 0.4 ? -8 + u / 0.4 * 16 : 8 - (u - 0.4) / 0.6 * 16), fy = y - lift;
    const kx = (hipX + fx) / 2 + face * 7, ky = (hipY + fy) / 2 - 4; g.globalAlpha = a * (L2 ? 0.7 : 1); limb(hipX, hipY, kx, ky, fx, fy - 2, 4.5); g.fillStyle = D; g.fillRect(Math.round(fx - 1 + face * 2), Math.round(fy - 2), 4, 2); }
  g.globalAlpha = a;
  /* torso */
  g.strokeStyle = D; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(hipX, hipY); g.quadraticCurveTo(hipX + face * 4, shY - 2, shX, shY); g.stroke();
  g.strokeStyle = L; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hipX - 2, hipY - 3); g.quadraticCurveTo(hipX + face * 2, shY - 5, shX - 1, shY - 4); g.stroke();
  /* long arms feeling ahead, fingers splayed */
  for (let A = 1; A >= 0; A--) { const u = (p + A * 0.5) % 1, reach = 0.5 + 0.5 * sk(u), hxA = shX + face * (16 + reach * 8), hyA = shY + 10 - reach * 6 + (A ? 2 : 0);
    const ex = shX + face * 8, ey = shY + 10; g.globalAlpha = a * (A ? 0.7 : 1); limb(shX, shY, ex, ey, hxA, hyA, 3.4);
    g.strokeStyle = D; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(hxA, hyA); g.lineTo(hxA + face * 5, hyA + k * 2.4 + 1); g.stroke(); } }
  g.globalAlpha = a;
  /* the pale brain head, no eyes */
  g.fillStyle = "#d898a0"; g.beginPath(); g.ellipse(hx, hy, 10, 12, face * 0.5, 0, 7); g.fill(); g.fillStyle = "#b8707c"; g.beginPath(); g.ellipse(hx - face * 1, hy + 4, 9, 7, face * 0.5, 0, Math.PI); g.fill();
  g.strokeStyle = "#7a3a48"; g.lineWidth = 0.9; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(hx - 8, hy - 8 + k * 4); g.quadraticCurveTo(hx - 2, hy - 11 + k * 4 + (k % 2 ? 3 : -2), hx + 8, hy - 8 + k * 4); g.stroke(); }
  g.beginPath(); g.moveTo(hx - face * 1, hy - 12); g.lineTo(hx + face * 1, hy + 10); g.stroke();
  ndF(g, "#2a0a14", hx + face * 4 - 3, hy + 7, 6, f % 16 < 8 ? 2 : 1);
  /* clicks: echolocation arcs, and the head cocks to listen */
  if (f % 40 < 20) { g.strokeStyle = "rgba(200,150,255,.7)"; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(hx + face * 8, hy + 2, k * 7 + (f % 20) / 2, face > 0 ? -0.7 : Math.PI - 0.7, face > 0 ? 0.7 : Math.PI + 0.7); g.stroke(); } }
  g.restore();
};
/* ---------------- DREAMS: light while you're in them ---------------- */
function ndxDreamLight(g, f, warm) {
  const col = warm ? "255,236,190" : "190,200,255";
  for (let k = 0; k < 3; k++) { const x = 40 + k * 70 + Math.sin(f / 200 + k) * 10; g.fillStyle = "rgba(" + col + ",0.05)"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, 0); g.lineTo(x + 110, 216); g.lineTo(x + 60, 216); g.fill(); }
  for (let i = 0; i < 16; i++) { const k = ndR(i, 101), u = (f * (0.1 + k * 0.15) + i * 41) % 230, xx = ndR(i, 102) * 384 + Math.sin((f + i * 80) / 90) * 8, yy = 216 - u, r = 1 + k * 2.4;
    g.fillStyle = "rgba(" + col + "," + (0.05 + 0.08 * Math.abs(Math.sin(f / 50 + i))) + ")"; g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); }
}
function ndxStringLights(g, f, grey) {
  for (const [x0, x1, y, sag] of [[-10, 170, 62, 18], [170, 394, 58, 22]]) {
    g.strokeStyle = "#2a2018"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); g.stroke();
    for (let i = 1; i < 14; i++) { const t = i / 14, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t) + 2, on = grey < 0.4 && ((f >> 4) + i) % 5 !== 0, c = ["255,220,120", "255,140,120", "160,220,255"][i % 3];
      ndF(g, "#3a3020", x - 0.5, yy - 2, 1, 2); ndF(g, on ? "rgb(" + c + ")" : "#4a4a4a", x - 1.5, yy, 3, 3); if (on) ndGlow(g, x, yy + 1.5, 8, c, 0.35); }
  }
}
for (const S of [ND_FAIR, ND_CAMP, ND_FAIR8]) {
  const _sc = S.scene;
  S.scene = function (g, f, D) {
    _sc.apply(this, arguments);
    if (arcOff()) return;
    try {
      if (S === ND_FAIR && f < 1000) ndxStringLights(g, f, 0);
      if (S === ND_FAIR && f >= 1640) ndxStringLights(g, f, 1);
      const dark = S === ND_FAIR ? f > 1500 : S === ND_CAMP ? f > 1500 : f > 1480;
      if (!dark) ndxDreamLight(g, f, S !== ND_CAMP);
      else { for (let i = 0; i < 4; i++) { const x = ((f * 0.3 + i * 110) % 500) - 60; g.fillStyle = "rgba(20,24,40,.12)"; g.beginPath(); g.ellipse(x, 196 - (i % 2) * 6, 70, 9, 0, 0, 7); g.fill(); } }
    } catch (e) {}
  };
}
window.__evoEVX = { EVX };
