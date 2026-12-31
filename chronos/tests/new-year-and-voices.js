/* The New Year home screen, and voices instead of text.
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
  await p.waitForFunction(() => window.__evoNY.bursts >= 2, null, { timeout: 9000 }); ok(true, "fireworks burst"); await p.shot("home-" + w); return p;
});
test("home: fireworks stop in the game, still with reduced motion, greeting clip plays once", async (b, ok) => {
  const p = await open(b, "ok", { rm: 1 }); await home(p); const n = await p.evaluate(() => __evoNY.bursts); await p.waitForTimeout(1500);
  ok(n === 4 && await p.evaluate(() => __evoNY.bursts) === 4, "reduced motion: one still picture"); await p.shot("home-reduced");
  await p.emulateMedia({ reducedMotion: "no-preference" }); await p.mouse.click(3, 300); await p.waitForFunction(() => __evoNV.NV.clips === 1, null, { timeout: 9000 }); ok(true, "the ElevenLabs greeting was decoded and played"); await p.waitForTimeout(3000); ok(await p.evaluate(() => __evoNV.NV.clips) === 1 && !(await p.evaluate(() => __evoNV.nvBusy())), "once, then silent");
  await p.play(); await p.waitForTimeout(500); const m = await p.evaluate(() => __evoNY.bursts); await p.waitForTimeout(2000); ok(await p.evaluate(() => __evoNY.bursts) === m && await p.evaluate(() => __evoNY.cv.hidden), "no fireworks during play"); return p;
});
const hid = (p) => p.evaluate(() => { const c = document.getElementById("tnCap"); return getComputedStyle(c).opacity === "0"; });
test("voice works: captions and boxes are heard, not read", async (b, ok) => {
  const p = await open(b, "ok"); await p.play();
  await p.E("tnCap('Daylight… I made it out.')"); ok(await hid(p), "caption hidden"); await p.E("tnCap(\"It's still in there. Too big to squeeze any further.\")"); await p.waitForTimeout(1500);
  const s = await p.evaluate(() => __said); ok(s.some((x) => /Daylight/.test(x)) && s.some((x) => /still in there/.test(x)), "both captions spoken in full, one after the other");
  await p.E("tnCap('')"); await p.E("toast(" + JSON.stringify(LONG) + ",6000)"); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.getElementById("gt").textContent) === "TOUCH PADS.", "message box shows only its headline"); await p.shot("toast-short");
  ok(await p.evaluate(() => __said.some((x) => /armed and zap/.test(x))), "and the whole message is spoken");
  await p.keyboard.press("t"); ok(/armed and zap/.test(await p.evaluate(() => document.getElementById("gt").textContent)), "T brings the full text back"); await p.waitForTimeout(400); await p.shot("toast-text");
  await p.E("tnCap('Water! Finally, some water.')"); ok(!(await hid(p)), "captions show with TEXT on"); await p.keyboard.press("t"); ok(await hid(p), "and hide again with TEXT off");
  await p.keyboard.press("v"); ok(!(await hid(p)), "VOICE off brings captions back"); ok(await p.evaluate(() => localStorage.getItem("evoVoice")) === "0", "the choice is saved"); await p.keyboard.press("v");
  await p.E("toast('A short note here.')"); ok(await p.evaluate(() => document.getElementById("gt").textContent) === "A short note here.", "short messages stay whole");
  const btn = await p.evaluate(() => ["evoVBtn", "evoTBtn", "gq2"].map((i) => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; })); ok(btn[0][1] <= btn[1][0] && btn[1][1] <= 960, "VOICE and TEXT buttons side by side"); return p;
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
  await p.evaluate(() => { __evoNV.nvText(true); window.__d = 0; __evoNV.say("", "The pathogen did not kill the world.").then(() => (window.__d = 1)); }); await p.waitForTimeout(400); ok(!(await p.evaluate(() => document.getElementById("dlg").hidden)), "TEXT on: the box is back"); return p;
});
test("dreams", async (b, ok) => {
  const p = await open(b, "ok"); await p.play(); await p.evaluate(() => { __evoDream.play("fair"); const d = __evoDream.st(); d.f = 466; }); await p.waitForTimeout(1300);
  ok(await p.evaluate(() => __said.some((x) => /A fair! Right on top/.test(x))), "dream line spoken"); await p.shot("dream-heard");
  const px = () => p.evaluate(() => { const c = document.getElementById("ndCv"), d = c.getContext("2d").getImageData(10, 194, 200, 20).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 200) n++; return n; });
  ok(await px() === 0, "no subtitle under the dream"); await p.evaluate(() => __evoNV.nvText(true)); await p.waitForTimeout(600); ok(await px() > 20, "TEXT on: the subtitle is back"); await p.shot("dream-text"); return p;
});
(async () => {
  const b = await chromium.launch(), Q = T.slice();
  const run = async () => { for (let t; (t = Q.shift());) { const log = []; const ok = (c, m) => { log.push((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; }; try { const p = await t[1](b, ok); ok(!p.errs.length, "no page errors " + p.errs.join(" | ")); await p.context().close(); } catch (e) { ok(false, e.message.split("\n")[0]); } console.log(t[0] + "\n" + log.join("\n")); } };
  await Promise.all([run(), run(), run(), run()]); await b.close(); console.log(fails ? fails + " FAILED" : "no errors"); process.exit(fails ? 1 : 0);
})();
