/* ======================= FIELD CRAFTING (chapters 4 to 8): SCAVENGE, BUILD, USE =======================
   After the power plant the chapters were mostly "walk there, press the button". Now the road pays you for looking:
   * MATERIALS lie in every room from the harbor on: scrap steel, copper wire, cloth, battery cells and chemicals. They
     glint on the ground; walk over one to pick it up. Each kind says, once, what it is good for and why.
   * THE FIELD WORKBENCH (CRAFT button, or C): pick a blueprint and build it yourself. Each part goes on in order, and
     each step tells you the science that makes the gadget work. Nothing is built by one tap.
   * GADGETS (the gadget button, or Q):
       BUZZER LURE    a coil, a springy strip and a cell: it buzzes. Thrown, it pulls Evolved (and every Seeker) to it.
       FLASH POP      a cell slowly charges a capacitor that dumps it all into a bulb at once: Evolved in front are
                      dazzled for a few seconds. Seekers have no eyes, so it does nothing to them.
       FIELD DRESSING antiseptic and cloth: two hearts back.
   * THE ELECTROMAGNET is a tool, not a gadget, and the shipyard needs it: the foreman's access card is at the bottom of
     the yard's storm drain on a steel lanyard clip. Build the magnet, lower it, switch it on, and learn which things a
     magnet pulls (steel, yes; aluminium and plastic, no) and why switching it off lets go.
   Tests without arcade mode keep the old chapter (the card is in the desk, no materials). */
