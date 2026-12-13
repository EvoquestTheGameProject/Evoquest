/* ======================= LESS TEXT ON SCREEN =======================
   The picture was crowded with words: the quest list always open, a pop-up for every new research note, a room banner
   on top of a room line that says the same name. In the played game (chapters 3 to 8):
   * THE QUEST LIST folds itself down to its title bar 7 s after it last changed. It opens again by itself for 7 s when
     an objective changes (so you never miss a new step), and a tap on the title opens or folds it as before; once you
     open it yourself it stays open until you fold it.
   * NEW RESEARCH NOTE pop-ups are gone: the NOTES button glows instead (its dot was already there). Achievements still
     pop up: they are rare.
   (The room banner is dropped when the room's own line already starts with its name: see 91-crisp-text.js.)
   Tests without arcade mode keep the old behaviour. */
const DC = { sig: "", until: 0, pinned: false, auto: false };
{
  const s = document.createElement("style");
  s.textContent = "@keyframes dcGlow{0%,100%{box-shadow:0 0 0 0 rgba(255,224,112,0)}50%{box-shadow:0 0 0 3px rgba(255,224,112,.55)}}" +
    "#evoJBtn.dcNew{animation:dcGlow 1.2s ease-in-out 4}" +
    "#gg.min h4::after{content:'';display:inline-block;width:5px;height:5px;margin-left:6px;border-radius:50%;background:transparent}" +
    "#gg.dcFresh h4{background:#2f8a52}";
  document.head.appendChild(s);
}
function dcOn() { return !arcOff() && typeof crIs === "function" && crIs(); }
/* the quest list */
function dcGuide() {
  const g = document.getElementById("gg"), b = document.getElementById("ggb"); if (!g || !b) return;
  if (!dcOn()) { if (DC.auto) { g.classList.remove("min"); DC.auto = false; } return; }
  const sig = (b.textContent || "").replace(/\s+/g, " ").trim(), now = performance.now();
  if (sig !== DC.sig) { DC.sig = sig; DC.until = now + 7000; if (g.classList.contains("min")) { g.classList.remove("min"); DC.auto = true; } g.classList.add("dcFresh"); }
  if (now > DC.until) { g.classList.remove("dcFresh"); if (!DC.pinned && !g.classList.contains("min") && !modal) { g.classList.add("min"); DC.auto = true; } }
}
document.addEventListener("click", (e) => {
  const h = e.target && e.target.closest && e.target.closest("#gg h4"); if (!h || !dcOn()) return;
  /* the base handler has already toggled it: remember what the player chose */
  setTimeout(() => { const g = document.getElementById("gg"); if (!g) return; DC.pinned = !g.classList.contains("min"); DC.auto = !DC.pinned; DC.until = 0; }, 0);
}, true);
setInterval(() => { try { dcGuide(); } catch (e) {} }, 250);
/* research note pop-ups: the NOTES button glows instead */
if (typeof MutationObserver !== "undefined") {
  const watch = () => {
    const el = document.getElementById("evoAch"); if (!el) return setTimeout(watch, 500);
    new MutationObserver(() => {
      if (el.hidden) { el.style.visibility = ""; return; }
      if (!dcOn()) return;
      const h = el.querySelector("b"); if (!h || !/RESEARCH NOTE/i.test(h.textContent || "")) return;
      el.style.visibility = "hidden"; const btn = document.getElementById("evoJBtn");
      if (btn) { btn.classList.remove("dcNew"); void btn.offsetWidth; btn.classList.add("dcNew"); }
    }).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  };
  watch();
}
window.__evoDC = DC;
