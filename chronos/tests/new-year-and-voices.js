/* The New Year home screen (sign, themes, fireworks, download) and character voices.
   node tests/new-year-and-voices.js [game.html] [shotdir]
   The browser's speech is replaced by a fake that records what it is asked to say (headless Chromium has no voices).
   Every scenario runs in its own page, all at once. */
const { chromium } = require("playwright"), path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "EvoQuest_Chronos_Chapter_3.html")), SHOTS = process.argv[3] || "";
let fails = 0; const out = [];
const FAKE = (mode) => {
  if (mode === "none") return; const said = window.__said = []; let cur = null;
  const S = { speaking: false, pending: false, getVoices: () => [{ lang: "en-US", localService: true, name: "A" }, { lang: "en-GB", localService: true, name: "B" }], addEventListener() {},
    cancel() { const u = cur; cur = null; S.speaking = false; if (u) { clearTimeout(u._t); setTimeout(() => u.onerror && u.onerror({ error: "canceled" })); } },
    speak(u) { if (mode === "refuse") return void setTimeout(() => u.onerror({ error: "not-allowed" }), 20); cur = u; S.speaking = true; setTimeout(() => { if (cur === u) { said.push(u.text); u.onstart && u.onstart(); u._t = setTimeout(() => { cur = null; S.speaking = false; u.onend(); }, 500); } }, 20); } };
  Object.defineProperty(window, "speechSynthesis", { value: S }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
};
async function open(b, mode, opt = {}) {
  const c = await b.newContext({ viewport: opt.size || { width: 960, height: 540 }, reducedMotion: opt.rm ? "reduce" : "no-preference" }), p = await c.newPage(); p.errs = [];
  p.on("pageerror", (e) => p.errs.push(e.message)); p.on("console", (m) => { if (m.type() === "error") p.errs.push(m.text()); });
  await p.addInitScript(FAKE, mode); await p.addInitScript(() => { window.__evoSkipIntro = 1; window.__evoP6Test = 1; window.__evoArcade = 1; });
  await p.goto("file://" + HTML); p.E = (s) => p.evaluate((s) => window.__evoP6.eval(s), s);
  p.play = async () => { await p.waitForFunction(() => window.startGame && window.__evoNV); await p.mouse.click(3, 300); await p.evaluate(() => window.startGame("Tester", { gd: 0, hs: 2, hc: 2, sk: 5, fc: 0, ey: 0, gl: 0, bs: 0, bc: 2, mo: 0, cl: 3, oc: 9, tc: 3 })); await p.waitForTimeout(500); };
  p.shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + ".png") }); };
  return p;
}
const T = [];
const test = (name, fn) => T.push([name, fn]);
const LONG = "<b>TOUCH PADS.</b> Some pads in the floor are armed and zap whatever steps on them. Tap ahead with the crowbar to feel for them.";
const home = async (p) => { await p.waitForFunction(() => document.body.classList.contains("go"), null, { timeout: 30000 }); await p.waitForTimeout(2600); };