const FK = { proj: [], buzz: [], pop: [], fx: [], spr: {}, spots: {}, live: 0 };
const FK_ON = () => !arcOff() && typeof crIs === "function" && crIs() && /^(hb|sy|hr|ob|os)/.test(room) && room !== "hrSea";
const FK_MAT = {
  scrap: { n: "SCRAP STEEL", tip: "Steel is mostly iron, so a magnet pulls it, and it springs back when bent a little." },
  wire: { n: "COPPER WIRE", tip: "Copper carries electricity better than almost any cheap metal, and bends without snapping." },
  cloth: { n: "CLEAN CLOTH", tip: "Cotton soaks up liquid and can be pressed on a wound to help the blood clot." },
  cell: { n: "BATTERY CELL", tip: "A cell stores chemical energy and pushes an electric current when a circuit is closed." },
  chem: { n: "ANTISEPTIC", tip: "Alcohol-based antiseptic kills germs by breaking open their outer layer." }
};
const FK_KINDS = ["scrap", "wire", "cloth", "cell", "chem"];
const FK_REC = {
  noise: { n: "BUZZER LURE", need: { scrap: 1, wire: 1, cell: 1 }, gad: 1,
    steps: [["cell", "First the <b>battery cell</b>: it stores chemical energy and pushes a current when the circuit is closed."],
      ["wire", "Wind the <b>copper wire</b> into a coil. A current flowing round a coil turns it into a magnet."],
      ["scrap", "Fix a springy <b>steel strip</b> next to the coil. The magnet pulls the strip, which breaks the circuit; the magnet switches off, the strip springs back and closes it again. Hundreds of times a second."]],
    done: "<b>BZZZZT!</b> The strip shakes the air back and forth. <b>Sound is a vibration travelling through the air.</b> Throw it, and anything that hunts by ear goes to it.",
    use: "Throw it ahead with <b>Q</b> (or the gadget button). Evolved nearby walk over to the noise; Seekers come from further away." },
  flash: { n: "FLASH POP", need: { cell: 1, wire: 1, scrap: 1 }, gad: 1,
    steps: [["cell", "The <b>cell</b> can only push a small current, so on its own it would make a dim glow."],
      ["wire", "Wire it to a <b>capacitor</b>: two metal plates that store charge. The cell fills it slowly (listen to the whine)."],
      ["scrap", "Bend a shiny <b>scrap</b> lid into a curved <b>reflector</b> behind the bulb: a curved mirror sends the light forward in one beam."]],
    done: "<b>FLASH!</b> The capacitor empties into the bulb in a thousandth of a second: <b>all the energy at once, so it is far brighter than the cell alone.</b>",
    use: "Pop it with <b>Q</b> (or the gadget button). Evolved in front of you are dazzled for a few seconds. Seekers are blind, so it does nothing to them." },
  band: { n: "FIELD DRESSING", need: { cloth: 2, chem: 1 }, gad: 1,
    steps: [["chem", "<b>Antiseptic</b> first: alcohol breaks open the outer layer of germs, so a cut doesn't get infected."],
      ["cloth", "A folded <b>cloth pad</b> on the wound: it soaks up blood, and pressing on it helps the blood clot."],
      ["cloth", "Wrap a <b>cloth strip</b> round it: firm, but not so tight that it stops the blood getting past."]],
    done: "<b>DONE.</b> Clean, covered and pressed: that's all first aid really is.",
    use: "Use it with <b>Q</b> (or the gadget button) to get two hearts back." },
  emag: { n: "ELECTROMAGNET", need: { scrap: 1, wire: 2, cell: 1 }, tool: "cremag",
    steps: [["scrap", "An <b>iron bolt</b> for the core. Iron is full of tiny magnetic regions that line up easily when a magnet is near."],
      ["wire", "Wrap insulated <b>copper wire</b> round and round it. Every turn of the coil adds to the magnetic field..."],
      ["wire", "...so splice on the second length and keep winding: <b>more turns, stronger magnet.</b>"],
      ["cell", "Connect the <b>battery cell</b>: current flows round the coil, the bolt's regions line up, and it becomes a magnet."]],
    done: "<b>CLICK.</b> It snaps onto your wrench. Disconnect the cell and the wrench drops: <b>an electromagnet can be switched off. A fridge magnet can't.</b>",
    use: "It's a tool: use it at the shipyard's storm drain to fish the foreman's card out." }
};
/* ---------------- state (inside the chapter save, read with defaults) ---------------- */
function fkS() { const n = crS().n; if (!n.fk || typeof n.fk !== "object") n.fk = {}; const k = n.fk; k.m = k.m || {}; k.g = k.g || {}; k.got = k.got || {}; k.tip = k.tip || {}; k.made = k.made || {}; if (!k.sel) k.sel = ""; return k; }
function fkHave(rk) { const R = FK_REC[rk], m = fkS().m; return Object.keys(R.need).every((q) => (m[q] || 0) >= R.need[q]); }
/* ---------------- pixel sprites (10x8) ---------------- */
const FK_PAL = { a: "#5a6470", b: "#9aa4b0", c: "#d0d8e0", k: "#1a1e26", o: "#a8521e", p: "#e89a4a", d: "#c8b080", g: "#c8c8c8", y: "#ffd23a", s: "#4a5260", w: "#f0ece0", v: "#c8c0b0", n: "#e8e8f0", m: "#6aa8c8", l: "#b8e0f0", h: "#ffffff", r: "#d8402a", e: "#3a8a4a" };
const FK_ART = {
  scrap: ["..........", "...aaaa...", "..abbbca..", ".abbkbbba.", ".abbbbbcba", "..abbkba..", "...aaa....", ".........."],
  wire: ["..........", "..oooooo..", ".opppppo..", "op.....po.", "op.....po.", ".opppppo..", "..oooooo.d", ".........d"],
  cloth: ["..........", ".wwwwwww..", ".wvvvvvww.", ".wwwwwwwv.", ".wvvvvvww.", ".wwwwwwwv.", "..vvvvvvv.", ".........."],
  cell: ["....gg....", "..kkkkkk..", "..kyyyyk..", "..kyyyyk..", "..ksssk...", "..kssssk..", "..kssssk..", "..kkkkkk.."],
  chem: ["....nn....", "....mm....", "...mlhm...", "..mlllhm..", "..mrrrrm..", "..mrrrrm..", "..mllllm..", "...mmmm..."],
  noise: ["......y...", ".kkkkk.y..", ".kssskk.y.", ".ksoosk.y.", ".ksoosk.y.", ".kssskk.y.", ".kkkkk.y..", "......y..."],
  flash: ["...cccc...", "..cyyyyc..", ".cyyhhyyc.", ".cyyhhyyc.", "..cyyyyc..", "...ssss...", "...kkkk...", "...keek..."],
  band: ["..........", "..wwwwww..", ".wwvvvvww.", ".wvwwwwvw.", ".wvwrrwvw.", ".wvwwwwvw.", ".wwvvvvww.", "..wwwwww.."],
  emag: ["....bb....", "..ppbbpp..", "..ooppoo..", "..ppbbpp..", "..ooppoo..", "....bb..r.", "...bbbb.r.", "...rrrrrr."]
};
function fkSpr(k) {
  if (FK.spr[k]) return FK.spr[k];
  const A = FK_ART[k], c = c3Cv(10, 8), g = c.getContext("2d");
  A.forEach((row, y) => { for (let x = 0; x < 10; x++) { const ch = row[x]; if (ch && ch !== "." && FK_PAL[ch]) { g.fillStyle = FK_PAL[ch]; g.fillRect(x, y, 1, 1); } } });
  /* a one-pixel dark outline so they read on any ground */
  const o = c3Cv(12, 10), q = o.getContext("2d"), id = g.getImageData(0, 0, 10, 8).data;
  q.fillStyle = "#0a0c12"; for (let y = 0; y < 8; y++) for (let x = 0; x < 10; x++) if (id[(y * 10 + x) * 4 + 3]) for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) q.fillRect(x + dx, y + dy, 1, 1);
  q.drawImage(c, 1, 1); return (FK.spr[k] = o);
}
/* ---------------- where the materials lie ---------------- */
const FK_FORCE = { syYard: ["wire", "scrap", "wire", "cloth"], syOffice: ["cell", "chem"], hbStreet: ["cloth", "chem", "scrap"], hbMarket: ["wire", "cell", "cloth"] };
function fkSpots(rid) {
  if (FK.spots[rid]) return FK.spots[rid];
  const d = CR_R[rid]; if (!d) return (FK.spots[rid] = []);
  let h = 2166136261; for (let i = 0; i < rid.length; i++) h = Math.imul(h ^ rid.charCodeAt(i), 16777619);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const W = d.W, n = FK_FORCE[rid] ? FK_FORCE[rid].length : Math.max(2, Math.min(4, Math.round(W / 240))), out = [];
  const gap = (x) => { try { return rid === room && typeof gpInGap === "function" && gpInGap(x, 16); } catch (e) { return false; } };
  const bad = (x) => x < 44 || x > W - 44 || gap(x) || (d.props || []).some((p) => Math.abs(p.x - x) < 20) || out.some((o) => Math.abs(o.x - x) < 40);
  for (let i = 0; i < n; i++) {
    let x = 0, ok = false;
    for (let tr = 0; tr < 24 && !ok; tr++) { x = Math.round(60 + (W - 120) * ((i + 0.2 + rnd() * 0.6) / n)); ok = !bad(x); }
    if (!ok) continue;
    let y = C2_FLOOR; try { if (d.floor) y = d.floor(x); } catch (e) {}
    if (y > C2_FLOOR + 3) continue;
    const k = FK_FORCE[rid] ? FK_FORCE[rid][i] : FK_KINDS[Math.floor(rnd() * 5) % 5];
    out.push({ x, y, k, key: rid + "|" + i });
  }
  return (FK.spots[rid] = out);
}
function fkPickStep() {
  const S = fkS();
  for (const p of fkSpots(room)) {
    if (S.got[p.key]) continue;
    if (Math.abs(player.x - p.x) < 7 && Math.abs(player.y - p.y) < 10 && !CR.hide) {
      S.got[p.key] = 1; S.m[p.k] = (S.m[p.k] || 0) + 1; $sx("pickup"); p6Tone(880, 0.05, "triangle", 0.03, 1320);
      FK.fx.push({ x: p.x, y: p.y - 8, t: 0, s: "+1 " + FK_MAT[p.k].n });
      if (!S.tip[p.k]) { S.tip[p.k] = 1; if (!window.__evoBM) toast("<b>" + FK_MAT[p.k].n + ".</b> " + FK_MAT[p.k].tip + " <span style='color:#9fe0ff'>Press C (or CRAFT) to build with it.</span>", 4600); }
      try { c2Save(room); } catch (e) {}
      fkBtns();
    }
  }
}
function fkPickDraw() {
  const S = fkS(), T = CR.t;
  for (const p of fkSpots(room)) {
    if (S.got[p.key] || p.x < camX - 10 || p.x > camX + 202) continue;
    const bob = Math.sin((T + p.x) / 22) * 0.5, y = p.y - 4.5 + bob;
    fill("rgba(0,0,0,.35)", p.x - 2.6, p.y - 0.4, 5.2, 0.8);
    glow(p.x, y + 2, 7, "255,230,150", 0.12 + 0.06 * Math.sin(T / 14 + p.x));
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fkSpr(p.k), p.x - 3, y, 6, 5);
    const sp = (T + p.x * 3) % 110; if (sp < 14) { const a = 1 - Math.abs(sp - 7) / 7, sx = p.x + 1.4, sy = y + 0.2; ctx.globalAlpha = a; fill("#fff", sx - 0.25, sy - 1.6, 0.5, 3.2); fill("#fff", sx - 1.6, sy - 0.25, 3.2, 0.5); ctx.globalAlpha = 1; }
  }
  FK.fx = FK.fx.filter((f) => { f.t++; const a = Math.min(1, (60 - f.t) / 20); ctx.globalAlpha = Math.max(0, a); text(f.s, f.x - f.s.length * 0.9, f.y - f.t * 0.12, "#ffe8a0", '2.2px "Press Start 2P",monospace'); ctx.globalAlpha = 1; return f.t < 60; });
}
/* ---------------- gadgets in the world ---------------- */
function fkUse() {
  if (!FK_ON() || modal || C3.cut || dead || CR.hide) return false;
  const S = fkS(), k = S.sel && (S.g[S.sel] || 0) > 0 ? S.sel : ["noise", "flash", "band"].find((q) => (S.g[q] || 0) > 0);
  if (!k) { toast("No gadgets yet. Press <b>C</b> (or CRAFT) to build one from what you've found.", 2600); return false; }
  S.g[k]--; S.sel = k;
  if (k === "noise") { const f = player.face || 1; FK.proj.push({ x: player.x + f * 4, y: player.y - 18, vx: f * 1.5, vy: -1.6, t: 0 }); $sx("whoosh"); }
  else if (k === "flash") { fkFlash(); }
  else if (k === "band") { const was = hp; hp = Math.min(5, hp + 2); updateHud(); $sx("success"); toast(hp > was ? "<b>FIELD DRESSING.</b> Clean, covered, pressed: +" + (hp - was) + " health." : "<b>FIELD DRESSING.</b> You're not hurt; you put it on anyway.", 2400); }
  try { c2Save(room); } catch (e) {}
  fkBtns(); return true;
}
function fkLure(x) {
  let n = 0;
  try { srNoise(x, 200); } catch (e) {}
  for (const f of crFoes()) {
    if (f.seek || f.sqd || f.hp <= 0) { if (f.seek && Math.abs(f.x - x) < 200) n++; continue; }
    if (Math.abs(f.x - x) > 170) continue;
    if (f.st === "chase" && Math.abs(player.x - f.x) < 50 && !CR.hide) continue;
    if (!f.fk || f.fk.k !== "stun") { f.fk = { k: "lure", x, t: 0, prev: f.st === "fk" ? (f.fk && f.fk.prev) || "patrol" : f.st }; n++; }
  }
  return n;
}
function fkFlash() {
  const f0 = player.face || 1; let n = 0, blind = 0;
  FK.pop.push({ x: player.x + f0 * 6, y: player.y - 16, t: 0 }); $sx("clank"); p6Tone(2400, 0.08, "square", 0.04, 600);
  for (const f of crFoes()) {
    const dx = f.x - player.x; if (dx * f0 < -6 || Math.abs(dx) > 96 || Math.abs(f.y - player.y) > 30 || f.hp <= 0) continue;
    if (f.seek || f.style === "seeker") { blind++; continue; }
    f.fk = { k: "stun", t: 0, prev: f.st === "fk" ? (f.fk && f.fk.prev) || "patrol" : f.st }; n++;
  }
  toast(n ? "<b>FLASH!</b> " + n + " Evolved dazzled. Move!" : blind ? "<b>FLASH!</b> The Seeker doesn't even flinch: <b>no eyes, so light can't dazzle it.</b> It hunts by sound." : "<b>FLASH!</b> Nothing in front of you to dazzle.", 2600);
}
/* the Evolved under a gadget's spell: their usual brain is paused (state "fk"), and this moves them */
{ const _fs = crFoeStep; crFoeStep = function () {
    const act = [];
    try { for (const f of crFoes()) if (f.fk) { if (f.st !== "fk") { f.fk.prev = f.fk.prev || f.st; f.st = "fk"; } act.push(f); if (f.fk.k === "stun") f.cd = Math.max(f.cd || 0, 3); } } catch (e) {}
    const r = _fs.apply(this, arguments);
    for (const f of act) { try {
      const F = f.fk; if (!F || f.hp <= 0) continue; F.t++;
      const end = (chase) => { f.fk = null; f.st = chase ? "chase" : "patrol"; f.lose = 0; f.x0 = Math.min(f.x0, f.x - 30); f.x1 = Math.max(f.x1, f.x + 30); if (chase) $sx("growl"); };
      if (F.k === "stun") { if (F.t > 260) end(false); continue; }
      /* lured: walk to the noise, sniff about while it buzzes, then go back to patrolling */
      const dx = F.x - f.x, spd = Math.max(0.28, (f.sp || 0.3) * 1.35);
      if (Math.abs(dx) > 3) { f.f = dx > 0 ? 1 : -1; f.x += Math.sign(dx) * Math.min(Math.abs(dx), spd); F.at = 0; }
      else { F.at = (F.at || 0) + 1; if (F.at % 70 === 0) f.f = -f.f; }
      const buzzing = FK.buzz.some((b) => Math.abs(b.x - F.x) < 4 && b.t < b.n);
      if (crSeen(f) && Math.abs(player.x - f.x) < 34) { end(true); continue; }
      if (!buzzing && (F.at || 0) > 160) end(false);
      else if (F.t > 1400) end(false);
    } catch (e) {} }
    return r; }; }
