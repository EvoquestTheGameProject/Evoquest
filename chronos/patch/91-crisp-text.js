/* ======================= CRISP TEXT EVERYWHERE =======================
   The last pieces of text still drawn with tiny fonts inside the 192x108 world canvas (and so blurred when the canvas is
   scaled up) are now page text laid over the canvas, in the game font, sharp on any screen:
   * the ROOM NAME banner when you walk into a room (was 5 px canvas text);
   * TITLE CARDS ("ELITE PATROL", "TOO SLOW"...): a band across the middle with a big title and a subtitle (was 6 px / 3 px);
   * "EVIDENCE RECORDED" notes when a research note is logged (was 2.6 px);
   * the progress bar and label over your head during a hands-on action ("SEARCHING THE DRAWERS") (was 2 px).
   They fade in and out like before and hide behind menus. Played game only: tests without __evoArcade keep the canvas path. */
const XT = { lay: null, el: {}, banner: null, act: null };
const xtOn = () => !arcOff();
function xtLayer() {
  if (XT.lay) return XT.lay;
  const st = document.createElement("style");
  st.textContent = "#xtL{position:fixed;left:0;top:0;pointer-events:none;z-index:31;font-family:'Press Start 2P',monospace;overflow:hidden}" +
    "#xtL .xb{position:absolute;left:50%;top:17%;transform:translateX(-50%);background:rgba(4,3,11,.82);border-bottom:2px solid #ffe070;color:#ffe070;padding:.55em 1.2em .5em;white-space:nowrap;letter-spacing:.06em;text-shadow:0 2px 0 #000;transition:opacity .35s}" +
    "#xtL .xc{position:absolute;left:0;right:0;top:43%;height:27%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(90deg,rgba(4,6,12,0),rgba(4,6,12,.86) 18%,rgba(4,6,12,.86) 82%,rgba(4,6,12,0));border-top:2px solid rgba(127,216,255,.8);border-bottom:2px solid rgba(127,216,255,.8);transition:opacity .3s}" +
    "#xtL .xc b{display:block;color:#ffe070;font-size:2.6em;font-weight:400;letter-spacing:.08em;text-shadow:0 .12em 0 #6a3a00,0 0 .6em rgba(255,200,80,.35)}" +
    "#xtL .xc i{display:block;color:#bfe0ff;font-style:normal;font-size:1em;margin-top:1.1em;letter-spacing:.06em}" +
    "#xtL .xn{position:absolute;left:50%;top:26%;transform:translateX(-50%);background:rgba(4,10,20,.88);border-left:3px solid #7fd8ff;padding:.5em .9em;max-width:60%;transition:opacity .3s}" +
    "#xtL .xn b{display:block;color:#7fd8ff;font-weight:400;font-size:.8em;margin-bottom:.45em}#xtL .xn span{color:#dfe8f8;font-size:.9em;line-height:1.5}" +
    "#xtL .xa{position:absolute;transform:translate(-50%,-100%);text-align:center;white-space:nowrap}" +
    "#xtL .xa span{display:block;color:#ffe070;font-size:.8em;text-shadow:0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000,0 -1px 0 #000;margin-bottom:.35em}" +
    "#xtL .xa div{width:8em;height:.55em;margin:0 auto;background:#1a2030;border:1px solid #000;box-shadow:0 0 0 1px rgba(255,224,112,.5)}#xtL .xa div i{display:block;height:100%;background:linear-gradient(#fff4b0,#ffd23a);width:0}";
  document.head.appendChild(st);
  const L = document.createElement("div"); L.id = "xtL";
  L.innerHTML = '<div class="xb" style="opacity:0"></div><div class="xc" style="opacity:0"><b></b><i></i></div><div class="xn" style="opacity:0"><b>EVIDENCE RECORDED</b><span></span></div><div class="xa" style="display:none"><span></span><div><i></i></div></div>';
  document.body.appendChild(L); XT.lay = L;
  XT.el = { b: L.children[0], c: L.children[1], n: L.children[2], a: L.children[3] };
  return L;
}
/* the room banner: enterRoom starts a countdown; the canvas banner is switched off and a page banner is shown instead */
{ const _e = enterRoom;
  enterRoom = function () {
    const r = _e.apply(this, arguments);
    try { if (xtOn() && roomBanner > 0) { const R = rooms[room]; XT.banner = { s: (R && R.name) || "", n: roomBanner }; roomBanner = 0; } } catch (e) {}
    return r;
  };
}
/* title cards: the same countdown as before, drawn as page text */
{ const _d = crCardDraw;
  crCardDraw = function () {
    if (!xtOn()) return _d.apply(this, arguments);
    const c = CR.card; if (!c) { XT.cardK = 0; return; }
    c.k++; if (c.k >= c.n) { CR.card = null; return; }
    XT.cardA = Math.min(1, c.k / 25, (c.n - c.k) / 25); XT.cardT = c.t; XT.cardS = c.s; XT.cardK = c.k;
  };
}
{ const _d = crNoteDraw;
  crNoteDraw = function () {
    if (!xtOn()) return _d.apply(this, arguments);
    if (CR.flash > 0) CR.flash--;
    const n = CR.note; if (!n) { XT.noteA = 0; return; }
    n.t--; if (n.t <= 0) { CR.note = null; XT.noteA = 0; return; }
    XT.noteA = Math.min(1, n.t / 20); XT.noteS = n.s;
  };
}
{ const _d = crActDraw;
  crActDraw = function () {
    if (!xtOn()) return _d.apply(this, arguments);
    const a = CR.act; XT.act = a ? { x: player.x, y: player.y - 40, f: a.t / a.n, s: a.label } : null;
  };
}
/* where the picture really is: the canvas is shown with object-fit:contain, so on screens that aren't 16:9 the game sits
   letterboxed inside the element; page text placed on the element's box would drift off the picture */
