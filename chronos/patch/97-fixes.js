/* ======================= BUG FIXES (whole-game sweep) =======================
   Found by visiting every chapter 3 to 8 room jump, walking, and reading the screenshots.
   * THE FLOATING GUN: after a hit you blink (invisible every other few frames while you can't be hurt again). The held
     weapon is drawn by its own code and ignored the blink, so on those frames the gun hung in the air on its own. It now
     blinks with you. */
{ const _h = p6HeldDraw; p6HeldDraw = function () { if (invuln > 0 && (tick >> 2) % 2) return; return _h.apply(this, arguments); }; }
