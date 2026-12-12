/* Chronos chapter 3: the new mechanics, end to end in a real browser.
   node tests/ch3-new-mechanics.js [path/to/EvoQuest_Chronos_Chapter_3.html]
   Each scenario runs in a fresh page, fails on any page error, and prints "no errors" at the end. */
const { chromium } = require("playwright");
const path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "EvoQuest_Chronos_Chapter_3.html"));
let fails = 0;
const ok = (c, m) => { console.log((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; };

async function page(b, arcade = true) {
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push("PE " + e.message));
  p.on("console", (m) => { if (m.type() === "error") p.errs.push("CE " + m.text()); });
  await p.addInitScript((a) => { window.__evoSkipIntro = 1; window.__evoP6Test = 1; if (a) window.__evoArcade = 1; }, arcade);
  await p.goto("file://" + HTML); await p.waitForTimeout(1200);
  await p.evaluate(() => window.startGame("Tester", { gd: 0, hs: 2, hc: 2, sk: 5, fc: 0, ey: 0, gl: 0, bs: 0, bc: 2, mo: 0, cl: 3, oc: 9, tc: 3 }));
  await p.waitForTimeout(500);
  p.E = (s) => p.evaluate((s) => window.__evoP6.eval(s), s);
  p.dev = async (id) => { await p.evaluate((id) => window.__evoP6.dev(id), id); await p.waitForTimeout(1200); };
  p.step = (n) => p.evaluate((n) => window.__evoP6.step(n), n);
  p.at = (sel, x, y) => p.evaluate(([s, x, y]) => window.__evoCvPage(s, x, y), [sel, x, y]);
  return p;
}
const done = (p, name) => { ok(p.errs.length === 0, name + ": no page errors" + (p.errs.length ? "\n" + p.errs.join("\n") : "")); };

async function pwVaries(b) {
  console.log("password is random per playthrough");
  const seen = new Set();
  for (let i = 0; i < 6; i++) { const p = await page(b); await p.dev("c3_rdesk"); seen.add(await p.evaluate(() => window.__evoDW.pw)); done(p, "roll " + i); await p.close(); }
  ok(seen.size >= 3, "six playthroughs rolled " + seen.size + " different passwords: " + [...seen].join(" "));
}
async function booth(b, lure) {
  console.log("booth console, lure " + lure);
  const p = await page(b);
  await p.dev("c3_rbooth"); await p.E("player.x=90"); await p.step(3);
  ok(await p.E("rooms.crYard.ints.find(i=>i.id==='c5_rbooth').label") === "SLIP INTO THE GUARD BOOTH", "booth offers cover, not a rest");
  ok((await p.evaluate(() => window.__evoLM.foes())).length === 6, "two squads of three linemen patrol the yard");
  await p.E("c7Use(rooms.crYard.ints.find(i=>i.id==='c5_rbooth'))"); await p.step(3);
  ok(await p.E("CR.hide===1&&crS().cp&&crS().cp.x===90"), "inside the booth: hidden, checkpoint set");
  await p.E("c7Use(rooms.crYard.ints.find(i=>i.id==='c5_rbooth'))"); await p.waitForTimeout(600);
  ok(await p.locator("#bcCon").isVisible(), "the console opens");
  await p.click('#bcCon [data-lure="' + lure + '"]'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => window.__evoLM.foes())).every((f) => f.st === "lure"), "every lineman answers the noisemaker");
  ok(await p.E("__evoBC.BC.charge") === 2, "one console charge spent");
  for (let i = 0; i < 40 && !(await p.E("crHas('3.safe')")); i++) await p.waitForTimeout(500);
  if (lure === 0) {
    ok(await p.E("crHas('3.safe')"), "gate horn pulls both squads back to the gate: path clear");
    await p.click('#bcCon [data-cr="close"]'); await p.E("CR.hide=0;player.x=100;keys.r=1");
    let chase = 0; for (let i = 0; i < 300; i++) { await p.step(3); chase += await p.evaluate(() => window.__evoLM.foes().filter((f) => f.st === "chase").length); }
    await p.E("keys.r=0");
    ok(chase === 0 && (await p.E("player.x")) > 1000, "running for the office behind the lured squads: not spotted");
  } else ok(!(await p.E("crHas('3.safe')")), "lure " + lure + " leaves the linemen in the way: not cleared");
  done(p, "booth " + lure); await p.close();
}

