/* ======================= CHAPTER 5: THE ELITE PATROL CHASE (THE CONTAINER MAZE, THE DEEP AISLE) =======================
   Past the container wall the maze narrows into one long aisle between stacks. The shipyard's Elite Patrol steps out behind
   you: a black body, long thin arms, one wide red visor, as tall as two stacked containers at the shoulders (about 52 px).
   * The chase is 30 seconds. It runs, you run. Every few seconds it brakes and its chest plates swing open on a white-hot core:
     that is the only time a shot hurts it. Shoot it with the chest CLOSED and it throws a whole container at your shot and
     smashes it (and anything standing under it).
   * Five clean hits inside the 30 seconds (there are six chest openings, so one can be missed) and the Evolution grows a flesh
     ball out of the stacks beside it, veins crawling over the containers around. The Elite Patrol charges, pops the ball, and
     the blast takes the Elite Patrol with it.
   * Miss too many and the clock does not stop: at 30 seconds a pack of patrols pours in from the far end, the Elite Patrol keeps
     throwing containers, and at 45 seconds a stack comes down on you. (A checkpoint at the aisle's mouth: you try again.)
   * NORMAL PATROLS now look like this too: the player's build, black body, red visor (same family as the Elite Patrol).
   All of this is the played game only (tests without __evoArcade keep the old maze exit). Sprites are in 98-elite-sprites.js. */
const CHX = { foe: 0 };
const ELS = (() => {
  const S = window.__EL_SPR || { meta: {}, img: {} }, img = {};
  for (const k in S.img) { const im = new Image(); im.src = S.img[k]; img[k] = im; }
  return { meta: S.meta, img };
})();
/* draw a sprite so its feet (the cell's gy row) sit at (x, yFeet); sprites are 2x world resolution and face right */
function elDraw(name, x, yFeet, flip, alpha) {
  const im = ELS.img[name]; if (!im || !im.complete || !im.naturalWidth) return;
  const m = ELS.meta[name.split(/[_0-9]/)[0]] || ELS.meta.pa, w = im.naturalWidth / 2, h = im.naturalHeight / 2, top = yFeet - m.gy / 2;
  if (alpha != null && alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
  if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, -m.ox / 2, top, w, h); ctx.restore(); }
  else ctx.drawImage(im, x - m.ox / 2, top, w, h);
  ctx.globalAlpha = 1;
}
function elFlash(name, x, yFeet, flip, a) { ctx.globalCompositeOperation = "lighter"; elDraw(name, x, yFeet, flip, a); ctx.globalCompositeOperation = "source-over"; }

/* ---------------- normal patrols: the player's build, a black body, one red visor ---------------- */
{ const _pm = p6Mut;
  p6Mut = function (m) {
    if (!CHX.foe || arcOff() || !m || !m.id || (m.style && m.style !== "zombie")) return _pm.apply(this, arguments); /* seekers, feeders and linemen keep their own look */
    const f = P6W.tg.find((t) => t.id === m.id);
    if (!f || f.kind !== "crfoe" || f.type === "heavy") return _pm.apply(this, arguments);
    if (m.x < camX - 30 || m.x > camX + 222) return;
    const g = C2_FLOOR, y = g - (m.lane || 0), mv = p6Moving(m);
    const near = f.st === "chase" && Math.abs(player.x - f.x) < 18 && !CR.hide;
    const name = near ? "pa_bite" : mv ? ((Math.floor(Math.abs(m.x) / 3.4) & 1) ? "pa_walkA" : "pa_walkB") : "pa_idle";
    const bob = mv ? 0 : 0;
    elDraw(name, m.x, y + bob, m.f < 0);
    if (f.flash > 0) elFlash(name, m.x, y, m.f < 0, 0.6);
    glow(m.x + m.f * 3, y - 24, 3.4, "255,50,50", mv || near ? 0.42 : 0.3);
  };
  const _fd = crFoeDraw;
  crFoeDraw = function () { CHX.foe = 1; try { return _fd.apply(this, arguments); } finally { CHX.foe = 0; } };
}