function gcBox(cv) {
  const r = cv.getBoundingClientRect(); let x = r.left, y = r.top, w = r.width, h = r.height;
  try {
    const s = getComputedStyle(cv);
    if (s.objectFit === "contain" && cv.width && cv.height) {
      const k = Math.min(r.width / cv.width, r.height / cv.height); w = cv.width * k; h = cv.height * k;
      const op = String(s.objectPosition || "50% 50%").split(/\s+/), px = parseFloat(op[0]), py = parseFloat(op[1]);
      x += (r.width - w) * (isNaN(px) ? 0.5 : px / 100); y += (r.height - h) * (isNaN(py) ? 0.5 : py / 100);
    }
  } catch (e) {}
  return { left: x, top: y, width: w, height: h };
}
function xtTick() {
  const L = xtLayer(), cv = document.getElementById("gc");
  if (!cv || !xtOn()) { L.style.display = "none"; return; }
  const r = gcBox(cv); if (r.width < 10) { L.style.display = "none"; return; }
  L.style.display = "block"; L.style.left = r.left + "px"; L.style.top = r.top + "px"; L.style.width = r.width + "px"; L.style.height = r.height + "px";
  L.style.fontSize = Math.max(7, Math.round(r.height / 46)) + "px";
  const hide = !!(modal || (typeof dead !== "undefined" && dead));
  const E = XT.el;
  /* banner */
  const B = XT.banner;
  /* the room's own intro line already starts with its name: one is enough */
  if (B && B.n > 0) { const gt = document.getElementById("gt"); if (gt && gt.classList.contains("on") && (gt.textContent || "").trim().toUpperCase().startsWith(String(B.s).toUpperCase())) B.n = 0; }
  if (B && B.n > 0) { if (!hide && !(C3 && C3.cut)) B.n -= 1; if (E.b.textContent !== B.s) E.b.textContent = B.s; E.b.style.opacity = hide ? 0 : Math.min(1, B.n / 30); }
  else E.b.style.opacity = 0;
  if (B && B.n <= 0) XT.banner = null;
  /* card */
  if (CR.card && XT.cardK) { if (E.c.children[0].textContent !== XT.cardT) E.c.children[0].textContent = XT.cardT; if (E.c.children[1].textContent !== XT.cardS) E.c.children[1].textContent = XT.cardS || ""; E.c.style.opacity = hide ? 0 : XT.cardA; }
  else E.c.style.opacity = 0;
  /* evidence note */
  if (XT.noteA > 0 && CR.note) { const s = String(XT.noteS || ""); if (E.n.children[1].textContent !== s) E.n.children[1].textContent = s; E.n.style.opacity = hide ? 0 : XT.noteA; }
  else E.n.style.opacity = 0;
  /* the action bar over your head */
  const A = XT.act;
  if (A && CR.act && !hide && typeof crIs === "function" && crIs()) {
    E.a.style.display = "block"; E.a.style.left = ((A.x - camX) / 192 * 100) + "%"; E.a.style.top = (A.y / 108 * 100) + "%";
    if (E.a.children[0].textContent !== A.s) E.a.children[0].textContent = A.s; E.a.children[1].children[0].style.width = Math.round(A.f * 100) + "%";
  } else E.a.style.display = "none";
  if (!CR.act) XT.act = null;
}
(function xtLoop() { try { xtTick(); } catch (e) {} requestAnimationFrame(xtLoop); })();
window.__evoXT = XT;