function fkWorldStep() {
  const T = CR.t;
  FK.proj = FK.proj.filter((p) => {
    p.t++; p.x += p.vx; p.y += p.vy; p.vy += 0.09;
    let gy = C2_FLOOR; try { const d = crDef(); if (d.floor) gy = d.floor(p.x); } catch (e) {}
    const d = crDef(); p.x = c3Clamp(p.x, 10, d.W - 10);
    if (p.y >= gy - 1.5 && p.vy > 0) {
      const n = fkLure(p.x); FK.buzz.push({ x: p.x, y: gy - 1.5, t: 0, n: 420 }); $sx("clank");
      toast("<b>BZZZZT.</b> " + (n ? n + " of them heard it." : "Nothing in earshot... yet.") + " Sound spreads out in all directions from where it's made.", 2600);
      return false; }
    return p.t < 200; });
  FK.buzz = FK.buzz.filter((b) => {
    b.t++;
    if (b.t % 14 === 0 && b.t < b.n && Math.abs(b.x - player.x) < 150) p6Tone(380 + (b.t % 28 ? 0 : 60), 0.05, "square", 0.012, 420);
    if (b.t % 150 === 0 && b.t < b.n) fkLure(b.x);
    return b.t < b.n + 60; });
  FK.pop = FK.pop.filter((p) => ++p.t < 26);
}
function fkWorldDraw() {
  const T = CR.t;
  for (const p of FK.proj) { ctx.imageSmoothingEnabled = false; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 0.3); ctx.drawImage(fkSpr("noise"), -2.5, -2, 5, 4); ctx.restore(); }
  for (const b of FK.buzz) {
    const on = b.t < b.n, jx = on ? ((T >> 1) % 2 ? 0.3 : -0.3) : 0;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fkSpr("noise"), b.x - 2.5 + jx, b.y - 4, 5, 4);
    if (on) { for (let k = 0; k < 3; k++) { const r = ((T + k * 20) % 60) / 60; ctx.strokeStyle = "rgba(255,226,120," + (0.5 * (1 - r)) + ")"; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(b.x, b.y - 2, 3 + r * 26, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
      if ((T >> 3) % 2) fill("#ff5a3a", b.x + 1.4, b.y - 4.4, 0.6, 0.6); }
  }
  for (const p of FK.pop) { const a = 1 - p.t / 26; glow(p.x, p.y, 10 + p.t * 3, "255,255,230", a * 0.9); ctx.globalAlpha = a; fill("#fff", p.x - 1, p.y - 1, 2, 2); ctx.globalAlpha = 1; }
  /* dazzled Evolved: little stars round the head; lured ones: a question mark */
  for (const f of crFoes()) { if (!f.fk || f.x < camX - 20 || f.x > camX + 212) continue;
    const hy = f.y - (f.h || 28) - 4;
    if (f.fk.k === "stun") for (let k = 0; k < 3; k++) { const a = T / 9 + k * 2.1; fill(k % 2 ? "#fff6a0" : "#ffffff", f.x + Math.cos(a) * 4 - 0.4, hy + Math.sin(a) * 1.2 - 0.4, 0.8, 0.8); }
    else if (f.fk.k === "lure" && Math.abs(f.fk.x - f.x) > 3) { const b = Math.sin(T / 8) * 0.4; text("?", f.x - 0.8, hy - 2 + b, "#ffe070", '3px "Press Start 2P",monospace'); } }
}
{ const _fd = crFoeDraw; crFoeDraw = function () { const r = _fd.apply(this, arguments); if (FK_ON()) { try { fkPickDraw(); fkWorldDraw(); } catch (e) { console.error("fk draw", e); } } return r; }; }
{ const _s = c7Step; c7Step = function () { const r = _s.apply(this, arguments); try { if (FK_ON() && !modal && !C3.cut && !dead) { fkPickStep(); fkWorldStep(); } } catch (e) { console.error("fk step", e); } return r; }; }
/* leaving a room drops whatever was in the air */
{ const _e = c7Enter; c7Enter = function () { FK.proj = []; FK.buzz = []; FK.pop = []; FK.fx = []; return _e.apply(this, arguments); }; }

