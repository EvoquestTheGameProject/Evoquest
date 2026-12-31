/* ======================= HAPPY NEW YEAR: THE HOME SCREEN =======================
   * A clean sign beside the title (under it on tall phones): "Happy" in gold script with a moving shine, NEW YEAR in neon
     letters that switch on one by one and then ripple through the colours.
   * THEMES: four living pixel scenes behind the menu. Midnight City (a clock tower, twinkling windows, a river that mirrors
     the fireworks), Snowy Peaks (aurora, falling snow, a cabin), Lantern Lake (paper lanterns rising at dusk) and the
     original Lab. They change by themselves; the THEME button picks one and keeps it.
   * Fireworks open in the clear sky at the sides, BEHIND the buildings, never on top of the title or buttons. Rockets and
     bursts have soft sounds (made in code, no recordings), silent when the game is muted.
   * No screen flashes, fewer than two bursts a second. With "reduce motion" on, nothing flies: bursts bloom and fade in
     place and the scenes only breathe. */
const NY = { ps: [], rk: [], next: 0, last: 0, bursts: 0, cv: null, g: null, W: 0, H: 0, px: 4, i: 0, picked: false, since: 0, fade: 0, to: -1, S: null, t: 0, frames: 0 };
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
function nyRidge(g, W, base, amp, c, R, step, cap) {
  const y = []; let a = R() * 6, b = R() * 6; for (let x = 0; x < W; x++) y[x] = Math.round(base - amp * Math.abs(Math.sin(x / step + a)) * 0.75 - amp * 0.35 * Math.abs(Math.sin(x / step * 2.7 + b)) + ((x * 7) % 3) * 0.5);
  for (let x = 0; x < W; x++) { nyF(g, c, x, y[x], 1, base - y[x] + 40); if (cap && y[x] < base - amp * 0.42) nyF(g, cap[y[x] < (y[x + 2] === undefined ? y[x] : y[x + 2]) ? 1 : 0], x, y[x], 1, 2 + ((base - amp * 0.42 - y[x]) * (0.5 + 0.22 * Math.sin(x * 0.55) + 0.1 * Math.sin(x * 1.7))) | 0); }
}
function nyWater(g, W, H, hz, t, dark, tint) {
  /* mirror what is already painted above the waterline, row by row, with a ripple */
  const d = H - hz; for (let y = 0; y < d; y++) { const sy = hz - 1 - Math.min(hz - 1, Math.round(y * 1.15)), o = Math.round(Math.sin(y * 0.55 - t * 1.8) * (0.6 + y * 0.014)); g.drawImage(NY.cv, 0, sy, W, 1, o, hz + y, W, 1); if (o > 0) g.drawImage(NY.cv, 0, sy, 1, 1, 0, hz + y, o, 1); else if (o < 0) g.drawImage(NY.cv, W - 1, sy, 1, 1, W + o, hz + y, -o, 1); }
  g.fillStyle = tint; g.globalAlpha = dark; g.fillRect(0, hz, W, d); g.globalAlpha = 1;
  nyF(g, "rgba(255,255,255,.22)", 0, hz, W, 1); nyF(g, "rgba(0,0,0,.35)", 0, hz + 1, W, 1);
  for (let k = 0; k < 26; k++) { const y = hz + 2 + ((k * 37) % Math.max(1, d - 3)), x = ((k * 71 + Math.sin(t * 0.5 + k) * 6) % W + W) % W; g.fillStyle = "rgba(255,255,255," + (0.05 + 0.07 * (0.5 + 0.5 * Math.sin(t * 1.4 + k * 2))).toFixed(3) + ")"; g.fillRect(x | 0, y, 4 + (k % 5) * 2, 1); }
}
const NY_TH = [
  { id: "city", name: "Midnight City",
    make(W, H) {
      const R = nyRnd(77), hz = Math.round(H * 0.66), back = nyCv(W, H), front = nyCv(W, H), b = back.getContext("2d"), f = front.getContext("2d"), win = [];
      nyGrad(b, W, 0, hz, ["#050820", "#131445", "#3a2070", "#8a3a7a", "#e07a6a"]);
      const cx = W >> 1, mr = Math.round(Math.min(W, H) * 0.17); nyDisc(b, "#f6e6c0", cx, hz - Math.round(H * 0.15), mr); nyDisc(b, "#fff6dc", cx - 2, hz - Math.round(H * 0.15) - 2, mr - 4); [[-0.4, -0.3, 0.18], [0.3, -0.5, 0.12], [0.45, 0.1, 0.2], [-0.55, 0.25, 0.12]].forEach(([x, y, r]) => nyDisc(b, "#ecd6a8", Math.round(cx + x * mr), Math.round(hz - H * 0.15 + y * mr), Math.max(1, Math.round(r * mr))));
      for (let x = -4; x < W;) { const w = 9 + ((R() * 12) | 0), h = H * (0.08 + R() * 0.13); nyF(b, "#4a2a78", x, hz - h, w, h); if (R() < 0.3) nyF(b, "#4a2a78", x + w / 2, hz - h - 6, 1, 6); x += w; }
      for (let x = -6; x < W;) {
        const w = 14 + ((R() * 15) | 0), mid = Math.abs(x + w / 2 - cx) / (W / 2), h = Math.round(H * (0.05 + 0.2 * Math.min(1, mid * 1.15) * (0.55 + R() * 0.6))), y = hz - h; nyF(f, "#120f34", x, y, w, h); nyF(f, "#2a2360", x, y, w, 1); nyF(f, "#1c1848", x, y, 2, h);
        const roof = R(); if (roof < 0.25) { nyF(f, "#120f34", x + 4, y - 4, w - 8, 4); nyF(f, "#120f34", x + (w >> 1), y - 11, 1, 7); win.push([x + (w >> 1), y - 12, "#ff5a5a", R() * 6, 2]); } else if (roof < 0.45) nyF(f, "#120f34", x + 3, y - 3, 5, 3);
        for (let yy = y + 4; yy < hz - 3; yy += 5) for (let xx = x + 4; xx < x + w - 3; xx += 4) if (R() < 0.5) win.push([xx, yy, R() < 0.8 ? "#ffcf6a" : "#8ae0ff", R() * 6, R() < 0.12 ? 1 : 0]);
        x += w + (R() < 0.2 ? 2 : 0);
      }
      /* the clock tower, the middle of the picture */
      const tw = 23, th = Math.round(H * 0.26), tx = cx - 11, ty = hz - th; nyF(f, "#1a1546", tx, ty, tw, th); nyF(f, "#2e2670", tx, ty, 3, th); nyF(f, "#0e0b2c", tx + tw - 3, ty, 3, th); nyF(f, "#3a3088", tx - 2, ty, tw + 4, 2); nyF(f, "#3a3088", tx - 2, ty + 24, tw + 4, 2);
      for (let k = 0; k < 13; k++) nyF(f, k & 1 ? "#241d5c" : "#1a1546", tx + k, ty - 1 - k, tw - 2 * k, 1); nyF(f, "#ffd84a", cx, ty - 19, 1, 6);
      [32, 40, 48].forEach((o) => { if (ty + o + 5 < hz) nyF(f, "#ffcf6a", cx - 1, ty + o, 3, 5); });
      return { hz, back, front, win, stars: nyStars(R, W, hz * 0.75, Math.round(W * hz / 420)), cx, cy: ty + 13 };
    },
    mid() {},
    top(g, S, W, H, t) {
      for (const w of S.win) { const v = Math.sin(t * (w[4] === 2 ? 2.2 : 0.5) + w[3]); if (w[4] === 2 ? v < 0 : w[4] === 1 && v < 0.2) continue; nyF(g, w[2], w[0], w[1], w[4] === 2 ? 1 : 2, w[4] === 2 ? 1 : 2); }
      nyGlow(g, S.cx, S.cy, 26, "255,220,130", 0.3); nyDisc(g, "#ffd84a", S.cx, S.cy, 8); nyDisc(g, "#fff8e0", S.cx, S.cy, 7);
      const d = new Date(), m = (d.getMinutes() + d.getSeconds() / 60) / 60 * 6.283, h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * 6.283, s = d.getSeconds() / 60 * 6.283, arm = (a, n, c) => { for (let k = 0; k <= n; k++) nyF(g, c, S.cx + Math.sin(a) * k, S.cy - Math.cos(a) * k, 1, 1); };
      for (let k = 0; k < 4; k++) nyF(g, "#8a6a2a", S.cx + Math.round(Math.sin(k * 1.571) * 6), S.cy - Math.round(Math.cos(k * 1.571) * 6), 1, 1); arm(s, 6, "#e0485a"); arm(m, 5, "#1a1546"); arm(h, 3, "#1a1546");
      nyWater(g, W, H, S.hz, t, 0.62, "#0c0a30");
    } },
  { id: "snow", name: "Snowy Peaks",
    make(W, H) {
      const R = nyRnd(31), hz = Math.round(H * 0.7), back = nyCv(W, H), front = nyCv(W, H), b = back.getContext("2d"), f = front.getContext("2d");
      nyGrad(b, W, 0, H, ["#040b22", "#0a2142", "#174a68", "#2f7a8a", "#4a98a0"]);
      nyRidge(f, W, hz, H * 0.27, "#1c4366", R, W / 7, ["#a8d0ea", "#dff2ff"]); nyRidge(f, W, hz + 2, H * 0.13, "#12304e", R, W / 11, ["#6a9cc4", "#94c0de"]);
      const gy = (x) => hz + Math.round(3 * Math.sin(x / 23) + 2 * Math.sin(x / 9 + 1)); { const s = nyCv(W, H), q = s.getContext("2d"); nyGrad(q, W, hz - 6, H, ["#dcefff", "#a4c6e6", "#5f86b4", "#324f7e"]); for (let x = 0; x < W; x++) f.drawImage(s, x, gy(x), 1, H, x, gy(x), 1, H); }
      const pine = (x, h) => { const y = gy(x) + 2; nyF(f, "#3a2a24", x - 1, y - 3, 2, 4); for (let k = 0; k < h; k++) { const w = Math.round(((k % 7) / 7 * 0.5 + k / h) * h * 0.24) + 1; nyF(f, "#0d3a3a", x - w, y - 3 - h + k, 2 * w, 1); if (k % 7 === 6) nyF(f, "#e8f6ff", x - w, y - 3 - h + k, w + 1, 1); nyF(f, "#174f4a", x - w, y - 3 - h + k, Math.max(1, w >> 1), 1); } };
      [0.03, 0.09, 0.3, 0.7, 0.9, 0.965].forEach((p, i) => pine(Math.round(p * W), Math.round(H * (0.13 + 0.05 * ((i * 7) % 3)))));
      const cx = Math.round(W * 0.18), cy = gy(cx) + 1; nyF(f, "#5a3524", cx - 13, cy - 14, 26, 15); for (let k = 0; k < 14; k += 3) nyF(f, "#43261a", cx - 13, cy - 13 + k, 26, 1); for (let k = 0; k < 10; k++) nyF(f, "#eef8ff", cx - 16 + k * 1.6, cy - 14 - k, 32 - k * 3.2, 1); nyF(f, "#5a3524", cx + 6, cy - 27, 4, 8); nyF(f, "#eef8ff", cx + 5, cy - 28, 6, 2); nyF(f, "#2a1710", cx + 3, cy - 8, 5, 9);
      const sx = Math.round(W * 0.8), sy = gy(sx); nyDisc(f, "#eef8ff", sx, sy - 4, 5); nyDisc(f, "#ffffff", sx, sy - 12, 4); nyF(f, "#1a2238", sx - 4, sy - 17, 9, 1); nyF(f, "#1a2238", sx - 2, sy - 21, 5, 4); nyF(f, "#1a2238", sx - 2, sy - 13, 1, 1); nyF(f, "#1a2238", sx + 1, sy - 13, 1, 1); nyF(f, "#ff8a3a", sx, sy - 12, 3, 1); nyF(f, "#e0485a", sx - 4, sy - 9, 8, 2);
      const fl = []; for (let i = 0; i < Math.round(W * H / 480); i++) fl.push([R() * W, R() * H, 4 + R() * 9, R() * 6, R() < 0.25 ? 2 : 1]);
      return { hz, back, front, fl, stars: nyStars(R, W, hz * 0.6, Math.round(W * hz / 380)), cx, cy };
    },
    mid(g, S, W, H, t) {
      g.globalCompositeOperation = "lighter"; for (let k = 0; k < 3; k++) for (let x = 0; x < W; x += 2) { const y = H * (0.24 + 0.07 * k) + Math.sin(x / 34 + t * 0.35 + k * 2) * H * 0.05 + Math.sin(x / 13 - t * 0.5 + k) * 3, h = H * (0.12 + 0.05 * Math.sin(x / 19 + t * 0.6 + k)), a = 0.16 * (0.55 + 0.45 * Math.sin(x / 27 - t * 0.45 + k * 1.7)); for (let j = 0; j < 4; j++) { g.fillStyle = "rgba(" + ["70,255,170", "80,220,255", "190,120,255"][k] + "," + (a * (1 - j / 4)).toFixed(3) + ")"; g.fillRect(x, Math.round(y - h * j / 4), 2, Math.ceil(h / 4)); } } g.globalCompositeOperation = "source-over";
    },
    top(g, S, W, H, t) {
      const fk = 0.85 + 0.15 * Math.sin(t * 5) * Math.sin(t * 3.1); nyGlow(g, S.cx - 6, S.cy - 6, 20, "255,190,90", 0.35 * fk); nyF(g, "#ffcf6a", S.cx - 9, S.cy - 9, 6, 5); nyF(g, "#5a3524", S.cx - 6, S.cy - 9, 1, 5);
      for (let k = 0; k < 6; k++) { const p = ((t * 0.14 + k / 6) % 1); g.globalAlpha = 0.35 * (1 - p); nyDisc(g, "#c8dcea", Math.round(S.cx + 8 + Math.sin(t * 0.6 + k) * 3 * p + p * 9), Math.round(S.cy - 30 - p * 30), 1 + ((p * 4) | 0)); } g.globalAlpha = 1;
      for (const q of S.fl) nyF(g, q[4] > 1 ? "#ffffff" : "#c4dff2", ((q[0] + Math.sin(t * 0.7 + q[3]) * 5 + t * 3) % W + W) % W, (q[1] + t * q[2]) % H, q[4], q[4]);
    } },
  { id: "lantern", name: "Lantern Lake",
    make(W, H) {
      const R = nyRnd(53), hz = Math.round(H * 0.67), back = nyCv(W, H), front = nyCv(W, H), b = back.getContext("2d"), f = front.getContext("2d");
      nyGrad(b, W, 0, hz, ["#140c34", "#3a1a58", "#82306a", "#d85a60", "#ffb066"]); nyGlow(b, W / 2, hz, Math.round(H * 0.45), "255,200,120", 0.45); nyDisc(b, "#ffe2a0", W >> 1, hz - Math.round(H * 0.05), Math.round(H * 0.1));
      nyRidge(b, W, hz, H * 0.17, "#8a3a70", R, W / 6); nyRidge(b, W, hz, H * 0.09, "#5a2460", R, W / 9);
      const pag = (cx, s, n) => { let y = hz; for (let k = 0; k < n; k++) { const w = Math.round((n - k + 2) * 3.2 * s), h = Math.round(7 * s); nyF(f, "#24103a", cx - w, y - h, 2 * w, h); nyF(f, "#ffbe5a", cx - Math.round(w * 0.55), y - h + 3, 2, Math.max(2, h - 5)); nyF(f, "#ffbe5a", cx + Math.round(w * 0.55) - 2, y - h + 3, 2, Math.max(2, h - 5)); nyF(f, "#ffbe5a", cx - 1, y - h + 3, 2, Math.max(2, h - 5)); y -= h; for (let j = 0; j < 4; j++) nyF(f, j ? "#3c1a52" : "#8a3a5a", cx - w - 5 + j * 2, y - j, 2 * (w + 5 - j * 2), 1); nyF(f, "#8a3a5a", cx - w - 6, y - 2, 2, 2); nyF(f, "#8a3a5a", cx + w + 4, y - 2, 2, 2); y -= 3; } nyF(f, "#ffbe5a", cx, y - 8, 1, 8); };
      pag(Math.round(W * 0.85), H / 210, 5); pag(Math.round(W * 0.1), H / 260, 3);
      for (let x = 0; x < W; x++) { const e = Math.abs(x - W / 2) / (W / 2); if (e > 0.62) nyF(f, "#1a0c2e", x, hz - Math.round((e - 0.62) * 9 + (x % 3)), 1, 12); }
      const ln = []; for (let i = 0; i < Math.max(12, Math.round(W / 14)); i++) ln.push([R(), R(), 0.5 + R() * 0.8, R() * 6, i % 3 ? 0 : 1]); ln.sort((a, c) => a[4] - c[4]);
      return { hz, back, front, ln, stars: nyStars(R, W, hz * 0.5, Math.round(W * hz / 700)) };
    },
    mid(g, S, W, H, t) {
      for (const l of S.ln) { const big = l[4], p = (l[1] + t * 0.012 * l[2]) % 1, x = Math.round(l[0] * W + Math.sin(t * 0.4 + l[3]) * 5), y = Math.round(S.hz - p * (S.hz + 14)), w = big ? 7 : 4, h = big ? 9 : 5, fl = 0.8 + 0.2 * Math.sin(t * 4 + l[3] * 5); g.globalAlpha = Math.min(1, p * 9, (1 - p) * 6); nyGlow(g, x + w / 2, y + h / 2, big ? 14 : 8, "255,170,70", (0.4 * fl).toFixed(3)); nyF(g, "#ff8a3a", x, y, w, h); nyF(g, "#ffb850", x + 1, y + (big ? 2 : 1), w - 2, h - (big ? 3 : 2)); nyF(g, "#fff0b0", x + (w >> 1) - (big ? 1 : 0), y + h - (big ? 4 : 2), big ? 3 : 1, big ? 3 : 1); nyF(g, "#a83a2a", x + 1, y + h, w - 2, 1); } g.globalAlpha = 1;
    },
    top(g, S, W, H, t) { nyWater(g, W, H, S.hz, t, 0.34, "#2a1040"); } },
  { id: "lab", name: "The Lab", make(W, H) { return { hz: Math.round(H * 0.65), lab: 1, stars: [] }; }, mid() {}, top() {} }
];
/* ---------------- the sign, the theme button, the download button ---------------- */
function nyUI() {
  const h1 = document.querySelector("main.ui h1"), foot = document.querySelector("main.ui .foot"); if (!h1 || !foot || document.getElementById("nySign")) return;
  const s = document.createElement("style");
  s.textContent =
    "@font-face{font-family:EvoNeon;src:url(data:font/woff2;base64," + NY_FONTS.neon + ") format('woff2');font-display:block}" +
    "@font-face{font-family:EvoScript;src:url(data:font/woff2;base64," + NY_FONTS.script + ") format('woff2');font-display:block}" +
    "#nyRow{display:flex;align-items:center;justify-content:center;gap:clamp(16px,3vw,44px);max-width:100%}#nyRow h1{font-size:clamp(26px,min(7.9vw,13vh),104px)}" +
    "#nySign{flex:none;font-size:clamp(17px,min(3.7vw,6.4vh),52px);line-height:1;text-align:center;white-space:nowrap;animation-delay:1s}" +
    "#nyBob{animation:nyBob 4s ease-in-out infinite}@keyframes nyBob{0%,100%{transform:rotate(-4deg)}50%{transform:translateY(-.14em) rotate(-2.5deg)}}" +
    "#nySign .hp{display:block;font-family:EvoScript,cursive;font-size:1.7em;line-height:1.05;padding:0 .2em;margin-bottom:-.06em;color:transparent;background:linear-gradient(100deg,#ffb52e 0 38%,#fffbe2 50%,#ffb52e 62% 100%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 .05em 0 #6a2a00) drop-shadow(0 0 .16em #ff9a1a99);animation:nyShine 3.4s linear infinite}@keyframes nyShine{from{background-position:130% 0}to{background-position:-30% 0}}" +
    "#nySign .ny{display:block;font-family:EvoNeon,sans-serif;letter-spacing:.03em}#nySign .ny i{display:inline-block;font-style:normal;color:#ff7ac0;text-shadow:0 0 .1em currentColor,.04em .05em 0 #1a0630,0 0 .3em #1a0630,0 0 .6em currentColor;animation:nyOn .7s steps(1) both,nyHue 4.8s ease-in-out infinite;animation-delay:calc(1.5s + var(--i)*.13s),calc(2.4s + var(--i)*.22s)}#nySign .ny i.sp{margin-left:.24em}" +
    "@keyframes nyOn{0%{opacity:.1}35%{opacity:.8}50%{opacity:.25}70%,100%{opacity:1}}@keyframes nyHue{0%,100%{color:#ff7ac0}33%{color:#ffd86a}66%{color:#6ae4ff}}" +
    ".nyOff #nySign,.nyOff #nyFx{display:none}" +
    "#nyFx{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;image-rendering:pixelated}" +
    "#nyBar{display:flex;gap:10px;margin-bottom:10px;animation-delay:1.3s}#nyBar button{font:inherit;font-size:8px;line-height:1.4;min-height:30px;padding:6px 10px;border:0;cursor:pointer;color:#dff4ff;background:#0a1026cc;box-shadow:inset 0 0 0 2px #9be7ff66}#nyBar button:hover,#nyBar button:focus-visible{outline:0;box-shadow:inset 0 0 0 2px #ffe070;color:#ffe070}#nyBar button:disabled{opacity:.7;cursor:default}" +
    "main.ui .menu{margin-bottom:clamp(14px,4vh,44px);gap:clamp(18px,3vh,26px)}" +
    ".tag{text-shadow:2px 2px 0 #0b1430,0 0 .6em #0b1430!important}" +
    "@media (max-height:460px){.ui{padding-top:20px}.btn{padding-block:.8em}#nyBar{margin-bottom:4px}#nyBar button{min-height:26px;padding:4px 10px}main.ui .menu{margin-bottom:10px}}" +
    "@media (max-aspect-ratio:1/1){#nyRow{flex-direction:column;gap:clamp(12px,2vh,24px)}#nyRow h1{font-size:clamp(26px,min(11.4vw,13vh),104px)}#nySign{font-size:clamp(22px,min(8.4vw,5.6vh),60px)}}" +
    "@media (prefers-reduced-motion:reduce){#nyBob,#nySign .hp{animation:none}#nySign .hp{background-position:50% 0}#nySign .ny i{animation:nyHue 8s ease-in-out infinite}}";
  document.head.appendChild(s);
  const row = document.createElement("div"); row.id = "nyRow"; h1.parentNode.insertBefore(row, h1); row.appendChild(h1);
  const d = document.createElement("div"); d.id = "nySign"; d.className = "in"; d.setAttribute("role", "img"); d.setAttribute("aria-label", "Happy New Year");
  d.innerHTML = '<div id="nyBob"><span class="hp">Happy</span><span class="ny">' + [..."NEWYEAR"].map((c, i) => '<i style="--i:' + i + '"' + (i === 3 ? ' class="sp"' : "") + ">" + c + "</i>").join("") + "</span></div>"; row.appendChild(d);
  const bar = document.createElement("div"); bar.id = "nyBar"; bar.className = "in"; bar.innerHTML = '<button type="button" id="nyTheme"></button><button type="button" id="nyDl">Download game</button>'; foot.parentNode.insertBefore(bar, foot);
  document.getElementById("nyTheme").onclick = () => { NY.picked = true; nyGo((NY.to < 0 ? NY.i : NY.to) + 1); try { localStorage.setItem("evoTheme", NY_TH[NY.to].id); } catch (e) {} $sx("click"); };
  /* the save menu already knows how to build the game file: use it, and say here what it says there */
  const dl = document.getElementById("nyDl"), m = document.getElementById("svMsg"); let bt = 0;
  dl.onclick = () => { const b = document.getElementById("svGame"); if (!b) return; NY.dl = true; dl.textContent = "Preparing…"; setTimeout(() => { b.click(); }, 0); };
  if (m) new MutationObserver(() => { if (!NY.dl) return; dl.textContent = (m.textContent || "").split(/(?<=\.)\s/)[0]; clearTimeout(bt); bt = setTimeout(() => { NY.dl = false; dl.textContent = "Download game"; }, 5000); }).observe(m, { childList: true, characterData: true, subtree: true });
  const c = document.createElement("canvas"); c.id = "nyFx"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c); NY.cv = c; NY.g = c.getContext("2d");
  try { const k = NY_TH.findIndex((q) => q.id === localStorage.getItem("evoTheme")); if (k >= 0) { NY.i = k; NY.picked = true; } } catch (e) {}
  nyLabel(); nySize(); addEventListener("resize", nySize);
}
function nyLabel() { const b = document.getElementById("nyTheme"); if (b) b.textContent = "Theme: " + NY_TH[NY.to < 0 ? NY.i : NY.to].name; }
function nyGo(k) { NY.to = ((k % NY_TH.length) + NY_TH.length) % NY_TH.length; nyLabel(); }
function nySize() {
  NY.px = Math.max(2, Math.round(Math.min(innerHeight, innerWidth * 1.1) / 190)); NY.W = Math.ceil(innerWidth / NY.px); NY.H = Math.ceil(innerHeight / NY.px);
  NY.cv.width = NY.W; NY.cv.height = NY.H; NY.fx = nyCv(NY.W, NY.H); NY.fg = NY.fx.getContext("2d"); NY.ps.length = NY.rk.length = 0; nyScene();
}
function nyScene() { NY.S = NY_TH[NY.i].make(NY.W, NY.H); NY.since = NY.t; }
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
function nySpot() { const tall = NY.W < NY.H, l = Math.random() < 0.5; return tall ? [0.12 + Math.random() * 0.76, 0.4 + Math.random() * 0.14] : [l ? 0.08 + Math.random() * 0.2 : 0.72 + Math.random() * 0.2, 0.36 + Math.random() * 0.12]; }
function nyLaunch() {
  const [u, v] = nySpot(), x = u * NY.W, ty = v * NY.H, y0 = NY.S.hz, c = NY_COL[(Math.random() * NY_COL.length) | 0]; if (nyRM()) return nyBurst(x, ty, c);
  NY.rk.push({ x, y: y0, vx: (Math.random() - 0.5) * 8, vy: -Math.sqrt(2 * 70 * Math.max(8, y0 - ty)), c }); nyPop("up", u * 1.4 - 0.7);
}
function nyBurst(x, y, c) {
  const R = Math.min(NY.H * 0.5, NY.W * 0.42), kind = (Math.random() * 4) | 0, c2 = NY_COL[(Math.random() * NY_COL.length) | 0], still = nyRM();
  const add = (n, sp, col, life, gr, sq) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; let vx = Math.cos(a) * sp, vy = Math.sin(a) * sp * sq; const p = { x, y, vx, vy, c: col, t: 0, life: life * (0.85 + Math.random() * 0.3), gr }; if (still) { p.x += vx * 0.4; p.y += vy * 0.4; p.vx = p.vy = p.gr = 0; p.life *= 1.8; p.st = 1; } NY.ps.push(p); } };
  if (kind === 0) { add(26, R, c, 1.5, 14, 1); add(16, R * 0.6, c, 1.4, 14, 1); add(8, R * 0.25, c2, 1.3, 14, 1); }
  else if (kind === 1) { add(30, R, c, 1.5, 10, 1); add(10, R * 0.3, c2, 1.4, 10, 1); }
  else if (kind === 2) { add(22, R * 0.95, NY_COL[0], 2.2, 26, 1); add(14, R * 0.55, NY_COL[0], 2.1, 26, 1); }
  else { add(24, R, c, 1.5, 12, 1); add(24, R * 0.62, c2, 1.5, 12, 1); }
  if (NY.ps.length > 360) NY.ps.splice(0, NY.ps.length - 360);
  NY.bursts++; nyPop("boom", x / NY.W * 1.4 - 0.7);
}
function nyFire(dt) {
  for (let i = NY.rk.length - 1; i >= 0; i--) { const r = NY.rk[i]; r.vy += 70 * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (r.vy > -4) { NY.rk.splice(i, 1); nyBurst(r.x, r.y, r.c); } }
  const dr = Math.exp(-2.3 * dt); for (let i = NY.ps.length - 1; i >= 0; i--) { const p = NY.ps[i]; p.t += dt; if (p.t > p.life) { NY.ps.splice(i, 1); continue; } p.vx *= dr; p.vy = p.vy * dr + p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  const g = NY.fg; g.globalCompositeOperation = "destination-out"; g.globalAlpha = 1 - Math.pow(0.012, dt); g.fillRect(0, 0, NY.W, NY.H); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  if (NY.ps.some((p) => p.st)) g.clearRect(0, 0, NY.W, NY.H);
  for (const r of NY.rk) { nyF(g, "#fff6c8", r.x, r.y, 1, 2); nyF(g, r.c[0], r.x, r.y + 2, 1, 1); }
  for (const p of NY.ps) { const k = p.t / p.life; g.globalAlpha = p.st ? Math.sin(k * 3.14) : k < 0.55 ? 1 : 1 - (k - 0.55) * 2.1; nyF(g, k < 0.2 ? p.c[1] : p.c[0], p.x, p.y, k < 0.4 ? 2 : 1, k < 0.4 ? 2 : 1); } g.globalAlpha = 1;
}
/* ---------------- one frame ---------------- */
function nyPaint() {
  const g = NY.g, S = NY.S, T = NY_TH[NY.i], W = NY.W, H = NY.H, t = NY.t; g.clearRect(0, 0, W, H);
  if (!S.lab) g.drawImage(S.back, 0, 0);
  for (const s of S.stars) { g.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * s[3] * 0.6 + s[2])); nyF(g, "#fff8ea", s[0], s[1], 1, 1); } g.globalAlpha = 1;
  T.mid(g, S, W, H, t); g.drawImage(NY.fx, 0, 0); if (!S.lab) { g.drawImage(S.front, 0, 0); T.top(g, S, W, H, t); }
  if (NY.fade > 0) { g.globalAlpha = Math.min(1, NY.fade); g.fillStyle = "#04060f"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
function nyLoop(now) {
  const home = nyHome(); if (!document.hidden) document.body.classList.toggle("nyOff", !home); /* a glowing sign animating BEHIND the game halves its frame rate */
  if (!home) { NY.cv.hidden = true; NY.last = 0; NY.ps.length = NY.rk.length = 0; return void setTimeout(() => requestAnimationFrame(nyLoop), 300); }
  requestAnimationFrame(nyLoop); if (NY.last && now - NY.last < 30) return; /* 30 frames a second is plenty for pixel art, and kind to phones */
  try {
    NY.cv.hidden = false; const dt = NY.last ? Math.min(0.08, (now - NY.last) / 1000) : 0.033, rm = nyRM(); NY.last = now; NY.t += dt * (rm ? 0.3 : 1); NY.frames++;
    if (!NY.picked && NY.to < 0 && NY.t - NY.since > (rm ? 6 : 20)) nyGo(NY.i + 1);
    if (NY.to >= 0) { NY.fade += dt * 3; if (NY.fade >= 1) { NY.i = NY.to; NY.to = -1; NY.ps.length = NY.rk.length = 0; NY.fg.clearRect(0, 0, NY.W, NY.H); nyScene(); } } else if (NY.fade > 0) NY.fade = Math.max(0, NY.fade - dt * 2);
    if (now > NY.next && NY.to < 0) { nyLaunch(); NY.next = now + (rm ? 2200 : 700 + Math.random() * 700); }
    nyFire(dt); nyPaint();
  } catch (e) { if (!NY.err) { NY.err = 1; console.error("new year", e); } }
}
try { nyUI(); if (NY.cv) requestAnimationFrame(nyLoop); } catch (e) { console.error("new year", e); }
window.__evoNY = NY; NY.go = (id) => nyGo(NY_TH.findIndex((q) => q.id === id)); NY.pick = () => { NY.picked = true; }; NY.themes = NY_TH.map((q) => q.id);
