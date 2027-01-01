/* ======================= HAPPY NEW YEAR: THE HOME SCREEN =======================
   * A clean sign beside the title (under it on tall phones): "Happy" in gold script with a moving shine, NEW YEAR in neon
     letters that switch on one by one and then ripple through the colours.
   * TWO THEMES, switched only with the THEME button (the choice is remembered): Snowy Peaks (a lit-up mountain village by a
     frozen lake: aurora, a night train on a viaduct, a cable car, skaters, reindeer, a decorated tree, drifting snow) and the
     original Lab, unchanged, with steam, rising bubbles, dust in the lamp light and glints added on top.
   * Fireworks open in the clear sky at the sides, BEHIND the buildings, never on top of the title or buttons. Rockets and
     bursts have soft sounds (made in code, no recordings), silent when the game is muted.
   * No screen flashes, fewer than two bursts a second. With "reduce motion" on, nothing flies: bursts bloom and fade in
     place and the scenes only breathe. */
const NY = { ps: [], rk: [], next: 0, last: 0, bursts: 0, cv: null, g: null, W: 0, H: 0, px: 4, i: 0, lit: null, mx: 0, px0: 0, fade: 0, to: -1, S: null, t: 0, frames: 0 };
const NY_COL = [["#ffd84a", "#fff6c8"], ["#ff5a9a", "#ffd0e4"], ["#4ad8ff", "#e0fbff"], ["#7ae86a", "#eaffdc"], ["#ff8a3a", "#ffe6b8"], ["#b088ff", "#efe4ff"]];
const nyRM = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function nyHome() { const gm = document.getElementById("gm"), cut = document.getElementById("cut"); return document.body.classList.contains("go") && gm && gm.hidden && cut && cut.hidden && !document.hidden; }
const nyCv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const nyHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function nyRnd(seed) { let s = seed; return () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }
const NY_BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/* a dithered pixel-art gradient */
function nyGrad(g, W, y0, y1, cols) {
  const h = Math.max(1, y1 - y0), im = g.createImageData(W, h), C = cols.map(nyHex), n = 5 * (C.length - 1), pal = [];
  for (let i = 0; i <= n; i++) { const p = i / n * (C.length - 1), a = Math.min(C.length - 2, p | 0), f = p - a; pal.push(C[a].map((v, k) => v + (C[a + 1][k] - v) * f)); }
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const v = y / h * n, q = Math.min(n, (v | 0) + ((v % 1) * 16 > NY_BAY[(y & 3) * 4 + (x & 3)] ? 1 : 0)), c = pal[q], o = 4 * (y * W + x); im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255; }
  g.putImageData(im, 0, y0);
}
const nyF = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function nyDisc(g, c, x, y, r) { g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); g.fillRect(x - w, y + j, 2 * w + 1, 1); } }
function nyGlow(g, x, y, r, rgb, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(" + rgb + "," + a + ")"); q.addColorStop(1, "rgba(" + rgb + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function nyStars(R, W, H, n) { const o = []; for (let i = 0; i < n; i++) o.push([(R() * W) | 0, (R() * H) | 0, R() * 6.28, 0.6 + R() * 1.6]); return o; }
/* smooth 2D noise, and a small sprite painter (one letter = one pixel colour) */
function nyN(x, y) { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, h = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); }, f = u * u * (3 - 2 * u), k = v * v * (3 - 2 * v); return (h(a, b) * (1 - f) + h(a + 1, b) * f) * (1 - k) + (h(a, b + 1) * (1 - f) + h(a + 1, b + 1) * f) * k; }
const nySpr = (g, rows, pal, x, y, flip) => { x = Math.round(x); y = Math.round(y); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) { g.fillStyle = c; g.fillRect(flip ? x + r.length - 1 - i : x + i, y + j, 1, 1); } } }); };
/* a mountain range: each peak has a wandering spine, a moonlit side and a shaded side, rock showing through the snow, haze at the foot */
function nyRange(g, W, H, base, peaks, pal, haze, seed) {
  const C = pal.map(nyHex), Z = nyHex(haze), top = [], own = [];
  for (let x = 0; x < W; x++) { let m = 1e9, o = 0; peaks.forEach((p, i) => { const d = Math.abs(x - p[0]), y = p[1] + d * p[2] * (0.75 + 0.5 * nyN(d / 17 + seed, i)) + (nyN(x / 5, seed + i) - 0.5) * 7 * Math.min(1, d / 6) + (nyN(x / 2, seed) - 0.5) * 2; if (y < m) { m = y; o = i; } }); top[x] = Math.round(m); own[x] = o; }
  const y0 = Math.max(0, Math.min(...top)), h = base - y0; if (h < 1) return; const im = g.getImageData(0, y0, W, h), d = im.data;
  for (let x = 0; x < W; x++) for (let y = Math.max(y0, top[x]); y < base; y++) {
    const p = peaks[own[x]], dep = y - top[x], e = (y - p[1]) / Math.max(1, base - p[1]), sp = p[0] + (nyN(y / 9, seed + own[x] * 7) - 0.5) * (6 + e * 26), side = x < sp ? 1 : -1, r = nyN((x + side * y * 0.55) / 6, y / 15 + seed), q = nyN((x - side * y * 0.5) / 3.2, y / 7 + seed * 3), b = NY_BAY[(y & 3) * 4 + (x & 3)] / 16;
    let k = side > 0 ? (r > 0.3 + b * 0.18 ? 0 : 1) : (r > 0.58 + b * 0.2 ? 1 : 2); if (dep > 2 && q * 0.75 + r * 0.25 > 0.9 - e * 0.52 + b * 0.07) k = side > 0 ? 3 : 4; if (dep < 1) k = 0;
    const f = Math.max(0, e - 0.35) * 1.15 > b * 0.5 + 0.18 ? Math.min(0.85, Math.round(e * 5) / 5) : 0, o = 4 * ((y - y0) * W + x); for (let c = 0; c < 3; c++) d[o + c] = C[k][c] + (Z[c] - C[k][c]) * f; d[o + 3] = 255;
  }
  g.putImageData(im, 0, y0);
}
/* a snowy pine: layered boughs, snow on the left of every layer */
function nyPine(g, x, y, h, dark) {
  const c = dark ? ["#061a26", "#0a2634", "#7fa6c6", "#b8d6ec"] : ["#0b3038", "#15504c", "#bcdcf0", "#f4fbff"]; x = Math.round(x); y = Math.round(y); nyF(g, "#33211d", x - 1, y - Math.ceil(h * 0.1), h > 30 ? 3 : 2, Math.ceil(h * 0.1) + 1);
  const n = Math.max(3, Math.round(h / 7)); for (let k = 0; k < n; k++) { const y1 = y - h * 0.08 - (n - 1 - k) * h * 0.92 / n, t = h * 0.92 / n * 1.55, w = h * (0.06 + 0.24 * (k + 1) / n); for (let j = 0; j < t; j++) { const q = Math.pow(j / t, 1.25), l = Math.round(w * q + ((j * 7 + k * 5) % 3) * 0.5), yy = Math.round(y1 - t + j); nyF(g, c[0], x - l, yy, 2 * l + 1, 1); nyF(g, c[1], x - l, yy, l, 1); if (j > t * 0.45 && l > 1) { nyF(g, c[3], x - l, yy, Math.max(1, l * 0.45), 1); if (j > t * 0.72) nyF(g, c[2], x - l * 0.3, yy, l * 0.55, 1); } } for (let m = -w; m < w; m += 3) nyF(g, c[m < 0 ? 3 : 2], x + m, y1, 1, 1 + (Math.abs(m | 0) % 2)); }
  nyF(g, c[3], x, y - h - 1, 1, 2);
}
const NY_DEER = [["..b.b.........", "..bb..........", ".nnn..........", ".nknn.........", "..nnnnnnnnnw..", "...nnnnnnnnn..", "...nlnnnnlnn..", "...n.n..n.n...", "...n.n..n.n...", "...k.k..k.k..."], ["..............", "..............", "..............", "....nnnnnnnw..", "...nnnnnnnnn..", "b.nnnlnnnlnn..", "bbnn.n..n.n...", ".nknn.n.n.n...", ".nnn.n..n.n...", ".....k..k.k..."]], NY_DP = { n: "#8a5a3c", l: "#b98a62", b: "#d8b48a", k: "#22140f", w: "#fff6e8" };
const NY_SK = [["..hh...", "..ff...", ".ssss..", "s.cc.s.", "..cc..s", "..pp...", ".p..p..", "p....p.", "kk....k"], ["..hh...", "..ff...", "sssss..", "..cc.s.", "..cc...", "..pp...", "..ppp..", "..p..pp", ".kkk..k"]];
const NY_BULB = ["#ff5a6a", "#ffd84a", "#5aff9a", "#5ac8ff", "#ff8ae0"];
const NY_TH = [
  { id: "snow", name: "Snowy Peaks",
    make(W, H) {
      const R = nyRnd(31), tall = W < H, hz = Math.round(H * (tall ? 0.6 : 0.63)), ice = Math.round(H * 0.79), P = 5, back = nyCv(W, H), far = nyCv(W + 2 * P, H), front = nyCv(W, H), fore = nyCv(W, H), b = back.getContext("2d"), m = far.getContext("2d"), f = front.getContext("2d"), q = fore.getContext("2d");
      const S = { hz, ice, P, back, far, front, fore, glow: [], win: [], bulb: [], smoke: [], stars: nyStars(R, W, hz * 0.75, Math.round(W * hz / 260)), flk: [], sky: [], spark: [] };
      /* sky and a big moon */
      nyGrad(b, W, 0, hz + 8, ["#030818", "#071a3c", "#0f3a60", "#1f6478", "#4fa0a0", "#a8d8c8"]);
      const mx = Math.round(W * 0.5), my = Math.round(H * (tall ? 0.42 : 0.47)), mr = Math.round(Math.min(W, H) * 0.075); S.moon = [mx, my, mr]; nyGlow(b, mx, my, mr * 4, "200,240,255", 0.32); nyDisc(b, "#cfe6ee", mx, my, mr); nyDisc(b, "#f4fcff", mx - 1, my - 1, mr - 2); [[-0.4, -0.2, 0.2], [0.25, -0.45, 0.13], [0.35, 0.25, 0.24], [-0.25, 0.45, 0.14]].forEach(([x, y, r]) => nyDisc(b, "#d4e8f0", Math.round(mx + x * mr), Math.round(my + y * mr), Math.max(1, Math.round(r * mr))));
      /* three ranges, each nearer one darker and sharper */
      const pk = (l) => l.map(([x, y, k]) => [x * (W + 2 * P), y * H, k * H / W * (tall ? 1.1 : 1.75)]);
      nyRange(m, W + 2 * P, H, hz + 6, pk([[0.02, 0.5, 0.8], [0.14, 0.43, 0.9], [0.34, 0.47, 0.8], [0.63, 0.5, 0.8], [0.79, 0.41, 0.9], [0.95, 0.47, 0.8]]), ["#6f9fc0", "#5a8ab0", "#447299", "#386288", "#2e5478"], "#5a9aaa", 3);
      nyRange(m, W + 2 * P, H, hz + 8, pk([[0.07, 0.46, 1.15], [0.23, 0.42, 1.25], [0.43, 0.57, 1], [0.58, 0.58, 1], [0.72, 0.47, 1.2], [0.88, 0.4, 1.25], [1.01, 0.5, 1]]), ["#c4def2", "#8fb6da", "#4f79ac", "#2a4a76", "#1b3459"], "#3f7892", 11);
      /* a band of far forest in the mist */
      for (let x = 0; x < W; x += 2) { const h = 4 + nyN(x / 9, 5) * 9; for (let k = 0; k < h; k++) nyF(f, k < h * 0.35 ? "#4a8296" : "#235068", x - (k * 0.28 | 0), hz + 6 - h + k, 1 + 2 * (k * 0.28 | 0), 1); }
      /* the railway viaduct */
      const vy = S.vy = hz + 1; nyF(f, "#8fb0c8", 0, vy, W, 1); nyF(f, "#4a5f7e", 0, vy + 1, W, 3); nyF(f, "#35486a", 0, vy + 3, W, 1); for (let x = 3; x < W; x += 16) { nyF(f, "#4a5f7e", x, vy + 4, 4, 13); nyF(f, "#6a83a4", x, vy + 4, 1, 13); for (let k = 0; k < 4; k++) { nyF(f, "#3f5474", x + 4, vy + 4 + k, 3 - k, 1); nyF(f, "#3f5474", x + 13 + k, vy + 4 + k, 3 - k, 1); } }
      /* the snowfield */
      const gy = (x) => hz + 13 + Math.round(4 * Math.sin(x / 31 + 0.6) + 2 * Math.sin(x / 12 + 1) - 5 * Math.pow(Math.abs(x / W - 0.5) * 2, 2)); { const t = nyCv(W, H), z = t.getContext("2d"); nyGrad(z, W, hz, ice + 4, ["#f2fbff", "#c8e2f4", "#93b9de", "#6690c0"]); for (let x = 0; x < W; x++) { f.drawImage(t, x, gy(x), 1, ice + 4 - gy(x), x, gy(x), 1, ice + 4 - gy(x)); nyF(f, "#ffffff", x, gy(x), 1, 1); } for (let k = 0; k < W * 0.5; k++) { const x = R() * W, y = gy(x | 0) + 3 + R() * (ice - gy(x | 0) - 4); nyF(f, R() < 0.5 ? "#ffffff" : "#7fa8d2", x, y, 2 + R() * 5, 1); } for (let k = 0; k < W / 9; k++) { const x = R() * W | 0; S.spark.push([x, gy(x) + 2 + R() * (ice - gy(x) - 3) | 0, R() * 6.3]); } }
      for (let k = 0; k < W / 13; k++) { const x = R() * W; if (Math.abs(x / W - 0.5) > 0.12) nyPine(f, x, gy(x | 0) + 2, 9 + R() * 9, R() < 0.5); }
      const cabin = (x, y, w, h, wall, side) => {
        x = Math.round(x); y = Math.round(y); const sh = { a: ["#6e4028", "#4e2b1c", "#8a5434"], b: ["#7a2f34", "#571f28", "#964248"], c: ["#4a5a78", "#34425c", "#62769a"] }[wall]; nyF(f, "#7ea4cc", x - 3, y, w + 9, 2); nyF(f, sh[0], x, y - h, w, h); for (let k = 2; k < h; k += 3) { nyF(f, sh[1], x, y - h + k, w, 1); nyF(f, sh[2], x, y - h + k + 1, w, 1); } nyF(f, sh[2], x, y - h, 1, h); nyF(f, sh[1], x + w - 2, y - h, 2, h);
        const rh = Math.round(w * 0.46); for (let k = 0; k < rh; k++) { const l = Math.round((w / 2 + 4) * (1 - k / rh)); nyF(f, k < 2 ? "#a8cbe8" : "#dcefff", x + w / 2 - l, y - h - k, 2 * l, 1); nyF(f, "#ffffff", x + w / 2 - l, y - h - k, l, 1); nyF(f, "#9dc2e2", x + w / 2 + l - 2, y - h - k, 2, 1); } for (let k = -3; k < w + 3; k += 2) nyF(f, "#eaf7ff", x + k, y - h + 1, 1, 1 + ((k * 5 + 21) % 3));
        const cx = side ? x + 4 : x + w - 8; nyF(f, "#7a4a3c", cx, y - h - rh + 1, 4, rh - 3); nyF(f, "#56312a", cx + 3, y - h - rh + 1, 1, rh - 3); nyF(f, "#ffffff", cx - 1, y - h - rh - 1, 6, 2); S.smoke.push([cx + 2, y - h - rh - 2]);
        const dx = x + Math.round(w * 0.42); nyF(f, "#2a160f", dx, y - 9, 6, 9); nyF(f, "#5a3320", dx + 1, y - 8, 4, 8); nyDisc(f, "#2f8f5a", dx + 2, y - 5, 1); nyF(f, "#ff5a6a", dx + 2, y - 4, 1, 1); nyF(f, "#ffe9a8", dx + 4, y - 3, 1, 1);
        [x + 3, x + w - 9].forEach((a) => { nyF(f, "#2a160f", a - 1, y - h + 4, 8, 7); S.win.push([a, y - h + 5, 6, 5, R() * 6]); nyF(f, "#ffffff", a - 1, y - h + 11, 8, 1); }); S.glow.push([x + w / 2, y - 4, w * 0.95]); for (let k = -2, i = 0; k < w + 3; k += 4, i++) S.bulb.push([x + k, y - h + 2 + (i % 2), i, R() * 6]);
      };
      /* village on the left: church, two cabins */
      const u = tall ? 0.72 : 1, lx = W * (tall ? 0.02 : 0.05); if (!tall) { const cx = Math.round(W * 0.265), y = gy(cx) + 4; nyF(f, "#7ea4cc", cx - 7, y, 34, 2); nyF(f, "#c6d6e6", cx + 5, y - 13, 18, 13); nyF(f, "#9db4cc", cx + 21, y - 13, 2, 13); for (let k = 0; k < 9; k++) { nyF(f, "#ffffff", cx + 3 + k, y - 13 - k, 22 - k * 2, 1); nyF(f, "#a8cbe8", cx + 22 - k, y - 13 - k, 2, 1); } nyF(f, "#d8e6f2", cx - 4, y - 24, 10, 24); nyF(f, "#9db4cc", cx + 4, y - 24, 2, 24); for (let k = 0; k < 13; k++) { const l = Math.round(6 * (1 - k / 13)); nyF(f, "#3f5f8a", cx + 1 - l, y - 24 - k, 2 * l, 1); nyF(f, "#ffffff", cx + 1 - l, y - 24 - k, l, 1); } nyF(f, "#ffd84a", cx, y - 41, 1, 5); nyF(f, "#ffd84a", cx - 1, y - 40, 3, 1); S.win.push([cx - 1, y - 20, 4, 5, 1], [cx + 9, y - 9, 3, 6, 2], [cx + 15, y - 9, 3, 6, 3]); nyF(f, "#3a2418", cx - 1, y - 7, 4, 7); S.glow.push([cx + 10, y - 5, 22]); }
      cabin(lx, gy(lx | 0) + 9, Math.round(38 * u), 16, "a", 0); if (!tall) cabin(W * 0.165, gy(W * 0.17 | 0) + 6, 28, 13, "b", 1); cabin(W * (tall ? 0.72 : 0.895), gy(W * 0.9 | 0) + 6, 28, 13, "c", 1);
      /* the decorated tree, the snowman, a lamp post */
      const tx = S.tx = Math.round(W * (tall ? 0.6 : 0.765)), th = S.th = Math.round(tall ? 40 : 50), ty = S.ty = gy(tx) + 11; nyF(f, "#7ea4cc", tx - 14, ty, 32, 2); nyPine(f, tx, ty, th, false); for (let k = 0; k < 30; k++) { const v = k / 30, w = th * 0.26 * v; S.bulb.push([tx + Math.round(Math.sin(k * 1.35) * w), Math.round(ty - 5 - (1 - v) * (th - 11)), k, k * 0.5]); } S.glow.push([tx, ty - th * 0.4, th * 0.7]);
      const sx = S.sx = Math.round(W * (tall ? 0.4 : 0.7)), sy = S.sy = gy(sx) + 13; nyF(f, "#7ea4cc", sx - 6, sy + 1, 17, 2); nyDisc(f, "#a9cbe8", sx + 1, sy - 4, 6); nyDisc(f, "#ffffff", sx, sy - 5, 5); nyDisc(f, "#b9d6ee", sx + 1, sy - 13, 4); nyDisc(f, "#ffffff", sx, sy - 13, 3); nyF(f, "#1a2238", sx - 5, sy - 17, 11, 1); nyF(f, "#26304c", sx - 3, sy - 22, 7, 5); nyF(f, "#e0485a", sx - 3, sy - 18, 7, 1); nyF(f, "#1a2238", sx - 2, sy - 14, 1, 1); nyF(f, "#1a2238", sx + 1, sy - 14, 1, 1); nyF(f, "#ff8a3a", sx, sy - 13, 4, 1); nyF(f, "#e0485a", sx - 4, sy - 10, 9, 2); nyF(f, "#b83248", sx + 2, sy - 9, 2, 6); nyF(f, "#1a2238", sx, sy - 6, 1, 1); nyF(f, "#1a2238", sx, sy - 3, 1, 1); nyF(f, "#5a3a2a", sx - 10, sy - 9, 5, 1); nyF(f, "#5a3a2a", sx - 11, sy - 11, 1, 3);
      if (!tall) [0.335, 0.66].forEach((p) => { const x = Math.round(W * p), y = gy(x) + 9; nyF(f, "#1c2740", x, y - 19, 1, 19); nyF(f, "#1c2740", x - 1, y, 3, 1); nyF(f, "#1c2740", x - 2, y - 24, 5, 1); nyF(f, "#ffffff", x - 2, y - 25, 5, 1); S.win.push([x - 1, y - 23, 3, 4, p * 9]); S.glow.push([x, y - 20, 17]); });
      S.deer = tall ? [] : [[W * 0.83, gy(W * 0.83 | 0) + 6, 0, 1], [W * 0.862, gy(W * 0.862 | 0) + 11, 3, 0]];
      /* the cable car runs up to the right-hand peak */
      if (!tall) { S.cab = [W * 1.02, hz + 2, W * 0.79, H * 0.445]; f.fillStyle = "#16263e"; for (let k = 0; k <= 200; k++) { const p = k / 200; f.fillRect(Math.round(S.cab[0] + (S.cab[2] - S.cab[0]) * p), Math.round(S.cab[1] + (S.cab[3] - S.cab[1]) * p + Math.sin(p * 3.14) * 5), 1, 1); } nyF(f, "#26385a", S.cab[2] - 4, S.cab[3] - 2, 7, 7); nyF(f, "#ffffff", S.cab[2] - 5, S.cab[3] - 4, 9, 2); S.win.push([Math.round(S.cab[2] - 2), Math.round(S.cab[3] + 1), 3, 2, 4]); }
      /* the near shore and dark framing pines */
      const sh = (x) => ice + Math.round(2 * Math.sin(x / 19) + 1.5 * Math.sin(x / 7)); for (let x = 0; x < W; x++) { nyF(q, "#e8f6ff", x, ice - 3, 1, sh(x) - ice + 4); nyF(q, "#86acd4", x, sh(x) + 1, 1, 1); const e = Math.abs(x / W - 0.5) * 2, c = H - Math.round(Math.pow(Math.max(0, e - 0.5) * 2, 1.5) * H * 0.1 + nyN(x / 8, 3) * 2); if (e > 0.52) { nyF(q, "#dff0ff", x, c, 1, 2); nyF(q, "#9cc0e4", x, c + 2, 1, 4); nyF(q, "#5f86ba", x, c + 6, 1, H); } }
      for (let k = 0; k < 9; k++) { const x = R() * W, y = ice + 8 + R() * (H - ice - 12); for (let j = 0, xx = x, yy = y; j < 12; j++) { nyF(q, "rgba(235,250,255,.35)", xx, yy, 2, 1); xx += 2; yy += R() < 0.4 ? (k & 1 ? 1 : -1) : 0; } }
      const big = Math.round(H * (tall ? 0.17 : 0.36)); S.big = [[0.015, 1], [0.105, 0.68], [0.985, 1.04], [0.9, 0.62]].filter((_, i) => !tall || !(i & 1)).map(([x, k], i) => { const h = Math.round(big * k), w = Math.round(h * 0.68), c = nyCv(w, h + 6); nyPine(c.getContext("2d"), w >> 1, h + 3, h - 2, true); return [c, Math.round(x * W - w / 2), Math.round(H - h - (tall ? 8 : 4) + (k < 0.9 ? 6 : 2)), i * 1.7]; });
      const n = Math.round(W * H / 420); for (let i = 0; i < n; i++) { const z = i / n; S.flk.push([R() * W, R() * H, z, R() * 6.3]); }
      /* aurora curtains are one-pixel colour columns, stretched and swayed */
      S.cur = [["90,255,180", "60,220,200"], ["90,220,255", "120,120,255"], ["200,130,255", "255,110,190"]].map(([a, d]) => { const c = nyCv(1, 48), g = c.getContext("2d"), z = g.createLinearGradient(0, 0, 0, 48); z.addColorStop(0, "rgba(" + d + ",0)"); z.addColorStop(0.5, "rgba(" + d + ",.35)"); z.addColorStop(0.88, "rgba(" + a + ",.95)"); z.addColorStop(1, "rgba(" + a + ",0)"); g.fillStyle = z; g.fillRect(0, 0, 1, 48); return c; });
      return S;
    },
    mid(g, S, W, H, t) {
      g.globalCompositeOperation = "lighter";
      S.cur.forEach((c, k) => { for (let x = 0; x < W; x += 2) { const y = H * (0.27 + 0.055 * k) + Math.sin(x / 47 + t * 0.22 + k * 2.1) * H * 0.06 + Math.sin(x / 17 - t * 0.37 + k) * 4, ray = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.sin(x / 11 + t * 0.5) * 3 + k), a = Math.max(0, Math.sin(x / 61 - t * 0.16 + k * 2.3) * 0.7 + 0.45) * (0.55 + 0.45 * ray), h = H * (0.13 + 0.1 * nyN(x / 15 + k * 9, t * 0.25)) * (0.75 + 0.4 * ray); if (a < 0.03) continue; g.globalAlpha = Math.min(1, a * 0.42); g.drawImage(c, x, Math.round(y - h), 2, Math.round(h)); } });
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      const p = (t / 7.5) % 1, k = Math.floor(t / 7.5); if (p < 0.12 && t > 4) { const x = W * (0.15 + 0.7 * nyN(k * 3.7, 2)), v = p / 0.12; for (let j = 0; j < 16; j++) { g.globalAlpha = (1 - j / 16) * Math.sin(v * 3.14); nyF(g, "#ffffff", x + (v * 90 - j * 1.6), H * 0.06 + (v * 90 - j * 1.6) * 0.42, j < 2 ? 2 : 1, 1); } g.globalAlpha = 1; }
      g.drawImage(S.far, -S.P + Math.round(Math.sin(t * 0.06) * 2 - NY.mx * 3), 0);
    },
    top(g, S, W, H, t) {
      const l = NY.lit; if (l && l.a > 0.02) { g.globalCompositeOperation = "lighter"; nyGlow(g, l.x, S.hz + 16, W * 0.2, l.c, (0.2 * l.a).toFixed(3)); g.globalCompositeOperation = "source-over"; }
      /* the night train */
      const len = 96, run = (t * 24) % (W + len + 150) - 20, hx = Math.round(W - run), vy = S.vy; if (hx > -len) {
        for (let k = 0; k < 9; k++) { const p = (t * 0.55 + k / 9) % 1; g.globalAlpha = 0.5 * (1 - p); nyDisc(g, "#dcecf6", Math.round(hx + 5 + p * 30), Math.round(vy - 11 - p * 11 + Math.sin(k * 2 + t) * 1.5), 1 + Math.round(p * 3)); } g.globalAlpha = 1;
        nyF(g, "#1a2036", hx, vy - 6, 15, 5); nyF(g, "#c23a4a", hx + 1, vy - 7, 9, 2); nyF(g, "#e85a68", hx + 1, vy - 7, 9, 1); nyF(g, "#1a2036", hx + 10, vy - 10, 6, 9); nyF(g, "#ffcf6a", hx + 11, vy - 8, 3, 3); nyF(g, "#1a2036", hx + 3, vy - 11, 3, 4); nyF(g, "#ffffff", hx + 9, vy - 11, 8, 1); nyF(g, "#ffe9a8", hx - 1, vy - 5, 1, 2); g.fillStyle = "rgba(255,236,170,.16)"; for (let k = 0; k < 22; k++) g.fillRect(hx - 2 - k, vy - 5 - (k >> 3), 1, 3 + (k >> 2));
        for (let c = 0; c < 4; c++) { const x = hx + 18 + c * 19; nyF(g, c & 1 ? "#2f5a8a" : "#a8323e", x, vy - 8, 17, 7); nyF(g, "#ffffff", x - 1, vy - 9, 19, 1); nyF(g, "#141a2c", x, vy - 2, 17, 1); for (let w = 0; w < 4; w++) nyF(g, "#ffdc86", x + 2 + w * 4, vy - 6, 2, 2); nyF(g, "#141a2c", x - 2, vy - 3, 2, 1); } for (let x = hx + 1; x < hx + 92; x += 5) nyF(g, (x + (t * 9 | 0)) & 1 ? "#5a6a86" : "#141a2c", x, vy - 1, 2, 1);
      }
      if (S.cab) for (let k = 0; k < 3; k++) { const w = (t * 0.022 + k / 3) % 1, p = w < 0.5 ? w * 2 : 2 - w * 2, x = Math.round(S.cab[0] + (S.cab[2] - S.cab[0]) * p), y = Math.round(S.cab[1] + (S.cab[3] - S.cab[1]) * p + Math.sin(p * 3.14) * 5); nyF(g, "#16263e", x, y, 1, 4); nyF(g, k === 1 ? "#e8a02e" : "#d8404e", x - 4, y + 4, 9, 7); nyF(g, "#ffffff", x - 4, y + 3, 9, 1); nyF(g, "#ffe9a8", x - 3, y + 6, 3, 2); nyF(g, "#ffe9a8", x + 1, y + 6, 3, 2); }
      for (const q of S.glow) nyGlow(g, q[0], q[1], q[2], "255,186,96", (0.3 + 0.05 * Math.sin(t * 2.3 + q[0])).toFixed(3));
      for (const q of S.win) { const v = Math.sin(t * 6 + q[4]) * Math.sin(t * 3.7 + q[4] * 2); nyF(g, v > 0.55 ? "#ffe29a" : "#ffcf6a", q[0], q[1], q[2], q[3]); nyF(g, "#fff2c0", q[0], q[1], q[2] >> 1, q[3] >> 1); if (q[2] > 4) { nyF(g, "#5a3320", q[0] + (q[2] >> 1), q[1], 1, q[3]); nyF(g, "#5a3320", q[0], q[1] + (q[3] >> 1), q[2], 1); } }
      for (const q of S.bulb) { const on = Math.sin(t * 2.1 + q[3] * 2.3) > -0.35, c = NY_BULB[q[2] % 5]; g.globalAlpha = on ? 1 : 0.35; nyF(g, c, q[0], q[1], 1, 1); if (on) { g.globalAlpha = 0.25; nyF(g, c, q[0] - 1, q[1], 3, 1); nyF(g, c, q[0], q[1] - 1, 1, 3); } } g.globalAlpha = 1;
      { const x = S.tx, y = S.ty - S.th - 3, r = 2 + (Math.sin(t * 2.4) > 0 ? 1 : 0); nyGlow(g, x, y, 11, "255,226,120", 0.5); nyF(g, "#ffe070", x - r, y, 2 * r + 1, 1); nyF(g, "#ffe070", x, y - r, 1, 2 * r + 1); nyF(g, "#fffbe0", x - 1, y - 1, 3, 3); }
      S.smoke.forEach(([x, y], i) => { for (let k = 0; k < 7; k++) { const p = (t * 0.11 + k / 7 + i * 0.3) % 1; g.globalAlpha = 0.42 * (1 - p) * Math.min(1, p * 8); nyDisc(g, "#d4e6f2", Math.round(x + Math.sin(t * 0.7 + k + i) * 3 * p + p * p * 14), Math.round(y - p * 34), 1 + Math.round(p * 4)); } }); g.globalAlpha = 1;
      for (const q of S.spark) { const v = Math.sin(t * 1.7 + q[2]); if (v > 0.9) { nyF(g, "#ffffff", q[0] - 1, q[1], 3, 1); nyF(g, "#ffffff", q[0], q[1] - 1, 1, 3); } }
      /* the snowman waves, the reindeer graze and look up */
      { const a = Math.sin(t * 5) * (Math.sin(t * 0.6) > 0 ? 1 : 0.15), x = S.sx, y = S.sy; for (let k = 0; k < 6; k++) nyF(g, "#5a3a2a", x + 5 + k * 0.8, y - 9 - k * (0.9 + a * 0.35), 1, 1); nyF(g, "#e0485a", x + 9, y - 15 - a * 2, 2, 2); }
      S.deer.forEach(([x, y, o, fl]) => nySpr(g, NY_DEER[Math.sin(t * 0.45 + o) > -0.1 ? 0 : 1], NY_DP, x, y - 10, fl));
      /* the frozen lake: a polished mirror of everything above it */
      const d = H - S.ice; g.save(); g.translate(0, 2 * S.ice); g.scale(1, -1); g.drawImage(NY.cv, 0, S.ice - d, W, d, 0, S.ice - d, W, d); g.restore(); if (!S.tint) { S.tint = g.createLinearGradient(0, S.ice, 0, H); S.tint.addColorStop(0, "rgba(130,190,224,.5)"); S.tint.addColorStop(0.5, "rgba(54,112,166,.62)"); S.tint.addColorStop(1, "rgba(22,56,108,.8)"); } g.fillStyle = S.tint; g.fillRect(0, S.ice, W, d);
      for (let k = 0; k < 12; k++) { const y = S.ice + 5 + ((k * 29) % Math.max(1, d - 8)), x = ((k * 83 + t * (3 + k % 4)) % (W + 40)) - 20; g.fillStyle = "rgba(255,255,255," + (0.07 + 0.05 * Math.sin(t + k)).toFixed(3) + ")"; g.fillRect(x | 0, y, 10 + (k % 5) * 5, 1); }
      /* skaters, each on a long loop, with a faint reflection */
      const sk = (cx, rx, cy, ry, sp, o, pal) => { const a = t * sp + o, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, fl = Math.sin(a) * sp < 0, r = NY_SK[Math.sin(t * 3 + o) > 0 ? 0 : 1]; for (let k = 1; k < 9; k++) { g.globalAlpha = 0.5 * (1 - k / 9); nyF(g, "#ffffff", cx + Math.cos(a - k * 0.045 * Math.sign(sp)) * rx + 3, cy + Math.sin(a - k * 0.045 * Math.sign(sp)) * ry, 2, 1); } g.globalAlpha = 0.25; nyF(g, "#0c2850", x, y + 1, 7, 2); g.globalAlpha = 1; nySpr(g, r, pal, x, y - 8, !fl); };
      if (W > H) { const y = S.ice + d * 0.5; sk(W * 0.22, W * 0.085, y, d * 0.22, 0.5, 0, { h: "#ff5a6a", f: "#f2c8a0", s: "#ffd84a", c: "#e8a02e", p: "#26406a", k: "#e8f6ff" }); sk(W * 0.235, W * 0.07, y - 2, d * 0.2, 0.5, 3.1, { h: "#5ac8ff", f: "#d8a078", s: "#ff8ae0", c: "#c850a8", p: "#3a2a5a", k: "#e8f6ff" }); sk(W * 0.77, W * 0.08, y, d * 0.22, -0.42, 1, { h: "#5aff9a", f: "#a8704c", s: "#e04858", c: "#b02c40", p: "#1c2a48", k: "#e8f6ff" }); }
      g.drawImage(S.fore, 0, 0);
      /* near pines lean in the wind, in slices so the trunk stays put */
      const wind = Math.sin(t * 0.31) * 0.6 + Math.sin(t * 0.83) * 0.4; for (const [c, x, y, o] of S.big) { const n = 6, h = c.height / n; for (let k = 0; k < n; k++) { const a = Math.round((wind * 1.6 + Math.sin(t * 1.3 + o) * 0.8) * Math.pow(1 - k / n, 1.6)), y0 = Math.round(k * h), y1 = Math.round((k + 1) * h); g.drawImage(c, 0, y0, c.width, y1 - y0, x + a, y + y0, c.width, y1 - y0); } }
      /* snow in depth: small and slow far away, big and quick up close, all pushed by the same wind */
      NY.gx = (NY.gx || 0) + (wind * 9 + 5) * 0.033; for (const q of S.flk) { const z = q[2], v = 7 + z * z * 24, x = (((q[0] + NY.gx * (0.4 + z * 1.6) + Math.sin(t * (0.6 + z) + q[3]) * (2 + z * 4)) % W) + W) % W, y = (q[1] + t * v) % H, s = z > 0.93 ? 3 : z > 0.7 ? 2 : 1; g.globalAlpha = z > 0.93 ? 0.75 : 0.45 + z * 0.5; g.fillStyle = "#ffffff"; if (s === 3) { g.fillRect(x | 0, (y | 0) + 1, 3, 1); g.fillRect((x | 0) + 1, y | 0, 1, 3); } else g.fillRect(x | 0, y | 0, s, s); } g.globalAlpha = 1;
    } },
  { id: "lab", name: "The Lab",
    make(W, H) {
      /* the same sums the base uses to lay the lab out, turned into this canvas' pixels, so the extras sit exactly on the tubes */
      const i = Math.max(3, Math.round(Math.min(innerWidth, innerHeight) / 150)), k = i / NY.px, w = Math.ceil(innerWidth / i), c = Math.ceil(innerHeight / i), f = (0.655 * c) | 0, e = f - ((0.32 * c) | 0), odd = (v) => 1 + ((Math.round(v) >> 1) << 1), h = odd(Math.max(12, Math.min(26, 0.24 * e))), r = odd(0.68 * h), n = (h >> 1) + (r >> 1) + 6, o = w >> 1, R = nyRnd(9);
      const tb = [[o - n, f - Math.round(0.8 * e), r, "90,170,255", "#9be7ff"], [o + n, f - Math.round(0.7 * e), r, "70,240,210", "#a8fff0"], [o, (0.32 * c) | 0, h, "110,255,170", "#b8ffd0"]].map(([x, y, q, a, b]) => ({ x: (x + 0.5) * k, y: y * k, w: q * k, rgb: a, c: b }));
      return { lab: 1, hz: f * k, tb, stars: [], dust: Array.from({ length: Math.round(W / 6) }, () => [R(), R(), R() * 6.3, 0.4 + R()]), bub: Array.from({ length: 18 }, (_, j) => [j % 3, R(), R() * 6.3, 0.6 + R() * 0.7]) };
    },
    mid(g, S, W, H, t) {
      g.globalCompositeOperation = "lighter"; S.tb.forEach((q, i) => nyGlow(g, q.x, (q.y + S.hz) / 2, (S.hz - q.y) * 0.75, q.rgb, (0.13 + 0.06 * Math.sin(t * 1.3 + i * 2)).toFixed(3)));
      /* the ceiling lamp: a soft cone that breathes and now and then stutters */
      const fl = Math.sin(t * 0.7) > 0.985 && Math.sin(t * 31) > 0 ? 0.5 : 1; if (!S.cone) { S.cone = g.createLinearGradient(0, 0, 0, S.hz); S.cone.addColorStop(0, "rgba(190,236,255,.13)"); S.cone.addColorStop(1, "rgba(190,236,255,0)"); } g.globalAlpha = fl * (0.8 + 0.2 * Math.sin(t * 0.9)); g.fillStyle = S.cone; g.beginPath(); g.moveTo(W * 0.27, 2); g.lineTo(W * 0.73, 2); g.lineTo(W * 0.9, S.hz); g.lineTo(W * 0.1, S.hz); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      for (const q of S.dust) { const x = ((q[0] * W + t * 2.2 * q[3] + Math.sin(t * 0.5 + q[2]) * 6) % W), y = (((q[1] * S.hz - t * 1.6 * q[3] + Math.cos(t * 0.4 + q[2]) * 4) % S.hz) + S.hz) % S.hz; g.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(t * 0.8 + q[2])); nyF(g, "#cfeeff", x, y, 1, 1); } g.globalAlpha = 1;
    },
    top(g, S, W, H, t) {
      /* vapour curls out of the tubes */
      S.tb.forEach((q, i) => { for (let k = 0; k < 9; k++) { const p = (t * 0.13 + k / 9 + i * 0.37) % 1; g.globalAlpha = 0.2 * (1 - p) * Math.min(1, p * 7); nyDisc(g, q.c, Math.round(q.x + Math.sin(t * 0.9 + k * 1.7 + i) * (1 + p * 7)), Math.round(q.y - 2 - p * H * 0.13), 1 + Math.round(p * 4)); } });
      /* bubbles escape, wobble upward and pop */
      for (const b of S.bub) { const q = S.tb[b[0]], p = (t * 0.1 * b[3] + b[1]) % 1, x = Math.round(q.x + Math.sin(t * 1.4 + b[2]) * 5 * p + (b[1] - 0.5) * (q.w * 0.6 + p * W * 0.16)), y = Math.round(q.y - 2 - p * H * 0.24); g.globalAlpha = Math.min(1, p * 9); if (p < 0.95) { const r = b[3] > 1 ? 2 : 1; nyF(g, q.c, x - r + 1, y - r, 2 * r - 1, 1); nyF(g, q.c, x - r + 1, y + r, 2 * r - 1, 1); nyF(g, q.c, x - r, y - r + 1, 1, 2 * r - 1); nyF(g, q.c, x + r, y - r + 1, 1, 2 * r - 1); nyF(g, "#ffffff", x - r + 1, y - r + 1, 1, 1); } else [[-3, 0], [3, 0], [0, -3], [0, 3]].forEach(([a, c]) => nyF(g, q.c, x + a, y + c, 1, 1)); } g.globalAlpha = 1;
      /* a glint slides down the glass */
      S.tb.forEach((q, i) => { const p = (t * 0.22 + i * 0.33) % 1; if (p < 0.4) { g.globalAlpha = Math.sin(p / 0.4 * 3.14) * 0.7; nyF(g, "#ffffff", q.x - q.w * 0.3, q.y + 3 + p / 0.4 * (S.hz - q.y - 14), 1, 5); } }); g.globalAlpha = 1;
    } }
];
/* ---------------- the sign, the theme button, the download button ---------------- */
function nyUI() {
  const h1 = document.querySelector("main.ui h1"), foot = document.querySelector("main.ui .foot"); if (!h1 || !foot || document.getElementById("nySign")) return;
  const s = document.createElement("style");
  s.textContent =
    "@font-face{font-family:EvoNeon;src:url(data:font/woff2;base64," + NY_FONTS.neon + ") format('woff2');font-display:block}" +
    "@font-face{font-family:EvoScript;src:url(data:font/woff2;base64," + NY_FONTS.script + ") format('woff2');font-display:block}" +
    "#nyRow{display:flex;align-items:center;justify-content:center;gap:clamp(16px,3vw,44px);max-width:100%}#nyRow h1{font-size:clamp(26px,min(7.9vw,13vh),104px)}" +
    "#nySign{position:relative;flex:none;font-size:clamp(17px,min(3.7vw,6.4vh),52px);line-height:1;text-align:center;white-space:nowrap;animation-delay:1s}" +
    "#nyBob{animation:nyBob 4s ease-in-out infinite}@keyframes nyBob{0%,100%{transform:rotate(-4deg)}50%{transform:translateY(-.14em) rotate(-2.5deg)}}" +
    "#nySign .hp{display:block;font-family:EvoScript,cursive;font-size:1.7em;line-height:1.05;padding:0 .2em;margin-bottom:-.06em;color:transparent;background:linear-gradient(100deg,#ffb52e 0 38%,#fffbe2 50%,#ffb52e 62% 100%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 .05em 0 #6a2a00) drop-shadow(0 0 .16em #ff9a1a99);animation:nyShine 3.4s linear infinite}@keyframes nyShine{from{background-position:130% 0}to{background-position:-30% 0}}" +
    "#nySign .ny{display:block;font-family:EvoNeon,sans-serif;letter-spacing:.03em}#nySign .ny i{display:inline-block;font-style:normal;color:#ff7ac0;text-shadow:0 0 .1em currentColor,.04em .05em 0 #1a0630,0 0 .3em #1a0630,0 0 .6em currentColor;animation:nyOn .7s steps(1) both,nyHue 4.8s ease-in-out infinite;animation-delay:calc(1.5s + var(--i)*.13s),calc(2.4s + var(--i)*.22s)}#nySign .ny i.sp{margin-left:.24em}" +
    "@keyframes nyOn{0%{opacity:.1}35%{opacity:.8}50%{opacity:.25}70%,100%{opacity:1}}@keyframes nyHue{0%,100%{color:#ff7ac0}33%{color:#ffd86a}66%{color:#6ae4ff}}" +
    "#nySign b{position:absolute;width:.34em;height:.34em;background:#fff8d0;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);opacity:0;animation:nyTw 2.8s ease-in-out infinite}@keyframes nyTw{0%,55%,100%{opacity:0;transform:scale(.2) rotate(0)}25%{opacity:1;transform:scale(1.15) rotate(90deg)}}" +
    ".nyOff #nySign,.nyOff #nyFx{display:none}" +
    "#nyFx{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;image-rendering:pixelated}" +
    "#nyBar{display:flex;gap:10px;margin-bottom:10px;animation-delay:1.3s}#nyBar button{font:inherit;font-size:8px;line-height:1.4;min-height:30px;padding:6px 10px;border:0;cursor:pointer;color:#dff4ff;background:#0a1026cc;box-shadow:inset 0 0 0 2px #9be7ff66}#nyBar button:hover,#nyBar button:focus-visible{outline:0;box-shadow:inset 0 0 0 2px #ffe070;color:#ffe070}#nyBar button:disabled{opacity:.7;cursor:default}" +
    "main.ui .menu{margin-bottom:clamp(14px,4vh,44px);gap:clamp(18px,3vh,26px)}" +
    "main.ui .foot{text-shadow:1px 1px 0 #0b1430,0 0 .5em #0b1430,0 0 .5em #0b1430}" +
    ".tag{text-shadow:2px 2px 0 #0b1430,0 0 .6em #0b1430!important}" +
    "@media (max-height:460px){.ui{padding-top:20px}.btn{padding-block:.8em}#nyBar{margin-bottom:4px}#nyBar button{min-height:26px;padding:4px 10px}main.ui .menu{margin-bottom:10px}}" +
    "@media (max-aspect-ratio:1/1){#nyRow{flex-direction:column;gap:clamp(12px,2vh,24px)}#nyRow h1{font-size:clamp(26px,min(11.4vw,13vh),104px)}#nySign{font-size:clamp(22px,min(8.4vw,5.6vh),60px)}}" +
    "@media (prefers-reduced-motion:reduce){#nySign b{animation:none}#nyBob,#nySign .hp{animation:none}#nySign .hp{background-position:50% 0}#nySign .ny i{animation:nyHue 8s ease-in-out infinite}}";
  document.head.appendChild(s);
  const row = document.createElement("div"); row.id = "nyRow"; h1.parentNode.insertBefore(row, h1); row.appendChild(h1);
  const d = document.createElement("div"); d.id = "nySign"; d.className = "in"; d.setAttribute("role", "img"); d.setAttribute("aria-label", "Happy New Year");
  d.innerHTML = '<div id="nyBob"><span class="hp">Happy</span><span class="ny">' + [..."NEWYEAR"].map((c, i) => '<i style="--i:' + i + '"' + (i === 3 ? ' class="sp"' : "") + ">" + c + "</i>").join("") + "</span></div>" + [[2, 8, 0], [88, 2, 0.7], [98, 52, 1.5], [-4, 70, 2.1], [56, -6, 1.1]].map(([x, y, d]) => '<b style="left:' + x + "%;top:" + y + "%;animation-delay:" + (2.4 + d) + 's"></b>').join(""); row.appendChild(d);
  const bar = document.createElement("div"); bar.id = "nyBar"; bar.className = "in"; bar.innerHTML = '<button type="button" id="nyTheme"></button><button type="button" id="nyDl">Download game</button>'; foot.parentNode.insertBefore(bar, foot);
  document.getElementById("nyTheme").onclick = () => { nyGo((NY.to < 0 ? NY.i : NY.to) + 1); try { localStorage.setItem("evoTheme", NY_TH[NY.to].id); } catch (e) {} $sx("click"); };
  /* the save menu already knows how to build the game file: use it, and say here what it says there */
  const dl = document.getElementById("nyDl"), m = document.getElementById("svMsg"); let bt = 0;
  dl.onclick = () => { const b = document.getElementById("svGame"); if (!b) return; NY.dl = true; dl.textContent = "Preparing…"; setTimeout(() => { b.click(); }, 0); };
  if (m) new MutationObserver(() => { if (!NY.dl) return; dl.textContent = (m.textContent || "").split(/(?<=\.)\s/)[0]; clearTimeout(bt); bt = setTimeout(() => { NY.dl = false; dl.textContent = "Download game"; }, 5000); }).observe(m, { childList: true, characterData: true, subtree: true });
  const c = document.createElement("canvas"); c.id = "nyFx"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c); NY.cv = c; NY.g = c.getContext("2d");
  try { const k = NY_TH.findIndex((q) => q.id === localStorage.getItem("evoTheme")); if (k >= 0) NY.i = k; } catch (e) {}
  nyLabel(); nySize(); addEventListener("resize", nySize); addEventListener("pointermove", (e) => { NY.px0 = e.clientX / innerWidth * 2 - 1; }, { passive: true });
}
function nyLabel() { const b = document.getElementById("nyTheme"); if (b) b.textContent = "Theme: " + NY_TH[NY.to < 0 ? NY.i : NY.to].name; }
function nyGo(k) { NY.to = ((k % NY_TH.length) + NY_TH.length) % NY_TH.length; nyLabel(); }
function nySize() {
  NY.px = Math.max(2, Math.round(Math.min(innerHeight, innerWidth * 1.1) / 230)); NY.W = Math.ceil(innerWidth / NY.px); NY.H = Math.ceil(innerHeight / NY.px);
  NY.cv.width = NY.W; NY.cv.height = NY.H; NY.fx = nyCv(NY.W, NY.H); NY.fg = NY.fx.getContext("2d"); NY.ps.length = NY.rk.length = 0; nyScene();
}
function nyScene() { NY.S = NY_TH[NY.i].make(NY.W, NY.H); }
/* ---------------- fireworks ---------------- */
function nyPop(kind, pan) {
  try {
    const A = window.__audio, c = A && A.ctx && A.ctx(); if (!c || c.state !== "running" || A.muted()) return; const t = c.currentTime, out = c.createGain(); let end = out; if (c.createStereoPanner) { end = c.createStereoPanner(); end.pan.value = pan; out.connect(end); } end.connect(c.destination);
    if (kind === "up") { const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.75); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.012, t + 0.12); out.gain.linearRampToValueAtTime(0, t + 0.8); o.connect(out); o.start(t); o.stop(t + 0.85); return; }
    if (!NY.nb) { NY.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = NY.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    out.gain.value = 1; const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.35); og.gain.setValueAtTime(0.11, t); og.gain.exponentialRampToValueAtTime(0.0008, t + 0.45); o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.5);
    const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = NY.nb; f.type = "lowpass"; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.6); g.gain.setValueAtTime(0.045, t); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.7); n.connect(f); f.connect(g); g.connect(out); n.start(t, 0, 0.75);
    for (let k = 0; k < 7; k++) { const q = c.createBufferSource(), h = c.createBiquadFilter(), v = c.createGain(), a = t + 0.35 + Math.random() * 0.8; q.buffer = NY.nb; h.type = "highpass"; h.frequency.value = 4200; v.gain.setValueAtTime(0.012, a); v.gain.exponentialRampToValueAtTime(0.0005, a + 0.03); q.connect(h); h.connect(v); v.connect(out); q.start(a, Math.random() * 0.9, 0.04); }
  } catch (e) {}
}
/* where a burst may open: the clear sky at the two sides (wide screens), or the band between the tag line and the buttons */
function nySpot() { const tall = NY.W < NY.H, l = Math.random() < 0.5; return tall ? [0.12 + Math.random() * 0.76, 0.4 + Math.random() * 0.14] : [l ? 0.08 + Math.random() * 0.2 : 0.72 + Math.random() * 0.2, 0.36 + Math.random() * 0.09]; }
function nyLaunch() {
  let [u, v] = nySpot(), x = u * NY.W, y0 = NY.S.hz; const ty = v * NY.H, c = NY_COL[(Math.random() * NY_COL.length) | 0]; if (nyRM()) return nyBurst(x, ty, c);
  let x0 = x + (Math.random() - 0.5) * NY.W * 0.06; if (NY.S.lab) { const q = NY.S.tb[(Math.random() * 3) | 0]; x0 = q.x; y0 = q.y; } /* in the lab they shoot out of the test tubes */
  const G = 78, vy = -Math.sqrt(2 * G * Math.max(8, y0 - ty + (y0 < ty + 20 ? 20 : 0))); NY.rk.push({ x: x0, y: y0, vx: (x - x0) / (-vy / G), vy, c, G }); nyPop("up", u * 1.4 - 0.7);
}
/* chrysanthemum, double ring, gold willow, star, palm, crackle */
function nyBurst(x, y, c) {
  const R = Math.min(NY.H * 0.36, NY.W * 0.36) * (0.8 + Math.random() * 0.4), kind = (Math.random() * 6) | 0, c2 = NY_COL[(Math.random() * NY_COL.length) | 0], still = nyRM(), rot = Math.random() * 6.28, pi = 6.2832;
  const put = (a, sp, col, life, gr, o) => { const p = Object.assign({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: col, t: 0, life: life * (0.8 + Math.random() * 0.4), gr, k: Math.random() * 6.3 }, o); if (still) { p.x += p.vx * 0.4; p.y += p.vy * 0.4; p.vx = p.vy = p.gr = 0; p.life *= 1.8; p.st = 1; } NY.ps.push(p); };
  const ball = (n, sp, col, life, gr, o) => { for (let i = 0; i < n; i++) put(rot + i / n * pi + (Math.random() - 0.5) * 0.12, sp * (0.92 + Math.random() * 0.14), col, life, gr, o); };
  if (kind === 0) { ball(34, R, c, 1.7, 16); ball(22, R * 0.66, c, 1.6, 16); ball(12, R * 0.34, c2, 1.4, 16, { tw: 1 }); }
  else if (kind === 1) { ball(34, R, c, 1.5, 12); ball(20, R * 0.5, c2, 1.5, 12); }
  else if (kind === 2) { ball(30, R * 0.95, NY_COL[0], 2.7, 30, { tw: 1 }); ball(18, R * 0.55, NY_COL[0], 2.5, 30, { tw: 1 }); }
  else if (kind === 3) { for (let i = 0; i < 50; i++) { const q = i / 50 * 5, m = q % 1, e = Math.abs(m - 0.5) * 2; put(-1.5708 + i / 50 * pi, R * (0.42 + 0.58 * Math.pow(e, 1.3)), c, 1.7, 9); } ball(10, R * 0.2, c2, 1.3, 9, { tw: 1 }); }
  else if (kind === 4) { for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) put(rot + i / 9 * pi, R * (1.05 - k * 0.07), c, 1.9 - k * 0.12, 26); ball(10, R * 0.25, c2, 1.2, 20, { tw: 1 }); }
  else { ball(30, R * 0.85, c, 1.1, 12, { pop: c2 }); ball(14, R * 0.4, c2, 1.3, 12); }
  if (NY.ps.length > 420) NY.ps.splice(0, NY.ps.length - 420);
  NY.lit = { x, y, a: 1, c: nyHex(c[0]).join(",") }; NY.bursts++; nyPop("boom", x / NY.W * 1.4 - 0.7);
}
function nyFire(dt) {
  for (let i = NY.rk.length - 1; i >= 0; i--) { const r = NY.rk[i]; r.vy += r.G * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (Math.random() < 0.8) NY.ps.push({ x: r.x, y: r.y + 2, vx: (Math.random() - 0.5) * 7, vy: 10 + Math.random() * 10, c: NY_COL[0], t: 0.3, life: 0.75, gr: 20, k: 0 }); if (r.vy > -4) { NY.rk.splice(i, 1); nyBurst(r.x, r.y, r.c); } }
  const dr = Math.exp(-2.5 * dt), more = []; for (let i = NY.ps.length - 1; i >= 0; i--) { const p = NY.ps[i]; p.t += dt; if (p.t > p.life) { NY.ps.splice(i, 1); if (p.pop && !p.st && i % 2) for (let k = 0; k < 4; k++) more.push({ x: p.x, y: p.y, vx: Math.cos(k * 1.57 + p.k) * 13, vy: Math.sin(k * 1.57 + p.k) * 13, c: p.pop, t: 0, life: 0.35 + Math.random() * 0.3, gr: 8, k: p.k, tw: 1 }); continue; } p.vx *= dr; p.vy = p.vy * dr + p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; } NY.ps.push(...more);
  const g = NY.fg; g.globalCompositeOperation = "destination-out"; g.globalAlpha = 1 - Math.pow(0.02, dt); g.fillRect(0, 0, NY.W, NY.H); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  if (nyRM()) g.clearRect(0, 0, NY.W, NY.H);
  for (const r of NY.rk) { nyF(g, "#fffbe0", r.x, r.y, 1, 2); nyF(g, r.c[0], r.x, r.y + 2, 1, 1); }
  for (const p of NY.ps) { const k = p.t / p.life; if (p.tw && k > 0.45 && Math.sin(p.t * 26 + p.k) < -0.1) continue; g.globalAlpha = p.st ? Math.sin(k * 3.14) : k < 0.55 ? 1 : Math.max(0, 1 - (k - 0.55) * 2.1); nyF(g, k < 0.16 ? p.c[1] : p.c[0], p.x, p.y, k > 0.05 && k < 0.5 && p.life > 1 ? 2 : 1, k > 0.05 && k < 0.5 && p.life > 1 ? 2 : 1); } g.globalAlpha = 1;
  if (NY.lit && (NY.lit.a -= dt * 0.9) <= 0) NY.lit = null;
}
/* ---------------- one frame ---------------- */
function nyPaint() {
  const g = NY.g, S = NY.S, T = NY_TH[NY.i], W = NY.W, H = NY.H, t = NY.t; g.clearRect(0, 0, W, H);
  if (!S.lab) g.drawImage(S.back, 0, 0);
  for (const s of S.stars) { g.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * s[3] * 0.6 + s[2])); nyF(g, "#fff8ea", s[0], s[1], 1, 1); } g.globalAlpha = 1;
  T.mid(g, S, W, H, t);
  if (NY.lit) { g.globalCompositeOperation = "lighter"; nyGlow(g, NY.lit.x, NY.lit.y, H * 0.17, NY.lit.c, (0.3 * NY.lit.a).toFixed(3)); g.globalCompositeOperation = "source-over"; } g.drawImage(NY.fx, 0, 0);
  if (!S.lab) g.drawImage(S.front, 0, 0); T.top(g, S, W, H, t);
  /* changing theme: big pixels close over the picture from the bottom, then open again */
  if (NY.fade > 0) { g.fillStyle = "#04060f"; const q = 8, n = Math.ceil(H / q); for (let y = 0; y < n; y++) for (let x = 0; x * q < W; x++) if (NY.fade * 2 - (NY.to >= 0 ? 1 - y / n : y / n) > NY_BAY[(y & 3) * 4 + (x & 3)] / 16) g.fillRect(x * q, y * q, q, q); }
}
function nyLoop(now) {
  const home = nyHome(); if (!document.hidden) document.body.classList.toggle("nyOff", !home); /* a glowing sign animating BEHIND the game halves its frame rate */
  if (!home) { NY.cv.hidden = true; NY.last = 0; NY.ps.length = NY.rk.length = 0; return void setTimeout(() => requestAnimationFrame(nyLoop), 300); }
  requestAnimationFrame(nyLoop); if (NY.last && now - NY.last < 30) return; /* 30 frames a second is plenty for pixel art, and kind to phones */
  try {
    NY.cv.hidden = false; const dt = NY.last ? Math.min(0.08, (now - NY.last) / 1000) : 0.033, rm = nyRM(); NY.last = now; NY.t += dt * (rm ? 0.3 : 1); NY.frames++; NY.mx += (NY.px0 - NY.mx) * 0.04;
    if (NY.to >= 0) { NY.fade += dt * 2.2; if (NY.fade >= 1) { NY.i = NY.to; NY.to = -1; NY.ps.length = NY.rk.length = 0; NY.fg.clearRect(0, 0, NY.W, NY.H); nyScene(); } } else if (NY.fade > 0) NY.fade = Math.max(0, NY.fade - dt * 2);
    if (now > NY.next && NY.to < 0) { nyLaunch(); NY.next = now + (rm ? 2200 : 700 + Math.random() * 700); }
    nyFire(dt); nyPaint();
  } catch (e) { if (!NY.err) { NY.err = 1; console.error("new year", e); } }
}
try { nyUI(); if (NY.cv) requestAnimationFrame(nyLoop); } catch (e) { console.error("new year", e); }
window.__evoNY = NY; NY.go = (id) => nyGo(NY_TH.findIndex((q) => q.id === id)); NY.themes = NY_TH.map((q) => q.id);
