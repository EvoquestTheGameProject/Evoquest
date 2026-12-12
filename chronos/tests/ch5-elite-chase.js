/* Chapter 5: the Elite Patrol chase in the deep aisle, and the new black normal patrols.
   node tests/ch5-elite-chase.js [path/to/EvoQuest_Chronos_Chapter_3.html] [shotdir]
   A bot plays through the real input path (keys + the shoot buffer). Each scenario runs in a fresh page, fails on any page
   error, and prints "no errors" at the end. */
const { chromium } = require("playwright");
const path = require("path");
const HTML = path.resolve(process.argv[2] || path.join(__dirname, "..", "EvoQuest_Chronos_Chapter_3.html"));
const SHOTS = process.argv[3] || "";
let fails = 0;
const ok = (c, m) => { console.log((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; };
async function page(b, arcade = true) {
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: SHOTS ? 2 : 1 })).newPage();
  p.errs = [];
  p.on("pageerror", (e) => p.errs.push("PE " + e.message));
  p.on("console", (m) => { if (m.type() === "error") p.errs.push("CE " + m.text()); });
  await p.addInitScript((a) => { window.__evoSkipIntro = 1; window.__evoP6Test = 1; if (a) window.__evoArcade = 1; }, arcade);
  await p.goto("file://" + HTML); await p.waitForTimeout(1200);
  await p.evaluate(() => window.startGame("Tester", { gd: 0, hs: 2, hc: 2, sk: 5, fc: 0, ey: 0, gl: 0, bs: 0, bc: 2, mo: 0, cl: 3, oc: 9, tc: 3 }));
  await p.waitForTimeout(500);
  p.E = (s) => p.evaluate((s) => window.__evoP6.eval(s), s);
  p.dev = async (id) => { await p.evaluate((id) => window.__evoP6.dev(id), id); await p.waitForTimeout(1300); };
  p.shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + ".png") }); };
  return p;
}
const done = (p, name) => { ok(p.errs.length === 0, name + ": no page errors" + (p.errs.length ? "\n" + p.errs.join("\n") : "")); };
const CHS = "window.__evoCH.CH";
/* a bot: run right while the chest is closed; when it opens, turn left and fire once. mode "swat" fires while it is closed. */
const BOT = (mode) => `(()=>{const H=window.__evoCH;clearInterval(window.__bot);window.__bot=setInterval(()=>{const C=H.CH,E=C.el;if(!C.on||!E||dead||modal)return;
  if(C.fin){keys.l=keys.r=0;return;}
  if(${JSON.stringify(mode)}==="swat"){if(!E.vuln){keys.l=0;keys.r=0;player.face=-1;if(C.swatT<1)shootBuf=1;}else{keys.l=0;keys.r=1;}return;}
  if(E.vuln){keys.r=0;if(player.x>E.x&&Math.abs(player.x-E.x)>30){keys.l=1;}else keys.l=0;player.face=player.x>E.x?-1:1;if(!C.winHit)shootBuf=1;}
  else{keys.l=0;keys.r=player.x<H.CH_W-60?1:0;}},40);})()`;

async function look(b) {
  console.log("normal patrols: the player's build, a black body, a red visor");
  const p = await page(b);
  await p.dev("c3_rsmaze"); await p.waitForTimeout(800);
  ok(await p.E("crFoes().length>=3"), "the maze patrols exist");
  const imgs = await p.E("Object.keys(window.__evoCH.ELS.img).length");
  ok(imgs >= 15, "all " + imgs + " chase sprites are loaded");
  const loaded = await p.E("Object.values(window.__evoCH.ELS.img).every(i=>i.complete&&i.naturalWidth>0)");
  ok(loaded, "every sprite decoded");
  await p.E("player.x=300;camX=204");
  await p.E("(()=>{const f=crFoes()[0];f.x=player.x+40;f.st='patrol';f.x0=f.x1=f.x;})()");
  await p.waitForTimeout(600); await p.shot("patrol_in_maze");
  done(p, "look"); await p.close();
}

async function route(b) {
  console.log("the way: maze exit, the new objective, saves");
  const p = await page(b);
  const subs = await p.E("(()=>{const o=[];for(const st of CR_Q[5])for(const s of st.subs)o.push(s[0]);return o})()");
  const i = subs.indexOf("5.chase");
  ok(i > subs.indexOf("5.route") && subs[i + 3] === "5.winch", "5.chase, 5.eliteHit, 5.elite sit between the crane and the winch");
  await p.dev("c3_rsmaze");
  await p.E("CR_R.syMaze.props.find(q=>q.id==='mzexit').use()"); await p.waitForTimeout(1600);
  ok(await p.E("room==='syChase'"), "the maze's far door leads to the deep aisle");
  await p.E("player.x=1480;CR_R.syChase.props.find(q=>q.id==='chexit').use()"); await p.waitForTimeout(1600);
  ok(await p.E("room==='syWinch'"), "the aisle's far door leads on to the winch house");
  await p.E("CR_R.syWinch.props.find(q=>q.id==='wback').use()"); await p.waitForTimeout(1600);
  ok(await p.E("room==='syChase'&&player.x>1400"), "the winch house's way back enters the aisle at its far end");
  /* a save from before the chase: the winch is already done, so the chase counts as done */
  await p.E("crS().done['5.free']=1;delete crS().done['5.chase'];delete crS().done['5.elite']");
  await p.waitForTimeout(300);
  ok(await p.E("crHas('5.chase')&&crHas('5.elite')"), "an older save past the winch is not sent back to the chase");
  done(p, "route"); await p.close();
}