/* ---------------- HUD: CRAFT and the gadget button ---------------- */
function fkBtns() {
  const gm = qs("#gm"); if (!gm) return;
  let c = qs("#evoCBtn"), g = qs("#evoGBtn");
  if (!c) {
    const st = document.createElement("style");
    st.textContent = "#evoCBtn[hidden],#evoGBtn[hidden]{display:none!important}#evoCBtn,#evoGBtn{position:absolute;top:calc(env(safe-area-inset-top,0px) + 46px);z-index:4;min-height:44px;font-size:8px;background:#0b1020e6;border:2px solid #ffd27a;color:#fff2d0;border-radius:3px;font-family:inherit;display:flex;align-items:center;gap:6px;touch-action:manipulation;padding:6px 8px}" +
      "#evoGBtn{width:52px;justify-content:center;padding:4px;border-color:#9ae8ff}#evoGBtn canvas,#evoCBtn canvas{width:30px;height:24px;image-rendering:pixelated}#evoGBtn b{position:absolute;right:2px;bottom:1px;font-size:7px;font-weight:400;color:#fff;text-shadow:1px 1px 0 #000}" +
      "#evoCBtn i{font-style:normal;background:#d84a2a;color:#fff;border-radius:6px;padding:1px 4px;font-size:7px}" +
      ".fkmats{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:2px 0 6px}.fkmats span{display:flex;align-items:center;gap:3px;font-size:7px;background:#0a1224;border:1px solid #2a3a5a;padding:2px 5px}.fkmats canvas{width:20px;height:16px;image-rendering:pixelated}" +
      ".fkrec{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:0 0 6px}.fkrec button{font-size:7px;min-height:40px;padding:4px 7px;display:flex;align-items:center;gap:4px}.fkrec button canvas{width:20px;height:16px;image-rendering:pixelated}.fkrec button.on{background:#2a4a7a}.fkrec button.no{opacity:.65}";
    document.head.appendChild(st);
    c = document.createElement("button"); c.id = "evoCBtn"; c.type = "button"; c.hidden = true; c.setAttribute("aria-label", "Open the field workbench (C)");
    const ci = c3Cv(10, 8); c.appendChild(ci); { const q = ci.getContext("2d"); ["..kk......", ".kbbk.....", "..kbbk....", "...kbbk...", "....kbbk..", ".....kook.", "......koo.", ".......kk."].forEach((r, y) => { for (let x = 0; x < 10; x++) if (r[x] !== ".") { q.fillStyle = FK_PAL[r[x]]; q.fillRect(x, y, 1, 1); } }); }
    c.appendChild(document.createTextNode("CRAFT")); const bd = document.createElement("i"); bd.hidden = true; c.appendChild(bd);
    c.onclick = () => fkOpen(); gm.appendChild(c);
    g = document.createElement("button"); g.id = "evoGBtn"; g.type = "button"; g.hidden = true; g.setAttribute("aria-label", "Use gadget (Q)");
    const gi = c3Cv(10, 8); g.appendChild(gi); const gb = document.createElement("b"); g.appendChild(gb);
    g.onclick = () => fkUse(); gm.appendChild(g);
  }
  /* narrow screens: CRAFT shows only its icon, so the gadget button fits on the row */
  const narrow = gm.getBoundingClientRect().width < 440; if (c._n !== narrow) { c._n = narrow; for (const nd of c.childNodes) if (nd.nodeType === 3) nd.textContent = narrow ? "" : "CRAFT"; c.style.padding = narrow ? "4px 6px" : ""; }
  const on = FK_ON() && !modal && !(typeof c2cut !== "undefined" && c2cut) && !C3.cut && !gm.hidden;
  c.hidden = !on;
  if (!on) { g.hidden = true; return; }
  const S = fkS(), can = Object.keys(FK_REC).filter((k) => fkHave(k) && !(FK_REC[k].tool && inv.includes(FK_REC[k].tool))).length, bd = c.querySelector("i");
  bd.hidden = !can; bd.textContent = can;
  const k = S.sel && (S.g[S.sel] || 0) > 0 ? S.sel : ["noise", "flash", "band"].find((q) => (S.g[q] || 0) > 0);
  g.hidden = !k;
  if (k) { const gi = g.querySelector("canvas"), q = gi.getContext("2d"); if (gi._k !== k) { q.clearRect(0, 0, 10, 8); q.drawImage(fkSpr(k), 1, 1, 10, 8, 0, 0, 10, 8); gi._k = k; } g.querySelector("b").textContent = S.g[k]; g.title = FK_REC[k].n + " (Q)"; }
  /* line up after the NOTES row */
  const ref = qs("#evoPBtn") && !qs("#evoPBtn").hidden ? qs("#evoPBtn") : qs("#evoJBtn");
  if (ref && !ref.hidden) { const R = gm.getBoundingClientRect(), r = ref.getBoundingClientRect(); c.style.top = ref.style.top || ""; c.style.left = Math.round(r.right - R.left + 8) + "px"; const cr = c.getBoundingClientRect(); g.style.top = c.style.top; g.style.left = Math.round(cr.right - R.left + 8) + "px"; }
  else { c.style.left = "8px"; }
}
setInterval(() => { try { fkBtns(); } catch (e) {} }, 250);
addEventListener("keydown", (e) => {
  if (!FK_ON() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
  if ((e.key === "c" || e.key === "C") && !modal && !C3.cut) { e.preventDefault(); fkOpen(); }
  else if ((e.key === "q" || e.key === "Q") && !modal) { e.preventDefault(); fkUse(); }
});

/* ---------------- THE FIELD WORKBENCH ---------------- */
const FKB = { r: "noise", asm: null, raf: 0, parts: [], anim: [] };
function fkOpen(pick) {
  if (!FK_ON() && !window.__evoFkForce) return;
  const S = fkS(); if (pick) FKB.r = pick; else if (!FKB.r) FKB.r = "noise";
  FKB.asm = null; FKB.parts = []; FKB.doneR = null;
  const mats = FK_KINDS.map((k) => '<span><canvas data-ic="' + k + '" width="10" height="8"></canvas>' + FK_MAT[k].n.split(" ").pop() + ' <b id="fkm_' + k + '">0</b></span>').join("");
  const recs = Object.keys(FK_REC).map((k) => '<button class="gbtn alt" data-r="' + k + '"><canvas data-ic="' + k + '" width="10" height="8"></canvas>' + FK_REC[k].n + "</button>").join("");
  crPanel("fkPanel", "FIELD WORKBENCH", '<div class="fkmats">' + mats + '</div><div class="fkrec">' + recs + '</div><canvas id="fkCv" class="p6cv" width="384" height="168" style="max-height:none;width:100%;max-width:384px;height:auto;aspect-ratio:384/168;object-fit:fill;margin:0 auto;display:block;touch-action:none"></canvas><div class="p6msg" id="fkMsg" style="font-size:7px;line-height:1.7;min-height:3.4em"></div>',
    '<button class="gbtn" id="fkBuild">BUILD IT</button><button class="gbtn alt" id="fkEquip" hidden>CARRY THIS ONE</button><button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      el.querySelectorAll("canvas[data-ic]").forEach((c) => { const q = c.getContext("2d"); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 10, 8); q.drawImage(fkSpr(c.dataset.ic), 1, 1, 10, 8, 0, 0, 10, 8); });
      const cv = el.querySelector("#fkCv"), g = cv.getContext("2d"), msg = el.querySelector("#fkMsg"), bB = el.querySelector("#fkBuild"), bE = el.querySelector("#fkEquip");
      g.imageSmoothingEnabled = false;
      const sync = () => {
        const R = FK_REC[FKB.r], m = fkS().m;
        for (const k of FK_KINDS) { const b = el.querySelector("#fkm_" + k); if (b) b.textContent = m[k] || 0; }
        el.querySelectorAll("[data-r]").forEach((b) => { b.classList.toggle("on", b.dataset.r === FKB.r); b.classList.toggle("no", !fkHave(b.dataset.r)); });
        const owned = R.tool && inv.includes(R.tool), have = fkHave(FKB.r);
        bB.disabled = !!FKB.asm || owned || !have; bB.textContent = owned ? "ALREADY BUILT" : "BUILD IT";
        bE.hidden = !R.gad || !(fkS().g[FKB.r] > 0); bE.textContent = fkS().sel === FKB.r ? "CARRYING THIS ONE" : "CARRY THIS ONE";
        if (!FKB.asm) msg.innerHTML = "<b>" + R.n + "</b>: needs " + Object.keys(R.need).map((q) => R.need[q] + " " + FK_MAT[q].n.toLowerCase() + ((m[q] || 0) >= R.need[q] ? " &#10004;" : ' <span class="no">(' + (m[q] || 0) + ")</span>")).join(", ") + ". " + (owned ? "You have one." : R.gad ? "You carry <b>" + (fkS().g[FKB.r] || 0) + "</b>. " : "") + "<br><span class='hint'>" + R.use + "</span>";
      };
      el.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => { if (FKB.asm) return; FKB.r = b.dataset.r; FKB.parts = []; FKB.doneR = null; $sx("click"); sync(); });
      bE.onclick = () => { fkS().sel = FKB.r; $sx("click"); sync(); fkBtns(); };
      bB.onclick = () => { if (!fkHave(FKB.r)) { $sx("locked"); return; } fkAsmStart(); msg.innerHTML = "Tap the part that goes on <b>first</b> (the glowing slot on the blueprint)."; sync(); };
      cv.onpointerdown = (e) => {
        if (!FKB.asm) return; const [x, y] = cvPt(cv, e), A = FKB.asm, R = FK_REC[FKB.r], want = R.steps[A.i][0];
        const hit = FKB.parts.find((p) => !p.used && x >= p.x - 4 && x <= p.x + 44 && y >= p.y - 4 && y <= p.y + 36);
        if (!hit) return;
        if (hit.k !== want) { $sx("locked"); hit.shake = 12; msg.innerHTML = '<span class="no">Not that one yet.</span> ' + FK_MAT[hit.k].n.toLowerCase() + " comes later. Which part makes the circuit (or the core) first?"; return; }
        hit.used = 1; const sl = fkSlot(A.i, R.steps.length); FKB.anim.push({ k: hit.k, x0: hit.x, y0: hit.y, x1: sl.x, y1: sl.y, t: 0, idx: A.i }); $sx("clank"); p6Tone(520 + A.i * 120, 0.08, "triangle", 0.03);
        msg.innerHTML = "<b>STEP " + (A.i + 1) + " OF " + R.steps.length + ".</b> " + R.steps[A.i][1];
        A.i++;
        if (A.i >= R.steps.length) setTimeout(() => {
          const m = fkS().m; for (const q in R.need) m[q] = Math.max(0, (m[q] || 0) - R.need[q]);
          if (R.tool) { crGive(R.tool, 0); } else { fkS().g[FKB.r] = (fkS().g[FKB.r] || 0) + 1; if (!fkS().sel) fkS().sel = FKB.r; }
          if (R.onMake) { try { R.onMake(); } catch (e) {} }
          fkS().made[FKB.r] = (fkS().made[FKB.r] || 0) + 1; A.done = 1; FKB.doneR = FKB.r; $sx("success");
          FKB.asm = null; try { c2Save(room); } catch (e) {} sync(); fkBtns(); msg.innerHTML = R.done + "<br><span class='hint'>" + R.use + "</span>";
          FKB.flash = 30;
        }, 650);
      };
      const loop = () => { if (el.hidden) { cancelAnimationFrame(FKB.raf); FKB.asm = null; return; } try { fkBenchDraw(g); } catch (e) { console.error("bench", e); } FKB.raf = requestAnimationFrame(loop); };
      cancelAnimationFrame(FKB.raf); FKB.raf = requestAnimationFrame(loop); sync();
    });
}
function fkSlot(i, n) { const w = 50; return { x: 192 - (n * w) / 2 + i * w + 5, y: 34 }; }
function fkAsmStart() {
  const R = FK_REC[FKB.r]; FKB.asm = { i: 0 }; FKB.anim = []; FKB.doneR = null;
  const ks = R.steps.map((s) => s[0]);
  /* the parts lie on the bench in a muddle (never in the right order) */
  const order = ks.map((k, i) => ({ k, i, r: Math.sin(i * 91.7 + ks.length * 13.1 + FKB.r.length) })).sort((a, b) => a.r - b.r);
  if (order.every((o, j) => o.i === j) && order.length > 1) order.push(order.shift());
  FKB.parts = order.map((o, j) => ({ k: o.k, x: 192 - (order.length * 64) / 2 + j * 64 + 12, y: 118, used: 0, shake: 0 }));
}
function fkBenchDraw(g) {
  const T = performance.now() / 16 | 0, R = FK_REC[FKB.r];
  /* pegboard wall, a lamp, the bench top */
  g.fillStyle = "#2a2018"; g.fillRect(0, 0, 384, 168);
  for (let y = 6; y < 100; y += 10) for (let x = 6; x < 384; x += 10) { g.fillStyle = "#1c150f"; g.fillRect(x, y, 2, 2); }
  for (const [x, y, w, h, c] of [[20, 14, 6, 40, "#6a6a72"], [32, 18, 22, 6, "#8a5a32"], [330, 12, 8, 34, "#7a7a82"], [346, 16, 6, 44, "#b8402a"], [300, 20, 18, 4, "#9a9aa2"]]) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  const lg = g.createRadialGradient(192, 0, 10, 192, 40, 200); lg.addColorStop(0, "rgba(255,230,170,.28)"); lg.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = lg; g.fillRect(0, 0, 384, 168);
  g.fillStyle = "#7a5230"; g.fillRect(0, 100, 384, 68); g.fillStyle = "#946640"; g.fillRect(0, 100, 384, 3); g.fillStyle = "#5a3a20"; for (let x = 0; x < 384; x += 48) g.fillRect(x, 103, 1, 65);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect((i * 97) % 384, 108 + (i * 37) % 56, 6 + (i % 4) * 3, 1); }
  /* the blueprint */
  const n = R.steps.length, bw = n * 50 + 20, bx = 192 - bw / 2;
  g.fillStyle = "#1a3a6a"; g.fillRect(bx, 18, bw, 64); g.fillStyle = "#2a5090"; g.fillRect(bx, 18, bw, 2);
  g.strokeStyle = "rgba(200,225,255,.22)"; g.lineWidth = 1; for (let x = bx + 8; x < bx + bw; x += 8) { g.beginPath(); g.moveTo(x + 0.5, 20); g.lineTo(x + 0.5, 82); g.stroke(); } for (let y = 26; y < 82; y += 8) { g.beginPath(); g.moveTo(bx, y + 0.5); g.lineTo(bx + bw, y + 0.5); g.stroke(); }
  g.font = '6px "Press Start 2P",monospace'; g.textBaseline = "top"; g.fillStyle = "#cfe4ff"; g.fillText(R.n, bx + 4, 22);
  const A = FKB.asm, placed = A ? A.i : FKB.doneR === FKB.r ? n : 0;
  for (let i = 0; i < n; i++) {
    const s = fkSlot(i, n), done = i < placed;
    g.strokeStyle = A && i === A.i ? "rgba(255,230,120," + (0.6 + 0.4 * Math.sin(T / 5)) + ")" : "rgba(200,225,255,.6)"; g.setLineDash(done ? [] : [3, 2]); g.strokeRect(s.x - 2.5, s.y - 2.5, 45, 37); g.setLineDash([]);
    g.fillStyle = "#cfe4ff"; g.fillText(String(i + 1), s.x, s.y + 26);
    if (i < n - 1) { g.fillStyle = "rgba(200,225,255,.6)"; g.fillRect(s.x + 43, s.y + 16, 5, 1); }
  }
  /* parts on the bench */
  for (const p of FKB.parts) { if (p.used) continue; const sx = p.shake > 0 ? Math.sin(p.shake--) * 2 : 0; g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(p.x + 4 + sx, p.y + 30, 32, 3); g.drawImage(fkSpr(p.k), p.x + sx, p.y, 40, 32);
    if (A && p.k === R.steps[A.i][0] && T % 60 < 8) { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(p.x + sx, p.y, 40, 32); } }
  if (!A && !FKB.parts.length) { g.fillStyle = "#e8d8b8"; g.font = '6px "Press Start 2P",monospace'; g.fillText("PICK A BLUEPRINT, THEN BUILD IT", 96, 126); }
  /* placed parts sit in their slots; moving ones fly there */
  for (let i = 0; i < placed && i < n; i++) { const s = fkSlot(i, n), k = R.steps[i][0]; if (!FKB.anim.some((a) => a.idx === i && a.t < 18)) g.drawImage(fkSpr(k), s.x, s.y, 40, 32); }
  FKB.anim = FKB.anim.filter((a) => { a.t++; const u = Math.min(1, a.t / 18), e = 1 - Math.pow(1 - u, 3); g.drawImage(fkSpr(a.k), a.x0 + (a.x1 - a.x0) * e, a.y0 + (a.y1 - a.y0) * e - Math.sin(u * Math.PI) * 18, 40, 32); return a.t < 18; });
  if (FKB.flash > 0) { FKB.flash--; g.fillStyle = "rgba(255,240,180," + FKB.flash / 60 + ")"; g.fillRect(0, 0, 384, 168); }
}