for (const [w, h] of [[1280, 720], [1024, 768], [844, 390], [390, 844], [320, 568]]) test("home " + w + "x" + h, async (b, ok) => {
  const p = await open(b, "none", { size: { width: w, height: h } }); await home(p);
  const r = await p.evaluate(() => { const q = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }; return { h: q("h1"), s: q("#nySign"), tag: q(".tag"), play: q("#play"), cb: q("#cb"), foot: q(".foot"), W: innerWidth, H: innerHeight, f: document.fonts.check("20px EvoNeon", "NEW") && document.fonts.check("20px EvoScript", "Happy"), lab: document.querySelector("#nySign").getAttribute("aria-label") }; });
  ok(r.f && r.lab === "Happy New Year", "sign fonts loaded, label right");
  ok(r.h.l >= 0 && r.s.l >= 0 && r.s.r <= r.W && r.s.t >= 0, "title and sign inside the screen");
  ok(w > h ? r.s.l >= r.h.r - 4 && r.s.t < r.h.b : r.s.t >= r.h.b - 12, w > h ? "sign is beside the title" : "sign is under the title");
  ok(r.s.b <= r.play.t && r.play.b <= r.cb.t && r.foot.b <= r.H + 1, "nothing overlaps the buttons");
  await p.waitForFunction(() => window.__evoNY.bursts >= 2, null, { timeout: 20000 }); ok(true, "fireworks burst");
  const bar = await p.evaluate(() => { const q = document.querySelector("#nyBar").getBoundingClientRect(), c = document.querySelector("#cb").getBoundingClientRect(), f = document.querySelector(".foot").getBoundingClientRect(); return q.top >= c.bottom && q.bottom <= f.top + 1 && q.left >= 0 && q.right <= innerWidth; }); ok(bar, "theme and download buttons fit"); return p;
});
test("home: things move, themes change, choice kept, no voice, quiet in play", async (b, ok) => {
  const p = await open(b, "ok"); await home(p); const snap = () => p.evaluate(() => __evoNY.cv.toDataURL());
  const a = await snap(); await p.waitForTimeout(700); ok(a !== await snap(), "the scene is animated");
  ok(await p.evaluate(() => document.getAnimations().filter((q) => q.playState === "running" && /ny/.test(q.animationName)).length) >= 5, "the sign is animated");
  for (let i = 0; i < 2; i++) { const n = await p.evaluate(() => __evoNY.i); await p.click("#nyTheme"); await p.waitForFunction((n) => __evoNY.i === (n + 1) % 2, n, { timeout: 8000 }); } ok(true, "the button switches between the two themes");
  ok(await p.evaluate(() => __evoNY.themes.join()) === "snow,lab", "only Snowy Peaks and the Lab"); await p.click("#nyTheme"); ok(await p.evaluate(() => localStorage.getItem("evoTheme")) === "lab", "the picked theme is saved"); await p.waitForFunction(() => __evoNY.i === 1 && __evoNY.fade === 0 && __evoNY.bursts > 3, null, { timeout: 15000 }); ok(await p.evaluate(() => __evoNY.S.tb.length) === 3, "the lab extras run");
  await p.waitForTimeout(1500); ok(await p.evaluate(() => __said.length === 0 && __evoNV.NV.said === 0), "nobody talks on the home screen");
  await p.play(); await p.waitForTimeout(600); const m = await p.evaluate(() => __evoNY.frames); await p.waitForTimeout(1200); ok(await p.evaluate(() => __evoNY.frames) === m && await p.evaluate(() => __evoNY.cv.hidden), "the home scene stops during play"); ok(await p.evaluate(() => document.getAnimations().filter((q) => /^ny/.test(q.animationName)).length) === 0, "and so does the sign (it halved the game's frame rate)"); return p;
});
test("home: reduced motion has no rockets", async (b, ok) => { const p = await open(b, "none", { rm: 1 }); await home(p); await p.waitForTimeout(2500); ok(await p.evaluate(() => __evoNY.rk.length === 0 && __evoNY.bursts > 0 && __evoNY.ps.every((q) => q.vx === 0 && q.vy === 0)), "bursts bloom in place"); return p; });
test("download: the file is the whole game and starts", async (b, ok) => {
  const p = await open(b, "none"); await home(p); const [d] = await Promise.all([p.waitForEvent("download"), p.click("#nyDl")]); const f = path.join(require("os").tmpdir(), "evo-dl-" + process.pid + ".html"); await d.saveAs(f);
  const sz = require("fs").statSync(f).size; ok(sz > 0.98 * require("fs").statSync(HTML).size, "full size: " + (sz / 1048576).toFixed(2) + " MB");
  const q = await b.newPage(), errs = []; q.on("pageerror", (e) => errs.push(e.message)); await q.addInitScript(() => { window.__evoSkipIntro = 1; }); await q.goto("file://" + f); await q.waitForFunction(() => document.body.classList.contains("go") && window.__evoNY && window.__evoPad && document.getElementById("evoJBtn"), null, { timeout: 30000 }); ok(!errs.length, "the downloaded game starts, journal and controller included " + errs.join("|")); await q.close(); require("fs").unlinkSync(f); return p;
});
test("download on claude.ai goes through the viewer's save dialog", async (b, ok) => {
  const c = await b.newContext(), p = await c.newPage(); p.errs = []; p.on("pageerror", (e) => p.errs.push(e.message)); await p.addInitScript(() => { window.__evoSkipIntro = 1; window.claude = { use: async (n) => n === "downloads" ? { save: async (r) => { window.__sv = [r.filename, r.data.size]; return { status: "saved" }; } } : null }; });
  await p.goto("file://" + HTML); await home(p); await p.click("#nyDl"); await p.waitForFunction(() => window.__sv, null, { timeout: 10000 }); const r = await p.evaluate(() => __sv); ok(/\.html$/.test(r[0]) && r[1] > 4e6, "saved " + r[0]); await p.waitForFunction(() => document.getElementById("nyDl").textContent === "Saved."); ok(true, "and says so"); return p;
});
const hid = (p) => p.evaluate(() => { const c = document.getElementById("tnCap"); return getComputedStyle(c).opacity === "0"; });
test("character voices: captions are heard, not read; nothing else talks", async (b, ok) => {
  const p = await open(b, "ok"); await p.play();
  await p.E("tnCap('Daylight… I made it out.')"); ok(await hid(p), "caption hidden"); await p.E("tnCap(\"It's still in there. Too big to squeeze any further.\")"); await p.waitForTimeout(1500);
  const s = await p.evaluate(() => __said); ok(s.some((x) => /Daylight/.test(x)) && s.some((x) => /still in there/.test(x)), "both captions spoken in full, one after the other");
  await p.evaluate(() => { __said.length = 0; }); await p.E("tnCap('')"); await p.E("toast(" + JSON.stringify(LONG) + ",6000)"); await p.E("crCard('CHAPTER 3','THE POWER PLANT')"); await p.waitForTimeout(700);
  ok(/armed and zap/.test(await p.evaluate(() => document.getElementById("gt").textContent)), "message box keeps its text"); ok(await p.evaluate(() => __said.length) === 0, "messages and titles are not read out"); await p.shot("play");
  await p.E("tnCap('Water! Finally, some water.')"); await p.keyboard.press("v"); ok(!(await hid(p)), "V: voice + text"); await p.keyboard.press("v"); ok(!(await hid(p)) && await p.evaluate(() => localStorage.getItem("evoVoice")) === "0", "V: text only, saved"); await p.keyboard.press("v"); ok(await hid(p), "V: voice again");
  return p;
});
test("a recorded clip is used", async (b, ok) => {
  const p = await open(b, "none"); await p.play();
  await p.evaluate(() => { const n = 8000, u = new Uint8Array(44 + n), d = new DataView(u.buffer), w = (o, s) => [...s].forEach((c, i) => (u[o + i] = c.charCodeAt(0))); w(0, "RIFF"); d.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, "data"); d.setUint32(40, n, true); u.fill(128, 44); window.__wav = btoa(String.fromCharCode(...u)); });
  await p.E("EV_CLIPS[nvKey('you', nvClean('Water at last!'))]=window.__wav;NV.ok=true"); await p.E("tnCap('Water at last!')"); await p.waitForTimeout(500); ok(await hid(p) && await p.evaluate(() => __evoNV.NV.clips) === 1, "clip played, caption hidden"); return p;
});
for (const mode of ["none", "refuse"]) test("voice missing (" + mode + "): every word is on screen", async (b, ok) => {
  const p = await open(b, mode); await p.play(); await p.E("tnCap('Daylight… I made it out.')"); await p.waitForTimeout(300); ok(!(await hid(p)), "caption visible");
  await p.E("tnCap('')"); await p.E("toast(" + JSON.stringify(LONG) + ",6000)"); await p.waitForTimeout(300); ok(/armed and zap/.test(await p.evaluate(() => document.getElementById("gt").textContent)), "full message visible"); await p.shot("toast-" + mode); return p;
});
test("sound muted: text returns", async (b, ok) => { const p = await open(b, "ok"); await home(p); await p.mouse.click(3, 300); await p.waitForTimeout(900); await p.click("#musicBtn"); ok(await p.evaluate(() => window.__audio.muted()), "muted"); await p.play(); await p.E("tnCap('Daylight… I made it out.')"); ok(!(await hid(p)), "caption visible"); const sd = await p.evaluate(() => __said); ok(sd.length === 0, "nothing spoken " + sd.join("|")); return p; });
test("chapter 1 dialogue", async (b, ok) => {
  const p = await open(b, "ok"); await p.waitForFunction(() => window.__evoNV); await p.mouse.click(3, 300); await p.evaluate(() => { document.getElementById("cut").hidden = false; });
  await p.evaluate(() => { window.__d = 0; __evoNV.say("DR. VALE  /  INTAKE AGENT", "That is the promise. Welcome to the future.").then(() => (window.__d = 1)); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById("dlg").hidden), "no dialogue box while it is spoken"); await p.waitForFunction(() => window.__d); ok(await p.evaluate(() => __evoNV.NV.log.some((l) => l[0] === "vale")), "Dr. Vale has a voice, and the scene moves on");
  await p.evaluate(() => { __evoNV.nvMode(true, true); window.__d = 0; __evoNV.say("", "The pathogen did not kill the world.").then(() => (window.__d = 1)); }); await p.waitForTimeout(400); ok(!(await p.evaluate(() => document.getElementById("dlg").hidden)), "TEXT on: the box is back"); return p;
});
test("dreams", async (b, ok) => {
  const p = await open(b, "ok"); await p.play(); await p.evaluate(() => { __evoDream.play("fair"); const d = __evoDream.st(); d.f = 466; }); await p.waitForTimeout(1300);
  ok(await p.evaluate(() => __said.some((x) => /A fair! Right on top/.test(x))), "dream line spoken"); await p.shot("dream-heard");
  const px = () => p.evaluate(() => { const c = document.getElementById("ndCv"), d = c.getContext("2d").getImageData(10, 194, 200, 20).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 200) n++; return n; });
  ok(await px() === 0, "no subtitle under the dream"); await p.evaluate(() => __evoNV.nvMode(true, true)); await p.waitForTimeout(600); ok(await px() > 20, "TEXT on: the subtitle is back"); await p.shot("dream-text"); return p;
});
(async () => {
  const b = await chromium.launch(), Q = T.slice();
  const run = async () => { for (let t; (t = Q.shift());) { const log = []; const ok = (c, m) => { log.push((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; }; try { const p = await t[1](b, ok); ok(!p.errs.length, "no page errors " + p.errs.join(" | ")); await p.context().close(); } catch (e) { ok(false, e.message.split("\n")[0]); } console.log(t[0] + "\n" + log.join("\n")); } };
  await Promise.all([run(), run(), run()]); await b.close(); console.log(fails ? fails + " FAILED" : "no errors"); process.exit(fails ? 1 : 0);
})();
