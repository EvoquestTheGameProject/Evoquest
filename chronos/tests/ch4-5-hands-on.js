/* Chapters 4 and 5, hands-on: the searches are back (nothing is handed over), and the four press-and-wait steps are now
   real puzzles: the plank bridge, wiring the signal lamp, choosing the booth's fuse, and levering the rusted hatch.
   node tests/ch4-5-hands-on.js [path/to/EvoQuest_Chronos_Chapter_3.html] [shotdir]
   Each scenario runs in a fresh page, fails on any page error, and prints "no errors" at the end. */
const { chromium } = require("playwright");
const path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "EvoQuest_Chronos_Chapter_3.html"));
const SHOTS = process.argv[3] || "";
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
  p.dev = async (id) => { await p.evaluate((id) => window.__evoP6.dev(id), id); await p.waitForTimeout(1300); };
  p.tap = async (sel, x, y) => { const pt = await p.evaluate(([s, x, y]) => window.__evoCvPage(s, x, y), [sel, x, y]); await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(60); };
  p.shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + ".png") }); };
  return p;
}
const done = (p, name) => { ok(p.errs.length === 0, name + ": no page errors" + (p.errs.length ? "\n" + p.errs.join("\n") : "")); };
const vis = (p, ch) => p.E("(()=>{const o=[];for(const st of CR_Q[" + ch + "])for(const s of st.subs)if(!s[2]||s[2]())o.push(s[0]);return o})()");