/* ---------------- THE STORM DRAIN (chapter 5): fish the card out with the electromagnet ---------------- */
crItem("cremag", { n: "Electromagnet", where: "YOUR FIELD WORKBENCH", why: "An iron bolt wound with copper wire and wired to a battery cell, on a length of cord.", info: "Switch it on and it pulls steel. Switch it off and it lets go." },
  { what: "A big iron bolt with two lengths of insulated copper wire wound tightly round it, a battery cell taped on, and a switch.", sci: "A current flowing round a coil makes a magnetic field. An iron core concentrates it. More turns of wire, or more current, make it stronger. Stop the current and the field stops, so it lets go.", real: "Scrapyard cranes lift whole cars with giant electromagnets, and drop them by switching the current off." });
{ const _ic = crIcon; crIcon = function (k) { if (k !== "cremag") return _ic.apply(this, arguments);
  return p6Sprite("ic_cremag", 24, 24, (t) => { p6Box(t, 1, 1, 22, 22, [[8, 12, 22], [8, 12, 22]], { bev: 0, nz: 0 }); const A = FK_ART.emag;
    A.forEach((row, y) => { for (let x = 0; x < 10; x++) { const ch = row[x]; if (ch !== "." && FK_PAL[ch]) { const c = ewHex(FK_PAL[ch]); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) t.px(2 + x * 2 + dx, 4 + y * 2 + dy, c); } } }); }); }; }
