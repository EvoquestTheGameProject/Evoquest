/* ======================= THE FLOODED UNDERPASS: WATER THAT SITS IN THE CHANNEL, NOT A FLOATING BOX =======================
   The base game drew the flood as one flat translucent box with a hard vertical edge in mid-air, hanging above the floor
   and running below it. Now:
   * a steel FLOOD SHUTTER in a frame holds the water back (it is why the player stops at the landing): header beam, two posts,
     a rusty ribbed slab with rivets and hazard stripes, a trickle at its foot and a puddle in front of it. When the pump has
     drained the channel the slab lifts into the header (the way is open exactly when the old wall let you through);
   * the water is a body that fills the channel from the floor up to a moving surface: depth shading from teal to near
     black, two crossing wave layers, foam at the shutter, shimmering reflections of the ceiling lamps, caustic glints,
     and a few bobbing scraps. It stops at the floor, so nothing hangs below the walkway.
   The rest of the room is unchanged: the base draws the room with the water level held at 0 for that one call, then this draws
   the water over it. */
const UP_ST = { c: 1, t: 0 };
function upFlood(n) {
  const g = C2_FLOOR, T = CR.t, wl = n.wl, G0 = HB_UP_LAND, W = HB_UP_W, on = wl > 0.05;
  UP_ST.c = Math.max(0, Math.min(1, UP_ST.c + (on ? 0.03 : -0.02)));
  const c = UP_ST.c, hy = 11, top = 16, yb = top + (g - top) * c;
  if (G0 > camX - 40 && G0 < camX + 230) {
    /* frame: header beam with bolts, two posts */
    fill("#10141a", G0 - 6, hy - 1, 18, 7); fill("#3a424c", G0 - 6, hy, 18, 5); fill("#5a6672", G0 - 6, hy, 18, 1); fill("#262c34", G0 - 6, hy + 4, 18, 1);
    for (const bx of [G0 - 4, G0, G0 + 4, G0 + 8]) { fill("#8a96a2", bx, hy + 2, 1, 1); fill("#1a1e24", bx + 1, hy + 3, 1, 1); }
    for (const px of [G0 - 4, G0 + 7]) { fill("#10141a", px - 0.5, top, 3, g - top + 1); fill("#47505c", px, top, 2, g - top); fill("#6a7682", px, top, 0.6, g - top); fill("#2a3038", px + 1.4, top, 0.6, g - top); }
    /* the slab: rusty steel, ribs, rivets, hazard stripes at the bottom edge */
    if (yb > top + 0.5) {
      const sx = G0, sw = 4;
      fill("#0c0a08", sx - 0.5, top, sw + 1, yb - top + 0.5); fill("#6a4a34", sx, top, sw, yb - top);
      for (let y = top + 5; y < yb - 1; y += 6) { fill("#8a6444", sx, y, sw, 0.7); fill("#4a3022", sx, y + 0.7, sw, 0.5); }
      for (let y = top + 2; y < yb - 3; y += 6) fill("#c8a070", sx + 1, y, 0.6, 0.6);
      fill("#8a2a1a", sx + 2.6, top, 0.8, yb - top); /* rust streak */
      for (let k = 0; k < 4; k++) fill(k & 1 ? "#10100c" : "#e8c030", sx, yb - 4 + k, sw, 1);
      if (c < 0.98) fill("#1a1e24", G0 - 1, top, 6, 0.6);
    }
    /* what leaks past the foot of a closed shutter */
    if (c > 0.9 && on) {
      for (let k = 0; k < 3; k++) { const dy = ((T * 0.5 + k * 7) % 12); fill("rgba(150,225,235,.7)", G0 - 2.5 - k * 0.2, g - 12 + dy, 0.6, 1.2); }
      fill("rgba(90,170,180,.4)", G0 - 30, g - 0.2, 28, 0.9); fill("rgba(200,245,240,.35)", G0 - 24 + (T % 20) * 0.2, g - 0.4, 6, 0.5);
    }
  }
  if (wl > 0.01) {
    const wy = g + 1 - 26 * wl, x0 = Math.max(G0 + 5, Math.floor(camX) - 2), x1 = Math.min(W, Math.ceil(camX) + 198);
    if (x1 > x0) {
      const gr = ctx.createLinearGradient(0, wy, 0, g + 1);
      gr.addColorStop(0, "rgba(70,160,160,.62)"); gr.addColorStop(0.3, "rgba(30,100,108,.76)"); gr.addColorStop(1, "rgba(6,28,36,.92)");
      ctx.fillStyle = gr; ctx.fillRect(x0, Math.round(wy * 2) / 2 + 0.5, x1 - x0, g + 1 - wy - 0.5);
      fill("rgba(4,14,20,.45)", x0, g - 1.6, x1 - x0, 2.6); /* the dark at the bottom of the channel */
      /* the surface: two wave layers; each column has a bright crest and a bit of body above the mean level */
      for (let x = x0; x < x1; x++) {
        const ys = wy + Math.sin(T / 10 + x * 0.45) * 0.5 + Math.sin(T / 23 - x * 0.13) * 0.45;
        if (ys < wy + 0.5) fill("rgba(60,140,150,.62)", x, ys, 1, wy + 0.5 - ys);
        fill("rgba(205,245,236," + (0.38 + 0.2 * Math.sin(x * 0.7 + T / 7)).toFixed(2) + ")", x, ys, 1, 0.7);
      }
      /* the ceiling lamps shimmer on it */
      for (const lx of [200, 440, 680]) if (lx > x0 - 10 && lx < x1 + 10) for (let k = 0; k < 6; k++) { const yy = wy + 2 + k * 3.2; if (yy < g - 2) fill("rgba(225,255,245," + (0.2 + 0.1 * Math.sin(T / 9 + k * 1.7)).toFixed(2) + ")", lx - 4 + k * 0.4 + Math.sin(T / 12 + k) * 1.4, yy, 8 - k, 0.8); }
      /* caustic glints drifting across the depth */
      const span = Math.max(1, x1 - x0), dep = Math.max(1, g - wy - 5);
      for (let i = 0; i < 46; i++) { const gx = x0 + ((i * 37 + T * 0.35) % span), gy = wy + 3 + ((i * 13) % dep); fill("rgba(170,235,225," + (0.1 + 0.1 * ((i + (T >> 3)) % 3)).toFixed(2) + ")", gx, gy, 1, 0.6); }
      /* foam where it presses on the shutter, and a few scraps riding the surface */
      if (G0 + 5 >= x0 - 1) for (let k = 0; k < 8; k++) fill("rgba(235,252,247," + (0.5 - k * 0.05).toFixed(2) + ")", G0 + 5 + k * 1.3, wy - 0.6 + Math.sin(T / 5 + k) * 0.5, 1.2, 0.9);
      if (wl > 0.3) for (const bx of [300, 560, 740]) { const px = bx + Math.sin(T / 60 + bx) * 6; if (px > x0 && px < x1) { const bob = Math.sin(T / 14 + bx) * 0.5; fill("#1a120a", px, wy - 1 + bob, 6, 1.3); fill("#5a4028", px, wy - 1.4 + bob, 6, 0.5); } }
    }
  }
}
{
  const d = CR_R.hbUnder, _bk = d.back;
  d.back = function () {
    const n = hbUpN(), real = n.wl; let r;
    n.wl = 0;
    try { r = _bk ? _bk.apply(this, arguments) : undefined; } finally { n.wl = real; }
    try { upFlood(n); } catch (e) { console.error("flood", e); }
    return r;
  };
}
window.__evoUP = { UP_ST, upFlood };