async function arm(b) {
  console.log("the chase starts only in the aisle, once, and not after it is won");
  const p = await page(b);
  await p.dev("c3_rschase");
  ok(await p.E(CHS + ".on===0"), "quiet at the mouth of the aisle");
  await p.E("player.x=150"); await p.waitForTimeout(300);
  ok(await p.E(CHS + ".on===0"), "still quiet before the trigger");
  await p.E("player.x=300"); await p.waitForTimeout(500); await p.shot("chase_start");
  ok(await p.E(CHS + ".on===1&&!!" + CHS + ".el"), "walking on starts the chase");
  const e = await p.E("(()=>{const E=" + CHS + ".el;return [E.x<player.x,P6W.tg.includes(E)]})()");
  ok(e[0] && e[1], "the Elite Patrol is behind you and a shootable target");
  await p.dev("c3_rschaseend");
  await p.E("player.x=400"); await p.waitForTimeout(500);
  ok(await p.E(CHS + ".on===0"), "once the chase is won it never starts again");
  done(p, "arm"); await p.close();
}

async function swat(b) {
  console.log("shooting with the chest closed gets the shot smashed by a container");
  const p = await page(b);
  await p.dev("c3_rschase"); await p.E("player.x=300"); await p.waitForTimeout(400);
  await p.E(BOT("swat"));
  let got = 0;
  for (let k = 0; k < 40 && !got; k++) { await p.waitForTimeout(250); got = await p.E(CHS + ".swatT"); if (got) await p.shot("chase_swat"); }
  ok(got > 0, "a shot at the closed chest makes it throw a container");
  ok(await p.E(CHS + ".hits===0"), "and the shot does no damage");
  await p.waitForTimeout(1200);
  ok(await p.E("!" + CHS + ".box"), "the container smashes and is gone");
  await p.E("clearInterval(window.__bot);keys.l=keys.r=0");
  done(p, "swat"); await p.close();
}

async function win(b) {
  console.log("five hits inside thirty seconds: the ball grows, the elite pops it and explodes");
  const p = await page(b);
  await p.dev("c3_rschase"); await p.E("player.x=300"); await p.waitForTimeout(300);
  await p.E(BOT("win"));
  let vent = 0, shot = {};
  for (let k = 0; k < 220; k++) {
    await p.waitForTimeout(250);
    const s = await p.E("(()=>{const C=" + CHS + ";return [C.on,C.t,C.hits,C.el&&C.el.st,C.el&&C.el.vuln,!!C.fin,C.fin&&C.fin.t,C.fin&&C.fin.pop,C.fin&&C.fin.gone,dead,hp]})()");
    if (s[4] && !shot.v) { shot.v = 1; await p.shot("chase_vent"); }
    if (s[3] === "run" && s[1] > 200 && !shot.r) { shot.r = 1; await p.shot("chase_run"); }
    if (s[5] && s[6] > 50 && !shot.g) { shot.g = 1; await p.shot("chase_ball"); }
    if (s[7] && !shot.p) { shot.p = 1; await p.shot("chase_pop"); await p.waitForTimeout(100); await p.shot("chase_pop2"); }
    if (s[9]) { ok(false, "died during the bot's run at t=" + s[1] + " hits=" + s[2]); break; }
    if (!s[0] && !s[5] && await p.E("crHas('5.elite')")) break;
  }
  ok(await p.E("crHas('5.chase')&&crHas('5.eliteHit')&&crHas('5.elite')"), "all three steps are done");
  ok(await p.E("syN().chDone===1"), "the chase is saved as won");
  ok(await p.E(CHS + ".t<" + 1800), "it was won inside the 30 seconds (t=" + await p.E(CHS + ".t") + " ticks)");
  ok(await p.E("!P6W.tg.some(t=>t.kind==='elite')"), "the Elite Patrol is gone");
  await p.E("clearInterval(window.__bot);keys.l=keys.r=0");
  await p.waitForTimeout(800); await p.shot("chase_after");
  ok(await p.E("CR_R.syChase.props.find(q=>q.id==='chexit').label()==='ON TO THE WINCH HOUSE'"), "the far door is free again");
  done(p, "win"); await p.close();
}

async function fail(b) {
  console.log("too slow: the patrols arrive at 30 seconds and a stack falls at 45");
  const p = await page(b);
  await p.dev("c3_rschase"); await p.E("player.x=300"); await p.waitForTimeout(300);
  await p.E(CHS + ".t=" + 1795); await p.waitForTimeout(500);
  ok(await p.E(CHS + ".over===1"), "at 30 seconds the chase turns into an overrun");
  await p.waitForTimeout(2500); await p.shot("chase_over");
  ok(await p.E("crFoes().some(f=>f.tag==='chs')"), "a pack of patrols is sent in");
  await p.E("hp=99;" + CHS + ".t=" + 2650); await p.waitForTimeout(3500); await p.shot("chase_crush");
  ok(await p.E("dead===true"), "at 45 seconds you are crushed");
  const t = await p.evaluate(() => document.querySelector("#gd h3").textContent);
  ok(/CRUSHED|EATEN/.test(t), "the death card says why: " + t);
  done(p, "fail"); await p.close();
}

async function legacy(b) {
  console.log("without arcade mode the maze exit still goes straight to the winch house");
  const p = await page(b, false);
  await p.dev("c3_rsmaze");
  await p.E("CR_R.syMaze.props.find(q=>q.id==='mzexit').use()"); await p.waitForTimeout(1600);
  ok(await p.E("room==='syWinch'"), "old path kept");
  done(p, "legacy"); await p.close();
}

(async () => {
  const b = await chromium.launch();
  const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
  for (const [n, f] of Object.entries({ look, route, arm, swat, win, fail, legacy })) if (!only || only.includes(n)) await f(b);
  await b.close();
  console.log(fails ? "FAILED: " + fails : "no errors");
  process.exit(fails ? 1 : 0);
})();
