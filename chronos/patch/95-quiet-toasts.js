/* ======================= QUIET TOASTS: ONLY WHAT MATTERS =======================
   Every search, pickup and switch used to answer with a yellow-bordered line ("F3 FITTED.", "ONE FULL TURN.", "THE GATE.
   Something happened here."). After a few rooms that is noise. In the played game (chapters 3 to 8) the yellow box now
   only shows what is worth reading:
   * lessons, story, clues, danger and control cues, puzzle feedback, refusals that say what you still need, and the
     scene-setting line when you walk into a room.
   Every message was judged by hand; the confirmations, counters and reminders are on the QT_DROP list below: the world already shows it (the door opens, the lamp lights, the quest
   list ticks, the checkpoint panel appears). Tests without arcade mode keep every toast. */
const QT = { on: 1, kept: 0, dropped: 0, enterT: 0, last: [] };
/* Every message the chapters 3 to 8 can show was read one by one. These are the ones that are only a confirmation, a
   flavour line, a counter or a reminder of something the screen already shows (a door opening, the hearts refilling, the
   quest list ticking, the item appearing in the bag). Everything NOT on this list stays: lessons, story, clues, danger,
   controls, refusals that say what you still need, room intros, and puzzle feedback. */
const QT_DROP = [
  /^The watcher lost sight/, /^VENOM CELL\./, /^BACK TO THE CHECKPOINT/, /^CLUNK\./, /^SAFE SPOT\./, /^You rest/, /^YOU WAKE UP\./,
  /^CHECKPOINT\.? ?(Health restored\.?)?$/, /^F3 FITTED\./, /^RELEASE CRANK\./, /^INTERLOCK IL-/, /^\d+ OF 3 INTERLOCKS/, /^ALL THREE INTERLOCKS/,
  /^THE LEVEL IS FALLING/, /^TURNING THE CRANK/, /^Nothing left in this chapter/, /^Done: /, /^All Chronos items/, /^Chronos campaign reset/,
  /^All tapes given/, /^Part 6 progress reset/, /^CLANG\. The hook catches/, /^THE PLANK HOLDS/, /^INTAKE CLEAR/, /^Pulled out a tangle/,
  /^OPTIONAL FIND/, /^THE LAMP SWINGS/, /^SPLASH\./, /^PAST IT\./, /^IT SINKS\./, /^THE KEY TURNS/, /^NEXT: /, /^Nothing under the hook/,
  /^You're standing on it/, /^Not on top of yourself/, /^CRUNCH\./, /^BEEP\. GREEN/, /^OUT\. The drain/, /^IT MOVES\./, /^OVER THE WALL/,
  /^BOLT CUTTERS\. /, /^THROUGH\. /, /^They're pouring out/, /^THE CONTAINER IS DOWN/, /^OLD POWER STATION 1\.5/, /^THE GATE\. Something happened/,
  /^THE LIGHTS FLICKER ON/, /^STAR CHART ACCEPTED/, /^The dome is shut/, /^THE DOME IS OPEN/, /^DRY SAND\./, /^Nothing to repair/,
  /^ONE FULL TURN/, /^.{1,40} loaded\. The boat/, /^POWER CORE stowed/, /^FIELD COILS aboard/, /^No gadgets yet/, /^BZZZZT/, /^DRY-DOCK ACCESS CARD\./
];
function qtPlain(h) { return String(h || "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim(); }
function qtKeep(html) {
  const h = String(html || ""), p = qtPlain(h); if (!p) return true;
  if (/^&#10004; /.test(h)) return false; /* the quest tick: the quest list already shows it */
  return !QT_DROP.some((r) => r.test(p));
}
{
  const _t = toast;
  toast = function (a, e) {
    if (a && QT.on && typeof leanOn === "function" && leanOn() && typeof crIs === "function" && crIs()) {
      const fresh = performance.now() - QT.enterT < 3200, keep = fresh || qtKeep(a);
      if (!keep) { QT.dropped++; QT.last.push(qtPlain(a).slice(0, 60)); if (QT.last.length > 12) QT.last.shift(); return; }
      QT.kept++;
    }
    return _t.apply(this, arguments);
  };
  const _e = c7Enter; c7Enter = function () { QT.enterT = performance.now(); return _e.apply(this, arguments); };
}
window.__evoQuiet = { QT, keep: qtKeep, plain: qtPlain };