/* ---------------- the room: the deep aisle ---------------- */
const CH_W = 1500, CH_ARM = 270, CH_NEED = 5, CH_LIM = 1800, CH_END = 2700;
const CH_RUN = 110, CH_BRAKE = 20, CH_VENT = 140, CH_CYC = 270, CH_T0 = 90;
const CH = { on: 0, t: 0, el: null, hits: 0, win: 0, winHit: 0, miss: 0, box: null, drops: [], fin: null, over: 0, swarm: 0, swatT: 0, msg: "" };
function chN() { return syN(); }
function chReset() {
  CH.on = 0; CH.t = 0; CH.el = null; CH.hits = 0; CH.win = 0; CH.winHit = 0; CH.miss = 0; CH.box = null; CH.drops = []; CH.fin = null; CH.over = 0; CH.swarm = 0; CH.swatT = 0; CH.msg = "";
  P6W.tg = P6W.tg.filter((t) => t.kind !== "elite");
}
crMk("syChase", "THE CONTAINER MAZE: THE DEEP AISLE", CH_W, [541, 542, 543], { c: "40,50,80", l: "200,210,255", a: 0.08, dk: 0.5 }, {
  sx: 24, dark: 0.34, bed: "p6_street",
  get deathT() { return CH.on && CH.t >= CH_LIM ? "EATEN BY THE PATROLS" : "CRUSHED BY THE ELITE PATROL"; },
  paint: (t, i, seed) => crPaintQuay(t, i, seed),
  props: [
    { id: "chback", x: 14, r: 12, label: () => CH.on ? null : "BACK TO THE CONTAINER MAZE", use: () => crGo("syMaze", SY_MZ_W - 30, -1) },
    { id: "chexit", x: CH_W - 16, r: 14, label: () => CH.on ? "THE DOOR IS JAMMED" : "ON TO THE WINCH HOUSE", use: () => { if (CH.on) { $sx("locked"); toast("<b>JAMMED.</b> No time. Turn and shoot when its chest opens.", 2000); return; } crGo("syWinch", 24, 1); } }
  ],
  enter: () => {
    chReset(); crFoeClear();
    const n = chN();
    if (!n.chCP) { n.chCP = 1; crCP(24); }
    if (!n.chDone) toast("<b>THE DEEP AISLE.</b> One way on. Something heavy is walking in the dark behind you.", 3400);
  },
  respawn: () => { chReset(); },
  step: () => chStep(),
  wl: () => 10, wr: () => CH_W - 10,
  arrow: () => chN().chDone ? CH_W - 16 : (CH.on ? null : CH_ARM + 60),
  back: () => chBack(),
  front: () => chFront(),
  tint: () => chTint()
});
{ const d = CR_R.syChase; CRS_ROOMS.syChase = CRS_ROOMS.syMaze; SYA_CFG.syChase = { out: 1, masts: [300, 900], beacons: [], stacks: [], far: [120, 560, 1000] };
  d.crs = 1; d.tile = function (i, seed) { const k = "crs|syChase" + i; if (C5.tiles[k]) return C5.tiles[k]; const S = CRS_ROOMS.syChase; let cv;
    try { cv = Ae((t) => S.paint(t, i, seed)); crsGrade(cv, S.night); } catch (e) { cv = Ae((t) => d.paint(t, i, seed)); } return C5.tiles[k] = cv; }; }

/* the way in and out: the maze's far door leads here, and the winch house's way back leads here (played game only) */
{ const p = CR_R.syMaze.props.find((q) => q.id === "mzexit"), u = p.use;
  p.use = function () { if (arcOff()) return u.apply(this, arguments); crGo("syChase", 24, 1); }; p.label = "ON ALONG THE DEEP AISLE"; }
{ const p = CR_R.syWinch.props.find((q) => q.id === "wback"), u = p.use;
  p.use = function () { if (arcOff()) return u.apply(this, arguments); crGo("syChase", CH_W - 30, -1); }; p.label = "BACK TO THE DEEP AISLE"; }

