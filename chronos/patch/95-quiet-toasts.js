/* ======================= QUIET TOASTS: ONLY WHAT MATTERS =======================
   Every search, pickup and switch used to answer with a yellow-bordered line ("F3 FITTED.", "ONE FULL TURN.", "THE GATE.
   Something happened here."). After a few rooms that is noise. In the played game (chapters 3 to 8) the yellow box now
   only shows what is worth reading:
   * lessons: anything that explains why (science, "called", "because", torque, current, parabola ...) and anything long
     enough to be a real explanation or a piece of story;
   * danger and controls: being spotted, alarms, "press / hold / drag", and refusals that say what you still need;
   * the scene-setting line when you walk into a room (the first moments after entering).
   Short "it worked" confirmations are dropped: the world already shows it (the door opens, the lamp lights, the quest
   list ticks, the checkpoint panel appears). Tests without arcade mode keep every toast. */
const QT = { on: 1, kept: 0, dropped: 0, enterT: 0, last: [] };
const QT_LEN = 118;
const QT_EDU = /(because|called|which means|so that|this is why|that is why|\brule\b|torque|parabola|hypothes|evidence|vibrat|energy|magnet|lever|pressure|friction|resistance|voltage|current|circuit|short circuit|series|parallel|bioluminesc|capacitor|reflect|refract|sedimentary|light-year|oxygen|infect|antiseptic|clot|gravity|frequency|wavelength|echo|filter|DNA|mutation)/i;
const QT_URGENT = /(saw you|spotted|it heard|alarm|they're coming|they are coming|caught you|watch out|careful|danger|don't (stop|stand|move|touch|look)|do not|press |hold |tap |drag |swipe|can't|cannot|won't|too (high|far|heavy|dark|wide)|locked|you('ll| will)? need|you need|first[,.]|must|before you|health|ammo|out of|game saved|checkpoint)/i;
function qtPlain(h) { return String(h || "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim(); }
function qtKeep(html) { const p = qtPlain(html); if (!p) return true; return p.length >= QT_LEN || QT_EDU.test(p) || QT_URGENT.test(p); }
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
