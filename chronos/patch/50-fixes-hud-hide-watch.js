/* ======================= FIXES: THE GRAPPLE PACK WHILE HIDING, THE PHONE HUD, NO MORE "WATCH THE PATROLS" =======================
   * Hiding behind cover hid the player's body, but the Grapple Pack (drawn by its own wrapper around the sprite painter,
     outside the hiding check) stayed floating in the air. The check now sits outermost, so nothing of the player draws.
   * On a narrow phone the NOTES and pause buttons sat on top of the hearts and ammo row, and the quest panel slid over
     the FILE button. The buttons are now placed under whatever the top-left HUD really measures, and the quest panel
     narrows (or drops below the buttons) instead of covering anything.
   * "Rest in the perimeter shelter, then watch the shipyard" (a long cutscene of a crane moving) and the shipyard's
     "watch the patrols from behind the containers / count them" are gone from the played game: unlocking the shipyard
     door ends chapter 4, and chapter 5 starts with the shipyard itself. Tests without arcade mode keep the old steps. */

/* ---------------- nothing of the player draws while hidden (the pack included) ---------------- */
function fxHiddenNow() {
  try {
    if (typeof crIs === "function" && crIs() && CR.hide) return true;
    if (typeof p6Is === "function" && p6Is() && P6.hide) return true;
  } catch (e) {}
  return false;
}
{ const _M = Ma; Ma = function (t, a, e) { if (e === playerLook && player && Math.abs(t - player.x) < 0.6 && fxHiddenNow()) return; return _M.apply(this, arguments); }; }
/* the pack's status light and the swing hint belong to the pack too: no line can be fired from cover */
{ const _o = gpOn; gpOn = function () { if (fxHiddenNow()) return false; return _o.apply(this, arguments); }; }

/* ---------------- the HUD on a phone: measure, then place ---------------- */
function fxHudLayout() {
  const gm = qs("#gm"); if (!gm || gm.hidden) return;
  const gh = qs("#gh"), gg = qs("#gg"), jb = qs("#evoJBtn"), pb = qs("#evoPBtn"); if (!gh || !gg) return;
  const R = gm.getBoundingClientRect(), H = gh.getBoundingClientRect(); if (!R.width) return;
  /* the right edge of the top-left HUD's widest row (BAG, gear, FILE ...) */
  let right = H.left; for (const c of gh.children) { const r = c.getBoundingClientRect(); if (r.width && r.height) right = Math.max(right, r.right); }
  const top = Math.round(H.bottom - R.top + 6);
  let rowR = right;
  for (const b of [jb, pb, qs("#evoCBtn"), qs("#evoGBtn")]) { if (!b || b.hidden) continue; b.style.top = top + "px"; }
  if (jb && !jb.hidden) { rowR = Math.max(rowR, jb.getBoundingClientRect().right); }
  if (pb && !pb.hidden && jb && !jb.hidden) { const jr = jb.getBoundingClientRect(); pb.style.left = Math.round(jr.right - R.left + 8) + "px"; rowR = Math.max(rowR, pb.getBoundingClientRect().right); }
  const cb = qs("#evoCBtn"); if (cb && !cb.hidden) { const ref = (pb && !pb.hidden ? pb : jb); if (ref && !ref.hidden) { const rr = ref.getBoundingClientRect(); cb.style.left = Math.round(rr.right - R.left + 8) + "px"; } rowR = Math.max(rowR, cb.getBoundingClientRect().right); }
  /* the quest panel: as wide as it can be without touching the HUD rows; drop below them if that is too narrow */
  const room = R.right - right - 16, room2 = R.right - rowR - 16;
  gg.style.width = ""; gg.style.top = "";
  const want = gg.getBoundingClientRect().width;
  const btnBottom = Math.max(H.bottom, ...[jb, pb, cb, qs("#evoGBtn")].filter((b) => b && !b.hidden).map((b) => b.getBoundingClientRect().bottom));
  if (want > room2) {
    if (room2 >= 128) gg.style.width = Math.floor(room2) + "px";
    else gg.style.top = Math.round(btnBottom - R.top + 6) + "px";
  }
  /* toasts sit under the buttons (and under the quest panel when it had to drop down), not on them */
  const gt = qs("#gt"); if (gt) { gt.style.top = ""; const def = parseFloat(getComputedStyle(gt).top) || 0; let low = btnBottom; if (gg.style.top) low = Math.max(low, gg.getBoundingClientRect().bottom); const minTop = low - R.top + 8; if (def < minTop) gt.style.top = Math.round(minTop) + "px"; }
}
addEventListener("resize", () => { try { fxHudLayout(); } catch (e) {} });
setInterval(() => { try { fxHudLayout(); } catch (e) {} }, 300);

/* ---------------- no more watching: the shelter and the crane cutscene, the patrol count ---------------- */
Object.assign(LEAN, {
  "4.shelter": { fx: () => { try { crCP(HB_FN_SHEL); } catch (e) {} } },
  "4.crane": { fx: () => {
    try { CR.trolley = 14; hbN().trolley = 14; } catch (e) {}
    crEv("4crane", "A crane moving with no operator", "Over dry dock two the gantry crane's trolley is parked at the far end of its boom, and its cab is dark. The radio warning said it was locked out.");
    /* chapter 4 ends as the door opens (the end card, and the dream that comes with it) */
    setTimeout(() => { try { if (!C3.cut && !modal) crChapterCard(4); else setTimeout(() => crChapterCard(4), 1500); } catch (e) {} }, 600);
  } }
});
/* those two steps vanish from the quest list in the played game too */
for (const st of (CR_Q[4] || [])) for (const s of st.subs) if (s[0] === "4.shelter" || s[0] === "4.crane") { const old = s[2]; s[2] = () => !leanOn() && (!old || old()); }
/* the shelter stays as a plain checkpoint; it no longer starts the crane cutscene */
{
  const p = CR_R.hbFence && CR_R.hbFence.props.find((q) => q.id === "shelter");
  if (p) { const _u = p.use, _l = p.label; p.label = () => (leanOn() ? "SHELTER (CHECKPOINT)" : typeof _l === "function" ? _l() : _l);
    p.use = () => { if (!leanOn()) return _u(); hp = 5; updateHud(); crCP(HB_FN_SHEL); toast("<b>CHECKPOINT.</b> Health restored.", 2000); }; }
  const d = CR_R.hbFence; if (d) { const _a = d.arrow; d.arrow = function () { if (leanOn() && crHas("4.gate")) return HB_FN_GATE + 16; return _a.apply(this, arguments); }; }
}
/* the shipyard: the binocular gap in the containers is scenery now */
{
  const d = CR_R.syYard, p = d && d.props.find((q) => q.id === "look");
  if (p) { const _l = p.label; p.label = () => (leanOn() ? null : typeof _l === "function" ? _l() : _l); }
}
window.__evoFix = { hidden: fxHiddenNow, hud: fxHudLayout };