/* the objective: three small steps between the crane and the winch */
(() => {
  const at = CR_Q[5].findIndex((s) => s.subs.some((q) => q[0] === "5.route"));
  if (at < 0 || CR_Q[5].some((s) => s.subs.some((q) => q[0] === "5.chase"))) return;
  CR_Q[5].splice(at + 1, 0, { t: "SURVIVE THE ELITE PATROL", hint: "Run along the aisle. When the Elite Patrol brakes and its chest plates swing open, turn and shoot. Shoot with the chest closed and it smashes the shot with a container.",
    subs: [["5.chase", "Get away from the Elite Patrol"], ["5.eliteHit", "Hit it five times when its chest is open"], ["5.elite", "Let it pop the Evolution's growth"]] });
})();
/* saves from before the chase: anyone already past it is not sent back */
function chLegacy() { try { const C = crS(); if (C.done["5.chase"]) return; const nx = CR_Q[5][CR_Q[5].findIndex((s) => s.subs.some((q) => q[0] === "5.chase")) + 1]; if (nx && nx.subs.some((q) => C.done[q[0]])) for (const k of ["5.chase", "5.eliteHit", "5.elite"]) C.done[k] = 1; } catch (e) {} }

/* ---------------- targets and hits ---------------- */
{ const _h = p6TgHit;
  p6TgHit = function (t, dmg, opts) {
    if (t.kind !== "elite") return _h.apply(this, arguments);
    const E = CH.el; if (!E || t.hp <= 0 || CH.fin || dead) return;
    if (E.vuln) { if (CH.winHit) return; chHit(); }
    else chSwat(E.x + (player.x > E.x ? 1 : -1) * 20);
  };
}
function chHit() {
  const E = CH.el; CH.winHit = 1; CH.hits++; E.flash = 12; E.vuln = 0; E.st = "stagger"; E.tm = 0; P6W.hitFl = 1;
  $sx("hit"); $sx("success"); shake = Math.max(shake, 5); hitStop = Math.max(hitStop, 4);
  sparks(E.x, C2_FLOOR - 32, 14, ["#ffe070", "#ff7a5a", "#ffffff"], 2.2, 0.1, 16); addFx({ k: "ring", x: E.x, y: C2_FLOOR - 32, r0: 2, r1: 22, c: "#ff8a6a", life: 14 });
  if (CH.hits >= CH_NEED) { chFinStart(); return; }
  toast("<b>HIT " + CH.hits + " OF " + CH_NEED + "</b>", 1100);
  if (CH.hits === 1 && !crHas("5.eliteHit")) { /* first hit: remember the lesson */ }
}
function chSwat(tx) {
  const E = CH.el; if (!E || E.sw > 0 || E.st === "stagger") return;
  E.sw = 46; CH.box = { t: 0, x0: E.x + 3, y0: C2_FLOOR - 66, x1: tx, k: (CR.t >> 3) % 5, a: 0 }; CH.swatT++;
  $sx("roar");
  p6Tip("chswat", "<b>SMASHED.</b> It threw a whole container at your shot. Hold your fire until the chest plates are open and the visor goes white.", 4200);
}
function chSmash(x) {
  $sx("crash"); shake = Math.max(shake, 8); addFx({ k: "ring", x, y: C2_FLOOR - 3, r0: 3, r1: 26, c: "#d8d0c0", life: 14 });
  for (let q = 0; q < 14; q++) parts.push({ x, y: C2_FLOOR - 6 - Math.random() * 10, vx: (Math.random() - 0.5) * 3.4, vy: -1 - Math.random() * 2, g: 0.1, life: 30, c: q % 3 ? "#7a8aa0" : "#c8a060", s: 1.4 });
  sparks(x, C2_FLOOR - 8, 8, ["#ffd23a", "#ffffff"], 2, 0.12, 14);
  if (Math.abs(player.x - x) < 20 && player.y >= C2_FLOOR - 10 && !dead) p6Hurt(2, player.x > x ? 1 : -1, "CRUSHED BY THE ELITE PATROL");
}

