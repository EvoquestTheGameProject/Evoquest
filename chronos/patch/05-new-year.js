/* ======================= HAPPY NEW YEAR: THE HOME SCREEN =======================
   A neon "Happy NEW YEAR" sign beside the EvoQuest title (under it on tall phones) and pixel fireworks over the lab.
   * The sign uses two embedded fonts (04-new-year-fonts.js), so it works offline.
   * The fireworks are drawn behind the title and the buttons, on the background's chunky pixel grid. They only run while
     the home screen is showing. No screen flashes and fewer than two soft bursts a second (photosensitivity); with
     "reduce motion" on, the bursts are a still picture and the sign does not pulse.
   * Once per visit the ElevenLabs greeting plays (voices/clips/newyear.mp3), unless sound or VOICE is off. */
const NY = { ps: [], rk: [], next: 0, last: 0, bursts: 0, cv: null, g: null, W: 0, H: 0, px: 5, hi: 0, still: 0 };
const NY_COL = [["#ffe070", "#fff6c8"], ["#ff5aa8", "#ffc0e0"], ["#5ae0ff", "#d8faff"], ["#8be86b", "#e4ffd0"], ["#ff8a3a", "#ffe0a0"], ["#b48aff", "#eadcff"]];
const nyRM = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function nyHome() { const gm = document.getElementById("gm"), cut = document.getElementById("cut"); return document.body.classList.contains("go") && gm && gm.hidden && cut && cut.hidden && !document.hidden; }
function nySign() {
  const h1 = document.querySelector("main.ui h1"); if (!h1 || document.getElementById("nySign")) return;
  const s = document.createElement("style");
  s.textContent =
    "@font-face{font-family:EvoNeon;src:url(data:font/woff2;base64," + NY_FONTS.neon + ") format('woff2');font-display:block}" +
    "@font-face{font-family:EvoScript;src:url(data:font/woff2;base64," + NY_FONTS.script + ") format('woff2');font-display:block}" +
    "#nyRow{display:flex;align-items:center;justify-content:center;gap:clamp(16px,2.8vw,40px);max-width:100%}" +
    "#nyRow h1{font-size:clamp(26px,min(7.9vw,13vh),104px)}" +
    "#nySign{position:relative;flex:none;font-size:clamp(17px,min(3.8vw,6.6vh),54px);line-height:1;text-align:center;white-space:nowrap;transform:rotate(-7deg);animation-delay:1.1s}" +
    "#nySign .hp,#nySign .ny{display:block}" +
    "#nySign .hp{font-family:EvoScript,cursive;font-size:1.75em;line-height:.8;color:#ffe9a0;position:relative;z-index:1;margin:0 0 .1em -.7em;text-shadow:0 0 .05em #fff6c8,0 0 .18em #ffb020,0 0 .5em #ff8a00,.05em .06em 0 #5a2a00}" +
    "#nySign .ny{font-family:EvoNeon,sans-serif;letter-spacing:.02em;text-shadow:0 0 .08em currentColor,0 0 .4em currentColor,.04em .05em 0 #12041c}" +
    "#nySign .ny i{font-style:normal;color:#ff8ac8}#nySign .ny i+i{color:#8af0ff;margin-left:.22em}" +
    "#nySign .ny{animation:nyGlow 3.6s ease-in-out infinite}@keyframes nyGlow{50%{filter:brightness(1.22)}}" +
    "#nyFx{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;image-rendering:pixelated}" +
    "@media (max-aspect-ratio:1/1){#nyRow{flex-direction:column;gap:clamp(12px,2.2vh,26px)}#nyRow h1{font-size:clamp(26px,min(11.4vw,13vh),104px)}#nySign{font-size:clamp(24px,min(9vw,6vh),64px)}}" +
    "@media (prefers-reduced-motion:reduce){#nySign .ny{animation:none}}";
  document.head.appendChild(s);
  const row = document.createElement("div"); row.id = "nyRow"; h1.parentNode.insertBefore(row, h1); row.appendChild(h1);
  const d = document.createElement("div"); d.id = "nySign"; d.className = "in"; d.setAttribute("role", "img"); d.setAttribute("aria-label", "Happy New Year");
  d.innerHTML = '<span class="hp">Happy</span><span class="ny"><i>NEW</i><i>YEAR</i></span>'; row.appendChild(d);
  const c = document.createElement("canvas"); c.id = "nyFx"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c); NY.cv = c; NY.g = c.getContext("2d");
  nySize(); addEventListener("resize", () => { nySize(); NY.still = 0; });
}
function nySize() {
  NY.px = Math.max(3, Math.round(Math.min(innerHeight, innerWidth * 0.9) / 180)); NY.W = Math.ceil(innerWidth / NY.px); NY.H = Math.ceil(innerHeight / NY.px);
  NY.cv.width = NY.W; NY.cv.height = NY.H; NY.ps.length = 0; NY.rk.length = 0;
}
function nyLaunch() {
  /* mostly over the sides, where the lab wall is empty, sometimes behind the title */
  const u = Math.random(), x = u < 0.42 ? 0.06 + Math.random() * 0.24 : u < 0.84 ? 0.7 + Math.random() * 0.24 : 0.32 + Math.random() * 0.36;
  const y0 = NY.H * 0.66, ty = NY.H * (0.08 + Math.random() * 0.34), v = Math.sqrt(2 * 62 * (y0 - ty));
  NY.rk.push({ x: x * NY.W, y: y0, vx: (Math.random() - 0.5) * 8, vy: -v, c: NY_COL[(Math.random() * NY_COL.length) | 0] });
}
function nyBurst(x, y, c) {
  const kind = ["peony", "ring", "willow", "double"][(Math.random() * 4) | 0], R = Math.min(NY.W, NY.H * 1.4) * (0.17 + Math.random() * 0.08), c2 = NY_COL[(Math.random() * NY_COL.length) | 0];
  const add = (n, sp, jit, col, life, gr, sq) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.12, v = sp * (1 - jit * Math.random()); NY.ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * sq, c: col, t: 0, life: life * (0.8 + Math.random() * 0.4), gr }); } };
  if (kind === "ring") { add(30, R * 1.7, 0.03, c, 1.5, 10, 0.55); add(16, R * 0.8, 0.5, c2, 1.3, 12, 1); }
  else if (kind === "willow") add(46, R * 1.5, 0.75, NY_COL[0], 2.3, 20, 1);
  else if (kind === "double") { add(32, R * 1.8, 0.08, c, 1.5, 12, 1); add(20, R * 0.95, 0.08, c2, 1.5, 12, 1); }
  else add(54, R * 1.8, 0.8, c, 1.7, 13, 1);
  if (NY.ps.length > 420) NY.ps.splice(0, NY.ps.length - 420);
  NY.bursts++;
}
function nyStep(dt) {
  for (let i = NY.rk.length - 1; i >= 0; i--) { const r = NY.rk[i]; r.vy += 62 * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (r.vy > -3) { NY.rk.splice(i, 1); nyBurst(r.x, r.y, r.c); } }
  const dr = Math.exp(-2.1 * dt);
  for (let i = NY.ps.length - 1; i >= 0; i--) { const p = NY.ps[i]; p.t += dt; if (p.t > p.life) { NY.ps.splice(i, 1); continue; } p.vx *= dr; p.vy = p.vy * dr + p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
}
function nyDraw(fade) {
  const g = NY.g; g.globalCompositeOperation = "destination-out"; g.globalAlpha = fade; g.fillStyle = "#000"; g.fillRect(0, 0, NY.W, NY.H); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  for (const r of NY.rk) { g.fillStyle = "#fff6c8"; g.fillRect(r.x | 0, r.y | 0, 1, 1); g.fillStyle = r.c[0]; g.globalAlpha = 0.7; g.fillRect(r.x | 0, (r.y | 0) + 1, 1, 2); g.globalAlpha = 1; }
  for (const p of NY.ps) { const k = p.t / p.life; if (k > 0.65 && ((p.t * 14 + p.vx) | 0) % 2) continue; g.globalAlpha = k < 0.5 ? 1 : 1 - (k - 0.5) * 1.6; g.fillStyle = k < 0.22 ? p.c[1] : p.c[0]; const z = k < 0.45 ? 2 : 1; g.fillRect(p.x | 0, p.y | 0, z, z); }
  g.globalAlpha = 1;
}
function nyLoop(now) {
  if (!nyHome()) { if (NY.ps.length || NY.rk.length || NY.still) { NY.ps.length = NY.rk.length = 0; NY.still = 0; NY.g.clearRect(0, 0, NY.W, NY.H); } NY.cv.hidden = true; NY.last = 0; return void setTimeout(() => requestAnimationFrame(nyLoop), 300); }
  NY.cv.hidden = false;
  if (nyRM()) {
    if (!NY.still) { NY.still = 1; NY.g.clearRect(0, 0, NY.W, NY.H); for (const [x, y, i] of [[0.12, 0.16, 0], [0.88, 0.42, 1], [0.24, 0.4, 2], [0.93, 0.12, 3]]) { nyBurst(x * NY.W, y * NY.H, NY_COL[i]); } for (let i = 0; i < 24; i++) { nyStep(1 / 40); if (i > 8) nyDraw(0.1); } NY.ps.length = 0; }
    return void setTimeout(() => requestAnimationFrame(nyLoop), 500);
  }
  const dt = NY.last ? Math.min(0.05, (now - NY.last) / 1000) : 0.016; NY.last = now;
  if (!NY.hi) NY.hi = now + 1500;
  if (now > NY.next) { nyLaunch(); NY.next = now + 620 + Math.random() * 520; }
  nyStep(dt); nyDraw(1 - Math.pow(0.004, dt));
  /* the spoken greeting: once, when sound has been unlocked by a click or key */
  if (NY.hi > 0 && now > NY.hi && window.__evoG) { const A = window.__audio, c = A && A.ctx && A.ctx(); if (c && c.state === "running" && !A.muted()) { NY.hi = -1; try { nvGreet("newyear"); } catch (e) {} } }
  requestAnimationFrame(nyLoop);
}
try { nySign(); if (NY.cv) requestAnimationFrame(nyLoop); } catch (e) { console.error("new year", e); }
window.__evoNY = NY;
