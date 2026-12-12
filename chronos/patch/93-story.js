/* ======================= THE STORY, TOLD: CHAPTER OPENINGS AND THE STORY SO FAR =======================
   The plot was all there (Acidhorn falls; Dr. Morrow's Project Chronos needs three lost parts; Morrow's idea that the
   Evolved are GUARDING them), but the game only ever said it as checklists. Now:
   * every chapter opens like a film: after its title card, the story lines type themselves out low on the screen, read
     by the narrator, with the Project Chronos tracker above them (which parts you have, which are still out there). You
     can keep playing while it runs; it hides behind menus and leaves when it's done.
   * every CHAPTER COMPLETE card starts with THE STORY SO FAR: what that chapter meant, and where it points next, read
     aloud. Chapter 8 ends on the clock tower: to be continued.
   Played game only. */
const ST_PARTS = ["POWER CORE", "FIELD COILS", "CHRONO-CLOCK"];
const ST_OPEN = {
  3: { have: 0, lines: [
    "Acidhorn is down. But the city is still silent, and the Evolved are still out there.",
    "Dr. Morrow's notebook names three parts that Project Chronos cannot run without: the Power Core, the Field Coils and the Chrono-Clock.",
    "The first is in the old power plant, east along the industrial road. Morrow believed the Evolved were guarding it. Time to find out."] },
  4: { have: 1, lines: [
    "The Power Core is safe in your pack, humming like something alive.",
    "Your printed route points to the shipyard, across the harbor. The fastest way is the main bridge.",
    "If the bridge is still standing."] },
  5: { have: 1, lines: [
    "The harbor is behind you. Ahead, cranes stand over the dry docks like sleeping giants.",
    "Somewhere in dry dock two, the Field Coils wait in a magnet house that once spun a compass needle round.",
    "The scrapes on the ground match the power plant's. They got here first. Morrow would call that a second observation."] },
  6: { have: 2, lines: [
    "Two parts out of three, and the shipyard's alarm still ringing over the water.",
    "Across the strait a lighthouse stands dark on its island. From up there, a signal could reach anyone still out there.",
    "One boat. One pair of oars. And something big, moving under the water."] },
  7: { have: 2, lines: [
    "Someone answered the lighthouse. A light on the headland, blinking from the old observatory.",
    "The road there climbs through cliffs and a gorge, and the watchers camp along the way.",
    "Find north. Keep moving. Don't look down."] },
  8: { have: 2, lines: [
    "The gate swings open on a dome full of silent instruments.",
    "Whoever flashed back from up here might know where the last part is: the Chrono-Clock.",
    "Bring the power back, and let the telescope do the looking."] }
};
const ST_END = {
  3: "The Power Core is out of the dark and in your hands. The Evolved didn't wander like a herd: they moved like guards, in shifts. Dr. Morrow may have been right. Next, the shipyard, and the Field Coils.",
  4: "The bridge was gone, so you made your own way: ladders, rooftops, a flooded tunnel and an unlit pier. At the shipyard gate, a crane moved with nobody in it.",
  5: "The Field Coils are yours, and the shipyard is screaming behind you. Eighteen Evolved where five would do: whatever they are, they were guarding something. Next, the lighthouse across the strait.",
  6: "Core and coils together made a magnet strong enough to feel through your boots. A light answered from the headland. And in your dream, the tide ran backwards, as if time itself were coming loose.",
  7: "North found, the gorge crossed, the watchers passed. The counterweight gate stands open, and the light on the hill is still blinking.",
  8: "The answering light was Dr. Morrow's own beacon, left running for whoever came. Through the telescope the town clock tower is plain, and its hands are turning backwards. The last part is waiting there. To be continued."
};
const ST = { q: null, el: null };
function stLayer() {
  if (ST.el) return ST.el;
  const s = document.createElement("style");
  s.textContent = "#stL{position:fixed;pointer-events:none;z-index:31;font-family:'Press Start 2P',monospace;display:none}" +
    "#stL .sb{position:absolute;left:0;right:0;top:29%;padding:1.1em 14% 1.3em;background:linear-gradient(rgba(3,4,10,0),rgba(3,4,10,.78) 22%,rgba(3,4,10,.78) 78%,rgba(3,4,10,0));text-align:center;transition:opacity .6s}" +
    "#stL .tr{color:#ffe070;font-size:.68em;letter-spacing:.1em;margin-bottom:1.1em;text-shadow:0 1px 0 #000}" +
    "#stL .tr u{text-decoration:none;color:#5a6478}#stL .tr s{text-decoration:none;color:#ffe070}" +
    "#stL .ln{color:#eef2ff;font-size:.95em;line-height:1.75;text-shadow:0 2px 0 #000;min-height:3.5em}" +
    "#stL .ln i{font-style:normal;opacity:.35}" +
    ".stStory{margin:0 0 10px;padding:8px 10px;border-left:3px solid #ffe070;background:rgba(255,224,112,.06);color:#e8ecf8;font-size:8px;line-height:1.7}.stStory b{display:block;color:#ffe070;font-weight:400;margin-bottom:4px;letter-spacing:.08em}";
  document.head.appendChild(s);
  const L = document.createElement("div"); L.id = "stL";
  L.innerHTML = '<div class="sb" style="opacity:0"><div class="tr"></div><div class="ln"></div></div>';
  document.body.appendChild(L); ST.el = L; return L;
}
function stTracker(have) {
  return "PROJECT CHRONOS &nbsp; " + ST_PARTS.map((p, i) => i < have ? "<s>&#9632; " + p + "</s>" : "<u>&#9633; " + p + "</u>").join(" &nbsp; ");
}
function stOpen(ch) {
  const O = ST_OPEN[ch]; if (!O || arcOff()) return;
  ST.q = { ch, O, i: 0, c: 0, wait: 230, hold: 0, spoke: -1 };
}
{ const _c = crCard;
  crCard = function (t) {
    const r = _c.apply(this, arguments);
    try { const m = /^CHAPTER ([3-8])$/.exec(String(t || "")); if (m && !arcOff()) stOpen(+m[1]); } catch (e) {}
    return r;
  };
}
function stTick() {
  const L = stLayer(), Q = ST.q, cv = document.getElementById("gc");
  if (!Q || !cv || arcOff()) { L.style.display = "none"; return; }
  const r = typeof gcBox === "function" ? gcBox(cv) : cv.getBoundingClientRect(); if (r.width < 10) return;
  L.style.display = "block"; L.style.left = r.left + "px"; L.style.top = r.top + "px"; L.style.width = r.width + "px"; L.style.height = r.height + "px";
  L.style.fontSize = Math.max(7, Math.round(r.height / 46)) + "px";
  const gt = document.getElementById("gt"), toastUp = !!(gt && gt.classList.contains("on") && gt.offsetParent && (gt.textContent || "").trim());
  /* it steps aside (and waits) for menus, cutscenes and message boxes, so two texts never sit on each other */
  const box = L.children[0], hide = !!(modal || (typeof dead !== "undefined" && dead) || (C3 && C3.cut) || toastUp);
  /* on phones the HUD buttons grow: drop below them instead of sitting under them */
  if (!(Q.lay > 0)) { Q.lay = 20; let low = 0; document.querySelectorAll("#gm button").forEach((b) => { const q = b.getBoundingClientRect(); if (q.width && q.height && q.top < r.top + r.height * 0.4 && q.bottom > r.top + r.height * 0.25) low = Math.max(low, q.bottom); });
    box.style.top = low ? Math.max(29, (low - r.top) / r.height * 100 + 1.5).toFixed(1) + "%" : ""; } else Q.lay--;
  /* let the title card finish first (the lead-in keeps counting under a message box, but not under a menu) */
  if (Q.wait > 0) { if (!modal) Q.wait--; box.style.opacity = 0; return; }
  if (hide) { box.style.opacity = 0; return; }
  const line = Q.O.lines[Q.i];
  if (!line) { box.style.opacity = 0; if (++Q.hold > 50) ST.q = null; return; }
  if (Q.spoke !== Q.i) { Q.spoke = Q.i; try { if (typeof nvSay === "function") nvSay(line, "narrator", 1); } catch (e) {} }
  box.style.opacity = 1;
  const tr = box.children[0], ln = box.children[1], want = stTracker(Q.O.have);
  if (tr.innerHTML !== want) tr.innerHTML = want;
  Q.c = Math.min(line.length, Q.c + 0.9);
  const n = Math.floor(Q.c), html = line.slice(0, n).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "<i>" + line.slice(n).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</i>";
  if (ln.innerHTML !== html) ln.innerHTML = html;
  /* time on screen: the typing, then long enough to read (and hear) it */
  const talking = typeof speechSynthesis !== "undefined" && speechSynthesis.speaking && Q.hold < 1500; /* let the narrator finish the line (25 s at most) */
  if (n >= line.length && ++Q.hold > 90 + line.length * 2.2 && !talking) { Q.i++; Q.c = 0; Q.hold = 0; }
}
(function stLoop() { try { stTick(); } catch (e) {} requestAnimationFrame(stLoop); })();
/* THE STORY SO FAR, at the top of every chapter-complete card. Watched for rather than wrapped: some chapters play a
   dream first and then open the card through the function they saved earlier, which a wrapper would miss. The voice
   reads plain cards aloud from the top, 250 ms after they appear, so the story is read first. */
function stEndTick() {
  const o = document.getElementById("crChEnd"); if (!o || o.hidden || arcOff()) return;
  const card = o.querySelector(".gcard"), h = card && card.querySelector("h3"); if (!h || card.querySelector(".stStory")) return;
  const m = /CHAPTER ([3-8]) COMPLETE/.exec(h.textContent || ""), T = m && ST_END[+m[1]]; if (!T) return;
  stLayer(); const d = document.createElement("div"); d.className = "stStory"; d.innerHTML = "<b>THE STORY SO FAR</b>" + T;
  const cols = card.querySelector(".c5cols"); card.insertBefore(d, cols || card.lastChild); ST.q = null;
}
(function stEndLoop() { try { stEndTick(); } catch (e) {} requestAnimationFrame(stEndLoop); })();
window.__evoST = { ST, ST_OPEN, ST_END, stOpen };