/* ---------------- the chase ---------------- */
function chStart() {
  chReset(); CH.on = 1; CH.t = 0; CH.msg = "RUN";
  const g = C2_FLOOR, E = { id: "elite", kind: "elite", room: "syChase", x: Math.max(20, player.x - 150), y: g, w: 22, h: 54, hp: 5, max: 5, armor: 0, flash: 0, ven: null, rt: 0, head: null, f: 1, st: "run", tm: 0, first: 1, vuln: 0, sw: 0, step: 0, ph: 0 };
  CH.el = E; P6W.tg.push(E);
  $sx("roar"); shake = Math.max(shake, 8); p6Scream && p6Scream();
  crCard("ELITE PATROL", "RUN. WHEN ITS CHEST OPENS, SHOOT.", 2800);
  crCP(player.x);
  crDo("5.chase", 1);
}
function chStep() {
  const n = chN(), g = C2_FLOOR;
  chLegacy();
  if (!CH.on) { if (!n.chDone && player.x > CH_ARM && !dead && !modal && !C3.cut) chStart(); return; }
  if (dead) return;
  const E = CH.el;
  if (!CH.fin) CH.t++;
  /* the venom holds out for the chase */
  { const d = p6WDef(); if (d && ammo < d.cap) { ammo = d.cap; updateHud(); } }
  if (!CH.fin) chElite(E);
  else chFin(E);
  /* the throw: a container in flight, then it smashes */
  const B = CH.box;
  if (B) {
    if (E && E.sw > 0) E.sw--;
    B.t++;
    if (B.t > 14) { const k = Math.min(1, (B.t - 14) / 22); B.x = B.x0 + (B.x1 - B.x0) * k; B.y = B.y0 + (g - 10 - B.y0) * k - Math.sin(k * Math.PI) * 26; B.a += 0.14 * Math.sign(B.x1 - B.x0 || 1); if (k >= 1) { chSmash(B.x1); CH.box = null; } }
  } else if (E && E.sw > 0) E.sw--;
  /* the clock */
  if (!CH.fin && CH.t >= CH_LIM && !CH.over) { CH.over = 1; CH.msg = "TOO LATE"; $sx("roar"); shake = Math.max(shake, 9); crCard("TOO SLOW", "THE PATROLS ARE COMING. RUN.", 2600); }
  if (CH.over && !CH.fin) {
    if (CH.t % 130 === 0 && CH.swarm < 6) { CH.swarm++; const side = CH.swarm % 2 ? 1 : -1; crFoe({ type: "run", x: c3Clamp(player.x + side * 190, 20, CH_W - 20), f: -side, st: "chase", i: CH.swarm, tag: "chs" }); }
    if (CH.t % 150 === 60) CH.drops.push({ x: player.x + player.vx * 30, t: 0, n: 50, r: 20, k: CH.swarm % 5 });
    if (CH.t === CH_END - 90) CH.drops.push({ x: player.x, t: 0, n: 90, r: 90, k: 2, last: 1 });
  }
  for (const D of CH.drops) {
    D.t++;
    if (D.t === D.n) {
      $sx("crash"); shake = Math.max(shake, 12); addFx({ k: "ring", x: D.x, y: g - 3, r0: 3, r1: D.r, c: "#d8d0c0", life: 16 });
      if (Math.abs(player.x - D.x) < D.r && !dead && player.y >= g - 24) { if (D.last) p6Die("CRUSHED BY A CONTAINER", "Shoot the Elite Patrol only when its chest plates are open, five times inside thirty seconds. Run between the openings."); else p6Hurt(2, player.x > D.x ? 1 : -1, "CRUSHED BY A CONTAINER"); }
    }
  }
  CH.drops = CH.drops.filter((D) => D.t < D.n + 26);
  /* the dead end of time */
  if (CH.over && CH.t >= CH_END && !dead && !CH.fin) p6Die("CRUSHED BY A CONTAINER", "Shoot the Elite Patrol only when its chest plates are open, five times inside thirty seconds. Run between the openings.");
}
function chElite(E) {
  const g = C2_FLOOR; E.tm++; E.step += 1; const dir = player.x >= E.x ? 1 : -1; E.f = dir;
  const gap = Math.abs(player.x - E.x);
  if (E.flash > 0) E.flash--;
  if (E.sw > 0) return; /* busy throwing */
  if (E.st === "run") {
    let v = 1.42; if (gap > 74) v = 2.5; else if (gap < 38) v = 0.9;
    if (CH.t < 60) v = gap > 80 ? 2.6 : v;
    E.x += v * dir; if (E.step % 15 === 0) { shake = Math.max(shake, 1.6); $sx("p6step"); }
    if (CH.over) E.vuln = 0;
    else if (E.tm >= (E.first ? CH_T0 + CH_RUN : CH_RUN)) { E.st = "brake"; E.tm = 0; E.first = 0; }
    if (gap < 16 && !dead && invuln <= 0) { p6Hurt(2, dir, "CRUSHED BY THE ELITE PATROL"); }
  } else if (E.st === "brake") {
    E.x += 0.6 * dir * (1 - E.tm / CH_BRAKE);
    if (E.tm >= CH_BRAKE) { E.st = "vent"; E.tm = 0; E.vuln = 1; CH.win++; CH.winHit = 0; CH.msg = "SHOOT NOW"; $sx("blip"); $sx("clank"); shake = Math.max(shake, 3);
      p6Tip("chvent", "<b>ITS CHEST IS OPEN.</b> Turn round and shoot: the white-hot core is the weak point.", 3600); }
  } else if (E.st === "vent") {
    if (E.tm % 12 === 0) addFx({ k: "ring", x: E.x + 2, y: g - 36, r0: 1, r1: 9, c: "#ffd0b0", life: 10 });
    if (E.tm >= CH_VENT) { if (!CH.winHit) { CH.miss++; toast("<b>MISSED.</b> The chest plates close.", 1500); $sx("locked"); } E.vuln = 0; E.st = "run"; E.tm = 0; CH.msg = "RUN"; E.sw = 0; }
  } else if (E.st === "stagger") {
    if (E.tm >= 34) { E.st = "run"; E.tm = 0; CH.msg = "RUN"; }
  }
  if (E.st === "brake" || E.st === "stagger") { /* keep the visor reading right */ }
  E.x = c3Clamp(E.x, 12, CH_W - 12);
}
/* the finale: the Evolution pushes a flesh ball out of the stacks, the Elite Patrol charges and pops it, and the blast takes it */
function chFinStart() {
  const E = CH.el; P6W.tg = P6W.tg.filter((t) => t !== E);
  const bx = c3Clamp(Math.round((E.x + player.x) / 2), 80, CH_W - 80);
  CH.fin = { t: 0, bx, by: C2_FLOOR - 30, ph: "grow", pop: 0, boom: 0, gone: 0 }; CH.msg = "";
  E.st = "stagger"; E.tm = 0; E.vuln = 0; CH.box = null; E.sw = 0;
  crDo("5.eliteHit", 1); toast("<b>FIVE HITS.</b> Something is growing out of the stacks.", 2600); $sx("sizzle"); $sx("roar");
}
function chFin(E) {
  const F = CH.fin, g = C2_FLOOR; F.t++;
  if (F.t < 70) { /* the ball swells, veins race over the containers */
    if (F.t % 18 === 0) { shake = Math.max(shake, 2.4); $sx("click"); }
    E.st = "stagger"; E.f = 1;
  } else if (F.t < 94) { E.st = "roar"; if (F.t === 70) { $sx("roar"); shake = Math.max(shake, 8); } }
  else if (!F.pop) {
    E.st = "run"; E.step++; E.f = 1; E.x += 2.1; if (E.step % 12 === 0) { shake = Math.max(shake, 2.5); $sx("p6step"); }
    if (E.x >= F.bx - 6) { F.pop = 1; F.popT = F.t; $sx("crash"); $sx("bossdie"); shake = 16; hitStop = Math.max(hitStop, 6); addFx({ k: "flash", x: F.bx, y: F.by, r: 70, c: "255,170,90", a: 0.95, life: 14 }); addFx({ k: "ring", x: F.bx, y: F.by, r0: 4, r1: 60, c: "#ffb070", life: 22 });
      sparks(F.bx, F.by, 26, ["#ff4a5a", "#ffb070", "#ffffff"], 3.4, 0.1, 26); }
  } else {
    const k = F.t - F.popT;
    if (k === 12 && !F.boom) { F.boom = 1; E.gone = 1; $sx("crash"); $sx("bossdie"); shake = 18; hitStop = Math.max(hitStop, 7); addFx({ k: "flash", x: E.x, y: g - 26, r: 90, c: "255,210,140", a: 1, life: 16 }); addFx({ k: "ring", x: E.x, y: g - 26, r0: 4, r1: 80, c: "#ffd0a0", life: 26 });
      for (let q = 0; q < 30; q++) parts.push({ x: E.x, y: g - 10 - Math.random() * 40, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 4, g: 0.12, life: 50 + Math.random() * 30, c: q % 3 === 0 ? "#ff4a5a" : q % 3 === 1 ? "#20263a" : "#ffb070", s: 1.4 + Math.random() * 1.4 }); }
    if (k === 100 && !F.gone) { F.gone = 1; chWin(); }
  }
}
function chWin() {
  const n = chN(); n.chDone = 1; CH.on = 0; CH.msg = "";
  crDo("5.elite"); crCP(player.x); $sx("success");
  toast("<b>IT POPPED.</b> Whatever the Evolution was growing in the stacks is gone, and the Elite Patrol with it. The door at the end is free.", 4200);
  CH.fin.keep = 1;
}