async function searches(b) {
  console.log("the searches are back: nothing is put in your bag for you");
  const p = await page(b);
  const v4 = await vis(p, 4), v5 = await vis(p, 5);
  for (const id of ["4.rope", "4.hook", "4.plank", "4.fuse", "4.batt"]) ok(v4.includes(id), id + " is a visible step again");
  for (const id of ["5.fuse", "5.remote", "5.cells"]) ok(v5.includes(id), id + " is a visible step again");
  await p.dev("c3_rhmkt"); await p.waitForTimeout(2500);
  ok(await p.E("!inv.includes('crrope')&&!inv.includes('crhook')&&!crHas('4.rope')"), "standing in the market does not hand over the rope or the hook");
  await p.E("player.x=110"); await p.E("CR_R.hbMarket.props.find(q=>q.id==='rope').use()"); await p.waitForTimeout(300);
  ok(await p.E("inv.includes('crrope')&&crHas('4.rope')"), "searching the fish stall finds the rope");
  done(p, "searches"); await p.close();
}
async function plank(b) {
  console.log("the plank bridge: bite on both roofs");
  const p = await page(b);
  ok(await p.E("JSON.stringify(window.__evoHO.pbJudge(60).r)") === '"reach"', "a plank that doesn't reach the far roof is refused");
  ok(await p.E("window.__evoHO.pbJudge(128).r") === "slip", "too little bite on one roof slips");
  ok(await p.E("window.__evoHO.pbJudge(116).r") === "ok", "a centred plank holds");
  await p.dev("c3_rhgap");
  ok(await p.E("CR_R.hbRoof.props.find(q=>q.id==='gap').label()") === "BRIDGE THE GAP WITH THE PLANK", "the gap offers the bridge puzzle");
  await p.E("CR_R.hbRoof.props.find(q=>q.id==='gap').use()"); await p.waitForTimeout(400);
  ok(await p.E("!!document.querySelector('#pbCv')&&!crHas('4.gap')"), "the puzzle opens, and nothing is done yet");
  await p.shot("ho_plank_start");
  await p.click("#pbGo"); await p.waitForFunction(() => !window.__evoHO.HO.pb.walk && /reach/.test(document.querySelector("#pbMsg").textContent), null, { timeout: 15000 }).catch(() => {});
  ok(await p.E("!crHas('4.gap')&&inv.includes('crplank')"), "stepping on a plank that doesn't reach fails; you keep the plank");
  ok(/doesn't reach/i.test(await p.textContent("#pbMsg")), "the message says why");
  await p.E("window.__evoHO.HO.pb.p=116"); await p.shot("ho_plank_set");
  await p.click("#pbGo"); await p.waitForFunction(() => window.__evoP6.eval("crHas('4.gap')"), null, { timeout: 15000 }).catch(() => {});
  ok(await p.E("crHas('4.gap')&&hbN().plank===1&&!inv.includes('crplank')"), "a well-placed plank holds and the step is done");
  done(p, "plank"); await p.close();
}
async function lamp(b) {
  console.log("the signal lamp: wire it yourself");
  const p = await page(b);
  const T = (W, bl) => p.E("window.__evoHO.lcTrace(" + JSON.stringify(W) + "," + (bl ? 1 : 0) + ").r");
  ok(await T([]) === "open", "no wires: open circuit");
  ok(await T([["B+", "B-"]]) === "bare", "battery shorted with no fuse");
  ok(await T([["B+", "F1"], ["F2", "B-"]]) === "short", "fuse but no lamp: a short circuit that blows the fuse");
  ok(await T([["B+", "L1"], ["L2", "B-"]]) === "nofuse", "lamp but no fuse: refused");
  ok(await T([["B+", "F1"], ["F2", "L1"], ["L2", "B-"]]) === "noswitch", "no switch in the loop: refused");
  ok(await T([["B+", "F1"], ["F2", "S1"], ["S2", "L1"], ["L2", "B-"]]) === "ok", "the full series loop lights");
  ok(await T([["B+", "F1"], ["F2", "S1"], ["S2", "L1"], ["L2", "B-"]], 1) === "open", "a blown fuse leaves a gap");
  await p.dev("c3_rhlamp");
  ok(await p.E("CR_R.hbPier.props.find(q=>q.id==='lamp').label()") === "WIRE UP THE SIGNAL LAMP", "the lamp offers the wiring");
  await p.E("CR_R.hbPier.props.find(q=>q.id==='lamp').use()"); await p.waitForTimeout(400);
  const TP = { "B+": [104, 70], "B-": [104, 132], F1: [148, 34], F2: [212, 34], S1: [252, 34], S2: [312, 34], L1: [338, 84], L2: [338, 140] };
  const wire = async (a, c) => { await p.tap("#lcCv", TP[a][0], TP[a][1]); await p.tap("#lcCv", TP[c][0], TP[c][1]); };
  await wire("B+", "F1"); await wire("F2", "B-"); await p.click("#lcOn"); await p.waitForTimeout(300);
  ok(/SHORT CIRCUIT/.test(await p.textContent("#lcMsg")) && !(await p.E("crHas('4.lamp')")), "tapping out a short circuit blows the fuse, not the step");
  await p.shot("ho_lamp_short");
  await p.click("#lcClr"); await p.waitForTimeout(2700);
  await wire("B+", "F1"); await wire("F2", "S1"); await wire("S2", "L1"); await wire("L2", "B-");
  ok(await p.E("window.__evoHO.HO.lc.W.length") === 4, "four wires run by tapping terminals");
  await p.click("#lcOn"); await p.waitForTimeout(400); await p.shot("ho_lamp_lit");
  ok(/Ohm/.test(await p.textContent("#lcMsg")), "the lamp lights and Ohm's law is explained");
  await p.waitForFunction(() => window.__evoP6.eval("crHas('4.lamp')"), null, { timeout: 15000 }).catch(() => {});
  ok(await p.E("crHas('4.lamp')&&hbN().lamp===1&&!inv.includes('crfuse10')&&!inv.includes('crbatt')"), "the step is done and the fuse and battery are used");
  done(p, "lamp"); await p.close();
}
async function fuse(b) {
  console.log("the spares tin: work out the fuse");
  const p = await page(b);
  ok(Math.abs(await p.E("window.__evoHO.ftAmps()") - 13) < 0.05, "the booth draws 13 A (2990 W / 230 V)");
  ok(await p.E("[5,10,15,30].map(a=>window.__evoHO.ftJudge(a)).join()") === "low,low,ok,high", "5 and 10 A blow, 30 A is too big for the cable, 15 A is right");
  await p.dev("c3_rsfuse");
  ok(await p.E("CR_R.syOffice.props.find(q=>q.id==='fuse').label()") === "THE SPARES TIN: WHICH FUSE?", "the tin asks the question");
  await p.E("CR_R.syOffice.props.find(q=>q.id==='fuse').use()"); await p.waitForTimeout(300);
  await p.click("[data-ft='15']"); await p.waitForTimeout(200);
  ok(/Work out the current/i.test(await p.textContent("#ftMsg")) && !(await p.E("crHas('5.fuse')")), "no guessing: picking before the sum is refused");
  for (let i = 0; i < 4; i++) await p.click("[data-ld='" + i + "']");
  await p.click("#ftCalc"); await p.waitForTimeout(200);
  ok(/13\.0 A/.test(await p.textContent("#ftSum")), "the panel shows I = P / V = 13.0 A");
  await p.click("[data-ft='30']"); await p.waitForTimeout(200);
  ok(/cable/i.test(await p.textContent("#ftMsg")), "30 A is refused because of the cable");
  await p.shot("ho_fuse");
  await p.click("[data-ft='15']"); await p.waitForTimeout(2400);
  ok(await p.E("crHas('5.fuse')&&inv.includes('crfuse15')"), "15 A goes in your bag and the step is done");
  done(p, "fuse"); await p.close();
}
async function hatch(b) {
  console.log("the rusted hatch: torque and the lever bar");
  const p = await page(b);
  await p.dev("c3_rshatch");
  ok(await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').label()") === "THE HATCH (RUSTED SHUT)", "the hatch is rusted shut");
  await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').use()"); await p.waitForTimeout(300);
  const hold = async (ms) => { const bb = await p.$("#hwPush"), r = await bb.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(200); };
  await hold(1800);
  ok(await p.E("!window.__evoHO.HO.hw.free&&window.__evoHO.HO.hw.f===0"), "pushing on the rim alone can't break the rust");
  ok(/torque = force/.test(await p.textContent("#hwMsg")), "the message teaches torque = force x distance");
  ok(await p.E("document.querySelector('#hwBar').hidden"), "no bar yet, so no bar button");
  await p.shot("ho_hatch_stuck");
  await p.click("[data-cr=close]"); await p.waitForTimeout(200);
  ok(await p.E("window.__evoFK.have('bar')"), "the parts for a lever bar are in hand");
  await p.E("window.__evoFK.open('bar')"); await p.waitForTimeout(300);
  await p.click("#fkBuild"); await p.waitForTimeout(200);
  for (let k = 0; k < 3; k++) { const want = await p.E("FK_REC.bar.steps[FKB.asm.i][0]"); const pt = await p.E("(()=>{const q=FKB.parts.find(x=>!x.used&&x.k==='" + want + "');return [q.x+20,q.y+16]})()"); await p.tap("#fkCv", pt[0], pt[1]); await p.waitForTimeout(250); }
  await p.waitForTimeout(900);
  ok(await p.E("inv.includes('crbar')"), "the lever bar is built at the workbench, part by part");
  await p.click("#fkPanel [data-cr=close]").catch(() => p.E("document.querySelector('#fkPanel [data-cr=close]').click()")); await p.waitForTimeout(200);
  ok(await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').label()") === "LEVER THE RUSTED HATCH OPEN", "with the bar, the hatch can be levered");
  await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').use()"); await p.waitForTimeout(300);
  await p.click("#hwBar"); await p.waitForTimeout(100);
  await hold(1500); await p.shot("ho_hatch_bar");
  ok(await p.E("window.__evoHO.HO.hw.free===1"), "the same push on the bar cracks the rust");
  await hold(5200); await p.waitForFunction(() => window.__evoP6.eval("crHas('5.hatch')&&room==='syDock'"), null, { timeout: 15000 }).catch(() => {});
  ok(await p.E("crHas('5.hatch')&&room==='syDock'"), "winding it open finishes the step and goes down into the dock");
  done(p, "hatch"); await p.close();
}
async function quiet(b) {
  console.log("quiet toasts: only lessons, danger and room intros");
  const p = await page(b);
  const K = (t) => p.evaluate((t) => window.__evoQuiet.keep(t), t);
  ok(!(await K("<b>F3 FITTED.</b> The lift's call button lights up.")), "a confirmation is dropped");
  ok(!(await K("<b>ONE FULL TURN.</b> The clamps are loosening. Keep going.")), "a progress line is dropped");
  ok(!(await K("You're standing on it!")), "a one-liner is dropped");
  ok(!(await K("&#10004; Find a rope")), "the quest tick is dropped");
  ok(!(await K("<b>THE LAMP SWINGS INTO LIFE.</b> Out along the pier.")), "a result the world already shows is dropped");
  ok(!(await K("<b>CHECKPOINT</b><br>Health restored.")), "a plain checkpoint line is dropped");
  ok(await K("Slot F3 is empty. That's the fuse the log says was pulled."), "a clue is kept");
  ok(await K("<b>TOO STEEP.</b> Push needed = weight x height / length = 3"), "puzzle feedback is kept");
  ok(await K("<b>CLANG. Caught the rung.</b> The hook flew in a curve called a <b>parabola</b>: it kept moving sideways while gravity kept pulling it down."), "a lesson is kept");
  ok(await K("<b>IT SAW YOU!</b> Two of them are climbing up."), "being spotted is kept");
  ok(await K("Too high to reach. Back off to the throwing mark."), "a refusal that says what to do is kept");
  await p.dev("c3_rhmkt"); await p.waitForTimeout(4200);
  await p.E("toast('',0)");
  const n0 = await p.E("window.__evoQuiet.QT.dropped");
  await p.E("player.x=110"); await p.E("CR_R.hbMarket.props.find(q=>q.id==='rope').use()"); await p.waitForTimeout(300);
  ok(await p.E("crHas('4.rope')"), "the rope is found");
  ok(!(await p.E("qs('#gt').classList.contains('on')")), "and no yellow box pops up for it");
  ok(await p.E("window.__evoQuiet.QT.dropped") >= n0, "(counted as dropped)");
  done(p, "quiet"); await p.close();
}
async function legacyQuiet(b) {
  const p = await page(b, false); await p.dev("c3_rhmkt"); await p.waitForTimeout(4200);
  await p.E("toast('<b>F3 FITTED.</b> short',3000)");
  ok(await p.E("qs('#gt').classList.contains('on')"), "the old path (no arcade) still shows every toast");
  done(p, "legacyQuiet"); await p.close();
}
async function legacy(b) {
  console.log("the old path (no arcade) is unchanged");
  const p = await page(b, false);
  await p.dev("c3_rhgap");
  ok(await p.E("CR_R.hbRoof.props.find(q=>q.id==='gap').label()") === "LAY THE PLANK ACROSS THE GAP", "the old gap label");
  await p.E("CR_R.hbRoof.props.find(q=>q.id==='gap').use()"); await p.waitForTimeout(200);
  ok(await p.E("!document.querySelector('#pbCv')||document.querySelector('#hoPlank').hidden"), "no plank puzzle on the old path");
  done(p, "legacy"); await p.close();
}
(async () => {
  const b = await chromium.launch();
  for (const f of [searches, plank, lamp, fuse, hatch, quiet, legacyQuiet, legacy]) { try { await f(b); } catch (e) { ok(false, f.name + " threw: " + e.message); } }
  await b.close();
  console.log(fails ? fails + " FAILED" : "no errors"); process.exit(fails ? 1 : 0);
})();