async function drawers(b, mode) {
  console.log("desk drawers, " + mode);
  const p = await page(b);
  await p.dev("c3_rdesk"); await p.step(3);
  ok(/DRAWERS/.test(await p.E("rooms.crSec.ints.find(i=>i.id==='c5_rdrawers').label")), "the desk drawers can be searched");
  await p.E("c7Use(rooms.crSec.ints.find(i=>i.id==='c5_rdrawers'))"); await p.waitForTimeout(500);
  const M = async (sel) => { const a = await p.at(sel, 0, 0), c = await p.at(sel, 100, 0); return { ox: a[0], oy: a[1], s: (c[0] - a[0]) / 100 }; };
  const cv = await M("#dwCv"), C = (x, y) => [cv.ox + x * cv.s, cv.oy + y * cv.s];
  /* drag the topmost piece of clutter out of the drawer with the mouse: it is tossed */
  const j = JSON.parse(await p.E("JSON.stringify(DW.junk.slice().sort((a,b)=>b.z-a.z)[0])"));
  let [sx, sy] = C(j.x + j.w / 2, j.y + j.h / 2); await p.mouse.move(sx, sy); await p.mouse.down();
  for (let i = 1; i <= 20; i++) { await p.mouse.move(sx, sy - i * 12); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(400);
  ok(await p.E("!!crS().n.dw.out['" + j.id + "']"), "clutter can be dragged out and tossed");
  /* the notepad (middle drawer) and the password sheet (bottom drawer), each found under its clutter */
  for (const [tab, id] of [[1, "crpad"], [2, "crpw"]]) {
    await p.click('#dwPanel [data-dw="' + tab + '"]'); await p.waitForTimeout(300);
    await p.evaluate(() => window.__evoDW.clear()); await p.waitForTimeout(300);
    const f = JSON.parse(await p.E("JSON.stringify(DW.finds[0])")); [sx, sy] = C(f.x + f.w / 2, f.y + f.h / 2); await p.mouse.click(sx, sy); await p.waitForTimeout(400);
    ok(await p.E("inv.includes('" + id + "')"), id + " found under the clutter");
  }
  await p.click("#dwSheet"); await p.waitForTimeout(500);
  const sh = await M("#dwShCv"), S = (x, y) => [sh.ox + x * sh.s, sh.oy + y * sh.s];
  let [tx, ty] = S(146 + 160 - 3, 112 + 5); const far = mode === "rip" ? 130 : 30;
  await p.mouse.move(tx, ty); await p.mouse.down();
  for (let i = 1; i <= 10; i++) { await p.mouse.move(tx - i * far / 10 * sh.s, ty); await p.waitForTimeout(30); }
  await p.mouse.up(); await p.waitForTimeout(300);
  const st = JSON.parse(await p.E("JSON.stringify(crS().n.sheet)"));
  if (mode === "rip") {
    ok(st.rip === 1, "pulling the tape too far rips the password off the paper");
    ok(!(await p.E("crS().n.pwKnown")), "a ripped sheet does not give the password");
    ok(await p.E("crHas('3.pw')") === false, "quest step still open");
    await p.click("#dwRub"); await p.waitForTimeout(400);
    const rb = await M("#dwRbCv"), R = (x, y) => [rb.ox + x * rb.s, rb.oy + y * rb.s];
    for (let k = 0; k < 5; k++) { let [a, c] = R(90, 104 + k * 12); await p.mouse.move(a, c); await p.mouse.down(); for (let i = 0; i <= 30; i++) { [a, c] = R(90 + i * 7, 104 + k * 12 + (i % 2) * 6); await p.mouse.move(a, c); } await p.mouse.up(); }
    await p.waitForTimeout(300);
    ok(await p.E("crS().n.pwKnown===1&&crHas('3.pw')"), "a pencil rubbing of the pressed-in letters recovers it");
  } else {
    ok(st.rip === 0 && st.dmg > 0, "a careful peel lifts only the tape's corner");
    const lost = await p.evaluate(() => window.__evoDW.lost());
    ok(lost.some(Boolean) && !lost.every(Boolean), "the letters under the torn corner are lost, the rest survive");
    await p.click("#dwLamp"); await p.waitForTimeout(300);
    ok(!(await p.E("crS().n.pwKnown")), "the lamp can't show letters that were torn away");
  }
  done(p, "drawers " + mode); await p.close();
}

async function evoware(b) {
  console.log("EvoWare computer");
  const p = await page(b);
  await p.dev("c3_rvm"); await p.E("player.x=262"); await p.step(3);
  ok(/PRINT THE HARBOR MAP/.test(await p.E("rooms.crSec.ints.find(i=>i.id==='c5_rterm').label")), "terminal label");
  await p.E("c7Use(rooms.crSec.ints.find(i=>i.id==='c5_rterm'))"); await p.waitForTimeout(500);
  const V = async (x, y) => { const [a, c] = await p.at("#vmCv", 16 + x, 10 + y); await p.mouse.click(a, c); await p.waitForTimeout(200); };
  const key = async (k) => { const K = await p.E("VM_KB.find(q=>q.k==='" + k + "')"); const [a, c] = await p.at("#vmKb", K.x + K.w / 2, K.y + K.h / 2); await p.mouse.click(a, c); await p.waitForTimeout(80); };
  await p.click("#vmPow"); let seen = "";
  for (let i = 0; i < 60 && !/logo/.test(seen); i++) { await p.waitForTimeout(100); const st = await p.evaluate(() => window.__evoVM.VM.st); if (!seen.endsWith(st)) seen += " " + st; }
  ok(/bios logo/.test(seen), "power on: BIOS text, then the red DNA EvoWare logo (" + seen.trim() + ")");
  for (let i = 0; i < 40 && (await p.evaluate(() => window.__evoVM.VM.st)) !== "login"; i++) await p.waitForTimeout(200);
  const PW = await p.evaluate(() => window.__evoDW.pw); ok(/^[A-Z]{5}\d\d$/.test(PW), "password is a rolled word + 2 digits (" + PW + ")");
  const BAD = PW.slice(0, 6) + String((+PW[6] + 1) % 10); for (const c of BAD) await key(c); await key("ENTER");
  ok(await p.evaluate(() => window.__evoVM.VM.st) === "login", "wrong password refused (on-screen keyboard)");
  for (const c of PW) await key(c); await key("ENTER");
  ok(await p.evaluate(() => window.__evoVM.VM.st) === "desk", "right password logs in (on-screen keyboard)");
  ok(await p.E("crHas('3.pw')"), "logging in also ticks the password step");
  await V(20, 18); await V(40, 36); await p.keyboard.type("MAP"); await p.waitForTimeout(200);
  ok(await p.E("VM.wins.some(w=>w.kind==='files'&&w.q==='MAP')"), "files window search box takes typing");
  await V(120, 48); await V(120, 48); await p.waitForTimeout(200);
  ok(await p.E("VM.wins.some(w=>w.kind==='viewer'&&w.img==='route')"), "harbor_route.img opens in the viewer");
  /* a screenshot with the files window over the map is not a map */
  await p.E("{const f=VM.wins.find(w=>w.kind==='files');VM.wins=VM.wins.filter(w=>w!==f);VM.wins.push(f);f.x=60;f.y=40}");
  await key("PRTSC");
  ok(JSON.stringify(await p.evaluate(() => window.__evoVM.VM.shots.map((s) => s.map))) === "[false]", "screenshot of a covered map is not the map");
  await p.E("VM.wins=VM.wins.filter(w=>w.kind!=='files')"); await V(263, 16); await p.waitForTimeout(200);
  ok(await p.evaluate(() => window.__evoVM.mapShowing()), "map maximised and showing");
  await p.keyboard.press("PrintScreen"); await p.waitForTimeout(200);
  ok(await p.evaluate(() => window.__evoVM.VM.shots.length === 2 && window.__evoVM.VM.shots[1].map), "physical PrtSc key takes the map screenshot");
  await p.keyboard.press("Escape"); await V(20, 52); await p.waitForTimeout(200);
  ok(await p.E("VM.wins.some(w=>w.kind==='printer')"), "Printer 2100 opens");
  await V(165, 122); await V(180, 60); await V(60, 60); await V(264, 149); await p.waitForTimeout(4200);
  ok(await p.locator("#vmPrOk").isVisible() && !(await p.locator("#vmPrNote").isVisible()), "printing the wrong screenshot gives no route");
  await p.click("#vmPrOk"); await p.waitForTimeout(200);
  ok(!(await p.E("crHas('3.print')")), "quest not done by the wrong print");
  await V(165, 122); await V(180, 60); await V(121, 60); await V(264, 149); await p.waitForTimeout(4200);
  ok(await p.locator("#vmPrNote").isVisible(), "printing the map screenshot shows the red pen");
  await p.click("#vmPrOk"); await p.waitForTimeout(300);
  ok(await p.E("inv.includes('crroute')&&crHas('3.print')"), "the printout is the route: quest step done");
  /* save and resume in a fresh page */
  await p.E("c2Save(room)");
  const saved = await p.evaluate(() => { for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)); if (/crroute/.test(v)) return v; } return null; });
  ok(!!saved && /"pwKnown":1/.test(saved) && saved.includes('"pw":"' + PW + '"'), "checkpoint save holds the route and the password");
  done(p, "evoware"); await p.close();
  if (saved) {
    const q = await page(b);
    await q.evaluate((s) => window.__evoP6.eval("c2Resume(" + s + ")"), saved); await q.waitForTimeout(800);
    ok(await q.E("crHas('3.print')&&crS().n.pwKnown===1&&inv.includes('crroute')"), "resumed save keeps the printout and the password");
    ok((await q.evaluate(() => window.__evoDW.pw)) === PW, "resumed save keeps the same password (" + PW + ")");
    done(q, "resume"); await q.close();
  }
}

async function legacy(b) {
  console.log("old path (tests without arcade mode keep the original chapter)");
  const p = await page(b, false);
  await p.dev("c3_rbooth"); await p.E("player.x=90"); await p.step(3);
  ok((await p.evaluate(() => window.__evoLM.foes().length)) === 0, "no linemen squads on the old path");
  await p.E("c7Use(rooms.crYard.ints.find(i=>i.id==='c5_rbooth'))"); await p.step(3);
  ok(await p.E("crHas('3.safe')&&hp===5"), "old booth rest still works");
  done(p, "legacy"); await p.close();
}

(async () => {
  const b = await chromium.launch();
  try {
    await booth(b, 0); await booth(b, 2); await pwVaries(b);
    await drawers(b, "lamp"); await drawers(b, "rip");
    await evoware(b); await legacy(b);
  } catch (e) { console.log("  FAIL exception: " + e.message); fails++; }
  await b.close();
  console.log(fails ? fails + " failed" : "no errors");
  process.exit(fails ? 1 : 0);
})();