/* ---------------- drawing ---------------- */
function chBack() {
  const g = C2_FLOOR, n = chN();
  /* two storeys of stacked containers all the way along, behind the lane */
  const x0 = Math.max(0, Math.floor((camX - 40) / 32) * 32), x1 = Math.min(CH_W, camX + 232);
  for (let x = x0; x < x1; x += 32) {
    const i = x / 32, k0 = Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5453)) % 5, k1 = Math.floor(Math.abs(Math.sin(i * 78.233 + 3) * 12345.678)) % 5;
    syContDraw(k0, x, g); syContDraw(k1, x, g - SY_CH);
  }
  fill("rgba(6,10,22,.42)", x0, g - 44, x1 - x0, 46);
  for (let x = x0; x < x1; x += 32) { fill("rgba(255,255,255,.06)", x + 1, g - 40, 0.6, 40); }
  /* the lane markings */
  for (let x = x0 - (x0 % 24); x < x1; x += 24) fill("#6a5a20", x, g - 0.3, 10, 0.5);
  /* the growth in the stacks: veins first, then the ball itself */
  const F = CH.fin;
  if (F && !F.gone) {
    const s = Math.min(1, F.t / 70), e = 1 - Math.pow(1 - s, 3), fadeOut = F.pop ? Math.max(0, 1 - (F.t - F.popT) / 8) : 1;
    if (fadeOut > 0) { const nm = "ball" + (((F.t / 16) | 0) & 1), im = ELS.img[nm];
      if (im && im.complete) { ctx.globalAlpha = Math.min(1, 0.25 + e) * fadeOut; const sc = 0.2 + 0.8 * e, w = im.naturalWidth / 2 * sc, h = im.naturalHeight / 2 * sc; ctx.drawImage(im, F.bx - ELS.meta.ball.ox / 2 * sc, F.by - ELS.meta.ball.gy / 2 * sc, w, h); ctx.globalAlpha = 1; }
      glow(F.bx, F.by, 26 * e, "255,70,70", 0.4 * fadeOut); }
    if (F.pop) { const k = F.t - F.popT, im = ELS.img.pop; if (im && im.complete && k < 34) { const sc = 0.7 + k * 0.035; ctx.globalAlpha = Math.max(0, 1 - k / 34); ctx.drawImage(im, F.bx - ELS.meta.pop.ox / 2 * sc, F.by - ELS.meta.pop.gy / 2 * sc, im.naturalWidth / 2 * sc, im.naturalHeight / 2 * sc); ctx.globalAlpha = 1; } }
  } else if (n.chDone) { /* the veins are dry and grey now */
    const im = ELS.img.ball0; const bx = n.chBx;
    if (im && im.complete && bx != null) { ctx.globalAlpha = 0.16; ctx.drawImage(im, bx - ELS.meta.ball.ox / 2, g - 30 - ELS.meta.ball.gy / 2, im.naturalWidth / 2, im.naturalHeight / 2); ctx.globalAlpha = 1; }
  }
  if (n.chDone && F && F.keep && n.chBx == null) n.chBx = F.bx;
  /* the elite and the container it throws */
  chEliteDraw();
  if (F && F.boom && F.pop) { const k = F.t - F.popT - 12, im = ELS.img.pop; if (im && im.complete && k >= 0 && k < 40) { const sc = 1.1 + k * 0.03, ex = CH.el ? CH.el.x : F.bx; ctx.globalAlpha = Math.max(0, 1 - k / 40); ctx.drawImage(im, ex - ELS.meta.pop.ox / 2 * sc, g - 26 - ELS.meta.pop.gy / 2 * sc, im.naturalWidth / 2 * sc, im.naturalHeight / 2 * sc); ctx.globalAlpha = 1; } }
  /* shadows of falling containers */
  for (const D of CH.drops) { const k = Math.min(1, D.t / D.n); if (D.t < D.n) { fill("rgba(0,0,0," + (0.15 + 0.4 * k) + ")", D.x - D.r * (0.4 + 0.6 * k), g - 0.9, D.r * 2 * (0.4 + 0.6 * k), 1.6); if (D.t > D.n - 20 || D.last) { const y = g - 20 - (1 - k) * (1 - k) * 150; syContDraw(D.k, D.x - 16, y + 20); } } }
}
function chEliteDraw() {
  const E = CH.el, g = C2_FLOOR; if (!E || E.gone) return;
  let nm, jx = 0;
  const run = ((Math.floor(E.step / 9)) & 1) ? "el_runA" : "el_runB";
  if (E.sw > 0 || (E.st === "roar")) nm = E.sw > 0 ? "el_throw" : "el_vuln0";
  else if (E.st === "run") nm = run;
  else if (E.st === "brake") nm = "el_stalk";
  else if (E.st === "vent") nm = ((E.tm / 10) | 0) & 1 ? "el_vuln1" : "el_vuln0";
  else if (E.st === "stagger") { nm = "el_hurt"; jx = (E.tm % 4 < 2 ? -0.8 : 0.8); }
  else nm = "el_stalk";
  const flip = E.f < 0;
  elDraw(nm, E.x + jx, g, flip);
  if (E.flash > 0) elFlash(nm, E.x + jx, g, flip, 0.7);
  glow(E.x + E.f * 5, g - 40, 7, E.vuln ? "255,230,190" : "255,50,50", E.vuln ? 0.65 : 0.5);
  if (E.vuln) glow(E.x + E.f * 1, g - 26, 12 + Math.sin(CR.t / 3) * 2, "255,120,90", 0.55);
  /* the container held overhead, then flying */
  const B = CH.box;
  if (B) {
    const held = B.t <= 14, bx = held ? E.x + 3 : B.x, by = held ? g - 70 : B.y;
    ctx.save(); ctx.translate(bx, by); if (!held) ctx.rotate(B.a); p6Draw(crK("cont" + B.k), -16, 10); ctx.restore();
  }
}
function chFront() {
  const E = CH.el; if (!E || E.gone || !CH.on) return;
  /* a little pointer when it is off the edge of the screen */
  if (E.x < camX - 10) { fill("rgba(255,60,50,.8)", camX + 2, C2_FLOOR - 30, 2, 8); glow(camX + 3, C2_FLOOR - 26, 8, "255,60,50", 0.5); }
}
function chTint() {
  const L = [{ x: player.x, y: C2_FLOOR - 20, r: 26, i: 0.3, c: "200,220,255" }];
  for (let x = 160; x < CH_W; x += 220) L.push({ x, y: C2_FLOOR - 50, r: 36, i: 0.6 * (CH.on ? 0.7 + 0.3 * Math.sin(CR.t / 10 + x) : 1), c: CH.on ? "255,90,70" : "255,236,190" });
  if (CH.el && !CH.el.gone) L.push({ x: CH.el.x, y: C2_FLOOR - 40, r: 30, i: CH.el.vuln ? 0.9 : 0.4, c: CH.el.vuln ? "255,220,180" : "255,50,50" });
  if (CH.fin && !CH.fin.gone) L.push({ x: CH.fin.bx, y: CH.fin.by, r: 50, i: 0.7, c: "255,70,90" });
  crTintDraw(L, 0.34);
}