const FD_X = 440;
const FD = { raf: 0, mx: 192, my: 40, tx: 192, ty: 40, on: 0, obj: [], told: {}, msgT: 0 };
function fdObjs() {
  return [
    { k: "card", n: "THE ACCESS CARD", mag: 1, x: 210, y: 196, w: 18, h: 11, why: "The card is plastic, but its <b>lanyard clip is steel</b>: the magnet pulls the clip, and the card comes with it." },
    { k: "bolt", n: "A RUSTY BOLT", mag: 1, x: 160, y: 199, w: 10, h: 5, why: "A steel bolt: iron-based, so it's pulled." },
    { k: "bolt", n: "A NAIL", mag: 1, x: 236, y: 200, w: 9, h: 3, why: "A steel nail: pulled straight to the magnet." },
    { k: "can", n: "A DRINKS CAN", mag: 0, x: 182, y: 194, w: 9, h: 13, why: "A drinks can is <b>aluminium</b>: a metal, but <b>not magnetic</b>. The magnet ignores it." },
    { k: "bottle", n: "A PLASTIC BOTTLE", mag: 0, x: 146, y: 192, w: 8, h: 15, why: "<b>Plastic</b> isn't magnetic at all." },
    { k: "coin", n: "A COPPER COIN", mag: 0, x: 224, y: 201, w: 6, h: 3, why: "A copper coin: copper <b>isn't magnetic</b> either. Iron, steel, nickel and cobalt are the common magnetic metals." }
  ].map((o) => Object.assign(o, { vx: 0, vy: 0, stuck: 0, gone: 0, x0: o.x, y0: o.y }));
}
function fdOpen() {
  const has = inv.includes("cremag");
  FD.obj = fdObjs(); FD.mx = FD.tx = 192; FD.my = FD.ty = 30; FD.on = 0; FD.told = {};
  crPanel("fdPanel", "THE STORM DRAIN", '<canvas id="fdCv" class="p6cv" width="384" height="216" style="max-height:none;width:100%;max-width:384px;height:auto;aspect-ratio:384/216;object-fit:fill;margin:0 auto;display:block;touch-action:none;cursor:crosshair"></canvas><div class="p6msg" id="fdMsg" style="font-size:7px;line-height:1.7;min-height:3.4em"></div>',
    (has ? '<button class="gbtn" id="fdOn">MAGNET: OFF</button>' : '<button class="gbtn" id="fdCraft">OPEN THE WORKBENCH</button>') + '<button class="gbtn alt" data-cr="close">CLOSE</button>', (el, close) => {
      const cv = el.querySelector("#fdCv"), g = cv.getContext("2d"), msg = el.querySelector("#fdMsg"); g.imageSmoothingEnabled = false; FD.msg = msg; FD.close = close;
      msg.innerHTML = has ? "Drag on the picture to lower and steer the magnet on its cord. Switch it <b>ON</b> to pull, and raise what it catches to the top. Switch it <b>OFF</b> up there to let go into your hand." :
        "Something glints at the bottom of the drain: a <b>card on a lanyard clip</b>. The foreman's access card! It's far too deep to reach, under the grate and a foot of murky water.<br><span class='hint'>The clip is steel. A magnet on a cord could fetch it, but you'd need to switch it off to let go: build an <b>ELECTROMAGNET</b> at the workbench (1 scrap steel, 2 copper wire, 1 battery cell).</span>";
      const bC = el.querySelector("#fdCraft"); if (bC) bC.onclick = () => { close(); setTimeout(() => fkOpen("emag"), 60); };
      const bO = el.querySelector("#fdOn");
      if (bO) bO.onclick = () => { FD.on = !FD.on; bO.textContent = "MAGNET: " + (FD.on ? "ON" : "OFF"); $sx("click"); p6Tone(FD.on ? 300 : 200, 0.08, "square", 0.03, FD.on ? 600 : 100);
        if (FD.on && !FD.told.on) { FD.told.on = 1; fdSay("<b>ON.</b> Current flows round the coil: the bolt is a magnet now. It only pulls things that are close."); }
        if (!FD.on) fdRelease(); };
      const set = (e) => { if (!has) return; const [x, y] = cvPt(cv, e); FD.tx = c3Clamp(x, 140, 244); FD.ty = c3Clamp(y, 26, 204); };
      cv.onpointerdown = (e) => { set(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); FD.drag = 1; };
      cv.onpointermove = (e) => { if (FD.drag) set(e); };
      cv.onpointerup = cv.onpointercancel = () => { FD.drag = 0; };
      const key = (e) => { if (el.hidden || !has) return; const k = e.key; if (k === "ArrowLeft") FD.tx = c3Clamp(FD.tx - 6, 140, 244); else if (k === "ArrowRight") FD.tx = c3Clamp(FD.tx + 6, 140, 244); else if (k === "ArrowUp") FD.ty = c3Clamp(FD.ty - 8, 26, 204); else if (k === "ArrowDown") FD.ty = c3Clamp(FD.ty + 8, 26, 204); else if (k === " " || k === "Enter") { bO && bO.click(); } else return; e.preventDefault(); e.stopPropagation(); };
      addEventListener("keydown", key, true);
      const loop = () => { if (el.hidden) { cancelAnimationFrame(FD.raf); removeEventListener("keydown", key, true); return; } try { fdStep(); fdDraw(g); } catch (e) { console.error("drain", e); } FD.raf = requestAnimationFrame(loop); };
      cancelAnimationFrame(FD.raf); FD.raf = requestAnimationFrame(loop);
    });
}
function fdSay(h) { if (FD.msg) FD.msg.innerHTML = h; }
function fdStep() {
  FD.mx += (FD.tx - FD.mx) * 0.12; FD.my += (FD.ty - FD.my) * 0.1;
  const wet = (y) => y > 150;
  for (const o of FD.obj) {
    if (o.gone) continue;
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2, dx = FD.mx - cx, dy = FD.my + 9 - cy, d = Math.hypot(dx, dy);
    if (o.stuck) { o.x = FD.mx - o.w / 2 + o.ox; o.y = FD.my + 9 + o.oy; continue; }
    if (FD.on && d < 34) {
      if (o.mag) { const pull = 0.9 / Math.max(6, d); o.vx += dx * pull * 0.5; o.vy += dy * pull * 0.5; if (d < 9) { o.stuck = 1; o.ox = c3Clamp(cx - FD.mx, -6, 6) - o.w / 2 + o.w / 2; o.oy = 0; $sx("clank"); if (!FD.told[o.n]) { FD.told[o.n] = 1; fdSay("<b>" + o.n + ".</b> " + o.why); } } }
      else if (d < 22 && !FD.told[o.n]) { FD.told[o.n] = 1; fdSay("<b>" + o.n + ".</b> " + o.why); }
    }
    o.vy += wet(o.y) ? 0.03 : 0.12; o.vx *= wet(o.y) ? 0.86 : 0.96; o.vy *= wet(o.y) ? 0.86 : 0.99;
    o.x += o.vx; o.y += o.vy;
    const floor = 207 - o.h; if (o.y > floor) { o.y = floor; o.vy = 0; o.vx *= 0.6; }
    o.x = c3Clamp(o.x, 134, 250 - o.w);
  }
}
function fdRelease() {
  const up = FD.my < 52, got = FD.obj.filter((o) => o.stuck);
  for (const o of got) { o.stuck = 0; o.vy = 0.4; o.vx = (Math.random() - 0.5) * 0.6; }
  if (!got.length) return;
  if (!up) { fdSay("<b>OFF.</b> No current, no magnetic field: everything it was holding drops straight back. <span class='hint'>Raise it to the top before you switch off.</span>"); return; }
  let scrap = 0, card = 0;
  for (const o of got) { o.gone = 1; if (o.k === "card") card = 1; else scrap++; }
  if (scrap) { const S = fkS(); S.m.scrap = (S.m.scrap || 0) + scrap; }
  if (card) {
    crGive("crcard", 0); crDo("5.card"); $sx("success");
    crEv("5drain", "The card in the storm drain", "The foreman's access card was at the bottom of the yard's storm drain. Its lanyard clip is steel, so an electromagnet on a cord pulled it up; switching the current off let it go. Aluminium, copper and plastic were ignored.");
    fdSay("<b>GOT IT!</b> Switch off, and the clip drops into your hand: <b>no current, no magnet.</b> DRY DOCK 2 ACCESS." + (scrap ? " (And " + scrap + " bit" + (scrap > 1 ? "s" : "") + " of scrap steel for the workbench.)" : ""));
    try { c2Save(room); } catch (e) {}
    setTimeout(() => { try { if (FD.close && qs("#fdPanel") && !qs("#fdPanel").hidden) FD.close(); toast("<b>DRY-DOCK ACCESS CARD.</b> The walkway gate is at the far end of the yard.", 3200); updateGuide(); } catch (e) {} }, 2600);
  } else fdSay("You let go into your hand: " + scrap + " bit" + (scrap > 1 ? "s" : "") + " of steel scrap. Useful at the workbench. <b>The card is still down there.</b>");
}
function fdDraw(g) {
  const T = performance.now() / 16 | 0;
  /* the yard surface in section, the shaft, the water */
  g.fillStyle = "#0e1420"; g.fillRect(0, 0, 384, 216);
  g.fillStyle = "#1a2232"; g.fillRect(0, 0, 384, 26);
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(160,190,230,.25)"; g.fillRect((i * 53 + T * 2) % 384, (i * 29) % 24, 1, 3); }
  g.fillStyle = "#3a3a40"; g.fillRect(0, 26, 132, 14); g.fillRect(252, 26, 132, 14); g.fillStyle = "#4a4a52"; g.fillRect(0, 26, 132, 2); g.fillRect(252, 26, 132, 2);
  for (let y = 40; y < 216; y += 8) for (let x = 96; x < 132; x += 16) { g.fillStyle = (y / 8 + x / 16) % 2 ? "#3a2a24" : "#33241e"; g.fillRect(x + ((y / 8) % 2 ? 8 : 0), y, 15, 7); }
  for (let y = 40; y < 216; y += 8) for (let x = 252; x < 288; x += 16) { g.fillStyle = (y / 8 + x / 16) % 2 ? "#3a2a24" : "#33241e"; g.fillRect(x + ((y / 8) % 2 ? 8 : 0), y, 15, 7); }
  g.fillStyle = "#06080e"; g.fillRect(132, 40, 120, 176);
  /* the lifted grate, leaning on the side */
  g.fillStyle = "#2a2e36"; g.fillRect(262, 8, 40, 18); g.fillStyle = "#14171c"; for (let x = 266; x < 300; x += 6) g.fillRect(x, 10, 3, 14);
  /* water */
  const wy = 150; g.fillStyle = "rgba(40,70,60,.85)"; g.fillRect(132, wy, 120, 66);
  g.fillStyle = "rgba(120,170,150,.5)"; for (let x = 132; x < 252; x += 6) g.fillRect(x, wy + Math.round(Math.sin((x + T) / 9)), 4, 1);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(20,30,24,.6)"; g.fillRect(140 + (i * 37) % 100, 204 + (i % 3), 10 + (i % 3) * 4, 3); }
  /* objects */
  for (const o of FD.obj) { if (o.gone) continue; fdObj(g, o, T); }
  /* the cord and the magnet */
  g.strokeStyle = "#c8b890"; g.lineWidth = 1; g.beginPath(); g.moveTo(192, 0); g.quadraticCurveTo(192, (FD.my) / 2, FD.mx, FD.my); g.stroke();
  if (inv.includes("cremag")) {
    const x = Math.round(FD.mx), y = Math.round(FD.my); g.drawImage(fkSpr("emag"), x - 10, y - 2, 20, 16);
    if (FD.on) { for (let k = 1; k < 4; k++) { const r = ((T + k * 9) % 27) / 27; g.strokeStyle = "rgba(150,210,255," + (0.5 * (1 - r)) + ")"; g.beginPath(); g.ellipse(x, y + 10, 6 + r * 22, 4 + r * 14, 0, 0.1, Math.PI - 0.1); g.stroke(); }
      g.fillStyle = (T >> 3) % 2 ? "#ff5a3a" : "#ffb03a"; g.fillRect(x + 7, y - 2, 2, 2); }
  }
  /* the top: your hand */
  g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(132, 26, 120, 22);
  g.font = '5px "Press Start 2P",monospace'; g.textBaseline = "top"; g.fillStyle = "#9fb4d0"; g.fillText("SWITCH OFF UP HERE", 141, 30);
  g.fillStyle = "#cfe4ff"; g.fillText("STORM DRAIN", 8, 6); g.fillText(FD.on ? "MAGNET ON" : "MAGNET OFF", 300, 196);
}
function fdObj(g, o, T) {
  const x = Math.round(o.x), y = Math.round(o.y);
  if (o.k === "card") { g.fillStyle = "#f0f0e8"; g.fillRect(x, y + 3, o.w, o.h - 3); g.fillStyle = "#18181e"; g.fillRect(x, y + 5, o.w, 2); g.fillStyle = "#e8c030"; g.fillRect(x + 2, y + 8, 4, 2); g.fillStyle = "#a0a8b8"; g.fillRect(x + 7, y, 4, 4); g.fillStyle = "#3a6ad8"; g.fillRect(x + 11, y + 1, 7, 2); if (T % 50 < 6) { g.fillStyle = "#fff"; g.fillRect(x + 8, y, 1, 1); } }
  else if (o.k === "bolt") { g.fillStyle = "#7a5a40"; g.fillRect(x, y, o.w, o.h); g.fillStyle = "#a07850"; g.fillRect(x, y, o.w, 1); g.fillStyle = "#5a4030"; g.fillRect(x, y, 3, o.h); }
  else if (o.k === "can") { g.fillStyle = "#c8ccd4"; g.fillRect(x, y, o.w, o.h); g.fillStyle = "#d84a3a"; g.fillRect(x, y + 3, o.w, 6); g.fillStyle = "#f0f0f4"; g.fillRect(x + 1, y, 2, o.h); }
  else if (o.k === "bottle") { g.fillStyle = "rgba(170,220,240,.7)"; g.fillRect(x, y + 3, o.w, o.h - 3); g.fillRect(x + 2, y, o.w - 4, 3); g.fillStyle = "#3a8ad8"; g.fillRect(x + 2, y - 1, o.w - 4, 1); }
  else if (o.k === "coin") { g.fillStyle = "#b86a3a"; g.fillRect(x, y, o.w, o.h); g.fillStyle = "#e8a060"; g.fillRect(x + 1, y, o.w - 2, 1); }
}
/* the drain in the yard, and the quest step that goes with it */
crAddProp("syYard", { id: "drain", x: FD_X, r: 14, label: () => (!leanOn() || crHas("5.card") || inv.includes("crcard") ? null : inv.includes("cremag") ? "FISH THE CARD OUT OF THE DRAIN" : "STORM DRAIN (SOMETHING GLINTS)"), use: () => fdOpen() });
{
  const d = CR_R.syYard, _bk = d.back;
  d.back = function () {
    const r = _bk ? _bk.apply(this, arguments) : undefined;
    if (leanOn() && !crHas("5.card")) { try { const g = C2_FLOOR, x = FD_X; fill("#14171c", x - 8, g - 0.6, 16, 2.2); for (let i = -7; i < 8; i += 2) fill("#3a3e46", x + i, g - 0.4, 1, 1.8); if ((CR.t + 20) % 90 < 10) { fill("#fff", x + 2, g + 0.2, 0.6, 0.6); } } catch (e) {} }
    return r;
  };
}
delete LEAN["5.card"];
for (const st of (CR_Q[5] || [])) for (const s of st.subs) if (s[0] === "5.card") {
  s[2] = undefined; const t0 = s[1]; Object.defineProperty(s, 1, { get: () => (leanOn() ? "Fish the access card out of the storm drain" : t0), configurable: true });
  const q = st, h0 = q.hint, t1 = q.t;
  Object.defineProperty(q, "hint", { get: () => (leanOn() ? "The foreman dropped his access card down the storm drain in the yard. It's far too deep to reach: build an electromagnet at the workbench (CRAFT) and fish it out." : h0), configurable: true });
  Object.defineProperty(q, "t", { get: () => (leanOn() ? "THE CARD IN THE DRAIN" : t1), configurable: true });
}
/* the desk no longer hands the card over in the played game; the office has a tool locker for the electromagnet's parts */
{
  const p = CR_R.syOffice && CR_R.syOffice.props.find((q) => q.id === "desk");
  if (p) { const _l = p.label; p.label = () => (leanOn() ? null : typeof _l === "function" ? _l() : _l); }
  crAddProp("syOffice", { id: "locker", x: 171, r: 12, label: () => (leanOn() && !inv.includes("cremag") && !crHas("5.card") ? "SEARCH THE TOOL LOCKER" : null), use: () => {
    const S = fkS(), need = FK_REC.emag.need; let gave = [];
    for (const q in need) if ((S.m[q] || 0) < need[q]) { gave.push((need[q] - (S.m[q] || 0)) + " " + FK_MAT[q].n.toLowerCase()); S.m[q] = need[q]; }
    $sx(gave.length ? "pickup" : "click");
    toast(gave.length ? "<b>TOOL LOCKER.</b> You take " + gave.join(", ") + ". Enough for an <b>electromagnet</b>: press C (or CRAFT)." : "<b>TOOL LOCKER.</b> Bolts, wire, old batteries. You already have what an electromagnet needs.", 3400);
    try { c2Save(room); } catch (e) {} fkBtns(); } });
}
/* a dev jump straight to the drain with the parts in your pocket */
CR_DEV.push(["c3_rsdrain", "CH5: THE STORM DRAIN (ELECTROMAGNET PARTS)", () => crDevGo("syYard", FD_X - 20, (C) => { syDevDone(C, "5.enter"); delete C.done["5.card"]; C.n.fk = { m: { scrap: 1, wire: 2, cell: 1, cloth: 2, chem: 1 }, g: {}, got: {}, tip: {}, made: {}, sel: "" }; })]);
window.__evoFK = { FK, FKB, FD, S: fkS, rec: FK_REC, spots: fkSpots, use: fkUse, open: fkOpen, drain: fdOpen, lure: fkLure, have: fkHave };
