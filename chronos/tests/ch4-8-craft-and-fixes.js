/* Chapters 4 to 8: field crafting, gadgets, the storm-drain electromagnet, and the fixes (pack hidden while hiding,
   phone HUD, no "watch the patrols"), the new art and the dreams, end to end in a real browser.
   node tests/ch4-8-craft-and-fixes.js [path/to/EvoQuest_Chronos_Chapter_3.html]
   Each scenario runs in a fresh page, fails on any page error, and prints "no errors" at the end. */
const { chromium } = require("playwright");
const path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "EvoQuest_Chronos_Chapter_3.html"));
let fails = 0;
const ok = (c, m) => { console.log((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; };

async function page(b, arcade = true, vp) {
  const ctxo = vp ? { viewport: vp, isMobile: true, hasTouch: true } : { viewport: { width: 960, height: 540 } };
  const p = await (await b.newContext(ctxo)).newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push("PE " + e.message));
  p.on("console", (m) => { if (m.type() === "error") p.errs.push("CE " + m.text()); });
  await p.addInitScript((a) => { window.__evoSkipIntro = 1; window.__evoP6Test = 1; if (a) window.__evoArcade = 1; }, arcade);
  await p.goto("file://" + HTML); await p.waitForTimeout(1200);
  await p.evaluate(() => window.startGame("Tester", { gd: 0, hs: 2, hc: 2, sk: 5, fc: 0, ey: 0, gl: 0, bs: 0, bc: 2, mo: 0, cl: 3, oc: 9, tc: 3 }));
  await p.waitForTimeout(500);
  p.E = (s) => p.evaluate((s) => window.__evoP6.eval(s), s);
  p.dev = async (id) => { await p.evaluate((id) => window.__evoP6.dev(id), id); await p.waitForTimeout(1300); };
  p.at = (sel, x, y) => p.evaluate(([s, x, y]) => window.__evoCvPage(s, x, y), [sel, x, y]);
  return p;
}
const done = (p, name) => { ok(p.errs.length === 0, name + ": no page errors" + (p.errs.length ? "\n" + p.errs.join("\n") : "")); };

async function hiding(b) {
  console.log("hiding hides the Grapple Pack too");
  const p = await page(b);
  await p.dev("c3_rs5");
  ok(await p.E("inv.includes('crgpack')"), "the pack is worn in chapter 5");
  await p.E("player.x=330;crHideAt(330)"); await p.waitForTimeout(400);
  ok(await p.E("window.__evoFix.hidden()"), "hidden behind the container");
  const packPx = () => p.evaluate(() => { const P = CanvasRenderingContext2D.prototype, _r = P.fillRect; let n = 0;
    P.fillRect = function () { const c = String(this.fillStyle).toLowerCase(); if (c === "#c88a30" || c === "#a07a3a" || c === "#6a7484") n++; return _r.apply(this, arguments); };
    try { const pl = window.__evoP6.player(); window.__evoP6.eval("Ma(player.x,player.y,playerLook,0,player.face||1,{})"); } finally { P.fillRect = _r; } return n; });
  const drawn = await packPx();
  ok(drawn === 0, "no pack parts are drawn while hidden (" + drawn + ")");
  await p.E("CR.hide=0"); await p.waitForTimeout(200);
  const vis = await packPx();
  ok(vis > 0, "the pack draws again once out of cover (" + vis + ")");
  ok(await p.E("!gpOn()||!window.__evoFix.hidden()"), "no grapple from cover");
  done(p, "hiding"); await p.close();
}
async function phoneHud(b) {
  console.log("phone HUD: nothing covers the hearts, the FILE button or the buttons");
  const p = await page(b, true, { width: 360, height: 780 });
  await p.dev("c3_rs5"); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const R = (s) => { const e = document.querySelector(s); if (!e || e.hidden || getComputedStyle(e).display === "none") return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
    return { gh: R("#gh"), gl: R("#gl"), gi: R("#gi"), gg: R("#gg"), jb: R("#evoJBtn"), pb: R("#evoPBtn"), cb: R("#evoCBtn") }; });
  const over = (a, c) => a && c && a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1;
  ok(!over(r.jb, r.gh) && !over(r.pb, r.gh), "NOTES and pause sit below the hearts/ammo rows");
  ok(!over(r.gg, r.gi) && !over(r.gg, r.jb) && !over(r.gg, r.pb) && !over(r.gg, r.cb), "the quest panel covers no HUD button");
  ok(!!r.cb && !over(r.cb, r.pb) && !over(r.cb, r.jb), "the CRAFT button has its own place");
  done(p, "phone HUD"); await p.close();
}
async function noWatch(b) {
  console.log("no more watching: the shelter cutscene and the patrol count are gone");
  const p = await page(b);
  await p.dev("c3_rhfence");
  await p.E("crDo('4.compare',1);crDo('4.gate',1);hbN().syOpen=1"); await p.waitForTimeout(2600);
  ok(await p.E("crHas('4.shelter')&&crHas('4.crane')"), "unlocking the shipyard door finishes chapter 4");
  ok(await p.E("!C3.cut||C3.cut.k!=='c5hbcrane'"), "the crane-watching cutscene does not play");
  ok(await p.E("!!window.__evoDream.st()"), "the chapter 4 dream plays");
  await p.E("(()=>{const s=window.__evoDream.st();if(s)s.f=s.S.len-2})()"); await p.waitForTimeout(800);
  await p.dev("c3_rs5"); await p.waitForTimeout(400);
  const g = (await p.E("crGuideHtml()")).replace(/<[^>]+>/g, " ");
  ok(!/Watch the patrols|Count the three/.test(g), "the shipyard's objective list has no patrol watching");
  ok(await p.E("(()=>{const pr=CR_R.syYard.props.find(q=>q.id==='look');return !(typeof pr.label==='function'?pr.label():pr.label)})()"), "the binocular gap is scenery");
  done(p, "no watch"); await p.close();
}
async function craftAndDrain(b) {
  console.log("materials, the workbench and the storm drain");
  const p = await page(b);
  await p.dev("c3_rsdrain");
  const g0 = (await p.E("crGuideHtml()")).replace(/<[^>]+>/g, " ");
  ok(/storm drain/i.test(g0), "the objective is the card in the drain");
  ok(await p.E("(()=>{const pr=CR_R.syOffice.props.find(q=>q.id==='desk');return !(typeof pr.label==='function'?pr.label():pr.label)})()"), "the desk doesn't hand the card over any more");
  const sp = JSON.parse(await p.E("JSON.stringify(__evoFK.spots(room))"));
  ok(sp.length >= 3, "materials lie in the yard (" + sp.map((q) => q.k).join(",") + ")");
  const w0 = await p.E("fkS().m.wire||0");
  await p.E("player.x=" + (sp[0].x - 24)); await p.keyboard.down("ArrowRight"); await p.waitForTimeout(800); await p.keyboard.up("ArrowRight"); await p.waitForTimeout(300);
  ok((await p.E("fkS().m." + sp[0].k + "||0")) > (sp[0].k === "wire" ? w0 : 0), "walking over a material picks it up");
  /* without the magnet the drain only explains */
  await p.E("fdOpen()"); await p.waitForTimeout(300);
  ok(/ELECTROMAGNET/.test(await p.textContent("#fdMsg")), "the drain says what to build");
  await p.click('#fdPanel [data-cr="close"]'); await p.waitForTimeout(200);
  /* build it with the panel, part by part */
  await p.keyboard.press("c"); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.querySelector("#fkPanel").hidden), "C opens the workbench");
  await p.click('#fkPanel [data-r="emag"]'); await p.click("#fkBuild"); await p.waitForTimeout(250);
  const steps = JSON.parse(await p.E("JSON.stringify(FK_REC.emag.steps.map(s=>s[0]))"));
  const parts = JSON.parse(await p.E("JSON.stringify(FKB.parts)"));
  const wrong = parts.find((q) => q.k !== steps[0]);
  if (wrong) { const [a, c] = await p.at("#fkCv", wrong.x + 20, wrong.y + 16); await p.mouse.click(a, c); await p.waitForTimeout(150); ok(/Not that one/.test(await p.textContent("#fkMsg")) && !(await p.E("inv.includes('cremag')")), "a part out of order is refused"); }
  for (const k of steps) { const P = JSON.parse(await p.E("JSON.stringify(FKB.parts)")); const q = P.find((z) => !z.used && z.k === k); const [a, c] = await p.at("#fkCv", q.x + 20, q.y + 16); await p.mouse.click(a, c); await p.waitForTimeout(300); }
  await p.waitForTimeout(900);
  ok(await p.E("inv.includes('cremag')"), "the electromagnet is built");
  ok(/switched off/i.test(await p.textContent("#fkMsg")), "the build ends with the science");
  await p.click('#fkPanel [data-cr="close"]'); await p.waitForTimeout(200);
  /* fish: a non-magnetic thing is ignored, the card comes up on its steel clip */
  await p.E("fdOpen()"); await p.waitForTimeout(300);
  const drag = async (x, y) => { const [a, c] = await p.at("#fdCv", x, y); await p.mouse.click(a, c); };
  await drag(186, 190); await p.waitForTimeout(1500); await p.click("#fdOn"); await p.waitForTimeout(900);
  ok(await p.E("!FD.obj.find(o=>o.k==='can').stuck"), "the aluminium can is not pulled");
  await drag(219, 188); await p.waitForTimeout(1500);
  ok(await p.E("!!FD.obj.find(o=>o.k==='card').stuck"), "the card's steel clip is pulled to the magnet");
  await p.click("#fdOn"); await p.waitForTimeout(500);
  ok(await p.E("!FD.obj.find(o=>o.k==='card').stuck&&!crHas('5.card')"), "switching off down in the water drops it");
  await p.click("#fdOn"); await p.waitForTimeout(1400);
  ok(await p.E("!!FD.obj.find(o=>o.k==='card').stuck"), "caught again");
  await drag(192, 34); await p.waitForTimeout(2200); await p.click("#fdOn"); await p.waitForTimeout(500);
  ok(await p.E("inv.includes('crcard')&&crHas('5.card')"), "switched off at the top: the card is yours");
  await p.waitForTimeout(3000);
  const g1 = (await p.E("crGuideHtml()")).replace(/<[^>]+>/g, " ");
  ok(/fuse/i.test(g1) && !/MAZE/.test(g1), "next: work out the control booth's fuse (it isn't handed over any more)");
  await p.E("crGive('crfuse15',0);crDo('5.fuse')"); await p.waitForTimeout(3000);
  const g2 = (await p.E("crGuideHtml()")).replace(/<[^>]+>/g, " ");
  ok(/MAZE/.test(g2), "with the fuse, the walkway opens and the maze is next");
  await p.E("c2Save(room)");
  const saved = await p.evaluate(() => { for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)); if (/cremag/.test(v)) return v; } return null; });
  ok(!!saved && /"fk"/.test(saved), "the save holds the materials and the tool");
  done(p, "craft"); await p.close();
}
async function gadgets(b) {
  console.log("gadgets: the buzzer lure, the flash, the dressing");
  const p = await page(b);
  await p.dev("c3_rsmaze");
  await p.E("Eo.god=1;fkS().g={noise:1,flash:1,band:1};fkS().sel='noise';hp=2;updateHud()"); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.querySelector("#evoGBtn").hidden), "the gadget button shows");
  const fx = await p.E("Math.round(crFoes()[0].x)");
  await p.E("player.x=" + (fx - 110) + ";player.face=1"); await p.waitForTimeout(200);
  await p.keyboard.press("q"); await p.waitForTimeout(1600);
  ok(await p.E("FK.buzz.length===1"), "the lure lands and buzzes");
  ok(await p.E("crFoes().some(f=>f.fk&&f.fk.k==='lure')"), "a patrol walks to the noise");
  await p.E("fkS().sel='flash'"); const f2 = await p.E("Math.round(crFoes()[0].x)"); await p.E("player.x=" + (f2 - 40) + ";player.face=1"); await p.keyboard.press("q"); await p.waitForTimeout(300);
  ok(await p.E("crFoes().some(f=>f.fk&&f.fk.k==='stun')"), "the flash dazzles the Evolved in front");
  await p.E("fkS().sel='band'"); await p.keyboard.press("q"); await p.waitForTimeout(200);
  ok(await p.E("hp===4"), "the field dressing gives two hearts back");
  await p.waitForTimeout(5200);
  ok(await p.E("crFoes().every(f=>!f.fk||f.fk.k!=='stun')"), "the dazzle wears off");
  done(p, "gadgets"); await p.close();
}
async function seekersBlind(b) {
  console.log("seekers: blind to the flash, drawn to the buzz");
  const p = await page(b);
  await p.dev("c3_rh4"); await p.waitForTimeout(300);
  await p.E("Eo.god=1;crFoeClear();crFoe({type:'walk',x:player.x+40,f:-1,st:'patrol'}).seek=1;crFoes()[0].style='seeker';fkS().g={flash:1};fkS().sel='flash';player.face=1");
  await p.keyboard.press("q"); await p.waitForTimeout(300);
  ok(await p.E("!crFoes()[0].fk"), "a Seeker isn't dazzled");
  done(p, "seekers"); await p.close();
}
async function art(b) {
  console.log("the shipyard art and the dreams draw without errors");
  const p = await page(b);
  for (const d of ["c3_rs5", "c3_rsmaze", "c3_rswinch", "c3_rsrim", "c3_rsdock", "c3_rsmach"]) { await p.dev(d); await p.waitForTimeout(300); }
  ok(await p.E("!!window.__evoSYA"), "shipyard scenery installed");
  for (const k of ["fair", "camp", "sci"]) { await p.evaluate((k) => window.__evoDream.play(k), k); await p.waitForTimeout(200);
    for (const f of [700, 1800, 2500]) { await p.evaluate((f) => { window.__evoDream.st().f = f; }, f); await p.waitForTimeout(250); }
    await p.evaluate(() => { const s = window.__evoDream.st(); if (s) s.f = s.S.len - 2; }); await p.waitForTimeout(500); }
  ok(await p.E("!window.__evoDream.st()"), "the dreams close");
  done(p, "art"); await p.close();
}
async function legacy(b) {
  console.log("old path (tests without arcade mode keep the original chapter)");
  const p = await page(b, false);
  await p.dev("c3_rsoff");
  ok(await p.E("(()=>{const pr=CR_R.syOffice.props.find(q=>q.id==='desk');return /DESK/.test(typeof pr.label==='function'?pr.label():pr.label)})()"), "the foreman's desk still holds the card on the old path");
  ok(await p.E("!document.querySelector('#evoCBtn')||document.querySelector('#evoCBtn').hidden"), "no workbench on the old path");
  done(p, "legacy"); await p.close();
}

(async () => {
  const b = await chromium.launch();
  try {
    await hiding(b); await phoneHud(b); await noWatch(b); await craftAndDrain(b); await gadgets(b); await seekersBlind(b); await art(b); await legacy(b);
  } catch (e) { console.log("  FAIL exception: " + e.message); fails++; }
  await b.close();
  console.log(fails ? fails + " failed" : "no errors");
  process.exit(fails ? 1 : 0);
})();