/* ---------------- the page-text HUD: clock, hits, and what to do now ---------------- */
function chHudEl() {
  let el = document.getElementById("chHud"); if (el) return el;
  el = document.createElement("div"); el.id = "chHud";
  el.style.cssText = "position:fixed;left:0;top:0;display:none;z-index:31;pointer-events:none;text-align:center;font-family:'Press Start 2P',monospace;color:#f4ecd0;background:rgba(4,8,16,.82);border:1px solid rgba(255,90,70,.7);border-radius:2px;padding:.5em .9em;line-height:1.7;transform-origin:50% 0";
  el.innerHTML = '<div data-a style="color:#ff8a7a"></div><div data-b></div><div data-c style="font-size:1.15em"></div>'; document.body.appendChild(el); return el;
}
function chHudTick() {
  const el = chHudEl(), cv = document.getElementById("gc");
  const show = cv && CH.on && !dead && !modal && !(C3 && C3.cut) && room === "syChase";
  if (!show) { el.style.display = "none"; return; }
  const r = cv.getBoundingClientRect(), fs = Math.max(8, Math.round(r.height / 48));
  const sec = Math.max(0, (CH.t >= CH_LIM ? CH_END - CH.t : CH_LIM - CH.t) / 60), mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(Math.floor(sec % 60)).padStart(2, "0");
  const pips = Array.from({ length: CH_NEED }, (_, i) => i < CH.hits ? "◆" : "◇").join(" ");
  const A = el.children[0], B = el.children[1], Cc = el.children[2];
  const a = CH.fin ? "THE EVOLUTION" : CH.over ? "OVERRUN: " + mm + ":" + ss : "ELITE PATROL  " + mm + ":" + ss;
  if (A.textContent !== a) A.textContent = a;
  const b = "HITS " + pips; if (B.textContent !== b) B.textContent = b;
  let c = CH.fin ? "" : CH.msg, col = "#f4ecd0";
  if (CH.msg === "SHOOT NOW") { col = ((tick >> 3) & 1) ? "#ffe070" : "#ffffff"; c = "SHOOT NOW!"; } else if (CH.msg === "RUN") { col = "#9ad0ff"; c = "RUN"; } else if (CH.msg === "TOO LATE") { col = "#ff6a5a"; c = "RUN. DODGE THE SHADOWS."; }
  if (Cc.textContent !== c) Cc.textContent = c; Cc.style.color = col;
  el.style.fontSize = fs + "px"; el.style.display = "block";
  const w = el.offsetWidth; el.style.transform = "translate(" + Math.round(r.left + r.width / 2 - w / 2) + "px," + Math.round(r.top + r.height * 0.025) + "px)";
}
(function chHudLoop() { try { chHudTick(); } catch (e) {} requestAnimationFrame(chHudLoop); })();

/* ---------------- dev jumps and test access ---------------- */
CR_DEV.push(["c3_rschase", "CH5: THE ELITE PATROL CHASE (DEEP AISLE)", () => crDevGo("syChase", 24, (C) => { syDevDone(C, "5.chase"); chReset(); })]);
CR_DEV.push(["c3_rschaseend", "CH5: THE DEEP AISLE (CHASE DONE)", () => crDevGo("syChase", 24, (C) => { syDevDone(C, "5.winch"); chReset(); chN().chDone = 1; })]);
window.__evoCH = { CH, chStart, chStep, chHit, chSwat, ELS, CH_W, CH_ARM, CH_LIM, CH_END, CH_NEED };
