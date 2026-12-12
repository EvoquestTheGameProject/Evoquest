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
async function page(b, arcade = true, cards = false) {
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push("PE " + e.message));
  p.on("console", (m) => { if (m.type() === "error") p.errs.push("CE " + m.text()); });
  await p.addInitScript(([a, c]) => { window.__evoSkipIntro = 1; window.__evoP6Test = 1; if (a) window.__evoArcade = 1; if (c) { window.__evoCards = 1; window.__evoFast = 1; } }, [arcade, cards]);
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
  for (const id of ["4.rope", "4.hook", "4.fuse", "4.batt", "4.intake"]) ok(v4.includes(id), id + " is a visible step again");
  for (const id of ["4.plank", "4.gap"]) ok(!v4.includes(id), id + " is in the world, not on the list");
  for (const id of ["5.fuse", "5.remote", "5.cells"]) ok(v5.includes(id), id + " is a visible step again");
  await p.dev("c3_rhmkt"); await p.waitForTimeout(2500);
  ok(await p.E("!inv.includes('crrope')&&!inv.includes('crhook')&&!crHas('4.rope')"), "standing in the market does not hand over the rope or the hook");
  await p.E("player.x=110"); await p.E("CR_R.hbMarket.props.find(q=>q.id==='rope').use()"); await p.waitForTimeout(300);
  ok(await p.E("inv.includes('crrope')&&crHas('4.rope')"), "searching the fish stall finds the rope");
  done(p, "searches"); await p.close();
}
async function build(p, key) {
  await p.E("window.__evoFK.open('" + key + "')"); await p.waitForTimeout(300);
  await p.click("#fkBuild"); await p.waitForTimeout(200);
  const n = await p.E("FK_REC." + key + ".steps.length");
  for (let k = 0; k < n; k++) { const want = await p.E("FK_REC." + key + ".steps[FKB.asm.i][0]"); const pt = await p.E("(()=>{const q=FKB.parts.find(x=>!x.used&&x.k==='" + want + "');return [q.x+20,q.y+16]})()"); await p.tap("#fkCv", pt[0], pt[1]); await p.waitForTimeout(250); }
  await p.waitForTimeout(900);
  await p.E("document.querySelector('#fkPanel [data-cr=close]').click()"); await p.waitForTimeout(200);
}
async function hook(b) {
  console.log("the trolley is a heap of scrap: the hook is built at the workbench");
  const p = await page(b);
  await p.dev("c3_rhmkt"); await p.waitForTimeout(2500);
  const tr = "CR_R.hbMarket.props.find(q=>q.id==='hook')";
  ok(await p.E(tr + ".label()") === "RUMMAGE IN THE PORTER'S TROLLEY", "the trolley offers a rummage");
  await p.E(tr + ".use()"); await p.waitForTimeout(300);
  ok(await p.E("!inv.includes('crhook')&&!crHas('4.hook')&&fkS().m.scrap>=2&&fkS().m.wire>=1"), "rummaging gives parts, not a hook");
  ok(await p.E("!!window.__evoHO.HO.card&&/Hooks hold/.test(window.__evoHO.HO.card.lines.join(' '))"), "a tool-tip card floats over the trolley");
  await p.shot("ho_trolley_card");
  await build(p, "hook");
  ok(await p.E("inv.includes('crhook')&&crHas('4.hook')"), "building the hook at the bench completes the step");
  done(p, "hook"); await p.close();
}
async function plank(b) {
  console.log("the plank: picked from the pile in the world, laid on the roof by hand");
  const p = await page(b);
  await p.dev("c3_rhpile");
  const pl = "CR_R.hbMarket.props.find(q=>q.id==='plank')", tk = "CR_R.hbMarket.props.find(q=>q.id==='pltake')";
  ok(await p.E(pl + ".label()") === "LOOK AT THE NEXT PLANK", "the pile offers a look");
  ok(await p.E(tk + ".label()") === null, "nothing to take before you've looked");
  const seenOak = async () => { for (let i = 0; i < 3; i++) { await p.E(pl + ".use()"); const ok1 = await p.E("window.__evoHO.planks[window.__evoHO.HO.pl.i%3][2]"); if (ok1 === "ok") return true; await p.E(tk + ".use()"); await p.waitForTimeout(100); ok(await p.E("!inv.includes('crplank')&&!crHas('4.plank')"), "a bad plank is refused: " + (await p.E("window.__evoHO.planks[window.__evoHO.HO.pl.i%3][0]"))); } return false; };
  ok(await seenOak(), "looking through the pile finds the oak board");
  ok(await p.E("!!window.__evoHO.HO.card"), "the card names the board and its fault");
  await p.shot("ho_plank_pile");
  ok(await p.E(tk + ".label()") === "TAKE THIS PLANK", "you can take the one you looked at");
  await p.E(tk + ".use()");
  ok(await p.E("inv.includes('crplank')&&crHas('4.plank')"), "the oak plank goes in the bag");
  await p.dev("c3_rhgap");
  const gp = "CR_R.hbRoof.props.find(q=>q.id==='gap')";
  ok(await p.E(gp + ".label()") === "SLIDE THE PLANK ACROSS THE GAP", "the gap offers the slide");
  await p.E(gp + ".use()"); await p.waitForTimeout(300);
  ok(!(await p.E("!!document.querySelector('#pbCv')")), "there is no plank panel: it happens in the world");
  await p.waitForTimeout(500); await p.shot("ho_plank_slide");
  await p.waitForFunction(() => window.__evoP6.eval("crHas('4.gap')"), null, { timeout: 8000 }).catch(() => {});
  ok(await p.E("crHas('4.gap')&&hbN().plank===1&&!inv.includes('crplank')"), "the plank is laid and the gap step is done");
  await p.E("player.x=(HB_RF_GAP[0]+HB_RF_GAP[1])/2"); await p.waitForTimeout(400); await p.shot("ho_plank_bow");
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
  const K = await p.E("document.querySelector('#lcCv')._k");
  ok(K >= 1 && await p.E("document.querySelector('#lcCv').width") === 256 * K, "the canvas is a whole-number scale (x" + K + ")");
  const TP = { "B+": [50, 42], "B-": [50, 90], F1: [92, 20], F2: [128, 20], S1: [152, 20], S2: [190, 20], L1: [214, 46], L2: [214, 90] };
  const wire = async (a, c) => { await p.tap("#lcCv", TP[a][0] * K, TP[a][1] * K); await p.tap("#lcCv", TP[c][0] * K, TP[c][1] * K); };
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
  console.log("the spares tin: live loads, then test the fuse twice");
  const p = await page(b);
  ok(Math.abs(await p.E("window.__evoHO.ftAmps()") - 13) < 0.05, "the booth draws 13 A with everything on (2990 W / 230 V)");
  ok(await p.E("[5,10,15,30].map(a=>window.__evoHO.ftJudge(a)).join()") === "low,low,ok,high", "5 and 10 A blow, 30 A is too big for the cable, 15 A is right");
  await p.dev("c3_rsfuse");
  ok(await p.E("CR_R.syOffice.props.find(q=>q.id==='fuse').label()") === "THE SPARES TIN: WHICH FUSE?", "the tin asks the question");
  await p.E("CR_R.syOffice.props.find(q=>q.id==='fuse').use()"); await p.waitForTimeout(300);
  await p.click("[data-ld='2']"); await p.waitForTimeout(150);
  ok(/8\.7 A/.test(await p.textContent("#ftMsg")), "the heater alone reads 8.7 A on the ammeter (2000 W / 230 V)");
  await p.click("[data-ld='2']");
  await p.click("#ftAll"); await p.waitForTimeout(200);
  ok(/Fit a fuse first/.test(await p.textContent("#ftMsg")), "no fuse, no test");
  await p.click("[data-ft='10']"); await p.click("#ftAll");
  await p.waitForFunction(() => /too small/.test(document.querySelector("#ftMsg").textContent), null, { timeout: 8000 }).catch(() => {});
  ok(/too small/.test(await p.textContent("#ftMsg")) && !(await p.E("crHas('5.fuse')")), "a 10 A fuse blows with everything on");
  await p.shot("ho_fuse_blown");
  await p.click("[data-ft='30']"); await p.click("#ftAll");
  await p.waitForFunction(() => /It holds/.test(document.querySelector("#ftMsg").textContent), null, { timeout: 8000 }).catch(() => {});
  await p.click("#ftFlt");
  await p.waitForFunction(() => /CABLE MELTED/.test(document.querySelector("#ftMsg").textContent), null, { timeout: 15000 }).catch(() => {});
  ok(/CABLE MELTED/.test(await p.textContent("#ftMsg")) && !(await p.E("crHas('5.fuse')")), "a 30 A fuse lets the cable cook in a fault");
  await p.shot("ho_fuse_melt");
  await p.click("[data-ft='15']"); await p.click("#ftAll");
  await p.waitForFunction(() => /It holds/.test(document.querySelector("#ftMsg").textContent), null, { timeout: 8000 }).catch(() => {});
  await p.shot("ho_fuse");
  await p.click("#ftFlt");
  await p.waitForFunction(() => window.__evoP6.eval("crHas('5.fuse')"), null, { timeout: 15000 }).catch(() => {});
  ok(await p.E("crHas('5.fuse')&&inv.includes('crfuse15')"), "15 A passes both tests: it goes in your bag and the step is done");
  done(p, "fuse"); await p.close();
}
async function cutters(b) {
  console.log("the tool rack: bolt cutters are built from the heap");
  const p = await page(b);
  await p.dev("c3_rswinch").catch(() => {});
  const ok0 = await p.E("!!CR_R.syWinch");
  ok(ok0, "the winch house exists");
  await p.E("crGo('syWinch', 60, 1)"); await p.waitForTimeout(1500);
  const rk = "CR_R.syWinch.props.find(q=>q.id==='rack')";
  ok(/SEARCH THE TOOL RACK/.test(await p.E(rk + ".label()")), "the rack offers a search");
  await p.E(rk + ".use()"); await p.waitForTimeout(200);
  ok(await p.E("fkS().m.scrap>=3&&!inv.includes('crcutters')"), "searching gives scrap, not cutters");
  await build(p, "cut");
  ok(await p.E("inv.includes('crcutters')"), "the cutters are built at the bench");
  done(p, "cutters"); await p.close();
}
async function grabber(b) {
  console.log("the flooded underpass: a grabber reaches the pump intake");
  const p = await page(b);
  await p.E("window.__evoP6.dev('c3_rhunder')").catch(() => {});
  await p.waitForTimeout(800);
  if (!(await p.E("room==='hbUnder'"))) await p.E("crGo('hbUnder', 40, 1)"); await p.waitForTimeout(1500);
  const it = "CR_R.hbUnder.props.find(q=>q.id==='intake')";
  ok(await p.E(it + ".label()") === "THE PUMP INTAKE (JAMMED)", "the intake is jammed");
  await p.E(it + ".use()"); await p.waitForTimeout(200);
  ok(await p.E("!crHas('4.intake')&&!!window.__evoHO.HO.card"), "without a grabber it explains and floats a card");
  ok(await p.E("CR_R.hbUnder.props.find(q=>q.id==='toolbox').x<HB_UP_LAND-6-14"), "the toolbox is on the near side of the flood wall: reachable before the pump is cleared");
  await p.E("CR_R.hbUnder.props.find(q=>q.id==='toolbox').use()"); await p.waitForTimeout(200);
  ok(await p.E("fkS().m.scrap>=2&&fkS().m.wire>=1"), "the toolbox gives grabber parts");
  await build(p, "grab");
  ok(await p.E("inv.includes('crgrab')&&CR_R.hbUnder.props.find(q=>q.id==='intake').label()==='REACH INTO THE PUMP INTAKE'"), "the grabber is built and the intake can be reached");
  await p.E(it + ".use()"); await p.waitForFunction(() => window.__evoP6.eval("crHas('4.intake')"), null, { timeout: 8000 }).catch(() => {});
  ok(await p.E("crHas('4.intake')&&hbUpN().intake===3"), "the grabber clears the intake");
  done(p, "grabber"); await p.close();
}
async function hatch(b) {
  console.log("the rusted hatch: torque and the lever bar");
  const p = await page(b);
  await p.dev("c3_rshatch");
  ok(await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').label()") === "THE HATCH (RUSTED SHUT)", "the hatch is rusted shut");
  await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').use()"); await p.waitForTimeout(300);
  const K = await p.E("document.querySelector('#hwCv')._k");
  ok(K >= 1 && await p.E("document.querySelector('#hwCv').height") === 112 * K, "the hatch canvas is a whole-number scale (x" + K + ")");
  const hold = async (ms) => { const bb = await p.$("#hwPush"), r = await bb.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(200); };
  await hold(1800);
  ok(await p.E("!window.__evoHO.HO.hw.free&&window.__evoHO.HO.hw.f===0"), "pushing on the rim alone can't break the rust");
  ok(/torque = force/.test(await p.textContent("#hwMsg")), "the message teaches torque = force x distance");
  ok(await p.E("document.querySelector('#hwBar').hidden"), "no bar yet, so no bar button");
  await p.shot("ho_hatch_stuck");
  await p.click("[data-cr=close]"); await p.waitForTimeout(200);
  ok(await p.E("window.__evoFK.have('bar')"), "the parts for a lever bar are in hand");
  await build(p, "bar");
  ok(await p.E("inv.includes('crbar')"), "the lever bar is built at the workbench, part by part");
  ok(await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').label()") === "LEVER THE RUSTED HATCH OPEN", "with the bar, the hatch can be levered");
  await p.E("CR_R.syRim.props.find(q=>q.id==='hatch').use()"); await p.waitForTimeout(300);
  await p.click("#hwBar"); await p.waitForTimeout(100);
  await hold(1500); await p.shot("ho_hatch_bar");
  ok(await p.E("window.__evoHO.HO.hw.free===1"), "the same push on the bar cracks the rust");
  await hold(5200); await p.waitForFunction(() => window.__evoP6.eval("crHas('5.hatch')&&room==='syDock'"), null, { timeout: 15000 }).catch(() => {});
  ok(await p.E("crHas('5.hatch')&&room==='syDock'"), "winding it open finishes the step and goes down into the dock");
  done(p, "hatch"); await p.close();
}
async function bagItems(b) {
  console.log("materials are bag items with the full item card");
  const p = await page(b, true, true);
  await p.dev("c3_rhmkt"); await p.waitForTimeout(2500);
  ok(await p.E("!inv.includes('crm_scrap')&&!inv.includes('crm_wire')"), "nothing in the bag before you collect");
  await p.E("CR_R.hbMarket.props.find(q=>q.id==='hook').use()");
  await p.waitForFunction(() => window.__evoP6.eval("inv.includes('crm_scrap')&&inv.includes('crm_wire')"), null, { timeout: 4000 }).catch(() => {});
  ok(await p.E("inv.includes('crm_scrap')&&inv.includes('crm_wire')"), "scrap steel and copper wire are in the bag");
  await p.waitForFunction(() => /GOT:/.test((document.querySelector("#gk")||{}).textContent||""), null, { timeout: 4000 }).catch(() => {});
  const t = await p.textContent("#gk");
  ok(/GOT:/.test(t) && /Scrap steel x2/.test(t), "the first scrap pops the GOT card with the quantity");
  for (const h of ["WHAT IT IS", "THE SCIENCE", "REAL-WORLD USE", "HOW TO USE IT", "SAFETY", "DID YOU KNOW"]) ok(t.includes(h), "card has " + h);
  await p.shot("ho_bag_got_scrap");
  await p.click("#gkOk"); await p.waitForTimeout(300);
  await p.click("#bagB"); await p.waitForTimeout(300);
  ok(/Scrap steel x2/.test(await p.textContent("#bagG")) && /Copper wire x1/.test(await p.textContent("#bagG")), "the bag lists scrap x2 and wire x1");
  await p.shot("ho_bag_list");
  await p.click(".bagi[data-id='crm_wire']"); await p.waitForTimeout(300);
  ok(/THE SCIENCE/.test(await p.textContent("#gk")) && /SAFETY/.test(await p.textContent("#gk")), "tapping an item in the bag opens its card");
  await p.shot("ho_bag_card_wire");
  await p.click("#gkOk"); await p.waitForTimeout(200); await p.click("#gkOk").catch(() => {}); await p.waitForTimeout(200);
  await p.E("modal=0;document.querySelector('#gk').hidden=true");
  await build(p, "hook");
  await p.waitForFunction(() => window.__evoP6.eval("!inv.includes('crm_scrap')&&!inv.includes('crm_wire')&&inv.includes('crhook')"), null, { timeout: 4000 }).catch(() => {});
  ok(await p.E("!inv.includes('crm_scrap')&&!inv.includes('crm_wire')&&inv.includes('crhook')"), "spent materials leave the bag when the hook is built");
  done(p, "bagItems"); await p.close();
}
async function flood(b) {
  console.log("the flooded underpass: a shutter holds the water, it lifts when drained");
  const p = await page(b);
  await p.dev("c3_rhunder"); await p.E("crGo('hbUnder',100,1)"); await p.waitForTimeout(1200);
  await p.E("hbUpN().wl=1"); await p.waitForTimeout(1200);
  ok(await p.E("window.__evoUP.UP_ST.c>0.95"), "flooded: the shutter is down");
  await p.E("player.x=100;keys.r=1"); await p.waitForTimeout(2200); await p.E("keys.r=0");
  ok(await p.E("player.x<=144"), "the player is held at the shutter while it is flooded");
  await p.shot("ho_flood_full");
  await p.E("hbUpN().wl=0"); await p.waitForTimeout(2500);
  ok(await p.E("window.__evoUP.UP_ST.c<0.05"), "drained: the shutter lifts into its header");
  await p.E("player.x=100;keys.r=1"); await p.waitForTimeout(2500); await p.E("keys.r=0");
  ok(await p.E("player.x>160"), "and the way through is open");
  done(p, "flood"); await p.close();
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
  ok(await p.E("!document.querySelector('#pbCv')&&!window.__evoHO.HO.plk"), "no in-world plank slide on the old path");
  done(p, "legacy"); await p.close();
}
(async () => {
  const b = await chromium.launch();
  for (const f of [searches, flood, bagItems, hook, plank, lamp, fuse, cutters, grabber, hatch, quiet, legacyQuiet, legacy]) { try { await f(b); } catch (e) { ok(false, f.name + " threw: " + e.message); } }
  await b.close();
  console.log(fails ? fails + " FAILED" : "no errors"); process.exit(fails ? 1 : 0);
})();
